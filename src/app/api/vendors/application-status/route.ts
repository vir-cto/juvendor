import { NextResponse } from "next/server";

import { jsonError } from "@/lib/server/api";
import { toIso } from "@/lib/server/vendor-payments";
import { requireOwnedVendor } from "@/lib/server/vendor-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const applicationId = new URL(request.url).searchParams.get("applicationId");
    const { vendor, applicationId: id } = await requireOwnedVendor(
      request,
      applicationId,
    );

    return NextResponse.json({
      applicationId: id,
      vendorStatus: String(vendor.vendorStatus ?? "DRAFT"),
      accountStatus: String(vendor.accountStatus ?? "INACTIVE"),
      onboardingStep: String(vendor.onboardingStep ?? ""),
      joiningFeeStatus: String(vendor.joiningFeeStatus ?? "NOT_STARTED"),
      rejectionReason:
        typeof vendor.rejectionReason === "string"
          ? vendor.rejectionReason
          : undefined,
      adminReviewComment:
        typeof vendor.adminReviewComment === "string"
          ? vendor.adminReviewComment
          : undefined,
      submittedAt: toIso(vendor.submittedAt),
      reviewedAt: toIso(vendor.reviewedAt),
    });
  } catch (error) {
    return jsonError(error);
  }
}