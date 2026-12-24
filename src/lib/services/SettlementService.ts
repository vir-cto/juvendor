import { auth } from "@/lib/firebase/config";

export type SettlementStatus =
  | "PENDING"
  | "PROCESSING"
  | "PAID"
  | "FAILED"
  | "ON_HOLD"
  | "CANCELLED";

export interface VendorSettlement {
  id: string;
  applicationId: string;
  amountPaise: number;
  currency: string;
  status: SettlementStatus;
  periodStart?: string;
  periodEnd?: string;
  referenceNumber?: string;
  createdAt?: string;
  paidAt?: string;
}

export interface SettlementBalance {
  applicationId: string;
  currency: string;
  availablePaise: number;
  processingPaise: number;
  paidPaise: number;
  onHoldPaise: number;
  minimumPayoutPaise?: number;
}

async function request<T>(
  url: string,
  init: RequestInit = {},
): Promise<T> {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in to access settlements.");
  }

  const token = await user.getIdToken();

  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...init.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.message || result.error || "Settlement request failed.",
    );
  }

  return result as T;
}

export const SettlementService = {
  async getBalance(applicationId: string): Promise<SettlementBalance> {
    if (!applicationId.trim()) {
      throw new Error("Application ID is required.");
    }

    return request<SettlementBalance>(
      `/api/vendors/settlements/balance?applicationId=${encodeURIComponent(applicationId)}`,
    );
  },

  async list(input: {
    applicationId: string;
    limit?: number;
    cursor?: string;
  }): Promise<{
    settlements: VendorSettlement[];
    nextCursor?: string;
  }> {
    if (!input.applicationId.trim()) {
      throw new Error("Application ID is required.");
    }

    const limit = input.limit ?? 25;

    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
      throw new Error("Limit must be between 1 and 100.");
    }

    const params = new URLSearchParams({
      applicationId: input.applicationId,
      limit: String(limit),
    });

    if (input.cursor) params.set("cursor", input.cursor);

    return request<{
      settlements: VendorSettlement[];
      nextCursor?: string;
    }>(`/api/vendors/settlements?${params.toString()}`);
  },

  async requestPayout(input: {
    applicationId: string;
    amountPaise?: number;
    idempotencyKey: string;
  }): Promise<{
    requestId: string;
    status: string;
    message?: string;
  }> {
    if (!input.applicationId.trim()) {
      throw new Error("Application ID is required.");
    }

    if (
      input.amountPaise !== undefined &&
      (!Number.isSafeInteger(input.amountPaise) || input.amountPaise <= 0)
    ) {
      throw new Error("Payout amount must be a positive integer in paise.");
    }

    if (!input.idempotencyKey.trim()) {
      throw new Error("An idempotency key is required.");
    }

    return request("/api/vendors/settlements/request", {
      method: "POST",
      body: JSON.stringify({
        applicationId: input.applicationId,
        amountPaise: input.amountPaise,
        idempotencyKey: input.idempotencyKey,
      }),
    });
  },
};