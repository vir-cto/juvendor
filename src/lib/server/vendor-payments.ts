// import "server-only";

// import { FieldValue, type Timestamp } from "firebase-admin/firestore";

// import { COLLECTIONS } from "@/lib/shared-contracts/collections";
// import { ApiError } from "./api";
// import { fetchCashfreeOrder } from "./cashfree";
// import { adminDb } from "./firebase-admin";

// export const VENDOR_BANK_PRIVATE = "vendor_bank_private";
// export const VENDOR_BANK_CHANGE_REQUESTS = "vendor_bank_change_requests";

// export type OrderRecord = {
//   orderId: string;
//   applicationId: string;
//   ownerUid: string;
//   moduleId: string;
//   purpose: string;
//   provider: "CASHFREE";
//   amountPaise: number;
//   currency: "INR";
//   status: string;
//   paymentSessionId?: string;
//   idempotencyKey?: string;
//   paidAt?: unknown;
// };

// function mapCashfreeStatus(status: string): string {
//   switch (status) {
//     case "PAID":
//       return "PAID";
//     case "EXPIRED":
//       return "EXPIRED";
//     case "TERMINATED":
//     case "TERMINATION_REQUESTED":
//       return "CANCELLED";
//     default:
//       return "PENDING";
//   }
// }

// export function toIso(value: unknown): string | undefined {
//   if (
//     value &&
//     typeof value === "object" &&
//     "toDate" in value &&
//     typeof (value as Timestamp).toDate === "function"
//   ) {
//     return (value as Timestamp).toDate().toISOString();
//   }

//   return undefined;
// }

// /**
//  * Checks the order with Cashfree and updates our records.
//  * Used by both the webhook and the status route.
//  */
// export async function syncJoiningFeeOrder(
//   orderId: string,
//   expectedUid?: string,
// ): Promise<OrderRecord> {
//   const db = adminDb();
//   const orderRef = db.collection(COLLECTIONS.PAYMENT_ORDERS).doc(orderId);
//   const snapshot = await orderRef.get();

//   if (!snapshot.exists) {
//     throw new ApiError(404, "Payment order not found.");
//   }

//   const order = snapshot.data() as OrderRecord;

//   if (expectedUid && order.ownerUid !== expectedUid) {
//     throw new ApiError(404, "Payment order not found.");
//   }

//   if (order.status === "PAID") {
//     return order;
//   }

//   const remote = await fetchCashfreeOrder(orderId);
//   const nextStatus = mapCashfreeStatus(remote.order_status);

//   if (nextStatus === "PAID") {
//     const remotePaise = Math.round(Number(remote.order_amount) * 100);

//     if (remotePaise !== order.amountPaise) {
//       console.error("Payment amount mismatch for order", orderId);
//       throw new ApiError(409, "The paid amount does not match the order.");
//     }

//     await db.runTransaction(async (tx) => {
//       const fresh = await tx.get(orderRef);

//       if (fresh.data()?.status === "PAID") {
//         return;
//       }

//       const vendorRef = db
//         .collection(COLLECTIONS.VENDORS)
//         .doc(order.applicationId);
//       const vendorSnapshot = await tx.get(vendorRef);

//       tx.update(orderRef, {
//         status: "PAID",
//         paidAt: FieldValue.serverTimestamp(),
//         updatedAt: FieldValue.serverTimestamp(),
//         providerOrderId: String(remote.cf_order_id ?? ""),
//       });

//       if (vendorSnapshot.exists) {
//         const vendorStatus = String(vendorSnapshot.data()?.vendorStatus ?? "");
//         const editable =
//           vendorStatus === "DRAFT" || vendorStatus === "REJECTED";

//         tx.update(vendorRef, {
//           joiningFeeStatus: "PAID",
//           joiningFeeOrderId: orderId,
//           joiningFeePaidAt: FieldValue.serverTimestamp(),
//           ...(editable ? { onboardingStep: "REVIEW" } : {}),
//           updatedAt: FieldValue.serverTimestamp(),
//         });
//       }

//       tx.set(
//         db.collection(COLLECTIONS.PAYMENTS).doc(orderId),
//         {
//           orderId,
//           applicationId: order.applicationId,
//           ownerUid: order.ownerUid,
//           purpose: order.purpose,
//           provider: "CASHFREE",
//           amountPaise: order.amountPaise,
//           currency: "INR",
//           status: "PAID",
//           createdAt: FieldValue.serverTimestamp(),
//         },
//         { merge: true },
//       );
//     });
//   } else if (nextStatus !== order.status) {
//     await orderRef.update({
//       status: nextStatus,
//       updatedAt: FieldValue.serverTimestamp(),
//     });

//     if (nextStatus === "EXPIRED" || nextStatus === "CANCELLED") {
//       await db
//         .collection(COLLECTIONS.VENDORS)
//         .doc(order.applicationId)
//         .update({
//           joiningFeeStatus: "FAILED",
//           updatedAt: FieldValue.serverTimestamp(),
//         })
//         .catch(() => undefined);
//     }
//   }

//   const updated = await orderRef.get();
//   return updated.data() as OrderRecord;
// }













import "server-only";

import { FieldValue, type Timestamp } from "firebase-admin/firestore";
import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import { ApiError } from "./api";
import { adminDb } from "./firebase-admin";
import { fetchCashfreeOrder } from "@/lib/server/cashfree";
export const VENDOR_BANK_PRIVATE = "vendor_bank_private";
export const VENDOR_BANK_CHANGE_REQUESTS = "vendor_bank_change_requests";

export type OrderRecord = {
  orderId: string;
  applicationId: string;
  ownerUid: string;
  moduleId: string;
  purpose: string;
  provider: "CASHFREE";
  amountPaise: number;
  currency: "INR";
  status: string;
  paymentSessionId?: string;
  idempotencyKey?: string;
  paidAt?: unknown;
};

export function toIso(value: unknown): string | undefined {
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof (value as Timestamp).toDate === "function"
  ) {
    return (value as Timestamp).toDate().toISOString();
  }
  return undefined;
}

// /**
//  * Only reads the payment status that ERP has already written.
//  * Vendor app must NEVER call Cashfree directly.
//  */
// export async function syncJoiningFeeOrder(
//   orderId: string,
//   expectedUid?: string,
// ): Promise<OrderRecord> {
//   const db = adminDb();
//   const orderRef = db.collection(COLLECTIONS.PAYMENT_ORDERS).doc(orderId);
//   let snapshot = await orderRef.get();

//   if (!snapshot.exists) {
//     const found = await db.collection(COLLECTIONS.VENDORS).where("joiningFeeOrderId", "==", orderId).limit(1).get();
//     if (found.empty) throw new ApiError(404, "Payment order not found.");
//     const vendor = found.docs[0].data();
//     if (expectedUid && vendor.ownerUid !== expectedUid) throw new ApiError(404, "Payment order not found.");
//     await orderRef.set({
//       orderId,
//       applicationId: found.docs[0].id,
//       ownerUid: vendor.ownerUid,
//       moduleId: vendor.selectedModule ?? "",
//       purpose: "VENDOR_JOINING_FEE",
//       provider: "CASHFREE",
//       amountPaise: Number(vendor.joiningFeeAmountPaise ?? 0),
//       currency: "INR",
//       status: "CREATED",
//       createdAt: FieldValue.serverTimestamp(),
//     });
//     snapshot = await orderRef.get();
//   }

//   const order = snapshot.data() as OrderRecord;
//   if (expectedUid && order.ownerUid !== expectedUid) throw new ApiError(404, "Payment order not found.");
//   if (order.status === "PAID") return order;

//   const clientId = process.env.CASHFREE_CLIENT_ID?.trim();
//   const secret = process.env.CASHFREE_CLIENT_SECRET?.trim();
//   if (!clientId || !secret) return order;
//   const cashfreeBase = process.env.CASHFREE_ENV === "production"
//     ? "https://api.cashfree.com/pg"
//     : "https://sandbox.cashfree.com/pg";
//   const response = await fetch(`${cashfreeBase}/orders/${encodeURIComponent(orderId)}`, {
//     headers: { "x-api-version": "2023-08-01", "x-client-id": clientId, "x-client-secret": secret },
//     cache: "no-store",
//   });
//   const data = await response.json().catch(() => ({}));
//   if (data.order_status !== "PAID") return order;

//   await orderRef.set({ status: "PAID", paidAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
//   await db.collection(COLLECTIONS.VENDORS).doc(order.applicationId).set({
//     joiningFeeStatus: "PAID",
//     joiningFeePaidAt: FieldValue.serverTimestamp(),
//     onboardingStep: "REVIEW",
//     updatedAt: FieldValue.serverTimestamp(),
//   }, { merge: true });
//   return { ...order, status: "PAID" };
// }
export async function syncJoiningFeeOrder(
  orderId: string,
  expectedUid?: string,
): Promise<OrderRecord> {
  const db = adminDb();
  const orderRef = db.collection(COLLECTIONS.PAYMENT_ORDERS).doc(orderId);
  const snapshot = await orderRef.get();
  if (!snapshot.exists) {
    throw new ApiError(404, "Payment order not found.");
  }
  const order = snapshot.data() as OrderRecord;
  if (expectedUid && order.ownerUid !== expectedUid) {
    throw new ApiError(404, "Payment order not found.");
  }
  if (order.status === "PAID") return order;

  const cashfree = await fetchCashfreeOrder(orderId);
  const paid = String(cashfree.order_status ?? "").toUpperCase() === "PAID";
  if (!paid) return order;

  await orderRef.set(
    { status: "PAID", paidAt: FieldValue.serverTimestamp() },
    { merge: true },
  );
  await db.collection(COLLECTIONS.VENDORS).doc(order.applicationId).set(
    {
      joiningFeeStatus: "PAID",
      joiningFeeOrderId: orderId,
      joiningFeeAmountPaise: order.amountPaise,
      joiningFeePaidAt: FieldValue.serverTimestamp(),
      onboardingStep: "REVIEW",
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
  return { ...order, status: "PAID" };
}