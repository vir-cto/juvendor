import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { COLLECTIONS, SUBCOLLECTIONS } from "@/lib/shared-contracts/collections";
import { ApiError, jsonError, optionalText, readJson, requiredText } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { requireActiveVendor } from "@/lib/server/vendor-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ORDER_MODULES = new Set(["FOOD", "MART", "PHARMACY", "SHOPPING"]);
const EDITABLE = new Set(["PLACED", "PAID", "ACCEPTED", "PREPARING"]);

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { uid, applicationId, moduleId } = await requireActiveVendor(request, body.applicationId);

    if (!ORDER_MODULES.has(moduleId)) throw new ApiError(403, "This module does not use orders.");

    const orderId = requiredText(body.orderId, "orderId", 120);
    const itemIndex = Number(body.itemIndex);
    const reason = optionalText(body.reason, 200) ?? "Item unavailable";

    if (!Number.isInteger(itemIndex) || itemIndex < 0) throw new ApiError(400, "Choose an item.");

    const db = adminDb();
    const ref = db.collection(COLLECTIONS.ORDERS).doc(orderId);

    await db.runTransaction(async (tx) => {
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

      const current = String(order.orderStatus ?? order.status ?? "PLACED").toUpperCase();
      if (!EDITABLE.has(current)) throw new ApiError(409, `An order in ${current} status cannot be edited.`);

      const key = Array.isArray(order.items) ? "items" : "orderItems";
      const items = (Array.isArray(order[key]) ? [...order[key]] : []) as Record<string, unknown>[];
      const target = items[itemIndex];

      if (!target) throw new ApiError(404, "Item not found.");
      if (target.unavailable === true) throw new ApiError(409, "This item is already marked unavailable.");

      const remaining = items.filter((item, index) => index !== itemIndex && item.unavailable !== true);
      if (remaining.length === 0) {
        throw new ApiError(409, "This is the last item. Cancel or reject the whole order instead.");
      }

      items[itemIndex] = { ...target, unavailable: true, unavailableReason: reason };

      const lineTotal = (item: Record<string, unknown>) =>
        Number(item.totalPricePaise ?? Number(item.quantity ?? 0) * Number(item.unitPricePaise ?? item.pricePaise ?? 0)) || 0;

      const removedPaise = items.filter((i) => i.unavailable === true).reduce((sum, i) => sum + lineTotal(i), 0);
      const originalTotal = Number(
        order.originalTotalPaise ?? order.totalAmountPaise ?? order.totalPaise ?? order.amountPaise ?? 0
      );

      const update: Record<string, unknown> = {
        [key]: items,
        originalTotalPaise: originalTotal,
        adjustment: { removedPaise, reason, updatedAt: new Date().toISOString() },
        adjustedTotalPaise: Math.max(0, originalTotal - removedPaise),
        updatedAt: FieldValue.serverTimestamp(),
      };

      // Support pays refunds manually. Taxes and packing are not recalculated here.
      if (String(order.paymentStatus ?? "").toUpperCase() === "PAID") {
        update.refundStatus = "REQUIRED";
        update.refundAmountPaise = removedPaise;
        update.refundReason = "ITEM_UNAVAILABLE";
      }

      tx.update(ref, update);

      tx.set(ref.collection(SUBCOLLECTIONS.AUDIT_EVENTS).doc(), {
        type: "ORDER_ITEM_UNAVAILABLE",
        itemIndex,
        itemName: String(target.name ?? target.productName ?? ""),
        actor: "VENDOR",
        actorUid: uid,
        reason,
        createdAt: FieldValue.serverTimestamp(),
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error);
  }
}