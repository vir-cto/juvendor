import { NextResponse } from "next/server";

import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import { jsonError } from "@/lib/server/api";
import { requireActiveVendor } from "@/lib/server/vendor-access";
import {
  loadVendorRecords,
  mapSettlement,
  pageOf,
} from "@/lib/server/vendor-finance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const { uid, applicationId } = await requireActiveVendor(
      request,
      params.get("applicationId"),
    );

    const rows = await loadVendorRecords(COLLECTIONS.SETTLEMENTS, applicationId, uid);
    const all = rows.map(mapSettlement);
    const { slice, nextCursor } = pageOf(all, params);

    const sum = (pick: (item: (typeof all)[number]) => number) =>
      all.reduce((total, item) => total + pick(item), 0);

    return NextResponse.json({
      settlements: slice,
      nextCursor,
      summary: {
        totalGross: sum((item) => item.grossAmount),
        totalCommission: sum((item) => item.commissionAmount),
        totalNet: sum((item) => item.netAmount),
        pendingAmount: sum((item) =>
          item.status === "PENDING" || item.status === "PROCESSING"
            ? item.netAmount
            : 0,
        ),
        paidAmount: sum((item) => (item.status === "PAID" ? item.netAmount : 0)),
        currency: "INR",
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}