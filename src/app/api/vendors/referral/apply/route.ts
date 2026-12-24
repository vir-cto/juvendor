import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import { ApiError, jsonError, readJson, requireUser, requiredText } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { parseReferralConfig, rewardFor } from "@/lib/referrals/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DAY_MS = 86_400_000;

export async function POST(request: Request) {
  try {
    const { uid } = await requireUser(request);
    const body = await readJson(request);

    const applicationId = requiredText(body.applicationId, "applicationId");
    const code = requiredText(body.code, "code", 20).toUpperCase().replace(/[^A-Z0-9]/g, "");

    const db = adminDb();
    const config = parseReferralConfig((await db.collection("system_config").doc("referral_program").get()).data());

    if (!config.enabled) {
      throw new ApiError(409, "The referral programme is not running right now.");
    }

    const vendorRef = db.collection(COLLECTIONS.VENDORS).doc(applicationId);
    const vendorSnap = await vendorRef.get();
    const vendor = vendorSnap.data();

    if (!vendorSnap.exists || !vendor || vendor.ownerUid !== uid) {
      throw new ApiError(404, "Application not found.");
    }
    if (vendor.vendorStatus !== "DRAFT" && vendor.vendorStatus !== "REJECTED") {
      throw new ApiError(409, "A referral code can only be added before you submit your application.");
    }
    if (vendor.referredByCode) {
      throw new ApiError(409, "A referral code is already applied to this application.");
    }

    const codeSnap = await db.collection("referral_codes").doc(code).get();
    const referrerUid = String(codeSnap.data()?.ownerUid ?? "");
    if (!codeSnap.exists || !referrerUid) throw new ApiError(404, "That referral code is not valid.");
    if (referrerUid === uid) throw new ApiError(409, "You cannot use your own referral code.");

    const referrerApps = await db.collection(COLLECTIONS.VENDORS).where("ownerUid", "==", referrerUid).get();

    const samePhone =
      typeof vendor.phone === "string" && vendor.phone &&
      referrerApps.docs.some((d) => d.data().phone === vendor.phone);
    const sameBank =
      typeof vendor.bankAccountLast4 === "string" && vendor.bankAccountLast4 &&
      referrerApps.docs.some(
        (d) => d.data().bankAccountLast4 === vendor.bankAccountLast4 && d.data().bankIfsc === vendor.bankIfsc
      );

    if (samePhone || sameBank) throw new ApiError(409, "This code cannot be used for your application.");

    const referrerActive = referrerApps.docs.find(
      (d) => d.data().vendorStatus === "ACTIVE" && d.data().accountStatus === "ACTIVE"
    );
    if (!referrerActive) throw new ApiError(409, "This referral code is not active.");

    if (config.maxRewardsPerReferrer > 0) {
      const mine = await db.collection("referrals").where("referrerUid", "==", referrerUid).get();
      const counted = mine.docs.filter((d) => ["PENDING", "QUALIFIED", "CREDITED"].includes(String(d.data().status))).length;
      if (counted >= config.maxRewardsPerReferrer) {
        throw new ApiError(409, "This referral code has reached its limit.");
      }
    }

    const moduleId = String(vendor.selectedModule ?? vendor.moduleId ?? "");
    const referralRef = db.collection("referrals").doc(applicationId);

    try {
      await referralRef.create({
        referrerUid,
        referrerApplicationId: referrerActive.id,
        referredUid: uid,
        referredApplicationId: applicationId,
        referredModuleId: moduleId,
        code,
        status: "PENDING",
        rewardPaise: rewardFor(config, moduleId),
        qualification: config.qualification,
        holdDays: config.holdDays,
        expiresAt: Timestamp.fromMillis(Date.now() + config.expiryDays * DAY_MS),
        createdAt: FieldValue.serverTimestamp(),
      });
    } catch {
      throw new ApiError(409, "A referral is already recorded for this application.");
    }

    await vendorRef.update({
      referredByCode: code,
      referredByUid: referrerUid,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ success: true, code });
  } catch (error) {
    return jsonError(error);
  }
}