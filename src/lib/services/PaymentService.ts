


// import { waitForUser } from "@/lib/onboarding/flow";
// import type { VendorModule } from "./VendorService";
// import type {
//   CreateJoiningFeeOrderResponse,
//   VendorPaymentStatus,
// } from "@/types/payment";

// export type { VendorPaymentStatus };

// export interface VendorPaymentStatusResult {
//   orderId: string;
//   applicationId: string;
//   status: VendorPaymentStatus;
//   amountPaise: number;
//   currency: string;
//   paidAt?: string;
//   message?: string;
// }

// export interface CheckoutOrder {
//   orderId: string;
//   status: VendorPaymentStatus | "WAIVED";
//   paymentSessionId?: string;
//   amountPaise: number;
//   currency: string;
//   keyId?: string;
//   razorpayOrderId?: string;
// }

// async function authenticatedRequest<T>(
//   url: string,
//   init: RequestInit = {},
// ): Promise<T> {
//   const user = await waitForUser();
//   if (!user) {
//     throw new Error("Please sign in before making a payment.");
//   }
//   const token = await user.getIdToken();
//   const response = await fetch(url, {
//     cache: "no-store",
//     ...init,
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`,
//       ...init.headers,
//     },
//   });
//   const data = await response.json().catch(() => ({}));
//   if (!response.ok) {
//     throw new Error(data.message || data.error || "The payment request failed.");
//   }
//   return data as T;
// }

// export const PaymentService = {
//   async createJoiningFeeOrder(input: {
//     applicationId: string;
//     moduleId: VendorModule;
//     idempotencyKey: string;
//   }): Promise<CreateJoiningFeeOrderResponse> {
//     if (!input.applicationId.trim()) {
//       throw new Error("Application ID is required.");
//     }
//     if (!input.idempotencyKey.trim()) {
//       throw new Error("An idempotency key is required.");
//     }
//     return authenticatedRequest<CreateJoiningFeeOrderResponse>(
//       "/api/payments/create-vendor-joining-order",
//       {
//         method: "POST",
//         body: JSON.stringify({
//           applicationId: input.applicationId,
//           moduleId: input.moduleId,
//           idempotencyKey: input.idempotencyKey,
//         }),
//       },
//     );
//   },

//   async getJoiningFeeStatus(orderId: string): Promise<VendorPaymentStatusResult> {
//     if (!orderId.trim()) {
//       throw new Error("Payment order ID is required.");
//     }
//     return authenticatedRequest<VendorPaymentStatusResult>(
//       `/api/payments/vendor-joining-status?orderId=${encodeURIComponent(orderId)}`,
//     );
//   },

//   async createCheckoutOrder(input: {
//     applicationId: string;
//     moduleId: VendorModule;
//     idempotencyKey: string;
//   }): Promise<CheckoutOrder> {
//     const order = await this.createJoiningFeeOrder(input);
//     if (!order.orderId) {
//       throw new Error("The server did not return a payment order ID.");
//     }
//     return {
//       orderId: order.orderId,
//       status: order.status as CheckoutOrder["status"],
//       amountPaise: order.amountPaise,
//       currency: order.currency,
//       keyId: order.keyId,
//       razorpayOrderId: order.razorpayOrderId,
//     };
//   },
// };



















// // import { waitForUser } from "@/lib/onboarding/flow";
// // import type { VendorModule } from "./VendorService";
// // import type {
// //   CreateJoiningFeeOrderResponse,
// //   VendorPaymentStatus,
// // } from "@/types/payment";

// // export type { VendorPaymentStatus };

// // export interface VendorPaymentStatusResult {
// //   orderId: string;
// //   applicationId: string;
// //   status: VendorPaymentStatus;
// //   amountPaise: number;
// //   currency: string;
// //   paidAt?: string;
// //   message?: string;
// // }

// // export interface CheckoutOrder {
// //   orderId: string;
// //   status: VendorPaymentStatus | "WAIVED";
// //   paymentSessionId?: string;
// //   amountPaise: number;
// //   currency: string;
// // }

// // function isSettledWithoutCheckout(order: {
// //   status?: string;
// //   amountPaise?: number;
// //   paymentSessionId?: string;
// // }): boolean {
// //   const status = String(order.status ?? "");
// //   return status === "PAID" || status === "WAIVED" || order.amountPaise === 0;
// // }

// // async function authenticatedRequest<T>(
// //   url: string,
// //   init: RequestInit = {},
// // ): Promise<T> {
// //   const user = await waitForUser();
// //   if (!user) {
// //     throw new Error("Please sign in before making a payment.");
// //   }
// //   const token = await user.getIdToken();
// //   const response = await fetch(url, {
// //     cache: "no-store",
// //     ...init,
// //     headers: {
// //       "Content-Type": "application/json",
// //       Authorization: `Bearer ${token}`,
// //       ...init.headers,
// //     },
// //   });
// //   const data = await response.json().catch(() => ({}));
// //   if (!response.ok) {
// //     throw new Error(data.message || data.error || "The payment request failed.");
// //   }
// //   return data as T;
// // }

// // export const PaymentService = {
// //   async createJoiningFeeOrder(input: {
// //     applicationId: string;
// //     moduleId: VendorModule;
// //     idempotencyKey: string;
// //   }): Promise<CreateJoiningFeeOrderResponse> {
// //     if (!input.applicationId.trim()) {
// //       throw new Error("Application ID is required.");
// //     }
// //     if (!input.idempotencyKey.trim()) {
// //       throw new Error("An idempotency key is required.");
// //     }
// //     return authenticatedRequest<CreateJoiningFeeOrderResponse>(
// //       "/api/payments/create-vendor-joining-order",
// //       {
// //         method: "POST",
// //         body: JSON.stringify({
// //           applicationId: input.applicationId,
// //           moduleId: input.moduleId,
// //           idempotencyKey: input.idempotencyKey,
// //         }),
// //       },
// //     );
// //   },

// //   async getJoiningFeeStatus(orderId: string): Promise<VendorPaymentStatusResult> {
// //     if (!orderId.trim()) {
// //       throw new Error("Payment order ID is required.");
// //     }
// //     return authenticatedRequest<VendorPaymentStatusResult>(
// //       `/api/payments/vendor-joining-status?orderId=${encodeURIComponent(orderId)}`,
// //     );
// //   },

// //   async createCheckoutOrder(input: {
// //     applicationId: string;
// //     moduleId: VendorModule;
// //     idempotencyKey: string;
// //   }): Promise<CheckoutOrder> {
// //     const order = await this.createJoiningFeeOrder(input);
// //     if (!order.orderId) {
// //       throw new Error("The server did not return a payment order ID.");
// //     }
// //     if (!isSettledWithoutCheckout(order) && !order.paymentSessionId) {
// //       throw new Error("The server did not return a Cashfree checkout session.");
// //     }
// //     return {
// //       orderId: order.orderId,
// //       status: order.status as CheckoutOrder["status"],
// //       paymentSessionId: order.paymentSessionId,
// //       amountPaise: order.amountPaise,
// //       currency: order.currency,
// //     };
// //   },
// // };







import { waitForUser } from "@/lib/onboarding/flow";
import type { VendorModule } from "./VendorService";
import type { CreateJoiningFeeOrderResponse, VendorPaymentStatus } from "@/types/payment";

export type { VendorPaymentStatus };

export interface VendorPaymentStatusResult {
  orderId: string;
  applicationId: string;
  status: VendorPaymentStatus;
  amountPaise: number;
  currency: string;
  paidAt?: string;
  message?: string;
}

export interface CheckoutOrder {
  orderId: string;
  status: VendorPaymentStatus;
  amountPaise: number;
  currency: string;
  keyId?: string;
  razorpayOrderId?: string;
}

async function authenticatedRequest<T>(url: string, init: RequestInit = {}): Promise<T> {
  const user = await waitForUser();
  if (!user) throw new Error("Please sign in before making a payment.");
  const token = await user.getIdToken();
  const response = await fetch(url, {
    cache: "no-store",
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...init.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || data.error || "The payment request failed.");
  }
  return data as T;
}

export const PaymentService = {
  async createJoiningFeeOrder(input: {
    applicationId: string;
    moduleId: VendorModule;
    idempotencyKey: string;
  }): Promise<CreateJoiningFeeOrderResponse> {
    if (!input.applicationId.trim()) throw new Error("Application ID is required.");
    if (!input.idempotencyKey.trim()) throw new Error("An idempotency key is required.");
    return authenticatedRequest<CreateJoiningFeeOrderResponse>("/api/payments/create-vendor-joining-order", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  async getJoiningFeeStatus(orderId: string): Promise<VendorPaymentStatusResult> {
    if (!orderId.trim()) throw new Error("Payment order ID is required.");
    return authenticatedRequest<VendorPaymentStatusResult>(
      `/api/payments/vendor-joining-status?orderId=${encodeURIComponent(orderId)}`,
    );
  },
  async createCheckoutOrder(input: {
    applicationId: string;
    moduleId: VendorModule;
    idempotencyKey: string;
  }): Promise<CheckoutOrder> {
    const order = await this.createJoiningFeeOrder(input);
    if (!order.orderId) throw new Error("The server did not return a payment order ID.");
    return {
      orderId: order.orderId,
      status: order.status,
      amountPaise: order.amountPaise,
      currency: order.currency,
      keyId: order.keyId,
      razorpayOrderId: order.razorpayOrderId,
    };
  },
};








