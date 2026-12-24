
// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import {
//   doc,
//   getDoc,
//   setDoc,
//   serverTimestamp,
//   enableNetwork,
// } from "firebase/firestore";

// import { auth, db } from "@/lib/firebase/config";

// const MODULES = [
//   {
//     id: "FOOD",
//     name: "Food",
//     description: "Restaurants, cafes, bakeries and food outlets",
//     icon: "🍽️",
//   },
//   {
//     id: "MART",
//     name: "Mart",
//     description: "Groceries, daily essentials and convenience stores",
//     icon: "🛒",
//   },
//   {
//     id: "PHARMACY",
//     name: "Pharmacy",
//     description: "Pharmacies and medicine retailers",
//     icon: "💊",
//   },
//   {
//     id: "SHOPPING",
//     name: "Shopping",
//     description: "Retail shops, fashion and lifestyle products",
//     icon: "🛍️",
//   },
//   {
//     id: "STAY",
//     name: "Stay",
//     description: "Hotels, lodges and accommodation providers",
//     icon: "🏨",
//   },
//   {
//     id: "HOME_SERVICES",
//     name: "Home Services",
//     description: "Home maintenance and professional services",
//     icon: "🧰",
//   },
// ] as const;

// function getFirestoreErrorMessage(error: unknown): string {
//   const code =
//     typeof error === "object" &&
//     error !== null &&
//     "code" in error &&
//     typeof error.code === "string"
//       ? error.code
//       : "";

//   switch (code) {
//     case "unavailable":
//       return "Firebase cannot connect right now. Check your internet connection and try again.";

//     case "permission-denied":
//       return "Firebase denied access to your vendor application. Please check your Firestore security rules.";

//     case "unauthenticated":
//       return "Your login session has expired. Please sign in again.";

//     case "failed-precondition":
//       return "Firestore is not configured correctly for this operation. Check your Firebase project settings.";

//     default:
//       if (
//         error instanceof Error &&
//         error.message.toLowerCase().includes("client is offline")
//       ) {
//         return "Firestore is offline. Check your internet connection, then click Continue to try reconnecting.";
//       }

//       return error instanceof Error
//         ? error.message
//         : "Unable to save your selection. Please try again.";
//   }
// }

// export default function ModuleSelectionPage() {
//   const router = useRouter();

//   const [selected, setSelected] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   async function continueOnboarding() {
//     if (!selected) {
//       setError("Select one business module to continue.");
//       return;
//     }

//     if (loading) return;

//     setLoading(true);
//     setError("");

//     try {
//       const user = auth.currentUser;

//       if (!user) {
//         router.replace("/login");
//         return;
//       }

//       // Recover if Firestore's client network was disabled.
//       await enableNetwork(db);

//       const applicationId = `${user.uid}_${selected}`;
//       const applicationRef = doc(db, "vendors", applicationId);
//       const existing = await getDoc(applicationRef);

//       if (existing.exists()) {
//         const data = existing.data();

//         if (data.ownerUid !== user.uid) {
//           throw new Error(
//             "You cannot access this vendor application.",
//           );
//         }

//         // Preserve existing onboarding progress and account status.
//         await setDoc(
//           applicationRef,
//           {
//             selectedModule: selected,
//             moduleId: selected,
//             updatedAt: serverTimestamp(),
//           },
//           { merge: true },
//         );
//       } else {
//         await setDoc(applicationRef, {
//           vendorId: applicationId,
//           ownerUid: user.uid,
//           selectedModule: selected,
//           moduleId: selected,
//           vendorStatus: "DRAFT",
//           accountStatus: "INACTIVE",
//           onboardingStep: "PROFILE",
//           createdAt: serverTimestamp(),
//           updatedAt: serverTimestamp(),
//         });
//       }

//       sessionStorage.setItem(
//         "juvendor_application_id",
//         applicationId,
//       );

//       sessionStorage.setItem(
//         "juvendor_selected_module",
//         selected,
//       );

//       router.push("/onboarding/profile");
//     } catch (err) {
//       console.error("Module selection failed:", err);

//       setError(getFirestoreErrorMessage(err));
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <main className="form-page">
//       <section className="form-card" style={{ maxWidth: 820 }}>
//         <span className="auth-card-kicker">
//           STEP 1 OF ONBOARDING
//         </span>

//         <h1>Choose your business module</h1>

//         <p className="form-description">
//           Select one module for this application. You can apply for
//           additional modules later, subject to their own onboarding
//           and approval.
//         </p>

//         <div className="module-card-grid">
//           {MODULES.map((module) => {
//             const active = selected === module.id;

//             return (
//               <button
//                 type="button"
//                 key={module.id}
//                 className="module-card"
//                 onClick={() => {
//                   setSelected(module.id);
//                   setError("");
//                 }}
//                 aria-pressed={active}
//                 disabled={loading}
//                 style={{
//                   textAlign: "left",
//                   cursor: loading ? "not-allowed" : "pointer",
//                   borderColor: active ? "#F97316" : undefined,
//                   background: active ? "#FFF7F0" : "#FFFFFF",
//                   boxShadow: active
//                     ? "0 0 0 2px #FDBA74"
//                     : undefined,
//                 }}
//               >
//                 <div className="module-card-top">
//                   <span
//                     className="module-symbol"
//                     aria-hidden="true"
//                   >
//                     {module.icon}
//                   </span>

//                   <span className="module-number">
//                     {active ? "✓ SELECTED" : module.id}
//                   </span>
//                 </div>

//                 <h3>{module.name}</h3>
//                 <p>{module.description}</p>
//               </button>
//             );
//           })}
//         </div>

//         {error && (
//           <div className="form-error" role="alert">
//             <p>{error}</p>
//             <p>
//               Your application has not been advanced to the next
//               step. You can retry after resolving the connection
//               issue.
//             </p>
//           </div>
//         )}

//         <button
//           type="button"
//           className="auth-submit"
//           onClick={continueOnboarding}
//           disabled={!selected || loading}
//           style={{ marginTop: 24 }}
//         >
//           {loading
//             ? "Connecting and saving..."
//             : "Continue to profile →"}
//         </button>
//       </section>
//     </main>
//   );
// }


// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import {
//   doc,
//   getDoc,
//   setDoc,
//   serverTimestamp,
//   enableNetwork,
// } from "firebase/firestore";

// import { auth, db } from "@/lib/firebase/config";

// const DEV_PREVIEW_ENABLED =
//   process.env.NODE_ENV === "development" &&
//   process.env.NEXT_PUBLIC_JUVENDOR_DEV_MODE === "true";

// const MODULES = [
//   {
//     id: "FOOD",
//     name: "Food",
//     description: "Restaurants, cafes, bakeries and food outlets",
//     icon: "🍽️",
//     route: "food",
//   },
//   {
//     id: "MART",
//     name: "Mart",
//     description: "Groceries, daily essentials and convenience stores",
//     icon: "🛒",
//     route: "mart",
//   },
//   {
//     id: "PHARMACY",
//     name: "Pharmacy",
//     description: "Pharmacies and medicine retailers",
//     icon: "💊",
//     route: "pharmacy",
//   },
//   {
//     id: "SHOPPING",
//     name: "Shopping",
//     description: "Retail shops, fashion and lifestyle products",
//     icon: "🛍️",
//     route: "shopping",
//   },
//   {
//     id: "STAY",
//     name: "Stay",
//     description: "Hotels, lodges and accommodation providers",
//     icon: "🏨",
//     route: "stay",
//   },
//   {
//     id: "HOME_SERVICES",
//     name: "Home Services",
//     description: "Home maintenance and professional services",
//     icon: "🧰",
//     route: "home-services",
//   },
// ] as const;

// type ModuleId = (typeof MODULES)[number]["id"];

// function getFirestoreErrorMessage(error: unknown): string {
//   const code =
//     typeof error === "object" &&
//     error !== null &&
//     "code" in error &&
//     typeof error.code === "string"
//       ? error.code
//       : "";

//   switch (code) {
//     case "unavailable":
//       return "Firebase cannot connect right now. Check your internet connection and try again.";

//     case "permission-denied":
//       return "Firebase denied access to your vendor application. Please check your Firestore security rules.";

//     case "unauthenticated":
//       return "Your login session has expired. Please sign in again.";

//     case "failed-precondition":
//       return "Firestore is not configured correctly for this operation. Check your Firebase project settings.";

//     default:
//       if (
//         error instanceof Error &&
//         error.message.toLowerCase().includes("client is offline")
//       ) {
//         return "Firestore is offline. Check your internet connection, then try again.";
//       }

//       return error instanceof Error
//         ? error.message
//         : "Unable to save your selection. Please try again.";
//   }
// }

// export default function ModuleSelectionPage() {
//   const router = useRouter();

//   const [selected, setSelected] = useState<ModuleId | "">("");
//   const [loading, setLoading] = useState(false);
//   const [previewLoading, setPreviewLoading] =
//     useState<ModuleId | "">("");
//   const [error, setError] = useState("");

//   function openDevPreview(moduleId: ModuleId) {
//     if (!DEV_PREVIEW_ENABLED || loading || previewLoading) {
//       return;
//     }

//     const module = MODULES.find((item) => item.id === moduleId);

//     if (!module) return;

//     setError("");
//     setPreviewLoading(moduleId);

//     // UI preview only. Never treat these session values as authentication.
//     sessionStorage.setItem("juvendor_dev_preview", "true");
//     sessionStorage.setItem("juvendor_selected_module", moduleId);
//     sessionStorage.setItem("juvendor_dev_preview_module", moduleId);

//     router.push(`/dev-preview/${module.route}`);
//   }

//   async function continueOnboarding() {
//     if (!selected) {
//       setError("Select one business module to continue.");
//       return;
//     }

//     if (loading || previewLoading) return;

//     setLoading(true);
//     setError("");

//     try {
//       const user = auth.currentUser;

//       if (!user) {
//         router.replace("/login");
//         return;
//       }

//       await enableNetwork(db);

//       const applicationId = `${user.uid}_${selected}`;
//       const applicationRef = doc(db, "vendors", applicationId);
//       const existing = await getDoc(applicationRef);

//       if (existing.exists()) {
//         const data = existing.data();

//         if (data.ownerUid !== user.uid) {
//           throw new Error(
//             "You cannot access this vendor application.",
//           );
//         }

//         // Preserve existing onboarding progress and account status.
//         await setDoc(
//           applicationRef,
//           {
//             selectedModule: selected,
//             moduleId: selected,
//             updatedAt: serverTimestamp(),
//           },
//           { merge: true },
//         );
//       } else {
//         await setDoc(applicationRef, {
//           vendorId: applicationId,
//           ownerUid: user.uid,
//           selectedModule: selected,
//           moduleId: selected,
//           vendorStatus: "DRAFT",
//           accountStatus: "INACTIVE",
//           onboardingStep: "PROFILE",
//           createdAt: serverTimestamp(),
//           updatedAt: serverTimestamp(),
//         });
//       }

//       sessionStorage.setItem(
//         "juvendor_application_id",
//         applicationId,
//       );

//       sessionStorage.setItem(
//         "juvendor_selected_module",
//         selected,
//       );

//       // Clear preview markers before real onboarding.
//       sessionStorage.removeItem("juvendor_dev_preview");
//       sessionStorage.removeItem("juvendor_dev_preview_module");

//       router.push("/onboarding/profile");
//     } catch (err) {
//       console.error("Module selection failed:", err);
//       setError(getFirestoreErrorMessage(err));
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <main className="form-page">
//       <section
//         className="form-card"
//         style={{ maxWidth: 900, width: "100%" }}
//       >
//         <span className="auth-card-kicker">
//           STEP 1 OF ONBOARDING
//         </span>

//         <h1>Choose your business module</h1>

//         <p className="form-description">
//           Select one module for your application. You can apply for
//           additional modules later, subject to their own onboarding
//           and approval.
//         </p>

//         {DEV_PREVIEW_ENABLED && (
//           <div
//             role="note"
//             style={{
//               margin: "20px 0",
//               padding: "14px 16px",
//               border: "1px solid #FDBA74",
//               borderRadius: 12,
//               background: "#FFF7ED",
//               color: "#9A3412",
//             }}
//           >
//             <strong>Developer Preview Mode</strong>
//             <p style={{ margin: "5px 0 0", fontSize: 13 }}>
//               Open any module dashboard to develop and test its
//               interface. Preview navigation does not create vendor
//               applications, upload documents, approve vendors, or
//               process payments.
//             </p>
//           </div>
//         )}

//         <div className="module-card-grid">
//           {MODULES.map((module) => {
//             const active = selected === module.id;
//             const previewing = previewLoading === module.id;

//             return (
//               <article
//                 key={module.id}
//                 style={{
//                   minWidth: 0,
//                   display: "flex",
//                   flexDirection: "column",
//                   border: active
//                     ? "1px solid #F97316"
//                     : "1px solid #E5E7EB",
//                   borderRadius: 16,
//                   background: active ? "#FFF7F0" : "#FFFFFF",
//                   boxShadow: active
//                     ? "0 0 0 2px #FDBA74"
//                     : "0 2px 8px rgba(15, 23, 42, 0.04)",
//                   overflow: "hidden",
//                 }}
//               >
//                 <button
//                   type="button"
//                   className="module-card"
//                   onClick={() => {
//                     setSelected(module.id);
//                     setError("");
//                   }}
//                   aria-pressed={active}
//                   disabled={loading || !!previewLoading}
//                   style={{
//                     width: "100%",
//                     flex: 1,
//                     textAlign: "left",
//                     cursor:
//                       loading || previewLoading
//                         ? "not-allowed"
//                         : "pointer",
//                     border: "none",
//                     boxShadow: "none",
//                     background: "transparent",
//                   }}
//                 >
//                   <div className="module-card-top">
//                     <span
//                       className="module-symbol"
//                       aria-hidden="true"
//                     >
//                       {module.icon}
//                     </span>

//                     <span className="module-number">
//                       {active ? "✓ SELECTED" : module.id}
//                     </span>
//                   </div>

//                   <h3>{module.name}</h3>
//                   <p>{module.description}</p>
//                 </button>

//                 {DEV_PREVIEW_ENABLED && (
//                   <div style={{ padding: "0 14px 14px" }}>
//                     <button
//                       type="button"
//                       onClick={() => openDevPreview(module.id)}
//                       disabled={loading || !!previewLoading}
//                       style={{
//                         width: "100%",
//                         minHeight: 42,
//                         padding: "10px 12px",
//                         border: "1px solid #F97316",
//                         borderRadius: 10,
//                         background: "#F97316",
//                         color: "#FFFFFF",
//                         fontSize: 13,
//                         fontWeight: 700,
//                         cursor:
//                           loading || previewLoading
//                             ? "not-allowed"
//                             : "pointer",
//                         opacity:
//                           loading || previewLoading ? 0.65 : 1,
//                       }}
//                     >
//                       {previewing
//                         ? "Opening preview..."
//                         : "DEV Preview →"}
//                     </button>
//                   </div>
//                 )}
//               </article>
//             );
//           })}
//         </div>

//         {error && (
//           <div className="form-error" role="alert">
//             <p>{error}</p>
//             <p>
//               Your application has not been advanced to the next
//               step. You can retry after resolving the issue.
//             </p>
//           </div>
//         )}

//         <button
//           type="button"
//           className="auth-submit"
//           onClick={continueOnboarding}
//           disabled={!selected || loading || !!previewLoading}
//           style={{ marginTop: 24 }}
//         >
//           {loading
//             ? "Connecting and saving..."
//             : "Continue to profile →"}
//         </button>
//       </section>
//     </main>
//   );
// }


















// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import {
//   doc,
//   enableNetwork,
//   getDoc,
//   serverTimestamp,
//   setDoc,
// } from "firebase/firestore";

// import { auth, db } from "@/lib/firebase/config";

// const MODULES = [
//   {
//     id: "FOOD",
//     name: "Food",
//     description: "Restaurant, cafe, or cloud kitchen.",
//   },
//   {
//     id: "MART",
//     name: "Mart",
//     description: "Grocery or daily-needs store.",
//   },
//   {
//     id: "PHARMACY",
//     name: "Pharmacy",
//     description: "Licensed medicine retailer.",
//   },
//   {
//     id: "SHOPPING",
//     name: "Shopping",
//     description: "Retail seller for marketplace orders.",
//   },
//   {
//     id: "STAY",
//     name: "Stay",
//     description: "Hotel, hostel, hall, or tourism package.",
//   },
//   {
//     id: "HOME_SERVICES",
//     name: "Home Services",
//     description: "Fixed-price home or professional service.",
//   },
// ] as const;

// type ModuleId = (typeof MODULES)[number]["id"];

// function getFirestoreErrorMessage(error: unknown): string {
//   const code =
//     typeof error === "object" &&
//     error !== null &&
//     "code" in error &&
//     typeof error.code === "string"
//       ? error.code
//       : "";

//   switch (code) {
//     case "unavailable":
//       return "Cannot reach Firebase. Check your connection and try again.";
//     case "permission-denied":
//       return "Firebase denied this save. Check the Firestore rules.";
//     case "unauthenticated":
//       return "Your session expired. Sign in again.";
//     default:
//       if (
//         error instanceof Error &&
//         error.message.toLowerCase().includes("offline")
//       ) {
//         return "Firestore is offline. Check your connection and try again.";
//       }

//       return error instanceof Error
//         ? error.message
//         : "Unable to save your selection.";
//   }
// }

// export default function ModuleSelectionPage() {
//   const router = useRouter();
//   const [selected, setSelected] = useState<ModuleId | "">("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   async function continueOnboarding() {
//     if (!selected || loading) {
//       setError("Select one business module.");
//       return;
//     }

//     setLoading(true);
//     setError("");

//     try {
//       const user = auth.currentUser;

//       if (!user) {
//         router.replace("/login");
//         return;
//       }

//       await enableNetwork(db);

//       const applicationId = `${user.uid}_${selected}`;
//       const applicationRef = doc(db, "vendors", applicationId);
//       const existing = await getDoc(applicationRef);

//       if (existing.exists()) {
//         if (existing.data().ownerUid !== user.uid) {
//           throw new Error("You cannot access this vendor application.");
//         }

//         await setDoc(
//           applicationRef,
//           {
//             selectedModule: selected,
//             moduleId: selected,
//             updatedAt: serverTimestamp(),
//           },
//           { merge: true },
//         );
//       } else {
//         await setDoc(applicationRef, {
//           vendorId: applicationId,
//           ownerUid: user.uid,
//           selectedModule: selected,
//           moduleId: selected,
//           vendorStatus: "DRAFT",
//           accountStatus: "INACTIVE",
//           onboardingStep: "PROFILE",
//           createdAt: serverTimestamp(),
//           updatedAt: serverTimestamp(),
//         });
//       }

//       sessionStorage.setItem("juvendor_application_id", applicationId);
//       sessionStorage.setItem("juvendor_selected_module", selected);
//       sessionStorage.removeItem("juvendor_dev_preview");

//       router.push("/onboarding/profile");
//     } catch (caughtError) {
//       console.error("Module selection failed:", caughtError);
//       setError(getFirestoreErrorMessage(caughtError));
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <main className="page">
//       <section className="card">
//         <p className="step">Step 1 of 6</p>
//         <h1>Choose one module</h1>
//         <p className="lead">
//           This application is for a single business type. A second module needs
//           its own application and JuERP approval.
//         </p>

//         <div className="grid">
//           {MODULES.map((module) => {
//             const active = selected === module.id;

//             return (
//               <button
//                 key={module.id}
//                 type="button"
//                 aria-pressed={active}
//                 disabled={loading}
//                 className={active ? "module active" : "module"}
//                 onClick={() => {
//                   setSelected(module.id);
//                   setError("");
//                 }}
//               >
//                 <span>{module.name}</span>
//                 <small>{module.description}</small>
//               </button>
//             );
//           })}
//         </div>

//         {error ? (
//           <p className="error" role="alert">
//             {error}
//           </p>
//         ) : null}

//         <button
//           type="button"
//           className="continue"
//           onClick={continueOnboarding}
//           disabled={!selected || loading}
//         >
//           {loading ? "Saving..." : "Continue"}
//         </button>
//       </section>

//       <style jsx>{`
//         .page {
//           min-height: 100vh;
//           display: grid;
//           place-items: center;
//           padding: 32px 16px;
//           background: #faf7f4;
//           color: #1c1917;
//           font-family: Arial, Helvetica, sans-serif;
//         }

//         .card {
//           width: 100%;
//           max-width: 720px;
//           padding: 28px 24px;
//           border: 1px solid #efe7df;
//           border-radius: 16px;
//           background: #ffffff;
//         }

//         .step {
//           margin: 0 0 6px;
//           color: #c2410c;
//           font-size: 12px;
//           font-weight: 700;
//           letter-spacing: 0.04em;
//           text-transform: uppercase;
//         }

//         h1 {
//           margin: 0;
//           font-size: 26px;
//           letter-spacing: -0.03em;
//         }

//         .lead {
//           margin: 8px 0 20px;
//           color: #78716c;
//           font-size: 14px;
//           line-height: 1.5;
//         }

//         .grid {
//           display: grid;
//           grid-template-columns: 1fr 1fr;
//           gap: 10px;
//         }

//         .module {
//           display: flex;
//           flex-direction: column;
//           gap: 4px;
//           padding: 14px;
//           border: 1px solid #e7e5e4;
//           border-radius: 12px;
//           background: #ffffff;
//           text-align: left;
//           cursor: pointer;
//         }

//         .module span {
//           font-size: 14px;
//           font-weight: 700;
//         }

//         .module small {
//           color: #78716c;
//           font-size: 12px;
//           line-height: 1.4;
//         }

//         .active {
//           border-color: #f97316;
//           background: #fff7ed;
//           box-shadow: inset 0 0 0 1px #f97316;
//         }

//         .error {
//           margin: 14px 0 0;
//           padding: 10px 12px;
//           border-radius: 8px;
//           background: #fef2f2;
//           color: #b91c1c;
//           font-size: 13px;
//         }

//         .continue {
//           width: 100%;
//           margin-top: 18px;
//           padding: 13px 16px;
//           border: 0;
//           border-radius: 10px;
//           background: #f97316;
//           color: #ffffff;
//           font: inherit;
//           font-size: 14px;
//           font-weight: 700;
//           cursor: pointer;
//         }

//         .continue:disabled,
//         .module:disabled {
//           opacity: 0.6;
//           cursor: not-allowed;
//         }

//         @media (max-width: 640px) {
//           .grid {
//             grid-template-columns: 1fr;
//           }
//         }
//       `}</style>
//     </main>
//   );
// }

















"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  doc,
  enableNetwork,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import { db } from "@/lib/firebase/config";
import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
import {
  getRouteForApplication,
  rememberApplication,
  waitForUser,
  type ApplicationData,
} from "@/lib/onboarding/flow";

const MODULES = [
  {
    id: "FOOD",
    name: "Food",
    description: "Restaurant, cafe, or cloud kitchen.",
  },
  {
    id: "MART",
    name: "Mart",
    description: "Grocery or daily-needs store.",
  },
  {
    id: "PHARMACY",
    name: "Pharmacy",
    description: "Licensed medicine retailer.",
  },
  {
    id: "SHOPPING",
    name: "Shopping",
    description: "Retail seller for marketplace orders.",
  },
  {
    id: "STAY",
    name: "Stay",
    description: "Hotel, hostel, hall, or tourism package.",
  },
  {
    id: "HOME_SERVICES",
    name: "Home Services",
    description: "Fixed-price home or professional service.",
  },
] as const;

type ModuleId = (typeof MODULES)[number]["id"];

function getFirestoreErrorMessage(error: unknown): string {
  const code =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
      ? error.code
      : "";

  switch (code) {
    case "unavailable":
      return "Cannot reach Firebase. Check your connection and try again.";
    case "permission-denied":
      return "Firebase denied this save. Check the Firestore rules.";
    case "unauthenticated":
      return "Your session expired. Sign in again.";
    default:
      if (
        error instanceof Error &&
        error.message.toLowerCase().includes("offline")
      ) {
        return "Firestore is offline. Check your connection and try again.";
      }

      return error instanceof Error
        ? error.message
        : "Unable to save your selection.";
  }
}

export default function ModuleSelectionPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<ModuleId | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function continueOnboarding() {
    if (!selected || loading) {
      setError("Select one business module.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const user = await waitForUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      await enableNetwork(db);

      const applicationId = `${user.uid}_${selected}`;
      const applicationRef = doc(db, "vendors", applicationId);
      const existing = await getDoc(applicationRef);

      if (existing.exists()) {
        const data = existing.data() as ApplicationData;

        if (data.ownerUid !== user.uid) {
          throw new Error("You cannot access this vendor application.");
        }

        // Resume the existing application where it stopped.
        rememberApplication(applicationId, selected);
        router.push(getRouteForApplication(data));
        return;
      }

      await setDoc(applicationRef, {
        vendorId: applicationId,
        ownerUid: user.uid,
        selectedModule: selected,
        moduleId: selected,
        vendorStatus: "DRAFT",
        accountStatus: "INACTIVE",
        onboardingStep: "PROFILE",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      rememberApplication(applicationId, selected);
      router.push(ONBOARDING_ROUTES.PROFILE);
    } catch (caughtError) {
      console.error("Module selection failed:", caughtError);
      setError(getFirestoreErrorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <section className="card">
        <p className="step">Step 1 of 6</p>
        <h1>Choose one module</h1>
        <p className="lead">
          This application is for a single business type. A second module needs
          its own application and JuERP approval.
        </p>

        <div className="grid">
          {MODULES.map((module) => {
            const active = selected === module.id;

            return (
              <button
                key={module.id}
                type="button"
                aria-pressed={active}
                disabled={loading}
                className={active ? "module active" : "module"}
                onClick={() => {
                  setSelected(module.id);
                  setError("");
                }}
              >
                <span>{module.name}</span>
                <small>{module.description}</small>
              </button>
            );
          })}
        </div>

        {error ? (
          <p className="error" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="button"
          className="continue"
          onClick={continueOnboarding}
          disabled={!selected || loading}
        >
          {loading ? "Saving..." : "Continue"}
        </button>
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
          max-width: 720px;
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

        .grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .module {
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding: 14px;
          border: 1px solid #e7e5e4;
          border-radius: 12px;
          background: #ffffff;
          text-align: left;
          cursor: pointer;
        }

        .module span {
          font-size: 14px;
          font-weight: 700;
        }

        .module small {
          color: #78716c;
          font-size: 12px;
          line-height: 1.4;
        }

        .active {
          border-color: #f97316;
          background: #fff7ed;
          box-shadow: inset 0 0 0 1px #f97316;
        }

        .error {
          margin: 14px 0 0;
          padding: 10px 12px;
          border-radius: 8px;
          background: #fef2f2;
          color: #b91c1c;
          font-size: 13px;
        }

        .continue {
          width: 100%;
          margin-top: 18px;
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

        .continue:disabled,
        .module:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @media (max-width: 640px) {
          .grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </main>
  );
}