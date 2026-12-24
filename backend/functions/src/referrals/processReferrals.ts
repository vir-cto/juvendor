import { onSchedule } from "firebase-functions/v2/scheduler";
import {
  getFirestore,
  FieldValue,
  Timestamp,
  type QueryDocumentSnapshot,
} from "firebase-admin/firestore";
import * as logger from "firebase-functions/logger";

const REGION = "asia-south1";
const DAY_MS = 86_400_000;

function ms(value: unknown): number {
  return value instanceof Timestamp ? value.toMillis() : 0;
}

async function maxRewards(): Promise<number> {
  const snap = await getFirestore().collection("system_config").doc("referral_program").get();
  const n = Number(snap.data()?.maxRewardsPerReferrer ?? 0);
  return Number.isFinite(n) && n > 0 ? Math.trunc(n) : 0;
}

async function countFulfilled(applicationId: string, moduleId: string, statuses: string[]): Promise<number> {
  const db = getFirestore();

  if (moduleId === "STAY" || moduleId === "HOME_SERVICES") {
    const sources = moduleId === "STAY" ? ["bookings"] : ["appointments", "bookings"];
    let total = 0;
    for (const name of sources) {
      const field = name === "appointments" ? "appointmentStatus" : "bookingStatus";
      const snap = await db
        .collection(name)
        .where("applicationId", "==", applicationId)
        .where(field, "==", "COMPLETED")
        .count()
        .get();
      total += snap.data().count;
    }
    return total;
  }

  const snap = await db
    .collection("vendor_orders")
    .where("applicationId", "==", applicationId)
    .where("orderStatus", "in", statuses.slice(0, 30))
    .count()
    .get();
  return snap.data().count;
}

async function reject(doc: QueryDocumentSnapshot, reason: string) {
  await doc.ref.update({ status: "REJECTED", rejectionReason: reason, updatedAt: FieldValue.serverTimestamp() });
}

async function stageOne(doc: QueryDocumentSnapshot, now: number) {
  const db = getFirestore();
  const r = doc.data();

  const vendorSnap = await db.collection("vendors").doc(String(r.referredApplicationId)).get();
  const vendor = vendorSnap.data();
  const expired = ms(r.expiresAt) > 0 && now > ms(r.expiresAt);

  const active = vendor?.vendorStatus === "ACTIVE" && vendor?.accountStatus === "ACTIVE";
  if (!vendor || !active) {
    if (expired) await doc.ref.update({ status: "EXPIRED", updatedAt: FieldValue.serverTimestamp() });
    return;
  }

  // Prefer the ERP's activation time; otherwise remember when we first saw the vendor active.
  const liveSince = ms(vendor.activatedAt) || ms(vendor.approvedAt) || ms(r.observedActiveAt);
  if (!liveSince) {
    await doc.ref.update({ observedActiveAt: Timestamp.fromMillis(now) });
    return;
  }

  const q = (r.qualification ?? {}) as { minDaysLive?: number; minFulfilledOrders?: number; countStatuses?: string[] };
  const minDays = Number(q.minDaysLive ?? 28);
  const minOrders = Number(q.minFulfilledOrders ?? 12);

  const notYet = async () => {
    if (expired) await doc.ref.update({ status: "EXPIRED", updatedAt: FieldValue.serverTimestamp() });
  };

  if (now - liveSince < minDays * DAY_MS) return notYet();

  const fulfilled = await countFulfilled(
    String(r.referredApplicationId),
    String(r.referredModuleId ?? ""),
    q.countStatuses ?? ["DELIVERED", "COMPLETED"]
  );
  if (fulfilled < minOrders) return notYet();

  // Fraud checks at the moment of qualifying.
  const referrerApps = await db.collection("vendors").where("ownerUid", "==", String(r.referrerUid)).get();
  const samePhone = vendor.phone && referrerApps.docs.some((d) => d.data().phone === vendor.phone);
  const sameBank =
    vendor.bankAccountLast4 &&
    referrerApps.docs.some((d) => d.data().bankAccountLast4 === vendor.bankAccountLast4 && d.data().bankIfsc === vendor.bankIfsc);
  if (samePhone || sameBank) return reject(doc, "SELF_REFERRAL");

  const sameOwner = await db.collection("referrals").where("referredUid", "==", String(r.referredUid)).get();
  if (sameOwner.docs.some((d) => d.id !== doc.id && ["QUALIFIED", "CREDITED"].includes(String(d.data().status)))) {
    return reject(doc, "DUPLICATE_OWNER");
  }

  await doc.ref.update({
    status: "QUALIFIED",
    qualifiedAt: FieldValue.serverTimestamp(),
    creditAfter: Timestamp.fromMillis(now + Number(r.holdDays ?? 7) * DAY_MS),
    referredBusinessName: String(vendor.businessName ?? ""),
    updatedAt: FieldValue.serverTimestamp(),
  });
}

async function stageTwo(doc: QueryDocumentSnapshot, now: number, cap: number) {
  const db = getFirestore();
  const r = doc.data();

  if (ms(r.creditAfter) > now) return;

  const referrerApps = await db.collection("vendors").where("ownerUid", "==", String(r.referrerUid)).get();
  const activeApps = referrerApps.docs.filter((d) => d.data().vendorStatus === "ACTIVE" && d.data().accountStatus === "ACTIVE");
  const target = activeApps.find((d) => d.id === r.referrerApplicationId) ?? activeApps[0];

  if (!target) {
    logger.warn("Referrer has no active application; leaving reward on hold", doc.id);
    return;
  }

  if (cap > 0) {
    const all = await db.collection("referrals").where("referrerUid", "==", String(r.referrerUid)).get();
    const credited = all.docs.filter((d) => d.data().status === "CREDITED").length;
    if (credited >= cap) return reject(doc, "LIMIT_REACHED");
  }

  const amount = Math.trunc(Number(r.rewardPaise ?? 0));
  if (amount <= 0) return reject(doc, "NO_REWARD_CONFIGURED");

  const ledgerRef = db.collection("ledger_entries").doc(`referral_${doc.id}`);
  const settlementRef = db.collection("settlements").doc(`referral_${doc.id}`);
  const name = String(r.referredBusinessName ?? "a new vendor");

  await db.runTransaction(async (tx) => {
    const fresh = await tx.get(doc.ref);
    if (fresh.data()?.status !== "QUALIFIED") return;

    tx.create(ledgerRef, {
      applicationId: target.id,
      ownerUid: String(r.referrerUid),
      entryReference: `REF-${doc.id.slice(-8).toUpperCase()}`,
      entryType: "REFERRAL_BONUS",
      direction: "CREDIT",
      amountPaise: amount,
      description: `Referral bonus: ${name}`,
      referenceId: doc.id,
      entryStatus: "POSTED",
      currency: "INR",
      createdAt: FieldValue.serverTimestamp(),
    });

    // Makes the reward withdrawable through your existing payout request flow.
    tx.create(settlementRef, {
      applicationId: target.id,
      ownerUid: String(r.referrerUid),
      settlementNumber: `REF-${doc.id.slice(-8).toUpperCase()}`,
      source: "REFERRAL",
      referralId: doc.id,
      grossAmountPaise: amount,
      commissionAmountPaise: 0,
      taxAmountPaise: 0,
      adjustmentAmountPaise: 0,
      netAmountPaise: amount,
      status: "PENDING",
      periodStart: FieldValue.serverTimestamp(),
      periodEnd: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
    });

    tx.update(doc.ref, {
      status: "CREDITED",
      creditedAt: FieldValue.serverTimestamp(),
      creditedToApplicationId: target.id,
      ledgerEntryId: ledgerRef.id,
      settlementId: settlementRef.id,
      updatedAt: FieldValue.serverTimestamp(),
    });
  });
}

export const processReferrals = onSchedule(
  { schedule: "every day 03:00", timeZone: "Asia/Kolkata", region: REGION, timeoutSeconds: 540, memory: "512MiB" },
  async () => {
    const db = getFirestore();
    const now = Date.now();
    const cap = await maxRewards();

    const pending = await db.collection("referrals").where("status", "==", "PENDING").limit(300).get();
    for (const doc of pending.docs) {
      try {
        await stageOne(doc, now);
      } catch (error) {
        logger.error("Referral qualification failed", doc.id, error);
      }
    }

    const qualified = await db.collection("referrals").where("status", "==", "QUALIFIED").limit(300).get();
    for (const doc of qualified.docs) {
      try {
        await stageTwo(doc, now, cap);
      } catch (error) {
        logger.error("Referral credit failed", doc.id, error);
      }
    }

    logger.info(`Referrals checked: ${pending.size} pending, ${qualified.size} qualified.`);
  },
);