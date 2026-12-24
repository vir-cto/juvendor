import { NextResponse } from "next/server";

import { ApiError } from "@/lib/server/api";
import { verifyWebhookSignature } from "@/lib/server/cashfree";
import { syncJoiningFeeOrder } from "@/lib/server/vendor-payments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  // The signature is computed over the raw text, so read it before parsing.
  const rawBody = await request.text();

  const valid = verifyWebhookSignature(
    rawBody,
    request.headers.get("x-webhook-timestamp") ?? "",
    request.headers.get("x-webhook-signature") ?? "",
  );

  if (!valid) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  let payload: unknown;

  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }

  const orderId = (
    payload as { data?: { order?: { order_id?: unknown } } } | null
  )?.data?.order?.order_id;

  // Only our own joining-fee orders. Anything else is acknowledged and ignored.
if (
  typeof orderId !== "string" ||
  !(orderId.startsWith("fee_") || orderId.startsWith("jf_"))
) {
  return NextResponse.json({ ok: true });
}

  try {
    // Never trust the webhook body for the result. Re-check with Cashfree.
    await syncJoiningFeeOrder(orderId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return NextResponse.json({ ok: true });
    }

    console.error("Webhook processing failed:", error);
    // A 500 makes Cashfree retry later.
    return NextResponse.json({ error: "Processing failed." }, { status: 500 });
  }
}