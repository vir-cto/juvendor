// import { FieldValue } from "firebase-admin/firestore";
// import { NextResponse } from "next/server";
// import { resolveJoiningFee } from "@/lib/server/joining-fee";
// import { getDocumentRequirements } from "@/lib/constants/documents";
// import { COLLECTIONS } from "@/lib/shared-contracts/collections";
// import {
//   ApiError,
//   jsonError,
//   readJson,
//   requireUser,
//   requiredText,
// } from "@/lib/server/api";
// import { adminDb } from "@/lib/server/firebase-admin";
// import {
//   VENDOR_BANK_PRIVATE,
//   syncJoiningFeeOrder,
// } from "@/lib/server/vendor-payments";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// const PIN_MODULES = new Set(["FOOD", "MART", "PHARMACY", "SHOPPING", "STAY"]);

// const REQUIRED_FIELDS: Array<[string, string]> = [
//   ["fullName", "Full name"],
//   ["phone", "Mobile number"],
//   ["businessName", "Business name"],
//   ["businessType", "Business type"],
//   ["address", "Business address"],
//   ["city", "City"],
//   ["stateName", "State"],
//   ["pincode", "PIN code"],
//   ["bankAccountHolder", "Account holder name"],
//   ["bankName", "Bank name"],
//   ["bankIfsc", "IFSC code"],
//   ["bankAccountLast4", "Bank account number"],
// ];

// function hasText(value: unknown): boolean {
//   return typeof value === "string" && value.trim().length > 0;
// }

// export async function POST(request: Request) {
//   try {
//     const { uid } = await requireUser(request);
//     const body = await readJson(request);

//     const applicationId = requiredText(body.applicationId, "applicationId");
//     const paymentOrderId =
//       typeof body.paymentOrderId === "string"
//         ? body.paymentOrderId.trim().slice(0, 60)
//         : "";

//     const db = adminDb();
//     const vendorRef = db.collection(COLLECTIONS.VENDORS).doc(applicationId);
//     const vendorSnapshot = await vendorRef.get();
//     const vendor = vendorSnapshot.data();

//     if (!vendorSnapshot.exists || vendor?.ownerUid !== uid) {
//       throw new ApiError(404, "Application not found.");
//     }

//     if (vendor.vendorStatus !== "DRAFT" && vendor.vendorStatus !== "REJECTED") {
//       throw new ApiError(409, "This application cannot be submitted again.");
//     }

//     const moduleId = String(vendor.selectedModule ?? "");
//     const problems: string[] = [];

//     for (const [field, label] of REQUIRED_FIELDS) {
//       if (!hasText(vendor[field])) {
//         problems.push(label);
//       }
//     }

//     if (
//       PIN_MODULES.has(moduleId) &&
//       (typeof vendor.latitude !== "number" ||
//         typeof vendor.longitude !== "number")
//     ) {
//       problems.push("Business location pin");
//     }

//     if (
//       moduleId === "HOME_SERVICES" &&
//       (!Array.isArray(vendor.servicePincodes) ||
//         vendor.servicePincodes.length === 0)
//     ) {
//       problems.push("Service PIN codes");
//     }

//     const bankSnapshot = await db
//       .collection(VENDOR_BANK_PRIVATE)
//       .doc(applicationId)
//       .get();

//     if (!bankSnapshot.exists) {
//       problems.push("Bank account details");
//     }

//     const requirements = getDocumentRequirements(moduleId);

//     if (!requirements) {
//       throw new ApiError(400, "Invalid module on this application.");
//     }

//     const documentSnapshot = await db
//       .collection(COLLECTIONS.VENDOR_DOCUMENTS)
//       .where("applicationId", "==", applicationId)
//       .where("ownerUid", "==", uid)
//       .get();

//     const reviewByType = new Map<string, string>();

//     documentSnapshot.docs.forEach((item) => {
//       reviewByType.set(
//         String(item.data().documentType),
//         String(item.data().reviewStatus ?? "PENDING"),
//       );
//     });

//     for (const requirement of requirements) {
//       if (!requirement.required) continue;

//       const review = reviewByType.get(requirement.id);

//       if (!review || review === "REJECTED") {
//         problems.push(requirement.label);
//       }
//     }

//     if (problems.length > 0) {
//       throw new ApiError(
//         400,
//         `Complete these before submitting: ${problems.join(", ")}.`,
//       );
//     }

//     // Fee is controlled only by ERP
//     const fee = await resolveJoiningFee(
//       moduleId,
//       request.headers.get("authorization"),
//     );

//     let feeStatus = "WAIVED";
//     let confirmedOrderId = "";

//     if (fee.required && fee.amountPaise > 0) {
//       if (!paymentOrderId) {
//         throw new ApiError(
//           402,
//           "Your registration fee is not paid. Go back and pay the fee.",
//         );
//       }

//       const order = await syncJoiningFeeOrder(paymentOrderId, uid);

//       if (order.applicationId !== applicationId || order.status !== "PAID") {
//         throw new ApiError(402, "Your joining-fee payment is not confirmed yet.");
//       }

//       feeStatus = "PAID";
//       confirmedOrderId = paymentOrderId;
//     } else if (vendor.joiningFeeStatus === "PAID") {
//       // Already paid earlier
//       feeStatus = "PAID";
//       confirmedOrderId = String(vendor.joiningFeeOrderId ?? "");
//     }

//     await db.runTransaction(async (tx) => {
//       const fresh = await tx.get(vendorRef);
//       const status = String(fresh.data()?.vendorStatus ?? "");

//       if (!fresh.exists || (status !== "DRAFT" && status !== "REJECTED")) {
//         throw new ApiError(409, "This application cannot be submitted again.");
//       }

//       tx.update(vendorRef, {
//         vendorStatus: "SUBMITTED",
//         accountStatus: "INACTIVE",
//         onboardingStep: "SUBMITTED",
//         joiningFeeStatus: feeStatus,
//         joiningFeeOrderId: confirmedOrderId || FieldValue.delete(),
//         rejectionReason: FieldValue.delete(),
//         submittedAt: FieldValue.serverTimestamp(),
//         updatedAt: FieldValue.serverTimestamp(),
//       });

//       tx.set(db.collection(COLLECTIONS.VENDOR_AUDIT_LOGS).doc(), {
//         vendorId: applicationId,
//         ownerUid: uid,
//         event: "APPLICATION_SUBMITTED",
//         previousStatus: status,
//         newStatus: "SUBMITTED",
//         actorUid: uid,
//         createdAt: FieldValue.serverTimestamp(),
//       });
//     });

//     return NextResponse.json({ success: true, status: "SUBMITTED" });
//   } catch (error) {
//     return jsonError(error);
//   }
// }



































// import { FieldValue } from "firebase-admin/firestore";
// import { NextResponse } from "next/server";
// import { resolveJoiningFee } from "@/lib/server/joining-fee";
// import { getDocumentRequirements } from "@/lib/constants/documents";
// import { COLLECTIONS } from "@/lib/shared-contracts/collections";
// import { ApiError, jsonError, readJson, requireUser, requiredText } from "@/lib/server/api";
// import { adminDb } from "@/lib/server/firebase-admin";
// import { VENDOR_BANK_PRIVATE, syncJoiningFeeOrder } from "@/lib/server/vendor-payments";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// const REQUIRED_FIELDS: Array<[string, string]> = [
//   ["fullName", "Full name"],
//   ["phone", "Mobile number"],
//   ["businessName", "Business name"],
//   ["businessType", "Business type"],
//   ["address", "Business address"],
//   ["city", "City"],
//   ["stateName", "State"],
//   ["pincode", "PIN code"],
//   ["stateId", "ERP state"],
//   ["districtId", "ERP district"],
//   ["cityId", "ERP city"],
//   ["bankAccountHolder", "Account holder name"],
//   ["bankName", "Bank name"],
//   ["bankIfsc", "IFSC code"],
//   ["bankAccountLast4", "Bank account number"],
// ];

// function hasText(value: unknown): boolean {
//   return typeof value === "string" && value.trim().length > 0;
// }

// export async function POST(request: Request) {
//   try {
//     const { uid } = await requireUser(request);
//     const body = await readJson(request);
//     const applicationId = requiredText(body.applicationId, "applicationId");
//     const paymentOrderId =
//       typeof body.paymentOrderId === "string" ? body.paymentOrderId.trim().slice(0, 60) : "";

//     const db = adminDb();
//     const vendorRef = db.collection(COLLECTIONS.VENDORS).doc(applicationId);
//     const vendorSnapshot = await vendorRef.get();
//     const vendor = vendorSnapshot.data();

//     if (!vendorSnapshot.exists || vendor?.ownerUid !== uid) {
//       throw new ApiError(404, "Application not found.");
//     }
//     if (vendor.vendorStatus !== "DRAFT" && vendor.vendorStatus !== "REJECTED") {
//       throw new ApiError(409, "This application cannot be submitted again.");
//     }

//     const moduleId = String(vendor.selectedModule ?? "");
//     const problems: string[] = [];

//     for (const [field, label] of REQUIRED_FIELDS) {
//       if (!hasText(vendor[field])) problems.push(label);
//     }
//     if (!/^\d{6}$/.test(String(vendor.pincode ?? ""))) {
//       problems.push("A 6-digit PIN code from the ERP list");
//     }
//     if (typeof vendor.latitude !== "number" || typeof vendor.longitude !== "number") {
//       problems.push("Business location pin");
//     }
//     if (moduleId === "HOME_SERVICES" && (!Array.isArray(vendor.servicePincodes) || vendor.servicePincodes.length === 0)) {
//       problems.push("Service PIN codes");
//     }

//     const pinSnap = await db.collection("geo_pincodes").doc(String(vendor.pincode ?? "")).get();
//     const pin = pinSnap.data();
//     if (!pinSnap.exists || pin?.active !== true || pin.cityId !== vendor.cityId || pin.stateId !== vendor.stateId || pin.districtId !== vendor.districtId) {
//       problems.push("PIN code that belongs to the selected city");
//     }

//     const bankSnapshot = await db.collection(VENDOR_BANK_PRIVATE).doc(applicationId).get();
//     if (!bankSnapshot.exists) problems.push("Bank account details");

//     const requirements = getDocumentRequirements(moduleId);
//     if (!requirements) throw new ApiError(400, "Invalid module on this application.");

//     const documentSnapshot = await db
//       .collection(COLLECTIONS.VENDOR_DOCUMENTS)
//       .where("applicationId", "==", applicationId)
//       .where("ownerUid", "==", uid)
//       .get();

//     const reviewByType = new Map<string, string>();
//     documentSnapshot.docs.forEach((item) => {
//       reviewByType.set(String(item.data().documentType), String(item.data().reviewStatus ?? "PENDING"));
//     });

//     for (const requirement of requirements) {
//       if (!requirement.required) continue;
//       const review = reviewByType.get(requirement.id);
//       if (!review || review === "REJECTED") problems.push(requirement.label);
//     }

//     if (problems.length > 0) {
//       throw new ApiError(400, `Complete these before submitting: ${problems.join(", ")}.`);
//     }

//     const fee = await resolveJoiningFee(moduleId, request.headers.get("authorization"));
//     let feeStatus = "WAIVED";
//     let confirmedOrderId = "";

//     if (fee.amountPaise > 0) {
//       if (!paymentOrderId) {
//         throw new ApiError(402, "Your registration fee is not paid. Go back and pay the fee.");
//       }
//       const order = await syncJoiningFeeOrder(paymentOrderId, uid);
//       if (order.applicationId !== applicationId || order.status !== "PAID") {
//         throw new ApiError(402, "Your joining-fee payment is not confirmed yet.");
//       }
//       feeStatus = "PAID";
//       confirmedOrderId = paymentOrderId;
//     } else if (vendor.joiningFeeStatus === "PAID") {
//       feeStatus = "PAID";
//       confirmedOrderId = String(vendor.joiningFeeOrderId ?? "");
//     }

//     await db.runTransaction(async (tx) => {
//       const fresh = await tx.get(vendorRef);
//       const status = String(fresh.data()?.vendorStatus ?? "");
//       if (!fresh.exists || (status !== "DRAFT" && status !== "REJECTED")) {
//         throw new ApiError(409, "This application cannot be submitted again.");
//       }
//       tx.update(vendorRef, {
//         vendorStatus: "SUBMITTED",
//         accountStatus: "INACTIVE",
//         onboardingStep: "SUBMITTED",
//         joiningFeeStatus: feeStatus,
//         joiningFeeOrderId: confirmedOrderId,
//         rejectionReason: FieldValue.delete(),
//         submittedAt: FieldValue.serverTimestamp(),
//         updatedAt: FieldValue.serverTimestamp(),
//       });
//       tx.set(db.collection(COLLECTIONS.VENDOR_AUDIT_LOGS).doc(), {
//         vendorId: applicationId,
//         ownerUid: uid,
//         event: "APPLICATION_SUBMITTED",
//         previousStatus: status,
//         newStatus: "SUBMITTED",
//         actorUid: uid,
//         createdAt: FieldValue.serverTimestamp(),
//       });
//     });

//     return NextResponse.json({ success: true, status: "SUBMITTED" });
//   } catch (error) {
//     return jsonError(error);
//   }
// }






















import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { resolveJoiningFee } from "@/lib/server/joining-fee";
import { getDocumentRequirements } from "@/lib/constants/documents";
import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import { ApiError, jsonError, readJson, requireUser, requiredText } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { VENDOR_BANK_PRIVATE, syncJoiningFeeOrder } from "@/lib/server/vendor-payments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const REQUIRED_FIELDS: Array<[string, string]> = [
  ["fullName", "Full name"],
  ["phone", "Mobile number"],
  ["businessName", "Business name"],
  ["businessType", "Business type"],
  ["address", "Business address"],
  ["city", "City"],
  ["stateName", "State"],
  ["pincode", "PIN code"],
  ["stateId", "ERP state"],
  ["districtId", "ERP district"],
  ["cityId", "ERP city"],
  ["bankAccountHolder", "Account holder name"],
  ["bankName", "Bank name"],
  ["bankIfsc", "IFSC code"],
  ["bankAccountLast4", "Bank account number"],
];

function hasText(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

export async function POST(request: Request) {
  try {
    const { uid } = await requireUser(request);
    const body = await readJson(request);
    const applicationId = requiredText(body.applicationId, "applicationId");
    const paymentOrderId =
      typeof body.paymentOrderId === "string" ? body.paymentOrderId.trim().slice(0, 60) : "";

    const db = adminDb();
    const vendorRef = db.collection(COLLECTIONS.VENDORS).doc(applicationId);
    const vendorSnapshot = await vendorRef.get();
    const vendor = vendorSnapshot.data();

    if (!vendorSnapshot.exists || vendor?.ownerUid !== uid) {
      throw new ApiError(404, "Application not found.");
    }
    if (vendor.vendorStatus !== "DRAFT" && vendor.vendorStatus !== "REJECTED") {
      throw new ApiError(409, "This application cannot be submitted again.");
    }

    const moduleId = String(vendor.selectedModule ?? "");
    const problems: string[] = [];

    for (const [field, label] of REQUIRED_FIELDS) {
      if (!hasText(vendor[field])) problems.push(label);
    }
    if (moduleId === "HOME_SERVICES" && (!Array.isArray(vendor.servicePincodes) || vendor.servicePincodes.length === 0)) {
      problems.push("Service PIN codes");
    }

    const pinSnap = await db.collection("geo_pincodes").doc(String(vendor.pincode ?? "")).get();
    const pin = pinSnap.data();
    if (!pinSnap.exists || pin?.active !== true || pin.cityId !== vendor.cityId || pin.stateId !== vendor.stateId || pin.districtId !== vendor.districtId) {
      problems.push("PIN code that belongs to the selected city");
    }

    const bankSnapshot = await db.collection(VENDOR_BANK_PRIVATE).doc(applicationId).get();
    if (!bankSnapshot.exists) problems.push("Bank account details");

    const requirements = getDocumentRequirements(moduleId);
    if (!requirements) throw new ApiError(400, "Invalid module on this application.");

    const documentSnapshot = await db
      .collection(COLLECTIONS.VENDOR_DOCUMENTS)
      .where("applicationId", "==", applicationId)
      .where("ownerUid", "==", uid)
      .get();

    const reviewByType = new Map<string, string>();
    documentSnapshot.docs.forEach((item) => {
      reviewByType.set(String(item.data().documentType), String(item.data().reviewStatus ?? "PENDING"));
    });

    for (const requirement of requirements) {
      if (!requirement.required) continue;
      const review = reviewByType.get(requirement.id);
      if (!review || review === "REJECTED") problems.push(requirement.label);
    }

    if (problems.length > 0) {
      throw new ApiError(400, `Complete these before submitting: ${problems.join(", ")}.`);
    }

    if (!vendor.stateId || !vendor.districtId || !vendor.cityId || !/^\d{6}$/.test(String(vendor.pincode ?? ""))) {
      throw new ApiError(400, "Choose state, district, city, and PIN code from the ERP list.");
    }
    if (typeof vendor.latitude !== "number" || typeof vendor.longitude !== "number") {
      throw new ApiError(400, "Drop the store pin on the map before submitting.");
    }

    const fee = await resolveJoiningFee(moduleId, request.headers.get("authorization"));
    let feeStatus = "WAIVED";
    let confirmedOrderId = "";

    if (fee.amountPaise > 0) {
      if (!paymentOrderId) {
        throw new ApiError(402, "Your registration fee is not paid. Go back and pay the fee.");
      }
      const order = await syncJoiningFeeOrder(paymentOrderId, uid);
      if (order.applicationId !== applicationId || order.status !== "PAID") {
        throw new ApiError(402, "Your joining-fee payment is not confirmed yet.");
      }
      feeStatus = "PAID";
      confirmedOrderId = paymentOrderId;
    } else if (vendor.joiningFeeStatus === "PAID") {
      feeStatus = "PAID";
      confirmedOrderId = String(vendor.joiningFeeOrderId ?? "");
    }

    await db.runTransaction(async (tx) => {
      const fresh = await tx.get(vendorRef);
      const status = String(fresh.data()?.vendorStatus ?? "");
      if (!fresh.exists || (status !== "DRAFT" && status !== "REJECTED")) {
        throw new ApiError(409, "This application cannot be submitted again.");
      }
      tx.update(vendorRef, {
        vendorStatus: "SUBMITTED",
        status: "SUBMITTED",
        accountStatus: "INACTIVE",
        onboardingStep: "SUBMITTED",
        joiningFeeStatus: feeStatus,
        joiningFeeOrderId: confirmedOrderId,
        rejectionReason: FieldValue.delete(),
        submittedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      tx.set(db.collection(COLLECTIONS.VENDOR_AUDIT_LOGS).doc(), {
        vendorId: applicationId,
        ownerUid: uid,
        event: "APPLICATION_SUBMITTED",
        previousStatus: status,
        newStatus: "SUBMITTED",
        actorUid: uid,
        createdAt: FieldValue.serverTimestamp(),
      });
    });

    return NextResponse.json({ success: true, status: "SUBMITTED" });
  } catch (error) {
    return jsonError(error);
  }
}