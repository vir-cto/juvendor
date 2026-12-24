
// // import type { VendorModuleId } from "./vendor";

// // export type PaymentProvider = "CASHFREE";

// // export type VendorPaymentStatus =
// //   | "CREATED"
// //   | "PENDING"
// //   | "PAID"
// //   | "FAILED"
// //   | "EXPIRED"
// //   | "CANCELLED"
// //   | "REFUNDED";

// // export type PaymentPurpose =
// //   | "VENDOR_JOINING_FEE"
// //   | "SUBSCRIPTION"
// //   | "OTHER";

// // export interface VendorPaymentOrder {
// //   orderId: string;
// //   applicationId: string;
// //   ownerUid: string;

// //   moduleId: VendorModuleId;
// //   purpose: PaymentPurpose;
// //   provider: PaymentProvider;

// //   amountPaise: number;
// //   currency: "INR";
// //   status: VendorPaymentStatus;

// //   paymentSessionId?: string;
// //   paymentLink?: string;
// //   providerPaymentId?: string;

// //   idempotencyKey?: string;
// //   createdAt?: unknown;
// //   updatedAt?: unknown;
// //   paidAt?: unknown;

// //   schemaVersion?: string;
// // }

// // export interface CreateJoiningFeeOrderRequest {
// //   applicationId: string;
// //   moduleId: VendorModuleId;
// //   idempotencyKey: string;
// // }

// // export interface CreateJoiningFeeOrderResponse {
// //   orderId: string;
// //   applicationId: string;
// //   amountPaise: number;
// //   currency: "INR";
// //   status: VendorPaymentStatus;
// //   paymentSessionId?: string;
// //   paymentLink?: string;
// // }

// // export interface PaymentStatusResponse {
// //   orderId: string;
// //   applicationId: string;
// //   status: VendorPaymentStatus;
// //   amountPaise: number;
// //   currency: string;
// //   provider: PaymentProvider;
// //   paidAt?: string;
// //   message?: string;
// // }

// // export interface PaymentWebhookEvent {
// //   provider: PaymentProvider;
// //   providerPaymentId: string;
// //   orderId: string;
// //   paymentStatus: VendorPaymentStatus;
// //   amountPaise: number;
// //   currency: string;
// //   occurredAt?: string;
// // }

// // export interface PaymentRefund {
// //   refundId: string;
// //   orderId: string;
// //   amountPaise: number;
// //   currency: string;
// //   status: "PENDING" | "PROCESSED" | "FAILED";
// //   reason?: string;
// //   createdAt?: unknown;
// //   processedAt?: unknown;
// // }

// // export function isValidPaiseAmount(value: unknown): value is number {
// //   return (
// //     typeof value === "number" &&
// //     Number.isSafeInteger(value) &&
// //     value >= 0
// //   );
// // }

















// import type { VendorModuleId } from "./vendor";

// export type PaymentProvider = "RAZORPAY" | "CASHFREE";

// export type VendorPaymentStatus =
//   | "CREATED"
//   | "PENDING"
//   | "PAID"
//   | "FAILED"
//   | "EXPIRED"
//   | "CANCELLED"
//   | "REFUNDED";

// export type PaymentPurpose =
//   | "VENDOR_JOINING_FEE"
//   | "SUBSCRIPTION"
//   | "OTHER";

// export interface VendorPaymentOrder {
//   orderId: string;
//   applicationId: string;
//   ownerUid: string;

//   moduleId: VendorModuleId;
//   purpose: PaymentPurpose;
//   provider: PaymentProvider;

//   amountPaise: number;
//   currency: "INR";
//   status: VendorPaymentStatus;

//   paymentSessionId?: string;
//   paymentLink?: string;
//   keyId?: string;
//   razorpayOrderId?: string;
//   providerPaymentId?: string;

//   idempotencyKey?: string;
//   createdAt?: unknown;
//   updatedAt?: unknown;
//   paidAt?: unknown;

//   schemaVersion?: string;
// }

// export interface CreateJoiningFeeOrderRequest {
//   applicationId: string;
//   moduleId: VendorModuleId;
//   idempotencyKey: string;
// }

// export interface CreateJoiningFeeOrderResponse {
//   orderId: string;
//   applicationId: string;
//   amountPaise: number;
//   currency: "INR";
//   status: VendorPaymentStatus;
//   paymentSessionId?: string;
//   paymentLink?: string;
//   keyId?: string;
//   razorpayOrderId?: string;
// }

// export interface PaymentStatusResponse {
//   orderId: string;
//   applicationId: string;
//   status: VendorPaymentStatus;
//   amountPaise: number;
//   currency: string;
//   provider: PaymentProvider;
//   paidAt?: string;
//   message?: string;
// }

// export interface PaymentWebhookEvent {
//   provider: PaymentProvider;
//   providerPaymentId: string;
//   orderId: string;
//   paymentStatus: VendorPaymentStatus;
//   amountPaise: number;
//   currency: string;
//   occurredAt?: string;
// }

// export interface PaymentRefund {
//   refundId: string;
//   orderId: string;
//   amountPaise: number;
//   currency: string;
//   status: "PENDING" | "PROCESSED" | "FAILED";
//   reason?: string;
//   createdAt?: unknown;
//   processedAt?: unknown;
// }

// export function isValidPaiseAmount(value: unknown): value is number {
//   return (
//     typeof value === "number" &&
//     Number.isSafeInteger(value) &&
//     value >= 0
//   );
// }














import type { VendorModuleId } from "./vendor";

export type PaymentProvider = "RAZORPAY" | "CASHFREE";

export type VendorPaymentStatus =
  | "CREATED"
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "EXPIRED"
  | "CANCELLED"
  | "REFUNDED";

export type PaymentPurpose =
  | "VENDOR_JOINING_FEE"
  | "SUBSCRIPTION"
  | "OTHER";

export interface VendorPaymentOrder {
  orderId: string;
  applicationId: string;
  ownerUid: string;

  moduleId: VendorModuleId;
  purpose: PaymentPurpose;
  provider: PaymentProvider;

  amountPaise: number;
  currency: "INR";
  status: VendorPaymentStatus;

  paymentSessionId?: string;
  paymentLink?: string;
  keyId?: string;
  razorpayOrderId?: string;
  providerPaymentId?: string;

  idempotencyKey?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  paidAt?: unknown;

  schemaVersion?: string;
}

export interface CreateJoiningFeeOrderRequest {
  applicationId: string;
  moduleId: VendorModuleId;
  idempotencyKey: string;
}

export interface CreateJoiningFeeOrderResponse {
  orderId: string;
  applicationId: string;
  amountPaise: number;
  currency: "INR";
  status: VendorPaymentStatus;
  paymentSessionId?: string;
  paymentLink?: string;
  keyId?: string;
  razorpayOrderId?: string;
}

export interface PaymentStatusResponse {
  orderId: string;
  applicationId: string;
  status: VendorPaymentStatus;
  amountPaise: number;
  currency: string;
  provider: PaymentProvider;
  paidAt?: string;
  message?: string;
}

export interface PaymentWebhookEvent {
  provider: PaymentProvider;
  providerPaymentId: string;
  orderId: string;
  paymentStatus: VendorPaymentStatus;
  amountPaise: number;
  currency: string;
  occurredAt?: string;
}

export interface PaymentRefund {
  refundId: string;
  orderId: string;
  amountPaise: number;
  currency: string;
  status: "PENDING" | "PROCESSED" | "FAILED";
  reason?: string;
  createdAt?: unknown;
  processedAt?: unknown;
}

export function isValidPaiseAmount(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0
  );
}
