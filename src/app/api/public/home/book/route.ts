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
    const serviceId = requiredText(body.serviceId, "serviceId");
    const slot = requiredText(body.slot, "slot");
    const vendor = await adminDb().collection("vendors").doc(applicationId).get();
    if (!vendor.exists || vendor.data()?.vendorStatus !== "ACTIVE") {
      throw new ApiError(409, "This provider is not open.");
    }
    const ref = adminDb().collection("appointments").doc();
    await ref.set({
      applicationId,
      ownerUid: String(vendor.data()?.ownerUid ?? ""),
      serviceId,
      customerId: uid,
      moduleId: "HOME_SERVICES",
      slot,
      address: String(body.address ?? ""),
      status: "REQUESTED",
      totalAmountPaise: Math.round(Number(body.totalAmountPaise ?? 0)),
      createdAt: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({ appointmentId: ref.id, status: "REQUESTED" }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}