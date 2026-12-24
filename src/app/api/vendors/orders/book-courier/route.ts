import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { ApiError, jsonError, readJson, requiredText } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { requireActiveVendor } from "@/lib/server/vendor-access";

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { applicationId, moduleId } = await requireActiveVendor(request, body.applicationId);
    if (moduleId !== "SHOPPING") throw new ApiError(403, "Only shopping uses a courier.");
    const orderId = requiredText(body.orderId, "orderId", 120);
    const base = process.env.SHADOWFAX_API_BASE?.replace(/\/$/, "");
    const token = process.env.SHADOWFAX_TOKEN;
    if (!base || !token) throw new ApiError(503, "Shadowfax is not configured.");
    const ref = adminDb().collection("vendor_orders").doc(orderId);
    const snap = await ref.get();
    const order = snap.data();
    if (!snap.exists || order?.applicationId !== applicationId) throw new ApiError(404, "Order not found.");
    if (order.shipment?.awb) return NextResponse.json({ awb: order.shipment.awb, alreadyBooked: true });
    const response = await fetch(`${base}/api/v2/clients/orders/`, {
      method: "POST",
      headers: { Authorization: `Token ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        order_details: {
          client_order_id: order.publicCode ?? orderId,
          actual_weight: Number(order.parcelWeightKg ?? 0.5),
          product_value: Number(order.grossAmountPaise ?? 0) / 100,
          payment_mode: order.paymentMethod === "COD" ? "COD" : "Prepaid",
          cod_amount: order.paymentMethod === "COD" ? Number(order.grossAmountPaise ?? 0) / 100 : 0,
        },
        pickup_details: order.pickup ?? {},
        delivery_details: order.drop ?? {},
        rto_details: order.pickup ?? {},
      }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new ApiError(502, payload.message ?? "Shadowfax did not accept the shipment.");
    const awb = String(payload.awb_number ?? payload.awb ?? payload.data?.awb_number ?? "");
    if (!awb) throw new ApiError(502, "Shadowfax did not return an AWB.");
    await ref.update({
      shipment: { courier: "SHADOWFAX", awb, labelUrl: payload.label_url ?? payload.data?.label_url ?? "", bookedAt: FieldValue.serverTimestamp() },
      updatedAt: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({ awb });
  } catch (error) {
    return jsonError(error);
  }
}