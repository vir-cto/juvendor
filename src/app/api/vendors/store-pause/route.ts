import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import { ApiError, jsonError, readJson, requiredText } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { requireActiveVendor } from "@/lib/server/vendor-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { applicationId } = await requireActiveVendor(request, body.applicationId);

    const action = requiredText(body.action, "action", 12).toUpperCase();
    const ref = adminDb().collection(COLLECTIONS.VENDORS).doc(applicationId);
    const now = Date.now();
    const update: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };

    if (action === "PAUSE") {
      const minutes = Number(body.minutes);
      if (![15, 30, 60, 120, 240].includes(minutes)) throw new ApiError(400, "Choose a valid pause length.");

      update.storeStatus = "CLOSED";
      update.storeStatusSource = "PAUSE";
      update.storeStatusUpdatedAt = FieldValue.serverTimestamp();
      update.storePausedUntil = Timestamp.fromMillis(now + minutes * 60_000);
    } else if (action === "RESUME") {
      update.storeStatus = "OPEN";
      update.storeStatusSource = "MANUAL";
      update.storeStatusUpdatedAt = FieldValue.serverTimestamp();
      update.storePausedUntil = FieldValue.delete();
    } else if (action === "BUSY") {
      const extra = Number(body.extraMinutes);
      const minutes = Number(body.minutes);
      if (![5, 10, 15, 20].includes(extra) || ![30, 60, 120].includes(minutes)) {
        throw new ApiError(400, "Choose a valid busy-mode setting.");
      }

      update.busyExtraMinutes = extra;
      update.busyUntil = Timestamp.fromMillis(now + minutes * 60_000);
    } else if (action === "BUSY_OFF") {
      update.busyExtraMinutes = FieldValue.delete();
      update.busyUntil = FieldValue.delete();
    } else {
      throw new ApiError(400, "Unknown action.");
    }

    await ref.update(update);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error);
  }
}