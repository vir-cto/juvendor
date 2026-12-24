// import { auth } from "@/lib/firebase/config";

// export interface CommissionSummary {
//   applicationId: string;
//   currency: string;
//   grossSalesPaise: number;
//   refundsPaise: number;
//   commissionPaise: number;
//   taxesOnCommissionPaise?: number;
//   adjustmentsPaise?: number;
//   netEarningsPaise: number;
//   periodStart?: string;
//   periodEnd?: string;
//   generatedAt?: string;
// }

// export interface CommissionRecord {
//   id: string;
//   applicationId: string;
//   orderId?: string;
//   grossAmountPaise: number;
//   commissionAmountPaise: number;
//   currency: string;
//   status: "PENDING" | "FINALIZED" | "REVERSED";
//   createdAt?: string;
// }

// async function request<T>(
//   url: string,
//   init: RequestInit = {},
// ): Promise<T> {
//   const user = auth.currentUser;

//   if (!user) {
//     throw new Error("Please sign in to view commission details.");
//   }

//   const token = await user.getIdToken();

//   const response = await fetch(url, {
//     ...init,
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`,
//       ...init.headers,
//     },
//   });

//   const result = await response.json().catch(() => ({}));

//   if (!response.ok) {
//     throw new Error(
//       result.message || result.error || "Unable to load commission details.",
//     );
//   }

//   return result as T;
// }

// function validatePeriod(startDate?: string, endDate?: string): void {
//   if (startDate && Number.isNaN(Date.parse(startDate))) {
//     throw new Error("Invalid start date.");
//   }

//   if (endDate && Number.isNaN(Date.parse(endDate))) {
//     throw new Error("Invalid end date.");
//   }

//   if (startDate && endDate && Date.parse(startDate) > Date.parse(endDate)) {
//     throw new Error("Start date must not be after end date.");
//   }
// }

// export const CommissionService = {
//   async getSummary(input: {
//     applicationId: string;
//     startDate?: string;
//     endDate?: string;
//   }): Promise<CommissionSummary> {
//     if (!input.applicationId.trim()) {
//       throw new Error("Application ID is required.");
//     }

//     validatePeriod(input.startDate, input.endDate);

//     const params = new URLSearchParams({
//       applicationId: input.applicationId,
//     });

//     if (input.startDate) params.set("startDate", input.startDate);
//     if (input.endDate) params.set("endDate", input.endDate);

//     return request<CommissionSummary>(
//       `/api/vendor/commissions/summary?${params.toString()}`,
//     );
//   },

//   async listRecords(input: {
//     applicationId: string;
//     cursor?: string;
//     limit?: number;
//   }): Promise<{
//     records: CommissionRecord[];
//     nextCursor?: string;
//   }> {
//     if (!input.applicationId.trim()) {
//       throw new Error("Application ID is required.");
//     }

//     const limit = input.limit ?? 25;

//     if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
//       throw new Error("Limit must be between 1 and 100.");
//     }

//     const params = new URLSearchParams({
//       applicationId: input.applicationId,
//       limit: String(limit),
//     });

//     if (input.cursor) params.set("cursor", input.cursor);

//     return request<{
//       records: CommissionRecord[];
//       nextCursor?: string;
//     }>(`/api/vendor/commissions/records?${params.toString()}`);
//   },
// };
















import { auth } from "@/lib/firebase/config";

/**
 * Commission summary for a vendor application over a period.
 * All values are server-generated snapshots. The vendor app never
 * recalculates commission, platform fee, or JUONE extra.
 */
export interface CommissionSummary {
  applicationId: string;
  currency: string;
  grossSalesPaise: number;
  refundsPaise: number;
  commissionPaise: number;
  platformFeePaise: number;
  juoneExtraPaise: number;
  taxesOnCommissionPaise: number;
  adjustmentsPaise: number;
  netEarningsPaise: number;
  periodStart?: string;
  periodEnd?: string;
  generatedAt?: string;
}

/**
 * Single commission line linked to an order / booking.
 * status is controlled by JuERP only.
 */
export interface CommissionRecord {
  id: string;
  applicationId: string;
  orderId?: string;
  bookingId?: string;
  grossAmountPaise: number;
  commissionAmountPaise: number;
  platformFeePaise: number;
  juoneExtraPaise: number;
  currency: string;
  status: "PENDING" | "FINALIZED" | "REVERSED";
  createdAt?: string;
}

async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in to view commission details.");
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
      result.message ||
        result.error ||
        "Unable to load commission details."
    );
  }

  return result as T;
}

function validatePeriod(startDate?: string, endDate?: string): void {
  if (startDate && Number.isNaN(Date.parse(startDate))) {
    throw new Error("Invalid start date.");
  }

  if (endDate && Number.isNaN(Date.parse(endDate))) {
    throw new Error("Invalid end date.");
  }

  if (startDate && endDate && Date.parse(startDate) > Date.parse(endDate)) {
    throw new Error("Start date must not be after end date.");
  }
}

function asPaise(value: unknown): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0;
}

export const CommissionService = {
  /**
   * Fetch the commission summary for a period.
   * All amounts are authoritative server snapshots.
   */
  async getSummary(input: {
    applicationId: string;
    startDate?: string;
    endDate?: string;
  }): Promise<CommissionSummary> {
    if (!input.applicationId.trim()) {
      throw new Error("Application ID is required.");
    }

    validatePeriod(input.startDate, input.endDate);

    const params = new URLSearchParams({
      applicationId: input.applicationId,
    });

    if (input.startDate) params.set("startDate", input.startDate);
    if (input.endDate) params.set("endDate", input.endDate);

    const raw = await request<Record<string, unknown>>(
      `/api/vendors/commissions/summary?${params.toString()}`
    );

    return {
      applicationId: String(raw.applicationId ?? input.applicationId),
      currency: String(raw.currency ?? "INR"),
      grossSalesPaise: asPaise(raw.grossSalesPaise),
      refundsPaise: asPaise(raw.refundsPaise),
      commissionPaise: asPaise(raw.commissionPaise),
      platformFeePaise: asPaise(raw.platformFeePaise),
      juoneExtraPaise: asPaise(
        raw.juoneExtraPaise ?? raw.juoneExtraAmountPaise
      ),
      taxesOnCommissionPaise: asPaise(raw.taxesOnCommissionPaise),
      adjustmentsPaise: asPaise(raw.adjustmentsPaise),
      netEarningsPaise: asPaise(
        raw.netEarningsPaise ?? raw.vendorPayoutPaise
      ),
      periodStart:
        typeof raw.periodStart === "string" ? raw.periodStart : undefined,
      periodEnd:
        typeof raw.periodEnd === "string" ? raw.periodEnd : undefined,
      generatedAt:
        typeof raw.generatedAt === "string" ? raw.generatedAt : undefined,
    };
  },

  /**
   * List individual commission records (paginated).
   * Read-only — no create / update / reverse from the client.
   */
  async listRecords(input: {
    applicationId: string;
    cursor?: string;
    limit?: number;
  }): Promise<{
    records: CommissionRecord[];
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

    const raw = await request<{
      records?: Array<Record<string, unknown>>;
      nextCursor?: string;
    }>(`/api/vendors/commissions/records?${params.toString()}`);

    const records: CommissionRecord[] = (raw.records ?? []).map((row) => {
      const status = String(row.status ?? "PENDING").toUpperCase();
      const safeStatus: CommissionRecord["status"] =
        status === "FINALIZED" || status === "REVERSED"
          ? status
          : "PENDING";

      return {
        id: String(row.id ?? ""),
        applicationId: String(row.applicationId ?? input.applicationId),
        orderId:
          typeof row.orderId === "string" ? row.orderId : undefined,
        bookingId:
          typeof row.bookingId === "string" ? row.bookingId : undefined,
        grossAmountPaise: asPaise(row.grossAmountPaise),
        commissionAmountPaise: asPaise(row.commissionAmountPaise),
        platformFeePaise: asPaise(row.platformFeePaise),
        juoneExtraPaise: asPaise(
          row.juoneExtraPaise ?? row.juoneExtraAmountPaise
        ),
        currency: String(row.currency ?? "INR"),
        status: safeStatus,
        createdAt:
          typeof row.createdAt === "string" ? row.createdAt : undefined,
      };
    });

    return {
      records,
      nextCursor:
        typeof raw.nextCursor === "string" ? raw.nextCursor : undefined,
    };
  },
};