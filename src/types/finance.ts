
export type FinanceCurrency = "INR";

export type CommissionRecordStatus =
  | "PENDING"
  | "FINALIZED"
  | "REVERSED";

export type SettlementStatus =
  | "PENDING"
  | "PROCESSING"
  | "PAID"
  | "FAILED"
  | "HOLD"
  | "ON_HOLD"
  | "CANCELLED";

export type LedgerEntryType =
  | "SALE"
  | "COMMISSION"
  | "TAX"
  | "REFUND"
  | "ADJUSTMENT"
  | "SETTLEMENT"
  | "PAYOUT";

export type LedgerEntryDirection = "CREDIT" | "DEBIT";

export interface CommissionSummary {
  applicationId: string;
  currency: FinanceCurrency;

  grossSalesPaise: number;
  refundsPaise: number;
  commissionPaise: number;
  taxesOnCommissionPaise?: number;
  adjustmentsPaise?: number;
  netEarningsPaise: number;

  periodStart?: string;
  periodEnd?: string;
  generatedAt?: string;
}

export interface CommissionRecord {
  id: string;
  applicationId: string;
  orderId?: string;

  grossAmountPaise: number;
  commissionRateBasisPoints?: number;
  commissionAmountPaise: number;
  taxAmountPaise?: number;

  currency: FinanceCurrency;
  status: CommissionRecordStatus;

  createdAt?: unknown;
  finalizedAt?: unknown;
}

export interface VendorSettlement {
  id: string;
  applicationId: string;

  amountPaise: number;
  currency: FinanceCurrency;
  status: SettlementStatus;

  periodStart?: string;
  periodEnd?: string;
  referenceNumber?: string;
  failureReason?: string;

  createdAt?: unknown;
  processedAt?: unknown;
  paidAt?: unknown;
}

export interface SettlementBalance {
  applicationId: string;
  currency: FinanceCurrency;

  availablePaise: number;
  processingPaise: number;
  paidPaise: number;
  onHoldPaise: number;

  minimumPayoutPaise?: number;
  updatedAt?: unknown;
}

export interface SettlementRequestInput {
  applicationId: string;
  amountPaise?: number;
  idempotencyKey: string;
}

export interface SettlementRequestResponse {
  requestId: string;
  status: SettlementStatus;
  message?: string;
}

export interface LedgerEntry {
  id: string;
  applicationId: string;

  type: LedgerEntryType;
  direction: LedgerEntryDirection;
  amountPaise: number;
  currency: FinanceCurrency;

  description: string;
  referenceId?: string;
  referenceType?: string;

  createdAt?: unknown;
}

export interface FinancialPeriod {
  startDate: string;
  endDate: string;
}

export interface FinanceListResult<T> {
  records: T[];
  nextCursor?: string;
  hasMore: boolean;
}

export interface TaxInvoice {
  id: string;
  applicationId: string;
  invoiceNumber: string;
  currency: FinanceCurrency;

  taxableAmountPaise: number;
  taxAmountPaise: number;
  totalAmountPaise: number;

  issuedAt?: unknown;
  documentURL?: string;
}

export function isValidFinanceAmount(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0
  );
}
