import type { VendorAccountStatus, VendorStatus } from "@/types/vendor";

export const VENDOR_STATUSES: readonly VendorStatus[] = [
  "DRAFT",
  "SUBMITTED",
  "PENDING",
  "ACTIVE",
  "REJECTED",
  "SUSPENDED",
];

export const VENDOR_STATUS_LABELS: Record<VendorStatus, string> = {
  DRAFT: "In progress",
  SUBMITTED: "Submitted",
  PENDING: "Under review",
  ACTIVE: "Active",
  REJECTED: "Needs attention",
  SUSPENDED: "Suspended",
};

export const ACCOUNT_STATUS_LABELS: Record<VendorAccountStatus, string> = {
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  SUSPENDED: "Suspended",
};

export type JoiningFeeStatus =
  | "NOT_STARTED"
  | "PENDING"
  | "PAID"
  | "WAIVED"
  | "FAILED";

export const JOINING_FEE_STATUS_LABELS: Record<JoiningFeeStatus, string> = {
  NOT_STARTED: "Not paid",
  PENDING: "Processing",
  PAID: "Paid",
  WAIVED: "No fee required",
  FAILED: "Failed",
};

export const DOCUMENT_STATUS_LABELS: Record<string, string> = {
  PENDING: "Waiting for review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

export const EDITABLE_VENDOR_STATUSES: readonly VendorStatus[] = [
  "DRAFT",
  "REJECTED",
];

export function isEditableVendorStatus(
  status: VendorStatus | string | null | undefined,
): boolean {
  return EDITABLE_VENDOR_STATUSES.includes(status as VendorStatus);
}