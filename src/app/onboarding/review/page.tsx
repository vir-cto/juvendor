
// "use client";

// import { useEffect, useState, type ReactNode } from "react";
// import { useRouter } from "next/navigation";
// import { collection, getDocs, query, where } from "firebase/firestore";

// import { auth, db } from "@/lib/firebase/config";
// import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
// import { getDocumentRequirements } from "@/lib/constants/documents";
// import {
//   SESSION_KEYS,
//   loadEditableApplication,
//   type ApplicationData,
// } from "@/lib/onboarding/flow";

// const LOGO_SRC = "/logo.png";

// type SubmissionResponse = {
//   error?: string;
//   message?: string;
// };

// type DocumentRow = {
//   id: string;
//   label: string;
//   required: boolean;
//   state: "Uploaded" | "Rejected" | "Missing" | "Not uploaded";
// };

// type Row = { label: string; value: string; tone?: "good" | "bad" | "muted" };

// type Section = { title: string; editRoute?: string; rows: Row[] };

// function display(value: unknown): string {
//   return typeof value === "string" && value.trim() ? value : "Not provided";
// }

// function hasId(value: unknown): boolean {
//   return typeof value === "string" && value.trim().length > 0;
// }

// function documentTone(state: DocumentRow["state"]): Row["tone"] {
//   if (state === "Uploaded") return "good";
//   if (state === "Not uploaded") return "muted";
//   return "bad";
// }

// export default function ReviewApplicationPage() {
//   const router = useRouter();

//   const [applicationId, setApplicationId] = useState("");
//   const [data, setData] = useState<ApplicationData | null>(null);
//   const [documentRows, setDocumentRows] = useState<DocumentRow[]>([]);
//   const [confirmed, setConfirmed] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [ready, setReady] = useState(false);
//   const [error, setError] = useState("");

//   const missingRequired = documentRows.some(
//     (row) => row.required && (row.state === "Missing" || row.state === "Rejected"),
//   );

//   // Computed before the early return below so submitApplication() can read it
//   // on every render.
//   const placeReady =
//     typeof data?.stateId === "string" &&
//     data.stateId.length > 0 &&
//     typeof data.districtId === "string" &&
//     typeof data.cityId === "string" &&
//     typeof data.latitude === "number" &&
//     typeof data.longitude === "number";

//   useEffect(() => {
//     let cancelled = false;

//     async function loadApplication() {
//       try {
//         const result = await loadEditableApplication();
//         if (cancelled) return;
//         if (!result.ok) {
//           router.replace(result.redirectTo);
//           return;
//         }

//         const requirements = getDocumentRequirements(result.moduleId) ?? [];
//         const states: Record<string, string> = {};

//         try {
//           const snapshot = await getDocs(
//             query(
//               collection(db, "vendor_documents"),
//               where("applicationId", "==", result.applicationId),
//               where("ownerUid", "==", result.uid),
//             ),
//           );
//           snapshot.docs.forEach((item) => {
//             const docData = item.data();
//             if (typeof docData.documentType === "string") {
//               states[docData.documentType] =
//                 typeof docData.reviewStatus === "string" ? docData.reviewStatus : "PENDING";
//             }
//           });
//         } catch (listError) {
//           console.error("Unable to list uploaded documents:", listError);
//         }

//         const rows: DocumentRow[] = requirements.map((item) => {
//           const status = states[item.id];
//           let state: DocumentRow["state"];
//           if (!status) state = item.required ? "Missing" : "Not uploaded";
//           else if (status === "REJECTED") state = "Rejected";
//           else state = "Uploaded";
//           return { id: item.id, label: item.label, required: item.required, state };
//         });

//         if (cancelled) return;
//         setApplicationId(result.applicationId);
//         setData(result.data);
//         setDocumentRows(rows);
//         setReady(true);
//       } catch (err) {
//         console.error("Unable to load application for review:", err);
//         if (!cancelled) {
//           setError("Unable to load your application for review.");
//           setReady(true);
//         }
//       }
//     }

//     void loadApplication();
//     return () => {
//       cancelled = true;
//     };
//   }, [router]);

//   async function submitApplication() {
//     setError("");

//     if (!confirmed) {
//       setError("Please confirm that the application details are accurate.");
//       return;
//     }
//     if (!data || !applicationId) {
//       setError("Application data is not available.");
//       return;
//     }
//     if (missingRequired) {
//       setError("Upload all required documents before submitting.");
//       return;
//     }
//     if (!placeReady) {
//       setError("Choose the ERP state, district, city, and PIN code, then drop the store pin on the map.");
//       return;
//     }
//     if (loading) return;

//     setLoading(true);
//     try {
//       const check = await loadEditableApplication();
//       if (!check.ok) {
//         router.replace(check.redirectTo);
//         return;
//       }
//       const user = auth.currentUser;
//       if (!user) {
//         router.replace("/login");
//         return;
//       }

//       const feeWaived = check.data.joiningFeeStatus === "WAIVED";
//       const paymentOrderId = feeWaived
//         ? ""
//         : sessionStorage.getItem(SESSION_KEYS.paymentOrderId) ||
//           (typeof check.data.joiningFeeOrderId === "string" ? check.data.joiningFeeOrderId : "");

//       if (!feeWaived && !paymentOrderId.trim()) {
//         setError("Please complete the joining-fee step first.");
//         return;
//       }

//       const response = await fetch("/api/vendors/submit-onboarding", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${await user.getIdToken()}`,
//         },
//         body: JSON.stringify({
//           applicationId: check.applicationId,
//           paymentOrderId,
//         }),
//       });

//       const result = (await response.json().catch(() => ({}))) as SubmissionResponse;
//       if (!response.ok) {
//         throw new Error(result.error ?? result.message ?? "Application submission failed.");
//       }
//       router.push(ONBOARDING_ROUTES.APPLICATION_STATUS);
//     } catch (err) {
//       console.error("Unable to submit vendor application:", err);
//       setError(err instanceof Error ? err.message : "Unable to submit your application.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   const header = (
//     <header className="brand">
//       <img src={LOGO_SRC} alt="JUOne Vendor" className="cardLogo" />
//       <span className="brandText">Partner Portal</span>
//     </header>
//   );

//   let body: ReactNode;

//   if (!ready || !data) {
//     body = (
//       <div role="status">
//         <p className="eyebrow">Final step</p>
//         {error ? (
//           <>
//             <p className="message error" role="alert">
//               {error}
//             </p>
//             <button
//               className="submit"
//               type="button"
//               onClick={() => router.push(ONBOARDING_ROUTES.APPLICATION_STATUS)}
//             >
//               View application status
//             </button>
//           </>
//         ) : (
//           <>
//             <h1>Loading application</h1>
//             <p className="lead">Please wait a moment.</p>
//           </>
//         )}
//       </div>
//     );
//   } else {
//     const hasPin = typeof data.latitude === "number" && typeof data.longitude === "number";

//     const sections: Section[] = [
//       {
//         title: "Profile",
//         editRoute: ONBOARDING_ROUTES.PROFILE,
//         rows: [
//           { label: "Module", value: display(data.selectedModule) },
//           { label: "Vendor name", value: display(data.fullName) },
//           { label: "Phone", value: display(data.phone) },
//           { label: "Email", value: display(data.email) },
//         ],
//       },
//       {
//         title: "Business",
//         editRoute: ONBOARDING_ROUTES.BUSINESS,
//         rows: [
//           { label: "Business name", value: display(data.businessName) },
//           { label: "Business type", value: display(data.businessType) },
//           { label: "Address", value: display(data.address) },
//           { label: "State", value: display(data.stateName) },
//           { label: "City", value: display(data.city) },
//           { label: "PIN code", value: display(data.pincode) },
//           {
//             label: "Location pin",
//             value: hasPin ? `${data.latitude}, ${data.longitude}` : "Not set",
//             tone: hasPin ? undefined : "bad",
//           },
//           ...(Array.isArray(data.servicePincodes) && data.servicePincodes.length > 0
//             ? [{ label: "Service PIN codes", value: data.servicePincodes.join(", ") }]
//             : []),
//         ],
//       },
//       {
//         title: "Bank account",
//         editRoute: ONBOARDING_ROUTES.BANKING,
//         rows: [
//           { label: "Account holder", value: display(data.bankAccountHolder) },
//           { label: "Bank name", value: display(data.bankName) },
//           { label: "IFSC", value: display(data.bankIfsc) },
//           {
//             label: "Account ending",
//             value: data.bankAccountLast4
//               ? `•••• ${String(data.bankAccountLast4)}`
//               : "Not provided",
//           },
//         ],
//       },
//       {
//         title: "Documents and fee",
//         editRoute: ONBOARDING_ROUTES.DOCUMENTS,
//         rows: [
//           {
//             label: "Registration fee",
//             value:
//               data.joiningFeeStatus === "PAID"
//                 ? "Paid"
//                 : data.joiningFeeStatus === "WAIVED"
//                   ? "No fee for this module"
//                   : "Confirmed when you submit",
//           },
//           ...documentRows.map((row) => ({
//             label: row.label,
//             value: row.state,
//             tone: documentTone(row.state),
//           })),
//         ],
//       },
//     ];

//     body = (
//       <>
//         <p className="eyebrow">Final step</p>
//         <div className="progress" aria-hidden="true">
//           <span style={{ width: "100%" }} />
//         </div>

//         <h1>Review your application</h1>
//         <p className="lead">
//           Check the details below before submitting your application to JuERP.
//         </p>

//         {sections.map((section) => (
//           <section className="group" key={section.title}>
//             <div className="groupHead">
//               <h2>{section.title}</h2>
//               {section.editRoute ? (
//                 <button
//                   type="button"
//                   className="edit"
//                   onClick={() => router.push(section.editRoute as string)}
//                   disabled={loading}
//                 >
//                   Edit
//                 </button>
//               ) : null}
//             </div>

//             <div className="rows">
//               {section.rows.map((row) => (
//                 <div className="rowItem" key={`${section.title}-${row.label}`}>
//                   <span className="rowLabel">{row.label}</span>
//                   <strong className={row.tone ? `rowValue ${row.tone}` : "rowValue"}>
//                     {row.value}
//                   </strong>
//                 </div>
//               ))}
//             </div>
//           </section>
//         ))}

//         {!placeReady ? (
//           <div className="message error" role="alert">
//             <p>
//               Set the ERP state, district, city, PIN code, and drop the store pin
//               before submitting.
//             </p>
//             <button
//               type="button"
//               className="fix"
//               onClick={() => router.push(ONBOARDING_ROUTES.BUSINESS)}
//             >
//               Go to business details
//             </button>
//           </div>
//         ) : null}

//         {missingRequired ? (
//           <div className="message error" role="alert">
//             <p>Some required documents are missing or were rejected.</p>
//             <button
//               type="button"
//               className="fix"
//               onClick={() => router.push(ONBOARDING_ROUTES.DOCUMENTS)}
//             >
//               Go to documents
//             </button>
//           </div>
//         ) : null}

//         <label className="confirm">
//           <input
//             type="checkbox"
//             checked={confirmed}
//             onChange={(event) => setConfirmed(event.target.checked)}
//           />
//           <span>
//             I confirm that the details I provided are accurate and that JuERP may
//             review my application and uploaded documents.
//           </span>
//         </label>

//         {error ? (
//           <p className="message error" role="alert">
//             {error}
//           </p>
//         ) : null}

//         <button
//           className="submit"
//           type="button"
//           onClick={submitApplication}
//           disabled={loading || !confirmed || missingRequired || !placeReady}
//         >
//           {loading ? "Submitting application..." : "Submit for JuERP review"}
//         </button>

//         <p className="note">
//           Submission does not activate your account. Access to the selected module
//           remains restricted until an authorized JuERP administrator approves it.
//         </p>
//       </>
//     );
//   }

//   return (
//     <main className="review">
//       <div className="shell">
//         <section className="panel">
//           <div className="card">
//             {header}
//             {body}
//           </div>
//         </section>
//       </div>

//       <style jsx>{`
//         /* ---------- page background (navy + orange slope) ---------- */
//         .review {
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

//         .review::after {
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
//           max-width: 680px;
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

//         /* ---------- summary sections ---------- */
//         .group {
//           margin-bottom: 16px;
//           overflow: hidden;
//           border: 1px solid #e2e8f0;
//           border-radius: 14px;
//         }

//         .groupHead {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           padding: 10px 14px;
//           border-bottom: 1px solid #e2e8f0;
//           background: #fff9f3;
//         }

//         h2 {
//           margin: 0;
//           color: #d96510;
//           font-size: 13px;
//           font-weight: 800;
//         }

//         .edit {
//           padding: 5px 12px;
//           border: 1px solid #fcd9b8;
//           border-radius: 999px;
//           background: #ffffff;
//           color: #d96510;
//           font: inherit;
//           font-size: 12px;
//           font-weight: 700;
//           cursor: pointer;
//         }

//         .edit:disabled {
//           opacity: 0.6;
//           cursor: not-allowed;
//         }

//         .rowItem {
//           display: grid;
//           grid-template-columns: minmax(110px, 0.8fr) minmax(0, 1.2fr);
//           gap: 12px;
//           padding: 11px 14px;
//           border-bottom: 1px solid #f1f5f9;
//         }

//         .rowItem:last-child {
//           border-bottom: 0;
//         }

//         .rowLabel {
//           color: #64748b;
//           font-size: 13px;
//         }

//         .rowValue {
//           overflow-wrap: anywhere;
//           color: #07152d;
//           font-size: 13px;
//           font-weight: 700;
//         }

//         .rowValue.good {
//           color: #166534;
//         }

//         .rowValue.bad {
//           color: #b91c1c;
//         }

//         .rowValue.muted {
//           color: #94a3b8;
//           font-weight: 600;
//         }

//         /* ---------- alerts, confirm, submit ---------- */
//         .message {
//           margin: 14px 0 0;
//           padding: 10px 12px;
//           border-radius: 8px;
//           font-size: 13px;
//           line-height: 1.45;
//         }

//         .message p {
//           margin: 0;
//         }

//         .error {
//           background: #fef2f2;
//           color: #b91c1c;
//         }

//         .fix {
//           margin-top: 8px;
//           padding: 6px 12px;
//           border: 1px solid #fecaca;
//           border-radius: 999px;
//           background: #ffffff;
//           color: #b91c1c;
//           font: inherit;
//           font-size: 12px;
//           font-weight: 700;
//           cursor: pointer;
//         }

//         .confirm {
//           display: flex;
//           align-items: flex-start;
//           gap: 10px;
//           margin: 20px 0 0;
//           color: #475569;
//           font-size: 13px;
//           line-height: 1.5;
//           cursor: pointer;
//         }

//         .confirm input {
//           flex: 0 0 auto;
//           width: 18px;
//           height: 18px;
//           margin: 1px 0 0;
//           accent-color: #f47719;
//           cursor: pointer;
//         }

//         .submit {
//           width: 100%;
//           min-height: 50px;
//           margin-top: 18px;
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

//         .submit:disabled {
//           opacity: 0.55;
//           cursor: not-allowed;
//         }

//         .note {
//           margin: 16px 0 0;
//           padding: 11px 13px;
//           border: 1px solid #ffedd5;
//           border-radius: 10px;
//           background: #fffaf6;
//           color: #78716c;
//           font-size: 12px;
//           line-height: 1.6;
//         }

//         /* ---------- mobile ---------- */
//         @media (max-width: 900px) {
//           .review {
//             background: #fff9f3;
//           }

//           .review::after {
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
//             max-width: 680px;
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

//           .group {
//             background: #ffffff;
//           }
//         }
//       `}</style>
//     </main>
//   );
// }

























// "use client";

// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import { collection, getDocs, query, where } from "firebase/firestore";

// import { auth, db } from "@/lib/firebase/config";
// import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
// import { getDocumentRequirements } from "@/lib/constants/documents";
// import {
//   SESSION_KEYS,
//   loadEditableApplication,
//   type ApplicationData,
// } from "@/lib/onboarding/flow";

// type SubmissionResponse = {
//   error?: string;
//   message?: string;
// };

// type DocumentRow = {
//   id: string;
//   label: string;
//   required: boolean;
//   state: "Uploaded" | "Rejected" | "Missing" | "Not uploaded";
// };

// function display(value: unknown): string {
//   return typeof value === "string" && value.trim() ? value : "Not provided";
// }

// function hasId(value: unknown): boolean {
//   return typeof value === "string" && value.trim().length > 0;
// }

// export default function ReviewApplicationPage() {
//   const router = useRouter();

//   const [applicationId, setApplicationId] = useState("");
//   const [data, setData] = useState<ApplicationData | null>(null);
//   const [documentRows, setDocumentRows] = useState<DocumentRow[]>([]);
//   const [confirmed, setConfirmed] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [ready, setReady] = useState(false);
//   const [error, setError] = useState("");

//   const missingRequired = documentRows.some(
//     (row) => row.required && (row.state === "Missing" || row.state === "Rejected"),
//   );

//   useEffect(() => {
//     let cancelled = false;

//     async function loadApplication() {
//       try {
//         const result = await loadEditableApplication();
//         if (cancelled) return;
//         if (!result.ok) {
//           router.replace(result.redirectTo);
//           return;
//         }

//         const requirements = getDocumentRequirements(result.moduleId) ?? [];
//         const states: Record<string, string> = {};

//         try {
//           const snapshot = await getDocs(
//             query(
//               collection(db, "vendor_documents"),
//               where("applicationId", "==", result.applicationId),
//               where("ownerUid", "==", result.uid),
//             ),
//           );
//           snapshot.docs.forEach((item) => {
//             const docData = item.data();
//             if (typeof docData.documentType === "string") {
//               states[docData.documentType] =
//                 typeof docData.reviewStatus === "string" ? docData.reviewStatus : "PENDING";
//             }
//           });
//         } catch (listError) {
//           console.error("Unable to list uploaded documents:", listError);
//         }

//         const rows: DocumentRow[] = requirements.map((item) => {
//           const status = states[item.id];
//           let state: DocumentRow["state"];
//           if (!status) state = item.required ? "Missing" : "Not uploaded";
//           else if (status === "REJECTED") state = "Rejected";
//           else state = "Uploaded";
//           return { id: item.id, label: item.label, required: item.required, state };
//         });

//         if (cancelled) return;
//         setApplicationId(result.applicationId);
//         setData(result.data);
//         setDocumentRows(rows);
//         setReady(true);
//       } catch (err) {
//         console.error("Unable to load application for review:", err);
//         if (!cancelled) {
//           setError("Unable to load your application for review.");
//           setReady(true);
//         }
//       }
//     }

//     void loadApplication();
//     return () => {
//       cancelled = true;
//     };
//   }, [router]);

//   async function submitApplication() {
//     setError("");

//     if (!confirmed) {
//       setError("Please confirm that the application details are accurate.");
//       return;
//     }
//     if (!data || !applicationId) {
//       setError("Application data is not available.");
//       return;
//     }
//     if (missingRequired) {
//       setError("Upload all required documents before submitting.");
//       return;
//     }
//     if (!placeReady) {
//       setError("Choose the ERP state, district, city, and PIN code, then drop the store pin on the map.");
//       return;
//     }
//     if (loading) return;

//     setLoading(true);
//     try {
//       const check = await loadEditableApplication();
//       if (!check.ok) {
//         router.replace(check.redirectTo);
//         return;
//       }
//       const user = auth.currentUser;
//       if (!user) {
//         router.replace("/login");
//         return;
//       }

//       const feeWaived = check.data.joiningFeeStatus === "WAIVED";
//       const paymentOrderId = feeWaived
//         ? ""
//         : sessionStorage.getItem(SESSION_KEYS.paymentOrderId) ||
//           (typeof check.data.joiningFeeOrderId === "string" ? check.data.joiningFeeOrderId : "");

//       if (!feeWaived && !paymentOrderId.trim()) {
//         setError("Please complete the joining-fee step first.");
//         return;
//       }

//       const response = await fetch("/api/vendors/submit-onboarding", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${await user.getIdToken()}`,
//         },
//         body: JSON.stringify({
//           applicationId: check.applicationId,
//           paymentOrderId,
//         }),
//       });

//       const result = (await response.json().catch(() => ({}))) as SubmissionResponse;
//       if (!response.ok) {
//         throw new Error(result.error ?? result.message ?? "Application submission failed.");
//       }
//       router.push(ONBOARDING_ROUTES.APPLICATION_STATUS);
//     } catch (err) {
//       console.error("Unable to submit vendor application:", err);
//       setError(err instanceof Error ? err.message : "Unable to submit your application.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   if (!ready || !data) {
//     return (
//       <main className="form-page">
//         <section className="form-card">
//           {error ? (
//             <>
//               <p className="form-error" role="alert">{error}</p>
//               <button
//                 className="button button-secondary button-full"
//                 type="button"
//                 onClick={() => router.push(ONBOARDING_ROUTES.APPLICATION_STATUS)}
//               >
//                 View application status
//               </button>
//             </>
//           ) : (
//             "Loading application..."
//           )}
//         </section>
//       </main>
//     );
//   }

//   const hasPin = typeof data.latitude === "number" && typeof data.longitude === "number";
//   const placeReady =
//     typeof data.stateId === "string" &&
//     data.stateId.length > 0 &&
//     typeof data.districtId === "string" &&
//     typeof data.cityId === "string" &&
//     typeof data.latitude === "number" &&
//     typeof data.longitude === "number";

//   const rows: [string, string][] = [
//     ["Module", display(data.selectedModule)],
//     ["Vendor name", display(data.fullName)],
//     ["Phone", display(data.phone)],
//     ["Email", display(data.email)],
//     ["Business name", display(data.businessName)],
//     ["Business type", display(data.businessType)],
//     ["Address", display(data.address)],
//     ["State", display(data.stateName)],
//     ["District id", display(data.districtId)],
//     ["City", display(data.city)],
//     ["City id", display(data.cityId)],
//     ["PIN code", display(data.pincode)],
//     ["Location pin", hasPin ? `${data.latitude}, ${data.longitude}` : "Not set"],
//     ...(Array.isArray(data.servicePincodes) && data.servicePincodes.length > 0
//       ? ([["Service PIN codes", data.servicePincodes.join(", ")]] as [string, string][])
//       : []),
//     ["Bank account holder", display(data.bankAccountHolder)],
//     ["Bank name", display(data.bankName)],
//     ["IFSC", display(data.bankIfsc)],
//     ["Account ending", data.bankAccountLast4 ? `•••• ${String(data.bankAccountLast4)}` : "Not provided"],
//     [
//       "Registration fee",
//       data.joiningFeeStatus === "PAID"
//         ? "Paid"
//         : data.joiningFeeStatus === "WAIVED"
//           ? "No fee for this module"
//           : "Confirmed when you submit",
//     ],
//     ...documentRows.map((row) => [row.label, row.state] as [string, string]),
//   ];

//   return (
//     <main className="form-page">
//       <section className="form-card" style={{ maxWidth: 680 }}>
//         <span className="auth-card-kicker">FINAL STEP</span>
//         <h1>Review your application</h1>
//         <p className="form-description">
//           Check the details below before submitting your application to JuERP.
//         </p>

//         <div style={{ border: "1px solid #E8EDF3", borderRadius: 12, overflow: "hidden", marginBottom: 22 }}>
//           {rows.map(([label, value]) => (
//             <div
//               key={label}
//               style={{
//                 display: "grid",
//                 gridTemplateColumns: "minmax(120px, 0.8fr) minmax(0, 1.2fr)",
//                 gap: 12,
//                 padding: "12px 14px",
//                 borderBottom: "1px solid #E8EDF3",
//               }}
//             >
//               <span style={{ color: "#64748B", fontSize: 12 }}>{label}</span>
//               <strong style={{ overflowWrap: "anywhere", fontSize: 12, fontWeight: 700 }}>{value}</strong>
//             </div>
//           ))}
//         </div>

//         {!placeReady ? (
//           <p className="form-error" role="alert">
//             Set the ERP state, district, city, PIN code, and drop the store pin before submitting.{" "}
//             <button
//               type="button"
//               className="button button-secondary"
//               onClick={() => router.push(ONBOARDING_ROUTES.BUSINESS)}
//             >
//               Go to business details
//             </button>
//           </p>
//         ) : null}

//         {missingRequired ? (
//           <p className="form-error" role="alert">
//             Some required documents are missing or were rejected.{" "}
//             <button
//               type="button"
//               className="button button-secondary"
//               onClick={() => router.push(ONBOARDING_ROUTES.DOCUMENTS)}
//             >
//               Go to documents
//             </button>
//           </p>
//         ) : null}

//         <label style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 20, fontSize: 12, color: "#475569" }}>
//           <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
//           <span>
//             I confirm that the details I provided are accurate and that JuERP may review my application and uploaded documents.
//           </span>
//         </label>

//         {error && (
//           <p className="form-error" role="alert">{error}</p>
//         )}

//         <button
//           className="auth-submit"
//           type="button"
//           onClick={submitApplication}
//           disabled={loading || !confirmed || missingRequired || !placeReady}
//         >
//           {loading ? "Submitting application..." : "Submit for JuERP review →"}
//         </button>

//         <p className="form-help" style={{ marginTop: 16 }}>
//           Submission does not activate your account. Access to the selected module remains restricted until an authorized JuERP administrator approves it.
//         </p>
//       </section>
//     </main>
//   );
// }
















"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, getDocs, query, where } from "firebase/firestore";

import { auth, db } from "@/lib/firebase/config";
import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
import { getDocumentRequirements } from "@/lib/constants/documents";
import { clearDraft, loadDraft, type OnboardingDraft } from "@/lib/onboarding/draft";
import {
  loadEditableApplication,
  rememberApplication,
  type ApplicationData,
} from "@/lib/onboarding/flow";

type SubmissionResponse = {
  error?: string;
  message?: string;
  vendorId?: string;
};

type DocumentRow = {
  id: string;
  label: string;
  required: boolean;
  state: "Uploaded" | "Rejected" | "Missing" | "Not uploaded";
};

function display(value: unknown): string {
  return typeof value === "string" && value.trim() ? value : "Not provided";
}

function mergeDraftWithApplication(
  data: ApplicationData | null,
  draft: OnboardingDraft | null,
): ApplicationData | null {
  if (!data && !draft) return null;

  return {
    ...(data ?? {}),
    ...(draft?.moduleId ? { selectedModule: draft.moduleId } : {}),
    ...(draft?.fullName !== undefined ? { fullName: draft.fullName } : {}),
    ...(draft?.email !== undefined ? { email: draft.email } : {}),
    ...(draft?.phone !== undefined ? { phone: draft.phone } : {}),
    ...(draft?.businessName !== undefined ? { businessName: draft.businessName } : {}),
    ...(draft?.businessType !== undefined ? { businessType: draft.businessType } : {}),
    ...(draft?.address !== undefined ? { address: draft.address } : {}),
    ...(draft?.stateId !== undefined ? { stateId: draft.stateId } : {}),
    ...(draft?.stateName !== undefined ? { stateName: draft.stateName } : {}),
    ...(draft?.districtId !== undefined ? { districtId: draft.districtId } : {}),
    ...(draft?.districtName !== undefined ? { districtName: draft.districtName } : {}),
    ...(draft?.cityId !== undefined ? { cityId: draft.cityId } : {}),
    ...(draft?.cityName !== undefined ? { cityName: draft.cityName } : {}),
    ...(draft?.city !== undefined ? { city: draft.city } : {}),
    ...(draft?.pincode !== undefined ? { pincode: draft.pincode } : {}),
    ...(draft?.description !== undefined ? { description: draft.description } : {}),
    ...(draft?.latitude !== undefined ? { latitude: draft.latitude } : {}),
    ...(draft?.longitude !== undefined ? { longitude: draft.longitude } : {}),
    ...(draft?.accountHolderName !== undefined
      ? { bankAccountHolder: draft.accountHolderName }
      : {}),
    ...(draft?.bankName !== undefined ? { bankName: draft.bankName } : {}),
    ...(draft?.ifsc !== undefined ? { bankIfsc: draft.ifsc } : {}),
    ...(draft?.accountNumber !== undefined && draft.accountNumber.length >= 4
      ? { bankAccountLast4: draft.accountNumber.slice(-4) }
      : {}),
  };
}

export default function ReviewApplicationPage() {
  const router = useRouter();

  const [applicationId, setApplicationId] = useState("");
  const [data, setData] = useState<ApplicationData | null>(null);
  const [documentRows, setDocumentRows] = useState<DocumentRow[]>([]);
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  const missingRequired = documentRows.some(
    (row) => row.required && (row.state === "Missing" || row.state === "Rejected"),
  );

  useEffect(() => {
    let cancelled = false;

    async function loadApplication() {
      try {
        const draft = loadDraft();
        const result = await loadEditableApplication();
        if (cancelled) return;

        if (!result.ok && !draft?.moduleId) {
          router.replace(result.redirectTo);
          return;
        }

        const resolvedModuleId = draft?.moduleId || (result.ok ? result.moduleId : "");
        const requirements = getDocumentRequirements(resolvedModuleId) ?? [];
        const states: Record<string, string> = {};

        if (result.ok) {
          try {
            const snapshot = await getDocs(
              query(
                collection(db, "vendor_documents"),
                where("applicationId", "==", result.applicationId),
                where("ownerUid", "==", result.uid),
              ),
            );
            snapshot.docs.forEach((item) => {
              const docData = item.data();
              if (typeof docData.documentType === "string") {
                states[docData.documentType] =
                  typeof docData.reviewStatus === "string" ? docData.reviewStatus : "PENDING";
              }
            });
          } catch (listError) {
            console.error("Unable to list uploaded documents:", listError);
          }
        }

        const rows: DocumentRow[] = requirements.map((item) => {
          const status = states[item.id];
          let state: DocumentRow["state"];
          if (!status) state = item.required ? "Missing" : "Not uploaded";
          else if (status === "REJECTED") state = "Rejected";
          else state = "Uploaded";
          return { id: item.id, label: item.label, required: item.required, state };
        });

        if (cancelled) return;
        setApplicationId(result.ok ? result.applicationId : "");
        setData(mergeDraftWithApplication(result.ok ? result.data : null, draft));
        setDocumentRows(rows);
        setReady(true);
      } catch (err) {
        console.error("Unable to load application for review:", err);
        if (!cancelled) {
          setError("Unable to load your application for review.");
          setReady(true);
        }
      }
    }

    void loadApplication();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const hasPin = typeof data?.latitude === "number" && typeof data?.longitude === "number";
  const placeReady =
    typeof data?.stateId === "string" &&
    data.stateId.length > 0 &&
    typeof data?.districtId === "string" &&
    data.districtId.length > 0 &&
    typeof data?.cityId === "string" &&
    data.cityId.length > 0 &&
    typeof data?.latitude === "number" &&
    typeof data?.longitude === "number";

  async function submitApplication() {
    setError("");

    if (!confirmed) {
      setError("Please confirm that the application details are accurate.");
      return;
    }
    if (!data) {
      setError("Application data is not available.");
      return;
    }
    if (missingRequired) {
      setError("Upload all required documents before submitting.");
      return;
    }
    if (!placeReady) {
      setError(
        "Choose the ERP state, district, city, and PIN code, then drop the store pin on the map.",
      );
      return;
    }
    if (loading) return;

    setLoading(true);
    try {
      const draft = loadDraft();
      if (!draft?.moduleId) {
        throw new Error("Start the application again.");
      }

      const token = await auth.currentUser?.getIdToken();
      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch("/api/vendors/submit-application", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(draft),
      });

      const body = (await response.json().catch(() => ({}))) as SubmissionResponse;
      if (!response.ok) {
        throw new Error(body.message ?? body.error ?? "Could not submit.");
      }

      clearDraft();
      rememberApplication(body.vendorId ?? applicationId, draft.moduleId);
      router.push(ONBOARDING_ROUTES.APPLICATION_STATUS);
    } catch (err) {
      console.error("Unable to submit vendor application:", err);
      setError(err instanceof Error ? err.message : "Unable to submit your application.");
    } finally {
      setLoading(false);
    }
  }

  if (!ready || !data) {
    return (
      <main className="form-page">
        <section className="form-card">
          {error ? (
            <>
              <p className="form-error" role="alert">
                {error}
              </p>
              <button
                className="button button-secondary button-full"
                type="button"
                onClick={() => router.push(ONBOARDING_ROUTES.APPLICATION_STATUS)}
              >
                View application status
              </button>
            </>
          ) : (
            "Loading application..."
          )}
        </section>
      </main>
    );
  }

  const rows: [string, string][] = [
    ["Module", display(data.selectedModule)],
    ["Vendor name", display(data.fullName)],
    ["Phone", display(data.phone)],
    ["Email", display(data.email)],
    ["Business name", display(data.businessName)],
    ["Business type", display(data.businessType)],
    ["Address", display(data.address)],
    ["State", display(data.stateName)],
    ["District id", display(data.districtId)],
    ["City", display(data.city)],
    ["City id", display(data.cityId)],
    ["PIN code", display(data.pincode)],
    ["Location pin", hasPin ? `${data.latitude}, ${data.longitude}` : "Not set"],
    ...(Array.isArray(data.servicePincodes) && data.servicePincodes.length > 0
      ? ([["Service PIN codes", data.servicePincodes.join(", ")]] as [string, string][])
      : []),
    ["Bank account holder", display(data.bankAccountHolder)],
    ["Bank name", display(data.bankName)],
    ["IFSC", display(data.bankIfsc)],
    [
      "Account ending",
      data.bankAccountLast4 ? `•••• ${String(data.bankAccountLast4)}` : "Not provided",
    ],
    [
      "Registration fee",
      data.joiningFeeStatus === "PAID"
        ? "Paid"
        : data.joiningFeeStatus === "WAIVED"
          ? "No fee for this module"
          : "Confirmed when you submit",
    ],
    ...documentRows.map((row) => [row.label, row.state] as [string, string]),
  ];

  return (
    <main className="form-page">
      <section className="form-card" style={{ maxWidth: 680 }}>
        <span className="auth-card-kicker">FINAL STEP</span>
        <h1>Review your application</h1>
        <p className="form-description">
          Check the details below before submitting your application to JuERP.
        </p>

        <div
          style={{
            border: "1px solid #E8EDF3",
            borderRadius: 12,
            overflow: "hidden",
            marginBottom: 22,
          }}
        >
          {rows.map(([label, value]) => (
            <div
              key={label}
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(120px, 0.8fr) minmax(0, 1.2fr)",
                gap: 12,
                padding: "12px 14px",
                borderBottom: "1px solid #E8EDF3",
              }}
            >
              <span style={{ color: "#64748B", fontSize: 12 }}>{label}</span>
              <strong style={{ overflowWrap: "anywhere", fontSize: 12, fontWeight: 700 }}>
                {value}
              </strong>
            </div>
          ))}
        </div>

        {!placeReady ? (
          <p className="form-error" role="alert">
            Set the ERP state, district, city, PIN code, and drop the store pin before
            submitting.{" "}
            <button
              type="button"
              className="button button-secondary"
              onClick={() => router.push(ONBOARDING_ROUTES.BUSINESS)}
            >
              Go to business details
            </button>
          </p>
        ) : null}

        {missingRequired ? (
          <p className="form-error" role="alert">
            Some required documents are missing or were rejected.{" "}
            <button
              type="button"
              className="button button-secondary"
              onClick={() => router.push(ONBOARDING_ROUTES.DOCUMENTS)}
            >
              Go to documents
            </button>
          </p>
        ) : null}

        <label
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 10,
            marginBottom: 20,
            fontSize: 12,
            color: "#475569",
          }}
        >
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(event) => setConfirmed(event.target.checked)}
          />
          <span>
            I confirm that the details I provided are accurate and that JuERP may review my
            application and uploaded documents.
          </span>
        </label>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button
          className="auth-submit"
          type="button"
          onClick={submitApplication}
          disabled={loading || !confirmed || missingRequired || !placeReady}
        >
          {loading ? "Submitting application..." : "Submit for JuERP review →"}
        </button>

        <p className="form-help" style={{ marginTop: 16 }}>
          Submission does not activate your account. Access to the selected module remains
          restricted until an authorized JuERP administrator approves it.
        </p>
      </section>
    </main>
  );
}