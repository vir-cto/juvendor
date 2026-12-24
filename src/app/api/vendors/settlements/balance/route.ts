import { NextResponse } from "next/server";

import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import { jsonError } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { requireActiveVendor } from "@/lib/server/vendor-access";
import {
  loadVendorRecords,
  mapSettlement,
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

    const rows = await loadVendorRecords(COLLECTIONS.SETTLEMENTS, applicationId, uid);

    let available = 0;
    let processing = 0;
    let paid = 0;
    let onHold = 0;

    for (const item of rows.map(mapSettlement)) {
      if (item.status === "PENDING") available += item.amountPaise;
      else if (item.status === "PROCESSING") processing += item.amountPaise;
      else if (item.status === "PAID") paid += item.amountPaise;
      else if (item.status === "ON_HOLD") onHold += item.amountPaise;
    }

    const config = await adminDb()
      .collection(COLLECTIONS.SYSTEM_CONFIG)
      .doc("payouts")
      .get();

    return NextResponse.json({
      applicationId,
      currency: "INR",
      availablePaise: available,
      processingPaise: processing,
      paidPaise: paid,
      onHoldPaise: onHold,
      minimumPayoutPaise: paise(config.data()?.minimumPayoutPaise),
    });
  } catch (error) {
    return jsonError(error);
  }
}