// import { FieldValue } from "firebase-admin/firestore";
// import { NextResponse } from "next/server";

// import { COLLECTIONS } from "@/lib/shared-contracts/collections";
// import {
//   ApiError,
//   jsonError,
//   optionalText,
//   readJson,
//   requiredText,
// } from "@/lib/server/api";
// import { adminDb } from "@/lib/server/firebase-admin";
// import { recordAudit, requireActiveVendor } from "@/lib/server/vendor-access";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// /** Server-only collection; ERP reads and applies these. */
// export const VENDOR_PROFILE_CHANGE_REQUESTS = "vendor_profile_change_requests";

// export async function POST(request: Request) {
//   try {
//     const body = await readJson(request);
//     const { uid, applicationId, moduleId, vendor } = await requireActiveVendor(
//       request,
//       body.applicationId,
//     );

//     if (String(vendor.profileChangeRequestStatus ?? "") === "PENDING") {
//       throw new ApiError(
//         409,
//         "A profile-change request is already waiting for review.",
//       );
//     }

//     const fullName = requiredText(body.fullName, "Full name", 100);
//     const phone = requiredText(body.phone, "Phone number", 15).replace(/\D/g, "");
//     const businessName = requiredText(body.businessName, "Business name", 150);
//     const address = requiredText(body.address, "Address", 500);
//     const city = requiredText(body.city, "City", 100);
//     const stateName = requiredText(body.stateName, "State", 100);
//     const pincode = requiredText(body.pincode, "PIN code", 6);
//     const businessType = optionalText(body.businessType, 100);
//     const reason = optionalText(body.reason, 300);

//     if (!/^[6-9]\d{9}$/.test(phone) && !/^\d{10,15}$/.test(phone)) {
//       throw new ApiError(400, "Enter a valid contact number.");
//     }

//     if (!/^\d{6}$/.test(pincode)) {
//       throw new ApiError(400, "Enter a valid six-digit PIN code.");
//     }

//     const db = adminDb();
//     const requestRef = db.collection(VENDOR_PROFILE_CHANGE_REQUESTS).doc();

//     await db.runTransaction(async (tx) => {
//       tx.set(requestRef, {
//         requestId: requestRef.id,
//         applicationId,
//         ownerUid: uid,
//         moduleId,
//         // Proposed identity — applied only when ERP approves
//         fullName,
//         phone,
//         businessName,
//         businessType: businessType || null,
//         address,
//         city,
//         stateName,
//         pincode,
//         reason: reason || null,
//         // Snapshot of current values for ERP comparison
//         previous: {
//           fullName: vendor.fullName ?? null,
//           phone: vendor.phone ?? null,
//           businessName: vendor.businessName ?? null,
//           businessType: vendor.businessType ?? null,
//           address: vendor.address ?? null,
//           city: vendor.city ?? null,
//           stateName: vendor.stateName ?? null,
//           pincode: vendor.pincode ?? null,
//         },
//         status: "PENDING",
//         createdAt: FieldValue.serverTimestamp(),
//         updatedAt: FieldValue.serverTimestamp(),
//       });

//       tx.update(db.collection(COLLECTIONS.VENDORS).doc(applicationId), {
//         profileChangeRequestStatus: "PENDING",
//         profileChangeRequestId: requestRef.id,
//         profileChangeRequestedAt: FieldValue.serverTimestamp(),
//         updatedAt: FieldValue.serverTimestamp(),
//       });
//     });

//     await recordAudit({
//       applicationId,
//       ownerUid: uid,
//       event: "PROFILE_CHANGE_REQUESTED",
//       resourceType: "profile_change_request",
//       resourceId: requestRef.id,
//       details: { businessName, city, pincode },
//     });

//     return NextResponse.json({
//       success: true,
//       requestId: requestRef.id,
//       message:
//         "Your profile-change request has been submitted for admin review. Live business details stay unchanged until JuERP approves.",
//     });
//   } catch (error) {
//     return jsonError(error);
//   }
// }


// import { FieldValue } from "firebase-admin/firestore";
// import { NextResponse } from "next/server";

// import { COLLECTIONS } from "@/lib/shared-contracts/collections";
// import {
//   ApiError,
//   jsonError,
//   optionalText,
//   readJson,
//   requiredText,
// } from "@/lib/server/api";
// import { adminDb } from "@/lib/server/firebase-admin";
// import { recordAudit, requireActiveVendor } from "@/lib/server/vendor-access";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// /** Server-only collection; ERP reads and applies these. */
// const VENDOR_PROFILE_CHANGE_REQUESTS = "vendor_profile_change_requests";

// export async function POST(request: Request) {
//   try {
//     const body = await readJson(request);
//     const { uid, applicationId, moduleId, vendor } = await requireActiveVendor(
//       request,
//       body.applicationId,
//     );

//     if (String(vendor.profileChangeRequestStatus ?? "") === "PENDING") {
//       throw new ApiError(
//         409,
//         "A profile-change request is already waiting for review.",
//       );
//     }

//     const fullName = requiredText(body.fullName, "Full name", 100);
//     const phone = requiredText(body.phone, "Phone number", 15).replace(/\D/g, "");
//     const businessName = requiredText(body.businessName, "Business name", 150);
//     const address = requiredText(body.address, "Address", 500);
//     const city = requiredText(body.city, "City", 100);
//     const stateName = requiredText(body.stateName, "State", 100);
//     const pincode = requiredText(body.pincode, "PIN code", 6);
//     const businessType = optionalText(body.businessType, 100);
//     const reason = optionalText(body.reason, 300);

//     if (!/^[6-9]\d{9}$/.test(phone) && !/^\d{10,15}$/.test(phone)) {
//       throw new ApiError(400, "Enter a valid contact number.");
//     }

//     if (!/^\d{6}$/.test(pincode)) {
//       throw new ApiError(400, "Enter a valid six-digit PIN code.");
//     }

//     const db = adminDb();
//     const requestRef = db.collection(VENDOR_PROFILE_CHANGE_REQUESTS).doc();

//     await db.runTransaction(async (tx) => {
//       tx.set(requestRef, {
//         requestId: requestRef.id,
//         applicationId,
//         ownerUid: uid,
//         moduleId,
//         // Proposed identity — applied only when ERP approves
//         fullName,
//         phone,
//         businessName,
//         businessType: businessType || null,
//         address,
//         city,
//         stateName,
//         pincode,
//         reason: reason || null,
//         // Snapshot of current values for ERP comparison
//         previous: {
//           fullName: vendor.fullName ?? null,
//           phone: vendor.phone ?? null,
//           businessName: vendor.businessName ?? null,
//           businessType: vendor.businessType ?? null,
//           address: vendor.address ?? null,
//           city: vendor.city ?? null,
//           stateName: vendor.stateName ?? null,
//           pincode: vendor.pincode ?? null,
//         },
//         status: "PENDING",
//         createdAt: FieldValue.serverTimestamp(),
//         updatedAt: FieldValue.serverTimestamp(),
//       });

//       tx.update(db.collection(COLLECTIONS.VENDORS).doc(applicationId), {
//         profileChangeRequestStatus: "PENDING",
//         profileChangeRequestId: requestRef.id,
//         profileChangeRequestedAt: FieldValue.serverTimestamp(),
//         updatedAt: FieldValue.serverTimestamp(),
//       });
//     });

//     await recordAudit({
//       applicationId,
//       ownerUid: uid,
//       event: "PROFILE_CHANGE_REQUESTED",
//       resourceType: "profile_change_request",
//       resourceId: requestRef.id,
//       details: { businessName, city, pincode },
//     });

//     return NextResponse.json({
//       success: true,
//       requestId: requestRef.id,
//       message:
//         "Your profile-change request has been submitted for admin review. Live business details stay unchanged until JuERP approves.",
//     });
//   } catch (error) {
//     return jsonError(error);
//   }
// }






















import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import {
  ApiError,
  jsonError,
  optionalText,
  readJson,
  requiredText,
} from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { recordAudit, requireActiveVendor } from "@/lib/server/vendor-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Server-only collection; ERP reads and applies these. */
const VENDOR_PROFILE_CHANGE_REQUESTS = "vendor_profile_change_requests";

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { uid, applicationId, moduleId, vendor } = await requireActiveVendor(
      request,
      body.applicationId,
    );

    if (String(vendor.profileChangeRequestStatus ?? "") === "PENDING") {
      throw new ApiError(
        409,
        "A profile-change request is already waiting for review.",
      );
    }

    const fullName = requiredText(body.fullName, "Full name", 100);
    const phone = requiredText(body.phone, "Phone number", 15).replace(/\D/g, "");
    const businessName = requiredText(body.businessName, "Business name", 150);
    const address = requiredText(body.address, "Address", 500);
    const city = requiredText(body.city, "City", 100);
    const stateName = requiredText(body.stateName, "State", 100);
    const pincode = requiredText(body.pincode, "PIN code", 6);
    const businessType = optionalText(body.businessType, 100);
    const reason = optionalText(body.reason, 300);

    if (!/^[6-9]\d{9}$/.test(phone) && !/^\d{10,15}$/.test(phone)) {
      throw new ApiError(400, "Enter a valid contact number.");
    }

    if (!/^\d{6}$/.test(pincode)) {
      throw new ApiError(400, "Enter a valid six-digit PIN code.");
    }

    const pinSnap = await adminDb().collection("geo_pincodes").doc(pincode).get();
    if (!pinSnap.exists || pinSnap.data()?.active !== true || pinSnap.data()?.cityId !== vendor.cityId) {
      throw new ApiError(400, "PIN code is not open for this store's city.");
    }

    const db = adminDb();
    const requestRef = db.collection(VENDOR_PROFILE_CHANGE_REQUESTS).doc();

    await db.runTransaction(async (tx) => {
      tx.set(requestRef, {
        requestId: requestRef.id,
        applicationId,
        ownerUid: uid,
        moduleId,
        // Proposed identity — applied only when ERP approves
        fullName,
        phone,
        businessName,
        businessType: businessType || null,
        address,
        city,
        stateName,
        pincode,
        reason: reason || null,
        // Snapshot of current values for ERP comparison
        previous: {
          fullName: vendor.fullName ?? null,
          phone: vendor.phone ?? null,
          businessName: vendor.businessName ?? null,
          businessType: vendor.businessType ?? null,
          address: vendor.address ?? null,
          city: vendor.city ?? null,
          stateName: vendor.stateName ?? null,
          pincode: vendor.pincode ?? null,
        },
        status: "PENDING",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.update(db.collection(COLLECTIONS.VENDORS).doc(applicationId), {
        profileChangeRequestStatus: "PENDING",
        profileChangeRequestId: requestRef.id,
        profileChangeRequestedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    });

    await recordAudit({
      applicationId,
      ownerUid: uid,
      event: "PROFILE_CHANGE_REQUESTED",
      resourceType: "profile_change_request",
      resourceId: requestRef.id,
      details: { businessName, city, pincode },
    });

    return NextResponse.json({
      success: true,
      requestId: requestRef.id,
      message:
        "Your profile-change request has been submitted for admin review. Live business details stay unchanged until JuERP approves.",
    });
  } catch (error) {
    return jsonError(error);
  }
}