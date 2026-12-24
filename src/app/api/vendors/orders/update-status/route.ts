
import { FieldValue, Timestamp } from "firebase-admin/firestore";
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

const FLOW: Record<string, string[]> = {
  PLACED: ["ACCEPTED", "REJECTED"],
  PAID: ["ACCEPTED", "REJECTED"],
  ACCEPTED: ["PREPARING"],
  PREPARING: ["READY", "PACKED"],
};
const STAMP_FIELD: Record<string, string> = {
  ACCEPTED: "acceptedAt",
  REJECTED: "rejectedAt",
  PREPARING: "preparingAt",
  READY: "readyAt",
  PACKED: "packedAt",
};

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
    const nextStatus = requiredText(body.nextStatus, "nextStatus", 30).toUpperCase();
    const reason = optionalText(body.reason ?? body.note, 300);

    if (!(nextStatus in STAMP_FIELD)) {
      throw new ApiError(
        400,
        "Vendors can only accept, reject, prepare or mark an order ready.",
      );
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

      const allowed = FLOW[current] ?? [];

      if (!allowed.includes(nextStatus)) {
        throw new ApiError(
          409,
          `This order cannot move from ${current} to ${nextStatus}.`,
        );
      }

      if (nextStatus === "ACCEPTED" && moduleId === "PHARMACY") {
        const rx = order.prescription as { required?: boolean; status?: string } | undefined;
        if (rx?.required === true && rx.status !== "APPROVED") {
          throw new ApiError(
            409,
            "Review and approve the prescription before accepting this order.",
          );
        }
      }

      const payment = String(order.paymentStatus ?? "").toUpperCase();

      if (
        nextStatus === "ACCEPTED" &&
        (payment === "FAILED" || payment === "REFUNDED")
      ) {
        throw new ApiError(409, "This order has no valid payment.");
      }

      const update: Record<string, unknown> = {
        orderStatus: nextStatus,
        status: nextStatus,
        [STAMP_FIELD[nextStatus]]: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        lastStatusChangedBy: "VENDOR",
        lastStatusChangedByUid: uid,
      };

          if (nextStatus === "REJECTED" && !reason) {
      throw new ApiError(400, "Select a reason for rejecting this order.");
    }

    const rawPackage = (body.package && typeof body.package === "object" ? body.package : null) as
      | Record<string, unknown>
      | null;
    const packageDetails = rawPackage
      ? {
          weightGrams: Math.trunc(Number(rawPackage.weightGrams)),
          lengthCm: Number(rawPackage.lengthCm),
          widthCm: Number(rawPackage.widthCm),
          heightCm: Number(rawPackage.heightCm),
        }
      : null;

    if ((nextStatus === "READY" || nextStatus === "PACKED") && moduleId === "SHOPPING") {
      const valid =
        packageDetails !== null &&
        packageDetails.weightGrams >= 1 &&
        packageDetails.weightGrams <= 30_000 &&
        [packageDetails.lengthCm, packageDetails.widthCm, packageDetails.heightCm].every(
          (v) => Number.isFinite(v) && v >= 1 && v <= 200,
        );

      if (!valid) {
        throw new ApiError(
          400,
          "Enter the parcel weight (up to 30 kg) and its length, width and height (up to 200 cm).",
        );
      }
    }

      if (nextStatus === "READY" || nextStatus === "PACKED") {
        update.handoverStatus = "WAITING";
        if (moduleId === "SHOPPING" && packageDetails) {
          update.package = { ...packageDetails, declaredAt: Timestamp.now() };
        }
      }

      tx.update(ref, update);

      tx.set(ref.collection(SUBCOLLECTIONS.AUDIT_EVENTS).doc(), {
        type: "ORDER_STATUS_CHANGED",
        from: current,
        to: nextStatus,
        actor: "VENDOR",
        actorUid: uid,
        reason: reason || null,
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
      newStatus: nextStatus,
    });

    return NextResponse.json({
      success: true,
      orderId,
      orderStatus: nextStatus,
    });
  } catch (error) {
    return jsonError(error);
  }
}