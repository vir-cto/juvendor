import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebase-admin";
import { ApiError, jsonError, readJson, requireUser, requiredText } from "@/lib/server/api";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const { uid } = await requireUser(request);
    const body = await readJson(request);
    const applicationId = requiredText(body.applicationId, "applicationId");
    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) throw new ApiError(400, "Add at least one product.");
    const vendor = await adminDb().collection("vendors").doc(applicationId).get();
    if (!vendor.exists || vendor.data()?.vendorStatus !== "ACTIVE") {
      throw new ApiError(409, "This shop is not open.");
    }
    const ref = adminDb().collection("vendor_orders").doc();
    await ref.set({
      applicationId,
      ownerUid: String(vendor.data()?.ownerUid ?? ""),
      customerId: uid,
      moduleId: "SHOPPING",
      items,
      orderStatus: "PLACED",
      paymentStatus: "PENDING",
      totalAmountPaise: Math.round(Number(body.totalAmountPaise ?? 0)),
      currency: "INR",
      createdAt: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({ orderId: ref.id, status: "PLACED" }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}