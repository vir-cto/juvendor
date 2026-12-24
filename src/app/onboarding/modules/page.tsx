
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
//                   borderColor: active ? "#F47B20" : undefined,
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
//               background: "#FFFAF6",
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
//                     ? "1px solid #F47B20"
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
//                         border: "1px solid #F47B20",
//                         borderRadius: 10,
//                         background: "#F47B20",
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
//           color: #D96510;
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
//           color: #666666;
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
//           border: 1px solid #E8DDD4;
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
//           color: #666666;
//           font-size: 12px;
//           line-height: 1.4;
//         }

//         .active {
//           border-color: #F47B20;
//           background: #FFFAF6;
//           box-shadow: inset 0 0 0 1px #F47B20;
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
//           background: #F47B20;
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

// import { db } from "@/lib/firebase/config";
// import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
// import {
//   getRouteForApplication,
//   rememberApplication,
//   waitForUser,
//   type ApplicationData,
// } from "@/lib/onboarding/flow";

// const LOGO_SRC = "/logo.png";

// const MODULES = [
//   {
//     id: "FOOD",
//     name: "Food",
//     icon: "🍽️",
//     description: "Restaurant, cafe, or cloud kitchen.",
//   },
//   {
//     id: "MART",
//     name: "Mart",
//     icon: "🛒",
//     description: "Grocery or daily-needs store.",
//   },
//   {
//     id: "PHARMACY",
//     name: "Pharmacy",
//     icon: "💊",
//     description: "Licensed medicine retailer.",
//   },
//   {
//     id: "SHOPPING",
//     name: "Shopping",
//     icon: "🛍️",
//     description: "Retail seller for marketplace orders.",
//   },
//   {
//     id: "STAY",
//     name: "Stay",
//     icon: "🏨",
//     description: "Hotel, hostel, hall, or tourism package.",
//   },
//   {
//     id: "HOME_SERVICES",
//     name: "Home Services",
//     icon: "🛠️",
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
//     if (loading) return;

//     if (!selected) {
//       setError("Select one business module.");
//       return;
//     }

//     setLoading(true);
//     setError("");

//     try {
//       const user = await waitForUser();

//       if (!user) {
//         router.replace("/login");
//         return;
//       }

//       await enableNetwork(db);

//       const applicationId = `${user.uid}_${selected}`;
//       const applicationRef = doc(db, "vendors", applicationId);
//       const existing = await getDoc(applicationRef);

//       if (existing.exists()) {
//         const data = existing.data() as ApplicationData;

//         if (data.ownerUid !== user.uid) {
//           throw new Error("You cannot access this vendor application.");
//         }

//         // Resume the existing application where it stopped.
//         rememberApplication(applicationId, selected);
//         router.push(getRouteForApplication(data));
//         return;
//       }

//       await setDoc(applicationRef, {
//         vendorId: applicationId,
//         ownerUid: user.uid,
//         selectedModule: selected,
//         moduleId: selected,
//         vendorStatus: "DRAFT",
//         accountStatus: "INACTIVE",
//         onboardingStep: "PROFILE",
//         createdAt: serverTimestamp(),
//         updatedAt: serverTimestamp(),
//       });

//       rememberApplication(applicationId, selected);
//       router.push(ONBOARDING_ROUTES.PROFILE);
//     } catch (caughtError) {
//       console.error("Module selection failed:", caughtError);
//       setError(getFirestoreErrorMessage(caughtError));
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <main className="modules">
//       <div className="shell">

//         {/* ---------- centered module card ---------- */}
//         <section className="panel">
//           <div className="card">
//             <header className="brand">
//               <img src={LOGO_SRC} alt="JUOne Vendor" className="cardLogo" />
//               <span className="brandText">Partner Portal</span>
//             </header>

//             <p className="eyebrow">Step 1 of 6</p>
//             <div className="progress" aria-hidden="true">
//               <span style={{ width: "16.66%" }} />
//             </div>

//             <h1>Choose one module</h1>
//             <p className="lead">
//               This application is for a single business type. A second module
//               needs its own application and JuERP approval.
//             </p>

//             <div className="grid" role="group" aria-label="Business modules">
//               {MODULES.map((module) => {
//                 const active = selected === module.id;

//                 return (
//                   <button
//                     key={module.id}
//                     type="button"
//                     aria-pressed={active}
//                     disabled={loading}
//                     className={active ? "module active" : "module"}
//                     onClick={() => {
//                       setSelected(module.id);
//                       setError("");
//                     }}
//                   >
//                     <span className="tile" aria-hidden="true">
//                       {module.icon}
//                     </span>
//                     <span className="text">
//                       <strong>{module.name}</strong>
//                       <small>{module.description}</small>
//                     </span>
//                     <span className="tick" aria-hidden="true">
//                       ✓
//                     </span>
//                   </button>
//                 );
//               })}
//             </div>

//             {error ? (
//               <p className="message error" role="alert">
//                 {error}
//               </p>
//             ) : null}

//             <button
//               type="button"
//               className="continue"
//               onClick={continueOnboarding}
//               disabled={!selected || loading}
//             >
//               {loading ? "Saving..." : "Continue"}
//             </button>
//           </div>
//         </section>
//       </div>

//       <style jsx>{`
//         /* ---------- page background (navy + orange slope) ---------- */
//         .modules {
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

//         .modules::after {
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


//         /* ---------- module card ---------- */
//         .panel {
//           display: grid;
//           place-items: center;
//           padding: 24px 0;
//         }

//         .card {
//           width: 100%;
//           max-width: 600px;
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
//           margin: 8px 0 20px;
//           color: #64748b;
//           font-size: 14px;
//           line-height: 1.5;
//         }

//         .grid {
//           display: grid;
//           grid-template-columns: 1fr 1fr;
//           gap: 10px;
//         }

//         .module {
//           position: relative;
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           min-height: 76px;
//           padding: 12px 14px;
//           border: 1px solid #e2e8f0;
//           border-radius: 12px;
//           background: #ffffff;
//           color: inherit;
//           font: inherit;
//           text-align: left;
//           cursor: pointer;
//           transition:
//             border-color 160ms ease,
//             box-shadow 160ms ease,
//             background 160ms ease;
//         }

//         .module:hover:not(:disabled) {
//           border-color: #fcd9b8;
//           background: #fffaf6;
//         }

//         .module:focus-visible {
//           outline: none;
//           border-color: #f47719;
//           box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.18);
//         }

//         .tile {
//           display: grid;
//           width: 40px;
//           height: 40px;
//           flex: 0 0 40px;
//           place-items: center;
//           border-radius: 10px;
//           background: #fff1e6;
//           font-size: 20px;
//         }

//         .text {
//           display: flex;
//           min-width: 0;
//           flex-direction: column;
//           gap: 2px;
//         }

//         .text strong {
//           color: #07152d;
//           font-size: 14px;
//           font-weight: 700;
//         }

//         .text small {
//           color: #64748b;
//           font-size: 12px;
//           line-height: 1.4;
//         }

//         .tick {
//           position: absolute;
//           top: 8px;
//           right: 8px;
//           display: none;
//           width: 18px;
//           height: 18px;
//           place-items: center;
//           border-radius: 50%;
//           background: #f47719;
//           color: #ffffff;
//           font-size: 11px;
//           font-weight: 800;
//         }

//         .module.active {
//           border-color: #f47719;
//           background: #fff9f3;
//           box-shadow: inset 0 0 0 1px #f47719;
//         }

//         .module.active .tick {
//           display: grid;
//         }

//         .module.active .tile {
//           background: #ffe2c8;
//         }

//         .message {
//           margin: 14px 0 0;
//           padding: 10px 12px;
//           border-radius: 8px;
//           font-size: 13px;
//           line-height: 1.45;
//         }

//         .error {
//           background: #fef2f2;
//           color: #b91c1c;
//         }

//         .continue {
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

//         .continue:disabled,
//         .module:disabled {
//           opacity: 0.6;
//           cursor: not-allowed;
//         }

//         /* ---------- mobile ---------- */
//         @media (max-width: 900px) {
//           .modules {
//             background: #fff9f3;
//           }

//           .modules::after {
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

//         @media (max-width: 560px) {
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

import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
import { clearDraft, saveDraft } from "@/lib/onboarding/draft";
import {
  findOwnedApplications,
  getRouteForApplication,
  rememberApplication,
  waitForUser,
} from "@/lib/onboarding/flow";

const LOGO_SRC = "/logo.png";

const MODULES = [
  {
    id: "FOOD",
    name: "Food",
    icon: "🍽️",
    description: "Restaurant, cafe, or cloud kitchen.",
  },
  {
    id: "MART",
    name: "Mart",
    icon: "🛒",
    description: "Grocery or daily-needs store.",
  },
  {
    id: "PHARMACY",
    name: "Pharmacy",
    icon: "💊",
    description: "Licensed medicine retailer.",
  },
  {
    id: "SHOPPING",
    name: "Shopping",
    icon: "🛍️",
    description: "Retail seller for marketplace orders.",
  },
  {
    id: "STAY",
    name: "Stay",
    icon: "🏨",
    description: "Hotel, hostel, hall, or tourism package.",
  },
  {
    id: "HOME_SERVICES",
    name: "Home Services",
    icon: "🛠️",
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

      const owned = await findOwnedApplications(user.uid);
      const sameModule = owned.find(
        (item) => String(item.data.selectedModule ?? "") === selected,
      );

      if (sameModule) {
        rememberApplication(sameModule.id, selected);
        router.push(getRouteForApplication(sameModule.data));
        return;
      }

      clearDraft();
      saveDraft({ moduleId: selected });
      sessionStorage.setItem("juvendor_selected_module", selected);
      router.push(ONBOARDING_ROUTES.PROFILE);
    } catch (caughtError) {
      setError(getFirestoreErrorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="modules">
      <div className="shell">
        {/* ---------- centered module card ---------- */}
        <section className="panel">
          <div className="card">
            <header className="brand">
              <img src={LOGO_SRC} alt="JUOne Vendor" className="cardLogo" />
              <span className="brandText">Partner Portal</span>
            </header>

            <p className="eyebrow">Step 1 of 6</p>
            <div className="progress" aria-hidden="true">
              <span style={{ width: "16.66%" }} />
            </div>

            <h1>Choose one module</h1>
            <p className="lead">
              This application is for a single business type. A second module
              needs its own application and JuERP approval.
            </p>

            <div className="grid" role="group" aria-label="Business modules">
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
                    <span className="tile" aria-hidden="true">
                      {module.icon}
                    </span>
                    <span className="text">
                      <strong>{module.name}</strong>
                      <small>{module.description}</small>
                    </span>
                    <span className="tick" aria-hidden="true">
                      ✓
                    </span>
                  </button>
                );
              })}
            </div>

            {error ? (
              <p className="message error" role="alert">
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
          </div>
        </section>
      </div>

      <style jsx>{`
        /* ---------- page background (navy + orange slope) ---------- */
        .modules {
          position: fixed;
          inset: 0;
          z-index: 100;
          overflow-y: auto;
          color: #07152d;
          font-family: Inter, Poppins, Arial, Helvetica, sans-serif;
          background:
            radial-gradient(
              circle at 5% 8%,
              rgba(244, 119, 25, 0.45),
              transparent 32%
            ),
            radial-gradient(
              circle at 95% 95%,
              rgba(10, 92, 255, 0.4),
              transparent 40%
            ),
            #07152d;
        }

        .modules::after {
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

        /* ---------- module card ---------- */
        .panel {
          display: grid;
          place-items: center;
          padding: 24px 0;
        }

        .card {
          width: 100%;
          max-width: 600px;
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
          margin: 8px 0 20px;
          color: #64748b;
          font-size: 14px;
          line-height: 1.5;
        }

        .grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .module {
          position: relative;
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 76px;
          padding: 12px 14px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: #ffffff;
          color: inherit;
          font: inherit;
          text-align: left;
          cursor: pointer;
          transition:
            border-color 160ms ease,
            box-shadow 160ms ease,
            background 160ms ease;
        }

        .module:hover:not(:disabled) {
          border-color: #fcd9b8;
          background: #fffaf6;
        }

        .module:focus-visible {
          outline: none;
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.18);
        }

        .tile {
          display: grid;
          width: 40px;
          height: 40px;
          flex: 0 0 40px;
          place-items: center;
          border-radius: 10px;
          background: #fff1e6;
          font-size: 20px;
        }

        .text {
          display: flex;
          min-width: 0;
          flex-direction: column;
          gap: 2px;
        }

        .text strong {
          color: #07152d;
          font-size: 14px;
          font-weight: 700;
        }

        .text small {
          color: #64748b;
          font-size: 12px;
          line-height: 1.4;
        }

        .tick {
          position: absolute;
          top: 8px;
          right: 8px;
          display: none;
          width: 18px;
          height: 18px;
          place-items: center;
          border-radius: 50%;
          background: #f47719;
          color: #ffffff;
          font-size: 11px;
          font-weight: 800;
        }

        .module.active {
          border-color: #f47719;
          background: #fff9f3;
          box-shadow: inset 0 0 0 1px #f47719;
        }

        .module.active .tick {
          display: grid;
        }

        .module.active .tile {
          background: #ffe2c8;
        }

        .message {
          margin: 14px 0 0;
          padding: 10px 12px;
          border-radius: 8px;
          font-size: 13px;
          line-height: 1.45;
        }

        .error {
          background: #fef2f2;
          color: #b91c1c;
        }

        .continue {
          width: 100%;
          min-height: 50px;
          margin-top: 18px;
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

        .continue:disabled,
        .module:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* ---------- mobile ---------- */
        @media (max-width: 900px) {
          .modules {
            background: #fff9f3;
          }

          .modules::after {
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

        @media (max-width: 560px) {
          .grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </main>
  );
}