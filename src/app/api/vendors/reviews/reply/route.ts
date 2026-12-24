import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import { ApiError, jsonError, readJson, requiredText } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { recordAudit, requireActiveVendor } from "@/lib/server/vendor-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { uid, applicationId } = await requireActiveVendor(
      request,
      body.applicationId,
    );

    const reviewId = requiredText(body.reviewId, "reviewId", 120);
    const reply = requiredText(body.reply, "Reply", 1000);

    const ref = adminDb().collection(COLLECTIONS.VENDOR_REVIEWS).doc(reviewId);
    const snapshot = await ref.get();
    const review = snapshot.data();

    if (
      !snapshot.exists ||
      !review ||
      review.applicationId !== applicationId ||
      (review.ownerUid && review.ownerUid !== uid)
    ) {
      throw new ApiError(404, "Review not found.");
    }

    const status = String(review.reviewStatus ?? review.status ?? "").toUpperCase();

    if (status !== "PUBLISHED" && status !== "VISIBLE") {
      throw new ApiError(409, "Replies can only be added to published reviews.");
    }

    // The vendor can answer a review. Rating, text and status are never touched.
    await ref.update({
      vendorReply: reply,
      vendorReplyAt: FieldValue.serverTimestamp(),
      vendorReplyBy: uid,
      updatedAt: FieldValue.serverTimestamp(),
    });

    await recordAudit({
      applicationId,
      ownerUid: uid,
      event: "REVIEW_REPLIED",
      resourceType: "review",
      resourceId: reviewId,
    });

    return NextResponse.json({
      success: true,
      message: "Your reply was published.",
    });
  } catch (error) {
    return jsonError(error);
  }
}