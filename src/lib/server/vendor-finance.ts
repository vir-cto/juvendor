import "server-only";

import { adminDb } from "./firebase-admin";
import { toIso } from "./vendor-payments";

export type Row = Record<string, unknown> & { id: string };

export function paise(value: unknown): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0;
}

export function millis(value: unknown): number {
  if (
    value &&
    typeof value === "object" &&
    "toMillis" in value &&
    typeof (value as { toMillis: () => number }).toMillis === "function"
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }

  return 0;
}

export function iso(value: unknown): string | undefined {
  return typeof value === "string" ? value : toIso(value);
}

/** Every record of this vendor in a collection, newest first. */
export async function loadVendorRecords(
  collectionName: string,
  applicationId: string,
  uid: string,
): Promise<Row[]> {
  const snapshot = await adminDb()
    .collection(collectionName)
    .where("applicationId", "==", applicationId)
    .where("ownerUid", "==", uid)
    .limit(1000)
    .get();

  return snapshot.docs
    .map((item) => ({ ...item.data(), id: item.id }) as Row)
    .sort((a, b) => millis(b.createdAt) - millis(a.createdAt));
}

export function pageOf<T>(rows: T[], params: URLSearchParams) {
  const limitRaw = Number(params.get("limit") ?? 25);
  const limit = Number.isInteger(limitRaw)
    ? Math.min(100, Math.max(1, limitRaw))
    : 25;
  const start = Math.max(0, Number.parseInt(params.get("cursor") ?? "0", 10) || 0);

  return {
    slice: rows.slice(start, start + limit),
    nextCursor: start + limit < rows.length ? String(start + limit) : undefined,
  };
}

export function dateRange(params: URLSearchParams): { from: number; to: number } {
  const startRaw = params.get("startDate");
  const endRaw = params.get("endDate");
  const from = startRaw ? Date.parse(startRaw) : 0;
  let to = endRaw ? Date.parse(endRaw) : Number.MAX_SAFE_INTEGER;

  if (endRaw && endRaw.length === 10 && Number.isFinite(to)) {
    to += 24 * 60 * 60 * 1000 - 1;
  }

  return {
    from: Number.isFinite(from) ? from : 0,
    to: Number.isFinite(to) ? to : Number.MAX_SAFE_INTEGER,
  };
}

export type SettlementState =
  | "PENDING"
  | "PROCESSING"
  | "PAID"
  | "FAILED"
  | "ON_HOLD"
  | "CANCELLED";

export function settlementState(value: unknown): SettlementState {
  switch (String(value ?? "").toUpperCase()) {
    case "PROCESSING":
      return "PROCESSING";
    case "PAID":
      return "PAID";
    case "FAILED":
      return "FAILED";
    case "HOLD":
    case "HELD":
    case "ON_HOLD":
      return "ON_HOLD";
    case "CANCELLED":
      return "CANCELLED";
    default:
      // PENDING, CALCULATED and APPROVED all mean "not paid yet".
      return "PENDING";
  }
}

export function mapSettlement(row: Row) {
  const net = paise(row.netAmountPaise ?? row.amountPaise);
  const gross = paise(row.grossAmountPaise);
  const commission = paise(row.commissionAmountPaise);
  const tax = paise(row.taxAmountPaise);
  const adjustment = paise(row.adjustmentAmountPaise);
  const reference = row.referenceNumber ?? row.payoutReference;

  return {
    id: row.id,
    applicationId: String(row.applicationId ?? ""),
    settlementNumber: row.settlementNumber ? String(row.settlementNumber) : undefined,
    amountPaise: net,
    currency: "INR",
    status: settlementState(row.status),
    periodStart: iso(row.periodStart),
    periodEnd: iso(row.periodEnd),
    referenceNumber: reference ? String(reference) : undefined,
    createdAt: iso(row.createdAt),
    paidAt: iso(row.paidAt) ?? null,
    // Rupee figures for the useVendorSettlements hook.
    grossAmount: gross / 100,
    commissionAmount: commission / 100,
    taxAmount: tax / 100,
    adjustmentAmount: adjustment / 100,
    netAmount: net / 100,
    payoutReference: reference ? String(reference) : undefined,
  };
}