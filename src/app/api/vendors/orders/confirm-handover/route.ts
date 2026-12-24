import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { COLLECTIONS, SUBCOLLECTIONS } from "@/lib/shared-contracts/collections";
import { ApiError, jsonError, optionalText, readJson, requiredText } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { requireActiveVendor } from "@/lib/server/vendor-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ORDER_MODULES = new Set(["FOOD", "MART", "PHARMACY", "SHOPPING"]);
const MAX_ATTEMPTS = 5;

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { uid, applicationId, moduleId } = await requireActiveVendor(request, body.applicationId);

    if (!ORDER_MODULES.has(moduleId)) throw new ApiError(403, "This module does not use orders.");

    const orderId = requiredText(body.orderId, "orderId", 120);
    const code = (optionalText(body.code, 12) ?? "").trim();

    const db = adminDb();
    const ref = db.collection(COLLECTIONS.ORDERS).doc(orderId);
    const otpRef = ref.collection("secrets").doc("handoverOtp");

    const result = await db.runTransaction(async (tx): Promise<{ ok: true } | { remaining: number }> => {
      const [snapshot, otpSnap] = await Promise.all([
        tx.get(ref),
        moduleId === "SHOPPING" ? Promise.resolve(null) : tx.get(otpRef),
      ]);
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

      const status = String(order.orderStatus ?? order.status ?? "").toUpperCase();
      if (status !== "READY" && status !== "PACKED") {
        throw new ApiError(409, "Hand-over can only be confirmed once the order is ready.");
      }
      if (order.handoverStatus === "HANDED_OVER") {
        throw new ApiError(409, "This order is already handed over.");
      }

      const attempts = Number(order.handoverFailedAttempts ?? 0);
      let mode = "MANUAL";
      let expected = "";

      if (moduleId === "SHOPPING") {
        const awb = String((order.shipment as { awb?: unknown } | undefined)?.awb ?? "");
        if (!awb) {
          throw new ApiError(409, "The courier has not been booked yet. Wait for the shipping label.");
        }
        mode = "AWB";
        expected = awb.slice(-4).toLowerCase();
      } else {
        const secret = otpSnap?.exists ? otpSnap.data() : undefined;
        expected = String(secret?.otp ?? "");
        if (!expected || String(secret?.source ?? "RIDER") !== "RIDER") {
          throw new ApiError(409, "The rider has not issued a handover code yet.");
        }
        mode = "OTP";
      }
      if (mode !== "MANUAL") {
        if (attempts >= MAX_ATTEMPTS) {
          throw new ApiError(429, "Too many wrong codes. Contact support to confirm this hand-over.");
        }
        if (!code) {
          throw new ApiError(400, mode === "AWB" ? "Enter the last 4 characters of the AWB." : "Enter the rider's code.");
        }
        if (code.toLowerCase() !== expected) {
          tx.update(ref, { handoverFailedAttempts: attempts + 1, updatedAt: FieldValue.serverTimestamp() });
          return { remaining: Math.max(0, MAX_ATTEMPTS - attempts - 1) };
        }
      }

      tx.update(ref, {
        handoverStatus: "HANDED_OVER",
        handedOverAt: FieldValue.serverTimestamp(),
        handoverMode: mode,
        handoverConfirmedByUid: uid,
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.set(ref.collection(SUBCOLLECTIONS.AUDIT_EVENTS).doc(), {
        type: "HANDOVER_CONFIRMED",
        mode,
        actor: "VENDOR",
        actorUid: uid,
        createdAt: FieldValue.serverTimestamp(),
      });

      return { ok: true };
    });

    if ("remaining" in result) {
      throw new ApiError(
        400,
        result.remaining > 0 ? `Wrong code. ${result.remaining} attempt(s) left.` : "Wrong code. No attempts left.",
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error);
  }
}