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
    const propertyId = requiredText(body.propertyId, "propertyId");
    const checkIn = requiredText(body.checkIn, "checkIn");
    const checkOut = requiredText(body.checkOut, "checkOut");
    const vendor = await adminDb().collection("vendors").doc(applicationId).get();
    if (!vendor.exists || vendor.data()?.vendorStatus !== "ACTIVE") {
      throw new ApiError(409, "This stay is not open.");
    }
    const ref = adminDb().collection("bookings").doc();
    await ref.set({
      applicationId,
      ownerUid: String(vendor.data()?.ownerUid ?? ""),
      propertyId,
      customerId: uid,
      moduleId: "STAY",
      checkIn,
      checkOut,
      guests: Number(body.guests ?? 1),
      status: "REQUESTED",
      bookingStatus: "REQUESTED",
      totalAmountPaise: Math.round(Number(body.totalAmountPaise ?? 0)),
      createdAt: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({ bookingId: ref.id, status: "REQUESTED" }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}