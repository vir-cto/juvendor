// import { FieldValue } from "firebase-admin/firestore";
// import { NextResponse } from "next/server";

// import { isVendorModuleId } from "@/lib/constants/modules";
// import { COLLECTIONS } from "@/lib/shared-contracts/collections";
// import {
//   ApiError,
//   jsonError,
//   readJson,
//   requireUser,
//   requiredText,
// } from "@/lib/server/api";
// import { adminDb } from "@/lib/server/firebase-admin";
// import { resolveJoiningFee } from "@/lib/server/joining-fee";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// export async function POST(request: Request) {
//   try {
//     const { uid } = await requireUser(request);
//     const body = await readJson(request);

//     const applicationId = requiredText(body.applicationId, "applicationId");
//     const moduleId = requiredText(body.moduleId, "moduleId");

//     if (!isVendorModuleId(moduleId)) {
//       throw new ApiError(400, "Invalid module.");
//     }

//     const vendorRef = adminDb().collection(COLLECTIONS.VENDORS).doc(applicationId);
//     const snapshot = await vendorRef.get();
//     const vendor = snapshot.data();

//     if (!snapshot.exists || vendor?.ownerUid !== uid) {
//       throw new ApiError(404, "Application not found.");
//     }

//     if (vendor.selectedModule !== moduleId) {
//       throw new ApiError(400, "The module does not match this application.");
//     }

//     if (vendor.vendorStatus !== "DRAFT" && vendor.vendorStatus !== "REJECTED") {
//       throw new ApiError(409, "This application can no longer be changed.");
//     }

//     if (vendor.documentsSubmitted !== true) {
//       throw new ApiError(409, "Upload your documents first.");
//     }

//     // A vendor who already paid keeps the paid status.
//     if (vendor.joiningFeeStatus === "PAID") {
//       return NextResponse.json({ success: true, status: "PAID" });
//     }

//     const fee = await resolveJoiningFee(
//       moduleId,
//       request.headers.get("authorization"),
//     );

//     if (fee.amountPaise > 0) {
//       throw new ApiError(409, "A registration fee is required for this module.");
//     }

//     await vendorRef.update({
//       joiningFeeStatus: "WAIVED",
//       joiningFeeAmountPaise: 0,
//       joiningFeeWaivedAt: FieldValue.serverTimestamp(),
//       onboardingStep: "REVIEW",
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
    const moduleId = requiredText(body.moduleId, "moduleId").toUpperCase();

    if (!isVendorModuleId(moduleId)) {
      throw new ApiError(400, "Invalid module.");
    }

    const vendorRef = adminDb().collection(COLLECTIONS.VENDORS).doc(applicationId);
    const snapshot = await vendorRef.get();
    const vendor = snapshot.data();

    if (!snapshot.exists || vendor?.ownerUid !== uid) {
      throw new ApiError(404, "Application not found.");
    }
    if (vendor.selectedModule !== moduleId) {
      throw new ApiError(400, "The module does not match this application.");
    }
    if (vendor.vendorStatus !== "DRAFT" && vendor.vendorStatus !== "REJECTED") {
      throw new ApiError(409, "This application can no longer be changed.");
    }
    if (vendor.documentsSubmitted !== true) {
      throw new ApiError(409, "Upload your documents first.");
    }
    if (vendor.joiningFeeStatus === "PAID") {
      return NextResponse.json({ success: true, status: "PAID" });
    }
    if (vendor.joiningFeeStatus === "WAIVED") {
      return NextResponse.json({ success: true, status: "WAIVED" });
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
      onboardingStep: "REVIEW",
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ success: true, status: "WAIVED" });
  } catch (error) {
    console.error("[waive-vendor-joining-fee]", error);
    const message = error instanceof Error ? error.message : "Could not skip the registration fee.";
    return NextResponse.json({ error: message }, { status: errorStatus(error) });
  }
}
