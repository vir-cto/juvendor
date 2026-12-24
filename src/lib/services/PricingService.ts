// import { auth } from "@/lib/firebase/config";
// import type { VendorModule } from "./VendorService";

// export interface JoiningFee {
//   moduleId: VendorModule;
//   amountPaise: number;
//   currency: "INR";
//   description?: string;
//   active?: boolean;
// }

// export interface PriceQuote {
//   quoteId: string;
//   currency: string;
//   subtotalPaise: number;
//   taxPaise: number;
//   discountPaise: number;
//   totalPaise: number;
//   expiresAt?: string;
// }

// async function authenticatedFetch(
//   url: string,
//   init: RequestInit = {},
// ): Promise<Response> {
//   const user = auth.currentUser;

//   if (!user) {
//     throw new Error("Please sign in to continue.");
//   }

//   const token = await user.getIdToken();

//   return fetch(url, {
//     ...init,
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`,
//       ...init.headers,
//     },
//   });
// }

// async function readResponse<T>(response: Response): Promise<T> {
//   const data = await response.json().catch(() => ({}));

//   if (!response.ok) {
//     throw new Error(
//       data.message || data.error || "The pricing request failed.",
//     );
//   }

//   return data as T;
// }

// export const PricingService = {
//   async getJoiningFee(moduleId: VendorModule): Promise<JoiningFee> {
//     const response = await authenticatedFetch(
//       `/api/vendor-joining-fee?moduleId=${encodeURIComponent(moduleId)}`,
//       { method: "GET" },
//     );

//     const data = await readResponse<{
//       amountPaise: number;
//       moduleId?: VendorModule;
//       currency?: string;
//       description?: string;
//       active?: boolean;
//     }>(response);

//     if (
//       !Number.isSafeInteger(data.amountPaise) ||
//       data.amountPaise < 0
//     ) {
//       throw new Error("The server returned an invalid joining fee.");
//     }

//     return {
//       moduleId: data.moduleId ?? moduleId,
//       amountPaise: data.amountPaise,
//       currency: "INR",
//       description: data.description,
//       active: data.active,
//     };
//   },

//   async getQuote(input: {
//     applicationId: string;
//     items: Array<{
//       itemId: string;
//       quantity: number;
//     }>;
//     couponCode?: string;
//   }): Promise<PriceQuote> {
//     if (!input.applicationId.trim()) {
//       throw new Error("Application ID is required.");
//     }

//     if (!input.items.length) {
//       throw new Error("At least one item is required for a quote.");
//     }

//     for (const item of input.items) {
//       if (
//         !item.itemId.trim() ||
//         !Number.isSafeInteger(item.quantity) ||
//         item.quantity < 1 ||
//         item.quantity > 1000
//       ) {
//         throw new Error("The quote contains an invalid item or quantity.");
//       }
//     }

//     const response = await authenticatedFetch("/api/vendor/pricing/quote", {
//       method: "POST",
//       body: JSON.stringify({
//         applicationId: input.applicationId,
//         items: input.items,
//         couponCode: input.couponCode?.trim().slice(0, 100) || undefined,
//       }),
//     });

//     const quote = await readResponse<PriceQuote>(response);

//     if (
//       !quote.quoteId ||
//       !Number.isSafeInteger(quote.totalPaise) ||
//       quote.totalPaise < 0
//     ) {
//       throw new Error("The server returned an invalid price quote.");
//     }

//     return quote;
//   },
// };

















import { auth } from "@/lib/firebase/config";
import type { VendorModule } from "./VendorService";

/**
 * Joining fee for a vendor module (FOOD, MART, etc.).
 * Amount is controlled by JuERP / platform config — never by the client.
 */
export interface JoiningFee {
  moduleId: VendorModule;
  amountPaise: number;
  currency: "INR";
  description?: string;
  active?: boolean;
}

/**
 * Server-side price quote for catalog items (optional use).
 * Subtotal / tax / discount / total are all server-calculated.
 */
export interface PriceQuote {
  quoteId: string;
  currency: string;
  subtotalPaise: number;
  taxPaise: number;
  discountPaise: number;
  totalPaise: number;
  expiresAt?: string;
}

async function authenticatedFetch(
  url: string,
  init: RequestInit = {}
): Promise<Response> {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in to continue.");
  }

  const token = await user.getIdToken();

  return fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...init.headers,
    },
  });
}

async function readResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "The pricing request failed."
    );
  }

  return data as T;
}

function asPaise(value: unknown): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0;
}
export const PricingService = {
  /**
   * Fetch the joining fee for a module.
   * Amount is controlled only by ERP.
   */
  async getJoiningFee(moduleId: VendorModule): Promise<JoiningFee> {
    if (!moduleId) {
      throw new Error("Module ID is required.");
    }

    const response = await authenticatedFetch(
      `/api/vendor-joining-fee?moduleId=${encodeURIComponent(moduleId)}`,
      { method: "GET" }
    );

    const data = await readResponse<{
      amountPaise: number;
      moduleId?: VendorModule;
      currency?: string;
      required?: boolean;
      description?: string;
    }>(response);

    if (!Number.isSafeInteger(data.amountPaise) || data.amountPaise < 0) {
      throw new Error("The server returned an invalid joining fee.");
    }

    return {
      moduleId: data.moduleId ?? moduleId,
      amountPaise: data.amountPaise,
      currency: "INR",
      description: data.description,
      active: data.required !== false,
    };
  },
// export const PricingService = {
//   /**
//    * Fetch the joining fee for a module.
//    * Used during onboarding (fee-payment step).
//    */
//   async getJoiningFee(moduleId: VendorModule): Promise<JoiningFee> {
//     if (!moduleId) {
//       throw new Error("Module ID is required.");
//     }

//     const response = await authenticatedFetch(
//       `/api/vendor-joining-fee?moduleId=${encodeURIComponent(moduleId)}`,
//       { method: "GET" }
//     );

//     const data = await readResponse<{
//       amountPaise: number;
//       moduleId?: VendorModule;
//       currency?: string;
//       description?: string;
//       active?: boolean;
//     }>(response);

//     if (!Number.isSafeInteger(data.amountPaise) || data.amountPaise < 0) {
//       throw new Error("The server returned an invalid joining fee.");
//     }

//     return {
//       moduleId: data.moduleId ?? moduleId,
//       amountPaise: data.amountPaise,
//       currency: "INR",
//       description: data.description,
//       active: data.active !== false,
//     };
//   },

  /**
   * Request a server-side price quote for a set of items.
   * Optional helper — catalog pricing itself is stored on menu/product docs.
   * Never used to compute vendor commission or platform fee.
   */
  async getQuote(input: {
    applicationId: string;
    items: Array<{
      itemId: string;
      quantity: number;
    }>;
    couponCode?: string;
  }): Promise<PriceQuote> {
    if (!input.applicationId.trim()) {
      throw new Error("Application ID is required.");
    }

    if (!input.items.length) {
      throw new Error("At least one item is required for a quote.");
    }

    for (const item of input.items) {
      if (
        !item.itemId.trim() ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 1000
      ) {
        throw new Error(
          "The quote contains an invalid item or quantity."
        );
      }
    }

    const response = await authenticatedFetch("/api/vendors/pricing/quote", {
      method: "POST",
      body: JSON.stringify({
        applicationId: input.applicationId,
        items: input.items,
        couponCode: input.couponCode?.trim().slice(0, 100) || undefined,
      }),
    });

    const quote = await readResponse<Record<string, unknown>>(response);

    const quoteId = String(quote.quoteId ?? "");
    const totalPaise = asPaise(quote.totalPaise);

    if (!quoteId || totalPaise < 0) {
      throw new Error("The server returned an invalid price quote.");
    }

    return {
      quoteId,
      currency: String(quote.currency ?? "INR"),
      subtotalPaise: asPaise(quote.subtotalPaise),
      taxPaise: asPaise(quote.taxPaise),
      discountPaise: asPaise(quote.discountPaise),
      totalPaise,
      expiresAt:
        typeof quote.expiresAt === "string" ? quote.expiresAt : undefined,
    };
  },
};