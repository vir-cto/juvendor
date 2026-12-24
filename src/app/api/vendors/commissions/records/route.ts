import { NextResponse } from "next/server";

import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import { jsonError } from "@/lib/server/api";
import { requireActiveVendor } from "@/lib/server/vendor-access";
import {
  iso,
  loadVendorRecords,
  pageOf,
  paise,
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

    const rows = await loadVendorRecords(COLLECTIONS.COMMISSION_RECORDS, applicationId, uid);
    const { slice, nextCursor } = pageOf(rows, params);

    return NextResponse.json({
      records: slice.map((row) => ({
        id: row.id,
        applicationId,
        orderId: typeof row.orderId === "string" ? row.orderId : undefined,
        bookingId: typeof row.bookingId === "string" ? row.bookingId : undefined,
        grossAmountPaise: paise(row.grossAmountPaise),
        commissionAmountPaise: paise(row.commissionAmountPaise),
        platformFeePaise: paise(row.platformFeePaise),
        juoneExtraPaise: paise(row.juoneExtraPaise),
        currency: "INR",
        status: String(row.status ?? "PENDING").toUpperCase(),
        createdAt: iso(row.createdAt),
      })),
      nextCursor,
    });
  } catch (error) {
    return jsonError(error);
  }
}