// // import {
// //   addDoc,
// //   collection,
// //   doc,
// //   getDoc,
// //   getDocs,
// //   query,
// //   serverTimestamp,
// //   where,
// // } from "firebase/firestore";

// // import {
// //   getDownloadURL,
// //   ref,
// //   uploadBytes,
// // } from "firebase/storage";

// // import { auth, db, storage } from "@/lib/firebase/config";
// // import type { VendorModule } from "./VendorService";

// // export type VendorDocumentType =
// //   | "FSSAI_LICENSE"
// //   | "GSTIN_CERTIFICATE"
// //   | "TRADE_LICENSE"
// //   | "PAN_CARD"
// //   | "BANK_PROOF"
// //   | "DRUG_LICENSE"
// //   | "PROPERTY_PROOF"
// //   | "LOCAL_PERMIT"
// //   | "SKILL_CERTIFICATE"
// //   | "IDENTITY_PROOF"
// //   | "OTHER";

// // export type DocumentReviewStatus =
// //   | "PENDING"
// //   | "UNDER_REVIEW"
// //   | "APPROVED"
// //   | "REJECTED"
// //   | "RESUBMISSION_REQUIRED";

// // export interface VendorDocument {
// //   id: string;
// //   applicationId: string;
// //   ownerUid: string;
// //   documentType: VendorDocumentType;
// //   documentName: string;
// //   fileName: string;
// //   storagePath: string;
// //   contentType: string;
// //   sizeBytes: number;
// //   documentStatus: DocumentReviewStatus;
// //   uploadedAt?: unknown;
// //   reviewedAt?: unknown;
// //   reviewComment?: string;
// // }

// // const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

// // const ALLOWED_MIME_TYPES = new Set([
// //   "application/pdf",
// //   "image/jpeg",
// //   "image/png",
// //   "image/webp",
// // ]);

// // const MODULE_REQUIRED_DOCUMENTS: Record<
// //   VendorModule,
// //   VendorDocumentType[]
// // > = {
// //   FOOD: ["FSSAI_LICENSE", "PAN_CARD", "BANK_PROOF"],
// //   MART: ["GSTIN_CERTIFICATE", "PAN_CARD", "BANK_PROOF"],
// //   PHARMACY: ["DRUG_LICENSE", "PAN_CARD", "BANK_PROOF"],
// //   SHOPPING: ["GSTIN_CERTIFICATE", "PAN_CARD", "BANK_PROOF"],
// //   STAY: ["PROPERTY_PROOF", "PAN_CARD", "BANK_PROOF"],
// //   HOME_SERVICES: ["IDENTITY_PROOF", "PAN_CARD", "BANK_PROOF"],
// // };

// // function requireUser() {
// //   const user = auth.currentUser;

// //   if (!user) {
// //     throw new Error("Please sign in to manage vendor documents.");
// //   }

// //   return user;
// // }

// // async function assertApplicationOwnership(
// //   applicationId: string,
// //   uid: string,
// // ): Promise<Record<string, unknown>> {
// //   const snapshot = await getDoc(doc(db, "vendors", applicationId));

// //   if (!snapshot.exists()) {
// //     throw new Error("Vendor application not found.");
// //   }

// //   const data = snapshot.data();

// //   if (data.ownerUid !== uid) {
// //     throw new Error("You cannot access this vendor application.");
// //   }

// //   return data;
// // }

// // function safeFileName(fileName: string): string {
// //   return fileName
// //     .normalize("NFKD")
// //     .replace(/[^a-zA-Z0-9._-]/g, "_")
// //     .slice(-120);
// // }

// // async function authenticatedPost<T>(
// //   url: string,
// //   body: Record<string, unknown>,
// // ): Promise<T> {
// //   const user = requireUser();
// //   const token = await user.getIdToken();

// //   const response = await fetch(url, {
// //     method: "POST",
// //     headers: {
// //       "Content-Type": "application/json",
// //       Authorization: `Bearer ${token}`,
// //     },
// //     body: JSON.stringify(body),
// //   });

// //   const result = await response.json().catch(() => ({}));

// //   if (!response.ok) {
// //     throw new Error(
// //       result.message || result.error || "The verification request failed.",
// //     );
// //   }

// //   return result as T;
// // }

// // export const VerificationService = {
// //   getRequiredDocuments(moduleId: VendorModule): VendorDocumentType[] {
// //     return [...MODULE_REQUIRED_DOCUMENTS[moduleId]];
// //   },

// //   async uploadDocument(input: {
// //     applicationId: string;
// //     moduleId: VendorModule;
// //     documentType: VendorDocumentType;
// //     file: File;
// //   }): Promise<string> {
// //     const user = requireUser();

// //     const application = await assertApplicationOwnership(
// //       input.applicationId,
// //       user.uid,
// //     );

// //     if (application.selectedModule !== input.moduleId) {
// //       throw new Error("The selected module does not match this application.");
// //     }

// //     if (!input.file || input.file.size <= 0) {
// //       throw new Error("Please select a valid document.");
// //     }

// //     if (input.file.size > MAX_FILE_SIZE_BYTES) {
// //       throw new Error("The document must be 10 MB or smaller.");
// //     }

// //     if (!ALLOWED_MIME_TYPES.has(input.file.type)) {
// //       throw new Error("Only PDF, JPEG, PNG, and WebP files are accepted.");
// //     }

// //     if (application.vendorStatus !== "DRAFT" &&
// //         application.vendorStatus !== "REJECTED") {
// //       throw new Error(
// //         "Documents cannot be changed in the current application status.",
// //       );
// //     }

// //     const fileName = safeFileName(input.file.name);

// //     const storagePath =
// //       `vendor-documents/${user.uid}/${input.applicationId}/` +
// //       `${input.documentType}/${crypto.randomUUID()}_${fileName}`;

// //     const storageRef = ref(storage, storagePath);

// //     await uploadBytes(storageRef, input.file, {
// //       contentType: input.file.type,
// //       customMetadata: {
// //         applicationId: input.applicationId,
// //         ownerUid: user.uid,
// //         documentType: input.documentType,
// //       },
// //     });

// //     try {
// //       const metadataRef = await addDoc(
// //         collection(db, "vendor_documents"),
// //         {
// //           applicationId: input.applicationId,
// //           ownerUid: user.uid,
// //           moduleId: input.moduleId,
// //           documentType: input.documentType,
// //           documentName: input.documentType.replace(/_/g, " "),
// //           fileName,
// //           storagePath,
// //           contentType: input.file.type,
// //           sizeBytes: input.file.size,
// //           documentStatus: "PENDING",
// //           uploadedBy: user.uid,
// //           uploadedAt: serverTimestamp(),
// //           createdAt: serverTimestamp(),
// //           updatedAt: serverTimestamp(),
// //         },
// //       );

// //       return metadataRef.id;
// //     } catch (error) {
// //       // Avoid leaving an orphaned file if metadata creation fails.
// //       // Production systems should also run a scheduled orphan-file cleanup.
// //       const { deleteObject } = await import("firebase/storage");
// //       await deleteObject(storageRef).catch(() => undefined);
// //       throw error;
// //     }
// //   },

// //   async listDocuments(
// //     applicationId: string,
// //   ): Promise<VendorDocument[]> {
// //     const user = requireUser();

// //     await assertApplicationOwnership(applicationId, user.uid);

// //     const snapshot = await getDocs(
// //       query(
// //         collection(db, "vendor_documents"),
// //         where("applicationId", "==", applicationId),
// //         where("ownerUid", "==", user.uid),
// //       ),
// //     );

// //     return snapshot.docs.map((item) => ({
// //       ...(item.data() as Omit<VendorDocument, "id">),
// //       id: item.id,
// //     }));
// //   },

// //   async getDocumentDownloadUrl(
// //     applicationId: string,
// //     documentId: string,
// //   ): Promise<string> {
// //     const user = requireUser();

// //     await assertApplicationOwnership(applicationId, user.uid);

// //     const snapshot = await getDoc(
// //       doc(db, "vendor_documents", documentId),
// //     );

// //     if (!snapshot.exists()) {
// //       throw new Error("Document not found.");
// //     }

// //     const data = snapshot.data();

// //     if (
// //       data.applicationId !== applicationId ||
// //       data.ownerUid !== user.uid ||
// //       typeof data.storagePath !== "string"
// //     ) {
// //       throw new Error("You cannot access this document.");
// //     }

// //     // Firestore and Storage rules must enforce the same ownership checks.
// //     // Prefer a short-lived server-issued download URL for highly sensitive files.
// //     return getDownloadURL(ref(storage, data.storagePath));
// //   },

// //   async submitApplication(input: {
// //     applicationId: string;
// //     paymentOrderId: string;
// //   }): Promise<{ success: boolean; status?: string; message?: string }> {
// //     if (!input.applicationId.trim() || !input.paymentOrderId.trim()) {
// //       throw new Error("Application ID and payment order ID are required.");
// //     }

// //     return authenticatedPost("/api/vendors/submit-onboarding", {
// //       applicationId: input.applicationId,
// //       paymentOrderId: input.paymentOrderId,
// //     });
// //   },

// //   async getSubmissionStatus(applicationId: string): Promise<{
// //     applicationId: string;
// //     vendorStatus: string;
// //     accountStatus?: string;
// //     onboardingStep?: string;
// //     rejectionReason?: string;
// //   }> {
// //     const user = requireUser();

// //     await assertApplicationOwnership(applicationId, user.uid);

// //     const token = await user.getIdToken();

// //     const response = await fetch(
// //       `/api/vendors/application-status?applicationId=${encodeURIComponent(applicationId)}`,
// //       {
// //         headers: {
// //           Authorization: `Bearer ${token}`,
// //         },
// //       },
// //     );

// //     const result = await response.json().catch(() => ({}));

// //     if (!response.ok) {
// //       throw new Error(
// //         result.message || result.error || "Unable to load application status.",
// //       );
// //     }

// //     return result;
// //   },
// // };






































// import {
//   doc,
//   getDoc,
//   getDocs,
//   query,
//   serverTimestamp,
//   setDoc,
//   where,
//   collection,
// } from "firebase/firestore";
// import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";

// import { auth, db, storage } from "@/lib/firebase/config";
// import type { VendorModule } from "./VendorService";

// export type VendorDocumentType =
//   | "GOVT_ID"
//   | "PAN"
//   | "BANK_PROOF"
//   | "FSSAI"
//   | "GST"
//   | "DRUG_LICENSE"
//   | "PROPERTY_PROOF"
//   | "SKILL_CERTIFICATE";

// export type DocumentReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

// export interface VendorDocument {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   moduleId: VendorModule;
//   documentType: VendorDocumentType;
//   fileName: string;
//   storagePath: string;
//   contentType: string;
//   fileSize: number;
//   reviewStatus: DocumentReviewStatus;
//   uploadedAt?: unknown;
//   reviewedAt?: unknown;
//   reviewComment?: string;
// }

// const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

// const ALLOWED_MIME_TYPES = new Set([
//   "application/pdf",
//   "image/jpeg",
//   "image/png",
// ]);

// const COMMON: VendorDocumentType[] = ["GOVT_ID", "PAN", "BANK_PROOF"];

// const MODULE_REQUIRED_DOCUMENTS: Record<VendorModule, VendorDocumentType[]> = {
//   FOOD: ["FSSAI", ...COMMON],
//   MART: ["GST", "FSSAI", ...COMMON],
//   PHARMACY: ["DRUG_LICENSE", ...COMMON],
//   SHOPPING: ["GST", ...COMMON],
//   STAY: ["PROPERTY_PROOF", ...COMMON],
//   HOME_SERVICES: [...COMMON],
// };

// function requireUser() {
//   const user = auth.currentUser;

//   if (!user) {
//     throw new Error("Sign in to manage documents.");
//   }

//   return user;
// }

// async function assertApplicationOwnership(applicationId: string, uid: string) {
//   const snapshot = await getDoc(doc(db, "vendors", applicationId));

//   if (!snapshot.exists()) {
//     throw new Error("Vendor application not found.");
//   }

//   const data = snapshot.data();

//   if (data.ownerUid !== uid) {
//     throw new Error("You cannot access this vendor application.");
//   }

//   return data;
// }

// function safeFileName(fileName: string): string {
//   return fileName
//     .normalize("NFKD")
//     .replace(/[^a-zA-Z0-9._-]/g, "_")
//     .slice(-120);
// }

// async function authenticatedPost<T>(
//   url: string,
//   body: Record<string, unknown>,
// ): Promise<T> {
//   const user = requireUser();
//   const token = await user.getIdToken();
//   const response = await fetch(url, {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`,
//     },
//     body: JSON.stringify(body),
//   });
//   const result = await response.json().catch(() => ({}));

//   if (!response.ok) {
//     throw new Error(
//       result.message || result.error || "The verification request failed.",
//     );
//   }

//   return result as T;
// }

// export const VerificationService = {
//   getRequiredDocuments(moduleId: VendorModule): VendorDocumentType[] {
//     return [...MODULE_REQUIRED_DOCUMENTS[moduleId]];
//   },

//   async uploadDocument(input: {
//     applicationId: string;
//     moduleId: VendorModule;
//     documentType: VendorDocumentType;
//     file: File;
//   }): Promise<string> {
//     const user = requireUser();
//     const application = await assertApplicationOwnership(
//       input.applicationId,
//       user.uid,
//     );

//     if (application.selectedModule !== input.moduleId) {
//       throw new Error("The selected module does not match this application.");
//     }

//     if (
//       application.vendorStatus !== "DRAFT" &&
//       application.vendorStatus !== "REJECTED"
//     ) {
//       throw new Error("Documents cannot be changed in the current status.");
//     }

//     if (!input.file || input.file.size <= 0) {
//       throw new Error("Select a document.");
//     }

//     if (input.file.size > MAX_FILE_SIZE_BYTES) {
//       throw new Error("The document must be 10 MB or smaller.");
//     }

//     if (!ALLOWED_MIME_TYPES.has(input.file.type)) {
//       throw new Error("Upload a PDF, JPG, or PNG.");
//     }

//     const fileName = safeFileName(input.file.name);
//     const storagePath =
//       `vendor-documents/${user.uid}/${input.applicationId}/` +
//       `${input.documentType}/${Date.now()}_${fileName}`;
//     const storageRef = ref(storage, storagePath);

//     await uploadBytes(storageRef, input.file, {
//       contentType: input.file.type,
//       customMetadata: {
//         applicationId: input.applicationId,
//         ownerUid: user.uid,
//         documentType: input.documentType,
//       },
//     });

//     const documentId = `${input.applicationId}_${input.documentType}`;

//     try {
//       await setDoc(
//         doc(db, "vendor_documents", documentId),
//         {
//           documentId,
//           vendorId: input.applicationId,
//           applicationId: input.applicationId,
//           ownerUid: user.uid,
//           moduleId: input.moduleId,
//           documentType: input.documentType,
//           fileName,
//           storagePath,
//           contentType: input.file.type,
//           fileSize: input.file.size,
//           reviewStatus: "PENDING",
//           uploadedAt: serverTimestamp(),
//           createdAt: serverTimestamp(),
//           updatedAt: serverTimestamp(),
//         },
//         { merge: true },
//       );

//       return documentId;
//     } catch (error) {
//       await deleteObject(storageRef).catch(() => undefined);
//       throw error;
//     }
//   },

//   async listDocuments(applicationId: string): Promise<VendorDocument[]> {
//     const user = requireUser();
//     await assertApplicationOwnership(applicationId, user.uid);

//     const snapshot = await getDocs(
//       query(
//         collection(db, "vendor_documents"),
//         where("applicationId", "==", applicationId),
//         where("ownerUid", "==", user.uid),
//       ),
//     );

//     return snapshot.docs.map((item) => ({
//       ...(item.data() as Omit<VendorDocument, "id">),
//       id: item.id,
//     }));
//   },

//   async getDocumentDownloadUrl(
//     applicationId: string,
//     documentId: string,
//   ): Promise<string> {
//     const user = requireUser();
//     await assertApplicationOwnership(applicationId, user.uid);

//     const snapshot = await getDoc(doc(db, "vendor_documents", documentId));

//     if (!snapshot.exists()) {
//       throw new Error("Document not found.");
//     }

//     const data = snapshot.data();

//     if (
//       data.applicationId !== applicationId ||
//       data.ownerUid !== user.uid ||
//       typeof data.storagePath !== "string"
//     ) {
//       throw new Error("You cannot access this document.");
//     }

//     return getDownloadURL(ref(storage, data.storagePath));
//   },

//   async submitApplication(input: {
//     applicationId: string;
//     paymentOrderId: string;
//   }): Promise<{ success: boolean; status?: string; message?: string }> {
//     if (!input.applicationId.trim() || !input.paymentOrderId.trim()) {
//       throw new Error("Application ID and payment order ID are required.");
//     }

//     return authenticatedPost("/api/vendors/submit-onboarding", {
//       applicationId: input.applicationId,
//       paymentOrderId: input.paymentOrderId,
//     });
//   },

//   async getSubmissionStatus(applicationId: string): Promise<{
//     applicationId: string;
//     vendorStatus: string;
//     accountStatus?: string;
//     onboardingStep?: string;
//     rejectionReason?: string;
//   }> {
//     const user = requireUser();
//     await assertApplicationOwnership(applicationId, user.uid);
//     const token = await user.getIdToken();
//     const response = await fetch(
//       `/api/vendors/application-status?applicationId=${encodeURIComponent(applicationId)}`,
//       {
//         headers: { Authorization: `Bearer ${token}` },
//       },
//     );
//     const result = await response.json().catch(() => ({}));

//     if (!response.ok) {
//       throw new Error(
//         result.message || result.error || "Unable to load application status.",
//       );
//     }

//     return result;
//   },
// };























import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from "firebase/storage";

import { db, storage } from "@/lib/firebase/config";
import { waitForUser } from "@/lib/onboarding/flow";
import {
  ALLOWED_DOCUMENT_TYPES,
  MAX_DOCUMENT_SIZE_BYTES,
  getDocumentRequirements,
  type DocumentRequirement,
} from "@/lib/constants/documents";
import type { VendorModule } from "./VendorService";
import type {
  DocumentReviewStatus,
  VendorDocument,
  VendorDocumentType,
} from "@/types/documents";

export type { DocumentReviewStatus, VendorDocument, VendorDocumentType };

async function requireUser() {
  const user = await waitForUser();

  if (!user) {
    throw new Error("Sign in to manage documents.");
  }

  return user;
}

async function assertApplicationOwnership(applicationId: string, uid: string) {
  const snapshot = await getDoc(doc(db, "vendors", applicationId));

  if (!snapshot.exists()) {
    throw new Error("Vendor application not found.");
  }

  const data = snapshot.data();

  if (data.ownerUid !== uid) {
    throw new Error("You cannot access this vendor application.");
  }

  return data;
}

function safeFileName(fileName: string): string {
  return fileName
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(-120);
}

async function authenticatedPost<T>(
  url: string,
  body: Record<string, unknown>,
): Promise<T> {
  const user = await requireUser();
  const token = await user.getIdToken();
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.message || result.error || "The verification request failed.",
    );
  }

  return result as T;
}

export const VerificationService = {
  /** Every document this module accepts, with its required flag. */
  getDocumentRequirements(moduleId: VendorModule): DocumentRequirement[] {
    return getDocumentRequirements(moduleId) ?? [];
  },

  /** Only the documents that must be uploaded. */
  getRequiredDocuments(moduleId: VendorModule): VendorDocumentType[] {
    return this.getDocumentRequirements(moduleId)
      .filter((item) => item.required)
      .map((item) => item.id as VendorDocumentType);
  },

  async uploadDocument(input: {
    applicationId: string;
    moduleId: VendorModule;
    documentType: VendorDocumentType;
    file: File;
  }): Promise<string> {
    const user = await requireUser();
    const application = await assertApplicationOwnership(
      input.applicationId,
      user.uid,
    );

    if (application.selectedModule !== input.moduleId) {
      throw new Error("The selected module does not match this application.");
    }

    if (
      application.vendorStatus !== "DRAFT" &&
      application.vendorStatus !== "REJECTED"
    ) {
      throw new Error("Documents cannot be changed in the current status.");
    }

    const accepted = this.getDocumentRequirements(input.moduleId).some(
      (item) => item.id === input.documentType,
    );

    if (!accepted) {
      throw new Error("This document is not accepted for the selected module.");
    }

    if (!input.file || input.file.size <= 0) {
      throw new Error("Select a document.");
    }

    if (input.file.size > MAX_DOCUMENT_SIZE_BYTES) {
      throw new Error("The document must be 10 MB or smaller.");
    }

    if (!ALLOWED_DOCUMENT_TYPES.includes(input.file.type)) {
      throw new Error("Upload a PDF, JPG, or PNG.");
    }

    const fileName = safeFileName(input.file.name);
    const storagePath =
      `vendor-documents/${user.uid}/${input.applicationId}/` +
      `${input.documentType}/${Date.now()}_${fileName}`;
    const storageRef = ref(storage, storagePath);

    await uploadBytes(storageRef, input.file, {
      contentType: input.file.type,
      customMetadata: {
        applicationId: input.applicationId,
        ownerUid: user.uid,
        documentType: input.documentType,
      },
    });

    const documentId = `${input.applicationId}_${input.documentType}`;

    try {
      await setDoc(
        doc(db, "vendor_documents", documentId),
        {
          documentId,
          vendorId: input.applicationId,
          applicationId: input.applicationId,
          ownerUid: user.uid,
          moduleId: input.moduleId,
          documentType: input.documentType,
          fileName,
          storagePath,
          contentType: input.file.type,
          fileSize: input.file.size,
          reviewStatus: "PENDING",
          uploadedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      return documentId;
    } catch (error) {
      await deleteObject(storageRef).catch(() => undefined);
      throw error;
    }
  },

  async listDocuments(applicationId: string): Promise<VendorDocument[]> {
    const user = await requireUser();
    await assertApplicationOwnership(applicationId, user.uid);

    const snapshot = await getDocs(
      query(
        collection(db, "vendor_documents"),
        where("applicationId", "==", applicationId),
        where("ownerUid", "==", user.uid),
      ),
    );

    return snapshot.docs.map((item) => ({
      ...(item.data() as Omit<VendorDocument, "id">),
      id: item.id,
    }));
  },

  async getDocumentDownloadUrl(
    applicationId: string,
    documentId: string,
  ): Promise<string> {
    const user = await requireUser();
    await assertApplicationOwnership(applicationId, user.uid);

    const snapshot = await getDoc(doc(db, "vendor_documents", documentId));

    if (!snapshot.exists()) {
      throw new Error("Document not found.");
    }

    const data = snapshot.data();

    if (
      data.applicationId !== applicationId ||
      data.ownerUid !== user.uid ||
      typeof data.storagePath !== "string"
    ) {
      throw new Error("You cannot access this document.");
    }

    return getDownloadURL(ref(storage, data.storagePath));
  },

  async submitApplication(input: {
    applicationId: string;
    paymentOrderId: string;
  }): Promise<{ success: boolean; status?: string; message?: string }> {
    if (!input.applicationId.trim() || !input.paymentOrderId.trim()) {
      throw new Error("Application ID and payment order ID are required.");
    }

    return authenticatedPost("/api/vendors/submit-onboarding", {
      applicationId: input.applicationId,
      paymentOrderId: input.paymentOrderId,
    });
  },

  async getSubmissionStatus(applicationId: string): Promise<{
    applicationId: string;
    vendorStatus: string;
    accountStatus?: string;
    onboardingStep?: string;
    rejectionReason?: string;
  }> {
    const user = await requireUser();
    await assertApplicationOwnership(applicationId, user.uid);
    const token = await user.getIdToken();
    const response = await fetch(
      `/api/vendors/application-status?applicationId=${encodeURIComponent(applicationId)}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.message || result.error || "Unable to load application status.",
      );
    }

    return result;
  },
};