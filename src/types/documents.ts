import {
  VENDOR_MODULE_IDS,
  type VendorModuleId,
} from "@/lib/constants/modules";
import {
  ALLOWED_DOCUMENT_TYPES,
  MAX_DOCUMENT_SIZE_BYTES,
  getDocumentRequirements,
} from "@/lib/constants/documents";

export type { DocumentRequirement } from "@/lib/constants/documents";

export type VendorDocumentType =
  | "GOVT_ID"
  | "PAN"
  | "BANK_PROOF"
  | "FSSAI"
  | "GST"
  | "DRUG_LICENSE"
  | "PROPERTY_PROOF"
  | "SKILL_CERTIFICATE";

export type DocumentReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface VendorDocument {
  id: string;
  applicationId: string;
  ownerUid: string;
  moduleId: VendorModuleId;
  documentType: VendorDocumentType;
  fileName: string;
  storagePath: string;
  contentType: string;
  fileSize: number;
  reviewStatus: DocumentReviewStatus;
  reviewComment?: string;
  uploadedAt?: unknown;
  updatedAt?: unknown;
  reviewedAt?: unknown;
  reviewedBy?: string;
}

export interface DocumentUploadRequest {
  applicationId: string;
  moduleId: VendorModuleId;
  documentType: VendorDocumentType;
  file: File;
}

export interface DocumentUploadResponse {
  documentId: string;
  reviewStatus: DocumentReviewStatus;
  message?: string;
}

export interface DocumentReviewSummary {
  totalDocuments: number;
  pendingDocuments: number;
  approvedDocuments: number;
  rejectedDocuments: number;
  allRequiredDocumentsApproved: boolean;
}

export const DOCUMENT_MAX_SIZE_BYTES = MAX_DOCUMENT_SIZE_BYTES;
export const DOCUMENT_ACCEPTED_MIME_TYPES = ALLOWED_DOCUMENT_TYPES;

function documentIds(
  moduleId: VendorModuleId,
  required: boolean,
): VendorDocumentType[] {
  return (getDocumentRequirements(moduleId) ?? [])
    .filter((item) => item.required === required)
    .map((item) => item.id as VendorDocumentType);
}

export const MODULE_REQUIRED_DOCUMENTS = Object.fromEntries(
  VENDOR_MODULE_IDS.map((id) => [id, documentIds(id, true)]),
) as Record<VendorModuleId, VendorDocumentType[]>;

export const MODULE_OPTIONAL_DOCUMENTS = Object.fromEntries(
  VENDOR_MODULE_IDS.map((id) => [id, documentIds(id, false)]),
) as Record<VendorModuleId, VendorDocumentType[]>;