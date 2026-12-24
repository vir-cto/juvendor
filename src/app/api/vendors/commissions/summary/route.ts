import { NextResponse } from "next/server";

import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import { jsonError } from "@/lib/server/api";
import { requireActiveVendor } from "@/lib/server/vendor-access";
import {
  dateRange,
  loadVendorRecords,
  millis,
  paise,
} from "@/lib/server/vendor-finance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Display only. Every figure was calculated and stored by JuERP.
export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const { uid, applicationId } = await requireActiveVendor(
      request,
      params.get("applicationId"),
    );

    const { from, to } = dateRange(params);
    const rows = (
      await loadVendorRecords(COLLECTIONS.COMMISSION_RECORDS, applicationId, uid)
    ).filter((row) => {
      const time = millis(row.createdAt);
      return String(row.status ?? "").toUpperCase() !== "REVERSED" && time >= from && time <= to;
    });

    const total = (field: string) =>
      rows.reduce((sum, row) => sum + paise(row[field]), 0);

    const gross = total("grossAmountPaise");
    const commission = total("commissionAmountPaise");
    const platformFee = total("platformFeePaise");
    const extra = total("juoneExtraPaise");
    const captain = total("captainChargePaise");
    const tax = total("taxAmountPaise");
    const refunds = total("refundPaise");

    const stored = rows.reduce((sum, row) => sum + paise(row.vendorPayoutPaise), 0);
    const net =
      stored > 0
        ? stored
        : Math.max(0, gross - refunds - commission - platformFee - extra - captain);

    return NextResponse.json({
      applicationId,
      currency: "INR",
      grossSalesPaise: gross,
      refundsPaise: refunds,
      commissionPaise: commission,
      platformFeePaise: platformFee,
      juoneExtraPaise: extra,
      taxesOnCommissionPaise: tax,
      adjustmentsPaise: 0,
      netEarningsPaise: net,
      periodStart: Number.isFinite(from) && from > 0 ? new Date(from).toISOString() : undefined,
      periodEnd: to < Number.MAX_SAFE_INTEGER ? new Date(to).toISOString() : undefined,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    return jsonError(error);
  }
}