
// export type VendorModuleId =
//   | "FOOD"
//   | "MART"
//   | "PHARMACY"
//   | "SHOPPING"
//   | "STAY"
//   | "HOME_SERVICES";

// export type VendorStatus =
//   | "DRAFT"
//   | "SUBMITTED"
//   | "PENDING"
//   | "ACTIVE"
//   | "REJECTED"
//   | "SUSPENDED";

// export type VendorAccountStatus =
//   | "ACTIVE"
//   | "INACTIVE"
//   | "SUSPENDED";

// export type OnboardingStep =
//   | "MODULE"
//   | "PROFILE"
//   | "BUSINESS"
//   | "BANKING"
//   | "DOCUMENTS"
//   | "FEE_PAYMENT"
//   | "PAYMENT_STATUS"
//   | "REVIEW"
//   | "APPLICATION_STATUS"
//   | "COMPLETED";

// export interface VendorAddress {
//   address: string;
//   city: string;
//   stateName: string;
//   pincode: string;
//   country?: string;
//   landmark?: string;
//   latitude?: number;
//   longitude?: number;
// }

// export interface VendorProfile {
//   fullName: string;
//   email: string;
//   phone: string;
//   photoURL?: string;
// }

// export interface VendorBusinessProfile {
//   businessName: string;
//   businessType: string;
//   description?: string;
//   address: VendorAddress;
//   website?: string;
// }

// export interface VendorBankDetails {
//   accountHolderName: string;
//   bankName: string;
//   branchName?: string;
//   ifscCode: string;
//   accountNumberLast4?: string;
//   bankDetailsSubmitted: boolean;
//   bankVerificationStatus?: "PENDING" | "APPROVED" | "REJECTED";
// }

// export interface VendorApplication {
//   vendorId: string;
//   ownerUid: string;
//   selectedModule: VendorModuleId;
//   moduleId: VendorModuleId;

//   vendorStatus: VendorStatus;
//   accountStatus: VendorAccountStatus;
//   onboardingStep: OnboardingStep;

//   fullName?: string;
//   email?: string;
//   phone?: string;

//   businessName?: string;
//   businessType?: string;
//   description?: string;

//   address?: string;
//   city?: string;
//   stateName?: string;
//   pincode?: string;

//   bankDetailsSubmitted?: boolean;
//   accountNumberLast4?: string;
//   bankName?: string;
//   branchName?: string;
//   ifscCode?: string;

//   joiningFeeStatus?: "NOT_STARTED" | "PENDING" | "PAID" | "FAILED";
//   joiningFeeOrderId?: string;

//   rejectionReason?: string;
//   adminReviewComment?: string;

//   createdAt?: unknown;
//   updatedAt?: unknown;
//   submittedAt?: unknown;
//   reviewedAt?: unknown;
//   activatedAt?: unknown;

//   schemaVersion?: string;
// }

// export interface VendorApplicationWithId extends VendorApplication {
//   applicationId: string;
// }

// export interface VendorProfileUpdate {
//   fullName?: string;
//   phone?: string;
//   businessName?: string;
//   businessType?: string;
//   description?: string;
//   address?: string;
//   city?: string;
//   stateName?: string;
//   pincode?: string;
// }

// export interface VendorStatusHistoryEntry {
//   previousStatus?: VendorStatus;
//   newStatus: VendorStatus;
//   changedBy: string;
//   reason?: string;
//   changedAt: unknown;
// }

// export interface VendorPublicProfile {
//   vendorId: string;
//   businessName: string;
//   selectedModule: VendorModuleId;
//   description?: string;
//   city?: string;
//   stateName?: string;
//   logoURL?: string;
//   isAvailable?: boolean;
// }


























// import type { VendorModuleId } from "@/lib/constants/modules";

// export type { VendorModuleId };

// export type VendorStatus =
//   | "DRAFT"
//   | "SUBMITTED"
//   | "PENDING"
//   | "ACTIVE"
//   | "REJECTED"
//   | "SUSPENDED";

// export type VendorAccountStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

// export type OnboardingStep =
//   | "MODULE"
//   | "PROFILE"
//   | "BUSINESS"
//   | "BANKING"
//   | "DOCUMENTS"
//   | "FEE_PAYMENT"
//   | "PAYMENT_STATUS"
//   | "REVIEW"
//   | "SUBMITTED"
//   | "APPLICATION_STATUS"
//   | "COMPLETED";

// export interface VendorAddress {
//   address: string;
//   city: string;
//   stateName: string;
//   pincode: string;
//   country?: string;
//   landmark?: string;
//   latitude?: number;
//   longitude?: number;
// }

// export interface VendorProfile {
//   fullName: string;
//   email: string;
//   phone: string;
//   photoURL?: string;
// }

// export interface VendorBusinessProfile {
//   businessName: string;
//   businessType: string;
//   description?: string;
//   address: VendorAddress;
//   website?: string;
// }

// export interface VendorBankDetails {
//   accountHolderName: string;
//   bankName: string;
//   branchName?: string;
//   ifscCode: string;
//   accountNumberLast4?: string;
//   bankDetailsSubmitted: boolean;
//   bankVerificationStatus?: "PENDING" | "APPROVED" | "REJECTED";
// }

// export interface VendorApplication {
//   vendorId: string;
//   ownerUid: string;
//   selectedModule: VendorModuleId;
//   moduleId: VendorModuleId;

//   vendorStatus: VendorStatus;
//   accountStatus: VendorAccountStatus;
//   onboardingStep: OnboardingStep;

//   fullName?: string;
//   email?: string;
//   phone?: string;

//   businessName?: string;
//   businessType?: string;
//   description?: string;

//   address?: string;
//   city?: string;
//   stateName?: string;
//   pincode?: string;
//   latitude?: number;
//   longitude?: number;
//   servicePincodes?: string[];

//   bankAccountHolder?: string;
//   bankName?: string;
//   bankBranch?: string;
//   bankIfsc?: string;
//   bankAccountLast4?: string;
//   bankDetailsSubmitted?: boolean;

//   documentsSubmitted?: boolean;
//   documentTypesSubmitted?: string[];

//   joiningFeeStatus?: "NOT_STARTED" | "PENDING" | "PAID" | "WAIVED" | "FAILED";
//   joiningFeeOrderId?: string;

//   rejectionReason?: string;
//   adminReviewComment?: string;

//   createdAt?: unknown;
//   updatedAt?: unknown;
//   submittedAt?: unknown;
//   reviewedAt?: unknown;
//   activatedAt?: unknown;

//   schemaVersion?: string;
// }

// export interface VendorApplicationWithId extends VendorApplication {
//   applicationId: string;
// }

// export interface VendorProfileUpdate {
//   fullName?: string;
//   phone?: string;
//   businessName?: string;
//   businessType?: string;
//   description?: string;
//   address?: string;
//   city?: string;
//   stateName?: string;
//   pincode?: string;
// }

// export interface VendorStatusHistoryEntry {
//   previousStatus?: VendorStatus;
//   newStatus: VendorStatus;
//   changedBy: string;
//   reason?: string;
//   changedAt: unknown;
// }

// export interface VendorPublicProfile {
//   vendorId: string;
//   businessName: string;
//   selectedModule: VendorModuleId;
//   description?: string;
//   city?: string;
//   stateName?: string;
//   logoURL?: string;
//   isAvailable?: boolean;
// }








import type { VendorModuleId } from "@/lib/constants/modules";

export type { VendorModuleId };

export type VendorStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "PENDING"
  | "ACTIVE"
  | "REJECTED"
  | "SUSPENDED";

export type VendorAccountStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

export type OnboardingStep =
  | "MODULE"
  | "PROFILE"
  | "BUSINESS"
  | "BANKING"
  | "DOCUMENTS"
  | "FEE_PAYMENT"
  | "PAYMENT_STATUS"
  | "REVIEW"
  | "SUBMITTED"
  | "APPLICATION_STATUS"
  | "COMPLETED";

export type ChangeRequestStatus = "PENDING" | "APPROVED" | "REJECTED" | "";

export interface VendorAddress {
  address: string;
  city: string;
  stateName: string;
  pincode: string;
  country?: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
}

export interface VendorProfile {
  fullName: string;
  email: string;
  phone: string;
  photoURL?: string;
}

export interface VendorBusinessProfile {
  businessName: string;
  businessType: string;
  description?: string;
  address: VendorAddress;
  website?: string;
}

export interface VendorBankDetails {
  accountHolderName: string;
  bankName: string;
  branchName?: string;
  ifscCode: string;
  accountNumberLast4?: string;
  bankDetailsSubmitted: boolean;
  bankVerificationStatus?: "PENDING" | "APPROVED" | "REJECTED";
}

export interface VendorApplication {
  vendorId: string;
  ownerUid: string;
  selectedModule: VendorModuleId;
  moduleId: VendorModuleId;

  vendorStatus: VendorStatus;
  accountStatus: VendorAccountStatus;
  onboardingStep: OnboardingStep;

  fullName?: string;
  email?: string;
  phone?: string;

  businessName?: string;
  businessType?: string;
  description?: string;

  address?: string;
  city?: string;
  stateName?: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
  servicePincodes?: string[];

  bankAccountHolder?: string;
  bankName?: string;
  bankBranch?: string;
  bankIfsc?: string;
  bankAccountLast4?: string;
  bankDetailsSubmitted?: boolean;

  /** Bank change request (ERP review) */
  bankChangeRequestStatus?: ChangeRequestStatus;
  bankChangeRequestId?: string;
  bankChangeRequestedAt?: unknown;

  /** Profile identity change request (ERP review) */
  profileChangeRequestStatus?: ChangeRequestStatus;
  profileChangeRequestId?: string;
  profileChangeRequestedAt?: unknown;

  documentsSubmitted?: boolean;
  documentTypesSubmitted?: string[];

  joiningFeeStatus?: "NOT_STARTED" | "PENDING" | "PAID" | "WAIVED" | "FAILED";
  joiningFeeOrderId?: string;

  rejectionReason?: string;
  adminReviewComment?: string;

  createdAt?: unknown;
  updatedAt?: unknown;
  submittedAt?: unknown;
  reviewedAt?: unknown;
  activatedAt?: unknown;

  schemaVersion?: string;
}

export interface VendorApplicationWithId extends VendorApplication {
  applicationId: string;
}

export interface VendorProfileUpdate {
  fullName?: string;
  phone?: string;
  businessName?: string;
  businessType?: string;
  description?: string;
  address?: string;
  city?: string;
  stateName?: string;
  pincode?: string;
}

export interface VendorStatusHistoryEntry {
  previousStatus?: VendorStatus;
  newStatus: VendorStatus;
  changedBy: string;
  reason?: string;
  changedAt: unknown;
}

export interface VendorPublicProfile {
  vendorId: string;
  businessName: string;
  selectedModule: VendorModuleId;
  description?: string;
  city?: string;
  stateName?: string;
  logoURL?: string;
  isAvailable?: boolean;
}