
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
//               border: "1px dashed #F47B20",
//               borderRadius: 12,
//               background: "#FFFAF6",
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
//                 background: "#F47B20",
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




























// "use client";

// import { useEffect, useState, type FormEvent } from "react";
// import { useRouter } from "next/navigation";
// import {
//   collection,
//   doc,
//   getDocs,
//   query,
//   serverTimestamp,
//   setDoc,
//   where,
// } from "firebase/firestore";
// import { ref, uploadBytes } from "firebase/storage";

// import { db, storage } from "@/lib/firebase/config";
// import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
// import {
//   ALLOWED_DOCUMENT_TYPES,
//   MAX_DOCUMENT_SIZE_BYTES,
//   getDocumentRequirements,
//   type DocumentRequirement,
// } from "@/lib/constants/documents";
// import { loadEditableApplication } from "@/lib/onboarding/flow";
// import { saveDraft } from "@/lib/onboarding/draft";

// const LOGO_SRC = "/logo.png";

// type UploadedDocument = {
//   fileName: string;
//   reviewStatus: string;
//   reviewComment: string;
// };

// const MODULE_LABELS: Record<string, string> = {
//   FOOD: "Food",
//   MART: "Mart",
//   PHARMACY: "Pharmacy",
//   SHOPPING: "Shopping",
//   STAY: "Stay",
//   HOME_SERVICES: "Home Services",
// };

// export default function DocumentsPage() {
//   const router = useRouter();
//   const [moduleId, setModuleId] = useState("");
//   const [requirements, setRequirements] = useState<DocumentRequirement[]>([]);
//   const [uploaded, setUploaded] = useState<Record<string, UploadedDocument>>(
//     {},
//   );
//   const [files, setFiles] = useState<Record<string, File>>({});
//   const [loading, setLoading] = useState(false);
//   const [ready, setReady] = useState(false);
//   const [error, setError] = useState("");

//   function hasValidUpload(documentType: string): boolean {
//     const found = uploaded[documentType];
//     return Boolean(found) && found.reviewStatus !== "REJECTED";
//   }

//   useEffect(() => {
//     let cancelled = false;

//     async function loadDocuments() {
//       try {
//         const result = await loadEditableApplication();

//         if (cancelled) return;

//         if (!result.ok) {
//           router.replace(result.redirectTo);
//           return;
//         }

//         const moduleRequirements = getDocumentRequirements(result.moduleId);

//         if (!moduleRequirements) {
//           router.replace(ONBOARDING_ROUTES.MODULES);
//           return;
//         }

//         setModuleId(result.moduleId);
//         setRequirements(moduleRequirements);

//         try {
//           if (!result.applicationId) {
//             if (!cancelled) setReady(true);
//             return;
//           }
//           const snapshot = await getDocs(
//             query(
//               collection(db, "vendor_documents"),
//               where("applicationId", "==", result.applicationId),
//               where("ownerUid", "==", result.uid),
//             ),
//           );

//           const found: Record<string, UploadedDocument> = {};

//           snapshot.docs.forEach((item) => {
//             const data = item.data();

//             if (typeof data.documentType === "string") {
//               found[data.documentType] = {
//                 fileName: typeof data.fileName === "string" ? data.fileName : "",
//                 reviewStatus:
//                   typeof data.reviewStatus === "string"
//                     ? data.reviewStatus
//                     : "PENDING",
//                 reviewComment:
//                   typeof data.reviewComment === "string"
//                     ? data.reviewComment
//                     : "",
//               };
//             }
//           });

//           if (!cancelled) setUploaded(found);
//         } catch (listError) {
//           console.error("Unable to list uploaded documents:", listError);
//         }

//         if (!cancelled) setReady(true);
//       } catch (caughtError) {
//         console.error("Unable to load document checklist:", caughtError);

//         if (!cancelled) {
//           setError("Unable to load the document checklist.");
//           setReady(true);
//         }
//       }
//     }

//     void loadDocuments();

//     return () => {
//       cancelled = true;
//     };
//   }, [router]);

//   async function submit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     setError("");

//     if (!moduleId || requirements.length === 0) {
//       setError("Application details are missing. Go back and choose a module.");
//       return;
//     }

//     const missing = requirements.filter(
//       (item) => item.required && !files[item.id] && !hasValidUpload(item.id),
//     );

//     if (missing.length > 0) {
//       setError(`Select: ${missing.map((item) => item.label).join(", ")}.`);
//       return;
//     }

//     for (const requirement of requirements) {
//       const file = files[requirement.id];

//       if (!file) continue;

//       if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
//         setError(`${requirement.label} must be 10 MB or smaller.`);
//         return;
//       }

//       if (!ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
//         setError(`${requirement.label} must be a PDF, JPG, or PNG.`);
//         return;
//       }
//     }

//     setLoading(true);

//     try {
//       const check = await loadEditableApplication();

//       if (!check.ok) {
//         router.replace(check.redirectTo);
//         return;
//       }

//       for (const requirement of requirements) {
//         const file = files[requirement.id];

//         if (!file) continue;

//         const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
//         const storagePath =
//           `vendor-documents/${check.uid}/${check.applicationId}/` +
//           `${requirement.id}/${Date.now()}_${safeName}`;

//         await uploadBytes(ref(storage, storagePath), file, {
//           contentType: file.type,
//           customMetadata: {
//             ownerUid: check.uid,
//             applicationId: check.applicationId,
//             documentType: requirement.id,
//           },
//         });

//         const documentId = `${check.applicationId}_${requirement.id}`;

//         await setDoc(
//           doc(db, "vendor_documents", documentId),
//           {
//             documentId,
//             vendorId: check.applicationId,
//             applicationId: check.applicationId,
//             ownerUid: check.uid,
//             moduleId: check.moduleId,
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
//       }

//       const submittedTypes = requirements
//         .filter((item) => files[item.id] || hasValidUpload(item.id))
//         .map((item) => item.id);

//       await setDoc(
//         doc(db, "vendors", check.applicationId),
//         {
//           onboardingStep: "FEE_PAYMENT",
//           documentsSubmitted: true,
//           documentTypesSubmitted: submittedTypes,
//           updatedAt: serverTimestamp(),
//         },
//         { merge: true },
//       );

//       router.push(ONBOARDING_ROUTES.FEE_PAYMENT);
//     } catch (caughtError) {
//       console.error("Document upload failed:", caughtError);
//       setError(
//         caughtError instanceof Error
//           ? caughtError.message
//           : "Upload failed. Try again.",
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <main className="documents">
//       <div className="shell">
//         <section className="panel">
//           <div className="card">
//             <header className="brand">
//               <img src={LOGO_SRC} alt="JUOne Vendor" className="cardLogo" />
//               <span className="brandText">Partner Portal</span>
//             </header>

//             {!ready ? (
//               <div role="status">
//                 <p className="eyebrow">Step 5 of 6</p>
//                 <h1>Loading documents</h1>
//                 <p className="lead">Please wait a moment.</p>
//               </div>
//             ) : (
//               <>
//                 <p className="eyebrow">Step 5 of 6</p>
//                 <div className="progress" aria-hidden="true">
//                   <span style={{ width: "83.33%" }} />
//                 </div>

//                 <h1>Upload documents</h1>
//                 <p className="lead">
//                   {MODULE_LABELS[moduleId] ?? "This"} application. JuERP reviews
//                   these files after the registration payment. The app does not
//                   check them with a government API.
//                 </p>

//                 <form onSubmit={submit}>
//                   {requirements.map((item) => {
//                     const found = uploaded[item.id];
//                     const rejected = found?.reviewStatus === "REJECTED";
//                     const alreadyUploaded = hasValidUpload(item.id);
//                     const selectedFile = files[item.id];

//                     const tileState = selectedFile
//                       ? "selected"
//                       : alreadyUploaded
//                         ? "done"
//                         : rejected
//                           ? "rejected"
//                           : "empty";

//                     return (
//                       <div className="field" key={item.id}>
//                         <span className="fieldLabel">
//                           {item.label}
//                           {item.required ? " *" : " (optional)"}
//                         </span>

//                         <label
//                           htmlFor={item.id}
//                           className={`drop ${tileState}${loading ? " busy" : ""}`}
//                         >
//                           <span className="dropIcon" aria-hidden="true">
//                             {tileState === "done"
//                               ? "✓"
//                               : tileState === "selected"
//                                 ? "📄"
//                                 : tileState === "rejected"
//                                   ? "!"
//                                   : "↑"}
//                           </span>

//                           <span className="dropText">
//                             <strong>
//                               {selectedFile
//                                 ? selectedFile.name
//                                 : alreadyUploaded
//                                   ? found.fileName
//                                   : "Choose a file"}
//                             </strong>
//                             <small>
//                               {selectedFile
//                                 ? "Selected. Choose another file to change it."
//                                 : alreadyUploaded
//                                   ? "Already uploaded. Choose a file only to replace it."
//                                   : rejected
//                                     ? `Rejected${found.reviewComment ? `: ${found.reviewComment}` : "."} Upload a new file.`
//                                     : "PDF, JPG, or PNG"}
//                             </small>
//                           </span>

//                           <span className="dropAction">
//                             {selectedFile || alreadyUploaded
//                               ? "Replace"
//                               : "Browse"}
//                           </span>
//                         </label>

//                         <input
//                           id={item.id}
//                           className="srOnly"
//                           type="file"
//                           accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
//                           required={item.required && !alreadyUploaded}
//                           disabled={loading}
//                           onChange={(event) => {
//                             const file = event.target.files?.[0];
//                             setFiles((current) => {
//                               const next = { ...current };
//                               if (file) next[item.id] = file;
//                               else delete next[item.id];
//                               return next;
//                             });
//                             setError("");
//                           }}
//                         />
//                       </div>
//                     );
//                   })}

//                   <p className="note">PDF, JPG, or PNG. 10 MB each.</p>

//                   {error ? (
//                     <p className="message error" role="alert">
//                       {error}
//                     </p>
//                   ) : null}

//                   <button
//                     type="submit"
//                     className="submit"
//                     disabled={loading || requirements.length === 0}
//                   >
//                     {loading ? "Uploading..." : "Continue to payment"}
//                   </button>

//                   <button
//                     type="button"
//                     className="back"
//                     onClick={() => router.push(ONBOARDING_ROUTES.BANKING)}
//                     disabled={loading}
//                   >
//                     <span aria-hidden="true">←</span> Back to bank details
//                   </button>
//                 </form>
//               </>
//             )}
//           </div>
//         </section>
//       </div>

//       <style jsx>{`
//         /* ---------- page background (navy + orange slope) ---------- */
//         .documents {
//           position: fixed;
//           inset: 0;
//           z-index: 100;
//           overflow-y: auto;
//           color: #07152d;
//           font-family: Inter, Poppins, Arial, Helvetica, sans-serif;
//           background:
//             radial-gradient(circle at 5% 8%, rgba(244, 119, 25, 0.45), transparent 32%),
//             radial-gradient(circle at 95% 95%, rgba(10, 92, 255, 0.4), transparent 40%),
//             #07152d;
//         }

//         .documents::after {
//           content: "";
//           position: fixed;
//           z-index: 0;
//           left: -10%;
//           bottom: -90px;
//           width: 120%;
//           height: 190px;
//           border-radius: 50% 50% 0 0;
//           background: linear-gradient(135deg, #f47719, #f9a04b);
//           transform: rotate(-3deg);
//           pointer-events: none;
//         }

//         /* ---------- centered layout ---------- */
//         .shell {
//           position: relative;
//           z-index: 1;
//           display: grid;
//           place-items: center;
//           min-height: 100vh;
//           padding: 0 clamp(16px, 4vw, 48px);
//         }

//         .panel {
//           display: grid;
//           width: 100%;
//           place-items: center;
//           padding: 32px 0;
//         }

//         .card {
//           width: 100%;
//           max-width: 560px;
//           padding: 32px 30px 28px;
//           border: 1px solid #efe7df;
//           border-radius: 20px;
//           background: #ffffff;
//           box-shadow: 0 16px 40px rgba(7, 21, 45, 0.08);
//         }

//         .brand {
//           display: flex;
//           flex-direction: column;
//           align-items: center;
//           gap: 8px;
//           margin-bottom: 22px;
//         }

//         .cardLogo {
//           display: block;
//           width: 84px;
//           height: 84px;
//           border-radius: 20px;
//           object-fit: cover;
//           box-shadow: 0 8px 20px rgba(7, 21, 45, 0.2);
//         }

//         .brandText {
//           color: #07152d;
//           font-size: 15px;
//           font-weight: 600;
//         }

//         .eyebrow {
//           display: inline-block;
//           margin: 0 0 10px;
//           padding: 5px 12px;
//           border: 1px solid #fcd9b8;
//           border-radius: 999px;
//           background: #fff1e6;
//           color: #d96510;
//           font-size: 12px;
//           font-weight: 700;
//           letter-spacing: 0.04em;
//           text-transform: uppercase;
//         }

//         .progress {
//           height: 4px;
//           margin: 0 0 16px;
//           overflow: hidden;
//           border-radius: 999px;
//           background: #f1f5f9;
//         }

//         .progress span {
//           display: block;
//           height: 100%;
//           border-radius: 999px;
//           background: linear-gradient(135deg, #ff8a00, #f4601a);
//         }

//         h1 {
//           margin: 0;
//           font-size: 28px;
//           font-weight: 800;
//           line-height: 1.2;
//           letter-spacing: -0.02em;
//         }

//         .lead {
//           margin: 8px 0 22px;
//           color: #64748b;
//           font-size: 14px;
//           line-height: 1.5;
//         }

//         /* ---------- file tiles ---------- */
//         .field {
//           position: relative;
//           margin-bottom: 14px;
//         }

//         .fieldLabel {
//           display: block;
//           margin-bottom: 8px;
//           font-size: 13px;
//           font-weight: 700;
//         }

//         .drop {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           padding: 12px 14px;
//           border: 1.5px dashed #cbd5e1;
//           border-radius: 12px;
//           background: #ffffff;
//           cursor: pointer;
//           transition:
//             border-color 160ms ease,
//             background 160ms ease,
//             box-shadow 160ms ease;
//         }

//         .drop:hover {
//           border-color: #f47719;
//           background: #fffaf6;
//         }

//         .drop.busy {
//           opacity: 0.6;
//           cursor: not-allowed;
//         }

//         .dropIcon {
//           display: grid;
//           width: 40px;
//           height: 40px;
//           flex: 0 0 40px;
//           place-items: center;
//           border-radius: 10px;
//           background: #fff1e6;
//           color: #d96510;
//           font-size: 18px;
//           font-weight: 800;
//         }

//         .dropText {
//           display: flex;
//           min-width: 0;
//           flex: 1;
//           flex-direction: column;
//           gap: 2px;
//         }

//         .dropText strong {
//           overflow: hidden;
//           color: #07152d;
//           font-size: 14px;
//           font-weight: 700;
//           text-overflow: ellipsis;
//           white-space: nowrap;
//         }

//         .dropText small {
//           color: #64748b;
//           font-size: 12px;
//           line-height: 1.4;
//         }

//         .dropAction {
//           flex: 0 0 auto;
//           padding: 7px 12px;
//           border: 1px solid #fcd9b8;
//           border-radius: 999px;
//           background: #fff1e6;
//           color: #d96510;
//           font-size: 12px;
//           font-weight: 700;
//         }

//         .drop.selected {
//           border-style: solid;
//           border-color: #f47719;
//           background: #fff9f3;
//         }

//         .drop.done {
//           border-style: solid;
//           border-color: #bbf7d0;
//           background: #f0fdf4;
//         }

//         .drop.done .dropIcon {
//           background: #dcfce7;
//           color: #166534;
//         }

//         .drop.rejected {
//           border-style: solid;
//           border-color: #fecaca;
//           background: #fef2f2;
//         }

//         .drop.rejected .dropIcon {
//           background: #fee2e2;
//           color: #b91c1c;
//         }

//         .drop.rejected .dropText small {
//           color: #b91c1c;
//         }

//         /* Visually hidden but still focusable, so keyboard use and the
//            browser's "required" check keep working. */
//         .srOnly {
//           position: absolute;
//           width: 1px;
//           height: 1px;
//           margin: -1px;
//           padding: 0;
//           overflow: hidden;
//           border: 0;
//           clip: rect(0, 0, 0, 0);
//           white-space: nowrap;
//         }

//         .field:focus-within .drop {
//           border-color: #f47719;
//           box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.18);
//         }

//         .note {
//           margin: 4px 0 0;
//           color: #64748b;
//           font-size: 12px;
//         }

//         .message {
//           margin: 12px 0 0;
//           padding: 10px 12px;
//           border-radius: 8px;
//           font-size: 13px;
//           line-height: 1.45;
//         }

//         .error {
//           background: #fef2f2;
//           color: #b91c1c;
//         }

//         .submit {
//           width: 100%;
//           min-height: 50px;
//           margin-top: 16px;
//           padding: 13px 16px;
//           border: 0;
//           border-radius: 12px;
//           background: linear-gradient(135deg, #ff8a00, #f4601a);
//           color: #ffffff;
//           font: inherit;
//           font-size: 15px;
//           font-weight: 700;
//           cursor: pointer;
//           box-shadow: 0 8px 18px rgba(244, 119, 25, 0.3);
//         }

//         .back {
//           display: block;
//           margin: 14px auto 0;
//           padding: 6px 8px;
//           border: 0;
//           background: transparent;
//           color: #d96510;
//           font: inherit;
//           font-size: 13px;
//           font-weight: 700;
//           cursor: pointer;
//         }

//         .submit:disabled,
//         .back:disabled {
//           opacity: 0.6;
//           cursor: not-allowed;
//         }

//         /* ---------- mobile ---------- */
//         @media (max-width: 900px) {
//           .documents {
//             background: #fff9f3;
//           }

//           .documents::after {
//             display: none;
//           }

//           .shell {
//             display: block;
//             padding: 0;
//           }

//           .panel {
//             align-items: start;
//             min-height: 100vh;
//             padding: max(24px, env(safe-area-inset-top)) 16px
//               max(24px, env(safe-area-inset-bottom));
//           }

//           .card {
//             max-width: 560px;
//             padding: 8px 4px 16px;
//             border: 0;
//             background: transparent;
//             box-shadow: none;
//           }

//           .cardLogo {
//             width: 76px;
//             height: 76px;
//           }

//           h1 {
//             font-size: 26px;
//           }
//         }
//       `}</style>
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
  runTransaction,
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
import { loadEditableApplication, rememberApplication } from "@/lib/onboarding/flow";
import { loadDraft, saveDraft } from "@/lib/onboarding/draft";

const LOGO_SRC = "/logo.png";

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
          if (!result.applicationId) {
            if (!cancelled) setReady(true);
            return;
          }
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
      const user = (await import("firebase/auth")).getAuth().currentUser;
      const draft = loadDraft();
      const uid = check.ok ? check.uid : user?.uid ?? "";
      const moduleIdForSave = check.ok ? check.moduleId : draft?.moduleId ?? "";
      if (!uid || !moduleIdForSave) {
        router.replace(ONBOARDING_ROUTES.MODULES);
        return;
      }

      let applicationId = check.ok ? check.applicationId : "";
      const uploadedPaths: Record<string, string> = { ...(draft?.documents ?? {}) };

      for (const requirement of requirements) {
        const file = files[requirement.id];
        if (!file) continue;
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const storagePath =
          `vendor-documents/${uid}/draft/${requirement.id}/${Date.now()}_${safeName}`;
        await uploadBytes(ref(storage, storagePath), file, {
          contentType: file.type,
          customMetadata: { ownerUid: uid, documentType: requirement.id },
        });
        uploadedPaths[requirement.id] = storagePath;
      }
      saveDraft({ documents: uploadedPaths, moduleId: moduleIdForSave });

      if (!applicationId) {
        const counterRef = doc(db, "counters", "vendors");
        applicationId = await runTransaction(db, async (tx) => {
          const snap = await tx.get(counterRef);
          const next = Number(snap.data()?.next ?? 10000) + 1;
          tx.set(counterRef, { next }, { merge: true });
          return `VEN-${next}`;
        });
        rememberApplication(applicationId, moduleIdForSave);
      }

      for (const [documentType, storagePath] of Object.entries(uploadedPaths)) {
        const documentId = `${applicationId}_${documentType}`;
        await setDoc(
          doc(db, "vendor_documents", documentId),
          {
            documentId,
            vendorId: applicationId,
            applicationId,
            ownerUid: uid,
            moduleId: moduleIdForSave,
            documentType,
            storagePath,
            reviewStatus: "PENDING",
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
      }

      await setDoc(
        doc(db, "vendors", applicationId),
        {
          vendorId: applicationId,
          ownerUid: uid,
          selectedModule: moduleIdForSave,
          vendorStatus: "DRAFT",
          onboardingStep: "FEE_PAYMENT",
          documentsSubmitted: true,
          documentTypesSubmitted: Object.keys(uploadedPaths),
          ...draft,
          updatedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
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

  return (
    <main className="documents">
      <div className="shell">
        <section className="panel">
          <div className="card">
            <header className="brand">
              <img src={LOGO_SRC} alt="JUOne Vendor" className="cardLogo" />
              <span className="brandText">Partner Portal</span>
            </header>

            {!ready ? (
              <div role="status">
                <p className="eyebrow">Step 5 of 6</p>
                <h1>Loading documents</h1>
                <p className="lead">Please wait a moment.</p>
              </div>
            ) : (
              <>
                <p className="eyebrow">Step 5 of 6</p>
                <div className="progress" aria-hidden="true">
                  <span style={{ width: "83.33%" }} />
                </div>

                <h1>Upload documents</h1>
                <p className="lead">
                  {MODULE_LABELS[moduleId] ?? "This"} application. JuERP reviews
                  these files after the registration payment. The app does not
                  check them with a government API.
                </p>

                <form onSubmit={submit}>
                  {requirements.map((item) => {
                    const found = uploaded[item.id];
                    const rejected = found?.reviewStatus === "REJECTED";
                    const alreadyUploaded = hasValidUpload(item.id);
                    const selectedFile = files[item.id];

                    const tileState = selectedFile
                      ? "selected"
                      : alreadyUploaded
                        ? "done"
                        : rejected
                          ? "rejected"
                          : "empty";

                    return (
                      <div className="field" key={item.id}>
                        <span className="fieldLabel">
                          {item.label}
                          {item.required ? " *" : " (optional)"}
                        </span>

                        <label
                          htmlFor={item.id}
                          className={`drop ${tileState}${loading ? " busy" : ""}`}
                        >
                          <span className="dropIcon" aria-hidden="true">
                            {tileState === "done"
                              ? "✓"
                              : tileState === "selected"
                                ? "📄"
                                : tileState === "rejected"
                                  ? "!"
                                  : "↑"}
                          </span>

                          <span className="dropText">
                            <strong>
                              {selectedFile
                                ? selectedFile.name
                                : alreadyUploaded
                                  ? found.fileName
                                  : "Choose a file"}
                            </strong>
                            <small>
                              {selectedFile
                                ? "Selected. Choose another file to change it."
                                : alreadyUploaded
                                  ? "Already uploaded. Choose a file only to replace it."
                                  : rejected
                                    ? `Rejected${found.reviewComment ? `: ${found.reviewComment}` : "."} Upload a new file.`
                                    : "PDF, JPG, or PNG"}
                            </small>
                          </span>

                          <span className="dropAction">
                            {selectedFile || alreadyUploaded
                              ? "Replace"
                              : "Browse"}
                          </span>
                        </label>

                        <input
                          id={item.id}
                          className="srOnly"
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
                      </div>
                    );
                  })}

                  <p className="note">PDF, JPG, or PNG. 10 MB each.</p>

                  {error ? (
                    <p className="message error" role="alert">
                      {error}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    className="submit"
                    disabled={loading || requirements.length === 0}
                  >
                    {loading ? "Uploading..." : "Continue to payment"}
                  </button>

                  <button
                    type="button"
                    className="back"
                    onClick={() => router.push(ONBOARDING_ROUTES.BANKING)}
                    disabled={loading}
                  >
                    <span aria-hidden="true">←</span> Back to bank details
                  </button>
                </form>
              </>
            )}
          </div>
        </section>
      </div>

      <style jsx>{`
        /* ---------- page background (navy + orange slope) ---------- */
        .documents {
          position: fixed;
          inset: 0;
          z-index: 100;
          overflow-y: auto;
          color: #07152d;
          font-family: Inter, Poppins, Arial, Helvetica, sans-serif;
          background:
            radial-gradient(circle at 5% 8%, rgba(244, 119, 25, 0.45), transparent 32%),
            radial-gradient(circle at 95% 95%, rgba(10, 92, 255, 0.4), transparent 40%),
            #07152d;
        }

        .documents::after {
          content: "";
          position: fixed;
          z-index: 0;
          left: -10%;
          bottom: -90px;
          width: 120%;
          height: 190px;
          border-radius: 50% 50% 0 0;
          background: linear-gradient(135deg, #f47719, #f9a04b);
          transform: rotate(-3deg);
          pointer-events: none;
        }

        /* ---------- centered layout ---------- */
        .shell {
          position: relative;
          z-index: 1;
          display: grid;
          place-items: center;
          min-height: 100vh;
          padding: 0 clamp(16px, 4vw, 48px);
        }

        .panel {
          display: grid;
          width: 100%;
          place-items: center;
          padding: 32px 0;
        }

        .card {
          width: 100%;
          max-width: 560px;
          padding: 32px 30px 28px;
          border: 1px solid #efe7df;
          border-radius: 20px;
          background: #ffffff;
          box-shadow: 0 16px 40px rgba(7, 21, 45, 0.08);
        }

        .brand {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          margin-bottom: 22px;
        }

        .cardLogo {
          display: block;
          width: 84px;
          height: 84px;
          border-radius: 20px;
          object-fit: cover;
          box-shadow: 0 8px 20px rgba(7, 21, 45, 0.2);
        }

        .brandText {
          color: #07152d;
          font-size: 15px;
          font-weight: 600;
        }

        .eyebrow {
          display: inline-block;
          margin: 0 0 10px;
          padding: 5px 12px;
          border: 1px solid #fcd9b8;
          border-radius: 999px;
          background: #fff1e6;
          color: #d96510;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        .progress {
          height: 4px;
          margin: 0 0 16px;
          overflow: hidden;
          border-radius: 999px;
          background: #f1f5f9;
        }

        .progress span {
          display: block;
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(135deg, #ff8a00, #f4601a);
        }

        h1 {
          margin: 0;
          font-size: 28px;
          font-weight: 800;
          line-height: 1.2;
          letter-spacing: -0.02em;
        }

        .lead {
          margin: 8px 0 22px;
          color: #64748b;
          font-size: 14px;
          line-height: 1.5;
        }

        /* ---------- file tiles ---------- */
        .field {
          position: relative;
          margin-bottom: 14px;
        }

        .fieldLabel {
          display: block;
          margin-bottom: 8px;
          font-size: 13px;
          font-weight: 700;
        }

        .drop {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 14px;
          border: 1.5px dashed #cbd5e1;
          border-radius: 12px;
          background: #ffffff;
          cursor: pointer;
          transition:
            border-color 160ms ease,
            background 160ms ease,
            box-shadow 160ms ease;
        }

        .drop:hover {
          border-color: #f47719;
          background: #fffaf6;
        }

        .drop.busy {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .dropIcon {
          display: grid;
          width: 40px;
          height: 40px;
          flex: 0 0 40px;
          place-items: center;
          border-radius: 10px;
          background: #fff1e6;
          color: #d96510;
          font-size: 18px;
          font-weight: 800;
        }

        .dropText {
          display: flex;
          min-width: 0;
          flex: 1;
          flex-direction: column;
          gap: 2px;
        }

        .dropText strong {
          overflow: hidden;
          color: #07152d;
          font-size: 14px;
          font-weight: 700;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .dropText small {
          color: #64748b;
          font-size: 12px;
          line-height: 1.4;
        }

        .dropAction {
          flex: 0 0 auto;
          padding: 7px 12px;
          border: 1px solid #fcd9b8;
          border-radius: 999px;
          background: #fff1e6;
          color: #d96510;
          font-size: 12px;
          font-weight: 700;
        }

        .drop.selected {
          border-style: solid;
          border-color: #f47719;
          background: #fff9f3;
        }

        .drop.done {
          border-style: solid;
          border-color: #bbf7d0;
          background: #f0fdf4;
        }

        .drop.done .dropIcon {
          background: #dcfce7;
          color: #166534;
        }

        .drop.rejected {
          border-style: solid;
          border-color: #fecaca;
          background: #fef2f2;
        }

        .drop.rejected .dropIcon {
          background: #fee2e2;
          color: #b91c1c;
        }

        .drop.rejected .dropText small {
          color: #b91c1c;
        }

        /* Visually hidden but still focusable, so keyboard use and the
           browser's "required" check keep working. */
        .srOnly {
          position: absolute;
          width: 1px;
          height: 1px;
          margin: -1px;
          padding: 0;
          overflow: hidden;
          border: 0;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
        }

        .field:focus-within .drop {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.18);
        }

        .note {
          margin: 4px 0 0;
          color: #64748b;
          font-size: 12px;
        }

        .message {
          margin: 12px 0 0;
          padding: 10px 12px;
          border-radius: 8px;
          font-size: 13px;
          line-height: 1.45;
        }

        .error {
          background: #fef2f2;
          color: #b91c1c;
        }

        .submit {
          width: 100%;
          min-height: 50px;
          margin-top: 16px;
          padding: 13px 16px;
          border: 0;
          border-radius: 12px;
          background: linear-gradient(135deg, #ff8a00, #f4601a);
          color: #ffffff;
          font: inherit;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 8px 18px rgba(244, 119, 25, 0.3);
        }

        .back {
          display: block;
          margin: 14px auto 0;
          padding: 6px 8px;
          border: 0;
          background: transparent;
          color: #d96510;
          font: inherit;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .submit:disabled,
        .back:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* ---------- mobile ---------- */
        @media (max-width: 900px) {
          .documents {
            background: #fff9f3;
          }

          .documents::after {
            display: none;
          }

          .shell {
            display: block;
            padding: 0;
          }

          .panel {
            align-items: start;
            min-height: 100vh;
            padding: max(24px, env(safe-area-inset-top)) 16px
              max(24px, env(safe-area-inset-bottom));
          }

          .card {
            max-width: 560px;
            padding: 8px 4px 16px;
            border: 0;
            background: transparent;
            box-shadow: none;
          }

          .cardLogo {
            width: 76px;
            height: 76px;
          }

          h1 {
            font-size: 26px;
          }
        }
      `}</style>
    </main>
  );
}