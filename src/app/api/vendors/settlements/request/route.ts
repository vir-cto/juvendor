import { createHash } from "node:crypto";

import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import { ApiError, jsonError, readJson, requiredText } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { recordAudit, requireActiveVendor } from "@/lib/server/vendor-access";
import {
  loadVendorRecords,
  mapSettlement,
  paise,
} from "@/lib/server/vendor-finance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { uid, applicationId, vendor } = await requireActiveVendor(
      request,
      body.applicationId,
    );

    const key = requiredText(body.idempotencyKey, "idempotencyKey", 100);

    if (vendor.bankDetailsSubmitted !== true) {
      throw new ApiError(409, "Add your bank details before requesting a payout.");
    }

    if (String(vendor.bankChangeRequestStatus ?? "") === "PENDING") {
      throw new ApiError(409, "Payouts are paused while a bank-change request is under review.");
    }

    const db = adminDb();
    const rows = await loadVendorRecords(COLLECTIONS.SETTLEMENTS, applicationId, uid);
    const available = rows
      .map(mapSettlement)
      .filter((item) => item.status === "PENDING")
      .reduce((total, item) => total + item.amountPaise, 0);

    const requested =
      body.amountPaise === undefined || body.amountPaise === null
        ? available
        : paise(body.amountPaise);

    const config = await db.collection(COLLECTIONS.SYSTEM_CONFIG).doc("payouts").get();
    const minimum = paise(config.data()?.minimumPayoutPaise);

    if (requested <= 0) {
      throw new ApiError(409, "There is nothing available to pay out.");
    }

    if (requested > available) {
      throw new ApiError(409, "The amount is more than your available balance.");
    }

    if (requested < minimum) {
      throw new ApiError(409, "The amount is below the minimum payout.");
    }

    const requestId = `${applicationId}_${createHash("sha256").update(key).digest("hex").slice(0, 20)}`;
    const ref = db.collection(COLLECTIONS.SETTLEMENT_REQUESTS).doc(requestId);

    const existing = await ref.get();

    if (existing.exists) {
      return NextResponse.json({
        requestId,
        status: String(existing.data()?.status ?? "PENDING"),
        message: "This payout request was already submitted.",
      });
    }

    // ERP decides, approves and pays. This only records the vendor's ask.
    await ref.create({
      requestId,
      applicationId,
      ownerUid: uid,
      amountPaise: requested,
      currency: "INR",
      status: "PENDING",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    await recordAudit({
      applicationId,
      ownerUid: uid,
      event: "PAYOUT_REQUESTED",
      resourceType: "settlement_request",
      resourceId: requestId,
      details: { amountPaise: requested },
    });

    return NextResponse.json({
      requestId,
      status: "PENDING",
      message: "Your payout request was sent to JuERP.",
    });
  } catch (error) {
    return jsonError(error);
  }
}