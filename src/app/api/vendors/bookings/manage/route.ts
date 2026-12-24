import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { ApiError, jsonError, optionalText, readJson, requiredText } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { requireActiveVendor } from "@/lib/server/vendor-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_VENDOR_RESCHEDULES = 2;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { uid, applicationId, moduleId } = await requireActiveVendor(request, body.applicationId);

    if (moduleId !== "HOME_SERVICES") {
      throw new ApiError(403, "Only home-service vendors can use this.");
    }

    const bookingId = requiredText(body.bookingId, "bookingId", 120);
    const action = requiredText(body.action, "action", 20).toUpperCase();
    const collectionName = body.source === "appointments" ? "appointments" : "bookings";

    if (action === "RESCHEDULE" && collectionName === "bookings") {
      throw new ApiError(400, "Rescheduling is only available for appointment records.");
    }
    const db = adminDb();
    const ref = db.collection(collectionName).doc(bookingId);

    await db.runTransaction(async (tx) => {
      const snapshot = await tx.get(ref);
      const booking = snapshot.data();

      if (
        !snapshot.exists ||
        !booking ||
        booking.applicationId !== applicationId ||
        (booking.ownerUid && booking.ownerUid !== uid)
      ) {
        throw new ApiError(404, "Booking not found.");
      }

      const current = String(
        booking.appointmentStatus ?? booking.bookingStatus ?? booking.status ?? "REQUESTED"
      ).toUpperCase();

      if (action === "ASSIGN_STAFF") {
        if (current !== "CONFIRMED" && current !== "IN_PROGRESS") {
          throw new ApiError(409, "Staff can only be assigned to a confirmed job.");
        }

        const staffId = requiredText(body.staffId, "staffId", 120);
        const staffRef = db.collection("home_service_staff").doc(staffId);
        const staffSnap = await tx.get(staffRef);
        const staff = staffSnap.data();

        if (!staffSnap.exists || !staff || staff.ownerUid !== uid || staff.applicationId !== applicationId) {
          throw new ApiError(404, "Staff member not found.");
        }
        if (staff.isActive === false) {
          throw new ApiError(409, "This staff member is switched off.");
        }

        tx.update(ref, {
          assignedStaffId: staffId,
          assignedStaffName: String(staff.name ?? ""),
          assignedStaffPhone: String(staff.phone ?? ""),
          assignedAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });
        return;
      }

      if (action === "RESCHEDULE") {
        if (!["REQUESTED", "PENDING", "PENDING_CONFIRMATION", "CONFIRMED"].includes(current)) {
          throw new ApiError(409, `A job in ${current} status cannot be rescheduled.`);
        }

        const count = Number(booking.rescheduleCount ?? 0);
        if (count >= MAX_VENDOR_RESCHEDULES) {
          throw new ApiError(409, `A job can be rescheduled at most ${MAX_VENDOR_RESCHEDULES} times.`);
        }

        const date = requiredText(body.date, "date", 10);
        const startTime = requiredText(body.startTime, "startTime", 5);
        const endTime = optionalText(body.endTime, 5) ?? "";
        const reason = requiredText(body.reason, "reason", 300);

        if (!DATE.test(date)) throw new ApiError(400, "Choose a valid date.");
        if (!TIME.test(startTime) || (endTime && !TIME.test(endTime))) {
          throw new ApiError(400, "Choose a valid time.");
        }
        if (endTime && endTime <= startTime) {
          throw new ApiError(400, "The end time must be after the start time.");
        }

        const today = new Date(Date.now() + 5.5 * 3_600_000).toISOString().slice(0, 10);
        if (date < today) throw new ApiError(400, "The new date cannot be in the past.");

        tx.update(ref, {
          previousSlot: {
            appointmentDate: String(booking.appointmentDate ?? ""),
            startTime: String(booking.startTime ?? ""),
            endTime: String(booking.endTime ?? ""),
          },
          appointmentDate: date,
          startTime,
          endTime,
          rescheduleCount: count + 1,
          rescheduledBy: "VENDOR",
          rescheduleReason: reason,
          rescheduledAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });

        tx.set(ref.collection("events").doc(), {
          type: "BOOKING_RESCHEDULED",
          actor: "VENDOR",
          actorUid: uid,
          reason,
          createdAt: FieldValue.serverTimestamp(),
        });
        return;
      }

      throw new ApiError(400, "Unknown action.");
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error);
  }
}