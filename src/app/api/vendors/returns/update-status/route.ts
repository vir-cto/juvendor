import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { ApiError, jsonError, optionalText, readJson, requiredText } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { recordAudit, requireActiveVendor } from "@/lib/server/vendor-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FLOW: Record<string, string[]> = {
  REQUESTED: ["APPROVED", "REJECTED"],
  APPROVED: ["RECEIVED"],
  RECEIVED: ["REFUND_APPROVED", "REFUND_REJECTED"],
};

const STAMP: Record<string, string> = {
  APPROVED: "approvedAt",
  REJECTED: "rejectedAt",
  RECEIVED: "receivedAt",
  REFUND_APPROVED: "refundApprovedAt",
  REFUND_REJECTED: "refundRejectedAt",
};

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { uid, applicationId, moduleId } = await requireActiveVendor(request, body.applicationId);

    if (moduleId !== "SHOPPING") {
      throw new ApiError(403, "Only shopping vendors handle returns.");
    }

    const returnId = requiredText(body.returnId, "returnId", 120);
    const nextStatus = requiredText(body.nextStatus, "nextStatus", 30).toUpperCase();
    const reason = optionalText(body.reason, 300);
    const restock = body.restock === true;
    const refundInput = Number(body.refundAmountPaise);

    if (!(nextStatus in STAMP)) throw new ApiError(400, "That return status is not allowed.");
    if ((nextStatus === "REJECTED" || nextStatus === "REFUND_REJECTED") && !reason) {
      throw new ApiError(400, "A reason is required.");
    }

    const db = adminDb();
    const ref = db.collection("shopping_returns").doc(returnId);

    const previous = await db.runTransaction(async (tx) => {
      const snapshot = await tx.get(ref);
      const ret = snapshot.data();

      if (
        !snapshot.exists ||
        !ret ||
        ret.applicationId !== applicationId ||
        (ret.ownerUid && ret.ownerUid !== uid)
      ) {
        throw new ApiError(404, "Return request not found.");
      }

      const current = String(ret.status ?? "REQUESTED").toUpperCase();
      if (!(FLOW[current] ?? []).includes(nextStatus)) {
        throw new ApiError(409, `This return cannot move from ${current} to ${nextStatus}.`);
      }

      const productId = String(ret.productId ?? "");
      const quantity = Math.max(0, Math.trunc(Number(ret.quantity ?? 0)));
      const wantsRestock = nextStatus === "REFUND_APPROVED" && restock && productId && quantity > 0;

      // All reads must happen before any write.
      const inventoryRef = db.collection("shopping_inventory").doc(productId || "_");
      const productRef = db.collection("shopping_products").doc(productId || "_");
      const [inventorySnap, productSnap] = wantsRestock
        ? await Promise.all([tx.get(inventoryRef), tx.get(productRef)])
        : [null, null];

      const update: Record<string, unknown> = {
        status: nextStatus,
        [STAMP[nextStatus]]: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        lastStatusChangedByUid: uid,
      };

      if (reason) update.vendorNote = reason;

      if (nextStatus === "REFUND_APPROVED") {
        const requested = Math.max(0, Math.trunc(Number(ret.refundAmountPaise ?? 0)));
        const amount = Number.isFinite(refundInput) && refundInput > 0 ? Math.trunc(refundInput) : requested;

        if (amount <= 0) throw new ApiError(400, "Enter the refund amount.");
        if (requested > 0 && amount > requested) {
          throw new ApiError(400, "The refund cannot be more than the amount requested.");
        }

        update.refundStatus = "REQUIRED";
        update.refundAmountPaise = amount;
        update.restocked = Boolean(wantsRestock);
      }

      tx.update(ref, update);

      if (wantsRestock) {
        if (inventorySnap?.exists) {
          tx.update(inventoryRef, { quantity: FieldValue.increment(quantity), updatedAt: FieldValue.serverTimestamp() });
        }
        if (productSnap?.exists) {
          tx.update(productRef, { stockQuantity: FieldValue.increment(quantity), updatedAt: FieldValue.serverTimestamp() });
        }
      }

      tx.set(ref.collection("events").doc(), {
        type: "RETURN_STATUS_CHANGED",
        from: current,
        to: nextStatus,
        actor: "VENDOR",
        actorUid: uid,
        reason: reason ?? null,
        createdAt: FieldValue.serverTimestamp(),
      });

      return current;
    });

    await recordAudit({
      applicationId,
      ownerUid: uid,
      event: "ORDER_STATUS_CHANGED",
      resourceType: "return",
      resourceId: returnId,
      previousStatus: previous,
      newStatus: nextStatus,
    });

    return NextResponse.json({ success: true, returnId, status: nextStatus });
  } catch (error) {
    return jsonError(error);
  }
}