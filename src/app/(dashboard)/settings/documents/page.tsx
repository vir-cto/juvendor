
// "use client";

// import Link from "next/link";
// import {
//   type ChangeEvent,
//   useEffect,
//   useMemo,
//   useState,
// } from "react";
// import {
//   addDoc,
//   collection,
//   doc,
//   onSnapshot,
//   serverTimestamp,
// } from "firebase/firestore";
// import {
//   getDownloadURL,
//   ref,
//   uploadBytes,
// } from "firebase/storage";
// import type { CSSProperties } from "react";

// import { db, storage } from "@/lib/firebase/config";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

// type VendorDocument = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   documentType: string;
//   documentName: string;
//   fileName: string;
//   storagePath: string;
//   documentStatus: string;
//   rejectionReason: string;
//   createdAt: unknown;
// };

// type DocumentRequirement = {
//   type: string;
//   title: string;
//   description: string;
//   required: boolean;
// };

// type VendorApplicationData = Record<string, unknown>;

// const commonRequirements: DocumentRequirement[] = [
//   {
//     type: "PAN",
//     title: "PAN card",
//     description: "Business or proprietor PAN document.",
//     required: true,
//   },
//   {
//     type: "BANK_PROOF",
//     title: "Bank account proof",
//     description:
//       "A bank document supporting the registered payout account.",
//     required: true,
//   },
// ];

// const moduleRequirements: Record<string, DocumentRequirement[]> = {
//   FOOD: [
//     {
//       type: "FSSAI_LICENSE",
//       title: "FSSAI licence",
//       description:
//         "Upload your applicable food licence for JuERP review.",
//       required: true,
//     },
//     {
//       type: "GST_CERTIFICATE",
//       title: "GST certificate",
//       description: "Upload if applicable to your business.",
//       required: false,
//     },
//     {
//       type: "TRADE_LICENSE",
//       title: "Trade licence",
//       description: "Upload if required for your business.",
//       required: false,
//     },
//   ],
//   MART: [
//     {
//       type: "GST_CERTIFICATE",
//       title: "GST certificate",
//       description: "GST registration document for your business.",
//       required: true,
//     },
//     {
//       type: "FSSAI_LICENSE",
//       title: "FSSAI licence",
//       description:
//         "Upload if your business handles regulated food products.",
//       required: false,
//     },
//   ],
//   PHARMACY: [
//     {
//       type: "DRUG_LICENSE",
//       title: "Drug licence",
//       description:
//         "Upload the applicable pharmacy licence for manual review.",
//       required: true,
//     },
//     {
//       type: "GST_CERTIFICATE",
//       title: "GST certificate",
//       description: "Upload if applicable to your business.",
//       required: false,
//     },
//   ],
//   SHOPPING: [
//     {
//       type: "GST_CERTIFICATE",
//       title: "GST certificate",
//       description: "GST registration document for your business.",
//       required: true,
//     },
//   ],
//   STAY: [
//     {
//       type: "PROPERTY_PROOF",
//       title: "Property ownership or authorisation proof",
//       description:
//         "Proof that you own or are authorised to manage the property.",
//       required: true,
//     },
//     {
//       type: "LOCAL_PERMITS",
//       title: "Local permits",
//       description: "Upload relevant permits if applicable.",
//       required: false,
//     },
//   ],
//   HOME_SERVICES: [
//     {
//       type: "IDENTITY_PROOF",
//       title: "Identity proof",
//       description: "Identity document for manual review.",
//       required: true,
//     },
//     {
//       type: "SKILL_CERTIFICATE",
//       title: "Skill certificate",
//       description:
//         "Upload relevant qualification or certification if available.",
//       required: false,
//     },
//   ],
// };

// function pretty(value: string): string {
//   return value
//     .replaceAll("_", " ")
//     .toLowerCase()
//     .replace(/\b\w/g, (character) => character.toUpperCase());
// }

// function millis(value: unknown): number {
//   if (
//     typeof value === "object" &&
//     value !== null &&
//     "toMillis" in value &&
//     typeof value.toMillis === "function"
//   ) {
//     return value.toMillis();
//   }

//   if (typeof value === "string" || typeof value === "number") {
//     const parsed = new Date(value).getTime();
//     return Number.isFinite(parsed) ? parsed : 0;
//   }

//   return 0;
// }

// function dateLabel(value: unknown): string {
//   const timestamp = millis(value);

//   if (!timestamp) return "—";

//   return new Date(timestamp).toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// }

// function statusStyle(status: string): CSSProperties {
//   switch (status.toUpperCase()) {
//     case "APPROVED":
//     case "VERIFIED":
//       return { color: "#237A43", background: "#E9F9EE" };

//     case "REJECTED":
//       return { color: "#B42318", background: "#FFF0F0" };

//     case "PENDING":
//     case "UNDER_REVIEW":
//       return { color: "#A9510C", background: "#FFF1E4" };

//     default:
//       return { color: "#666", background: "#F1F1F1" };
//   }
// }

// function importVendorReference(applicationId: string) {
//   return doc(db, "vendors", applicationId);
// }

// export default function SettingsDocumentsPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [moduleId, setModuleId] = useState("");
//   const [documents, setDocuments] = useState<VendorDocument[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [uploadingType, setUploadingType] = useState("");
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   /*
//    * Load the selected module from the vendor application.
//    * snapshot.data() is explicitly typed as a record because
//    * the project's Firestore reference returns unknown data.
//    */
//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setModuleId("");
//       setDocuments([]);
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");

//     const unsubscribeVendor = onSnapshot(
//       importVendorReference(applicationId),
//       (snapshot) => {
//         if (!snapshot.exists()) {
//           setError(
//             "Your vendor application could not be accessed."
//           );
//           setModuleId("");
//           setLoading(false);
//           return;
//         }

//         const applicationData =
//           snapshot.data() as VendorApplicationData;

//         if (
//           applicationData.ownerUid !== user.uid
//         ) {
//           setError(
//             "Your vendor application could not be accessed."
//           );
//           setModuleId("");
//           setLoading(false);
//           return;
//         }

//         const selectedModule =
//           applicationData.selectedModule ??
//           applicationData.moduleId ??
//           "";

//         setModuleId(
//           String(selectedModule).trim().toUpperCase()
//         );
//       },
//       () => {
//         setError(
//           "Unable to load vendor application details."
//         );
//         setLoading(false);
//       }
//     );

//     const unsubscribeDocuments = onSnapshot(
//       collection(db, "vendor_documents"),
//       (snapshot) => {
//         const rows: VendorDocument[] = snapshot.docs
//           .map((document) => {
//             const data =
//               document.data() as Record<string, unknown>;

//             return {
//               id: document.id,
//               applicationId: String(
//                 data.applicationId ?? ""
//               ),
//               ownerUid: String(data.ownerUid ?? ""),
//               documentType: String(
//                 data.documentType ?? ""
//               ),
//               documentName: String(
//                 data.documentName ?? ""
//               ),
//               fileName: String(data.fileName ?? ""),
//               storagePath: String(
//                 data.storagePath ?? ""
//               ),
//               documentStatus: String(
//                 data.documentStatus ??
//                   data.status ??
//                   "PENDING"
//               ).toUpperCase(),
//               rejectionReason: String(
//                 data.rejectionReason ?? ""
//               ),
//               createdAt: data.createdAt ?? null,
//             };
//           })
//           .filter(
//             (item) =>
//               item.applicationId === applicationId &&
//               item.ownerUid === user.uid
//           )
//           .sort(
//             (a, b) =>
//               millis(b.createdAt) - millis(a.createdAt)
//           );

//         setDocuments(rows);
//         setLoading(false);
//       },
//       () => {
//         setError(
//           "Unable to load documents. Check vendor_documents Firestore permissions."
//         );
//         setLoading(false);
//       }
//     );

//     return () => {
//       unsubscribeVendor();
//       unsubscribeDocuments();
//     };
//   }, [user?.uid, applicationId]);

//   const requirements = useMemo(() => {
//     const moduleSpecific =
//       moduleRequirements[moduleId] ?? [];

//     return [...moduleSpecific, ...commonRequirements];
//   }, [moduleId]);

//   function latestFor(
//     type: string
//   ): VendorDocument | undefined {
//     return documents.find(
//       (document) => document.documentType === type
//     );
//   }

//   async function uploadDocument(
//     event: ChangeEvent<HTMLInputElement>,
//     requirement: DocumentRequirement
//   ) {
//     const input = event.currentTarget;
//     const file = input.files?.[0];

//     input.value = "";

//     if (!file) return;

//     if (!user?.uid || !applicationId) {
//       setError(
//         "Your session or vendor application is unavailable."
//       );
//       return;
//     }

//     const allowedTypes = [
//       "application/pdf",
//       "image/jpeg",
//       "image/png",
//       "image/webp",
//     ];

//     if (!allowedTypes.includes(file.type)) {
//       setError("Upload a PDF, JPG, PNG, or WEBP file.");
//       return;
//     }

//     if (file.size > 10 * 1024 * 1024) {
//       setError(
//         "Each document must be 10 MB or smaller."
//       );
//       return;
//     }

//     setUploadingType(requirement.type);
//     setError("");
//     setSuccess("");

//     try {
//       const safeName = file.name
//         .replace(/[^a-zA-Z0-9._-]/g, "_")
//         .slice(-120);

//       const storagePath =
//         `vendor-documents/${user.uid}/${applicationId}/` +
//         `${requirement.type}/${Date.now()}_${safeName}`;

//       const storageRef = ref(storage, storagePath);

//       await uploadBytes(storageRef, file, {
//         contentType: file.type,
//         customMetadata: {
//           ownerUid: user.uid,
//           applicationId,
//           documentType: requirement.type,
//         },
//       });

//       /*
//        * Confirm that Storage produced a download URL.
//        * The URL itself is not persisted in Firestore.
//        */
//       await getDownloadURL(storageRef);

//       await addDoc(collection(db, "vendor_documents"), {
//         applicationId,
//         ownerUid: user.uid,
//         documentType: requirement.type,
//         documentName: requirement.title,
//         fileName: file.name,
//         storagePath,
//         contentType: file.type,
//         sizeBytes: file.size,
//         documentStatus: "PENDING",
//         uploadedBy: user.uid,
//         createdAt: serverTimestamp(),
//         updatedAt: serverTimestamp(),
//       });

//       setSuccess(
//         `${requirement.title} uploaded. It is awaiting JuERP review.`
//       );
//     } catch {
//       setError(
//         "The document could not be uploaded. Check Storage and Firestore permissions."
//       );
//     } finally {
//       setUploadingType("");
//     }
//   }

//   return (
//     <main style={styles.page}>
//       <header style={styles.header}>
//         <div>
//           <Link href="/settings" style={styles.backLink}>
//             ← Settings
//           </Link>

//           <div style={styles.eyebrow}>
//             DOCUMENT MANAGEMENT
//           </div>

//           <h1 style={styles.title}>Documents</h1>

//           <p style={styles.subtitle}>
//             Upload required documents and follow their
//             manual review status.
//           </p>
//         </div>
//       </header>

//       {error && (
//         <div role="alert" style={styles.error}>
//           {error}
//         </div>
//       )}

//       {success && (
//         <div role="status" style={styles.success}>
//           {success}
//         </div>
//       )}

//       <section style={styles.notice}>
//         <strong>Manual review by JuERP</strong>
//         <p>
//           Uploaded documents are submitted for admin review.
//           This portal does not call government verification
//           APIs, and uploading or replacing a file does not
//           approve it.
//         </p>
//       </section>

//       <section style={styles.summary}>
//         <div style={styles.summaryCard}>
//           <div style={styles.summaryLabel}>
//             Selected module
//           </div>
//           <strong>
//             {moduleId ? pretty(moduleId) : "Loading..."}
//           </strong>
//         </div>

//         <div style={styles.summaryCard}>
//           <div style={styles.summaryLabel}>
//             Documents on record
//           </div>
//           <strong>
//             {loading ? "—" : documents.length}
//           </strong>
//         </div>

//         <div style={styles.summaryCard}>
//           <div style={styles.summaryLabel}>
//             Awaiting review
//           </div>
//           <strong>
//             {loading
//               ? "—"
//               : documents.filter((item) =>
//                   ["PENDING", "UNDER_REVIEW"].includes(
//                     item.documentStatus
//                   )
//                 ).length}
//           </strong>
//         </div>
//       </section>

//       {loading ? (
//         <div style={styles.empty}>
//           Loading documents...
//         </div>
//       ) : (
//         <section style={styles.documentGrid}>
//           {requirements.map((requirement) => {
//             const latest = latestFor(requirement.type);
//             const isUploading =
//               uploadingType === requirement.type;

//             return (
//               <article
//                 key={requirement.type}
//                 style={styles.documentCard}
//               >
//                 <div style={styles.documentTop}>
//                   <div style={styles.documentIcon}>
//                     ▤
//                   </div>

//                   <div style={styles.documentInfo}>
//                     <h2 style={styles.documentTitle}>
//                       {requirement.title}
//                     </h2>

//                     <p style={styles.documentDescription}>
//                       {requirement.description}
//                     </p>
//                   </div>

//                   <span
//                     style={{
//                       ...styles.requiredBadge,
//                       ...(requirement.required
//                         ? styles.required
//                         : styles.optional),
//                     }}
//                   >
//                     {requirement.required
//                       ? "Required"
//                       : "Optional"}
//                   </span>
//                 </div>

//                 {latest ? (
//                   <div style={styles.existingDocument}>
//                     <div style={styles.fileName}>
//                       {latest.fileName ||
//                         latest.documentName}
//                     </div>

//                     <div style={styles.documentMeta}>
//                       Uploaded {dateLabel(latest.createdAt)}
//                     </div>

//                     <div style={{ marginTop: 9 }}>
//                       <span
//                         style={{
//                           ...styles.statusBadge,
//                           ...statusStyle(
//                             latest.documentStatus
//                           ),
//                         }}
//                       >
//                         {pretty(latest.documentStatus)}
//                       </span>
//                     </div>

//                     {latest.rejectionReason && (
//                       <div style={styles.rejection}>
//                         <strong>Review feedback:</strong>{" "}
//                         {latest.rejectionReason}
//                       </div>
//                     )}
//                   </div>
//                 ) : (
//                   <div style={styles.notUploaded}>
//                     No document uploaded yet.
//                   </div>
//                 )}

//                 <label
//                   style={{
//                     ...styles.uploadButton,
//                     opacity: isUploading ? 0.65 : 1,
//                   }}
//                 >
//                   {isUploading
//                     ? "Uploading..."
//                     : latest
//                       ? "Upload replacement"
//                       : "Upload document"}

//                   <input
//                     type="file"
//                     accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
//                     disabled={Boolean(uploadingType)}
//                     onChange={(event) =>
//                       void uploadDocument(
//                         event,
//                         requirement
//                       )
//                     }
//                     style={styles.hiddenInput}
//                   />
//                 </label>
//               </article>
//             );
//           })}
//         </section>
//       )}

//       <div style={styles.footerNote}>
//         Only upload documents you are authorised to share.
//         Keep the original files available in case JuERP
//         requests a clearer copy.
//       </div>
//     </main>
//   );
// }

// const styles: Record<string, CSSProperties> = {
//   page: {
//     padding: 28,
//     minHeight: "100%",
//     background: "#FFFDFC",
//     color: "#292929",
//   },
//   header: {
//     marginBottom: 22,
//   },
//   backLink: {
//     display: "inline-block",
//     color: "#E96C12",
//     textDecoration: "none",
//     fontSize: 12,
//     fontWeight: 800,
//     marginBottom: 12,
//   },
//   eyebrow: {
//     color: "#E96C12",
//     fontSize: 11,
//     fontWeight: 800,
//     letterSpacing: 1.3,
//   },
//   title: {
//     fontSize: 28,
//     fontWeight: 800,
//     margin: "7px 0",
//   },
//   subtitle: {
//     color: "#777",
//     fontSize: 13,
//     lineHeight: 1.7,
//     margin: 0,
//   },
//   notice: {
//     padding: 15,
//     borderRadius: 11,
//     background: "#FFF4E8",
//     border: "1px solid #F9D8B6",
//     color: "#8D4A0B",
//     fontSize: 12,
//     lineHeight: 1.7,
//     marginBottom: 18,
//   },
//   summary: {
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
//     gap: 12,
//     marginBottom: 20,
//   },
//   summaryCard: {
//     padding: 16,
//     border: "1px solid #F0E5DA",
//     borderRadius: 12,
//     background: "#fff",
//     fontSize: 13,
//   },
//   summaryLabel: {
//     color: "#888",
//     fontSize: 10,
//     marginBottom: 7,
//   },
//   documentGrid: {
//     display: "grid",
//     gridTemplateColumns:
//       "repeat(auto-fit,minmax(min(100%,360px),1fr))",
//     gap: 14,
//   },
//   documentCard: {
//     border: "1px solid #F0E5DA",
//     borderRadius: 13,
//     padding: 18,
//     background: "#fff",
//     minWidth: 0,
//   },
//   documentTop: {
//     display: "flex",
//     alignItems: "flex-start",
//     gap: 12,
//   },
//   documentIcon: {
//     width: 39,
//     height: 39,
//     borderRadius: 11,
//     background: "#FFF0E2",
//     color: "#E96C12",
//     display: "grid",
//     placeItems: "center",
//     flexShrink: 0,
//     fontSize: 19,
//   },
//   documentInfo: {
//     flex: 1,
//     minWidth: 0,
//   },
//   documentTitle: {
//     fontSize: 13,
//     fontWeight: 800,
//     margin: "2px 0 5px",
//   },
//   documentDescription: {
//     fontSize: 11,
//     lineHeight: 1.6,
//     color: "#888",
//     margin: 0,
//   },
//   requiredBadge: {
//     padding: "5px 7px",
//     borderRadius: 20,
//     fontSize: 9,
//     fontWeight: 800,
//     whiteSpace: "nowrap",
//   },
//   required: {
//     background: "#FFF0E2",
//     color: "#A9510C",
//   },
//   optional: {
//     background: "#F1F1F1",
//     color: "#777",
//   },
//   existingDocument: {
//     marginTop: 18,
//     padding: 12,
//     background: "#FFFAF5",
//     border: "1px solid #F3E8DD",
//     borderRadius: 9,
//   },
//   fileName: {
//     fontSize: 11,
//     fontWeight: 800,
//     overflowWrap: "anywhere",
//   },
//   documentMeta: {
//     fontSize: 10,
//     color: "#888",
//     marginTop: 5,
//   },
//   statusBadge: {
//     display: "inline-block",
//     borderRadius: 20,
//     padding: "5px 8px",
//     fontSize: 10,
//     fontWeight: 800,
//   },
//   rejection: {
//     color: "#B42318",
//     fontSize: 10,
//     lineHeight: 1.6,
//     marginTop: 9,
//   },
//   notUploaded: {
//     marginTop: 18,
//     color: "#999",
//     fontSize: 11,
//     padding: "13px 0",
//   },
//   uploadButton: {
//     display: "inline-block",
//     position: "relative",
//     overflow: "hidden",
//     marginTop: 15,
//     padding: "10px 13px",
//     borderRadius: 8,
//     background: "#F07818",
//     color: "#fff",
//     fontWeight: 800,
//     fontSize: 11,
//     cursor: "pointer",
//   },
//   hiddenInput: {
//     position: "absolute",
//     inset: 0,
//     width: "100%",
//     height: "100%",
//     opacity: 0,
//     cursor: "pointer",
//   },
//   empty: {
//     padding: 35,
//     textAlign: "center",
//     color: "#888",
//     fontSize: 12,
//   },
//   footerNote: {
//     color: "#888",
//     fontSize: 11,
//     lineHeight: 1.7,
//     marginTop: 20,
//   },
//   error: {
//     padding: 12,
//     background: "#FFF0F0",
//     color: "#B42318",
//     borderRadius: 9,
//     fontSize: 12,
//     marginBottom: 14,
//   },
//   success: {
//     padding: 12,
//     background: "#E9F9EE",
//     color: "#237A43",
//     borderRadius: 9,
//     fontSize: 12,
//     marginBottom: 14,
//   },
// };













"use client";

import Link from "next/link";
import {
  type ChangeEvent,
  type CSSProperties,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { ref, uploadBytes } from "firebase/storage";

import { db, storage } from "@/lib/firebase/config";
import {
  ALLOWED_DOCUMENT_TYPES,
  MAX_DOCUMENT_SIZE_BYTES,
  getDocumentRequirements,
} from "@/lib/constants/documents";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type VendorDocumentRow = {
  id: string;
  documentType: string;
  fileName: string;
  reviewStatus: string;
  reviewComment: string;
  createdAt: unknown;
};

const DESCRIPTIONS: Record<string, string> = {
  GOVT_ID: "Aadhaar, passport, voter ID, or driving licence.",
  PAN: "Business or proprietor PAN document.",
  BANK_PROOF: "Cancelled cheque or passbook for the payout account.",
  FSSAI: "Your food licence or registration.",
  GST: "GST registration certificate.",
  DRUG_LICENSE: "The applicable pharmacy licence.",
  PROPERTY_PROOF: "Sale deed, tax receipt, or lease for the property.",
  SKILL_CERTIFICATE: "Relevant qualification or certification, if any.",
};

function pretty(value: string): string {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function millis(value: unknown): number {
  if (
    typeof value === "object" &&
    value !== null &&
    "toMillis" in value &&
    typeof value.toMillis === "function"
  ) {
    return value.toMillis();
  }

  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value).getTime();
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

function dateLabel(value: unknown): string {
  const timestamp = millis(value);

  if (!timestamp) return "—";

  return new Date(timestamp).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function statusStyle(status: string): CSSProperties {
  switch (status.toUpperCase()) {
    case "APPROVED":
      return { color: "#237A43", background: "#E9F9EE" };
    case "REJECTED":
      return { color: "#B42318", background: "#FFF0F0" };
    case "PENDING":
      return { color: "#A9510C", background: "#FFF1E4" };
    default:
      return { color: "#666", background: "#F1F1F1" };
  }
}

export default function SettingsDocumentsPage() {
  const { user, applicationId, moduleId } = useVendorDashboard();
  const [documents, setDocuments] = useState<VendorDocumentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingType, setUploadingType] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const requirements = useMemo(
    () => getDocumentRequirements(moduleId) ?? [],
    [moduleId],
  );

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setDocuments([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    // Only this vendor's documents are requested.
    const unsubscribe = onSnapshot(
      query(
        collection(db, "vendor_documents"),
        where("applicationId", "==", applicationId),
        where("ownerUid", "==", user.uid),
      ),
      (snapshot) => {
        const rows: VendorDocumentRow[] = snapshot.docs
          .map((item) => {
            const data = item.data() as Record<string, unknown>;

            return {
              id: item.id,
              documentType: String(data.documentType ?? ""),
              fileName: String(data.fileName ?? ""),
              reviewStatus: String(
                data.reviewStatus ?? "PENDING",
              ).toUpperCase(),
              reviewComment: String(
                data.reviewComment ?? data.rejectionReason ?? "",
              ),
              createdAt: data.createdAt ?? null,
            };
          })
          .sort((a, b) => millis(b.createdAt) - millis(a.createdAt));

        setDocuments(rows);
        setLoading(false);
      },
      (listenerError) => {
        console.error("Unable to load documents:", listenerError);
        setError("Unable to load your documents. Please try again.");
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [user?.uid, applicationId]);

  function latestFor(type: string): VendorDocumentRow | undefined {
    return documents.find((item) => item.documentType === type);
  }

  async function uploadDocument(
    event: ChangeEvent<HTMLInputElement>,
    requirement: { id: string; label: string },
  ) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";

    if (!file) return;

    if (!user?.uid || !applicationId || !moduleId) {
      setError("Your session or vendor application is unavailable.");
      return;
    }

    if (!ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
      setError("Upload a PDF, JPG, or PNG file.");
      return;
    }

    if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
      setError("Each document must be 10 MB or smaller.");
      return;
    }

    setUploadingType(requirement.id);
    setError("");
    setSuccess("");

    try {
      const safeName = file.name
        .replace(/[^a-zA-Z0-9._-]/g, "_")
        .slice(-120);
      const storagePath =
        `vendor-documents/${user.uid}/${applicationId}/` +
        `${requirement.id}/${Date.now()}_${safeName}`;

      await uploadBytes(ref(storage, storagePath), file, {
        contentType: file.type,
        customMetadata: {
          ownerUid: user.uid,
          applicationId,
          documentType: requirement.id,
        },
      });

      // One record per document type, so a replacement updates the same
      // record and goes back to review.
      const documentId = `${applicationId}_${requirement.id}`;

      await setDoc(
        doc(db, "vendor_documents", documentId),
        {
          documentId,
          vendorId: applicationId,
          applicationId,
          ownerUid: user.uid,
          moduleId,
          documentType: requirement.id,
          fileName: file.name,
          storagePath,
          contentType: file.type,
          fileSize: file.size,
          reviewStatus: "PENDING",
          uploadedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      setSuccess(
        `${requirement.label} uploaded. It is awaiting JuERP review.`,
      );
    } catch (uploadError) {
      console.error("Document upload failed:", uploadError);
      setError("The document could not be uploaded. Please try again.");
    } finally {
      setUploadingType("");
    }
  }

  const awaitingReview = documents.filter(
    (item) => item.reviewStatus === "PENDING",
  ).length;

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <Link href="/settings" style={styles.backLink}>
            ← Settings
          </Link>
          <div style={styles.eyebrow}>DOCUMENT MANAGEMENT</div>
          <h1 style={styles.title}>Documents</h1>
          <p style={styles.subtitle}>
            Upload required documents and follow their manual review status.
          </p>
        </div>
      </header>

      {error && (
        <div role="alert" style={styles.error}>
          {error}
        </div>
      )}

      {success && (
        <div role="status" style={styles.success}>
          {success}
        </div>
      )}

      <section style={styles.notice}>
        <strong>Manual review by JuERP</strong>
        <p>
          Uploaded documents are submitted for admin review. This portal does
          not call government verification APIs. Replacing a file, even an
          approved one, sends it back for review.
        </p>
      </section>

      <section style={styles.summary}>
        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Selected module</div>
          <strong>{moduleId ? pretty(moduleId) : "Loading..."}</strong>
        </div>

        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Documents on record</div>
          <strong>{loading ? "—" : documents.length}</strong>
        </div>

        <div style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Awaiting review</div>
          <strong>{loading ? "—" : awaitingReview}</strong>
        </div>
      </section>

      {loading ? (
        <div style={styles.empty}>Loading documents...</div>
      ) : (
        <section style={styles.documentGrid}>
          {requirements.map((requirement) => {
            const latest = latestFor(requirement.id);
            const isUploading = uploadingType === requirement.id;

            return (
              <article key={requirement.id} style={styles.documentCard}>
                <div style={styles.documentTop}>
                  <div style={styles.documentIcon}>▤</div>

                  <div style={styles.documentInfo}>
                    <h2 style={styles.documentTitle}>{requirement.label}</h2>
                    <p style={styles.documentDescription}>
                      {DESCRIPTIONS[requirement.id] ?? ""}
                    </p>
                  </div>

                  <span
                    style={{
                      ...styles.requiredBadge,
                      ...(requirement.required
                        ? styles.required
                        : styles.optional),
                    }}
                  >
                    {requirement.required ? "Required" : "Optional"}
                  </span>
                </div>

                {latest ? (
                  <div style={styles.existingDocument}>
                    <div style={styles.fileName}>{latest.fileName}</div>
                    <div style={styles.documentMeta}>
                      Uploaded {dateLabel(latest.createdAt)}
                    </div>

                    <div style={{ marginTop: 9 }}>
                      <span
                        style={{
                          ...styles.statusBadge,
                          ...statusStyle(latest.reviewStatus),
                        }}
                      >
                        {pretty(latest.reviewStatus)}
                      </span>
                    </div>

                    {latest.reviewStatus === "REJECTED" &&
                      latest.reviewComment && (
                        <div style={styles.rejection}>
                          <strong>Review feedback:</strong>{" "}
                          {latest.reviewComment}
                        </div>
                      )}
                  </div>
                ) : (
                  <div style={styles.notUploaded}>
                    No document uploaded yet.
                  </div>
                )}

                <label
                  style={{
                    ...styles.uploadButton,
                    opacity: isUploading ? 0.65 : 1,
                  }}
                >
                  {isUploading
                    ? "Uploading..."
                    : latest
                      ? "Upload replacement"
                      : "Upload document"}
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                    disabled={Boolean(uploadingType)}
                    onChange={(event) =>
                      void uploadDocument(event, requirement)
                    }
                    style={styles.hiddenInput}
                  />
                </label>
              </article>
            );
          })}
        </section>
      )}

      <div style={styles.footerNote}>
        Only upload documents you are authorised to share. Keep the original
        files available in case JuERP requests a clearer copy.
      </div>
    </main>
  );
}


const styles: Record<string, CSSProperties> = {
  page: {
    padding: 28,
    minHeight: "100%",
    background: "#F5F7FB",
    color: "#07152D",
  },
  header: {
    marginBottom: 23,
    padding: 24,
    borderRadius: 15,
    background: "linear-gradient(115deg, #07152D, #17365F)",
  },
  backLink: {
    display: "inline-block",
    color: "#FFAD70",
    textDecoration: "none",
    fontSize: 12,
    fontWeight: 800,
    marginBottom: 13,
  },
  eyebrow: {
    color: "#FFAD70",
    fontSize: 11,
    fontWeight: 850,
    letterSpacing: 1.4,
  },
  title: {
    fontSize: 29,
    fontWeight: 850,
    margin: "8px 0",
    color: "#FFFFFF",
  },
  subtitle: {
    color: "#D5DEEB",
    fontSize: 13,
    lineHeight: 1.7,
    margin: 0,
  },
  notice: {
    padding: 16,
    borderRadius: 11,
    background: "#FFF5EA",
    border: "1px solid #F9D8B6",
    color: "#8D4A0B",
    fontSize: 12,
    lineHeight: 1.8,
    marginBottom: 19,
  },
  summary: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
    gap: 13,
    marginBottom: 21,
  },
  summaryCard: {
    padding: 18,
    border: "1px solid #E4EAF2",
    borderRadius: 12,
    background: "#FFFFFF",
    color: "#07152D",
    fontSize: 13,
    boxShadow: "0 3px 12px rgba(7,21,45,.035)",
  },
  summaryLabel: {
    color: "#8792A3",
    fontSize: 10,
    fontWeight: 750,
    marginBottom: 9,
  },
  documentGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,360px),1fr))",
    gap: 16,
  },
  documentCard: {
    border: "1px solid #E4EAF2",
    borderRadius: 14,
    padding: 20,
    background: "#FFFFFF",
    minWidth: 0,
    boxShadow: "0 3px 12px rgba(7,21,45,.035)",
  },
  documentTop: {
    display: "flex",
    alignItems: "flex-start",
    gap: 12,
    flexWrap: "wrap",
  },
  documentIcon: {
    width: 42,
    height: 42,
    borderRadius: 11,
    background: "#FFF0E2",
    color: "#F47719",
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    fontSize: 20,
  },
  documentInfo: {
    flex: 1,
    minWidth: 0,
  },
  documentTitle: {
    fontSize: 14,
    fontWeight: 850,
    margin: "2px 0 6px",
    color: "#07152D",
  },
  documentDescription: {
    fontSize: 11,
    lineHeight: 1.7,
    color: "#718096",
    margin: 0,
  },
  requiredBadge: {
    padding: "6px 9px",
    borderRadius: 20,
    fontSize: 9,
    fontWeight: 850,
    whiteSpace: "nowrap",
  },
  required: {
    background: "#FFF0E2",
    color: "#A9510C",
  },
  optional: {
    background: "#EDF2F7",
    color: "#64748B",
  },
  existingDocument: {
    marginTop: 19,
    padding: 14,
    background: "#F8FAFD",
    border: "1px solid #E4EAF2",
    borderRadius: 10,
  },
  fileName: {
    fontSize: 12,
    fontWeight: 850,
    color: "#07152D",
    overflowWrap: "anywhere",
  },
  documentMeta: {
    fontSize: 10,
    color: "#8792A3",
    marginTop: 6,
  },
  statusBadge: {
    display: "inline-block",
    borderRadius: 20,
    padding: "6px 10px",
    fontSize: 10,
    fontWeight: 850,
  },
  rejection: {
    color: "#B42318",
    background: "#FFF0F0",
    border: "1px solid #F0C3C3",
    borderRadius: 8,
    padding: 10,
    fontSize: 11,
    lineHeight: 1.7,
    marginTop: 11,
  },
  notUploaded: {
    marginTop: 19,
    color: "#8792A3",
    fontSize: 11,
    padding: "15px 0",
  },
  uploadButton: {
    display: "inline-block",
    position: "relative",
    overflow: "hidden",
    marginTop: 16,
    padding: "11px 15px",
    borderRadius: 9,
    background: "#F47719",
    color: "#FFFFFF",
    fontWeight: 850,
    fontSize: 11,
    cursor: "pointer",
  },
  hiddenInput: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    opacity: 0,
    cursor: "pointer",
  },
  empty: {
    padding: 38,
    textAlign: "center",
    color: "#718096",
    fontSize: 12,
    background: "#FFFFFF",
    border: "1px solid #E4EAF2",
    borderRadius: 12,
  },
  footerNote: {
    color: "#8792A3",
    fontSize: 11,
    lineHeight: 1.8,
    marginTop: 22,
    padding: 14,
    background: "#FFFFFF",
    borderRadius: 10,
    border: "1px solid #E4EAF2",
  },
  error: {
    padding: 13,
    background: "#FFF0F0",
    border: "1px solid #F0C3C3",
    color: "#B42318",
    borderRadius: 9,
    fontSize: 12,
    marginBottom: 15,
  },
  success: {
    padding: 13,
    background: "#E9F9EE",
    border: "1px solid #BFE5CD",
    color: "#237A43",
    borderRadius: 9,
    fontSize: 12,
    marginBottom: 15,
  },
};
