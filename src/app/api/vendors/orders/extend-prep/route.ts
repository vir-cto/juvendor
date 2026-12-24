import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { COLLECTIONS, SUBCOLLECTIONS } from "@/lib/shared-contracts/collections";
import { ApiError, jsonError, readJson, requiredText } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { requireActiveVendor } from "@/lib/server/vendor-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_TOTAL_MINUTES = 90;

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { uid, applicationId, moduleId } = await requireActiveVendor(request, body.applicationId);

    if (moduleId !== "FOOD") throw new ApiError(403, "Only restaurants set a preparation time.");

    const orderId = requiredText(body.orderId, "orderId", 120);
    const addMinutes = Number(body.addMinutes);

    if (![5, 10, 15].includes(addMinutes)) throw new ApiError(400, "Choose 5, 10 or 15 minutes.");

    const db = adminDb();
    const ref = db.collection(COLLECTIONS.ORDERS).doc(orderId);

    await db.runTransaction(async (tx) => {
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

      const current = String(order.orderStatus ?? order.status ?? "").toUpperCase();
      if (current !== "ACCEPTED" && current !== "PREPARING") {
        throw new ApiError(409, "Preparation time can only be extended while you are preparing the order.");
      }

      const previous = Number(order.prepTimeMinutes ?? 0);
      if (!previous) throw new ApiError(409, "This order has no preparation time to extend.");
      if (previous + addMinutes > MAX_TOTAL_MINUTES) {
        throw new ApiError(409, `Preparation time cannot go beyond ${MAX_TOTAL_MINUTES} minutes.`);
      }

      const baseMs = order.estimatedReadyAt instanceof Timestamp ? order.estimatedReadyAt.toMillis() : Date.now();

      tx.update(ref, {
        prepTimeMinutes: previous + addMinutes,
        estimatedReadyAt: Timestamp.fromMillis(baseMs + addMinutes * 60_000),
        prepExtensions: FieldValue.increment(1),
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.set(ref.collection(SUBCOLLECTIONS.AUDIT_EVENTS).doc(), {
        type: "PREP_TIME_EXTENDED",
        addMinutes,
        actor: "VENDOR",
        actorUid: uid,
        createdAt: FieldValue.serverTimestamp(),
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error);
  }
}