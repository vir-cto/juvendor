
import type {
  OnboardingStep,
  VendorAccountStatus,
  VendorModuleId,
  VendorStatus,
} from "./vendor";

export type OnboardingCompletionStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "COMPLETED";

export interface OnboardingProfileInput {
  fullName: string;
  email: string;
  phone: string;
}

export interface OnboardingBusinessInput {
  businessName: string;
  businessType: string;
  description?: string;
  address: string;
  city: string;
  stateName: string;
  pincode: string;
  stateId: string;
  districtId: string;
  cityId: string;
  latitude?: number;
  longitude?: number;
}

export interface OnboardingBankingInput {
  accountHolderName: string;
  bankName: string;
  branchName?: string;
  ifscCode: string;
  accountNumber: string;
  confirmAccountNumber: string;
}

export interface OnboardingDocumentInput {
  documentType: string;
  file: File;
}

export interface OnboardingStepState {
  step: OnboardingStep;
  status: OnboardingCompletionStatus;
  completedAt?: unknown;
}

export interface OnboardingProgress {
  applicationId: string;
  ownerUid: string;
  moduleId: VendorModuleId;
  currentStep: OnboardingStep;
  completedSteps: OnboardingStep[];
  completionPercentage: number;
  updatedAt?: unknown;
}

export interface OnboardingSubmissionRequest {
  applicationId: string;
  paymentOrderId: string;
}

export interface OnboardingSubmissionResponse {
  success: boolean;
  applicationId: string;
  vendorStatus: VendorStatus;
  accountStatus: VendorAccountStatus;
  message?: string;
}

export interface OnboardingApplicationStatus {
  applicationId: string;
  vendorStatus: VendorStatus;
  accountStatus: VendorAccountStatus;
  onboardingStep: OnboardingStep;
  joiningFeeStatus?: "NOT_STARTED" | "PENDING" | "PAID" | "WAIVED" | "FAILED";
  submittedAt?: unknown;
  reviewedAt?: unknown;
  rejectionReason?: string;
  adminReviewComment?: string;
}

export interface OnboardingValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export interface OnboardingDraft {
  moduleId?: VendorModuleId;
  profile?: Partial<OnboardingProfileInput>;
  business?: Partial<OnboardingBusinessInput>;
  banking?: Partial<
    Omit<OnboardingBankingInput, "accountNumber" | "confirmAccountNumber">
  >;
  currentStep?: OnboardingStep;
  updatedAt?: string;
}
