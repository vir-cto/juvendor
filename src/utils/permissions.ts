
/**
 * File: src/utils/permissions.ts
 * Project: JUONE Vendor Portal
 *
 * Purpose:
 * - Centralize vendor permission checks.
 * - Enforce module-level UI access.
 * - Restrict dashboard actions based on vendor status.
 * - Support role-based UI permissions.
 * - Provide onboarding and document permission helpers.
 *
 * Security:
 * These helpers are for application/UI authorization only.
 * Always enforce permissions again in trusted backend endpoints,
 * Firebase Security Rules, and Cloud Functions.
 */

import type { VendorModuleId } from "@/lib/constants/modules";

import type {
  VendorAccountStatus,
  VendorStatus,
  OnboardingStep,
} from "@/types/vendor";

import type { VendorDocument } from "@/types/documents";

type VendorDocumentStatus = VendorDocument["reviewStatus"];
/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type VendorRole =
  | "VENDOR_OWNER"
  | "VENDOR_MANAGER"
  | "VENDOR_STAFF"
  | "VENDOR_VIEWER";

export type PermissionAction =
  | "dashboard:view"
  | "profile:view"
  | "profile:update"
  | "business:view"
  | "business:update"
  | "banking:view"
  | "banking:update"
  | "documents:view"
  | "documents:upload"
  | "documents:delete"
  | "onboarding:view"
  | "onboarding:update"
  | "onboarding:submit"
  | "catalog:view"
  | "catalog:create"
  | "catalog:update"
  | "catalog:delete"
  | "inventory:view"
  | "inventory:update"
  | "orders:view"
  | "orders:update"
  | "bookings:view"
  | "bookings:update"
  | "reviews:view"
  | "reviews:reply"
  | "analytics:view"
  | "finance:view"
  | "settlements:view"
  | "settlements:request"
  | "settings:view"
  | "settings:update"
  | "support:view"
  | "support:create"
  | "support:reply"
  | "team:view"
  | "team:manage";

export interface PermissionContext {
  uid?: string | null;
  ownerUid?: string | null;
  role?: VendorRole | null;
  vendorStatus?: VendorStatus | null;
  accountStatus?: VendorAccountStatus | null;
  selectedModule?: VendorModuleId | null;
  activeModule?: VendorModuleId | null;
  onboardingStep?: OnboardingStep | null;
  isAuthenticated?: boolean;
  isApplicationOwner?: boolean;
  isSupportStaff?: boolean;
}

export interface PermissionResult {
  allowed: boolean;
  reason?: string;
}

export interface ModulePermissionContext {
  selectedModule?: VendorModuleId | null;
  activeModule?: VendorModuleId | null;
  vendorStatus?: VendorStatus | null;
  accountStatus?: VendorAccountStatus | null;
}

export interface DocumentPermissionContext {
  uid?: string | null;
  ownerUid?: string | null;
  uploadedBy?: string | null;
  documentStatus?: VendorDocumentStatus | null;
  vendorStatus?: VendorStatus | null;
  accountStatus?: VendorAccountStatus | null;
  role?: VendorRole | null;
}

export interface ResourceOwnership {
  uid?: string | null;
  ownerUid?: string | null;
  applicationId?: string | null;
  resourceApplicationId?: string | null;
}

/* -------------------------------------------------------------------------- */
/* Status helpers                                                             */
/* -------------------------------------------------------------------------- */

const ACTIVE_VENDOR_STATUSES: readonly VendorStatus[] = ["ACTIVE"];

const BLOCKED_ACCOUNT_STATUSES: readonly VendorAccountStatus[] = [
  "SUSPENDED",
];

const SUBMITTED_VENDOR_STATUSES: readonly VendorStatus[] = [
  "SUBMITTED",
  "PENDING",
];

export function isVendorActive(
  status: VendorStatus | null | undefined,
): boolean {
  return status != null && ACTIVE_VENDOR_STATUSES.includes(status);
}

export function isVendorSubmitted(
  status: VendorStatus | null | undefined,
): boolean {
  return status != null && SUBMITTED_VENDOR_STATUSES.includes(status);
}

export function isVendorRejected(
  status: VendorStatus | null | undefined,
): boolean {
  return status === "REJECTED";
}

export function isVendorDraft(
  status: VendorStatus | null | undefined,
): boolean {
  return status === "DRAFT";
}

export function isAccountBlocked(
  status: VendorAccountStatus | null | undefined,
): boolean {
  return status != null && BLOCKED_ACCOUNT_STATUSES.includes(status);
}

export function canAccessVendorDashboard(
  context: PermissionContext,
): boolean {
  return (
    context.isAuthenticated === true &&
    isVendorActive(context.vendorStatus) &&
    context.accountStatus === "ACTIVE" &&
    !isAccountBlocked(context.accountStatus)
  );
}

export function canManageVendorAccount(
  context: PermissionContext,
): boolean {
  return (
    context.isAuthenticated === true &&
    context.uid != null &&
    context.ownerUid != null &&
    context.uid === context.ownerUid &&
    !isAccountBlocked(context.accountStatus)
  );
}

/* -------------------------------------------------------------------------- */
/* Ownership                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Checks whether a user owns an application.
 * A missing UID or owner UID is always denied.
 */
export function isApplicationOwner(
  uid: string | null | undefined,
  ownerUid: string | null | undefined,
): boolean {
  return Boolean(uid && ownerUid && uid === ownerUid);
}

/**
 * Checks ownership and application association for a resource.
 * Backend endpoints must independently validate both fields.
 */
export function canAccessOwnedResource(
  context: ResourceOwnership,
): boolean {
  if (!isApplicationOwner(context.uid, context.ownerUid)) {
    return false;
  }

  if (
    context.applicationId &&
    context.resourceApplicationId &&
    context.applicationId !== context.resourceApplicationId
  ) {
    return false;
  }

  return true;
}

/* -------------------------------------------------------------------------- */
/* Module permissions                                                         */
/* -------------------------------------------------------------------------- */

/**
 * A vendor application belongs to exactly one selected module.
 * Access to another module is denied.
 */
export function canAccessModule(
  context: ModulePermissionContext,
  requestedModule: VendorModuleId,
): boolean {
  if (!context.selectedModule) {
    return false;
  }

  if (context.selectedModule !== requestedModule) {
    return false;
  }

  if (
    context.activeModule &&
    context.activeModule !== requestedModule
  ) {
    return false;
  }

  if (isAccountBlocked(context.accountStatus)) {
    return false;
  }

  return true;
}

/**
 * Only an active vendor account may perform operational actions.
 */
export function canPerformOperationalActions(
  context: ModulePermissionContext,
): boolean {
  return (
    isVendorActive(context.vendorStatus) &&
    context.accountStatus === "ACTIVE" &&
    !isAccountBlocked(context.accountStatus)
  );
}

/**
 * Draft and pending applications may view onboarding screens,
 * but they cannot operate the business dashboard.
 */
export function canViewModuleDashboard(
  context: ModulePermissionContext,
  requestedModule: VendorModuleId,
): boolean {
  return (
    canAccessModule(context, requestedModule) &&
    canPerformOperationalActions(context)
  );
}

/* -------------------------------------------------------------------------- */
/* Role-based permissions                                                     */
/* -------------------------------------------------------------------------- */

const OWNER_PERMISSIONS: readonly PermissionAction[] = [
  "dashboard:view",
  "profile:view",
  "profile:update",
  "business:view",
  "business:update",
  "banking:view",
  "banking:update",
  "documents:view",
  "documents:upload",
  "documents:delete",
  "onboarding:view",
  "onboarding:update",
  "onboarding:submit",
  "catalog:view",
  "catalog:create",
  "catalog:update",
  "catalog:delete",
  "inventory:view",
  "inventory:update",
  "orders:view",
  "orders:update",
  "bookings:view",
  "bookings:update",
  "reviews:view",
  "reviews:reply",
  "analytics:view",
  "finance:view",
  "settlements:view",
  "settlements:request",
  "settings:view",
  "settings:update",
  "support:view",
  "support:create",
  "support:reply",
  "team:view",
  "team:manage",
];

const MANAGER_PERMISSIONS: readonly PermissionAction[] = [
  "dashboard:view",
  "profile:view",
  "business:view",
  "documents:view",
  "catalog:view",
  "catalog:create",
  "catalog:update",
  "inventory:view",
  "inventory:update",
  "orders:view",
  "orders:update",
  "bookings:view",
  "bookings:update",
  "reviews:view",
  "reviews:reply",
  "analytics:view",
  "finance:view",
  "settlements:view",
  "settings:view",
  "support:view",
  "support:create",
  "support:reply",
  "team:view",
];

const STAFF_PERMISSIONS: readonly PermissionAction[] = [
  "dashboard:view",
  "catalog:view",
  "inventory:view",
  "inventory:update",
  "orders:view",
  "orders:update",
  "bookings:view",
  "bookings:update",
  "reviews:view",
  "support:view",
  "support:create",
  "support:reply",
];

const VIEWER_PERMISSIONS: readonly PermissionAction[] = [
  "dashboard:view",
  "profile:view",
  "business:view",
  "documents:view",
  "catalog:view",
  "inventory:view",
  "orders:view",
  "bookings:view",
  "reviews:view",
  "analytics:view",
  "finance:view",
  "settlements:view",
  "settings:view",
  "support:view",
  "team:view",
];

const ROLE_PERMISSIONS: Record<
  VendorRole,
  readonly PermissionAction[]
> = {
  VENDOR_OWNER: OWNER_PERMISSIONS,
  VENDOR_MANAGER: MANAGER_PERMISSIONS,
  VENDOR_STAFF: STAFF_PERMISSIONS,
  VENDOR_VIEWER: VIEWER_PERMISSIONS,
};

/**
 * Returns the permissions assigned to a role.
 * A missing role gets no permissions.
 */
export function getRolePermissions(
  role: VendorRole | null | undefined,
): readonly PermissionAction[] {
  if (!role) {
    return [];
  }

  return ROLE_PERMISSIONS[role] ?? [];
}

export function hasRolePermission(
  role: VendorRole | null | undefined,
  permission: PermissionAction,
): boolean {
  return getRolePermissions(role).includes(permission);
}

/**
 * Evaluates a role permission with application status restrictions.
 * Support staff must use a separately authorized workflow.
 */
export function canPerformAction(
  context: PermissionContext,
  permission: PermissionAction,
): PermissionResult {
  if (context.isAuthenticated !== true) {
    return {
      allowed: false,
      reason: "Authentication is required.",
    };
  }

  if (context.isSupportStaff) {
    return {
      allowed: false,
      reason:
        "Support staff must use the separately authorized support workflow.",
    };
  }

  if (
    !isApplicationOwner(context.uid, context.ownerUid) &&
    context.isApplicationOwner !== true
  ) {
    return {
      allowed: false,
      reason: "You do not own this vendor application.",
    };
  }

  if (isAccountBlocked(context.accountStatus)) {
    return {
      allowed: false,
      reason: "This vendor account is blocked.",
    };
  }

  if (!hasRolePermission(context.role, permission)) {
    return {
      allowed: false,
      reason: "Your role does not allow this action.",
    };
  }

  const operationalPermissions: readonly PermissionAction[] = [
    "catalog:create",
    "catalog:update",
    "catalog:delete",
    "inventory:update",
    "orders:update",
    "bookings:update",
    "reviews:reply",
    "settlements:request",
  ];

  if (
    operationalPermissions.includes(permission) &&
    !canPerformOperationalActions(context)
  ) {
    return {
      allowed: false,
      reason: "This action is available only to active vendor accounts.",
    };
  }

  return { allowed: true };
}

/* -------------------------------------------------------------------------- */
/* Onboarding permissions                                                     */
/* -------------------------------------------------------------------------- */

export function canViewOnboarding(
  context: PermissionContext,
): boolean {
  if (context.isAuthenticated !== true) {
    return false;
  }

  if (!isApplicationOwner(context.uid, context.ownerUid)) {
    return false;
  }

  if (isAccountBlocked(context.accountStatus)) {
    return false;
  }

  return !isVendorActive(context.vendorStatus);
}

export function canEditOnboarding(
  context: PermissionContext,
): boolean {
  return (
    canViewOnboarding(context) &&
    (isVendorDraft(context.vendorStatus) ||
      isVendorRejected(context.vendorStatus))
  );
}

/**
 * Client-side eligibility only.
 * The backend must verify documents, joining-fee payment, ownership,
 * and allowed status transitions before accepting submission.
 */
/**
 * Client-side eligibility only.
 * Backend must still verify documents + joiningFeeStatus (PAID or WAIVED by ERP).
 */
export function canSubmitOnboarding(
  context: PermissionContext,
  requiredDocumentsComplete: boolean,
  joiningFeeStatus: string | null | undefined,
): PermissionResult {
  if (!canEditOnboarding(context)) {
    return {
      allowed: false,
      reason: "This application cannot currently be submitted.",
    };
  }

  if (!context.selectedModule) {
    return {
      allowed: false,
      reason: "Select a business module before submitting.",
    };
  }

  if (!requiredDocumentsComplete) {
    return {
      allowed: false,
      reason: "Upload all required documents before submitting.",
    };
  }

  const feeStatus = String(joiningFeeStatus ?? "").toUpperCase();

  // Only PAID or WAIVED (WAIVED comes only from ERP) is allowed
  if (feeStatus !== "PAID" && feeStatus !== "WAIVED") {
    return {
      allowed: false,
      reason: "Complete the registration fee payment before submitting.",
    };
  }

  return { allowed: true };
}



// export function canSubmitOnboarding(
//   context: PermissionContext,
//   requiredDocumentsComplete: boolean,
//   joiningFeePaid: boolean,
// ): PermissionResult {
//   if (!canEditOnboarding(context)) {
//     return {
//       allowed: false,
//       reason: "This application cannot currently be submitted.",
//     };
//   }

//   if (!context.selectedModule) {
//     return {
//       allowed: false,
//       reason: "Select a business module before submitting.",
//     };
//   }

//   if (!requiredDocumentsComplete) {
//     return {
//       allowed: false,
//       reason: "Upload all required documents before submitting.",
//     };
//   }

//   if (!joiningFeePaid) {
//     return {
//       allowed: false,
//       reason: "Complete the joining-fee payment before submitting.",
//     };
//   }

//   return { allowed: true };
// }

/* -------------------------------------------------------------------------- */
/* Document permissions                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Checks whether a user may view document metadata.
 * Actual file access must also be protected by Storage Rules or a
 * backend-generated, short-lived authorized download URL.
 */
export function canViewDocument(
  context: DocumentPermissionContext,
): boolean {
  if (!isApplicationOwner(context.uid, context.ownerUid)) {
    return false;
  }

  return !isAccountBlocked(context.accountStatus);
}

export function canUploadDocument(
  context: DocumentPermissionContext,
): boolean {
  if (!isApplicationOwner(context.uid, context.ownerUid)) {
    return false;
  }

  if (isAccountBlocked(context.accountStatus)) {
    return false;
  }

  return (
    context.vendorStatus === "DRAFT" ||
    context.vendorStatus === "REJECTED"
  );
}

/**
 * Documents submitted for manual review must not be deleted or altered
 * by the vendor while pending or after approval.
 */
export function canDeleteDocument(
  context: DocumentPermissionContext,
): boolean {
  if (!isApplicationOwner(context.uid, context.ownerUid)) {
    return false;
  }

  if (isAccountBlocked(context.accountStatus)) {
    return false;
  }

  return (
    context.role === "VENDOR_OWNER" &&
    context.documentStatus === "REJECTED" &&
    (context.vendorStatus === "DRAFT" ||
      context.vendorStatus === "REJECTED")
  );
}

/**
 * Determines whether a document is waiting for manual ERP review.
 */
export function isDocumentPendingReview(
  documentStatus: VendorDocumentStatus | null | undefined,
): boolean {
  return documentStatus === "PENDING";
}

/**
 * Vendor clients cannot approve or reject their own documents.
 */
export function canReviewDocument(
  _document: Pick<VendorDocument, "reviewStatus">,
): false {
  return false;
}

/* -------------------------------------------------------------------------- */
/* Finance permissions                                                        */
/* -------------------------------------------------------------------------- */

export function canViewFinancialInformation(
  context: PermissionContext,
): boolean {
  return (
    context.isAuthenticated === true &&
    isApplicationOwner(context.uid, context.ownerUid) &&
    !isAccountBlocked(context.accountStatus) &&
    hasRolePermission(context.role, "finance:view")
  );
}

export function canRequestSettlement(
  context: PermissionContext,
): PermissionResult {
  if (!canViewFinancialInformation(context)) {
    return {
      allowed: false,
      reason: "You cannot access this vendor's financial information.",
    };
  }

  if (!isVendorActive(context.vendorStatus)) {
    return {
      allowed: false,
      reason: "Only active vendors may request settlements.",
    };
  }

  if (!hasRolePermission(context.role, "settlements:request")) {
    return {
      allowed: false,
      reason: "Your role cannot request settlements.",
    };
  }

  return { allowed: true };
}

/* -------------------------------------------------------------------------- */
/* Convenience guards                                                         */
/* -------------------------------------------------------------------------- */

export function requireAuthenticated(
  context: PermissionContext,
): PermissionResult {
  return context.isAuthenticated === true
    ? { allowed: true }
    : {
        allowed: false,
        reason: "Please sign in to continue.",
      };
}

export function requireApplicationOwner(
  context: PermissionContext,
): PermissionResult {
  return isApplicationOwner(context.uid, context.ownerUid)
    ? { allowed: true }
    : {
        allowed: false,
        reason: "You do not own this application.",
      };
}

export function requireActiveVendor(
  context: PermissionContext,
): PermissionResult {
  if (!isVendorActive(context.vendorStatus)) {
    return {
      allowed: false,
      reason: "Your vendor application is not active.",
    };
  }

  if (context.accountStatus !== "ACTIVE") {
    return {
      allowed: false,
      reason: "Your vendor account is not active.",
    };
  }

  return { allowed: true };
}

export function getPermissionMessage(
  result: PermissionResult,
  fallback = "You are not allowed to perform this action.",
): string {
  return result.allowed ? "" : result.reason ?? fallback;
}
