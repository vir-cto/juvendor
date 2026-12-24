import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebase-admin";
import { razorpaySignatureIsValid } from "@/lib/server/razorpay";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  if (!razorpaySignatureIsValid(raw, signature)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const body = JSON.parse(raw);
  const payment = body?.payload?.payment?.entity;
  if (body?.event !== "payment.captured" || !payment) return NextResponse.json({ ok: true });
  const paymentDocId = String(payment.notes?.paymentDocId ?? "");
  const applicationId = String(payment.notes?.applicationId ?? "");
  if (!paymentDocId || !applicationId) return NextResponse.json({ ok: true });
  if (Number(payment.amount) !== Number((await adminDb().collection("payments").doc(paymentDocId).get()).data()?.amountPaise)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  await adminDb().collection("payments").doc(paymentDocId).set({
    status: "PAID",
    razorpayPaymentId: payment.id,
    paidAt: FieldValue.serverTimestamp(),
  }, { merge: true });
  const vendor = await adminDb().collection("vendors").where("joiningFeeOrderId", "==", payment.order_id).limit(1).get();
  if (!vendor.empty) {
    await vendor.docs[0].ref.set({
      joiningFeeStatus: "PAID",
      joiningFeePaidAt: FieldValue.serverTimestamp(),
    }, { merge: true });
  }
  return NextResponse.json({ ok: true });
}
