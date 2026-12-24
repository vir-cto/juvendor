
// // import { FieldValue } from "firebase-admin/firestore";
// // import { NextResponse } from "next/server";
// // import { isVendorModuleId } from "@/lib/constants/modules";
// // import { COLLECTIONS } from "@/lib/shared-contracts/collections";
// // import { createCashfreeOrder } from "@/lib/server/cashfree";
// // import {
// //   ApiError,
// //   jsonError,
// //   readJson,
// //   requireUser,
// //   requiredText,
// // } from "@/lib/server/api";
// // import { adminDb } from "@/lib/server/firebase-admin";
// // import { resolveJoiningFee } from "@/lib/server/joining-fee";

// // export const runtime = "nodejs";
// // export const dynamic = "force-dynamic";

// // function appUrl() {
// //   return (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
// // }

// // function tenDigitPhone(vendor: Record<string, unknown>) {
// //   const raw = String(vendor.phone ?? vendor.mobile ?? vendor.phoneNumber ?? "");
// //   const digits = raw.replace(/\D/g, "");
// //   return digits.length >= 10 ? digits.slice(-10) : "";
// // }

// // export async function POST(request: Request) {
// //   try {
// //     const { uid } = await requireUser(request);
// //     const body = await readJson(request);
// //     const applicationId = requiredText(body.applicationId, "applicationId");
// //     const moduleId = requiredText(body.moduleId, "moduleId");
// //     requiredText(body.idempotencyKey, "idempotencyKey", 100);

// //     if (!isVendorModuleId(moduleId)) {
// //       throw new ApiError(400, "Invalid module.");
// //     }

// //     const vendorRef = adminDb().collection(COLLECTIONS.VENDORS).doc(applicationId);
// //     const snapshot = await vendorRef.get();
// //     const vendor = snapshot.data();

// //     if (!snapshot.exists || vendor?.ownerUid !== uid) {
// //       throw new ApiError(404, "Application not found.");
// //     }
// //     if (vendor.selectedModule !== moduleId) {
// //       throw new ApiError(400, "The module does not match this application.");
// //     }
// //     if (vendor.joiningFeeStatus === "PAID") {
// //       return NextResponse.json({
// //         orderId: String(vendor.joiningFeeOrderId ?? ""),
// //         applicationId,
// //         amountPaise: Number(vendor.joiningFeeAmountPaise ?? 0),
// //         currency: "INR",
// //         status: "PAID",
// //       });
// //     }
// //     if (vendor.joiningFeeStatus === "WAIVED") {
// //       return NextResponse.json({
// //         orderId: `waived_${applicationId}`,
// //         applicationId,
// //         amountPaise: 0,
// //         currency: "INR",
// //         status: "WAIVED",
// //       });
// //     }

// //     const fee = await resolveJoiningFee(moduleId, request.headers.get("authorization"));
// //     if (!fee.required || fee.amountPaise <= 0) {
// //       await vendorRef.update({
// //         joiningFeeStatus: "WAIVED",
// //         joiningFeeAmountPaise: 0,
// //         joiningFeeWaivedAt: FieldValue.serverTimestamp(),
// //         joiningFeeOrderId: FieldValue.delete(),
// //         onboardingStep: "REVIEW",
// //         updatedAt: FieldValue.serverTimestamp(),
// //       });
// //       return NextResponse.json({
// //         orderId: `waived_${applicationId}`,
// //         applicationId,
// //         amountPaise: 0,
// //         currency: "INR",
// //         status: "WAIVED",
// //       });
// //     }
// //     if (fee.amountPaise < 100) {
// //       throw new ApiError(400, "The joining fee must be at least ₹1.");
// //     }

// //     const phone = tenDigitPhone(vendor);
// //     if (phone.length !== 10) {
// //       throw new ApiError(400, "Add a 10-digit phone number before paying the fee.");
// //     }

// //     const orderId = `fee_${applicationId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12)}_${Date.now()}`;
// //     const created = await createCashfreeOrder({
// //       orderId,
// //       amountPaise: fee.amountPaise,
// //       customerId: uid.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 50),
// //       customerPhone: phone,
// //       returnUrl: `${appUrl()}/onboarding/payment-status?order_id={order_id}`,
// //       note: `Vendor joining fee ${applicationId}`.slice(0, 40),
// //     });

// //     await vendorRef.update({
// //       joiningFeeOrderId: created.order_id,
// //       joiningFeeAmountPaise: fee.amountPaise,
// //       joiningFeeStatus: "PENDING",
// //       updatedAt: FieldValue.serverTimestamp(),
// //     });
// //     await adminDb().collection(COLLECTIONS.PAYMENT_ORDERS).doc(created.order_id).set({
// //       orderId: created.order_id,
// //       applicationId,
// //       ownerUid: uid,
// //       moduleId,
// //       purpose: "JOINING_FEE",
// //       provider: "CASHFREE",
// //       amountPaise: fee.amountPaise,
// //       currency: "INR",
// //       status: "CREATED",
// //       paymentSessionId: created.payment_session_id ?? "",
// //       createdAt: FieldValue.serverTimestamp(),
// //     });

// //     return NextResponse.json({
// //       orderId: created.order_id,
// //       applicationId,
// //       amountPaise: fee.amountPaise,
// //       currency: "INR",
// //       status: "CREATED",
// //       paymentSessionId: created.payment_session_id,
// //     });
// //   } catch (error) {
// //     return jsonError(error);
// //   }
// // }













// import { FieldValue } from "firebase-admin/firestore";
// import { NextResponse } from "next/server";
// import { isVendorModuleId } from "@/lib/constants/modules";
// import { COLLECTIONS } from "@/lib/shared-contracts/collections";
// import { createRazorpayOrder } from "@/lib/server/razorpay";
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

// function tenDigitPhone(vendor: Record<string, unknown>) {
//   const raw = String(vendor.phone ?? vendor.mobile ?? vendor.phoneNumber ?? "");
//   const digits = raw.replace(/\D/g, "");
//   return digits.length >= 10 ? digits.slice(-10) : "";
// }

// export async function POST(request: Request) {
//   try {
//     const { uid } = await requireUser(request);
//     const body = await readJson(request);
//     const applicationId = requiredText(body.applicationId, "applicationId");
//     const moduleId = requiredText(body.moduleId, "moduleId");
//     requiredText(body.idempotencyKey, "idempotencyKey", 100);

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
//     if (vendor.joiningFeeStatus === "PAID") {
//       return NextResponse.json({
//         orderId: String(vendor.joiningFeeOrderId ?? ""),
//         applicationId,
//         amountPaise: Number(vendor.joiningFeeAmountPaise ?? 0),
//         currency: "INR",
//         status: "PAID",
//       });
//     }
//     if (vendor.joiningFeeStatus === "WAIVED") {
//       return NextResponse.json({
//         orderId: `waived_${applicationId}`,
//         applicationId,
//         amountPaise: 0,
//         currency: "INR",
//         status: "WAIVED",
//       });
//     }

//     const fee = await resolveJoiningFee(moduleId, request.headers.get("authorization"));
//     if (!fee.required || fee.amountPaise <= 0) {
//       await vendorRef.update({
//         joiningFeeStatus: "WAIVED",
//         joiningFeeAmountPaise: 0,
//         joiningFeeWaivedAt: FieldValue.serverTimestamp(),
//         joiningFeeOrderId: FieldValue.delete(),
//         onboardingStep: "REVIEW",
//         updatedAt: FieldValue.serverTimestamp(),
//       });
//       return NextResponse.json({
//         orderId: `waived_${applicationId}`,
//         applicationId,
//         amountPaise: 0,
//         currency: "INR",
//         status: "WAIVED",
//       });
//     }
//     if (fee.amountPaise < 100) {
//       throw new ApiError(400, "The joining fee must be at least ₹1.");
//     }

//     const phone = tenDigitPhone(vendor);
//     if (phone.length !== 10) {
//       throw new ApiError(400, "Add a 10-digit phone number before paying the fee.");
//     }

//     const orderId = `fee_${applicationId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12)}_${Date.now()}`;
//     const created = await createRazorpayOrder({
//       receipt: orderId,
//       amountPaise: fee.amountPaise,
//       notes: {
//         purpose: "VENDOR_JOINING_FEE",
//         applicationId,
//         paymentDocId: orderId,
//       },
//     });

//     await vendorRef.update({
//       joiningFeeOrderId: created.razorpayOrderId,
//       joiningFeeReceipt: orderId,
//       joiningFeeAmountPaise: fee.amountPaise,
//       joiningFeeStatus: "PENDING",
//       updatedAt: FieldValue.serverTimestamp(),
//     });
//     await adminDb().collection(COLLECTIONS.PAYMENT_ORDERS).doc(orderId).set({
//       orderId,
//       razorpayOrderId: created.razorpayOrderId,
//       applicationId,
//       ownerUid: uid,
//       moduleId,
//       purpose: "JOINING_FEE",
//       provider: "RAZORPAY",
//       amountPaise: fee.amountPaise,
//       currency: "INR",
//       status: "CREATED",
//       createdAt: FieldValue.serverTimestamp(),
//     });

//     return NextResponse.json({
//       orderId,
//       applicationId,
//       amountPaise: fee.amountPaise,
//       currency: "INR",
//       status: "CREATED",
//       keyId: created.keyId,
//       razorpayOrderId: created.razorpayOrderId,
//     });
//   } catch (error) {
//     return jsonError(error);
//   }
// }




















import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { isVendorModuleId } from "@/lib/constants/modules";
import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import { createRazorpayOrder } from "@/lib/server/razorpay";
import { ApiError, jsonError, readJson, requireUser, requiredText } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { resolveJoiningFee } from "@/lib/server/joining-fee";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function tenDigitPhone(vendor: Record<string, unknown>) {
  const digits = String(vendor.phone ?? vendor.mobile ?? vendor.phoneNumber ?? "").replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : "";
}

export async function POST(request: Request) {
  try {
    const { uid } = await requireUser(request);
    const body = await readJson(request);
    const applicationId = requiredText(body.applicationId, "applicationId");
    const moduleId = requiredText(body.moduleId, "moduleId");
    requiredText(body.idempotencyKey, "idempotencyKey", 100);
    if (!isVendorModuleId(moduleId)) throw new ApiError(400, "Invalid module.");

    const vendorRef = adminDb().collection(COLLECTIONS.VENDORS).doc(applicationId);
    const snapshot = await vendorRef.get();
    const vendor = snapshot.data();
    if (!snapshot.exists || vendor?.ownerUid !== uid) throw new ApiError(404, "Application not found.");
    if (vendor.selectedModule !== moduleId) throw new ApiError(400, "The module does not match this application.");
    if (vendor.joiningFeeStatus === "PAID") {
      return NextResponse.json({
        orderId: String(vendor.joiningFeeOrderId ?? ""),
        applicationId,
        amountPaise: Number(vendor.joiningFeeAmountPaise ?? 0),
        currency: "INR",
        status: "PAID",
      });
    }

    const fee = await resolveJoiningFee(moduleId, request.headers.get("authorization"));
    const phone = tenDigitPhone(vendor);
    if (phone.length !== 10) throw new ApiError(400, "Add a 10-digit phone number before paying the fee.");

    const orderId = `fee_${applicationId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12)}_${Date.now()}`;
    const created = await createRazorpayOrder({
      receipt: orderId,
      amountPaise: fee.amountPaise,
      notes: { purpose: "VENDOR_JOINING_FEE", applicationId, paymentDocId: orderId },
    });
    await vendorRef.update({
      joiningFeeOrderId: created.razorpayOrderId,
      joiningFeeReceipt: orderId,
      joiningFeeAmountPaise: fee.amountPaise,
      joiningFeeStatus: "PENDING",
      updatedAt: FieldValue.serverTimestamp(),
    });
    await adminDb().collection(COLLECTIONS.PAYMENT_ORDERS).doc(orderId).set({
      orderId,
      razorpayOrderId: created.razorpayOrderId,
      applicationId,
      ownerUid: uid,
      moduleId,
      purpose: "JOINING_FEE",
      provider: "RAZORPAY",
      amountPaise: fee.amountPaise,
      currency: "INR",
      status: "CREATED",
      createdAt: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({
      orderId,
      applicationId,
      amountPaise: fee.amountPaise,
      currency: "INR",
      status: "CREATED",
      keyId: created.keyId,
      razorpayOrderId: created.razorpayOrderId,
    });
  } catch (error) {
    return jsonError(error);
  }
}
