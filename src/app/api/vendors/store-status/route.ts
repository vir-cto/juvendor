// import { FieldValue } from "firebase-admin/firestore";
// import { NextResponse } from "next/server";

// import { COLLECTIONS } from "@/lib/shared-contracts/collections";
// import { ApiError, jsonError, readJson } from "@/lib/server/api";
// import { adminDb } from "@/lib/server/firebase-admin";
// import { recordAudit, requireActiveVendor } from "@/lib/server/vendor-access";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// export async function POST(request: Request) {
//   try {
//     const body = await readJson(request);
//     const { uid, applicationId, vendor } = await requireActiveVendor(
//       request,
//       body.applicationId,
//     );

//     const storeStatus = String(body.storeStatus ?? "").toUpperCase();

//     if (storeStatus !== "OPEN" && storeStatus !== "CLOSED") {
//       throw new ApiError(400, "storeStatus must be OPEN or CLOSED.");
//     }

//     await adminDb().collection(COLLECTIONS.VENDORS).doc(applicationId).update({
//       storeStatus,
//       storeStatusUpdatedAt: FieldValue.serverTimestamp(),
//       updatedAt: FieldValue.serverTimestamp(),
//     });

//     await recordAudit({
//       applicationId,
//       ownerUid: uid,
//       event: "STORE_STATUS_CHANGED",
//       resourceType: "vendor",
//       resourceId: applicationId,
//       previousStatus: String(vendor.storeStatus ?? "CLOSED"),
//       newStatus: storeStatus,
//     });

//     return NextResponse.json({ success: true, storeStatus });
//   } catch (error) {
//     return jsonError(error);
//   }
// }
















import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import { ApiError, jsonError, readJson } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { requireActiveVendor } from "@/lib/server/vendor-access";
import { parseSchedule, validateSchedule } from "@/lib/utils/storeHours";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { applicationId } = await requireActiveVendor(request, body.applicationId);

    const schedule = parseSchedule(body.storeHours);
    const problem = validateSchedule(schedule);
    if (problem) throw new ApiError(400, problem);

    await adminDb().collection(COLLECTIONS.VENDORS).doc(applicationId).update({
      storeHours: schedule,
      autoStoreHours: body.autoStoreHours === true,
      storeHoursTimezone: "Asia/Kolkata",
      lastScheduledState: FieldValue.delete(), // makes the scheduler apply the new hours right away
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error);
  }
}