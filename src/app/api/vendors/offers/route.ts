import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import {
  ApiError,
  jsonError,
  readJson,
  requiredText,
} from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { requireActiveVendor } from "@/lib/server/vendor-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_ACTIVE_OFFERS = 20;
const MAX_DURATION_DAYS = 365;
const DAY_MS = 86_400_000;

// The vendor creates a vendor-funded offer.
export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { uid, applicationId, moduleId } = await requireActiveVendor(request, body.applicationId);

    const title = requiredText(body.title, "title", 80);
    const type = body.type === "PERCENT" ? "PERCENT" : "FLAT";
    const value = Number(body.value);
    const minOrderPaise = Math.round(Number(body.minOrderRupees) * 100);
    const maxDiscountPaise = body.maxDiscountRupees ? Math.round(Number(body.maxDiscountRupees) * 100) : null;
    const startsAtMs = Number(body.startsAtMs);
    const endsAtMs = Number(body.endsAtMs);
    const totalUsageLimit = body.totalUsageLimit ? Math.trunc(Number(body.totalUsageLimit)) : null;

    if (title.length < 3) throw new ApiError(400, "Give the offer a clear title.");
    if (!Number.isFinite(value) || value <= 0) throw new ApiError(400, "Enter a valid discount value.");
    if (!Number.isFinite(minOrderPaise) || minOrderPaise <= 0) {
      throw new ApiError(400, "Enter the minimum order amount.");
    }

    if (type === "PERCENT") {
      if (value > 90) throw new ApiError(400, "A percentage discount cannot exceed 90%.");
      if (maxDiscountPaise !== null && (!Number.isFinite(maxDiscountPaise) || maxDiscountPaise <= 0)) {
        throw new ApiError(400, "Enter a valid maximum discount.");
      }
    } else if (Math.round(value * 100) >= minOrderPaise) {
      throw new ApiError(400, "A flat discount must be less than the minimum order amount.");
    }

    if (!Number.isFinite(startsAtMs) || !Number.isFinite(endsAtMs) || endsAtMs <= startsAtMs) {
      throw new ApiError(400, "Choose a valid start and end date.");
    }
    if (endsAtMs <= Date.now()) throw new ApiError(400, "The end date must be in the future.");
    if (endsAtMs - startsAtMs > MAX_DURATION_DAYS * DAY_MS) {
      throw new ApiError(400, `An offer can run for at most ${MAX_DURATION_DAYS} days.`);
    }
    if (totalUsageLimit !== null && (!Number.isInteger(totalUsageLimit) || totalUsageLimit < 1)) {
      throw new ApiError(400, "Total uses must be a whole number of at least 1.");
    }

    const db = adminDb();

    const active = await db
      .collection("offers")
      .where("applicationId", "==", applicationId)
      .where("isActive", "==", true)
      .count()
      .get();

    if (active.data().count >= MAX_ACTIVE_OFFERS) {
      throw new ApiError(409, `You can have at most ${MAX_ACTIVE_OFFERS} active offers. Turn one off first.`);
    }

    const ref = await db.collection("offers").add({
      title,
      createdBy: "VENDOR",
      createdByUid: uid,
      fundedBy: "VENDOR",
      vendorSharePercent: 100,
      applicationId,
      moduleId,
      type,
      value: type === "FLAT" ? Math.round(value * 100) : value, // paise, or a percentage
      minOrderPaise,
      maxDiscountPaise: type === "PERCENT" ? maxDiscountPaise : null,
      startsAtMs,
      endsAtMs,
      isActive: true,
      vendorApproval: "NOT_REQUIRED",
      totalUsageLimit,
      perUserLimit: 1,
      firstOrderOnly: body.firstOrderOnly === true,
      autoApply: body.autoApply === true,
      usedCount: 0,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ success: true, id: ref.id });
  } catch (error) {
    return jsonError(error);
  }
}

// Turn the vendor's own offer on or off, or accept or decline a shared offer from the ERP.
export async function PATCH(request: Request) {
  try {
    const body = await readJson(request);
    const { uid, applicationId } = await requireActiveVendor(request, body.applicationId);

    const offerId = requiredText(body.offerId, "offerId", 120);
    const action = requiredText(body.action, "action", 20).toUpperCase();

    const ref = adminDb().collection("offers").doc(offerId);
    const snap = await ref.get();
    const offer = snap.data();

    if (!snap.exists || !offer || offer.applicationId !== applicationId) {
      throw new ApiError(404, "Offer not found.");
    }

    if (action === "ACCEPT" || action === "DECLINE") {
      if (offer.vendorApproval !== "PENDING") {
        throw new ApiError(409, "This offer is not waiting for your approval.");
      }
      if (Number(offer.endsAtMs ?? 0) <= Date.now()) {
        throw new ApiError(409, "This offer has already ended.");
      }

      await ref.update({
        vendorApproval: action === "ACCEPT" ? "ACCEPTED" : "DECLINED",
        vendorRespondedAt: Timestamp.now(),
        vendorRespondedByUid: uid,
        updatedAt: FieldValue.serverTimestamp(),
      });
    } else if (action === "ENABLE" || action === "DISABLE") {
      if (offer.createdBy !== "VENDOR") {
        throw new ApiError(403, "Only the creator can switch this offer on or off.");
      }

      await ref.update({ isActive: action === "ENABLE", updatedAt: FieldValue.serverTimestamp() });
    } else {
      throw new ApiError(400, "Unknown action.");
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error);
  }
}