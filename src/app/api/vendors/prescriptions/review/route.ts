import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { COLLECTIONS, SUBCOLLECTIONS } from "@/lib/shared-contracts/collections";
import { ApiError, jsonError, optionalText, readJson, requiredText } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { recordAudit, requireActiveVendor } from "@/lib/server/vendor-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const REJECTABLE = new Set(["PLACED", "PAID", "ACCEPTED", "PREPARING"]);

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { uid, applicationId, moduleId } = await requireActiveVendor(request, body.applicationId);

    if (moduleId !== "PHARMACY") {
      throw new ApiError(403, "Only pharmacies review prescriptions.");
    }

    const orderId = requiredText(body.orderId, "orderId", 120);
    const decision = requiredText(body.decision, "decision", 10).toUpperCase();
    const reason = optionalText(body.reason, 300);
    const pharmacistName = optionalText(body.pharmacistName, 120);
    const registrationNo = optionalText(body.registrationNo, 60);

    if (decision !== "APPROVE" && decision !== "REJECT") {
      throw new ApiError(400, "Decision must be APPROVE or REJECT.");
    }
    if (decision === "APPROVE" && (!pharmacistName || pharmacistName.length < 2 || !registrationNo || registrationNo.length < 3)) {
      throw new ApiError(400, "Enter the pharmacist's name and registration number to approve.");
    }
    if (decision === "REJECT" && !reason) {
      throw new ApiError(400, "Select a reason for rejecting the prescription.");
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
        (order.ownerUid && order.ownerUid !== uid) ||
        (order.moduleId && order.moduleId !== moduleId)
      ) {
        throw new ApiError(404, "Order not found.");
      }

      const rx = order.prescription as { required?: boolean; status?: string } | undefined;
      if (!rx || rx.required !== true) {
        throw new ApiError(409, "This order does not require a prescription.");
      }
      if (rx.status !== "PENDING") {
        throw new ApiError(409, "This prescription has already been reviewed.");
      }

      const current = String(order.orderStatus ?? order.status ?? "PLACED").toUpperCase();

      const update: Record<string, unknown> = {
        "prescription.status": decision === "APPROVE" ? "APPROVED" : "REJECTED",
        "prescription.reviewedAt": FieldValue.serverTimestamp(),
        "prescription.reviewedByUid": uid,
        updatedAt: FieldValue.serverTimestamp(),
      };

      if (decision === "APPROVE") {
        update["prescription.pharmacistName"] = pharmacistName;
        update["prescription.pharmacistRegistrationNo"] = registrationNo;
      } else {
        if (!REJECTABLE.has(current)) {
          throw new ApiError(409, `An order in ${current} status can no longer be rejected here.`);
        }

        const nextStatus = current === "PLACED" || current === "PAID" ? "REJECTED" : "CANCELLED";
        update["prescription.rejectionReason"] = reason;
        update.orderStatus = nextStatus;
        update.rejectionReason = `Prescription rejected: ${reason}`;
        update.lastStatusChangedBy = "VENDOR";
        update.lastStatusChangedByUid = uid;
        update[nextStatus === "REJECTED" ? "rejectedAt" : "cancelledAt"] = FieldValue.serverTimestamp();

        if ("status" in order) update.status = nextStatus;

        if (String(order.paymentStatus ?? "").toUpperCase() === "PAID") {
          update.refundStatus = "REQUIRED";
          update.refundReason = "PRESCRIPTION_REJECTED";
        }
      }

      tx.update(ref, update);

      tx.set(ref.collection(SUBCOLLECTIONS.AUDIT_EVENTS).doc(), {
        type: "PRESCRIPTION_REVIEWED",
        decision,
        actor: "VENDOR",
        actorUid: uid,
        pharmacistName: pharmacistName ?? null,
        registrationNo: registrationNo ?? null,
        reason: reason ?? null,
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
      newStatus: decision === "APPROVE" ? previousStatus : "REJECTED",
    });

    return NextResponse.json({ success: true, orderId, decision });
  } catch (error) {
    return jsonError(error);
  }
}