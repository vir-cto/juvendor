import { onSchedule } from "firebase-functions/v2/scheduler";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import * as logger from "firebase-functions/logger";
import { notifyVendor } from "../notifications/sendPush";

const REGION = "asia-south1";
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

function istDate(offsetDays = 0): string {
  return new Date(Date.now() + IST_OFFSET_MS + offsetDays * 86_400_000).toISOString().slice(0, 10);
}

export const pharmacyExpiryJob = onSchedule(
  { schedule: "every day 02:00", timeZone: "Asia/Kolkata", region: REGION, timeoutSeconds: 300, memory: "256MiB" },
  async () => {
    const db = getFirestore();
    const today = istDate(0);

    // 1. Switch off expired medicines.
    const expired = await db
      .collection("pharmacy_medicines")
      .where("expiryDate", ">", "")
      .where("expiryDate", "<=", today)
      .limit(400)
      .get();

    const batch = db.batch();
    let disabled = 0;

    for (const medicine of expired.docs) {
      if (medicine.data().isAvailable === false) continue;

      batch.update(medicine.ref, {
        isAvailable: false,
        autoDisabled: true,
        unavailableReason: "EXPIRED",
        updatedAt: FieldValue.serverTimestamp(),
      });
      batch.set(
        db.collection("pharmacy_inventory").doc(medicine.id),
        { isAvailable: false, updatedAt: FieldValue.serverTimestamp() },
        { merge: true },
      );
      disabled += 1;
    }

    if (disabled > 0) await batch.commit();
    logger.info(`Disabled ${disabled} expired medicine(s).`);

    // 2. Weekly (Monday) alert for medicines expiring within 30 days.
    const dayOfWeek = new Date(Date.now() + IST_OFFSET_MS).getUTCDay();
    if (dayOfWeek !== 1) return;

    const soon = await db
      .collection("pharmacy_medicines")
      .where("expiryDate", ">", today)
      .where("expiryDate", "<=", istDate(30))
      .get();

    const groups = new Map<string, { ownerUid: string; applicationId: string; count: number }>();

    for (const medicine of soon.docs) {
      const data = medicine.data();
      const ownerUid = String(data.ownerUid ?? "");
      const applicationId = String(data.applicationId ?? "");
      if (!ownerUid || !applicationId) continue;

      const key = `${ownerUid}|${applicationId}`;
      const entry = groups.get(key) ?? { ownerUid, applicationId, count: 0 };
      entry.count += 1;
      groups.set(key, entry);
    }

    for (const group of groups.values()) {
      try {
        await notifyVendor({
          ownerUid: group.ownerUid,
          applicationId: group.applicationId,
          title: "Medicines expiring soon",
          body: `${group.count} medicine(s) expire within 30 days. Review your stock.`,
          data: { type: "EXPIRY_ALERT" },
        });
      } catch (error) {
        logger.error("Expiry alert failed", group.applicationId, error);
      }
    }
  },
);