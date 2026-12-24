import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import {
  ApiError,
  jsonError,
  optionalText,
  readJson,
  requiredText,
} from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { VENDOR_BANK_CHANGE_REQUESTS } from "@/lib/server/vendor-payments";
import { recordAudit, requireActiveVendor } from "@/lib/server/vendor-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { uid, applicationId, moduleId, vendor } = await requireActiveVendor(
      request,
      body.applicationId,
    );

    const holder = requiredText(body.accountHolderName, "Account holder name", 120);
    const bankName = requiredText(body.bankName, "Bank name", 120);
    const branch = requiredText(body.branch, "Branch", 120);
    const ifsc = requiredText(body.ifsc ?? body.ifscCode, "IFSC code", 11).toUpperCase();
    const accountNumber = requiredText(body.accountNumber, "Account number", 24).replace(/\s/g, "");
    const reason = optionalText(body.reason, 300);

    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) {
      throw new ApiError(400, "Enter a valid IFSC code.");
    }

    if (!/^\d{9,18}$/.test(accountNumber)) {
      throw new ApiError(400, "Enter a valid bank account number containing 9-18 digits.");
    }

    if (String(vendor.bankChangeRequestStatus ?? "") === "PENDING") {
      throw new ApiError(409, "A bank-change request is already waiting for review.");
    }

    const db = adminDb();
    const requestRef = db.collection(VENDOR_BANK_CHANGE_REQUESTS).doc();

    // The full account number lives only in this server-only collection for ERP.
    // The vendor record keeps nothing but the request status.
    await db.runTransaction(async (tx) => {
      tx.set(requestRef, {
        requestId: requestRef.id,
        applicationId,
        ownerUid: uid,
        moduleId,
        accountHolderName: holder,
        bankName,
        branch,
        ifscCode: ifsc,
        accountNumber,
        accountLast4: accountNumber.slice(-4),
        reason: reason || null,
        status: "PENDING",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.update(db.collection(COLLECTIONS.VENDORS).doc(applicationId), {
        bankChangeRequestStatus: "PENDING",
        bankChangeRequestId: requestRef.id,
        bankChangeRequestedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    });

    await recordAudit({
      applicationId,
      ownerUid: uid,
      event: "BANK_CHANGE_REQUESTED",
      resourceType: "bank_change_request",
      resourceId: requestRef.id,
      details: { accountLast4: accountNumber.slice(-4), ifsc },
    });

    return NextResponse.json({
      success: true,
      requestId: requestRef.id,
      message:
        "Your bank-change request has been submitted for admin review. Your current bank details stay in use until it is approved.",
    });
  } catch (error) {
    return jsonError(error);
  }
}