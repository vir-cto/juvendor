// import { FieldValue } from "firebase-admin/firestore";
// import { NextResponse } from "next/server";
// import { COLLECTIONS } from "@/lib/shared-contracts/collections";
// import {
//   ApiError,
//   jsonError,
//   readJson,
//   requireUser,
//   requiredText,
// } from "@/lib/server/api";
// import { adminDb } from "@/lib/server/firebase-admin";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// export async function POST(request: Request) {
//   try {
//     const { uid } = await requireUser(request);
//     const body = await readJson(request);
//     const applicationId = requiredText(body.applicationId, "applicationId");

//     const db = adminDb();
//     const vendorRef = db.collection(COLLECTIONS.VENDORS).doc(applicationId);
//     const snapshot = await vendorRef.get();
//     const vendor = snapshot.data();

//     if (!snapshot.exists || vendor?.ownerUid !== uid) {
//       throw new ApiError(404, "Application not found.");
//     }

//     if (vendor.vendorStatus !== "DRAFT" && vendor.vendorStatus !== "REJECTED") {
//       throw new ApiError(409, "Application cannot be updated.");
//     }

//     // Only allow marking as waived if not already paid
//     if (vendor.joiningFeeStatus === "PAID") {
//       return NextResponse.json({ success: true, status: "PAID" });
//     }

//     await vendorRef.update({
//       joiningFeeStatus: "WAIVED",
//       joiningFeeOrderId: FieldValue.delete(),
//       updatedAt: FieldValue.serverTimestamp(),
//     });

//     return NextResponse.json({ success: true, status: "WAIVED" });
//   } catch (error) {
//     return jsonError(error);
//   }
// }













import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { isVendorModuleId } from "@/lib/constants/modules";
import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import { ApiError, readJson, requireUser, requiredText } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { resolveJoiningFee } from "@/lib/server/joining-fee";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function errorStatus(error: unknown): number {
  if (error instanceof ApiError) return error.status;
  if (
    error &&
    typeof error === "object" &&
    "status" in error &&
    typeof (error as { status: unknown }).status === "number"
  ) {
    return (error as { status: number }).status;
  }
  return 500;
}

export async function POST(request: Request) {
  try {
    const { uid } = await requireUser(request);
    const body = await readJson(request);
    const applicationId = requiredText(body.applicationId, "applicationId");
    const moduleIdFromBody =
      typeof body.moduleId === "string" ? body.moduleId.trim().toUpperCase() : "";

    const vendorRef = adminDb().collection(COLLECTIONS.VENDORS).doc(applicationId);
    const snapshot = await vendorRef.get();
    const vendor = snapshot.data();

    if (!snapshot.exists || vendor?.ownerUid !== uid) {
      throw new ApiError(404, "Application not found.");
    }

    const moduleId = moduleIdFromBody || String(vendor.selectedModule ?? "");
    if (!isVendorModuleId(moduleId) || vendor.selectedModule !== moduleId) {
      throw new ApiError(400, "The module does not match this application.");
    }
    if (vendor.vendorStatus !== "DRAFT" && vendor.vendorStatus !== "REJECTED") {
      throw new ApiError(409, "This application can no longer be changed.");
    }
    if (vendor.joiningFeeStatus === "PAID") {
      return NextResponse.json({ success: true, status: "PAID" });
    }
    if (vendor.joiningFeeStatus === "WAIVED") {
      return NextResponse.json({ success: true, status: "WAIVED", amountPaise: 0 });
    }

    const fee = await resolveJoiningFee(moduleId, request.headers.get("authorization"));
    if (fee.required && fee.amountPaise > 0) {
      return NextResponse.json(
        {
          error: "A registration fee is required for this module.",
          amountPaise: fee.amountPaise,
          required: true,
        },
        { status: 409 },
      );
    }

    await vendorRef.update({
      joiningFeeStatus: "WAIVED",
      joiningFeeAmountPaise: 0,
      joiningFeeWaivedAt: FieldValue.serverTimestamp(),
      joiningFeeOrderId: FieldValue.delete(),
      onboardingStep: "REVIEW",
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ success: true, status: "WAIVED", amountPaise: 0 });
  } catch (error) {
    console.error("[mark-joining-fee-waived]", error);
    const message = error instanceof Error ? error.message : "Could not skip the registration fee.";
    return NextResponse.json({ error: message }, { status: errorStatus(error) });
  }
}
