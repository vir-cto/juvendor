import { randomInt } from "crypto";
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

const MAX_OTP_ATTEMPTS = 5;

const STAY_FLOW: Record<string, string[]> = {
  REQUESTED: ["CONFIRMED", "REJECTED"],
  PENDING: ["CONFIRMED", "REJECTED"],
  CONFIRMED: ["CHECKED_IN", "CANCELLED", "NO_SHOW"],
  CHECK_IN_PENDING: ["CHECKED_IN", "CANCELLED", "NO_SHOW"],
  CHECKED_IN: ["COMPLETED"],
};

const HOME_FLOW: Record<string, string[]> = {
  REQUESTED: ["CONFIRMED", "REJECTED"],
  PENDING: ["CONFIRMED", "REJECTED"],
  PENDING_CONFIRMATION: ["CONFIRMED", "REJECTED"],
  CONFIRMED: ["IN_PROGRESS", "CANCELLED", "NO_SHOW"],
  IN_PROGRESS: ["COMPLETED"],
};

const STAMP_FIELD: Record<string, string> = {
  CONFIRMED: "confirmedAt",
  REJECTED: "rejectedAt",
  CHECKED_IN: "checkedInAt",
  IN_PROGRESS: "startedAt",
  COMPLETED: "completedAt",
  CANCELLED: "cancelledAt",
  NO_SHOW: "noShowAt",
};

function asPaise(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.trunc(value))
    : null;
}

type TxResult = { previous: string } | { otpRemaining: number };

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { uid, applicationId, moduleId } = await requireActiveVendor(
      request,
      body.applicationId,
    );

    if (moduleId !== "STAY" && moduleId !== "HOME_SERVICES") {
      throw new ApiError(403, "This module does not use bookings.");
    }

    const bookingId = requiredText(body.bookingId, "bookingId", 120);
    const nextStatus = requiredText(body.nextStatus, "nextStatus", 30).toUpperCase();
    const cancellationReason = optionalText(
      body.cancellationReason ?? body.note,
      300,
    );
    const remainingMode = optionalText(body.remainingPaymentMode, 20)?.toUpperCase();
    const otpInput = optionalText(body.otp, 8);

    if (!(nextStatus in STAMP_FIELD)) {
      throw new ApiError(400, "That booking status is not allowed.");
    }

    if (nextStatus === "CANCELLED" && !cancellationReason) {
      throw new ApiError(400, "A cancellation reason is required.");
    }

    // Home-service jobs may live in "appointments"; stays always live in "bookings".
    const collectionName =
      moduleId === "HOME_SERVICES" && body.source === "appointments"
        ? "appointments"
        : COLLECTIONS.BOOKINGS;
    const statusField =
      collectionName === "appointments" ? "appointmentStatus" : "bookingStatus";

    const flow = moduleId === "STAY" ? STAY_FLOW : HOME_FLOW;
    const db = adminDb();
    const ref = db.collection(collectionName).doc(bookingId);
    const otpRef = ref.collection("secrets").doc("jobOtp");

    const result = await db.runTransaction(async (tx): Promise<TxResult> => {
      // All reads first.
      const needsOtp = moduleId === "HOME_SERVICES";
      const [snapshot, otpSnap] = await Promise.all([
        tx.get(ref),
        needsOtp ? tx.get(otpRef) : Promise.resolve(null),
      ]);
      const booking = snapshot.data();

      if (
        !snapshot.exists ||
        !booking ||
        booking.applicationId !== applicationId ||
        (booking.ownerUid && booking.ownerUid !== uid)
      ) {
        throw new ApiError(404, "Booking not found.");
      }

      if (booking.moduleId && booking.moduleId !== moduleId) {
        throw new ApiError(403, "This booking belongs to a different module.");
      }

      const current = String(
        booking[statusField] ??
          booking.bookingStatus ??
          booking.appointmentStatus ??
          booking.status ??
          "REQUESTED",
      ).toUpperCase();

      if (!(flow[current] ?? []).includes(nextStatus)) {
        throw new ApiError(
          409,
          `This booking cannot move from ${current} to ${nextStatus}.`,
        );
      }

      const total = asPaise(booking.totalAmountPaise);
      const advanceRaw = asPaise(booking.advancePaidPaise);
      const advance =
        advanceRaw ??
        (String(booking.paymentStatus ?? "").toUpperCase() === "PAID"
          ? total ?? 0
          : 0);

      const update: Record<string, unknown> = {
        [statusField]: nextStatus,
        [STAMP_FIELD[nextStatus]]: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        lastStatusChangedBy: "VENDOR",
        lastStatusChangedByUid: uid,
      };

      if ("status" in booking) {
        update.status = nextStatus;
      }

      if (moduleId === "STAY" && nextStatus === "CONFIRMED") {
        if (total !== null && total > 0 && advance * 2 < total) {
          throw new ApiError(
            409,
            "The 50% advance has not been paid yet. Confirm after it is received.",
          );
        }
      }

      if (moduleId === "STAY" && nextStatus === "CHECKED_IN") {
        const balanceDue = total !== null ? Math.max(0, total - advance) : 0;

        if (balanceDue > 0) {
          if (remainingMode !== "IN_APP" && remainingMode !== "AT_PROPERTY") {
            throw new ApiError(
              400,
              "Select how the remaining balance was collected (In-app or At property).",
            );
          }

          update.remainingPaymentMode = remainingMode;
          update.balanceDuePaise = balanceDue;
        }
      }

      // Home service: create the start OTP when the job is confirmed.
      if (moduleId === "HOME_SERVICES" && nextStatus === "CONFIRMED") {
        tx.set(otpRef, {
          otp: String(randomInt(1000, 10000)),
          createdAt: FieldValue.serverTimestamp(),
        });
        update.jobOtpRequired = true;
      }

      // Home service: the customer's OTP is required to start the job.
      if (moduleId === "HOME_SERVICES" && nextStatus === "IN_PROGRESS" && otpSnap?.exists) {
        const attempts = Number(booking.otpFailedAttempts ?? 0);

        if (attempts >= MAX_OTP_ATTEMPTS) {
          throw new ApiError(429, "Too many wrong OTP attempts. Contact support to start this job.");
        }

        if (!otpInput) {
          throw new ApiError(400, "Enter the customer's OTP to start the job.");
        }

        if (otpInput !== String(otpSnap.data()?.otp ?? "")) {
          tx.update(ref, { otpFailedAttempts: attempts + 1, updatedAt: FieldValue.serverTimestamp() });
          return { otpRemaining: Math.max(0, MAX_OTP_ATTEMPTS - attempts - 1) };
        }

        update.otpVerifiedAt = FieldValue.serverTimestamp();
      }

      if (nextStatus === "CANCELLED" || nextStatus === "REJECTED") {
        update.cancellationReason =
          cancellationReason || "Rejected by vendor";

        // A vendor cancellation always refunds the customer in full.
        if (advance > 0) {
          update.refundStatus = "REQUIRED";
          update.refundAmountPaise = advance;
          update.refundReason =
            nextStatus === "REJECTED" ? "REJECTED_BY_VENDOR" : "CANCELLED_BY_VENDOR";
        }
      }

      if (nextStatus === "NO_SHOW") {
        update.noShowReportedBy = "VENDOR";
      }

      tx.update(ref, update);

      tx.set(ref.collection("events").doc(), {
        type: "BOOKING_STATUS_CHANGED",
        from: current,
        to: nextStatus,
        actor: "VENDOR",
        actorUid: uid,
        reason: cancellationReason || null,
        createdAt: FieldValue.serverTimestamp(),
      });

      return { previous: current };
    });

    if ("otpRemaining" in result) {
      throw new ApiError(
        400,
        result.otpRemaining > 0
          ? `Incorrect OTP. ${result.otpRemaining} attempt(s) left.`
          : "Incorrect OTP. No attempts left.",
      );
    }

    await recordAudit({
      applicationId,
      ownerUid: uid,
      event: "BOOKING_STATUS_CHANGED",
      resourceType: "booking",
      resourceId: bookingId,
      previousStatus: result.previous,
      newStatus: nextStatus,
    });

    return NextResponse.json({
      success: true,
      bookingId,
      bookingStatus: nextStatus,
      message: `Booking updated to ${nextStatus.replaceAll("_", " ")}.`,
    });
  } catch (error) {
    return jsonError(error);
  }
}