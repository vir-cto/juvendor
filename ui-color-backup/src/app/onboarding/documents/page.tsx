
// "use client";

// import { useEffect, useState, type FormEvent } from "react";
// import { useRouter } from "next/navigation";
// import {
//   doc,
//   getDoc,
//   setDoc,
//   serverTimestamp,
// } from "firebase/firestore";
// import { ref, uploadBytes } from "firebase/storage";

// import { auth, db, storage } from "@/lib/firebase/config";
// import { DEVELOPER_MODE } from "@/lib/developer-mode";

// type DocumentRequirement = {
//   id: string;
//   label: string;
//   required: boolean;
// };

// const COMMON: DocumentRequirement[] = [
//   { id: "PAN", label: "PAN card", required: true },
//   {
//     id: "BANK_PROOF",
//     label: "Bank account proof (cancelled cheque or passbook)",
//     required: true,
//   },
// ];

// const REQUIREMENTS: Record<string, DocumentRequirement[]> = {
//   FOOD: [
//     {
//       id: "FSSAI",
//       label: "FSSAI licence or registration, as applicable",
//       required: true,
//     },
//     { id: "GST", label: "GST registration, if applicable", required: false },
//     {
//       id: "TRADE_LICENSE",
//       label: "Local trade licence, if applicable",
//       required: false,
//     },
//     ...COMMON,
//   ],
//   MART: [
//     {
//       id: "GST",
//       label: "GST registration, as applicable",
//       required: true,
//     },
//     {
//       id: "FSSAI",
//       label: "FSSAI licence or registration, if selling food",
//       required: false,
//     },
//     ...COMMON,
//   ],
//   PHARMACY: [
//     {
//       id: "DRUG_LICENSE",
//       label: "Applicable drug licence",
//       required: true,
//     },
//     { id: "GST", label: "GST registration, if applicable", required: false },
//     ...COMMON,
//   ],
//   SHOPPING: [
//     {
//       id: "GST",
//       label: "GST registration, as applicable",
//       required: true,
//     },
//     ...COMMON,
//   ],
//   STAY: [
//     {
//       id: "PROPERTY_PROOF",
//       label: "Property ownership, lease or authorization proof",
//       required: true,
//     },
//     {
//       id: "LOCAL_PERMITS",
//       label: "Applicable local permits",
//       required: false,
//     },
//     ...COMMON,
//   ],
//   HOME_SERVICES: [
//     {
//       id: "SKILL_CERTIFICATE",
//       label: "Skill certificate or qualification, if applicable",
//       required: false,
//     },
//     {
//       id: "IDENTITY_PROOF",
//       label: "Identity proof",
//       required: true,
//     },
//     ...COMMON,
//   ],
// };

// const MAX_FILE_SIZE = 10 * 1024 * 1024;

// const ALLOWED_FILE_TYPES = [
//   "application/pdf",
//   "image/jpeg",
//   "image/png",
// ];

// export default function DocumentsPage() {
//   const router = useRouter();

//   const [applicationId, setApplicationId] = useState("");
//   const [module, setModule] = useState("");
//   const [files, setFiles] = useState<Record<string, File>>({});
//   const [loading, setLoading] = useState(false);
//   const [ready, setReady] = useState(false);
//   const [error, setError] = useState("");
//   const [uploaded, setUploaded] = useState<string[]>([]);

//   useEffect(() => {
//     let cancelled = false;

//     async function loadDocuments() {
//       /*
//        * Local UI preview only.
//        * This branch deliberately avoids Firebase reads and writes.
//        */
//       if (DEVELOPER_MODE) {
//         const selectedModule =
//           sessionStorage.getItem("juvendor_selected_module") || "FOOD";

//         if (!cancelled) {
//           setApplicationId("juvendor-local-preview");
//           setModule(
//             REQUIREMENTS[selectedModule] ? selectedModule : "FOOD",
//           );
//           setReady(true);
//         }

//         return;
//       }

//       const id = sessionStorage.getItem("juvendor_application_id");
//       const selectedModule = sessionStorage.getItem(
//         "juvendor_selected_module",
//       );

//       if (!id || !selectedModule) {
//         router.replace("/onboarding/modules");
//         return;
//       }

//       try {
//         const user = auth.currentUser;

//         if (!user) {
//           router.replace("/login");
//           return;
//         }

//         const vendorRef = doc(db, "vendors", id);
//         const snapshot = await getDoc(vendorRef);

//         if (cancelled) return;

//         if (!snapshot.exists()) {
//           router.replace("/onboarding/modules");
//           return;
//         }

//         const data = snapshot.data();

//         if (data.ownerUid !== user.uid) {
//           router.replace("/onboarding/modules");
//           return;
//         }

//         setApplicationId(id);
//         setModule(selectedModule);
//         setReady(true);
//       } catch (err) {
//         console.error("Unable to load document checklist:", err);

//         if (!cancelled) {
//           setError(
//             "Unable to load the document checklist. Please try again.",
//           );
//           setReady(true);
//         }
//       }
//     }

//     void loadDocuments();

//     return () => {
//       cancelled = true;
//     };
//   }, [router]);

//   const requirements = REQUIREMENTS[module] ?? [];

//   function continuePreview() {
//     if (!DEVELOPER_MODE) return;

//     /*
//      * This flag identifies navigation as a local preview.
//      * It is not authentication and must never authorize real writes.
//      */
//     sessionStorage.setItem("juvendor_dev_preview", "true");
//     sessionStorage.setItem(
//       "juvendor_selected_module",
//       module || "FOOD",
//     );

//     router.push("/onboarding/fee-payment");
//   }

//   async function submit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     setError("");

//     /*
//      * Preview navigation must never fall through to the real upload
//      * or vendor-update code below.
//      */
//     if (DEVELOPER_MODE) {
//       continuePreview();
//       return;
//     }

//     if (!applicationId || !module || requirements.length === 0) {
//       setError("Your application details are missing. Please try again.");
//       return;
//     }

//     const missing = requirements.filter(
//       (item) => item.required && !files[item.id],
//     );

//     if (missing.length > 0) {
//       setError(
//         `Please select: ${missing.map((item) => item.label).join(", ")}.`,
//       );
//       return;
//     }

//     // Validate all selected files before uploading any of them.
//     for (const requirement of requirements) {
//       const file = files[requirement.id];

//       if (!file) continue;

//       if (file.size > MAX_FILE_SIZE) {
//         setError(
//           `${requirement.label}: maximum file size is 10 MB.`,
//         );
//         return;
//       }

//       if (!ALLOWED_FILE_TYPES.includes(file.type)) {
//         setError(
//           `${requirement.label}: upload a PDF, JPG or PNG file.`,
//         );
//         return;
//       }
//     }

//     setLoading(true);
//     const completed: string[] = [];

//     try {
//       const user = auth.currentUser;

//       if (!user) {
//         router.replace("/login");
//         return;
//       }

//       // Recheck application ownership before performing writes.
//       const vendorRef = doc(db, "vendors", applicationId);
//       const vendorSnapshot = await getDoc(vendorRef);

//       if (
//         !vendorSnapshot.exists() ||
//         vendorSnapshot.data().ownerUid !== user.uid
//       ) {
//         setError(
//           "We could not verify your vendor application. Please sign in again.",
//         );
//         return;
//       }

//       for (const requirement of requirements) {
//         const file = files[requirement.id];

//         if (!file) continue;

//         const safeName = file.name.replace(
//           /[^a-zA-Z0-9._-]/g,
//           "_",
//         );

//         const storagePath =
//           `vendor-documents/${user.uid}/${applicationId}/` +
//           `${requirement.id}/${Date.now()}_${safeName}`;

//         await uploadBytes(ref(storage, storagePath), file, {
//           contentType: file.type,
//           customMetadata: {
//             ownerUid: user.uid,
//             applicationId,
//             documentType: requirement.id,
//           },
//         });

//         const documentId = `${applicationId}_${requirement.id}`;

//         await setDoc(
//           doc(db, "vendor_documents", documentId),
//           {
//             documentId,
//             vendorId: applicationId,
//             applicationId,
//             ownerUid: user.uid,
//             moduleId: module,
//             documentType: requirement.id,
//             fileName: file.name,
//             storagePath,
//             contentType: file.type,
//             fileSize: file.size,
//             reviewStatus: "PENDING",
//             createdAt: serverTimestamp(),
//             updatedAt: serverTimestamp(),
//           },
//           { merge: true },
//         );

//         completed.push(requirement.id);
//       }

//       // Recheck ownership before updating onboarding progress.
//       const latestVendorSnapshot = await getDoc(vendorRef);

//       if (
//         !latestVendorSnapshot.exists() ||
//         latestVendorSnapshot.data().ownerUid !== user.uid
//       ) {
//         setError(
//           "Your application could not be verified after uploading. Please contact support.",
//         );
//         return;
//       }

//       await setDoc(
//         vendorRef,
//         {
//           onboardingStep: "FEE_PAYMENT",
//           documentsSubmitted: true,
//           documentTypesSubmitted: completed,
//           updatedAt: serverTimestamp(),
//         },
//         { merge: true },
//       );

//       setUploaded(completed);
//       router.push("/onboarding/fee-payment");
//     } catch (err) {
//       console.error("Document upload failed:", err);

//       setError(
//         err instanceof Error
//           ? err.message
//           : "Document upload failed. Please try again.",
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   if (!ready) {
//     return (
//       <main className="form-page">
//         <section className="form-card">
//           Loading documents...
//         </section>
//       </main>
//     );
//   }

//   return (
//     <main className="form-page">
//       <section className="form-card" style={{ maxWidth: 650 }}>
//         {DEVELOPER_MODE && (
//           <div
//             style={{
//               marginBottom: 24,
//               padding: 16,
//               border: "1px dashed #fb923c",
//               borderRadius: 12,
//               background: "#fff7ed",
//             }}
//           >
//             <div
//               style={{
//                 display: "flex",
//                 alignItems: "center",
//                 gap: 8,
//                 marginBottom: 8,
//                 color: "#9a3412",
//                 fontWeight: 800,
//                 fontSize: 13,
//               }}
//             >
//               <span aria-hidden="true">⚙</span>
//               DEVELOPER MODE — PREVIEW ONLY
//             </div>

//             <p
//               style={{
//                 margin: "0 0 14px",
//                 color: "#7c2d12",
//                 fontSize: 13,
//                 lineHeight: 1.6,
//               }}
//             >
//               Preview the next onboarding page without uploading
//               documents. No files will be uploaded and no vendor
//               application will be changed.
//             </p>

//             <button
//               type="button"
//               onClick={continuePreview}
//               style={{
//                 width: "100%",
//                 minHeight: 46,
//                 padding: "12px 16px",
//                 border: 0,
//                 borderRadius: 9,
//                 background: "#f97316",
//                 color: "#fff",
//                 fontSize: 13,
//                 fontWeight: 800,
//                 cursor: "pointer",
//               }}
//             >
//               Skip for Preview — Continue →
//             </button>
//           </div>
//         )}

//         <span className="auth-card-kicker">
//           STEP 5 OF ONBOARDING
//         </span>

//         <h1>Business documents</h1>

//         <p className="form-description">
//           Upload documents for your{" "}
//           {module.replace(/_/g, " ").toLowerCase()} application.
//           JuERP administrators will review them manually.
//         </p>

//         <form onSubmit={submit}>
//           {requirements.map((item) => (
//             <div className="form-field" key={item.id}>
//               <label htmlFor={item.id}>
//                 {item.label} {item.required ? "*" : "(optional)"}
//               </label>

//               <input
//                 id={item.id}
//                 type="file"
//                 accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
//                 required={item.required && !DEVELOPER_MODE}
//                 disabled={loading}
//                 onChange={(event) => {
//                   const file = event.target.files?.[0];

//                   setFiles((current) => {
//                     const next = { ...current };

//                     if (file) {
//                       next[item.id] = file;
//                     } else {
//                       delete next[item.id];
//                     }

//                     return next;
//                   });

//                   setError("");
//                 }}
//               />

//               {files[item.id] && (
//                 <p className="form-help">
//                   Selected: {files[item.id].name}
//                 </p>
//               )}
//             </div>
//           ))}

//           <p className="form-help">
//             Accepted formats: PDF, JPG and PNG. Maximum file size:
//             10 MB per file. Uploading a document does not mean it
//             has been verified or approved.
//           </p>

//           {error && (
//             <p className="form-error" role="alert">
//               {error}
//             </p>
//           )}

//           {uploaded.length > 0 && (
//             <p className="form-help">
//               Uploaded document types: {uploaded.join(", ")}
//             </p>
//           )}

//           <button
//             className="auth-submit"
//             type="submit"
//             disabled={loading}
//           >
//             {loading
//               ? "Uploading documents..."
//               : DEVELOPER_MODE
//                 ? "Continue in Preview →"
//                 : "Upload and continue →"}
//           </button>
//         </form>
//       </section>
//     </main>
//   );
// }



// "use client";

// import { useEffect, useState, type FormEvent } from "react";
// import { useRouter } from "next/navigation";
// import {
//   doc,
//   getDoc,
//   setDoc,
//   serverTimestamp,
// } from "firebase/firestore";
// import { ref, uploadBytes } from "firebase/storage";

// import { auth, db, storage } from "@/lib/firebase/config";

// type DocumentRequirement = {
//   id: string;
//   label: string;
//   required: boolean;
// };

// const COMMON: DocumentRequirement[] = [
//   { id: "PAN", label: "PAN card", required: true },
//   {
//     id: "BANK_PROOF",
//     label: "Bank account proof (cancelled cheque or passbook)",
//     required: true,
//   },
// ];

// const REQUIREMENTS: Record<string, DocumentRequirement[]> = {
//   FOOD: [
//     {
//       id: "FSSAI",
//       label: "FSSAI licence or registration, as applicable",
//       required: true,
//     },
//     {
//       id: "GST",
//       label: "GST registration, if applicable",
//       required: false,
//     },
//     {
//       id: "TRADE_LICENSE",
//       label: "Local trade licence, if applicable",
//       required: false,
//     },
//     ...COMMON,
//   ],
//   MART: [
//     {
//       id: "GST",
//       label: "GST registration, as applicable",
//       required: true,
//     },
//     {
//       id: "FSSAI",
//       label: "FSSAI licence or registration, if selling food",
//       required: false,
//     },
//     ...COMMON,
//   ],
//   PHARMACY: [
//     {
//       id: "DRUG_LICENSE",
//       label: "Applicable drug licence",
//       required: true,
//     },
//     {
//       id: "GST",
//       label: "GST registration, if applicable",
//       required: false,
//     },
//     ...COMMON,
//   ],
//   SHOPPING: [
//     {
//       id: "GST",
//       label: "GST registration, as applicable",
//       required: true,
//     },
//     ...COMMON,
//   ],
//   STAY: [
//     {
//       id: "PROPERTY_PROOF",
//       label: "Property ownership, lease or authorization proof",
//       required: true,
//     },
//     {
//       id: "LOCAL_PERMITS",
//       label: "Applicable local permits",
//       required: false,
//     },
//     ...COMMON,
//   ],
//   HOME_SERVICES: [
//     {
//       id: "SKILL_CERTIFICATE",
//       label: "Skill certificate or qualification, if applicable",
//       required: false,
//     },
//     {
//       id: "IDENTITY_PROOF",
//       label: "Identity proof",
//       required: true,
//     },
//     ...COMMON,
//   ],
// };

// const MAX_FILE_SIZE = 10 * 1024 * 1024;

// const ALLOWED_FILE_TYPES = [
//   "application/pdf",
//   "image/jpeg",
//   "image/png",
// ];

// export default function DocumentsPage() {
//   const router = useRouter();

//   const [applicationId, setApplicationId] = useState("");
//   const [module, setModule] = useState("");
//   const [files, setFiles] = useState<Record<string, File>>({});
//   const [loading, setLoading] = useState(false);
//   const [ready, setReady] = useState(false);
//   const [error, setError] = useState("");
//   const [uploaded, setUploaded] = useState<string[]>([]);

//   useEffect(() => {
//     let cancelled = false;

//     async function loadDocuments() {
//       const id = sessionStorage.getItem("juvendor_application_id");
//       const selectedModule = sessionStorage.getItem(
//         "juvendor_selected_module"
//       );

//       if (
//         !id ||
//         !selectedModule ||
//         !REQUIREMENTS[selectedModule]
//       ) {
//         router.replace("/onboarding/modules");
//         return;
//       }

//       try {
//         const user = auth.currentUser;

//         if (!user) {
//           router.replace("/login");
//           return;
//         }

//         const vendorRef = doc(db, "vendors", id);
//         const snapshot = await getDoc(vendorRef);

//         if (cancelled) return;

//         if (!snapshot.exists()) {
//           router.replace("/onboarding/modules");
//           return;
//         }

//         const data = snapshot.data();

//         if (data.ownerUid !== user.uid) {
//           router.replace("/onboarding/modules");
//           return;
//         }

//         setApplicationId(id);
//         setModule(selectedModule);
//         setReady(true);
//       } catch (err) {
//         console.error("Unable to load document checklist:", err);

//         if (!cancelled) {
//           setError(
//             "Unable to load the document checklist. Please try again."
//           );
//           setReady(true);
//         }
//       }
//     }

//     void loadDocuments();

//     return () => {
//       cancelled = true;
//     };
//   }, [router]);

//   const requirements = REQUIREMENTS[module] ?? [];

//   async function submit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     setError("");

//     if (
//       !applicationId ||
//       !module ||
//       requirements.length === 0
//     ) {
//       setError(
//         "Your application details are missing. Please try again."
//       );
//       return;
//     }

//     const missing = requirements.filter(
//       (item) => item.required && !files[item.id]
//     );

//     if (missing.length > 0) {
//       setError(
//         `Please select: ${missing
//           .map((item) => item.label)
//           .join(", ")}.`
//       );
//       return;
//     }

//     // Validate all selected files before uploading any of them.
//     for (const requirement of requirements) {
//       const file = files[requirement.id];

//       if (!file) continue;

//       if (file.size > MAX_FILE_SIZE) {
//         setError(
//           `${requirement.label}: maximum file size is 10 MB.`
//         );
//         return;
//       }

//       if (!ALLOWED_FILE_TYPES.includes(file.type)) {
//         setError(
//           `${requirement.label}: upload a PDF, JPG or PNG file.`
//         );
//         return;
//       }
//     }

//     setLoading(true);
//     const completed: string[] = [];

//     try {
//       const user = auth.currentUser;

//       if (!user) {
//         router.replace("/login");
//         return;
//       }

//       // Recheck application ownership before performing writes.
//       const vendorRef = doc(db, "vendors", applicationId);
//       const vendorSnapshot = await getDoc(vendorRef);

//       if (
//         !vendorSnapshot.exists() ||
//         vendorSnapshot.data().ownerUid !== user.uid
//       ) {
//         setError(
//           "We could not verify your vendor application. Please sign in again."
//         );
//         return;
//       }

//       for (const requirement of requirements) {
//         const file = files[requirement.id];

//         if (!file) continue;

//         const safeName = file.name.replace(
//           /[^a-zA-Z0-9._-]/g,
//           "_"
//         );

//         const storagePath =
//           `vendor-documents/${user.uid}/${applicationId}/` +
//           `${requirement.id}/${Date.now()}_${safeName}`;

//         await uploadBytes(ref(storage, storagePath), file, {
//           contentType: file.type,
//           customMetadata: {
//             ownerUid: user.uid,
//             applicationId,
//             documentType: requirement.id,
//           },
//         });

//         const documentId = `${applicationId}_${requirement.id}`;

//         await setDoc(
//           doc(db, "vendor_documents", documentId),
//           {
//             documentId,
//             vendorId: applicationId,
//             applicationId,
//             ownerUid: user.uid,
//             moduleId: module,
//             documentType: requirement.id,
//             fileName: file.name,
//             storagePath,
//             contentType: file.type,
//             fileSize: file.size,
//             reviewStatus: "PENDING",
//             createdAt: serverTimestamp(),
//             updatedAt: serverTimestamp(),
//           },
//           { merge: true }
//         );

//         completed.push(requirement.id);
//       }

//       // Recheck ownership before updating onboarding progress.
//       const latestVendorSnapshot = await getDoc(vendorRef);

//       if (
//         !latestVendorSnapshot.exists() ||
//         latestVendorSnapshot.data().ownerUid !== user.uid
//       ) {
//         setError(
//           "Your application could not be verified after uploading. Please contact support."
//         );
//         return;
//       }

//       await setDoc(
//         vendorRef,
//         {
//           onboardingStep: "FEE_PAYMENT",
//           documentsSubmitted: true,
//           documentTypesSubmitted: completed,
//           updatedAt: serverTimestamp(),
//         },
//         { merge: true }
//       );

//       setUploaded(completed);
//       router.push("/onboarding/fee-payment");
//     } catch (err) {
//       console.error("Document upload failed:", err);

//       setError(
//         err instanceof Error
//           ? err.message
//           : "Document upload failed. Please try again."
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   if (!ready) {
//     return (
//       <main className="form-page">
//         <section className="form-card">
//           Loading documents...
//         </section>
//       </main>
//     );
//   }

//   return (
//     <main className="form-page">
//       <section
//         className="form-card"
//         style={{ maxWidth: 650 }}
//       >
//         <span className="auth-card-kicker">
//           STEP 5 OF ONBOARDING
//         </span>

//         <h1>Business documents</h1>

//         <p className="form-description">
//           Upload documents for your{" "}
//           {module.replace(/_/g, " ").toLowerCase()} application.
//           JuERP administrators will review them manually.
//         </p>

//         <form onSubmit={submit}>
//           {requirements.map((item) => (
//             <div className="form-field" key={item.id}>
//               <label htmlFor={item.id}>
//                 {item.label}{" "}
//                 {item.required ? "*" : "(optional)"}
//               </label>

//               <input
//                 id={item.id}
//                 type="file"
//                 accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
//                 required={item.required}
//                 disabled={loading}
//                 onChange={(event) => {
//                   const file = event.target.files?.[0];

//                   setFiles((current) => {
//                     const next = { ...current };

//                     if (file) {
//                       next[item.id] = file;
//                     } else {
//                       delete next[item.id];
//                     }

//                     return next;
//                   });

//                   setError("");
//                 }}
//               />

//               {files[item.id] && (
//                 <p className="form-help">
//                   Selected: {files[item.id].name}
//                 </p>
//               )}
//             </div>
//           ))}

//           <p className="form-help">
//             Accepted formats: PDF, JPG and PNG. Maximum file size:
//             10 MB per file. Uploading a document does not mean it
//             has been verified or approved.
//           </p>

//           {error && (
//             <p className="form-error" role="alert">
//               {error}
//             </p>
//           )}

//           {uploaded.length > 0 && (
//             <p className="form-help">
//               Uploaded document types: {uploaded.join(", ")}
//             </p>
//           )}

//           <button
//             className="auth-submit"
//             type="submit"
//             disabled={loading}
//           >
//             {loading
//               ? "Uploading documents..."
//               : "Upload and continue →"}
//           </button>
//         </form>
//       </section>
//     </main>
//   );
// }






























"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { ref, uploadBytes } from "firebase/storage";

import { db, storage } from "@/lib/firebase/config";
import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
import {
  ALLOWED_DOCUMENT_TYPES,
  MAX_DOCUMENT_SIZE_BYTES,
  getDocumentRequirements,
  type DocumentRequirement,
} from "@/lib/constants/documents";
import { loadEditableApplication } from "@/lib/onboarding/flow";

type UploadedDocument = {
  fileName: string;
  reviewStatus: string;
  reviewComment: string;
};

const MODULE_LABELS: Record<string, string> = {
  FOOD: "Food",
  MART: "Mart",
  PHARMACY: "Pharmacy",
  SHOPPING: "Shopping",
  STAY: "Stay",
  HOME_SERVICES: "Home Services",
};

export default function DocumentsPage() {
  const router = useRouter();
  const [moduleId, setModuleId] = useState("");
  const [requirements, setRequirements] = useState<DocumentRequirement[]>([]);
  const [uploaded, setUploaded] = useState<Record<string, UploadedDocument>>(
    {},
  );
  const [files, setFiles] = useState<Record<string, File>>({});
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  function hasValidUpload(documentType: string): boolean {
    const found = uploaded[documentType];
    return Boolean(found) && found.reviewStatus !== "REJECTED";
  }

  useEffect(() => {
    let cancelled = false;

    async function loadDocuments() {
      try {
        const result = await loadEditableApplication();

        if (cancelled) return;

        if (!result.ok) {
          router.replace(result.redirectTo);
          return;
        }

        const moduleRequirements = getDocumentRequirements(result.moduleId);

        if (!moduleRequirements) {
          router.replace(ONBOARDING_ROUTES.MODULES);
          return;
        }

        setModuleId(result.moduleId);
        setRequirements(moduleRequirements);

        try {
          const snapshot = await getDocs(
            query(
              collection(db, "vendor_documents"),
              where("applicationId", "==", result.applicationId),
              where("ownerUid", "==", result.uid),
            ),
          );

          const found: Record<string, UploadedDocument> = {};

          snapshot.docs.forEach((item) => {
            const data = item.data();

            if (typeof data.documentType === "string") {
              found[data.documentType] = {
                fileName: typeof data.fileName === "string" ? data.fileName : "",
                reviewStatus:
                  typeof data.reviewStatus === "string"
                    ? data.reviewStatus
                    : "PENDING",
                reviewComment:
                  typeof data.reviewComment === "string"
                    ? data.reviewComment
                    : "",
              };
            }
          });

          if (!cancelled) setUploaded(found);
        } catch (listError) {
          console.error("Unable to list uploaded documents:", listError);
        }

        if (!cancelled) setReady(true);
      } catch (caughtError) {
        console.error("Unable to load document checklist:", caughtError);

        if (!cancelled) {
          setError("Unable to load the document checklist.");
          setReady(true);
        }
      }
    }

    void loadDocuments();

    return () => {
      cancelled = true;
    };
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!moduleId || requirements.length === 0) {
      setError("Application details are missing. Go back and choose a module.");
      return;
    }

    const missing = requirements.filter(
      (item) => item.required && !files[item.id] && !hasValidUpload(item.id),
    );

    if (missing.length > 0) {
      setError(`Select: ${missing.map((item) => item.label).join(", ")}.`);
      return;
    }

    for (const requirement of requirements) {
      const file = files[requirement.id];

      if (!file) continue;

      if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
        setError(`${requirement.label} must be 10 MB or smaller.`);
        return;
      }

      if (!ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
        setError(`${requirement.label} must be a PDF, JPG, or PNG.`);
        return;
      }
    }

    setLoading(true);

    try {
      const check = await loadEditableApplication();

      if (!check.ok) {
        router.replace(check.redirectTo);
        return;
      }

      for (const requirement of requirements) {
        const file = files[requirement.id];

        if (!file) continue;

        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const storagePath =
          `vendor-documents/${check.uid}/${check.applicationId}/` +
          `${requirement.id}/${Date.now()}_${safeName}`;

        await uploadBytes(ref(storage, storagePath), file, {
          contentType: file.type,
          customMetadata: {
            ownerUid: check.uid,
            applicationId: check.applicationId,
            documentType: requirement.id,
          },
        });

        const documentId = `${check.applicationId}_${requirement.id}`;

        await setDoc(
          doc(db, "vendor_documents", documentId),
          {
            documentId,
            vendorId: check.applicationId,
            applicationId: check.applicationId,
            ownerUid: check.uid,
            moduleId: check.moduleId,
            documentType: requirement.id,
            fileName: file.name,
            storagePath,
            contentType: file.type,
            fileSize: file.size,
            reviewStatus: "PENDING",
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
      }

      const submittedTypes = requirements
        .filter((item) => files[item.id] || hasValidUpload(item.id))
        .map((item) => item.id);

      await setDoc(
        doc(db, "vendors", check.applicationId),
        {
          onboardingStep: "FEE_PAYMENT",
          documentsSubmitted: true,
          documentTypesSubmitted: submittedTypes,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      router.push(ONBOARDING_ROUTES.FEE_PAYMENT);
    } catch (caughtError) {
      console.error("Document upload failed:", caughtError);
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Upload failed. Try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (!ready) {
    return (
      <main className="page">
        <section className="card">Loading documents...</section>
        <style jsx>{`
          .page {
            min-height: 100vh;
            display: grid;
            place-items: center;
            background: #faf7f4;
            font-family: Arial, Helvetica, sans-serif;
          }
          .card {
            color: #78716c;
          }
        `}</style>
      </main>
    );
  }

  return (
    <main className="page">
      <section className="card">
        <p className="step">Step 5 of 6</p>
        <h1>Upload documents</h1>
        <p className="lead">
          {MODULE_LABELS[moduleId] ?? "This"} application. JuERP reviews these
          files after the registration payment. The app does not check them
          with a government API.
        </p>

        <form onSubmit={submit}>
          {requirements.map((item) => {
            const found = uploaded[item.id];
            const rejected = found?.reviewStatus === "REJECTED";
            const alreadyUploaded = hasValidUpload(item.id);

            return (
              <div className="field" key={item.id}>
                <label htmlFor={item.id}>
                  {item.label}
                  {item.required ? "" : " (optional)"}
                </label>
                <input
                  id={item.id}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  required={item.required && !alreadyUploaded}
                  disabled={loading}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    setFiles((current) => {
                      const next = { ...current };
                      if (file) next[item.id] = file;
                      else delete next[item.id];
                      return next;
                    });
                    setError("");
                  }}
                />
                {files[item.id] ? (
                  <small>Selected: {files[item.id].name}</small>
                ) : alreadyUploaded ? (
                  <small>
                    Already uploaded: {found.fileName}. Choose a file only to
                    replace it.
                  </small>
                ) : rejected ? (
                  <small className="rejected">
                    Rejected{found.reviewComment ? `: ${found.reviewComment}` : "."}{" "}
                    Upload a new file.
                  </small>
                ) : null}
              </div>
            );
          })}

          <p className="note">PDF, JPG, or PNG. 10 MB each.</p>

          {error ? (
            <p className="error" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" disabled={loading || requirements.length === 0}>
            {loading ? "Uploading..." : "Continue to payment"}
          </button>

          <button
            type="button"
            className="back"
            onClick={() => router.push(ONBOARDING_ROUTES.BANKING)}
            disabled={loading}
          >
            Back to bank details
          </button>
        </form>
      </section>

      <style jsx>{`
        .page {
          min-height: 100vh;
          display: grid;
          place-items: center;
          padding: 32px 16px;
          background: #faf7f4;
          color: #1c1917;
          font-family: Arial, Helvetica, sans-serif;
        }

        .card {
          width: 100%;
          max-width: 560px;
          padding: 28px 24px;
          border: 1px solid #efe7df;
          border-radius: 16px;
          background: #ffffff;
        }

        .step {
          margin: 0 0 6px;
          color: #c2410c;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        h1 {
          margin: 0;
          font-size: 26px;
          letter-spacing: -0.03em;
        }

        .lead {
          margin: 8px 0 20px;
          color: #78716c;
          font-size: 14px;
          line-height: 1.5;
        }

        .field {
          margin-bottom: 14px;
        }

        label {
          display: block;
          margin-bottom: 6px;
          font-size: 13px;
          font-weight: 700;
        }

        input {
          width: 100%;
          font: inherit;
          font-size: 13px;
        }

        small,
        .note {
          display: block;
          margin-top: 4px;
          color: #a8a29e;
          font-size: 12px;
        }

        .rejected {
          color: #b91c1c;
        }

        .error {
          margin: 12px 0 0;
          padding: 10px 12px;
          border-radius: 8px;
          background: #fef2f2;
          color: #b91c1c;
          font-size: 13px;
        }

        button {
          width: 100%;
          margin-top: 16px;
          padding: 13px 16px;
          border: 0;
          border-radius: 10px;
          background: #f97316;
          color: #ffffff;
          font: inherit;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
        }

        .back {
          margin-top: 8px;
          background: transparent;
          color: #78716c;
        }

        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>
    </main>
  );
}














