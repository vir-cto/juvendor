
// "use client";

// import Link from "next/link";
// import { useMemo } from "react";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
// type VendorStatus =
//   | "ACTIVE"
//   | "SUBMITTED"
//   | "PENDING"
//   | "REJECTED"
//   | "DRAFT"
//   | string;

// const moduleLabels: Record<string, string> = {
//   FOOD: "Food & Restaurants",
//   MART: "Grocery & Mart",
//   PHARMACY: "Pharmacy",
//   SHOPPING: "Shopping",
//   STAY: "Hotels & Stays",
//   HOME_SERVICES: "Home Services",
// };

// const onboardingSteps = [
//   {
//     key: "PROFILE",
//     title: "Personal information",
//     description: "Provide your contact and account details.",
//     href: "/onboarding/profile",
//   },
//   {
//     key: "BUSINESS",
//     title: "Business information",
//     description: "Add your business name, address, and category.",
//     href: "/onboarding/business",
//   },
//   {
//     key: "BANKING",
//     title: "Banking details",
//     description: "Provide the details required for settlements.",
//     href: "/onboarding/banking",
//   },
//   {
//     key: "DOCUMENTS",
//     title: "Required documents",
//     description: "Upload your documents for administrator review.",
//     href: "/onboarding/documents",
//   },
//   {
//     key: "FEE_PAYMENT",
//     title: "Joining fee",
//     description: "Complete the configured vendor joining fee.",
//     href: "/onboarding/fee-payment",
//   },
//   {
//     key: "REVIEW",
//     title: "Submit application",
//     description: "Review your details and submit your application.",
//     href: "/onboarding/review",
//   },
// ] as const;

// function DashboardIcon({
//   name,
//   size = 20,
// }: {
//   name: string;
//   size?: number;
// }) {
//   const common = {
//     width: size,
//     height: size,
//     viewBox: "0 0 24 24",
//     fill: "none",
//     stroke: "currentColor",
//     strokeWidth: 1.8,
//     strokeLinecap: "round" as const,
//     strokeLinejoin: "round" as const,
//     "aria-hidden": true as const,
//   };

//   switch (name) {
//     case "store":
//       return (
//         <svg {...common}>
//           <path d="M3 10v10h18V10" />
//           <path d="m3 10 2-7h14l2 7" />
//           <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
//           <path d="M9 20v-6h6v6" />
//         </svg>
//       );

//     case "file":
//       return (
//         <svg {...common}>
//           <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
//           <path d="M14 2v6h6M8 13h8M8 17h8" />
//         </svg>
//       );

//     case "clock":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="9" />
//           <path d="M12 7v5l3 2" />
//         </svg>
//       );

//     case "check":
//       return (
//         <svg {...common}>
//           <path d="m5 12 4 4L19 6" />
//         </svg>
//       );

//     case "arrow":
//       return (
//         <svg {...common}>
//           <path d="M5 12h14M13 6l6 6-6 6" />
//         </svg>
//       );

//     case "package":
//       return (
//         <svg {...common}>
//           <path d="m12 3 9 5-9 5-9-5 9-5Z" />
//           <path d="M3 8v8l9 5 9-5V8" />
//           <path d="M12 13v8" />
//         </svg>
//       );

//     case "wallet":
//       return (
//         <svg {...common}>
//           <rect x="3" y="5" width="18" height="15" rx="2" />
//           <path d="M3 9h18M16 14h2" />
//           <path d="M7 5V3h11" />
//         </svg>
//       );

//     case "chart":
//       return (
//         <svg {...common}>
//           <path d="M3 3v18h18" />
//           <path d="m7 14 4-4 3 3 6-7" />
//         </svg>
//       );

//     case "shield":
//       return (
//         <svg {...common}>
//           <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
//           <path d="m9 12 2 2 4-4" />
//         </svg>
//       );

//     default:
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="9" />
//         </svg>
//       );
//   }
// }

// function normalizeStatus(status?: VendorStatus) {
//   return (status ?? "DRAFT").toUpperCase();
// }

// function getStatusDetails(status?: VendorStatus) {
//   switch (normalizeStatus(status)) {
//     case "ACTIVE":
//       return {
//         title: "Your vendor account is active",
//         description:
//           "Your account has been approved. You can access the vendor tools available to your account.",
//         label: "Active",
//         className: "overview-status-active",
//       };

//     case "SUBMITTED":
//       return {
//         title: "Your application has been submitted",
//         description:
//           "Your application is awaiting review by the JUONE administration team.",
//         label: "Submitted",
//         className: "overview-status-pending",
//       };

//     case "PENDING":
//       return {
//         title: "Your application is under review",
//         description:
//           "The administration team is reviewing your submitted information and documents.",
//         label: "Under review",
//         className: "overview-status-pending",
//       };

//     case "REJECTED":
//       return {
//         title: "Your application needs attention",
//         description:
//           "Review the feedback from the administration team and update your application as requested.",
//         label: "Changes required",
//         className: "overview-status-rejected",
//       };

//     default:
//       return {
//         title: "Complete your vendor onboarding",
//         description:
//           "Finish the onboarding steps so your application can be submitted for administrator review.",
//         label: "In progress",
//         className: "overview-status-draft",
//       };
//   }
// }

// function getStepIndex(step?: string) {
//   const normalized = (step ?? "").toUpperCase();

//   const index = onboardingSteps.findIndex(
//     (item) => item.key === normalized
//   );

//   if (index >= 0) {
//     return index;
//   }

//   if (normalized === "APPLICATION_STATUS") {
//     return onboardingSteps.length;
//   }

//   return 0;
// }

// function getInitials(name: string) {
//   const parts = name.trim().split(/\s+/).filter(Boolean);

//   if (parts.length === 0) {
//     return "V";
//   }

//   return parts
//     .slice(0, 2)
//     .map((part) => part.charAt(0).toUpperCase())
//     .join("");
// }

// function formatModule(moduleId?: string) {
//   if (!moduleId) {
//     return "Not selected";
//   }

//   return (
//     moduleLabels[moduleId] ??
//     moduleId.replaceAll("_", " ")
//   );
// }

// export default function VendorDashboardPage() {
//   const {
//     user,
//     application,
//     applicationId,
//   } = useVendorDashboard();

//   const status = normalizeStatus(
//     application.vendorStatus
//   );

//   const statusDetails = getStatusDetails(status);

//   const businessName =
//     application.businessName?.trim() ||
//     application.fullName?.trim() ||
//     user.displayName ||
//     "Your business";

//   const moduleName = formatModule(
//     application.selectedModule ||
//       application.moduleId
//   );

//   const currentStepIndex = getStepIndex(
//     application.onboardingStep
//   );

//   const onboardingProgress = useMemo(() => {
//     if (status === "ACTIVE") {
//       return 100;
//     }

//     if (
//       status === "SUBMITTED" ||
//       status === "PENDING"
//     ) {
//       return 100;
//     }

//     if (status === "REJECTED") {
//       return Math.min(
//         95,
//         Math.round(
//           (currentStepIndex / onboardingSteps.length) * 100
//         )
//       );
//     }

//     return Math.min(
//       99,
//       Math.round(
//         (currentStepIndex / onboardingSteps.length) * 100
//       )
//     );
//   }, [currentStepIndex, status]);

//   const nextStep = useMemo(() => {
//     if (status === "REJECTED") {
//       return {
//         title: "Review required changes",
//         description:
//           "Open your application status to check the administrator's feedback.",
//         href: "/onboarding/application-status",
//         buttonLabel: "Review feedback",
//       };
//     }

//     if (status === "SUBMITTED" || status === "PENDING") {
//       return {
//         title: "Track your application",
//         description:
//           "Your application has been sent to the administration team.",
//         href: "/onboarding/application-status",
//         buttonLabel: "View application status",
//       };
//     }

//     if (status === "ACTIVE") {
//       return {
//         title: "Manage your business",
//         description:
//           "Open the relevant tools to manage your vendor operations.",
//         href: "/store-settings",
//         buttonLabel: "Open store settings",
//       };
//     }

//     const step = onboardingSteps[
//       Math.min(currentStepIndex, onboardingSteps.length - 1)
//     ];

//     return {
//       title: step.title,
//       description: step.description,
//       href: step.href,
//       buttonLabel: "Continue onboarding",
//     };
//   }, [currentStepIndex, status]);

//   const greeting = useMemo(() => {
//     const hour = new Date().getHours();

//     if (hour < 12) {
//       return "Good morning";
//     }

//     if (hour < 17) {
//       return "Good afternoon";
//     }

//     return "Good evening";
//   }, []);

//   const applicationReference = application.vendorId ||
//     applicationId ||
//     "Pending";

//   return (
//     <div className="overview-page">
//       <section className="overview-welcome">
//         <div className="overview-welcome-content">
//           <div className="overview-eyebrow">
//             <span className="overview-eyebrow-dot" />
//             VENDOR WORKSPACE
//           </div>

//           <h1>
//             {greeting},{" "}
//             <span>
//               {businessName}
//             </span>
//           </h1>

//           <p>
//             Welcome to JUONE. Manage your vendor profile,
//             application, and business tools from one place.
//           </p>

//           <div className="overview-welcome-actions">
//             <Link
//               href={nextStep.href}
//               className="overview-primary-button"
//             >
//               {nextStep.buttonLabel}
//               <DashboardIcon name="arrow" size={17} />
//             </Link>

//             <Link
//               href="/onboarding/application-status"
//               className="overview-secondary-button"
//             >
//               Application status
//             </Link>
//           </div>
//         </div>

//         <div className="overview-welcome-art" aria-hidden="true">
//           <div className="overview-art-circle overview-art-circle-one" />
//           <div className="overview-art-circle overview-art-circle-two" />

//           <div className="overview-art-card">
//             <div className="overview-art-card-top">
//               <span className="overview-art-card-logo">JU</span>
//               <span className="overview-art-card-tag">
//                 JUONE
//               </span>
//             </div>

//             <div className="overview-art-lines">
//               <span />
//               <span />
//               <span />
//             </div>

//             <div className="overview-art-card-bottom">
//               <div className="overview-art-check">
//                 <DashboardIcon name="check" size={19} />
//               </div>

//               <div>
//                 <strong>Vendor workspace</strong>
//                 <small>One place for your business</small>
//               </div>
//             </div>
//           </div>

//           <div className="overview-art-floating overview-art-floating-top">
//             <DashboardIcon name="shield" size={20} />
//           </div>

//           <div className="overview-art-floating overview-art-floating-bottom">
//             <DashboardIcon name="chart" size={20} />
//           </div>
//         </div>
//       </section>

//       <section className="overview-section-heading">
//         <div>
//           <h2>Your account at a glance</h2>
//           <p>
//             A summary of your vendor registration and current status.
//           </p>
//         </div>

//         <span className="overview-updated-label">
//           <DashboardIcon name="clock" size={14} />
//           Account overview
//         </span>
//       </section>

//       <section className="overview-stats-grid">
//         <article className="overview-stat-card">
//           <div className="overview-stat-top">
//             <span className="overview-stat-icon overview-icon-orange">
//               <DashboardIcon name="store" size={21} />
//             </span>

//             <span className="overview-stat-caption">
//               BUSINESS
//             </span>
//           </div>

//           <p className="overview-stat-label">
//             Business name
//           </p>

//           <h3 title={businessName}>
//             {businessName}
//           </h3>

//           <span className="overview-stat-foot">
//             Your registered business
//           </span>
//         </article>

//         <article className="overview-stat-card">
//           <div className="overview-stat-top">
//             <span className="overview-stat-icon overview-icon-purple">
//               <DashboardIcon name="package" size={21} />
//             </span>

//             <span className="overview-stat-caption">
//               MODULE
//             </span>
//           </div>

//           <p className="overview-stat-label">
//             Business category
//           </p>

//           <h3 title={moduleName}>
//             {moduleName}
//           </h3>

//           <span className="overview-stat-foot">
//             Selected during onboarding
//           </span>
//         </article>

//         <article className="overview-stat-card">
//           <div className="overview-stat-top">
//             <span className="overview-stat-icon overview-icon-blue">
//               <DashboardIcon name="file" size={21} />
//             </span>

//             <span className="overview-stat-caption">
//               APPLICATION
//             </span>
//           </div>

//           <p className="overview-stat-label">
//             Application status
//           </p>

//           <h3 className="overview-stat-status-heading">
//             {statusDetails.label}
//           </h3>

//           <span className="overview-stat-foot">
//             Updated by the onboarding workflow
//           </span>
//         </article>

//         <article className="overview-stat-card">
//           <div className="overview-stat-top">
//             <span className="overview-stat-icon overview-icon-green">
//               <DashboardIcon name="shield" size={21} />
//             </span>

//             <span className="overview-stat-caption">
//               ACCOUNT
//             </span>
//           </div>

//           <p className="overview-stat-label">
//             Access status
//           </p>

//           <h3>
//             {application.accountStatus === "ACTIVE"
//               ? "Enabled"
//               : "Restricted"}
//           </h3>

//           <span className="overview-stat-foot">
//             {application.accountStatus === "ACTIVE"
//               ? "Account marked active"
//               : "Approval may be required"}
//           </span>
//         </article>
//       </section>

//       <section className="overview-main-grid">
//         <article className="overview-panel overview-progress-panel">
//           <div className="overview-panel-heading">
//             <div>
//               <div className="overview-panel-title-row">
//                 <span className="overview-panel-icon">
//                   <DashboardIcon name="check" size={18} />
//                 </span>

//                 <h2>Onboarding progress</h2>
//               </div>

//               <p>
//                 Track the steps in your vendor registration.
//               </p>
//             </div>

//             <span className="overview-progress-percent">
//               {onboardingProgress}%
//             </span>
//           </div>

//           <div
//             className="overview-progress-track"
//             role="progressbar"
//             aria-label="Onboarding progress"
//             aria-valuemin={0}
//             aria-valuemax={100}
//             aria-valuenow={onboardingProgress}
//           >
//             <div
//               className="overview-progress-fill"
//               style={{
//                 width: `${onboardingProgress}%`,
//               }}
//             />
//           </div>

//           <div className="overview-progress-meta">
//             <span>
//               {status === "ACTIVE"
//                 ? "Registration completed"
//                 : status === "SUBMITTED" ||
//                     status === "PENDING"
//                   ? "Submitted for administrator review"
//                   : status === "REJECTED"
//                     ? "Action required"
//                     : "Registration in progress"}
//             </span>

//             <span>
//               {status === "ACTIVE"
//                 ? "Complete"
//                 : status === "SUBMITTED" ||
//                     status === "PENDING"
//                   ? "Awaiting review"
//                   : "Continue setup"}
//             </span>
//           </div>

//           <div className="overview-divider" />

//           <div className="overview-step-list">
//             {onboardingSteps.map((step, index) => {
//               const isComplete =
//                 status === "ACTIVE" ||
//                 status === "SUBMITTED" ||
//                 status === "PENDING" ||
//                 index < currentStepIndex;

//               const isCurrent =
//                 status !== "ACTIVE" &&
//                 status !== "SUBMITTED" &&
//                 status !== "PENDING" &&
//                 index === currentStepIndex;

//               const isDisabled =
//                 (status === "SUBMITTED" ||
//                   status === "PENDING" ||
//                   status === "ACTIVE") &&
//                 !isComplete;

//               return (
//                 <div
//                   className={`overview-step ${
//                     isComplete ? "overview-step-complete" : ""
//                   } ${
//                     isCurrent ? "overview-step-current" : ""
//                   }`}
//                   key={step.key}
//                 >
//                   <div className="overview-step-indicator">
//                     {isComplete ? (
//                       <DashboardIcon name="check" size={15} />
//                     ) : (
//                       <span>{index + 1}</span>
//                     )}
//                   </div>

//                   <div className="overview-step-copy">
//                     <strong>{step.title}</strong>
//                     <p>{step.description}</p>
//                   </div>

//                   {isCurrent && (
//                     <Link
//                       href={step.href}
//                       className="overview-step-action"
//                     >
//                       Continue
//                       <DashboardIcon name="arrow" size={14} />
//                     </Link>
//                   )}

//                   {isDisabled && (
//                     <span className="overview-step-locked">
//                       <DashboardIcon name="shield" size={15} />
//                     </span>
//                   )}
//                 </div>
//               );
//             })}
//           </div>

//           {status === "REJECTED" && (
//             <div className="overview-review-notice">
//               <DashboardIcon name="file" size={18} />

//               <div>
//                 <strong>Administrator feedback required</strong>
//                 <p>
//                   Check your application status for the next steps.
//                   The administrator controls approval and rejection.
//                 </p>

//                 <Link href="/onboarding/application-status">
//                   View application feedback
//                   <DashboardIcon name="arrow" size={14} />
//                 </Link>
//               </div>
//             </div>
//           )}
//         </article>

//         <div className="overview-side-column">
//           <article className="overview-panel overview-next-panel">
//             <div className="overview-panel-title-row">
//               <span className="overview-panel-icon overview-panel-icon-orange">
//                 <DashboardIcon name="arrow" size={18} />
//               </span>

//               <h2>Next step</h2>
//             </div>

//             <div className="overview-next-illustration">
//               <div className="overview-next-circle">
//                 <DashboardIcon
//                   name={
//                     status === "ACTIVE"
//                       ? "store"
//                       : status === "REJECTED"
//                         ? "file"
//                         : status === "SUBMITTED" ||
//                             status === "PENDING"
//                           ? "clock"
//                           : "check"
//                   }
//                   size={28}
//                 />
//               </div>
//             </div>

//             <h3>{nextStep.title}</h3>

//             <p className="overview-next-description">
//               {nextStep.description}
//             </p>

//             <Link
//               href={nextStep.href}
//               className="overview-next-button"
//             >
//               {nextStep.buttonLabel}
//               <DashboardIcon name="arrow" size={16} />
//             </Link>
//           </article>

//           <article className="overview-panel overview-reference-panel">
//             <div className="overview-panel-title-row">
//               <span className="overview-panel-icon overview-panel-icon-purple">
//                 <DashboardIcon name="file" size={18} />
//               </span>

//               <h2>Application details</h2>
//             </div>

//             <div className="overview-reference-row">
//               <span>Application reference</span>
//               <strong title={applicationReference}>
//                 {applicationReference.length > 23
//                   ? `${applicationReference.slice(0, 23)}...`
//                   : applicationReference}
//               </strong>
//             </div>

//             <div className="overview-reference-row">
//               <span>Vendor module</span>
//               <strong>{moduleName}</strong>
//             </div>

//             <div className="overview-reference-row">
//               <span>Contact email</span>
//               <strong
//                 title={
//                   application.email ||
//                   user.email ||
//                   "Not provided"
//                 }
//               >
//                 {application.email ||
//                   user.email ||
//                   "Not provided"}
//               </strong>
//             </div>

//             <div className="overview-reference-row">
//               <span>Account status</span>
//               <strong
//                 className={
//                   application.accountStatus === "ACTIVE"
//                     ? "overview-inline-active"
//                     : "overview-inline-pending"
//                 }
//               >
//                 {application.accountStatus === "ACTIVE"
//                   ? "Active"
//                   : "Not active"}
//               </strong>
//             </div>

//             <Link
//               href="/onboarding/application-status"
//               className="overview-reference-link"
//             >
//               View full application
//               <DashboardIcon name="arrow" size={15} />
//             </Link>
//           </article>
//         </div>
//       </section>

//       <section className="overview-quick-section">
//         <div className="overview-section-heading overview-quick-heading">
//           <div>
//             <h2>Quick access</h2>
//             <p>
//               Jump directly to commonly used vendor tools.
//             </p>
//           </div>
//         </div>

//         <div className="overview-quick-grid">
//           <Link
//             href="/orders/live"
//             className="overview-quick-card"
//           >
//             <span className="overview-quick-icon overview-icon-orange">
//               <DashboardIcon name="package" size={21} />
//             </span>

//             <span className="overview-quick-copy">
//               <strong>Live orders</strong>
//               <small>Open your order workspace</small>
//             </span>

//             <DashboardIcon name="arrow" size={17} />
//           </Link>

//           <Link
//             href="/menu"
//             className="overview-quick-card"
//           >
//             <span className="overview-quick-icon overview-icon-purple">
//               <DashboardIcon name="store" size={21} />
//             </span>

//             <span className="overview-quick-copy">
//               <strong>Menu / Products</strong>
//               <small>Manage your catalog</small>
//             </span>

//             <DashboardIcon name="arrow" size={17} />
//           </Link>

//           <Link
//             href="/financials/payouts"
//             className="overview-quick-card"
//           >
//             <span className="overview-quick-icon overview-icon-green">
//               <DashboardIcon name="wallet" size={21} />
//             </span>

//             <span className="overview-quick-copy">
//               <strong>Financials</strong>
//               <small>Open your payout information</small>
//             </span>

//             <DashboardIcon name="arrow" size={17} />
//           </Link>

//           <Link
//             href="/kyc-documents"
//             className="overview-quick-card"
//           >
//             <span className="overview-quick-icon overview-icon-blue">
//               <DashboardIcon name="file" size={21} />
//             </span>

//             <span className="overview-quick-copy">
//               <strong>KYC documents</strong>
//               <small>View your document section</small>
//             </span>

//             <DashboardIcon name="arrow" size={17} />
//           </Link>
//         </div>
//       </section>

//       <section className="overview-security-note">
//         <span className="overview-security-icon">
//           <DashboardIcon name="shield" size={20} />
//         </span>

//         <div>
//           <strong>Your account, your workspace</strong>
//           <p>
//             Keep your account details and uploaded documents accurate.
//             Vendor approval and access permissions are managed by the
//             JUONE administration team.
//           </p>
//         </div>

//         <Link href="/settings">
//           Account settings
//           <DashboardIcon name="arrow" size={15} />
//         </Link>
//       </section>

//       <style jsx>{`
//         .overview-page {
//           width: 100%;
//           max-width: 1600px;
//           margin: 0 auto;
//           color: #242424;
//         }

//         .overview-welcome {
//           position: relative;
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           min-height: 248px;
//           overflow: hidden;
//           padding: 32px 38px;
//           border: 1px solid #ffdfc1;
//           border-radius: 22px;
//           background:
//             radial-gradient(
//               circle at 85% 15%,
//               rgba(255, 255, 255, 0.95),
//               transparent 29%
//             ),
//             linear-gradient(115deg, #FFF1E4 0%, #FFFAF6 56%, #ffedd5 100%);
//         }

//         .overview-welcome-content {
//           position: relative;
//           z-index: 2;
//           width: 62%;
//           max-width: 700px;
//         }

//         .overview-eyebrow {
//           display: inline-flex;
//           align-items: center;
//           gap: 8px;
//           margin-bottom: 17px;
//           color: #D96510;
//           font-size: 10px;
//           font-weight: 800;
//           letter-spacing: 1.5px;
//         }

//         .overview-eyebrow-dot {
//           width: 7px;
//           height: 7px;
//           border-radius: 50%;
//           background: #F47B20;
//           box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.12);
//         }

//         .overview-welcome h1 {
//           margin: 0;
//           color: #242424;
//           font-size: clamp(25px, 2.7vw, 36px);
//           font-weight: 800;
//           line-height: 1.25;
//           letter-spacing: -1.2px;
//           overflow-wrap: anywhere;
//         }

//         .overview-welcome h1 span {
//           color: #D96510;
//         }

//         .overview-welcome-content > p {
//           max-width: 540px;
//           margin: 14px 0 23px;
//           color: #666666;
//           font-size: 13px;
//           line-height: 1.8;
//         }

//         .overview-welcome-actions {
//           display: flex;
//           align-items: center;
//           flex-wrap: wrap;
//           gap: 11px;
//         }

//         .overview-primary-button,
//         .overview-secondary-button {
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           gap: 10px;
//           min-height: 43px;
//           padding: 12px 17px;
//           border-radius: 11px;
//           text-decoration: none;
//           font-size: 12px;
//           font-weight: 700;
//           transition:
//             transform 0.18s ease,
//             background 0.18s ease;
//         }

//         .overview-primary-button {
//           color: #ffffff;
//           background: #F47B20;
//           box-shadow: 0 5px 14px rgba(249, 115, 22, 0.2);
//         }

//         .overview-primary-button:hover {
//           background: #D96510;
//           transform: translateY(-1px);
//         }

//         .overview-secondary-button {
//           border: 1px solid #fed7aa;
//           background: rgba(255, 255, 255, 0.72);
//           color: #9a3412;
//         }

//         .overview-secondary-button:hover {
//           background: #ffffff;
//         }

//         .overview-welcome-art {
//           position: relative;
//           display: grid;
//           width: 35%;
//           min-width: 220px;
//           min-height: 190px;
//           place-items: center;
//         }

//         .overview-art-circle {
//           position: absolute;
//           border: 1px solid rgba(249, 115, 22, 0.17);
//           border-radius: 50%;
//         }

//         .overview-art-circle-one {
//           width: 220px;
//           height: 220px;
//         }

//         .overview-art-circle-two {
//           width: 165px;
//           height: 165px;
//         }

//         .overview-art-card {
//           position: relative;
//           z-index: 1;
//           width: 245px;
//           max-width: 100%;
//           padding: 18px;
//           border: 1px solid rgba(255, 255, 255, 0.9);
//           border-radius: 17px;
//           background: rgba(255, 255, 255, 0.94);
//           box-shadow: 0 15px 45px rgba(154, 52, 18, 0.12);
//           transform: rotate(-3deg);
//         }

//         .overview-art-card-top {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//         }

//         .overview-art-card-logo {
//           display: grid;
//           width: 34px;
//           height: 34px;
//           place-items: center;
//           border-radius: 10px;
//           background: #F47B20;
//           color: white;
//           font-size: 13px;
//           font-weight: 800;
//         }

//         .overview-art-card-tag {
//           color: #D96510;
//           font-size: 10px;
//           font-weight: 800;
//           letter-spacing: 1px;
//         }

//         .overview-art-lines {
//           display: flex;
//           flex-direction: column;
//           gap: 7px;
//           margin: 20px 0;
//         }

//         .overview-art-lines span {
//           display: block;
//           height: 6px;
//           border-radius: 999px;
//           background: #FFF8F2;
//         }

//         .overview-art-lines span:first-child {
//           width: 78%;
//           background: #ffedd5;
//         }

//         .overview-art-lines span:nth-child(2) {
//           width: 92%;
//         }

//         .overview-art-lines span:nth-child(3) {
//           width: 56%;
//         }

//         .overview-art-card-bottom {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           padding-top: 13px;
//           border-top: 1px solid #FFF8F2;
//         }

//         .overview-art-check {
//           display: grid;
//           width: 33px;
//           height: 33px;
//           place-items: center;
//           border-radius: 10px;
//           background: #dcfce7;
//           color: #15803d;
//         }

//         .overview-art-card-bottom > div:last-child {
//           display: flex;
//           flex-direction: column;
//           gap: 5px;
//         }

//         .overview-art-card-bottom strong {
//           color: #242424;
//           font-size: 11px;
//         }

//         .overview-art-card-bottom small {
//           color: #777777;
//           font-size: 9px;
//         }

//         .overview-art-floating {
//           position: absolute;
//           z-index: 2;
//           display: grid;
//           width: 43px;
//           height: 43px;
//           place-items: center;
//           border: 1px solid #ffedd5;
//           border-radius: 13px;
//           background: #ffffff;
//           color: #D96510;
//           box-shadow: 0 8px 24px rgba(154, 52, 18, 0.1);
//         }

//         .overview-art-floating-top {
//           top: 6px;
//           right: 8px;
//           transform: rotate(8deg);
//         }

//         .overview-art-floating-bottom {
//           bottom: 3px;
//           left: 0;
//           color: #15803d;
//           transform: rotate(-8deg);
//         }

//         .overview-section-heading {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 18px;
//           margin: 31px 0 17px;
//         }

//         .overview-section-heading h2 {
//           margin: 0 0 6px;
//           color: #242424;
//           font-size: 17px;
//           font-weight: 800;
//           letter-spacing: -0.3px;
//         }

//         .overview-section-heading p {
//           margin: 0;
//           color: #777777;
//           font-size: 11px;
//           line-height: 1.7;
//         }

//         .overview-updated-label {
//           display: inline-flex;
//           align-items: center;
//           gap: 7px;
//           color: #777777;
//           font-size: 10px;
//           white-space: nowrap;
//         }

//         .overview-stats-grid {
//           display: grid;
//           grid-template-columns: repeat(4, minmax(0, 1fr));
//           gap: 15px;
//         }

//         .overview-stat-card {
//           min-width: 0;
//           padding: 19px;
//           border: 1px solid #F0E5DC;
//           border-radius: 16px;
//           background: #ffffff;
//           box-shadow: 0 3px 12px rgba(41, 37, 36, 0.02);
//         }

//         .overview-stat-top {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 8px;
//           margin-bottom: 20px;
//         }

//         .overview-stat-icon,
//         .overview-quick-icon {
//           display: grid;
//           width: 42px;
//           height: 42px;
//           flex-shrink: 0;
//           place-items: center;
//           border-radius: 13px;
//         }

//         .overview-icon-orange {
//           color: #D96510;
//           background: #FFF1E4;
//         }

//         .overview-icon-purple {
//           color: #7c3aed;
//           background: #f3e8ff;
//         }

//         .overview-icon-blue {
//           color: #2563eb;
//           background: #dbeafe;
//         }

//         .overview-icon-green {
//           color: #15803d;
//           background: #dcfce7;
//         }

//         .overview-stat-caption {
//           color: #c4bdb6;
//           font-size: 9px;
//           font-weight: 800;
//           letter-spacing: 1px;
//         }

//         .overview-stat-label {
//           margin: 0 0 8px;
//           color: #777777;
//           font-size: 11px;
//         }

//         .overview-stat-card h3 {
//           margin: 0;
//           overflow: hidden;
//           color: #242424;
//           font-size: 16px;
//           font-weight: 800;
//           text-overflow: ellipsis;
//           white-space: nowrap;
//         }

//         .overview-stat-card .overview-stat-status-heading {
//           font-size: 15px;
//         }

//         .overview-stat-foot {
//           display: block;
//           margin-top: 10px;
//           color: #777777;
//           font-size: 10px;
//           line-height: 1.6;
//         }

//         .overview-main-grid {
//           display: grid;
//           grid-template-columns: minmax(0, 1.5fr) minmax(280px, 0.85fr);
//           align-items: start;
//           gap: 17px;
//           margin-top: 22px;
//         }

//         .overview-panel {
//           min-width: 0;
//           padding: 23px;
//           border: 1px solid #F0E5DC;
//           border-radius: 17px;
//           background: #ffffff;
//           box-shadow: 0 3px 12px rgba(41, 37, 36, 0.02);
//         }

//         .overview-panel-heading {
//           display: flex;
//           align-items: flex-start;
//           justify-content: space-between;
//           gap: 16px;
//         }

//         .overview-panel-title-row {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//         }

//         .overview-panel-title-row h2 {
//           margin: 0;
//           color: #242424;
//           font-size: 14px;
//           font-weight: 800;
//         }

//         .overview-panel-icon {
//           display: grid;
//           width: 36px;
//           height: 36px;
//           flex-shrink: 0;
//           place-items: center;
//           border-radius: 11px;
//           background: #FFF8F2;
//           color: #666666;
//         }

//         .overview-panel-icon-orange {
//           color: #D96510;
//           background: #FFF1E4;
//         }

//         .overview-panel-icon-purple {
//           color: #7c3aed;
//           background: #f3e8ff;
//         }

//         .overview-panel-heading > div > p {
//           margin: 10px 0 0;
//           color: #777777;
//           font-size: 11px;
//           line-height: 1.7;
//         }

//         .overview-progress-percent {
//           color: #D96510;
//           font-size: 22px;
//           font-weight: 800;
//           white-space: nowrap;
//         }

//         .overview-progress-track {
//           width: 100%;
//           height: 8px;
//           margin-top: 23px;
//           overflow: hidden;
//           border-radius: 999px;
//           background: #FFF8F2;
//         }

//         .overview-progress-fill {
//           height: 100%;
//           border-radius: inherit;
//           background: linear-gradient(90deg, #F47B20, #D96510);
//           transition: width 0.3s ease;
//         }

//         .overview-progress-meta {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 10px;
//           margin-top: 10px;
//           color: #777777;
//           font-size: 10px;
//         }

//         .overview-divider {
//           height: 1px;
//           margin: 21px 0 9px;
//           background: #FFF8F2;
//         }

//         .overview-step-list {
//           display: flex;
//           flex-direction: column;
//         }

//         .overview-step {
//           display: flex;
//           align-items: center;
//           gap: 13px;
//           min-width: 0;
//           padding: 14px 0;
//           border-bottom: 1px solid #FFF8F2;
//         }

//         .overview-step:last-child {
//           border-bottom: 0;
//         }

//         .overview-step-indicator {
//           display: grid;
//           width: 31px;
//           height: 31px;
//           flex-shrink: 0;
//           place-items: center;
//           border: 1px solid #E8DDD4;
//           border-radius: 50%;
//           background: #FFFAF6;
//           color: #777777;
//           font-size: 11px;
//           font-weight: 700;
//         }

//         .overview-step-complete .overview-step-indicator {
//           border-color: #bbf7d0;
//           background: #dcfce7;
//           color: #15803d;
//         }

//         .overview-step-current .overview-step-indicator {
//           border-color: #fed7aa;
//           background: #FFF1E4;
//           color: #D96510;
//           box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.07);
//         }

//         .overview-step-copy {
//           flex: 1;
//           min-width: 0;
//         }

//         .overview-step-copy strong {
//           display: block;
//           margin-bottom: 5px;
//           color: #44403c;
//           font-size: 12px;
//           font-weight: 700;
//         }

//         .overview-step-copy p {
//           margin: 0;
//           color: #777777;
//           font-size: 10px;
//           line-height: 1.6;
//         }

//         .overview-step-complete .overview-step-copy strong {
//           color: #444444;
//         }

//         .overview-step-action {
//           display: inline-flex;
//           align-items: center;
//           gap: 5px;
//           flex-shrink: 0;
//           color: #D96510;
//           text-decoration: none;
//           font-size: 10px;
//           font-weight: 700;
//         }

//         .overview-step-action:hover {
//           color: #D96510;
//         }

//         .overview-step-locked {
//           display: grid;
//           width: 30px;
//           height: 30px;
//           flex-shrink: 0;
//           place-items: center;
//           border-radius: 9px;
//           background: #FFFAF6;
//           color: #c4bdb6;
//         }

//         .overview-review-notice {
//           display: flex;
//           align-items: flex-start;
//           gap: 12px;
//           margin-top: 15px;
//           padding: 14px;
//           border: 1px solid #fed7aa;
//           border-radius: 12px;
//           background: #FFFAF6;
//           color: #D96510;
//         }

//         .overview-review-notice > div {
//           flex: 1;
//           min-width: 0;
//         }

//         .overview-review-notice strong {
//           display: block;
//           margin-bottom: 7px;
//           font-size: 12px;
//         }

//         .overview-review-notice p {
//           margin: 0 0 10px;
//           color: #9a3412;
//           font-size: 10px;
//           line-height: 1.7;
//         }

//         .overview-review-notice a {
//           display: inline-flex;
//           align-items: center;
//           gap: 5px;
//           color: #D96510;
//           text-decoration: none;
//           font-size: 10px;
//           font-weight: 800;
//         }

//         .overview-side-column {
//           display: flex;
//           flex-direction: column;
//           gap: 17px;
//           min-width: 0;
//         }

//         .overview-next-panel {
//           padding-bottom: 21px;
//         }

//         .overview-next-illustration {
//           display: grid;
//           min-height: 112px;
//           margin: 18px 0 10px;
//           place-items: center;
//           overflow: hidden;
//           border: 1px solid #ffedd5;
//           border-radius: 14px;
//           background:
//             radial-gradient(
//               circle at center,
//               #ffffff 0,
//               #FFFAF6 52%,
//               #ffedd5 100%
//             );
//         }

//         .overview-next-circle {
//           display: grid;
//           width: 63px;
//           height: 63px;
//           place-items: center;
//           border: 1px solid #fed7aa;
//           border-radius: 20px;
//           background: #ffffff;
//           color: #D96510;
//           box-shadow: 0 7px 20px rgba(154, 52, 18, 0.08);
//         }

//         .overview-next-panel h3 {
//           margin: 13px 0 8px;
//           color: #242424;
//           font-size: 15px;
//           font-weight: 800;
//         }

//         .overview-next-description {
//           margin: 0;
//           color: #777777;
//           font-size: 11px;
//           line-height: 1.8;
//         }

//         .overview-next-button {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 12px;
//           width: 100%;
//           margin-top: 18px;
//           padding: 13px 14px;
//           border-radius: 10px;
//           background: #F47B20;
//           color: #ffffff;
//           text-decoration: none;
//           font-size: 11px;
//           font-weight: 700;
//           transition: background 0.18s ease;
//         }

//         .overview-next-button:hover {
//           background: #D96510;
//         }

//         .overview-reference-panel {
//           padding-bottom: 17px;
//         }

//         .overview-reference-panel > .overview-panel-title-row {
//           margin-bottom: 17px;
//         }

//         .overview-reference-row {
//           display: flex;
//           align-items: flex-start;
//           justify-content: space-between;
//           gap: 15px;
//           padding: 12px 0;
//           border-bottom: 1px solid #FFF8F2;
//         }

//         .overview-reference-row > span {
//           flex-shrink: 0;
//           color: #777777;
//           font-size: 10px;
//         }

//         .overview-reference-row > strong {
//           max-width: 62%;
//           overflow-wrap: anywhere;
//           color: #444444;
//           font-size: 10px;
//           font-weight: 700;
//           text-align: right;
//         }

//         .overview-inline-active {
//           color: #15803d !important;
//         }

//         .overview-inline-pending {
//           color: #b45309 !important;
//         }

//         .overview-reference-link {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 8px;
//           margin-top: 14px;
//           color: #D96510;
//           text-decoration: none;
//           font-size: 11px;
//           font-weight: 700;
//         }

//         .overview-quick-section {
//           margin-top: 29px;
//         }

//         .overview-quick-heading {
//           margin-top: 0;
//         }

//         .overview-quick-grid {
//           display: grid;
//           grid-template-columns: repeat(2, minmax(0, 1fr));
//           gap: 13px;
//         }

//         .overview-quick-card {
//           display: flex;
//           align-items: center;
//           gap: 13px;
//           min-width: 0;
//           padding: 17px;
//           border: 1px solid #F0E5DC;
//           border-radius: 14px;
//           background: #ffffff;
//           color: #666666;
//           text-decoration: none;
//           transition:
//             border-color 0.18s ease,
//             transform 0.18s ease,
//             box-shadow 0.18s ease;
//         }

//         .overview-quick-card:hover {
//           transform: translateY(-2px);
//           border-color: #fed7aa;
//           box-shadow: 0 8px 22px rgba(41, 37, 36, 0.04);
//         }

//         .overview-quick-copy {
//           display: flex;
//           flex: 1;
//           flex-direction: column;
//           gap: 5px;
//           min-width: 0;
//         }

//         .overview-quick-copy strong {
//           color: #44403c;
//           font-size: 12px;
//           font-weight: 800;
//         }

//         .overview-quick-copy small {
//           color: #777777;
//           font-size: 10px;
//           line-height: 1.6;
//         }

//         .overview-quick-card > svg {
//           flex-shrink: 0;
//           color: #c4bdb6;
//         }

//         .overview-quick-card:hover > svg {
//           color: #D96510;
//         }

//         .overview-security-note {
//           display: flex;
//           align-items: center;
//           gap: 14px;
//           margin-top: 22px;
//           padding: 17px 19px;
//           border: 1px solid #F0E5DC;
//           border-radius: 14px;
//           background: #ffffff;
//         }

//         .overview-security-icon {
//           display: grid;
//           width: 42px;
//           height: 42px;
//           flex-shrink: 0;
//           place-items: center;
//           border-radius: 13px;
//           background: #dcfce7;
//           color: #15803d;
//         }

//         .overview-security-note > div {
//           flex: 1;
//           min-width: 0;
//         }

//         .overview-security-note strong {
//           display: block;
//           margin-bottom: 5px;
//           color: #44403c;
//           font-size: 12px;
//         }

//         .overview-security-note p {
//           margin: 0;
//           color: #777777;
//           font-size: 10px;
//           line-height: 1.7;
//         }

//         .overview-security-note > a {
//           display: inline-flex;
//           align-items: center;
//           gap: 6px;
//           flex-shrink: 0;
//           color: #D96510;
//           text-decoration: none;
//           font-size: 10px;
//           font-weight: 800;
//         }

//         @media (max-width: 1300px) {
//           .overview-stats-grid {
//             grid-template-columns: repeat(2, minmax(0, 1fr));
//           }

//           .overview-welcome {
//             padding: 28px;
//           }

//           .overview-main-grid {
//             grid-template-columns: minmax(0, 1.3fr) minmax(260px, 0.8fr);
//           }
//         }

//         @media (max-width: 1000px) {
//           .overview-welcome-art {
//             min-width: 190px;
//           }

//           .overview-art-card {
//             width: 205px;
//             padding: 14px;
//           }

//           .overview-art-circle-one {
//             width: 190px;
//             height: 190px;
//           }

//           .overview-art-circle-two {
//             width: 145px;
//             height: 145px;
//           }

//           .overview-main-grid {
//             grid-template-columns: 1fr;
//           }

//           .overview-side-column {
//             display: grid;
//             grid-template-columns: repeat(2, minmax(0, 1fr));
//             align-items: start;
//           }
//         }

//         @media (max-width: 650px) {
//           .overview-welcome {
//             min-height: auto;
//             padding: 24px 20px;
//             border-radius: 17px;
//           }

//           .overview-welcome-content {
//             width: 100%;
//           }

//           .overview-welcome h1 {
//             font-size: 27px;
//             letter-spacing: -0.8px;
//           }

//           .overview-welcome-content > p {
//             font-size: 12px;
//           }

//           .overview-welcome-art {
//             display: none;
//           }

//           .overview-section-heading {
//             align-items: flex-start;
//             margin-top: 25px;
//           }

//           .overview-section-heading h2 {
//             font-size: 16px;
//           }

//           .overview-updated-label {
//             display: none;
//           }

//           .overview-stats-grid {
//             gap: 10px;
//           }

//           .overview-stat-card {
//             padding: 14px;
//           }

//           .overview-stat-top {
//             margin-bottom: 15px;
//           }

//           .overview-stat-icon {
//             width: 36px;
//             height: 36px;
//             border-radius: 11px;
//           }

//           .overview-stat-caption {
//             font-size: 8px;
//           }

//           .overview-stat-card h3 {
//             font-size: 13px;
//           }

//           .overview-stat-card .overview-stat-status-heading {
//             font-size: 12px;
//           }

//           .overview-stat-label {
//             font-size: 10px;
//           }

//           .overview-stat-foot {
//             font-size: 9px;
//           }

//           .overview-panel {
//             padding: 17px;
//           }

//           .overview-panel-heading {
//             gap: 8px;
//           }

//           .overview-progress-percent {
//             font-size: 19px;
//           }

//           .overview-step {
//             gap: 10px;
//           }

//           .overview-step-copy p {
//             font-size: 9px;
//           }

//           .overview-step-action {
//             font-size: 9px;
//           }

//           .overview-side-column {
//             display: flex;
//           }

//           .overview-quick-grid {
//             grid-template-columns: 1fr;
//           }

//           .overview-security-note {
//             align-items: flex-start;
//             flex-wrap: wrap;
//             padding: 15px;
//           }

//           .overview-security-note > div {
//             flex-basis: calc(100% - 58px);
//           }

//           .overview-security-note > a {
//             margin-left: 56px;
//           }
//         }

//         @media (max-width: 390px) {
//           .overview-welcome-actions {
//             align-items: stretch;
//             flex-direction: column;
//           }

//           .overview-primary-button,
//           .overview-secondary-button {
//             width: 100%;
//           }

//           .overview-step-action {
//             max-width: 70px;
//             white-space: nowrap;
//           }

//           .overview-step-copy strong {
//             font-size: 11px;
//           }

//           .overview-reference-row {
//             gap: 8px;
//           }

//           .overview-reference-row > span,
//           .overview-reference-row > strong {
//             font-size: 9px;
//           }
//         }

//         @media (prefers-reduced-motion: reduce) {
//           *,
//           *::before,
//           *::after {
//             scroll-behavior: auto !important;
//             animation-duration: 0.01ms !important;
//             animation-iteration-count: 1 !important;
//             transition-duration: 0.01ms !important;
//           }
//         }
//       `}</style>
//     </div>
//   );
// }

























"use client";

import Link from "next/link";
import { useMemo } from "react";
import Image from "next/image";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
import { useLiveOrders } from "@/hooks/useLiveOrders";

type VendorStatus =
  | "ACTIVE"
  | "SUBMITTED"
  | "PENDING"
  | "REJECTED"
  | "DRAFT"
  | string;

const moduleLabels: Record<string, string> = {
  FOOD: "Food & Restaurants",
  MART: "Grocery & Mart",
  PHARMACY: "Pharmacy",
  SHOPPING: "Shopping",
  STAY: "Hotels & Stays",
  HOME_SERVICES: "Home Services",
};

const onboardingSteps = [
  {
    key: "PROFILE",
    title: "Personal information",
    description: "Provide your contact and account details.",
    href: "/onboarding/profile",
  },
  {
    key: "BUSINESS",
    title: "Business information",
    description: "Add your business name, address, and category.",
    href: "/onboarding/business",
  },
  {
    key: "BANKING",
    title: "Banking details",
    description: "Provide the details required for settlements.",
    href: "/onboarding/banking",
  },
  {
    key: "DOCUMENTS",
    title: "Required documents",
    description: "Upload your documents for administrator review.",
    href: "/onboarding/documents",
  },
  {
    key: "FEE_PAYMENT",
    title: "Joining fee",
    description: "Complete the configured vendor joining fee.",
    href: "/onboarding/fee-payment",
  },
  {
    key: "REVIEW",
    title: "Submit application",
    description: "Review your details and submit your application.",
    href: "/onboarding/review",
  },
] as const;

function DashboardIcon({
  name,
  size = 20,
}: {
  name: string;
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "store":
      return (
        <svg {...common}>
          <path d="M3 10v10h18V10" />
          <path d="m3 10 2-7h14l2 7" />
          <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
          <path d="M9 20v-6h6v6" />
        </svg>
      );
    case "file":
      return (
        <svg {...common}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6M8 13h8M8 17h8" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="m5 12 4 4L19 6" />
        </svg>
      );
    case "arrow":
      return (
        <svg {...common}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      );
    case "package":
      return (
        <svg {...common}>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="M3 8v8l9 5 9-5V8" />
          <path d="M12 13v8" />
        </svg>
      );
    case "wallet":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="15" rx="2" />
          <path d="M3 9h18M16 14h2" />
          <path d="M7 5V3h11" />
        </svg>
      );
    case "chart":
      return (
        <svg {...common}>
          <path d="M3 3v18h18" />
          <path d="m7 14 4-4 3 3 6-7" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
  }
}

function normalizeStatus(status?: VendorStatus) {
  return (status ?? "DRAFT").toUpperCase();
}

function getStatusDetails(status?: VendorStatus) {
  switch (normalizeStatus(status)) {
    case "ACTIVE":
      return {
        title: "Your vendor account is active",
        description:
          "Your account is approved. Manage orders, catalog, and settlements from this workspace.",
        label: "Active",
        className: "overview-status-active",
      };
    case "SUBMITTED":
      return {
        title: "Your application has been submitted",
        description:
          "Your application is awaiting review by the JUONE administration team.",
        label: "Submitted",
        className: "overview-status-pending",
      };
    case "PENDING":
      return {
        title: "Your application is under review",
        description:
          "The administration team is reviewing your submitted information and documents.",
        label: "Under review",
        className: "overview-status-pending",
      };
    case "REJECTED":
      return {
        title: "Your application needs attention",
        description:
          "Review the feedback from the administration team and update your application as requested.",
        label: "Changes required",
        className: "overview-status-rejected",
      };
    default:
      return {
        title: "Complete your vendor onboarding",
        description:
          "Finish the onboarding steps so your application can be submitted for administrator review.",
        label: "In progress",
        className: "overview-status-draft",
      };
  }
}

function getStepIndex(step?: string) {
  const normalized = (step ?? "").toUpperCase();
  const index = onboardingSteps.findIndex((item) => item.key === normalized);
  if (index >= 0) return index;
  if (normalized === "APPLICATION_STATUS") return onboardingSteps.length;
  return 0;
}

function formatModule(moduleId?: string) {
  if (!moduleId) return "Not selected";
  return moduleLabels[moduleId] ?? moduleId.replaceAll("_", " ");
}

function moduleHomePath(moduleId?: string): string {
  if (!moduleId) return "/dashboard";
  if (moduleId === "HOME_SERVICES") return "/home-services";
  return `/${moduleId.toLowerCase()}`;
}

function catalogPath(moduleId?: string): string {
  switch (moduleId) {
    case "FOOD":
      return "/food/menu";
    case "MART":
      return "/mart/products";
    case "PHARMACY":
      return "/pharmacy/medicines";
    case "SHOPPING":
      return "/shopping/products";
    case "STAY":
      return "/stay/properties";
    case "HOME_SERVICES":
      return "/home-services/services";
    default:
      return "/dashboard";
  }
}

function ordersOrBookingsPath(moduleId?: string): string {
  if (moduleId === "STAY" || moduleId === "HOME_SERVICES") {
    return "/bookings";
  }
  return "/orders/live";
}

export default function VendorDashboardPage() {
  const { user, application, applicationId, moduleId } =
    useVendorDashboard();

  const status = normalizeStatus(application.vendorStatus);
  const statusDetails = getStatusDetails(status);
  const isActive = status === "ACTIVE";
  const isBookingModule =
    moduleId === "STAY" || moduleId === "HOME_SERVICES";

  const {
    newOrdersCount,
    activeOrdersCount,
    completedOrdersCount,
    loading: ordersLoading,
  } = useLiveOrders(isActive && !isBookingModule ? applicationId : undefined);

  const businessName =
    application.businessName?.trim() ||
    application.fullName?.trim() ||
    user.displayName ||
    "Your business";

  const moduleName = formatModule(
    moduleId || application.selectedModule || application.moduleId
  );

  const currentStepIndex = getStepIndex(application.onboardingStep);

  const onboardingProgress = useMemo(() => {
    if (status === "ACTIVE" || status === "SUBMITTED" || status === "PENDING") {
      return 100;
    }
    if (status === "REJECTED") {
      return Math.min(
        95,
        Math.round((currentStepIndex / onboardingSteps.length) * 100)
      );
    }
    return Math.min(
      99,
      Math.round((currentStepIndex / onboardingSteps.length) * 100)
    );
  }, [currentStepIndex, status]);

  const nextStep = useMemo(() => {
    if (status === "REJECTED") {
      return {
        title: "Review required changes",
        description:
          "Open your application status to check the administrator's feedback.",
        href: "/onboarding/application-status",
        buttonLabel: "Review feedback",
      };
    }

    if (status === "SUBMITTED" || status === "PENDING") {
      return {
        title: "Track your application",
        description:
          "Your application has been sent to the administration team.",
        href: "/onboarding/application-status",
        buttonLabel: "View application status",
      };
    }

    if (status === "ACTIVE") {
      return {
        title: isBookingModule ? "Manage bookings" : "Manage live orders",
        description: isBookingModule
          ? "Confirm, start, and complete customer bookings."
          : "Accept new orders and move them through preparation.",
        href: ordersOrBookingsPath(moduleId),
        buttonLabel: isBookingModule ? "Open bookings" : "Open live orders",
      };
    }

    const step =
      onboardingSteps[
        Math.min(currentStepIndex, onboardingSteps.length - 1)
      ];

    return {
      title: step.title,
      description: step.description,
      href: step.href,
      buttonLabel: "Continue onboarding",
    };
  }, [currentStepIndex, status, isBookingModule, moduleId]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  const applicationReference =
    application.vendorId || applicationId || "Pending";

  const quickLinks = useMemo(() => {
    const links = [
      {
        href: ordersOrBookingsPath(moduleId),
        icon: "package" as const,
        iconClass: "overview-icon-orange",
        title: isBookingModule ? "Bookings" : "Live orders",
        subtitle: isBookingModule
          ? "Confirm and manage bookings"
          : "Accept and prepare orders",
      },
      {
        href: catalogPath(moduleId),
        icon: "store" as const,
        iconClass: "overview-icon-purple",
        title: isBookingModule
          ? moduleId === "STAY"
            ? "Properties"
            : "Services"
          : "Catalog",
        subtitle: "Manage your offerings",
      },
      {
        href: "/settlements",
        icon: "wallet" as const,
        iconClass: "overview-icon-green",
        title: "Settlements",
        subtitle: "Payouts and settlement history",
      },
      {
        href: "/settings/documents",
        icon: "file" as const,
        iconClass: "overview-icon-blue",
        title: "Documents",
        subtitle: "View uploaded KYC documents",
      },
    ];
    return links;
  }, [moduleId, isBookingModule]);

  return (
    <div className="overview-page">
      <section className="overview-welcome">
        <div className="overview-welcome-content">
          <div className="overview-eyebrow">
            <span className="overview-eyebrow-dot" />
            VENDOR WORKSPACE
          </div>

          <h1>
            {greeting}, <span>{businessName}</span>
          </h1>

          <p>
            {isActive
              ? `Your ${moduleName} account is live. Use the tools below to manage day-to-day operations.`
              : "Welcome to JUONE. Manage your vendor profile, application, and business tools from one place."}
          </p>

          <div className="overview-welcome-actions">
            <Link href={nextStep.href} className="overview-primary-button">
              {nextStep.buttonLabel}
              <DashboardIcon name="arrow" size={17} />
            </Link>

            <Link
              href={
                isActive
                  ? moduleHomePath(moduleId)
                  : "/onboarding/application-status"
              }
              className="overview-secondary-button"
            >
              {isActive ? `${moduleName} hub` : "Application status"}
            </Link>
          </div>
        </div>

        <div className="overview-welcome-art" aria-hidden="true">
          <div className="overview-art-circle overview-art-circle-one" />
          <div className="overview-art-circle overview-art-circle-two" />
          <div className="overview-art-card">
            <div className="overview-art-card-top">
              <Image
                src="/logo.png"
                alt="JUONE Logo"
                width={38}
                height={38}
                style={{ objectFit: "contain" }}
              />
              <span className="overview-art-card-tag">JUONE</span>
            </div>
            <div className="overview-art-lines">
              <span />
              <span />
              <span />
            </div>
            <div className="overview-art-card-bottom">
              <div className="overview-art-check">
                <DashboardIcon name="check" size={19} />
              </div>
              <div>
                <strong>Vendor workspace</strong>
                <small>One place for your business</small>
              </div>
            </div>
          </div>
          <div className="overview-art-floating overview-art-floating-top">
            <DashboardIcon name="shield" size={20} />
          </div>
          <div className="overview-art-floating overview-art-floating-bottom">
            <DashboardIcon name="chart" size={20} />
          </div>
        </div>
      </section>

      {isActive && !isBookingModule && (
        <section className="overview-stats-grid overview-stats-spaced">
          <article className="overview-stat-card">
            <div className="overview-stat-top">
              <span className="overview-stat-icon overview-icon-orange">
                <DashboardIcon name="package" size={21} />
              </span>
              <span className="overview-stat-caption">NEW</span>
            </div>
            <p className="overview-stat-label">New orders</p>
            <h3>{ordersLoading ? "—" : newOrdersCount}</h3>
            <span className="overview-stat-foot">Awaiting your accept</span>
          </article>

          <article className="overview-stat-card">
            <div className="overview-stat-top">
              <span className="overview-stat-icon overview-icon-purple">
                <DashboardIcon name="clock" size={21} />
              </span>
              <span className="overview-stat-caption">ACTIVE</span>
            </div>
            <p className="overview-stat-label">In progress</p>
            <h3>{ordersLoading ? "—" : activeOrdersCount}</h3>
            <span className="overview-stat-foot">
              Preparing or ready for pickup
            </span>
          </article>

          <article className="overview-stat-card">
            <div className="overview-stat-top">
              <span className="overview-stat-icon overview-icon-green">
                <DashboardIcon name="check" size={21} />
              </span>
              <span className="overview-stat-caption">DONE</span>
            </div>
            <p className="overview-stat-label">Completed</p>
            <h3>{ordersLoading ? "—" : completedOrdersCount}</h3>
            <span className="overview-stat-foot">Terminal orders</span>
          </article>

          <article className="overview-stat-card">
            <div className="overview-stat-top">
              <span className="overview-stat-icon overview-icon-blue">
                <DashboardIcon name="store" size={21} />
              </span>
              <span className="overview-stat-caption">MODULE</span>
            </div>
            <p className="overview-stat-label">Business category</p>
            <h3 title={moduleName}>{moduleName}</h3>
            <span className="overview-stat-foot">Selected module</span>
          </article>
        </section>
      )}

      {!isActive && (
        <>
          <section className="overview-section-heading">
            <div>
              <h2>Your account at a glance</h2>
              <p>
                A summary of your vendor registration and current status.
              </p>
            </div>
            <span className="overview-updated-label">
              <DashboardIcon name="clock" size={14} />
              Account overview
            </span>
          </section>

          <section className="overview-stats-grid">
            <article className="overview-stat-card">
              <div className="overview-stat-top">
                <span className="overview-stat-icon overview-icon-orange">
                  <DashboardIcon name="store" size={21} />
                </span>
                <span className="overview-stat-caption">BUSINESS</span>
              </div>
              <p className="overview-stat-label">Business name</p>
              <h3 title={businessName}>{businessName}</h3>
              <span className="overview-stat-foot">
                Your registered business
              </span>
            </article>

            <article className="overview-stat-card">
              <div className="overview-stat-top">
                <span className="overview-stat-icon overview-icon-purple">
                  <DashboardIcon name="package" size={21} />
                </span>
                <span className="overview-stat-caption">MODULE</span>
              </div>
              <p className="overview-stat-label">Business category</p>
              <h3 title={moduleName}>{moduleName}</h3>
              <span className="overview-stat-foot">
                Selected during onboarding
              </span>
            </article>

            <article className="overview-stat-card">
              <div className="overview-stat-top">
                <span className="overview-stat-icon overview-icon-blue">
                  <DashboardIcon name="file" size={21} />
                </span>
                <span className="overview-stat-caption">APPLICATION</span>
              </div>
              <p className="overview-stat-label">Application status</p>
              <h3 className="overview-stat-status-heading">
                {statusDetails.label}
              </h3>
              <span className="overview-stat-foot">
                Updated by the onboarding workflow
              </span>
            </article>

            <article className="overview-stat-card">
              <div className="overview-stat-top">
                <span className="overview-stat-icon overview-icon-green">
                  <DashboardIcon name="shield" size={21} />
                </span>
                <span className="overview-stat-caption">ACCOUNT</span>
              </div>
              <p className="overview-stat-label">Access status</p>
              <h3>
                {application.accountStatus === "ACTIVE"
                  ? "Enabled"
                  : "Restricted"}
              </h3>
              <span className="overview-stat-foot">
                {application.accountStatus === "ACTIVE"
                  ? "Account marked active"
                  : "Approval may be required"}
              </span>
            </article>
          </section>
        </>
      )}

      <section className="overview-main-grid">
        <div className="overview-left-column">
          {!isActive ? (
            <article className="overview-panel overview-progress-panel">
              <div className="overview-panel-heading">
                <div>
                  <div className="overview-panel-title-row">
                    <span className="overview-panel-icon">
                      <DashboardIcon name="check" size={18} />
                    </span>
                    <h2>Onboarding progress</h2>
                  </div>
                  <p>Track the steps in your vendor registration.</p>
                </div>
                <span className="overview-progress-percent">
                  {onboardingProgress}%
                </span>
              </div>

              <div
                className="overview-progress-track"
                role="progressbar"
                aria-label="Onboarding progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={onboardingProgress}
              >
                <div
                  className="overview-progress-fill"
                  style={{ width: `${onboardingProgress}%` }}
                />
              </div>

              <div className="overview-progress-meta">
                <span>
                  {status === "SUBMITTED" || status === "PENDING"
                    ? "Submitted for administrator review"
                    : status === "REJECTED"
                      ? "Action required"
                      : "Registration in progress"}
                </span>
                <span>
                  {status === "SUBMITTED" || status === "PENDING"
                    ? "Awaiting review"
                    : "Continue setup"}
                </span>
              </div>

              <div className="overview-divider" />

              <div className="overview-step-list">
                {onboardingSteps.map((step, index) => {
                  const isComplete =
                    status === "SUBMITTED" ||
                    status === "PENDING" ||
                    index < currentStepIndex;
                  const isCurrent =
                    status !== "SUBMITTED" &&
                    status !== "PENDING" &&
                    index === currentStepIndex;

                  return (
                    <div
                      className={`overview-step ${
                        isComplete ? "overview-step-complete" : ""
                      } ${isCurrent ? "overview-step-current" : ""}`}
                      key={step.key}
                    >
                      <div className="overview-step-indicator">
                        {isComplete ? (
                          <DashboardIcon name="check" size={15} />
                        ) : (
                          <span>{index + 1}</span>
                        )}
                      </div>
                      <div className="overview-step-copy">
                        <strong>{step.title}</strong>
                        <p>{step.description}</p>
                      </div>
                      {isCurrent && (
                        <Link href={step.href} className="overview-step-action">
                          Continue
                          <DashboardIcon name="arrow" size={14} />
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>

              {status === "REJECTED" && (
                <div className="overview-review-notice">
                  <DashboardIcon name="file" size={18} />
                  <div>
                    <strong>Administrator feedback required</strong>
                    <p>
                      Check your application status for the next steps. The
                      administrator controls approval and rejection.
                    </p>
                    <Link href="/onboarding/application-status">
                      View application feedback
                      <DashboardIcon name="arrow" size={14} />
                    </Link>
                  </div>
                </div>
              )}
            </article>
          ) : (
            <article className="overview-panel overview-progress-panel">
              <div className="overview-panel-heading">
                <div>
                  <div className="overview-panel-title-row">
                    <span className="overview-panel-icon overview-panel-icon-orange">
                      <DashboardIcon name="store" size={18} />
                    </span>
                    <h2>{moduleName}</h2>
                  </div>
                  <p>
                    Your account is active. Use the workspace navigation or the
                    shortcuts below to manage day-to-day operations.
                  </p>
                </div>
              </div>

              <div className="overview-divider" />

              <div className="overview-step-list">
                <div className="overview-step overview-step-complete">
                  <div className="overview-step-indicator">
                    <DashboardIcon name="check" size={15} />
                  </div>
                  <div className="overview-step-copy">
                    <strong>Account approved</strong>
                    <p>Vendor status is ACTIVE under JuERP control.</p>
                  </div>
                </div>
                <div className="overview-step overview-step-current">
                  <div className="overview-step-indicator">
                    <DashboardIcon name="package" size={15} />
                  </div>
                  <div className="overview-step-copy">
                    <strong>
                      {isBookingModule ? "Bookings" : "Orders"}
                    </strong>
                    <p>
                      {isBookingModule
                        ? "Confirm, check in, and complete bookings."
                        : "Accept orders and mark them READY for the captain."}
                    </p>
                  </div>
                  <Link
                    href={ordersOrBookingsPath(moduleId)}
                    className="overview-step-action"
                  >
                    Open
                    <DashboardIcon name="arrow" size={14} />
                  </Link>
                </div>
                <div className="overview-step">
                  <div className="overview-step-indicator">
                    <span>₹</span>
                  </div>
                  <div className="overview-step-copy">
                    <strong>Settlements</strong>
                    <p>
                      View weekly payouts. Commission and fees are set by JuERP.
                    </p>
                  </div>
                  <Link href="/settlements" className="overview-step-action">
                    Open
                    <DashboardIcon name="arrow" size={14} />
                  </Link>
                </div>
              </div>
            </article>
          )}

          <section className="overview-quick-section">
            <div className="overview-section-heading overview-quick-heading">
              <div>
                <h2>Quick access</h2>
                <p>Jump directly to commonly used vendor tools.</p>
              </div>
            </div>

            <div className="overview-quick-grid">
              {quickLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="overview-quick-card"
                >
                  <span className={`overview-quick-icon ${item.iconClass}`}>
                    <DashboardIcon name={item.icon} size={20} />
                  </span>
                  <span className="overview-quick-copy">
                    <strong>{item.title}</strong>
                    <small>{item.subtitle}</small>
                  </span>
                  <DashboardIcon name="arrow" size={14} />
                </Link>
              ))}
            </div>
          </section>
        </div>

        <div className="overview-side-column">
          <article className="overview-panel overview-next-panel">
            <div className="overview-panel-title-row">
              <span className="overview-panel-icon overview-panel-icon-orange">
                <DashboardIcon name="arrow" size={18} />
              </span>
              <h2>Next step</h2>
            </div>

            <div className="overview-next-illustration">
              <div className="overview-next-circle">
                <DashboardIcon
                  name={
                    isActive
                      ? "package"
                      : status === "REJECTED"
                        ? "file"
                        : status === "SUBMITTED" || status === "PENDING"
                          ? "clock"
                          : "check"
                  }
                  size={28}
                />
              </div>
            </div>

            <h3>{nextStep.title}</h3>
            <p className="overview-next-description">{nextStep.description}</p>

            <Link href={nextStep.href} className="overview-next-button">
              {nextStep.buttonLabel}
              <DashboardIcon name="arrow" size={16} />
            </Link>
          </article>

          <article className="overview-panel overview-reference-panel">
            <div className="overview-panel-title-row">
              <span className="overview-panel-icon overview-panel-icon-purple">
                <DashboardIcon name="file" size={18} />
              </span>
              <h2>Application details</h2>
            </div>

            <div className="overview-reference-row">
              <span>Application reference</span>
              <strong title={applicationReference}>
                {applicationReference.length > 23
                  ? `${applicationReference.slice(0, 23)}...`
                  : applicationReference}
              </strong>
            </div>
            <div className="overview-reference-row">
              <span>Vendor module</span>
              <strong>{moduleName}</strong>
            </div>
            <div className="overview-reference-row">
              <span>Contact</span>
              <strong
                title={
                  application.phone ||
                  application.email ||
                  user.email ||
                  "Not provided"
                }
              >
                {application.phone ||
                  application.email ||
                  user.email ||
                  "Not provided"}
              </strong>
            </div>
            <div className="overview-reference-row">
              <span>Account status</span>
              <strong
                className={
                  application.accountStatus === "ACTIVE"
                    ? "overview-inline-active"
                    : "overview-inline-pending"
                }
              >
                {application.accountStatus === "ACTIVE"
                  ? "Active"
                  : "Not active"}
              </strong>
            </div>

            <Link href="/settings" className="overview-reference-link">
              Account settings
              <DashboardIcon name="arrow" size={15} />
            </Link>
          </article>
        </div>
      </section>

      <section className="overview-security-note">
        <span className="overview-security-icon">
          <DashboardIcon name="shield" size={20} />
        </span>
        <div>
          <strong>Your account, your workspace</strong>
          <p>
            Keep your account details and uploaded documents accurate. Vendor
            approval, commissions, and payouts are managed by JuERP.
          </p>
        </div>
        <Link href="/settings">
          Account settings
          <DashboardIcon name="arrow" size={15} />
        </Link>
      </section>

      {/*
        This block is global on purpose. Next's <Link> does not receive the
        scoped class that styled-jsx adds, so with a scoped block every
        Link-based button and card (next-step button, quick-access cards,
        "Open" links) lost its styling. All class names below start with
        "overview-", so nothing leaks into other pages.
      */}
      <style jsx global>{`
        .overview-page {
          width: 100%;
          max-width: 1600px;
          margin: 0 auto;
          padding-bottom: 24px;
          color: #172033;
        }

        /* ---------- welcome banner ---------- */
        .overview-welcome {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          min-height: 225px;
          overflow: hidden;
          padding: 34px 40px;
          border-radius: 20px;
          background: linear-gradient(115deg, #07152d, #142c4d);
          box-shadow: 0 10px 28px rgba(7, 21, 45, 0.12);
        }

        .overview-welcome-content {
          position: relative;
          z-index: 2;
          width: 60%;
          max-width: 700px;
        }

        .overview-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 16px;
          color: #f47719;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .overview-eyebrow-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #f47719;
          box-shadow: 0 0 0 4px rgba(244, 119, 25, 0.18);
        }

        .overview-welcome h1 {
          margin: 0;
          color: #ffffff;
          font-size: clamp(28px, 2.5vw, 38px);
          font-weight: 800;
          line-height: 1.2;
          letter-spacing: -1px;
          overflow-wrap: anywhere;
        }

        .overview-welcome h1 span {
          color: #f47719;
        }

        .overview-welcome-content > p {
          max-width: 540px;
          margin: 14px 0 24px;
          color: #d5dce8;
          font-size: 14px;
          line-height: 1.75;
        }

        .overview-welcome-actions {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
        }

        .overview-primary-button,
        .overview-secondary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-height: 46px;
          padding: 0 20px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
          line-height: 1;
          text-decoration: none;
          white-space: nowrap;
          transition:
            background 0.18s ease,
            transform 0.18s ease;
        }

        .overview-primary-button {
          border: 1px solid #f47719;
          background: #f47719;
          color: #ffffff;
          box-shadow: 0 6px 16px rgba(244, 119, 25, 0.3);
        }

        .overview-primary-button:hover {
          background: #e9680b;
          transform: translateY(-1px);
        }

        .overview-secondary-button {
          border: 1px solid #60738f;
          background: #263d5d;
          color: #ffffff;
        }

        .overview-secondary-button:hover {
          background: #344d70;
        }

        .overview-welcome-art {
          position: relative;
          display: grid;
          width: 36%;
          min-width: 220px;
          min-height: 190px;
          place-items: center;
        }

        .overview-art-circle {
          position: absolute;
          border: 1px solid rgba(244, 119, 25, 0.25);
          border-radius: 50%;
        }

        .overview-art-circle-one {
          width: 220px;
          height: 220px;
        }

        .overview-art-circle-two {
          width: 165px;
          height: 165px;
        }

        .overview-art-card {
          position: relative;
          z-index: 1;
          width: 245px;
          max-width: 100%;
          padding: 18px;
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: 17px;
          background: rgba(255, 255, 255, 0.95);
          box-shadow: 0 15px 45px rgba(0, 0, 0, 0.25);
          transform: rotate(-3deg);
        }

        .overview-art-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .overview-art-card-tag {
          color: #d96510;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .overview-art-lines {
          display: flex;
          flex-direction: column;
          gap: 7px;
          margin: 20px 0;
        }

        .overview-art-lines span {
          display: block;
          height: 6px;
          border-radius: 999px;
          background: #fff1e4;
        }

        .overview-art-lines span:first-child {
          width: 78%;
          background: #ffd9b8;
        }

        .overview-art-lines span:nth-child(2) {
          width: 92%;
        }

        .overview-art-lines span:nth-child(3) {
          width: 56%;
        }

        .overview-art-card-bottom {
          display: flex;
          align-items: center;
          gap: 10px;
          padding-top: 13px;
          border-top: 1px solid #f1f3f6;
        }

        .overview-art-check {
          display: grid;
          width: 33px;
          height: 33px;
          place-items: center;
          border-radius: 10px;
          background: #dcfce7;
          color: #15803d;
        }

        .overview-art-card-bottom > div:last-child {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .overview-art-card-bottom strong {
          color: #172033;
          font-size: 11px;
        }

        .overview-art-card-bottom small {
          color: #64748b;
          font-size: 9px;
        }

        .overview-art-floating {
          position: absolute;
          z-index: 2;
          display: grid;
          width: 43px;
          height: 43px;
          place-items: center;
          border-radius: 13px;
          background: #ffffff;
          color: #d96510;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
        }

        .overview-art-floating-top {
          top: 6px;
          right: 8px;
          transform: rotate(8deg);
        }

        .overview-art-floating-bottom {
          bottom: 3px;
          left: 0;
          color: #15803d;
          transform: rotate(-8deg);
        }

        /* ---------- section headings ---------- */
        .overview-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          margin: 30px 0 18px;
        }

        .overview-section-heading h2 {
          margin: 0 0 6px;
          color: #07152d;
          font-size: 17px;
          font-weight: 800;
          letter-spacing: -0.3px;
        }

        .overview-section-heading p {
          margin: 0;
          color: #718096;
          font-size: 12px;
          line-height: 1.6;
        }

        .overview-updated-label {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #8491a3;
          font-size: 11px;
          white-space: nowrap;
        }

        /* ---------- stat cards ---------- */
        .overview-stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
        }

        .overview-stats-spaced {
          margin-top: 22px;
        }

        .overview-stat-card {
          min-width: 0;
          min-height: 155px;
          padding: 21px;
          border: 1px solid #e8ecf2;
          border-radius: 16px;
          background: #ffffff;
          box-shadow: 0 4px 14px rgba(7, 21, 45, 0.05);
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease,
            border-color 0.2s ease;
        }

        .overview-stat-card:hover {
          transform: translateY(-3px);
          border-color: #f47719;
          box-shadow: 0 8px 22px rgba(7, 21, 45, 0.09);
        }

        .overview-stat-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 18px;
        }

        .overview-stat-icon,
        .overview-quick-icon {
          display: grid;
          width: 44px;
          height: 44px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 12px;
        }

        .overview-icon-orange {
          color: #d96510;
          background: #fff1e4;
        }

        .overview-icon-purple {
          color: #7c3aed;
          background: #f3e8ff;
        }

        .overview-icon-blue {
          color: #2563eb;
          background: #dbeafe;
        }

        .overview-icon-green {
          color: #15803d;
          background: #dcfce7;
        }

        .overview-stat-caption {
          color: #8491a3;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.1px;
        }

        .overview-stat-label {
          margin: 0 0 9px;
          color: #64748b;
          font-size: 12px;
          font-weight: 600;
        }

        .overview-stat-card h3 {
          margin: 0;
          overflow: hidden;
          color: #07152d;
          font-size: 19px;
          font-weight: 800;
          letter-spacing: -0.3px;
          line-height: 1.35;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .overview-stat-card .overview-stat-status-heading {
          font-size: 17px;
        }

        .overview-stat-foot {
          display: block;
          margin-top: 9px;
          color: #8491a3;
          font-size: 11px;
          line-height: 1.6;
        }

        /* ---------- main grid and panels ---------- */
        .overview-main-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.55fr) minmax(290px, 0.85fr);
          align-items: start;
          gap: 20px;
          margin-top: 24px;
        }

        .overview-left-column,
        .overview-side-column {
          min-width: 0;
        }

        .overview-side-column {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .overview-panel {
          min-width: 0;
          padding: 24px;
          border: 1px solid #e8ecf2;
          border-radius: 17px;
          background: #ffffff;
          box-shadow: 0 4px 16px rgba(7, 21, 45, 0.04);
          transition:
            box-shadow 0.2s ease,
            border-color 0.2s ease;
        }

        .overview-panel:hover {
          border-color: #d7dfea;
          box-shadow: 0 8px 22px rgba(7, 21, 45, 0.07);
        }

        .overview-panel-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
        }

        .overview-panel-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .overview-panel-title-row h2 {
          margin: 0;
          color: #07152d;
          font-size: 16px;
          font-weight: 800;
        }

        .overview-panel-icon {
          display: grid;
          width: 36px;
          height: 36px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 11px;
          background: #f1f5f9;
          color: #64748b;
        }

        .overview-panel-icon-orange {
          color: #d96510;
          background: #fff1e4;
        }

        .overview-panel-icon-purple {
          color: #7c3aed;
          background: #f3e8ff;
        }

        .overview-panel-heading > div > p {
          margin: 10px 0 0;
          color: #718096;
          font-size: 13px;
          line-height: 1.7;
        }

        .overview-progress-percent {
          color: #d96510;
          font-size: 22px;
          font-weight: 800;
          white-space: nowrap;
        }

        .overview-progress-track {
          width: 100%;
          height: 8px;
          margin-top: 23px;
          overflow: hidden;
          border-radius: 999px;
          background: #f1f5f9;
        }

        .overview-progress-fill {
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #f47719, #d96510);
          transition: width 0.3s ease;
        }

        .overview-progress-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-top: 10px;
          color: #718096;
          font-size: 11px;
        }

        .overview-divider {
          height: 1px;
          margin: 22px 0 8px;
          background: #e8ecf2;
        }

        /* ---------- steps ---------- */
        .overview-step-list {
          display: flex;
          flex-direction: column;
        }

        .overview-step {
          display: flex;
          align-items: center;
          gap: 14px;
          min-width: 0;
          padding: 14px 0;
          border-bottom: 1px solid #f1f3f6;
        }

        .overview-step:last-child {
          border-bottom: 0;
        }

        .overview-step-indicator {
          display: grid;
          width: 32px;
          height: 32px;
          flex-shrink: 0;
          place-items: center;
          border: 1px solid #e2e8f0;
          border-radius: 50%;
          background: #f8fafc;
          color: #64748b;
          font-size: 12px;
          font-weight: 700;
        }

        .overview-step-complete .overview-step-indicator {
          border-color: #bbf7d0;
          background: #dcfce7;
          color: #15803d;
        }

        .overview-step-current .overview-step-indicator {
          border-color: #fed7aa;
          background: #fff1e4;
          color: #d96510;
          box-shadow: 0 0 0 4px rgba(244, 119, 25, 0.08);
        }

        .overview-step-copy {
          flex: 1;
          min-width: 0;
        }

        .overview-step-copy strong {
          display: block;
          margin-bottom: 4px;
          color: #07152d;
          font-size: 14px;
          font-weight: 700;
          line-height: 1.5;
        }

        .overview-step-copy p {
          margin: 0;
          color: #718096;
          font-size: 12px;
          line-height: 1.7;
        }

        .overview-step-action {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
          padding: 7px 12px;
          border: 1px solid #fcd9b8;
          border-radius: 999px;
          background: #fff9f3;
          color: #d96510;
          font-size: 12px;
          font-weight: 700;
          line-height: 1;
          text-decoration: none;
          white-space: nowrap;
          transition: background 0.18s ease;
        }

        .overview-step-action:hover {
          background: #fff1e4;
        }

        .overview-review-notice {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-top: 15px;
          padding: 14px;
          border: 1px solid #fed7aa;
          border-radius: 12px;
          background: #fff9f3;
          color: #d96510;
        }

        .overview-review-notice > div {
          flex: 1;
          min-width: 0;
        }

        .overview-review-notice strong {
          display: block;
          margin-bottom: 7px;
          font-size: 13px;
        }

        .overview-review-notice p {
          margin: 0 0 10px;
          color: #9a3412;
          font-size: 12px;
          line-height: 1.7;
        }

        .overview-review-notice a {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #d96510;
          font-size: 12px;
          font-weight: 800;
          text-decoration: none;
        }

        /* ---------- next step panel ---------- */
        .overview-next-panel {
          text-align: center;
        }

        .overview-next-panel .overview-panel-title-row {
          margin-bottom: 18px;
          text-align: left;
        }

        .overview-next-illustration {
          display: grid;
          min-height: 112px;
          margin: 0 auto 6px;
          place-items: center;
          overflow: hidden;
          border: 1px solid #ffedd5;
          border-radius: 14px;
          background: radial-gradient(
            circle at center,
            #ffffff 0,
            #fffaf6 52%,
            #ffedd5 100%
          );
        }

        .overview-next-circle {
          display: grid;
          width: 72px;
          height: 72px;
          place-items: center;
          border: 1px solid #fce0cb;
          border-radius: 22px;
          background: #fff4eb;
          color: #f47719;
          box-shadow: 0 7px 20px rgba(154, 52, 18, 0.08);
        }

        .overview-next-panel h3 {
          margin: 16px 0 8px;
          color: #07152d;
          font-size: 17px;
          font-weight: 800;
          line-height: 1.4;
        }

        .overview-next-description {
          max-width: 320px;
          margin: 0 auto;
          color: #718096;
          font-size: 13px;
          line-height: 1.7;
        }

        .overview-next-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          width: 100%;
          min-height: 46px;
          margin-top: 20px;
          padding: 12px 18px;
          border-radius: 10px;
          background: #f47719;
          color: #ffffff;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
          box-shadow: 0 6px 16px rgba(244, 119, 25, 0.28);
          transition:
            background 0.2s ease,
            transform 0.2s ease;
        }

        .overview-next-button:hover {
          background: #e9680b;
          transform: translateY(-1px);
        }

        /* ---------- application details ---------- */
        .overview-reference-panel > .overview-panel-title-row {
          margin-bottom: 18px;
        }

        .overview-reference-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          min-height: 43px;
          padding: 11px 0;
          border-bottom: 1px solid #f1f3f6;
        }

        .overview-reference-row > span {
          flex-shrink: 0;
          color: #64748b;
          font-size: 12px;
        }

        .overview-reference-row > strong {
          max-width: 60%;
          overflow-wrap: anywhere;
          color: #172033;
          font-size: 12px;
          font-weight: 600;
          text-align: right;
        }

        .overview-reference-row > .overview-inline-active {
          color: #15803d;
        }

        .overview-reference-row > .overview-inline-pending {
          color: #b45309;
        }

        .overview-reference-link {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-top: 18px;
          color: #f47719;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
        }

        /* ---------- quick access ---------- */
        .overview-quick-section {
          margin-top: 28px;
        }

        .overview-quick-heading {
          margin-top: 0;
        }

        .overview-quick-heading h2 {
          font-size: 16px;
        }

        .overview-quick-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .overview-quick-card {
          display: flex;
          align-items: center;
          gap: 14px;
          width: 100%;
          min-width: 0;
          min-height: 88px;
          padding: 16px;
          border: 1px solid #e8ecf2;
          border-radius: 14px;
          background: #ffffff;
          color: #172033;
          text-decoration: none;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.04);
          transition:
            border-color 0.2s ease,
            box-shadow 0.2s ease,
            transform 0.2s ease;
        }

        .overview-quick-card:hover {
          transform: translateY(-2px);
          border-color: #f47719;
          box-shadow: 0 6px 16px rgba(7, 21, 45, 0.08);
        }

        .overview-quick-icon {
          width: 46px;
          height: 46px;
          flex: 0 0 46px;
        }

        .overview-quick-copy {
          display: flex;
          flex: 1 1 auto;
          flex-direction: column;
          justify-content: center;
          gap: 5px;
          min-width: 0;
        }

        .overview-quick-copy strong {
          color: #07152d;
          font-size: 14px;
          font-weight: 700;
          line-height: 1.4;
        }

        .overview-quick-copy small {
          color: #64748b;
          font-size: 12px;
          line-height: 1.5;
        }

        .overview-quick-card > svg {
          flex: 0 0 auto;
          margin-left: auto;
          color: #94a3b8;
        }

        .overview-quick-card:hover > svg {
          color: #f47719;
        }

        /* ---------- account note ---------- */
        .overview-security-note {
          display: flex;
          align-items: center;
          gap: 16px;
          width: 100%;
          margin-top: 24px;
          padding: 20px 24px;
          border: 1px solid #e8ecf2;
          border-radius: 16px;
          background: #ffffff;
        }

        .overview-security-icon {
          display: grid;
          width: 48px;
          height: 48px;
          flex: 0 0 48px;
          place-items: center;
          border-radius: 13px;
          background: #dcfce7;
          color: #15803d;
        }

        .overview-security-note > div {
          flex: 1 1 auto;
          min-width: 0;
        }

        .overview-security-note strong {
          display: block;
          margin-bottom: 6px;
          color: #07152d;
          font-size: 14px;
          font-weight: 700;
        }

        .overview-security-note p {
          margin: 0;
          color: #64748b;
          font-size: 12px;
          line-height: 1.7;
        }

        .overview-security-note > a {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          flex-shrink: 0;
          color: #f47719;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
        }

        /* ---------- responsive ---------- */
        @media (max-width: 1300px) {
          .overview-stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (min-width: 1001px) and (max-width: 1200px) {
          .overview-main-grid {
            grid-template-columns: minmax(0, 1.3fr) minmax(270px, 0.9fr);
            gap: 15px;
          }

          .overview-panel {
            padding: 18px;
          }
        }

        @media (max-width: 1000px) {
          .overview-welcome-art {
            min-width: 190px;
          }

          .overview-art-card {
            width: 205px;
            padding: 14px;
          }

          .overview-art-circle-one {
            width: 190px;
            height: 190px;
          }

          .overview-art-circle-two {
            width: 145px;
            height: 145px;
          }

          .overview-main-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 18px;
          }

          .overview-side-column {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            align-items: start;
            gap: 16px;
          }
        }

        @media (max-width: 650px) {
          .overview-welcome {
            min-height: auto;
            padding: 22px 18px;
            border-radius: 16px;
          }

          .overview-welcome-content {
            width: 100%;
            max-width: none;
          }

          .overview-welcome h1 {
            font-size: clamp(23px, 6vw, 28px);
          }

          .overview-welcome-art {
            display: none;
          }

          .overview-welcome-actions {
            flex-direction: column;
            align-items: stretch;
          }

          .overview-primary-button,
          .overview-secondary-button {
            width: 100%;
          }

          .overview-section-heading {
            align-items: flex-start;
            margin-top: 25px;
          }

          .overview-updated-label {
            display: none;
          }

          .overview-stats-grid {
            gap: 12px;
          }

          .overview-stat-card {
            min-height: 0;
            padding: 15px;
          }

          .overview-stat-top {
            margin-bottom: 14px;
          }

          .overview-stat-icon {
            width: 38px;
            height: 38px;
          }

          .overview-stat-card h3 {
            white-space: normal;
            overflow-wrap: anywhere;
          }

          .overview-panel {
            padding: 17px;
          }

          .overview-side-column {
            display: flex;
          }

          .overview-quick-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 10px;
          }

          .overview-security-note {
            flex-wrap: wrap;
            align-items: flex-start;
            padding: 16px;
          }

          .overview-security-note > div {
            flex: 1 1 calc(100% - 64px);
          }

          .overview-security-note > a {
            margin-left: 64px;
          }
            .overview-page {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow-x: clip;
}

.overview-welcome,
.overview-stats-grid,
.overview-main-grid,
.overview-side-column,
.overview-panel,
.overview-quick-grid {
  min-width: 0;
  width: 100%;
}

.overview-reference-row {
  align-items: flex-start;
  gap: 8px;
}

.overview-reference-row > span {
  flex: 1 1 45%;
  min-width: 0;
}

.overview-reference-row > strong {
  flex: 1 1 55%;
  max-width: 55%;
  text-align: right;
  overflow-wrap: anywhere;
}
        }

        @media (max-width: 380px) {
          .overview-stats-grid {
            gap: 8px;
          }

          .overview-stat-card {
            padding: 11px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .overview-page *,
          .overview-page *::before,
          .overview-page *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}