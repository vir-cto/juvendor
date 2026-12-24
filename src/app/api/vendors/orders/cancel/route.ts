import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import {
  COLLECTIONS,
  SUBCOLLECTIONS,
} from "@/lib/shared-contracts/collections";
import {
  ApiError,
  jsonError,
  optionalText,
  readJson,
  requiredText,
} from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { recordAudit, requireActiveVendor } from "@/lib/server/vendor-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ORDER_MODULES = new Set(["FOOD", "MART", "PHARMACY", "SHOPPING"]);
// After READY a delivery partner is involved, so the vendor can no longer cancel here.
const CANCELLABLE = new Set(["ACCEPTED", "PREPARING"]);

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { uid, applicationId, moduleId } = await requireActiveVendor(
      request,
      body.applicationId,
    );

    if (!ORDER_MODULES.has(moduleId)) {
      throw new ApiError(403, "This module does not use orders.");
    }

    const orderId = requiredText(body.orderId, "orderId", 120);
    const reason = optionalText(body.reason, 300);

    if (!reason) {
      throw new ApiError(400, "Select a reason for cancelling this order.");
    }

    const db = adminDb();
    const ref = db.collection(COLLECTIONS.ORDERS).doc(orderId);

    const previousStatus = await db.runTransaction(async (tx) => {
      const snapshot = await tx.get(ref);
      const order = snapshot.data();

      if (
        !snapshot.exists ||
        !order ||
        order.applicationId !== applicationId ||
        (order.ownerUid && order.ownerUid !== uid)
      ) {
        throw new ApiError(404, "Order not found.");
      }

      if (order.moduleId && order.moduleId !== moduleId) {
        throw new ApiError(403, "This order belongs to a different module.");
      }

      const current = String(
        order.orderStatus ?? order.status ?? "PLACED",
      ).toUpperCase();

      if (!CANCELLABLE.has(current)) {
        throw new ApiError(
          409,
          `An order in ${current} status cannot be cancelled by the vendor.`,
        );
      }

      const update: Record<string, unknown> = {
        orderStatus: "CANCELLED",
        cancelledAt: FieldValue.serverTimestamp(),
        cancelledBy: "VENDOR",
        cancellationReason: reason,
        updatedAt: FieldValue.serverTimestamp(),
        lastStatusChangedBy: "VENDOR",
        lastStatusChangedByUid: uid,
      };

      update.status = "CANCELLED";

      if (String(order.paymentStatus ?? "").toUpperCase() === "PAID") {
        update.refundStatus = "REQUIRED";
        update.refundReason = "CANCELLED_BY_VENDOR";
      }

      tx.update(ref, update);

      tx.set(ref.collection(SUBCOLLECTIONS.AUDIT_EVENTS).doc(), {
        type: "ORDER_STATUS_CHANGED",
        from: current,
        to: "CANCELLED",
        actor: "VENDOR",
        actorUid: uid,
        reason,
        createdAt: FieldValue.serverTimestamp(),
      });

      return current;
    });

    await recordAudit({
      applicationId,
      ownerUid: uid,
      event: "ORDER_STATUS_CHANGED",
      resourceType: "order",
      resourceId: orderId,
      previousStatus,
      newStatus: "CANCELLED",
    });

    return NextResponse.json({ success: true, orderId, orderStatus: "CANCELLED" });
  } catch (error) {
    return jsonError(error);
  }
}