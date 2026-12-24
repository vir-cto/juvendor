// "use client";
// import {
//   createContext,
//   useCallback,
//   useContext,
//   useEffect,
//   useState,
//   type ReactNode,
// } from "react";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import {
//   onAuthStateChanged,
//   signOut,
//   type User,
// } from "firebase/auth";
// import {
//   doc,
//   getDoc,
// } from "firebase/firestore";
// import {
//   auth,
//   db,
// } from "@/lib/firebase/config";
// type VendorApplication = {
//   vendorId?: string;
//   ownerUid?: string;
//   selectedModule?: string;
//   moduleId?: string;
//   businessName?: string;
//   fullName?: string;
//   email?: string;
//   phone?: string;
//   vendorStatus?: string;
//   accountStatus?: string;
//   onboardingStep?: string;
// };
// type DashboardContextValue = {
//   user: User;
//   application: VendorApplication;
//   applicationId: string;
//   refreshApplication: () => Promise<void>;
// };
// const DashboardContext =
//   createContext<DashboardContextValue | null>(null);
// export function useVendorDashboard() {
//   const context = useContext(DashboardContext);
//   if (!context) {
//     throw new Error(
//       "useVendorDashboard must be used inside the dashboard layout."
//     );
//   }
//   return context;
// }
// const navigationItems = [
//   {
//     label: "Overview",
//     href: "/",
//     icon: "grid",
//   },
//   {
//     label: "Orders",
//     href: "/orders/live",
//     icon: "package",
//   },
//   {
//     label: "Order History",
//     href: "/orders/history",
//     icon: "history",
//   },
//   {
//     label: "Menu / Products",
//     href: "/menu",
//     icon: "store",
//   },
//   {
//     label: "Stock Control",
//     href: "/stock-control",
//     icon: "boxes",
//   },
//   {
//     label: "Categories",
//     href: "/categories",
//     icon: "layers",
//   },
//   {
//     label: "Add-ons",
//     href: "/add-ons",
//     icon: "plus",
//   },
//   {
//     label: "Store Settings",
//     href: "/store-settings",
//     icon: "settings",
//   },
//   {
//     label: "KYC Documents",
//     href: "/kyc-documents",
//     icon: "file",
//   },
//   {
//     label: "Payouts",
//     href: "/financials/payouts",
//     icon: "wallet",
//   },
//   {
//     label: "Ledger",
//     href: "/financials/ledger",
//     icon: "receipt",
//   },
//   {
//     label: "Tax Invoices",
//     href: "/financials/tax-invoices",
//     icon: "invoice",
//   },
//   {
//     label: "Analytics",
//     href: "/analytics",
//     icon: "chart",
//   },
//   {
//     label: "Ratings",
//     href: "/ratings",
//     icon: "star",
//   },
//   {
//     label: "Settings",
//     href: "/settings",
//     icon: "settings",
//   },
// ] as const;
// const moduleLabels: Record<string, string> = {
//   FOOD: "Food & Restaurants",
//   MART: "Grocery & Mart",
//   PHARMACY: "Pharmacy",
//   SHOPPING: "Shopping",
//   STAY: "Hotels & Stays",
//   HOME_SERVICES: "Home Services",
// };
// function getModuleLabel(moduleId?: string) {
//   if (!moduleId) {
//     return "Vendor";
//   }
//   return moduleLabels[moduleId] ?? moduleId.replaceAll("_", " ");
// }
// function Icon({
//   name,
//   size = 20,
// }: {
//   name: string;
//   size?: number;
// }) {
//   const common = {
//     width: size,
//     height: size,
//     viewBox: "0 0 24 24",
//     fill: "none",
//     stroke: "currentColor",
//     strokeWidth: 1.8,
//     strokeLinecap: "round" as const,
//     strokeLinejoin: "round" as const,
//     "aria-hidden": true as const,
//   };
//   switch (name) {
//     case "grid":
//       return (
//         <svg {...common}>
//           <rect x="3" y="3" width="7" height="7" rx="1.5" />
//           <rect x="14" y="3" width="7" height="7" rx="1.5" />
//           <rect x="3" y="14" width="7" height="7" rx="1.5" />
//           <rect x="14" y="14" width="7" height="7" rx="1.5" />
//         </svg>
//       );
//     case "package":
//       return (
//         <svg {...common}>
//           <path d="m12 3 9 5-9 5-9-5 9-5Z" />
//           <path d="M3 8v8l9 5 9-5V8" />
//           <path d="M12 13v8" />
//         </svg>
//       );
//     case "history":
//       return (
//         <svg {...common}>
//           <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
//           <path d="M3 3v5h5" />
//           <path d="M12 7v5l3 2" />
//         </svg>
//       );
//     case "store":
//       return (
//         <svg {...common}>
//           <path d="M3 10v10h18V10" />
//           <path d="m3 10 2-7h14l2 7" />
//           <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
//           <path d="M9 20v-6h6v6" />
//         </svg>
//       );
//     case "boxes":
//       return (
//         <svg {...common}>
//           <path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z" />
//           <path d="M4 7.5V16l8 5 8-5V7.5" />
//           <path d="M12 12v9" />
//           <path d="m8 5.2 8 4.6" />
//         </svg>
//       );
//     case "layers":
//       return (
//         <svg {...common}>
//           <path d="m12 3 9 5-9 5-9-5 9-5Z" />
//           <path d="m3 12 9 5 9-5" />
//           <path d="m3 16 9 5 9-5" />
//         </svg>
//       );
//     case "plus":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="9" />
//           <path d="M12 8v8M8 12h8" />
//         </svg>
//       );
//     case "settings":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="3" />
//           <path d="m19.4 15 .1.1 1.1 1.8-1.8 3.1-2.1-.5a8 8 0 0 1-1.8 1l-.6 2.1h-3.6l-.6-2.1a8 8 0 0 1-1.8-1l-2.1.5-1.8-3.1L5.5 15a8 8 0 0 1 0-2l-1.1-1.8 1.8-3.1 2.1.5a8 8 0 0 1 1.8-1l.6-2.1h3.6l.6 2.1a8 8 0 0 1 1.8 1l2.1-.5 1.8 3.1-1.1 1.8a8 8 0 0 1-.1 2Z" transform="translate(0 -1)" />
//         </svg>
//       );
//     case "file":
//       return (
//         <svg {...common}>
//           <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
//           <path d="M14 2v6h6M8 13h8M8 17h8" />
//         </svg>
//       );
//     case "wallet":
//       return (
//         <svg {...common}>
//           <rect x="3" y="5" width="18" height="15" rx="2" />
//           <path d="M3 9h18" />
//           <path d="M16 14h2" />
//           <path d="M7 5V3h11" />
//         </svg>
//       );
//     case "receipt":
//       return (
//         <svg {...common}>
//           <path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z" />
//           <path d="M8 8h8M8 12h8M8 16h4" />
//         </svg>
//       );
//     case "invoice":
//       return (
//         <svg {...common}>
//           <path d="M6 2h9l5 5v15H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />
//           <path d="M14 2v6h6M8 13h8M8 17h8" />
//         </svg>
//       );
//     case "chart":
//       return (
//         <svg {...common}>
//           <path d="M3 3v18h18" />
//           <path d="m7 14 4-4 3 3 6-7" />
//         </svg>
//       );
//     case "star":
//       return (
//         <svg {...common}>
//           <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
//         </svg>
//       );
//     case "menu":
//       return (
//         <svg {...common}>
//           <path d="M4 6h16M4 12h16M4 18h16" />
//         </svg>
//       );
//     case "bell":
//       return (
//         <svg {...common}>
//           <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
//           <path d="M10 21h4" />
//         </svg>
//       );
//     case "logout":
//       return (
//         <svg {...common}>
//           <path d="M10 17l5-5-5-5" />
//           <path d="M15 12H3" />
//           <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
//         </svg>
//       );
//     case "arrow":
//       return (
//         <svg {...common}>
//           <path d="M5 12h14M13 6l6 6-6 6" />
//         </svg>
//       );
//     case "shield":
//       return (
//         <svg {...common}>
//           <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
//           <path d="m9 12 2 2 4-4" />
//         </svg>
//       );
//     case "clock":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="9" />
//           <path d="M12 7v5l3 2" />
//         </svg>
//       );
//     default:
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="9" />
//         </svg>
//       );
//   }
// }
// function getStatusLabel(status?: string) {
//   switch ((status ?? "").toUpperCase()) {
//     case "ACTIVE":
//       return "Active";
//     case "SUBMITTED":
//       return "Submitted for review";
//     case "PENDING":
//       return "Under review";
//     case "REJECTED":
//       return "Changes required";
//     case "DRAFT":
//       return "Draft";
//     default:
//       return "Not submitted";
//   }
// }
// function getStatusClass(status?: string) {
//   switch ((status ?? "").toUpperCase()) {
//     case "ACTIVE":
//       return "status-active";
//     case "SUBMITTED":
//     case "PENDING":
//       return "status-pending";
//     case "REJECTED":
//       return "status-rejected";
//     default:
//       return "status-draft";
//   }
// }
// function DashboardLoading() {
//   return (
//     <main className="vd-loading-screen">
//       <div className="vd-loading-card">
//         <div className="vd-loading-logo">JU</div>
//         <div className="vd-spinner" />
//         <h2>Preparing your workspace</h2>
//         <p>Checking your account and vendor application...</p>
//       </div>
//       <style jsx>{`
//         .vd-loading-screen {
//           min-height: 100vh;
//           display: grid;
//           place-items: center;
//           background: #fffaf5;
//           padding: 24px;
//           font-family: Arial, sans-serif;
//         }
//         .vd-loading-card {
//           width: 100%;
//           max-width: 360px;
//           text-align: center;
//           padding: 36px 24px;
//           border: 1px solid #f3e7da;
//           border-radius: 22px;
//           background: #ffffff;
//           box-shadow: 0 16px 48px rgba(91, 54, 21, 0.07);
//         }
//         .vd-loading-logo {
//           width: 54px;
//           height: 54px;
//           margin: 0 auto 22px;
//           display: grid;
//           place-items: center;
//           border-radius: 16px;
//           background: #F47B20;
//           color: #ffffff;
//           font-weight: 800;
//           font-size: 21px;
//         }
//         .vd-spinner {
//           width: 28px;
//           height: 28px;
//           margin: 0 auto 18px;
//           border: 3px solid #ffedd5;
//           border-top-color: #F47B20;
//           border-radius: 50%;
//           animation: spin 0.8s linear infinite;
//         }
//         h2 {
//           margin: 0 0 8px;
//           color: #242424;
//           font-size: 19px;
//         }
//         p {
//           margin: 0;
//           color: #666666;
//           font-size: 13px;
//           line-height: 1.6;
//         }
//         @keyframes spin {
//           to {
//             transform: rotate(360deg);
//           }
//         }
//         @media (prefers-reduced-motion: reduce) {
//           .vd-spinner {
//             animation: none;
//           }
//         }
//       `}</style>
//     </main>
//   );
// }
// export default function DashboardLayout({
//   children,
// }: {
//   children: ReactNode;
// }) {
//   const router = useRouter();
//   const pathname = usePathname();
//   const [user, setUser] = useState<User | null>(null);
//   const [application, setApplication] =
//     useState<VendorApplication | null>(null);
//   const [applicationId, setApplicationId] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [signingOut, setSigningOut] = useState(false);
//   const loadApplication = useCallback(
//     async (currentUser: User) => {
//       const storedApplicationId =
//         typeof window !== "undefined"
//           ? window.sessionStorage.getItem("juvendor_application_id")
//           : null;
//       const storedModule =
//         typeof window !== "undefined"
//           ? window.sessionStorage.getItem("juvendor_selected_module")
//           : null;
//       let foundApplicationId = storedApplicationId ?? "";
//       let foundApplication: VendorApplication | null = null;
//       if (foundApplicationId) {
//         const applicationRef = doc(
//           db,
//           "vendors",
//           foundApplicationId
//         );
//         const applicationSnapshot = await getDoc(applicationRef);
//         if (applicationSnapshot.exists()) {
//           const data =
//             applicationSnapshot.data() as VendorApplication;
//           if (data.ownerUid === currentUser.uid) {
//             foundApplication = data;
//           } else {
//             foundApplicationId = "";
//           }
//         } else {
//           foundApplicationId = "";
//         }
//       }
//       if (!foundApplication) {
//         const fallbackId =
//           storedModule
//             ? `${currentUser.uid}_${storedModule}`
//             : "";
//         if (fallbackId) {
//           const fallbackSnapshot = await getDoc(
//             doc(db, "vendors", fallbackId)
//           );
//           if (fallbackSnapshot.exists()) {
//             const data =
//               fallbackSnapshot.data() as VendorApplication;
//             if (data.ownerUid === currentUser.uid) {
//               foundApplication = data;
//               foundApplicationId = fallbackId;
//             }
//           }
//         }
//       }
//       if (!foundApplication) {
//         router.replace("/onboarding/modules");
//         return;
//       }
//       if (
//         foundApplication.vendorStatus === "DRAFT" ||
//         !foundApplication.vendorStatus
//       ) {
//         router.replace("/onboarding/application-status");
//         return;
//       }
//       setApplication(foundApplication);
//       setApplicationId(foundApplicationId);
//       if (typeof window !== "undefined") {
//         window.sessionStorage.setItem(
//           "juvendor_application_id",
//           foundApplicationId
//         );
//       }
//     },
//     [router]
//   );
//   useEffect(() => {
//     const unsubscribe = onAuthStateChanged(
//       auth,
//       async (currentUser) => {
//         setLoading(true);
//         setError("");
//         if (!currentUser) {
//           setUser(null);
//           setApplication(null);
//           router.replace("/login");
//           setLoading(false);
//           return;
//         }
//         try {
//           setUser(currentUser);
//           await loadApplication(currentUser);
//         } catch (caughtError) {
//           console.error(
//             "Unable to load the vendor dashboard:",
//             caughtError
//           );
//           setError(
//             "We couldn't load your vendor account. Check your connection and try again."
//           );
//         } finally {
//           setLoading(false);
//         }
//       }
//     );
//     return () => unsubscribe();
//   }, [loadApplication, router]);
//   const refreshApplication = useCallback(async () => {
//     if (!user) {
//       return;
//     }
//     setError("");
//     try {
//       await loadApplication(user);
//     } catch (caughtError) {
//       console.error(caughtError);
//       setError("Unable to refresh your vendor account.");
//     }
//   }, [loadApplication, user]);
//   const handleSignOut = async () => {
//     if (signingOut) {
//       return;
//     }
//     setSigningOut(true);
//     try {
//       await signOut(auth);
//       if (typeof window !== "undefined") {
//         window.sessionStorage.removeItem(
//           "juvendor_application_id"
//         );
//         window.sessionStorage.removeItem(
//           "juvendor_selected_module"
//         );
//       }
//       router.replace("/login");
//     } catch (caughtError) {
//       console.error("Sign-out failed:", caughtError);
//       setError("Unable to sign out. Please try again.");
//       setSigningOut(false);
//     }
//   };
//   const isActiveRoute = (href: string) => {
//     if (href === "/") {
//       return pathname === "/";
//     }
//     return pathname === href || pathname.startsWith(`${href}/`);
//   };
//   if (loading) {
//     return <DashboardLoading />;
//   }
//   if (!user || !application) {
//     return (
//       <main className="vd-error-screen">
//         <div className="vd-error-card">
//           <div className="vd-error-icon">
//             <Icon name="shield" size={28} />
//           </div>
//           <h2>Unable to open your workspace</h2>
//           <p>
//             {error ||
//               "Your vendor application could not be loaded."}
//           </p>
//           <button
//             type="button"
//             className="vd-primary-button"
//             onClick={() => router.replace("/onboarding/application-status")}
//           >
//             View application status
//           </button>
//           <button
//             type="button"
//             className="vd-text-button"
//             onClick={() => router.replace("/login")}
//           >
//             Return to login
//           </button>
//         </div>
//         <style jsx>{`
//           .vd-error-screen {
//             min-height: 100vh;
//             display: grid;
//             place-items: center;
//             padding: 24px;
//             background: #fffaf5;
//             font-family: Arial, sans-serif;
//           }
//           .vd-error-card {
//             width: 100%;
//             max-width: 420px;
//             padding: 32px;
//             text-align: center;
//             border: 1px solid #f3e7da;
//             border-radius: 20px;
//             background: #ffffff;
//           }
//           .vd-error-icon {
//             width: 58px;
//             height: 58px;
//             display: grid;
//             place-items: center;
//             margin: 0 auto 18px;
//             border-radius: 18px;
//             color: #D96510;
//             background: #FFF1E4;
//           }
//           h2 {
//             color: #242424;
//             font-size: 21px;
//             margin: 0 0 10px;
//           }
//           p {
//             color: #666666;
//             line-height: 1.7;
//             font-size: 14px;
//             margin: 0 0 22px;
//           }
//           .vd-primary-button,
//           .vd-text-button {
//             width: 100%;
//             border: 0;
//             cursor: pointer;
//             font: inherit;
//           }
//           .vd-primary-button {
//             border-radius: 11px;
//             padding: 13px 16px;
//             color: white;
//             background: #F47B20;
//             font-weight: 700;
//           }
//           .vd-text-button {
//             margin-top: 14px;
//             background: transparent;
//             color: #666666;
//             padding: 8px;
//           }
//         `}</style>
//       </main>
//     );
//   }
//   const status = application.vendorStatus;
//   const displayName =
//     application.businessName ||
//     application.fullName ||
//     user.displayName ||
//     "Vendor";
//   return (
//     <DashboardContext.Provider
//       value={{
//         user,
//         application,
//         applicationId,
//         refreshApplication,
//       }}
//     >
//       <div className="vd-shell">
//         {sidebarOpen && (
//           <button
//             type="button"
//             aria-label="Close navigation"
//             className="vd-sidebar-overlay"
//             onClick={() => setSidebarOpen(false)}
//           />
//         )}
//         <aside
//           className={`vd-sidebar ${
//             sidebarOpen ? "vd-sidebar-open" : ""
//           }`}
//         >
//           <Link
//             href="/"
//             className="vd-brand"
//             onClick={() => setSidebarOpen(false)}
//           >
//             <span className="vd-brand-mark">JU</span>
//             <span className="vd-brand-copy">
//               <strong>JUONE</strong>
//               <small>Vendor Portal</small>
//             </span>
//           </Link>
//           <div className="vd-sidebar-section-label">
//             WORKSPACE
//           </div>
//           <nav className="vd-navigation">
//             {navigationItems.map((item) => (
//               <Link
//                 key={item.href}
//                 href={item.href}
//                 className={`vd-nav-link ${
//                   isActiveRoute(item.href)
//                     ? "vd-nav-link-active"
//                     : ""
//                 }`}
//                 onClick={() => setSidebarOpen(false)}
//               >
//                 <Icon name={item.icon} size={19} />
//                 <span>{item.label}</span>
//                 {item.href === "/" && (
//                   <span className="vd-nav-current-dot" />
//                 )}
//               </Link>
//             ))}
//           </nav>
//           <div className="vd-sidebar-bottom">
//             <div className="vd-help-card">
//               <div className="vd-help-icon">
//                 <Icon name="shield" size={19} />
//               </div>
//               <strong>Need assistance?</strong>
//               <p>
//                 Contact the JUONE support team for help with your
//                 vendor account.
//               </p>
//               <a href="mailto:support@juone.in">
//                 Contact support
//                 <Icon name="arrow" size={15} />
//               </a>
//             </div>
//             <button
//               type="button"
//               className="vd-signout-button"
//               onClick={handleSignOut}
//               disabled={signingOut}
//             >
//               <Icon name="logout" size={19} />
//               <span>
//                 {signingOut ? "Signing out..." : "Sign out"}
//               </span>
//             </button>
//             <div className="vd-sidebar-footer">
//               JUONE Vendor Portal
//               <span>Vendor workspace</span>
//             </div>
//           </div>
//         </aside>
//         <div className="vd-main">
//           <header className="vd-topbar">
//             <div className="vd-topbar-left">
//               <button
//                 type="button"
//                 className="vd-menu-button"
//                 aria-label="Open navigation"
//                 onClick={() => setSidebarOpen(true)}
//               >
//                 <Icon name="menu" size={22} />
//               </button>
//               <div className="vd-breadcrumb">
//                 <span>Workspace</span>
//                 <span className="vd-breadcrumb-separator">/</span>
//                 <strong>
//                   {pathname === "/"
//                     ? "Overview"
//                     : pathname
//                         .split("/")
//                         .filter(Boolean)
//                         .slice(-1)[0]
//                         .replaceAll("-", " ")
//                         .replace(/\b\w/g, (character) =>
//                           character.toUpperCase()
//                         )}
//                 </strong>
//               </div>
//             </div>
//             <div className="vd-topbar-right">
//               <div className="vd-module-pill">
//                 <span className="vd-module-dot" />
//                 {getModuleLabel(
//                   application.selectedModule ||
//                     application.moduleId
//                 )}
//               </div>
//               <Link
//                 href="/settings"
//                 className="vd-notification-button"
//                 aria-label="Open settings"
//               >
//                 <Icon name="bell" size={19} />
//               </Link>
//               <div className="vd-user-menu">
//                 <div className="vd-avatar">
//                   {displayName.charAt(0).toUpperCase()}
//                 </div>
//                 <div className="vd-user-copy">
//                   <strong>{displayName}</strong>
//                   <span>{user.email || application.email || "Vendor account"}</span>
//                 </div>
//               </div>
//             </div>
//           </header>
//           <div className="vd-status-strip">
//             <span className="vd-status-strip-label">
//               Account status
//             </span>
//             <span
//               className={`vd-status-badge ${getStatusClass(status)}`}
//             >
//               <span className="vd-status-dot" />
//               {getStatusLabel(status)}
//             </span>
//             {status !== "ACTIVE" && (
//               <Link
//                 href="/onboarding/application-status"
//                 className="vd-status-link"
//               >
//                 View application
//                 <Icon name="arrow" size={15} />
//               </Link>
//             )}
//           </div>
//           {error && (
//             <div className="vd-global-error" role="alert">
//               {error}
//               <button
//                 type="button"
//                 onClick={() => setError("")}
//                 aria-label="Dismiss error"
//               >
//                 ×
//               </button>
//             </div>
//           )}
//           <main className="vd-page-content">{children}</main>
//           <footer className="vd-main-footer">
//             <span>© {new Date().getFullYear()} JUONE</span>
//             <span>Vendor workspace</span>
//           </footer>
//         </div>
//       </div>
//       <style jsx global>{`
//         :root {
//           --vd-orange: #F47B20;
//           --vd-orange-dark: #D96510;
//           --vd-orange-light: #FFF1E4;
//           --vd-orange-border: #fed7aa;
//           --vd-text: #242424;
//           --vd-muted: #666666;
//           --vd-border: #F0E5DC;
//           --vd-background: #fffaf5;
//           --vd-white: #ffffff;
//           --vd-green: #15803d;
//           --vd-green-bg: #dcfce7;
//           --vd-blue: #1d4ed8;
//           --vd-blue-bg: #dbeafe;
//           --vd-red: #b91c1c;
//           --vd-red-bg: #fee2e2;
//         }
//         * {
//           box-sizing: border-box;
//         }
//         .vd-shell {
//           display: flex;
//           min-height: 100vh;
//           background: var(--vd-background);
//           color: var(--vd-text);
//           font-family:
//             Arial, Helvetica, sans-serif;
//         }
//         .vd-sidebar {
//           position: fixed;
//           inset: 0 auto 0 0;
//           z-index: 50;
//           display: flex;
//           flex-direction: column;
//           width: 258px;
//           height: 100vh;
//           padding: 22px 15px 14px;
//           overflow-y: auto;
//           background: var(--vd-white);
//           border-right: 1px solid var(--vd-border);
//         }
//         .vd-brand {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           padding: 4px 8px 25px;
//           color: inherit;
//           text-decoration: none;
//         }
//         .vd-brand-mark {
//           display: grid;
//           width: 44px;
//           height: 44px;
//           flex-shrink: 0;
//           place-items: center;
//           border-radius: 14px;
//           color: #ffffff;
//           background: linear-gradient(135deg, #F47B20, #D96510);
//           font-size: 19px;
//           font-weight: 800;
//           letter-spacing: -1px;
//           box-shadow: 0 5px 14px rgba(249, 115, 22, 0.2);
//         }
//         .vd-brand-copy {
//           display: flex;
//           flex-direction: column;
//           gap: 3px;
//         }
//         .vd-brand-copy strong {
//           font-size: 17px;
//           letter-spacing: 0.6px;
//           font-weight: 800;
//         }
//         .vd-brand-copy small {
//           color: var(--vd-muted);
//           font-size: 12px;
//         }
//         .vd-sidebar-section-label {
//           padding: 12px 12px 10px;
//           color: #777777;
//           font-size: 10px;
//           font-weight: 800;
//           letter-spacing: 1.3px;
//         }
//         .vd-navigation {
//           display: flex;
//           flex-direction: column;
//           gap: 4px;
//         }
//         .vd-nav-link {
//           position: relative;
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           min-height: 43px;
//           padding: 10px 12px;
//           border-radius: 11px;
//           color: #444444;
//           text-decoration: none;
//           font-size: 13px;
//           font-weight: 500;
//           transition:
//             background 0.18s ease,
//             color 0.18s ease;
//         }
//         .vd-nav-link:hover {
//           background: #FFFAF6;
//           color: var(--vd-orange-dark);
//         }
//         .vd-nav-link-active {
//           color: var(--vd-orange-dark);
//           background: var(--vd-orange-light);
//           font-weight: 700;
//         }
//         .vd-nav-current-dot {
//           width: 6px;
//           height: 6px;
//           margin-left: auto;
//           border-radius: 50%;
//           background: var(--vd-orange);
//         }
//         .vd-sidebar-bottom {
//           margin-top: auto;
//           padding-top: 25px;
//         }
//         .vd-help-card {
//           padding: 15px;
//           margin-bottom: 14px;
//           border: 1px solid #ffdfc1;
//           border-radius: 15px;
//           background: linear-gradient(145deg, #fffaf5, #FFF1E4);
//         }
//         .vd-help-icon {
//           display: grid;
//           width: 35px;
//           height: 35px;
//           place-items: center;
//           margin-bottom: 12px;
//           border-radius: 11px;
//           color: var(--vd-orange-dark);
//           background: #ffffff;
//         }
//         .vd-help-card > strong {
//           display: block;
//           font-size: 12px;
//           margin-bottom: 7px;
//         }
//         .vd-help-card p {
//           margin: 0 0 12px;
//           color: var(--vd-muted);
//           font-size: 11px;
//           line-height: 1.7;
//         }
//         .vd-help-card a {
//           display: inline-flex;
//           align-items: center;
//           gap: 5px;
//           color: var(--vd-orange-dark);
//           text-decoration: none;
//           font-size: 11px;
//           font-weight: 700;
//         }
//         .vd-signout-button {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           width: 100%;
//           padding: 12px;
//           border: 0;
//           border-radius: 10px;
//           background: transparent;
//           color: #666666;
//           text-align: left;
//           cursor: pointer;
//           font-size: 13px;
//         }
//         .vd-signout-button:hover {
//           color: #b91c1c;
//           background: #fef2f2;
//         }
//         .vd-signout-button:disabled {
//           opacity: 0.6;
//           cursor: not-allowed;
//         }
//         .vd-sidebar-footer {
//           display: flex;
//           flex-direction: column;
//           gap: 4px;
//           padding: 15px 12px 3px;
//           border-top: 1px solid var(--vd-border);
//           color: #777777;
//           font-size: 10px;
//         }
//         .vd-sidebar-footer span {
//           color: #b8b0a8;
//         }
//         .vd-main {
//           display: flex;
//           flex: 1;
//           flex-direction: column;
//           min-width: 0;
//           min-height: 100vh;
//           margin-left: 258px;
//         }
//         .vd-topbar {
//           position: sticky;
//           top: 0;
//           z-index: 30;
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           min-height: 76px;
//           gap: 20px;
//           padding: 15px 30px;
//           border-bottom: 1px solid var(--vd-border);
//           background: rgba(255, 255, 255, 0.96);
//           backdrop-filter: blur(12px);
//         }
//         .vd-topbar-left,
//         .vd-topbar-right {
//           display: flex;
//           align-items: center;
//           gap: 17px;
//           min-width: 0;
//         }
//         .vd-breadcrumb {
//           display: flex;
//           align-items: center;
//           flex-wrap: wrap;
//           gap: 10px;
//           color: #777777;
//           font-size: 12px;
//         }
//         .vd-breadcrumb strong {
//           color: var(--vd-text);
//           font-size: 13px;
//           font-weight: 700;
//         }
//         .vd-breadcrumb-separator {
//           color: #d6cec5;
//         }
//         .vd-module-pill {
//           display: inline-flex;
//           align-items: center;
//           gap: 8px;
//           max-width: 210px;
//           padding: 9px 12px;
//           overflow: hidden;
//           border: 1px solid #fed7aa;
//           border-radius: 999px;
//           background: #FFFAF6;
//           color: #9a3412;
//           font-size: 11px;
//           font-weight: 700;
//           white-space: nowrap;
//           text-overflow: ellipsis;
//         }
//         .vd-module-dot {
//           width: 7px;
//           height: 7px;
//           flex-shrink: 0;
//           border-radius: 50%;
//           background: var(--vd-orange);
//         }
//         .vd-notification-button {
//           display: grid;
//           width: 38px;
//           height: 38px;
//           flex-shrink: 0;
//           place-items: center;
//           border: 1px solid var(--vd-border);
//           border-radius: 11px;
//           background: #ffffff;
//           color: #666666;
//           text-decoration: none;
//         }
//         .vd-notification-button:hover {
//           color: var(--vd-orange-dark);
//           background: #FFFAF6;
//         }
//         .vd-user-menu {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           min-width: 0;
//         }
//         .vd-avatar {
//           display: grid;
//           width: 38px;
//           height: 38px;
//           flex-shrink: 0;
//           place-items: center;
//           border: 1px solid #fed7aa;
//           border-radius: 12px;
//           background: #ffedd5;
//           color: #9a3412;
//           font-size: 15px;
//           font-weight: 800;
//         }
//         .vd-user-copy {
//           display: flex;
//           flex-direction: column;
//           gap: 4px;
//           min-width: 0;
//         }
//         .vd-user-copy strong {
//           max-width: 160px;
//           overflow: hidden;
//           color: #242424;
//           font-size: 12px;
//           text-overflow: ellipsis;
//           white-space: nowrap;
//         }
//         .vd-user-copy span {
//           max-width: 160px;
//           overflow: hidden;
//           color: #777777;
//           font-size: 10px;
//           text-overflow: ellipsis;
//           white-space: nowrap;
//         }
//         .vd-menu-button {
//           display: none;
//           width: 38px;
//           height: 38px;
//           place-items: center;
//           border: 1px solid var(--vd-border);
//           border-radius: 10px;
//           background: #ffffff;
//           color: var(--vd-text);
//           cursor: pointer;
//         }
//         .vd-status-strip {
//           display: flex;
//           align-items: center;
//           flex-wrap: wrap;
//           gap: 11px;
//           min-height: 49px;
//           padding: 10px 30px;
//           border-bottom: 1px solid var(--vd-border);
//           background: #ffffff;
//         }
//         .vd-status-strip-label {
//           color: #777777;
//           font-size: 11px;
//         }
//         .vd-status-badge {
//           display: inline-flex;
//           align-items: center;
//           gap: 7px;
//           padding: 6px 10px;
//           border-radius: 999px;
//           font-size: 10px;
//           font-weight: 700;
//         }
//         .vd-status-dot {
//           width: 6px;
//           height: 6px;
//           flex-shrink: 0;
//           border-radius: 50%;
//           background: currentColor;
//         }
//         .status-active {
//           color: #166534;
//           background: #dcfce7;
//         }
//         .status-pending {
//           color: #92400e;
//           background: #fef3c7;
//         }
//         .status-rejected {
//           color: #991b1b;
//           background: #fee2e2;
//         }
//         .status-draft {
//           color: #444444;
//           background: #FFF8F2;
//         }
//         .vd-status-link {
//           display: inline-flex;
//           align-items: center;
//           gap: 5px;
//           margin-left: auto;
//           color: var(--vd-orange-dark);
//           text-decoration: none;
//           font-size: 11px;
//           font-weight: 700;
//         }
//         .vd-global-error {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 15px;
//           margin: 18px 30px 0;
//           padding: 13px 15px;
//           border: 1px solid #fecaca;
//           border-radius: 10px;
//           background: #fef2f2;
//           color: #991b1b;
//           font-size: 12px;
//           line-height: 1.6;
//         }
//         .vd-global-error button {
//           border: 0;
//           background: transparent;
//           color: inherit;
//           cursor: pointer;
//           font-size: 20px;
//         }
//         .vd-page-content {
//           flex: 1;
//           min-width: 0;
//           padding: 28px 30px 36px;
//         }
//         .vd-main-footer {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 15px;
//           padding: 17px 30px;
//           border-top: 1px solid var(--vd-border);
//           background: #ffffff;
//           color: #777777;
//           font-size: 10px;
//         }
//         .vd-sidebar-overlay {
//           display: none;
//         }
//         @media (max-width: 1150px) {
//           .vd-sidebar {
//             width: 235px;
//           }
//           .vd-main {
//             margin-left: 235px;
//           }
//           .vd-topbar {
//             padding-right: 22px;
//             padding-left: 22px;
//           }
//           .vd-page-content {
//             padding-right: 22px;
//             padding-left: 22px;
//           }
//           .vd-status-strip {
//             padding-right: 22px;
//             padding-left: 22px;
//           }
//           .vd-user-copy span {
//             display: none;
//           }
//         }
//         @media (max-width: 900px) {
//           .vd-sidebar {
//             transform: translateX(-100%);
//             transition: transform 0.25s ease;
//             box-shadow: none;
//           }
//           .vd-sidebar-open {
//             transform: translateX(0);
//             box-shadow: 12px 0 50px rgba(41, 37, 36, 0.12);
//           }
//           .vd-sidebar-overlay {
//             position: fixed;
//             inset: 0;
//             z-index: 40;
//             display: block;
//             border: 0;
//             background: rgba(41, 37, 36, 0.36);
//           }
//           .vd-main {
//             margin-left: 0;
//           }
//           .vd-menu-button {
//             display: grid;
//           }
//           .vd-topbar {
//             min-height: 68px;
//           }
//         }
//         @media (max-width: 600px) {
//           .vd-topbar {
//             gap: 10px;
//             padding: 12px 14px;
//           }
//           .vd-topbar-left,
//           .vd-topbar-right {
//             gap: 9px;
//           }
//           .vd-breadcrumb {
//             gap: 6px;
//             font-size: 10px;
//           }
//           .vd-breadcrumb strong {
//             font-size: 11px;
//           }
//           .vd-module-pill {
//             max-width: 125px;
//             padding: 8px;
//             font-size: 9px;
//           }
//           .vd-notification-button {
//             display: none;
//           }
//           .vd-user-menu {
//             gap: 0;
//           }
//           .vd-user-copy {
//             display: none;
//           }
//           .vd-avatar {
//             width: 34px;
//             height: 34px;
//           }
//           .vd-status-strip {
//             gap: 8px;
//             padding: 10px 14px;
//           }
//           .vd-status-link {
//             width: 100%;
//             margin-left: 0;
//           }
//           .vd-page-content {
//             padding: 20px 14px 26px;
//           }
//           .vd-global-error {
//             margin: 14px 14px 0;
//           }
//           .vd-main-footer {
//             padding: 15px 14px;
//           }
//         }
//         @media (prefers-reduced-motion: reduce) {
//           *,
//           *::before,
//           *::after {
//             scroll-behavior: auto !important;
//             animation-duration: 0.01ms !important;
//             animation-iteration-count: 1 !important;
//             transition-duration: 0.01ms !important;
//           }
//         }
//       `}</style>
//     </DashboardContext.Provider>
//   );
// }



// "use client";

// import {
//   createContext,
//   useCallback,
//   useContext,
//   useEffect,
//   useState,
//   type ReactNode,
// } from "react";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import {
//   onAuthStateChanged,
//   signOut,
//   type User,
// } from "firebase/auth";
// import {
//   doc,
//   getDoc,
// } from "firebase/firestore";
// import {
//   auth,
//   db,
// } from "@/lib/firebase/config";

// type VendorApplication = {
//   vendorId?: string;
//   ownerUid?: string;
//   selectedModule?: string;
//   moduleId?: string;
//   businessName?: string;
//   fullName?: string;
//   email?: string;
//   phone?: string;
//   vendorStatus?: string;
//   accountStatus?: string;
//   onboardingStep?: string;
// };

// type DashboardContextValue = {
//   user: User;
//   application: VendorApplication;
//   applicationId: string;
//   refreshApplication: () => Promise<void>;
// };

// const DashboardContext =
//   createContext<DashboardContextValue | null>(null);

// export function useVendorDashboard() {
//   const context = useContext(DashboardContext);

//   if (!context) {
//     throw new Error(
//       "useVendorDashboard must be used inside the dashboard layout."
//     );
//   }

//   return context;
// }

// const navigationItems = [
//   {
//     label: "Overview",
//     href: "/",
//     icon: "grid",
//   },
//   {
//     label: "Orders",
//     href: "/orders/live",
//     icon: "package",
//   },
//   {
//     label: "Order History",
//     href: "/orders/history",
//     icon: "history",
//   },
//   {
//     label: "Menu / Products",
//     href: "/menu",
//     icon: "store",
//   },
//   {
//     label: "Stock Control",
//     href: "/stock-control",
//     icon: "boxes",
//   },
//   {
//     label: "Categories",
//     href: "/categories",
//     icon: "layers",
//   },
//   {
//     label: "Add-ons",
//     href: "/add-ons",
//     icon: "plus",
//   },
//   {
//     label: "Store Settings",
//     href: "/store-settings",
//     icon: "settings",
//   },
//   {
//     label: "KYC Documents",
//     href: "/kyc-documents",
//     icon: "file",
//   },
//   {
//     label: "Payouts",
//     href: "/financials/payouts",
//     icon: "wallet",
//   },
//   {
//     label: "Ledger",
//     href: "/financials/ledger",
//     icon: "receipt",
//   },
//   {
//     label: "Tax Invoices",
//     href: "/financials/tax-invoices",
//     icon: "invoice",
//   },
//   {
//     label: "Analytics",
//     href: "/analytics",
//     icon: "chart",
//   },
//   {
//     label: "Ratings",
//     href: "/ratings",
//     icon: "star",
//   },
//   {
//     label: "Settings",
//     href: "/settings",
//     icon: "settings",
//   },
// ] as const;

// const moduleLabels: Record<string, string> = {
//   FOOD: "Food & Restaurants",
//   MART: "Grocery & Mart",
//   PHARMACY: "Pharmacy",
//   SHOPPING: "Shopping",
//   STAY: "Hotels & Stays",
//   HOME_SERVICES: "Home Services",
// };

// function getModuleLabel(moduleId?: string) {
//   if (!moduleId) {
//     return "Vendor";
//   }

//   return moduleLabels[moduleId] ?? moduleId.replaceAll("_", " ");
// }

// function Icon({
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
//     case "grid":
//       return (
//         <svg {...common}>
//           <rect x="3" y="3" width="7" height="7" rx="1.5" />
//           <rect x="14" y="3" width="7" height="7" rx="1.5" />
//           <rect x="3" y="14" width="7" height="7" rx="1.5" />
//           <rect x="14" y="14" width="7" height="7" rx="1.5" />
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

//     case "history":
//       return (
//         <svg {...common}>
//           <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
//           <path d="M3 3v5h5" />
//           <path d="M12 7v5l3 2" />
//         </svg>
//       );

//     case "store":
//       return (
//         <svg {...common}>
//           <path d="M3 10v10h18V10" />
//           <path d="m3 10 2-7h14l2 7" />
//           <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
//           <path d="M9 20v-6h6v6" />
//         </svg>
//       );

//     case "boxes":
//       return (
//         <svg {...common}>
//           <path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z" />
//           <path d="M4 7.5V16l8 5 8-5V7.5" />
//           <path d="M12 12v9" />
//           <path d="m8 5.2 8 4.6" />
//         </svg>
//       );

//     case "layers":
//       return (
//         <svg {...common}>
//           <path d="m12 3 9 5-9 5-9-5 9-5Z" />
//           <path d="m3 12 9 5 9-5" />
//           <path d="m3 16 9 5 9-5" />
//         </svg>
//       );

//     case "plus":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="9" />
//           <path d="M12 8v8M8 12h8" />
//         </svg>
//       );

//     case "settings":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="3" />
//           <path d="m19.4 15 .1.1 1.1 1.8-1.8 3.1-2.1-.5a8 8 0 0 1-1.8 1l-.6 2.1h-3.6l-.6-2.1a8 8 0 0 1-1.8-1l-2.1.5-1.8-3.1L5.5 15a8 8 0 0 1 0-2l-1.1-1.8 1.8-3.1 2.1.5a8 8 0 0 1 1.8-1l.6-2.1h3.6l.6 2.1a8 8 0 0 1 1.8 1l2.1-.5 1.8 3.1-1.1 1.8a8 8 0 0 1-.1 2Z" transform="translate(0 -1)" />
//         </svg>
//       );

//     case "file":
//       return (
//         <svg {...common}>
//           <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
//           <path d="M14 2v6h6M8 13h8M8 17h8" />
//         </svg>
//       );

//     case "wallet":
//       return (
//         <svg {...common}>
//           <rect x="3" y="5" width="18" height="15" rx="2" />
//           <path d="M3 9h18" />
//           <path d="M16 14h2" />
//           <path d="M7 5V3h11" />
//         </svg>
//       );

//     case "receipt":
//       return (
//         <svg {...common}>
//           <path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z" />
//           <path d="M8 8h8M8 12h8M8 16h4" />
//         </svg>
//       );

//     case "invoice":
//       return (
//         <svg {...common}>
//           <path d="M6 2h9l5 5v15H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />
//           <path d="M14 2v6h6M8 13h8M8 17h8" />
//         </svg>
//       );

//     case "chart":
//       return (
//         <svg {...common}>
//           <path d="M3 3v18h18" />
//           <path d="m7 14 4-4 3 3 6-7" />
//         </svg>
//       );

//     case "star":
//       return (
//         <svg {...common}>
//           <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
//         </svg>
//       );

//     case "menu":
//       return (
//         <svg {...common}>
//           <path d="M4 6h16M4 12h16M4 18h16" />
//         </svg>
//       );

//     case "bell":
//       return (
//         <svg {...common}>
//           <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
//           <path d="M10 21h4" />
//         </svg>
//       );

//     case "logout":
//       return (
//         <svg {...common}>
//           <path d="M10 17l5-5-5-5" />
//           <path d="M15 12H3" />
//           <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
//         </svg>
//       );

//     case "arrow":
//       return (
//         <svg {...common}>
//           <path d="M5 12h14M13 6l6 6-6 6" />
//         </svg>
//       );

//     case "shield":
//       return (
//         <svg {...common}>
//           <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
//           <path d="m9 12 2 2 4-4" />
//         </svg>
//       );

//     case "clock":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="9" />
//           <path d="M12 7v5l3 2" />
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

// function getStatusLabel(status?: string) {
//   switch ((status ?? "").toUpperCase()) {
//     case "ACTIVE":
//       return "Active";
//     case "SUBMITTED":
//       return "Submitted for review";
//     case "PENDING":
//       return "Under review";
//     case "REJECTED":
//       return "Changes required";
//     case "DRAFT":
//       return "Draft";
//     default:
//       return "Not submitted";
//   }
// }

// function getStatusClass(status?: string) {
//   switch ((status ?? "").toUpperCase()) {
//     case "ACTIVE":
//       return "status-active";
//     case "SUBMITTED":
//     case "PENDING":
//       return "status-pending";
//     case "REJECTED":
//       return "status-rejected";
//     default:
//       return "status-draft";
//   }
// }

// function DashboardLoading() {
//   return (
//     <main className="vd-loading-screen">
//       <div className="vd-loading-card">
//         <div className="vd-loading-logo">JU</div>
//         <div className="vd-spinner" />
//         <h2>Preparing your workspace</h2>
//         <p>Checking your account and vendor application...</p>
//       </div>

//       <style jsx>{`
//         .vd-loading-screen {
//           min-height: 100vh;
//           display: grid;
//           place-items: center;
//           background: #fffaf5;
//           padding: 24px;
//           font-family: Arial, sans-serif;
//         }

//         .vd-loading-card {
//           width: 100%;
//           max-width: 360px;
//           text-align: center;
//           padding: 36px 24px;
//           border: 1px solid #f3e7da;
//           border-radius: 22px;
//           background: #ffffff;
//           box-shadow: 0 16px 48px rgba(91, 54, 21, 0.07);
//         }

//         .vd-loading-logo {
//           width: 54px;
//           height: 54px;
//           margin: 0 auto 22px;
//           display: grid;
//           place-items: center;
//           border-radius: 16px;
//           background: #F47B20;
//           color: #ffffff;
//           font-weight: 800;
//           font-size: 21px;
//         }

//         .vd-spinner {
//           width: 28px;
//           height: 28px;
//           margin: 0 auto 18px;
//           border: 3px solid #ffedd5;
//           border-top-color: #F47B20;
//           border-radius: 50%;
//           animation: spin 0.8s linear infinite;
//         }

//         h2 {
//           margin: 0 0 8px;
//           color: #242424;
//           font-size: 19px;
//         }

//         p {
//           margin: 0;
//           color: #666666;
//           font-size: 13px;
//           line-height: 1.6;
//         }

//         @keyframes spin {
//           to {
//             transform: rotate(360deg);
//           }
//         }

//         @media (prefers-reduced-motion: reduce) {
//           .vd-spinner {
//             animation: none;
//           }
//         }
//       `}</style>
//     </main>
//   );
// }

// export default function DashboardLayout({
//   children,
// }: {
//   children: ReactNode;
// }) {
//   const router = useRouter();
//   const pathname = usePathname();

//   const [user, setUser] = useState<User | null>(null);
//   const [application, setApplication] =
//     useState<VendorApplication | null>(null);
//   const [applicationId, setApplicationId] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [signingOut, setSigningOut] = useState(false);

//   const loadApplication = useCallback(
//     async (currentUser: User) => {
//       const storedApplicationId =
//         typeof window !== "undefined"
//           ? window.sessionStorage.getItem("juvendor_application_id")
//           : null;

//       const storedModule =
//         typeof window !== "undefined"
//           ? window.sessionStorage.getItem("juvendor_selected_module")
//           : null;

//       let foundApplicationId = storedApplicationId ?? "";
//       let foundApplication: VendorApplication | null = null;

//       if (foundApplicationId) {
//         const applicationRef = doc(
//           db,
//           "vendors",
//           foundApplicationId
//         );

//         const applicationSnapshot = await getDoc(applicationRef);

//         if (applicationSnapshot.exists()) {
//           const data =
//             applicationSnapshot.data() as VendorApplication;

//           if (data.ownerUid === currentUser.uid) {
//             foundApplication = data;
//           } else {
//             foundApplicationId = "";
//           }
//         } else {
//           foundApplicationId = "";
//         }
//       }

//       if (!foundApplication) {
//         const fallbackId =
//           storedModule
//             ? `${currentUser.uid}_${storedModule}`
//             : "";

//         if (fallbackId) {
//           const fallbackSnapshot = await getDoc(
//             doc(db, "vendors", fallbackId)
//           );

//           if (fallbackSnapshot.exists()) {
//             const data =
//               fallbackSnapshot.data() as VendorApplication;

//             if (data.ownerUid === currentUser.uid) {
//               foundApplication = data;
//               foundApplicationId = fallbackId;
//             }
//           }
//         }
//       }

//       if (!foundApplication) {
//         router.replace("/onboarding/modules");
//         return;
//       }

//       if (
//         foundApplication.vendorStatus === "DRAFT" ||
//         !foundApplication.vendorStatus
//       ) {
//         router.replace("/onboarding/application-status");
//         return;
//       }

//       setApplication(foundApplication);
//       setApplicationId(foundApplicationId);

//       if (typeof window !== "undefined") {
//         window.sessionStorage.setItem(
//           "juvendor_application_id",
//           foundApplicationId
//         );
//       }
//     },
//     [router]
//   );

//   useEffect(() => {
//     const unsubscribe = onAuthStateChanged(
//       auth,
//       async (currentUser) => {
//         setLoading(true);
//         setError("");

//         if (!currentUser) {
//           setUser(null);
//           setApplication(null);
//           router.replace("/login");
//           setLoading(false);
//           return;
//         }

//         try {
//           setUser(currentUser);
//           await loadApplication(currentUser);
//         } catch (caughtError) {
//           console.error(
//             "Unable to load the vendor dashboard:",
//             caughtError
//           );

//           setError(
//             "We couldn't load your vendor account. Check your connection and try again."
//           );
//         } finally {
//           setLoading(false);
//         }
//       }
//     );

//     return () => unsubscribe();
//   }, [loadApplication, router]);

//   const refreshApplication = useCallback(async () => {
//     if (!user) {
//       return;
//     }

//     setError("");

//     try {
//       await loadApplication(user);
//     } catch (caughtError) {
//       console.error(caughtError);
//       setError("Unable to refresh your vendor account.");
//     }
//   }, [loadApplication, user]);

//   const handleSignOut = async () => {
//     if (signingOut) {
//       return;
//     }

//     setSigningOut(true);

//     try {
//       await signOut(auth);

//       if (typeof window !== "undefined") {
//         window.sessionStorage.removeItem(
//           "juvendor_application_id"
//         );
//         window.sessionStorage.removeItem(
//           "juvendor_selected_module"
//         );
//       }

//       router.replace("/login");
//     } catch (caughtError) {
//       console.error("Sign-out failed:", caughtError);
//       setError("Unable to sign out. Please try again.");
//       setSigningOut(false);
//     }
//   };

//   const isActiveRoute = (href: string) => {
//     if (href === "/") {
//       return pathname === "/";
//     }

//     return pathname === href || pathname.startsWith(`${href}/`);
//   };

//   if (loading) {
//     return <DashboardLoading />;
//   }

//   if (!user || !application) {
//     return (
//       <main className="vd-error-screen">
//         <div className="vd-error-card">
//           <div className="vd-error-icon">
//             <Icon name="shield" size={28} />
//           </div>

//           <h2>Unable to open your workspace</h2>

//           <p>
//             {error ||
//               "Your vendor application could not be loaded."}
//           </p>

//           <button
//             type="button"
//             className="vd-primary-button"
//             onClick={() => router.replace("/onboarding/application-status")}
//           >
//             View application status
//           </button>

//           <button
//             type="button"
//             className="vd-text-button"
//             onClick={() => router.replace("/login")}
//           >
//             Return to login
//           </button>
//         </div>

//         <style jsx>{`
//           .vd-error-screen {
//             min-height: 100vh;
//             display: grid;
//             place-items: center;
//             padding: 24px;
//             background: #fffaf5;
//             font-family: Arial, sans-serif;
//           }

//           .vd-error-card {
//             width: 100%;
//             max-width: 420px;
//             padding: 32px;
//             text-align: center;
//             border: 1px solid #f3e7da;
//             border-radius: 20px;
//             background: #ffffff;
//           }

//           .vd-error-icon {
//             width: 58px;
//             height: 58px;
//             display: grid;
//             place-items: center;
//             margin: 0 auto 18px;
//             border-radius: 18px;
//             color: #D96510;
//             background: #FFF1E4;
//           }

//           h2 {
//             color: #242424;
//             font-size: 21px;
//             margin: 0 0 10px;
//           }

//           p {
//             color: #666666;
//             line-height: 1.7;
//             font-size: 14px;
//             margin: 0 0 22px;
//           }

//           .vd-primary-button,
//           .vd-text-button {
//             width: 100%;
//             border: 0;
//             cursor: pointer;
//             font: inherit;
//           }

//           .vd-primary-button {
//             border-radius: 11px;
//             padding: 13px 16px;
//             color: white;
//             background: #F47B20;
//             font-weight: 700;
//           }

//           .vd-text-button {
//             margin-top: 14px;
//             background: transparent;
//             color: #666666;
//             padding: 8px;
//           }
//         `}</style>
//       </main>
//     );
//   }

//   const status = application.vendorStatus;
//   const displayName =
//     application.businessName ||
//     application.fullName ||
//     user.displayName ||
//     "Vendor";

//   return (
//     <DashboardContext.Provider
//       value={{
//         user,
//         application,
//         applicationId,
//         refreshApplication,
//       }}
//     >
//       <div className="vd-shell">
//         {sidebarOpen && (
//           <button
//             type="button"
//             aria-label="Close navigation"
//             className="vd-sidebar-overlay"
//             onClick={() => setSidebarOpen(false)}
//           />
//         )}

//         <aside
//           className={`vd-sidebar ${
//             sidebarOpen ? "vd-sidebar-open" : ""
//           }`}
//         >
//           <Link
//             href="/"
//             className="vd-brand"
//             onClick={() => setSidebarOpen(false)}
//           >
//             <span className="vd-brand-mark">JU</span>

//             <span className="vd-brand-copy">
//               <strong>JUONE</strong>
//               <small>Vendor Portal</small>
//             </span>
//           </Link>

//           <div className="vd-sidebar-section-label">
//             WORKSPACE
//           </div>

//           <nav className="vd-navigation">
//             {navigationItems.map((item) => (
//               <Link
//                 key={item.href}
//                 href={item.href}
//                 className={`vd-nav-link ${
//                   isActiveRoute(item.href)
//                     ? "vd-nav-link-active"
//                     : ""
//                 }`}
//                 onClick={() => setSidebarOpen(false)}
//               >
//                 <Icon name={item.icon} size={19} />
//                 <span>{item.label}</span>

//                 {item.href === "/" && (
//                   <span className="vd-nav-current-dot" />
//                 )}
//               </Link>
//             ))}
//           </nav>

//           <div className="vd-sidebar-bottom">
//             <div className="vd-help-card">
//               <div className="vd-help-icon">
//                 <Icon name="shield" size={19} />
//               </div>

//               <strong>Need assistance?</strong>

//               <p>
//                 Contact the JUONE support team for help with your
//                 vendor account.
//               </p>

//               <a href="mailto:support@juone.in">
//                 Contact support
//                 <Icon name="arrow" size={15} />
//               </a>
//             </div>

//             <button
//               type="button"
//               className="vd-signout-button"
//               onClick={handleSignOut}
//               disabled={signingOut}
//             >
//               <Icon name="logout" size={19} />
//               <span>
//                 {signingOut ? "Signing out..." : "Sign out"}
//               </span>
//             </button>

//             <div className="vd-sidebar-footer">
//               JUONE Vendor Portal
//               <span>Vendor workspace</span>
//             </div>
//           </div>
//         </aside>

//         <div className="vd-main">
//           <header className="vd-topbar">
//             <div className="vd-topbar-left">
//               <button
//                 type="button"
//                 className="vd-menu-button"
//                 aria-label="Open navigation"
//                 onClick={() => setSidebarOpen(true)}
//               >
//                 <Icon name="menu" size={22} />
//               </button>

//               <div className="vd-breadcrumb">
//                 <span>Workspace</span>
//                 <span className="vd-breadcrumb-separator">/</span>
//                 <strong>
//                   {pathname === "/"
//                     ? "Overview"
//                     : pathname
//                         .split("/")
//                         .filter(Boolean)
//                         .slice(-1)[0]
//                         .replaceAll("-", " ")
//                         .replace(/\b\w/g, (character) =>
//                           character.toUpperCase()
//                         )}
//                 </strong>
//               </div>
//             </div>

//             <div className="vd-topbar-right">
//               <div className="vd-module-pill">
//                 <span className="vd-module-dot" />
//                 {getModuleLabel(
//                   application.selectedModule ||
//                     application.moduleId
//                 )}
//               </div>

//               <Link
//                 href="/settings"
//                 className="vd-notification-button"
//                 aria-label="Open settings"
//               >
//                 <Icon name="bell" size={19} />
//               </Link>

//               <div className="vd-user-menu">
//                 <div className="vd-avatar">
//                   {displayName.charAt(0).toUpperCase()}
//                 </div>

//                 <div className="vd-user-copy">
//                   <strong>{displayName}</strong>
//                   <span>{user.email || application.email || "Vendor account"}</span>
//                 </div>
//               </div>
//             </div>
//           </header>

//           <div className="vd-status-strip">
//             <span className="vd-status-strip-label">
//               Account status
//             </span>

//             <span
//               className={`vd-status-badge ${getStatusClass(status)}`}
//             >
//               <span className="vd-status-dot" />
//               {getStatusLabel(status)}
//             </span>

//             {status !== "ACTIVE" && (
//               <Link
//                 href="/onboarding/application-status"
//                 className="vd-status-link"
//               >
//                 View application
//                 <Icon name="arrow" size={15} />
//               </Link>
//             )}
//           </div>

//           {error && (
//             <div className="vd-global-error" role="alert">
//               {error}

//               <button
//                 type="button"
//                 onClick={() => setError("")}
//                 aria-label="Dismiss error"
//               >
//                 ×
//               </button>
//             </div>
//           )}

//           <main className="vd-page-content">{children}</main>

//           <footer className="vd-main-footer">
//             <span>© {new Date().getFullYear()} JUONE</span>
//             <span>Vendor workspace</span>
//           </footer>
//         </div>
//       </div>

//       <style jsx global>{`
//         :root {
//           --vd-orange: #F47B20;
//           --vd-orange-dark: #D96510;
//           --vd-orange-light: #FFF1E4;
//           --vd-orange-border: #fed7aa;
//           --vd-text: #242424;
//           --vd-muted: #666666;
//           --vd-border: #F0E5DC;
//           --vd-background: #fffaf5;
//           --vd-white: #ffffff;
//           --vd-green: #15803d;
//           --vd-green-bg: #dcfce7;
//           --vd-blue: #1d4ed8;
//           --vd-blue-bg: #dbeafe;
//           --vd-red: #b91c1c;
//           --vd-red-bg: #fee2e2;
//         }

//         * {
//           box-sizing: border-box;
//         }

//         .vd-shell {
//           display: flex;
//           min-height: 100vh;
//           background: var(--vd-background);
//           color: var(--vd-text);
//           font-family:
//             Arial, Helvetica, sans-serif;
//         }

//         .vd-sidebar {
//           position: fixed;
//           inset: 0 auto 0 0;
//           z-index: 50;
//           display: flex;
//           flex-direction: column;
//           width: 258px;
//           height: 100vh;
//           padding: 22px 15px 14px;
//           overflow-y: auto;
//           background: var(--vd-white);
//           border-right: 1px solid var(--vd-border);
//         }

//         .vd-brand {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           padding: 4px 8px 25px;
//           color: inherit;
//           text-decoration: none;
//         }

//         .vd-brand-mark {
//           display: grid;
//           width: 44px;
//           height: 44px;
//           flex-shrink: 0;
//           place-items: center;
//           border-radius: 14px;
//           color: #ffffff;
//           background: linear-gradient(135deg, #F47B20, #D96510);
//           font-size: 19px;
//           font-weight: 800;
//           letter-spacing: -1px;
//           box-shadow: 0 5px 14px rgba(249, 115, 22, 0.2);
//         }

//         .vd-brand-copy {
//           display: flex;
//           flex-direction: column;
//           gap: 3px;
//         }

//         .vd-brand-copy strong {
//           font-size: 17px;
//           letter-spacing: 0.6px;
//           font-weight: 800;
//         }

//         .vd-brand-copy small {
//           color: var(--vd-muted);
//           font-size: 12px;
//         }

//         .vd-sidebar-section-label {
//           padding: 12px 12px 10px;
//           color: #777777;
//           font-size: 10px;
//           font-weight: 800;
//           letter-spacing: 1.3px;
//         }

//         .vd-navigation {
//           display: flex;
//           flex-direction: column;
//           gap: 4px;
//         }

//         .vd-nav-link {
//           position: relative;
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           min-height: 43px;
//           padding: 10px 12px;
//           border-radius: 11px;
//           color: #444444;
//           text-decoration: none;
//           font-size: 13px;
//           font-weight: 500;
//           transition:
//             background 0.18s ease,
//             color 0.18s ease;
//         }

//         .vd-nav-link:hover {
//           background: #FFFAF6;
//           color: var(--vd-orange-dark);
//         }

//         .vd-nav-link-active {
//           color: var(--vd-orange-dark);
//           background: var(--vd-orange-light);
//           font-weight: 700;
//         }

//         .vd-nav-current-dot {
//           width: 6px;
//           height: 6px;
//           margin-left: auto;
//           border-radius: 50%;
//           background: var(--vd-orange);
//         }

//         .vd-sidebar-bottom {
//           margin-top: auto;
//           padding-top: 25px;
//         }

//         .vd-help-card {
//           padding: 15px;
//           margin-bottom: 14px;
//           border: 1px solid #ffdfc1;
//           border-radius: 15px;
//           background: linear-gradient(145deg, #fffaf5, #FFF1E4);
//         }

//         .vd-help-icon {
//           display: grid;
//           width: 35px;
//           height: 35px;
//           place-items: center;
//           margin-bottom: 12px;
//           border-radius: 11px;
//           color: var(--vd-orange-dark);
//           background: #ffffff;
//         }

//         .vd-help-card > strong {
//           display: block;
//           font-size: 12px;
//           margin-bottom: 7px;
//         }

//         .vd-help-card p {
//           margin: 0 0 12px;
//           color: var(--vd-muted);
//           font-size: 11px;
//           line-height: 1.7;
//         }

//         .vd-help-card a {
//           display: inline-flex;
//           align-items: center;
//           gap: 5px;
//           color: var(--vd-orange-dark);
//           text-decoration: none;
//           font-size: 11px;
//           font-weight: 700;
//         }

//         .vd-signout-button {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           width: 100%;
//           padding: 12px;
//           border: 0;
//           border-radius: 10px;
//           background: transparent;
//           color: #666666;
//           text-align: left;
//           cursor: pointer;
//           font-size: 13px;
//         }

//         .vd-signout-button:hover {
//           color: #b91c1c;
//           background: #fef2f2;
//         }

//         .vd-signout-button:disabled {
//           opacity: 0.6;
//           cursor: not-allowed;
//         }

//         .vd-sidebar-footer {
//           display: flex;
//           flex-direction: column;
//           gap: 4px;
//           padding: 15px 12px 3px;
//           border-top: 1px solid var(--vd-border);
//           color: #777777;
//           font-size: 10px;
//         }

//         .vd-sidebar-footer span {
//           color: #b8b0a8;
//         }

//         .vd-main {
//           display: flex;
//           flex: 1;
//           flex-direction: column;
//           min-width: 0;
//           min-height: 100vh;
//           margin-left: 258px;
//         }

//         .vd-topbar {
//           position: sticky;
//           top: 0;
//           z-index: 30;
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           min-height: 76px;
//           gap: 20px;
//           padding: 15px 30px;
//           border-bottom: 1px solid var(--vd-border);
//           background: rgba(255, 255, 255, 0.96);
//           backdrop-filter: blur(12px);
//         }

//         .vd-topbar-left,
//         .vd-topbar-right {
//           display: flex;
//           align-items: center;
//           gap: 17px;
//           min-width: 0;
//         }

//         .vd-breadcrumb {
//           display: flex;
//           align-items: center;
//           flex-wrap: wrap;
//           gap: 10px;
//           color: #777777;
//           font-size: 12px;
//         }

//         .vd-breadcrumb strong {
//           color: var(--vd-text);
//           font-size: 13px;
//           font-weight: 700;
//         }

//         .vd-breadcrumb-separator {
//           color: #d6cec5;
//         }

//         .vd-module-pill {
//           display: inline-flex;
//           align-items: center;
//           gap: 8px;
//           max-width: 210px;
//           padding: 9px 12px;
//           overflow: hidden;
//           border: 1px solid #fed7aa;
//           border-radius: 999px;
//           background: #FFFAF6;
//           color: #9a3412;
//           font-size: 11px;
//           font-weight: 700;
//           white-space: nowrap;
//           text-overflow: ellipsis;
//         }

//         .vd-module-dot {
//           width: 7px;
//           height: 7px;
//           flex-shrink: 0;
//           border-radius: 50%;
//           background: var(--vd-orange);
//         }

//         .vd-notification-button {
//           display: grid;
//           width: 38px;
//           height: 38px;
//           flex-shrink: 0;
//           place-items: center;
//           border: 1px solid var(--vd-border);
//           border-radius: 11px;
//           background: #ffffff;
//           color: #666666;
//           text-decoration: none;
//         }

//         .vd-notification-button:hover {
//           color: var(--vd-orange-dark);
//           background: #FFFAF6;
//         }

//         .vd-user-menu {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           min-width: 0;
//         }

//         .vd-avatar {
//           display: grid;
//           width: 38px;
//           height: 38px;
//           flex-shrink: 0;
//           place-items: center;
//           border: 1px solid #fed7aa;
//           border-radius: 12px;
//           background: #ffedd5;
//           color: #9a3412;
//           font-size: 15px;
//           font-weight: 800;
//         }

//         .vd-user-copy {
//           display: flex;
//           flex-direction: column;
//           gap: 4px;
//           min-width: 0;
//         }

//         .vd-user-copy strong {
//           max-width: 160px;
//           overflow: hidden;
//           color: #242424;
//           font-size: 12px;
//           text-overflow: ellipsis;
//           white-space: nowrap;
//         }

//         .vd-user-copy span {
//           max-width: 160px;
//           overflow: hidden;
//           color: #777777;
//           font-size: 10px;
//           text-overflow: ellipsis;
//           white-space: nowrap;
//         }

//         .vd-menu-button {
//           display: none;
//           width: 38px;
//           height: 38px;
//           place-items: center;
//           border: 1px solid var(--vd-border);
//           border-radius: 10px;
//           background: #ffffff;
//           color: var(--vd-text);
//           cursor: pointer;
//         }

//         .vd-status-strip {
//           display: flex;
//           align-items: center;
//           flex-wrap: wrap;
//           gap: 11px;
//           min-height: 49px;
//           padding: 10px 30px;
//           border-bottom: 1px solid var(--vd-border);
//           background: #ffffff;
//         }

//         .vd-status-strip-label {
//           color: #777777;
//           font-size: 11px;
//         }

//         .vd-status-badge {
//           display: inline-flex;
//           align-items: center;
//           gap: 7px;
//           padding: 6px 10px;
//           border-radius: 999px;
//           font-size: 10px;
//           font-weight: 700;
//         }

//         .vd-status-dot {
//           width: 6px;
//           height: 6px;
//           flex-shrink: 0;
//           border-radius: 50%;
//           background: currentColor;
//         }

//         .status-active {
//           color: #166534;
//           background: #dcfce7;
//         }

//         .status-pending {
//           color: #92400e;
//           background: #fef3c7;
//         }

//         .status-rejected {
//           color: #991b1b;
//           background: #fee2e2;
//         }

//         .status-draft {
//           color: #444444;
//           background: #FFF8F2;
//         }

//         .vd-status-link {
//           display: inline-flex;
//           align-items: center;
//           gap: 5px;
//           margin-left: auto;
//           color: var(--vd-orange-dark);
//           text-decoration: none;
//           font-size: 11px;
//           font-weight: 700;
//         }

//         .vd-global-error {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 15px;
//           margin: 18px 30px 0;
//           padding: 13px 15px;
//           border: 1px solid #fecaca;
//           border-radius: 10px;
//           background: #fef2f2;
//           color: #991b1b;
//           font-size: 12px;
//           line-height: 1.6;
//         }

//         .vd-global-error button {
//           border: 0;
//           background: transparent;
//           color: inherit;
//           cursor: pointer;
//           font-size: 20px;
//         }

//         .vd-page-content {
//           flex: 1;
//           min-width: 0;
//           padding: 28px 30px 36px;
//         }

//         .vd-main-footer {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 15px;
//           padding: 17px 30px;
//           border-top: 1px solid var(--vd-border);
//           background: #ffffff;
//           color: #777777;
//           font-size: 10px;
//         }

//         .vd-sidebar-overlay {
//           display: none;
//         }

//         @media (max-width: 1150px) {
//           .vd-sidebar {
//             width: 235px;
//           }

//           .vd-main {
//             margin-left: 235px;
//           }

//           .vd-topbar {
//             padding-right: 22px;
//             padding-left: 22px;
//           }

//           .vd-page-content {
//             padding-right: 22px;
//             padding-left: 22px;
//           }

//           .vd-status-strip {
//             padding-right: 22px;
//             padding-left: 22px;
//           }

//           .vd-user-copy span {
//             display: none;
//           }
//         }

//         @media (max-width: 900px) {
//           .vd-sidebar {
//             transform: translateX(-100%);
//             transition: transform 0.25s ease;
//             box-shadow: none;
//           }

//           .vd-sidebar-open {
//             transform: translateX(0);
//             box-shadow: 12px 0 50px rgba(41, 37, 36, 0.12);
//           }

//           .vd-sidebar-overlay {
//             position: fixed;
//             inset: 0;
//             z-index: 40;
//             display: block;
//             border: 0;
//             background: rgba(41, 37, 36, 0.36);
//           }

//           .vd-main {
//             margin-left: 0;
//           }

//           .vd-menu-button {
//             display: grid;
//           }

//           .vd-topbar {
//             min-height: 68px;
//           }
//         }

//         @media (max-width: 600px) {
//           .vd-topbar {
//             gap: 10px;
//             padding: 12px 14px;
//           }

//           .vd-topbar-left,
//           .vd-topbar-right {
//             gap: 9px;
//           }

//           .vd-breadcrumb {
//             gap: 6px;
//             font-size: 10px;
//           }

//           .vd-breadcrumb strong {
//             font-size: 11px;
//           }

//           .vd-module-pill {
//             max-width: 125px;
//             padding: 8px;
//             font-size: 9px;
//           }

//           .vd-notification-button {
//             display: none;
//           }

//           .vd-user-menu {
//             gap: 0;
//           }

//           .vd-user-copy {
//             display: none;
//           }

//           .vd-avatar {
//             width: 34px;
//             height: 34px;
//           }

//           .vd-status-strip {
//             gap: 8px;
//             padding: 10px 14px;
//           }

//           .vd-status-link {
//             width: 100%;
//             margin-left: 0;
//           }

//           .vd-page-content {
//             padding: 20px 14px 26px;
//           }

//           .vd-global-error {
//             margin: 14px 14px 0;
//           }

//           .vd-main-footer {
//             padding: 15px 14px;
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
//     </DashboardContext.Provider>
//   );
// }





































// "use client";

// import {
//   createContext,
//   useCallback,
//   useContext,
//   useEffect,
//   useState,
//   type ReactNode,
// } from "react";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import {
//   onAuthStateChanged,
//   signOut,
//   type User,
// } from "firebase/auth";
// import {
//   doc,
//   getDoc,
// } from "firebase/firestore";
// import {
//   auth,
//   db,
// } from "@/lib/firebase/config";
// import {
//   clearDeveloperPreview,
//   readDeveloperPreview,
// } from "@/lib/developer-mode";

// type VendorApplication = {
//   vendorId?: string;
//   ownerUid?: string;
//   selectedModule?: string;
//   moduleId?: string;
//   businessName?: string;
//   fullName?: string;
//   email?: string;
//   phone?: string;
//   vendorStatus?: string;
//   accountStatus?: string;
//   onboardingStep?: string;
// };

// type DashboardContextValue = {
//   user: User;
//   application: VendorApplication;
//   applicationId: string;
//   refreshApplication: () => Promise<void>;
// };

// const DashboardContext =
//   createContext<DashboardContextValue | null>(null);

// export function useVendorDashboard() {
//   const context = useContext(DashboardContext);

//   if (!context) {
//     throw new Error(
//       "useVendorDashboard must be used inside the dashboard layout."
//     );
//   }

//   return context;
// }

// const navigationItems = [
//   {
//     label: "Overview",
//     href: "/",
//     icon: "grid",
//   },
//   {
//     label: "Orders",
//     href: "/orders/live",
//     icon: "package",
//   },
//   {
//     label: "Order History",
//     href: "/orders/history",
//     icon: "history",
//   },
//   {
//     label: "Menu / Products",
//     href: "/menu",
//     icon: "store",
//   },
//   {
//     label: "Stock Control",
//     href: "/stock-control",
//     icon: "boxes",
//   },
//   {
//     label: "Categories",
//     href: "/categories",
//     icon: "layers",
//   },
//   {
//     label: "Add-ons",
//     href: "/add-ons",
//     icon: "plus",
//   },
//   {
//     label: "Store Settings",
//     href: "/store-settings",
//     icon: "settings",
//   },
//   {
//     label: "KYC Documents",
//     href: "/kyc-documents",
//     icon: "file",
//   },
//   {
//     label: "Payouts",
//     href: "/financials/payouts",
//     icon: "wallet",
//   },
//   {
//     label: "Ledger",
//     href: "/financials/ledger",
//     icon: "receipt",
//   },
//   {
//     label: "Tax Invoices",
//     href: "/financials/tax-invoices",
//     icon: "invoice",
//   },
//   {
//     label: "Analytics",
//     href: "/analytics",
//     icon: "chart",
//   },
//   {
//     label: "Ratings",
//     href: "/ratings",
//     icon: "star",
//   },
//   {
//     label: "Settings",
//     href: "/settings",
//     icon: "settings",
//   },
// ] as const;

// const moduleLabels: Record<string, string> = {
//   FOOD: "Food & Restaurants",
//   MART: "Grocery & Mart",
//   PHARMACY: "Pharmacy",
//   SHOPPING: "Shopping",
//   STAY: "Hotels & Stays",
//   HOME_SERVICES: "Home Services",
// };

// function getModuleLabel(moduleId?: string) {
//   if (!moduleId) {
//     return "Vendor";
//   }

//   return moduleLabels[moduleId] ?? moduleId.replaceAll("_", " ");
// }

// function Icon({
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
//     case "grid":
//       return (
//         <svg {...common}>
//           <rect x="3" y="3" width="7" height="7" rx="1.5" />
//           <rect x="14" y="3" width="7" height="7" rx="1.5" />
//           <rect x="3" y="14" width="7" height="7" rx="1.5" />
//           <rect x="14" y="14" width="7" height="7" rx="1.5" />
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

//     case "history":
//       return (
//         <svg {...common}>
//           <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
//           <path d="M3 3v5h5" />
//           <path d="M12 7v5l3 2" />
//         </svg>
//       );

//     case "store":
//       return (
//         <svg {...common}>
//           <path d="M3 10v10h18V10" />
//           <path d="m3 10 2-7h14l2 7" />
//           <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
//           <path d="M9 20v-6h6v6" />
//         </svg>
//       );

//     case "boxes":
//       return (
//         <svg {...common}>
//           <path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z" />
//           <path d="M4 7.5V16l8 5 8-5V7.5" />
//           <path d="M12 12v9" />
//           <path d="m8 5.2 8 4.6" />
//         </svg>
//       );

//     case "layers":
//       return (
//         <svg {...common}>
//           <path d="m12 3 9 5-9 5-9-5 9-5Z" />
//           <path d="m3 12 9 5 9-5" />
//           <path d="m3 16 9 5 9-5" />
//         </svg>
//       );

//     case "plus":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="9" />
//           <path d="M12 8v8M8 12h8" />
//         </svg>
//       );

//     case "settings":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="3" />
//           <path d="m19.4 15 .1.1 1.1 1.8-1.8 3.1-2.1-.5a8 8 0 0 1-1.8 1l-.6 2.1h-3.6l-.6-2.1a8 8 0 0 1-1.8-1l-2.1.5-1.8-3.1L5.5 15a8 8 0 0 1 0-2l-1.1-1.8 1.8-3.1 2.1.5a8 8 0 0 1 1.8-1l.6-2.1h3.6l.6 2.1a8 8 0 0 1 1.8 1l2.1-.5 1.8 3.1-1.1 1.8a8 8 0 0 1-.1 2Z" transform="translate(0 -1)" />
//         </svg>
//       );

//     case "file":
//       return (
//         <svg {...common}>
//           <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
//           <path d="M14 2v6h6M8 13h8M8 17h8" />
//         </svg>
//       );

//     case "wallet":
//       return (
//         <svg {...common}>
//           <rect x="3" y="5" width="18" height="15" rx="2" />
//           <path d="M3 9h18" />
//           <path d="M16 14h2" />
//           <path d="M7 5V3h11" />
//         </svg>
//       );

//     case "receipt":
//       return (
//         <svg {...common}>
//           <path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z" />
//           <path d="M8 8h8M8 12h8M8 16h4" />
//         </svg>
//       );

//     case "invoice":
//       return (
//         <svg {...common}>
//           <path d="M6 2h9l5 5v15H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />
//           <path d="M14 2v6h6M8 13h8M8 17h8" />
//         </svg>
//       );

//     case "chart":
//       return (
//         <svg {...common}>
//           <path d="M3 3v18h18" />
//           <path d="m7 14 4-4 3 3 6-7" />
//         </svg>
//       );

//     case "star":
//       return (
//         <svg {...common}>
//           <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
//         </svg>
//       );

//     case "menu":
//       return (
//         <svg {...common}>
//           <path d="M4 6h16M4 12h16M4 18h16" />
//         </svg>
//       );

//     case "bell":
//       return (
//         <svg {...common}>
//           <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
//           <path d="M10 21h4" />
//         </svg>
//       );

//     case "logout":
//       return (
//         <svg {...common}>
//           <path d="M10 17l5-5-5-5" />
//           <path d="M15 12H3" />
//           <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
//         </svg>
//       );

//     case "arrow":
//       return (
//         <svg {...common}>
//           <path d="M5 12h14M13 6l6 6-6 6" />
//         </svg>
//       );

//     case "shield":
//       return (
//         <svg {...common}>
//           <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
//           <path d="m9 12 2 2 4-4" />
//         </svg>
//       );

//     case "clock":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="9" />
//           <path d="M12 7v5l3 2" />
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

// function getStatusLabel(status?: string) {
//   switch ((status ?? "").toUpperCase()) {
//     case "ACTIVE":
//       return "Active";
//     case "SUBMITTED":
//       return "Submitted for review";
//     case "PENDING":
//       return "Under review";
//     case "REJECTED":
//       return "Changes required";
//     case "DRAFT":
//       return "Draft";
//     default:
//       return "Not submitted";
//   }
// }

// function getStatusClass(status?: string) {
//   switch ((status ?? "").toUpperCase()) {
//     case "ACTIVE":
//       return "status-active";
//     case "SUBMITTED":
//     case "PENDING":
//       return "status-pending";
//     case "REJECTED":
//       return "status-rejected";
//     default:
//       return "status-draft";
//   }
// }

// function DashboardLoading() {
//   return (
//     <main className="vd-loading-screen">
//       <div className="vd-loading-card">
//         <div className="vd-loading-logo">JU</div>
//         <div className="vd-spinner" />
//         <h2>Preparing your workspace</h2>
//         <p>Checking your account and vendor application...</p>
//       </div>

//       <style jsx>{`
//         .vd-loading-screen {
//           min-height: 100vh;
//           display: grid;
//           place-items: center;
//           background: #fffaf5;
//           padding: 24px;
//           font-family: Arial, sans-serif;
//         }

//         .vd-loading-card {
//           width: 100%;
//           max-width: 360px;
//           text-align: center;
//           padding: 36px 24px;
//           border: 1px solid #f3e7da;
//           border-radius: 22px;
//           background: #ffffff;
//           box-shadow: 0 16px 48px rgba(91, 54, 21, 0.07);
//         }

//         .vd-loading-logo {
//           width: 54px;
//           height: 54px;
//           margin: 0 auto 22px;
//           display: grid;
//           place-items: center;
//           border-radius: 16px;
//           background: #F47B20;
//           color: #ffffff;
//           font-weight: 800;
//           font-size: 21px;
//         }

//         .vd-spinner {
//           width: 28px;
//           height: 28px;
//           margin: 0 auto 18px;
//           border: 3px solid #ffedd5;
//           border-top-color: #F47B20;
//           border-radius: 50%;
//           animation: spin 0.8s linear infinite;
//         }

//         h2 {
//           margin: 0 0 8px;
//           color: #242424;
//           font-size: 19px;
//         }

//         p {
//           margin: 0;
//           color: #666666;
//           font-size: 13px;
//           line-height: 1.6;
//         }

//         @keyframes spin {
//           to {
//             transform: rotate(360deg);
//           }
//         }

//         @media (prefers-reduced-motion: reduce) {
//           .vd-spinner {
//             animation: none;
//           }
//         }
//       `}</style>
//     </main>
//   );
// }

// export default function DashboardLayout({
//   children,
// }: {
//   children: ReactNode;
// }) {
//   const router = useRouter();
//   const pathname = usePathname();

//   const [user, setUser] = useState<User | null>(null);
//   const [application, setApplication] =
//     useState<VendorApplication | null>(null);
//   const [applicationId, setApplicationId] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [signingOut, setSigningOut] = useState(false);

//   const loadApplication = useCallback(
//     async (currentUser: User) => {
//       const storedApplicationId =
//         typeof window !== "undefined"
//           ? window.sessionStorage.getItem("juvendor_application_id")
//           : null;

//       const storedModule =
//         typeof window !== "undefined"
//           ? window.sessionStorage.getItem("juvendor_selected_module")
//           : null;

//       let foundApplicationId = storedApplicationId ?? "";
//       let foundApplication: VendorApplication | null = null;

//       if (foundApplicationId) {
//         const applicationRef = doc(
//           db,
//           "vendors",
//           foundApplicationId
//         );

//         const applicationSnapshot = await getDoc(applicationRef);

//         if (applicationSnapshot.exists()) {
//           const data =
//             applicationSnapshot.data() as VendorApplication;

//           if (data.ownerUid === currentUser.uid) {
//             foundApplication = data;
//           } else {
//             foundApplicationId = "";
//           }
//         } else {
//           foundApplicationId = "";
//         }
//       }

//       if (!foundApplication) {
//         const fallbackId =
//           storedModule
//             ? `${currentUser.uid}_${storedModule}`
//             : "";

//         if (fallbackId) {
//           const fallbackSnapshot = await getDoc(
//             doc(db, "vendors", fallbackId)
//           );

//           if (fallbackSnapshot.exists()) {
//             const data =
//               fallbackSnapshot.data() as VendorApplication;

//             if (data.ownerUid === currentUser.uid) {
//               foundApplication = data;
//               foundApplicationId = fallbackId;
//             }
//           }
//         }
//       }

//       if (!foundApplication) {
//         router.replace("/onboarding/modules");
//         return;
//       }

//       if (
//         foundApplication.vendorStatus === "DRAFT" ||
//         !foundApplication.vendorStatus
//       ) {
//         router.replace("/onboarding/application-status");
//         return;
//       }

//       setApplication(foundApplication);
//       setApplicationId(foundApplicationId);

//       if (typeof window !== "undefined") {
//         window.sessionStorage.setItem(
//           "juvendor_application_id",
//           foundApplicationId
//         );
//       }
//     },
//     [router]
//   );

//   useEffect(() => {
//     const preview = readDeveloperPreview();

//     if (preview) {
//       const previewUser = {
//         uid: preview.applicationId,
//         email: preview.phone,
//         displayName: preview.businessName,
//         phoneNumber: preview.phone,
//       } as User;

//       setUser(previewUser);
//       setApplication({
//         vendorId: preview.applicationId,
//         ownerUid: preview.applicationId,
//         selectedModule: preview.moduleId,
//         moduleId: preview.moduleId,
//         businessName: preview.businessName,
//         fullName: preview.businessName,
//         email: preview.phone,
//         phone: preview.phone,
//         vendorStatus: preview.vendorStatus,
//         accountStatus: preview.accountStatus,
//         onboardingStep: "COMPLETED",
//       });
//       setApplicationId(preview.applicationId);
//       setError("");
//       setLoading(false);
//       return;
//     }

//     const unsubscribe = onAuthStateChanged(
//       auth,
//       async (currentUser) => {
//         setLoading(true);
//         setError("");

//         if (!currentUser) {
//           setUser(null);
//           setApplication(null);
//           router.replace("/login");
//           setLoading(false);
//           return;
//         }

//         try {
//           setUser(currentUser);
//           await loadApplication(currentUser);
//         } catch (caughtError) {
//           console.error(
//             "Unable to load the vendor dashboard:",
//             caughtError
//           );

//           setError(
//             "We couldn't load your vendor account. Check your connection and try again."
//           );
//         } finally {
//           setLoading(false);
//         }
//       }
//     );

//     return () => unsubscribe();
//   }, [loadApplication, router]);

//   const refreshApplication = useCallback(async () => {
//     if (readDeveloperPreview()) {
//       return;
//     }

//     if (!user) {
//       return;
//     }

//     setError("");

//     try {
//       await loadApplication(user);
//     } catch (caughtError) {
//       console.error(caughtError);
//       setError("Unable to refresh your vendor account.");
//     }
//   }, [loadApplication, user]);

//   const handleSignOut = async () => {
//     if (signingOut) {
//       return;
//     }

//     setSigningOut(true);

//     try {
//       clearDeveloperPreview();
//       await signOut(auth);
//       router.replace("/login");
//     } catch (caughtError) {
//       console.error("Sign-out failed:", caughtError);
//       setError("Unable to sign out. Please try again.");
//       setSigningOut(false);
//     }
//   };

//   const isActiveRoute = (href: string) => {
//     if (href === "/") {
//       return pathname === "/";
//     }

//     return pathname === href || pathname.startsWith(`${href}/`);
//   };

//   if (loading) {
//     return <DashboardLoading />;
//   }

//   if (!user || !application) {
//     return (
//       <main className="vd-error-screen">
//         <div className="vd-error-card">
//           <div className="vd-error-icon">
//             <Icon name="shield" size={28} />
//           </div>

//           <h2>Unable to open your workspace</h2>

//           <p>
//             {error ||
//               "Your vendor application could not be loaded."}
//           </p>

//           <button
//             type="button"
//             className="vd-primary-button"
//             onClick={() => router.replace("/onboarding/application-status")}
//           >
//             View application status
//           </button>

//           <button
//             type="button"
//             className="vd-text-button"
//             onClick={() => router.replace("/login")}
//           >
//             Return to login
//           </button>
//         </div>

//         <style jsx>{`
//           .vd-error-screen {
//             min-height: 100vh;
//             display: grid;
//             place-items: center;
//             padding: 24px;
//             background: #fffaf5;
//             font-family: Arial, sans-serif;
//           }

//           .vd-error-card {
//             width: 100%;
//             max-width: 420px;
//             padding: 32px;
//             text-align: center;
//             border: 1px solid #f3e7da;
//             border-radius: 20px;
//             background: #ffffff;
//           }

//           .vd-error-icon {
//             width: 58px;
//             height: 58px;
//             display: grid;
//             place-items: center;
//             margin: 0 auto 18px;
//             border-radius: 18px;
//             color: #D96510;
//             background: #FFF1E4;
//           }

//           h2 {
//             color: #242424;
//             font-size: 21px;
//             margin: 0 0 10px;
//           }

//           p {
//             color: #666666;
//             line-height: 1.7;
//             font-size: 14px;
//             margin: 0 0 22px;
//           }

//           .vd-primary-button,
//           .vd-text-button {
//             width: 100%;
//             border: 0;
//             cursor: pointer;
//             font: inherit;
//           }

//           .vd-primary-button {
//             border-radius: 11px;
//             padding: 13px 16px;
//             color: white;
//             background: #F47B20;
//             font-weight: 700;
//           }

//           .vd-text-button {
//             margin-top: 14px;
//             background: transparent;
//             color: #666666;
//             padding: 8px;
//           }
//         `}</style>
//       </main>
//     );
//   }

//   const status = application.vendorStatus;
//   const displayName =
//     application.businessName ||
//     application.fullName ||
//     user.displayName ||
//     "Vendor";

//   return (
//     <DashboardContext.Provider
//       value={{
//         user,
//         application,
//         applicationId,
//         refreshApplication,
//       }}
//     >
//       <div className="vd-shell">
//         {sidebarOpen && (
//           <button
//             type="button"
//             aria-label="Close navigation"
//             className="vd-sidebar-overlay"
//             onClick={() => setSidebarOpen(false)}
//           />
//         )}

//         <aside
//           className={`vd-sidebar ${
//             sidebarOpen ? "vd-sidebar-open" : ""
//           }`}
//         >
//           <Link
//             href="/"
//             className="vd-brand"
//             onClick={() => setSidebarOpen(false)}
//           >
//             <span className="vd-brand-mark">JU</span>

//             <span className="vd-brand-copy">
//               <strong>JUONE</strong>
//               <small>Vendor Portal</small>
//             </span>
//           </Link>

//           <div className="vd-sidebar-section-label">
//             WORKSPACE
//           </div>

//           <nav className="vd-navigation">
//             {navigationItems.map((item) => (
//               <Link
//                 key={item.href}
//                 href={item.href}
//                 className={`vd-nav-link ${
//                   isActiveRoute(item.href)
//                     ? "vd-nav-link-active"
//                     : ""
//                 }`}
//                 onClick={() => setSidebarOpen(false)}
//               >
//                 <Icon name={item.icon} size={19} />
//                 <span>{item.label}</span>

//                 {item.href === "/" && (
//                   <span className="vd-nav-current-dot" />
//                 )}
//               </Link>
//             ))}
//           </nav>

//           <div className="vd-sidebar-bottom">
//             <div className="vd-help-card">
//               <div className="vd-help-icon">
//                 <Icon name="shield" size={19} />
//               </div>

//               <strong>Need assistance?</strong>

//               <p>
//                 Contact the JUONE support team for help with your
//                 vendor account.
//               </p>

//               <a href="mailto:support@juone.in">
//                 Contact support
//                 <Icon name="arrow" size={15} />
//               </a>
//             </div>

//             <button
//               type="button"
//               className="vd-signout-button"
//               onClick={handleSignOut}
//               disabled={signingOut}
//             >
//               <Icon name="logout" size={19} />
//               <span>
//                 {signingOut ? "Signing out..." : "Sign out"}
//               </span>
//             </button>

//             <div className="vd-sidebar-footer">
//               JUONE Vendor Portal
//               <span>Vendor workspace</span>
//             </div>
//           </div>
//         </aside>

//         <div className="vd-main">
//           <header className="vd-topbar">
//             <div className="vd-topbar-left">
//               <button
//                 type="button"
//                 className="vd-menu-button"
//                 aria-label="Open navigation"
//                 onClick={() => setSidebarOpen(true)}
//               >
//                 <Icon name="menu" size={22} />
//               </button>

//               <div className="vd-breadcrumb">
//                 <span>Workspace</span>
//                 <span className="vd-breadcrumb-separator">/</span>
//                 <strong>
//                   {pathname === "/"
//                     ? "Overview"
//                     : pathname
//                         .split("/")
//                         .filter(Boolean)
//                         .slice(-1)[0]
//                         .replaceAll("-", " ")
//                         .replace(/\b\w/g, (character) =>
//                           character.toUpperCase()
//                         )}
//                 </strong>
//               </div>
//             </div>

//             <div className="vd-topbar-right">
//               <div className="vd-module-pill">
//                 <span className="vd-module-dot" />
//                 {getModuleLabel(
//                   application.selectedModule ||
//                     application.moduleId
//                 )}
//               </div>

//               <Link
//                 href="/settings"
//                 className="vd-notification-button"
//                 aria-label="Open settings"
//               >
//                 <Icon name="bell" size={19} />
//               </Link>

//               <div className="vd-user-menu">
//                 <div className="vd-avatar">
//                   {displayName.charAt(0).toUpperCase()}
//                 </div>

//                 <div className="vd-user-copy">
//                   <strong>{displayName}</strong>
//                   <span>{user.email || application.email || "Vendor account"}</span>
//                 </div>
//               </div>
//             </div>
//           </header>

//           <div className="vd-status-strip">
//             <span className="vd-status-strip-label">
//               Account status
//             </span>

//             <span
//               className={`vd-status-badge ${getStatusClass(status)}`}
//             >
//               <span className="vd-status-dot" />
//               {getStatusLabel(status)}
//             </span>

//             {status !== "ACTIVE" && (
//               <Link
//                 href="/onboarding/application-status"
//                 className="vd-status-link"
//               >
//                 View application
//                 <Icon name="arrow" size={15} />
//               </Link>
//             )}
//           </div>

//           {error && (
//             <div className="vd-global-error" role="alert">
//               {error}

//               <button
//                 type="button"
//                 onClick={() => setError("")}
//                 aria-label="Dismiss error"
//               >
//                 ×
//               </button>
//             </div>
//           )}

//           <main className="vd-page-content">{children}</main>

//           <footer className="vd-main-footer">
//             <span>© {new Date().getFullYear()} JUONE</span>
//             <span>Vendor workspace</span>
//           </footer>
//         </div>
//       </div>

//       <style jsx global>{`
//         :root {
//           --vd-orange: #F47B20;
//           --vd-orange-dark: #D96510;
//           --vd-orange-light: #FFF1E4;
//           --vd-orange-border: #fed7aa;
//           --vd-text: #242424;
//           --vd-muted: #666666;
//           --vd-border: #F0E5DC;
//           --vd-background: #fffaf5;
//           --vd-white: #ffffff;
//           --vd-green: #15803d;
//           --vd-green-bg: #dcfce7;
//           --vd-blue: #1d4ed8;
//           --vd-blue-bg: #dbeafe;
//           --vd-red: #b91c1c;
//           --vd-red-bg: #fee2e2;
//         }

//         * {
//           box-sizing: border-box;
//         }

//         .vd-shell {
//           display: flex;
//           min-height: 100vh;
//           background: var(--vd-background);
//           color: var(--vd-text);
//           font-family:
//             Arial, Helvetica, sans-serif;
//         }

//         .vd-sidebar {
//           position: fixed;
//           inset: 0 auto 0 0;
//           z-index: 50;
//           display: flex;
//           flex-direction: column;
//           width: 258px;
//           height: 100vh;
//           padding: 22px 15px 14px;
//           overflow-y: auto;
//           background: var(--vd-white);
//           border-right: 1px solid var(--vd-border);
//         }

//         .vd-brand {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           padding: 4px 8px 25px;
//           color: inherit;
//           text-decoration: none;
//         }

//         .vd-brand-mark {
//           display: grid;
//           width: 44px;
//           height: 44px;
//           flex-shrink: 0;
//           place-items: center;
//           border-radius: 14px;
//           color: #ffffff;
//           background: linear-gradient(135deg, #F47B20, #D96510);
//           font-size: 19px;
//           font-weight: 800;
//           letter-spacing: -1px;
//           box-shadow: 0 5px 14px rgba(249, 115, 22, 0.2);
//         }

//         .vd-brand-copy {
//           display: flex;
//           flex-direction: column;
//           gap: 3px;
//         }

//         .vd-brand-copy strong {
//           font-size: 17px;
//           letter-spacing: 0.6px;
//           font-weight: 800;
//         }

//         .vd-brand-copy small {
//           color: var(--vd-muted);
//           font-size: 12px;
//         }

//         .vd-sidebar-section-label {
//           padding: 12px 12px 10px;
//           color: #777777;
//           font-size: 10px;
//           font-weight: 800;
//           letter-spacing: 1.3px;
//         }

//         .vd-navigation {
//           display: flex;
//           flex-direction: column;
//           gap: 4px;
//         }

//         .vd-nav-link {
//           position: relative;
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           min-height: 43px;
//           padding: 10px 12px;
//           border-radius: 11px;
//           color: #444444;
//           text-decoration: none;
//           font-size: 13px;
//           font-weight: 500;
//           transition:
//             background 0.18s ease,
//             color 0.18s ease;
//         }

//         .vd-nav-link:hover {
//           background: #FFFAF6;
//           color: var(--vd-orange-dark);
//         }

//         .vd-nav-link-active {
//           color: var(--vd-orange-dark);
//           background: var(--vd-orange-light);
//           font-weight: 700;
//         }

//         .vd-nav-current-dot {
//           width: 6px;
//           height: 6px;
//           margin-left: auto;
//           border-radius: 50%;
//           background: var(--vd-orange);
//         }

//         .vd-sidebar-bottom {
//           margin-top: auto;
//           padding-top: 25px;
//         }

//         .vd-help-card {
//           padding: 15px;
//           margin-bottom: 14px;
//           border: 1px solid #ffdfc1;
//           border-radius: 15px;
//           background: linear-gradient(145deg, #fffaf5, #FFF1E4);
//         }

//         .vd-help-icon {
//           display: grid;
//           width: 35px;
//           height: 35px;
//           place-items: center;
//           margin-bottom: 12px;
//           border-radius: 11px;
//           color: var(--vd-orange-dark);
//           background: #ffffff;
//         }

//         .vd-help-card > strong {
//           display: block;
//           font-size: 12px;
//           margin-bottom: 7px;
//         }

//         .vd-help-card p {
//           margin: 0 0 12px;
//           color: var(--vd-muted);
//           font-size: 11px;
//           line-height: 1.7;
//         }

//         .vd-help-card a {
//           display: inline-flex;
//           align-items: center;
//           gap: 5px;
//           color: var(--vd-orange-dark);
//           text-decoration: none;
//           font-size: 11px;
//           font-weight: 700;
//         }

//         .vd-signout-button {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           width: 100%;
//           padding: 12px;
//           border: 0;
//           border-radius: 10px;
//           background: transparent;
//           color: #666666;
//           text-align: left;
//           cursor: pointer;
//           font-size: 13px;
//         }

//         .vd-signout-button:hover {
//           color: #b91c1c;
//           background: #fef2f2;
//         }

//         .vd-signout-button:disabled {
//           opacity: 0.6;
//           cursor: not-allowed;
//         }

//         .vd-sidebar-footer {
//           display: flex;
//           flex-direction: column;
//           gap: 4px;
//           padding: 15px 12px 3px;
//           border-top: 1px solid var(--vd-border);
//           color: #777777;
//           font-size: 10px;
//         }

//         .vd-sidebar-footer span {
//           color: #b8b0a8;
//         }

//         .vd-main {
//           display: flex;
//           flex: 1;
//           flex-direction: column;
//           min-width: 0;
//           min-height: 100vh;
//           margin-left: 258px;
//         }

//         .vd-topbar {
//           position: sticky;
//           top: 0;
//           z-index: 30;
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           min-height: 76px;
//           gap: 20px;
//           padding: 15px 30px;
//           border-bottom: 1px solid var(--vd-border);
//           background: rgba(255, 255, 255, 0.96);
//           backdrop-filter: blur(12px);
//         }

//         .vd-topbar-left,
//         .vd-topbar-right {
//           display: flex;
//           align-items: center;
//           gap: 17px;
//           min-width: 0;
//         }

//         .vd-breadcrumb {
//           display: flex;
//           align-items: center;
//           flex-wrap: wrap;
//           gap: 10px;
//           color: #777777;
//           font-size: 12px;
//         }

//         .vd-breadcrumb strong {
//           color: var(--vd-text);
//           font-size: 13px;
//           font-weight: 700;
//         }

//         .vd-breadcrumb-separator {
//           color: #d6cec5;
//         }

//         .vd-module-pill {
//           display: inline-flex;
//           align-items: center;
//           gap: 8px;
//           max-width: 210px;
//           padding: 9px 12px;
//           overflow: hidden;
//           border: 1px solid #fed7aa;
//           border-radius: 999px;
//           background: #FFFAF6;
//           color: #9a3412;
//           font-size: 11px;
//           font-weight: 700;
//           white-space: nowrap;
//           text-overflow: ellipsis;
//         }

//         .vd-module-dot {
//           width: 7px;
//           height: 7px;
//           flex-shrink: 0;
//           border-radius: 50%;
//           background: var(--vd-orange);
//         }

//         .vd-notification-button {
//           display: grid;
//           width: 38px;
//           height: 38px;
//           flex-shrink: 0;
//           place-items: center;
//           border: 1px solid var(--vd-border);
//           border-radius: 11px;
//           background: #ffffff;
//           color: #666666;
//           text-decoration: none;
//         }

//         .vd-notification-button:hover {
//           color: var(--vd-orange-dark);
//           background: #FFFAF6;
//         }

//         .vd-user-menu {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           min-width: 0;
//         }

//         .vd-avatar {
//           display: grid;
//           width: 38px;
//           height: 38px;
//           flex-shrink: 0;
//           place-items: center;
//           border: 1px solid #fed7aa;
//           border-radius: 12px;
//           background: #ffedd5;
//           color: #9a3412;
//           font-size: 15px;
//           font-weight: 800;
//         }

//         .vd-user-copy {
//           display: flex;
//           flex-direction: column;
//           gap: 4px;
//           min-width: 0;
//         }

//         .vd-user-copy strong {
//           max-width: 160px;
//           overflow: hidden;
//           color: #242424;
//           font-size: 12px;
//           text-overflow: ellipsis;
//           white-space: nowrap;
//         }

//         .vd-user-copy span {
//           max-width: 160px;
//           overflow: hidden;
//           color: #777777;
//           font-size: 10px;
//           text-overflow: ellipsis;
//           white-space: nowrap;
//         }

//         .vd-menu-button {
//           display: none;
//           width: 38px;
//           height: 38px;
//           place-items: center;
//           border: 1px solid var(--vd-border);
//           border-radius: 10px;
//           background: #ffffff;
//           color: var(--vd-text);
//           cursor: pointer;
//         }

//         .vd-status-strip {
//           display: flex;
//           align-items: center;
//           flex-wrap: wrap;
//           gap: 11px;
//           min-height: 49px;
//           padding: 10px 30px;
//           border-bottom: 1px solid var(--vd-border);
//           background: #ffffff;
//         }

//         .vd-status-strip-label {
//           color: #777777;
//           font-size: 11px;
//         }

//         .vd-status-badge {
//           display: inline-flex;
//           align-items: center;
//           gap: 7px;
//           padding: 6px 10px;
//           border-radius: 999px;
//           font-size: 10px;
//           font-weight: 700;
//         }

//         .vd-status-dot {
//           width: 6px;
//           height: 6px;
//           flex-shrink: 0;
//           border-radius: 50%;
//           background: currentColor;
//         }

//         .status-active {
//           color: #166534;
//           background: #dcfce7;
//         }

//         .status-pending {
//           color: #92400e;
//           background: #fef3c7;
//         }

//         .status-rejected {
//           color: #991b1b;
//           background: #fee2e2;
//         }

//         .status-draft {
//           color: #444444;
//           background: #FFF8F2;
//         }

//         .vd-status-link {
//           display: inline-flex;
//           align-items: center;
//           gap: 5px;
//           margin-left: auto;
//           color: var(--vd-orange-dark);
//           text-decoration: none;
//           font-size: 11px;
//           font-weight: 700;
//         }

//         .vd-global-error {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 15px;
//           margin: 18px 30px 0;
//           padding: 13px 15px;
//           border: 1px solid #fecaca;
//           border-radius: 10px;
//           background: #fef2f2;
//           color: #991b1b;
//           font-size: 12px;
//           line-height: 1.6;
//         }

//         .vd-global-error button {
//           border: 0;
//           background: transparent;
//           color: inherit;
//           cursor: pointer;
//           font-size: 20px;
//         }

//         .vd-page-content {
//           flex: 1;
//           min-width: 0;
//           padding: 28px 30px 36px;
//         }

//         .vd-main-footer {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 15px;
//           padding: 17px 30px;
//           border-top: 1px solid var(--vd-border);
//           background: #ffffff;
//           color: #777777;
//           font-size: 10px;
//         }

//         .vd-sidebar-overlay {
//           display: none;
//         }

//         @media (max-width: 1150px) {
//           .vd-sidebar {
//             width: 235px;
//           }

//           .vd-main {
//             margin-left: 235px;
//           }

//           .vd-topbar {
//             padding-right: 22px;
//             padding-left: 22px;
//           }

//           .vd-page-content {
//             padding-right: 22px;
//             padding-left: 22px;
//           }

//           .vd-status-strip {
//             padding-right: 22px;
//             padding-left: 22px;
//           }

//           .vd-user-copy span {
//             display: none;
//           }
//         }

//         @media (max-width: 900px) {
//           .vd-sidebar {
//             transform: translateX(-100%);
//             transition: transform 0.25s ease;
//             box-shadow: none;
//           }

//           .vd-sidebar-open {
//             transform: translateX(0);
//             box-shadow: 12px 0 50px rgba(41, 37, 36, 0.12);
//           }

//           .vd-sidebar-overlay {
//             position: fixed;
//             inset: 0;
//             z-index: 40;
//             display: block;
//             border: 0;
//             background: rgba(41, 37, 36, 0.36);
//           }

//           .vd-main {
//             margin-left: 0;
//           }

//           .vd-menu-button {
//             display: grid;
//           }

//           .vd-topbar {
//             min-height: 68px;
//           }
//         }

//         @media (max-width: 600px) {
//           .vd-topbar {
//             gap: 10px;
//             padding: 12px 14px;
//           }

//           .vd-topbar-left,
//           .vd-topbar-right {
//             gap: 9px;
//           }

//           .vd-breadcrumb {
//             gap: 6px;
//             font-size: 10px;
//           }

//           .vd-breadcrumb strong {
//             font-size: 11px;
//           }

//           .vd-module-pill {
//             max-width: 125px;
//             padding: 8px;
//             font-size: 9px;
//           }

//           .vd-notification-button {
//             display: none;
//           }

//           .vd-user-menu {
//             gap: 0;
//           }

//           .vd-user-copy {
//             display: none;
//           }

//           .vd-avatar {
//             width: 34px;
//             height: 34px;
//           }

//           .vd-status-strip {
//             gap: 8px;
//             padding: 10px 14px;
//           }

//           .vd-status-link {
//             width: 100%;
//             margin-left: 0;
//           }

//           .vd-page-content {
//             padding: 20px 14px 26px;
//           }

//           .vd-global-error {
//             margin: 14px 14px 0;
//           }

//           .vd-main-footer {
//             padding: 15px 14px;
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
//     </DashboardContext.Provider>
//   );
// }






































// "use client";

// import {
//   createContext,
//   useCallback,
//   useContext,
//   useEffect,
//   useState,
//   type ReactNode,
// } from "react";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import { onAuthStateChanged, signOut, type User } from "firebase/auth";
// import { doc, getDoc } from "firebase/firestore";

// import { auth, db } from "@/lib/firebase/config";
// import {
//   clearDeveloperPreview,
//   readDeveloperPreview,
// } from "@/lib/developer-mode";

// type VendorApplication = {
//   vendorId?: string;
//   ownerUid?: string;
//   selectedModule?: string;
//   moduleId?: string;
//   businessName?: string;
//   fullName?: string;
//   email?: string;
//   phone?: string;
//   vendorStatus?: string;
//   accountStatus?: string;
//   onboardingStep?: string;
// };

// type DashboardContextValue = {
//   user: User;
//   application: VendorApplication;
//   applicationId: string;
//   refreshApplication: () => Promise<void>;
// };

// type NavItem = {
//   label: string;
//   href: string;
//   icon: string;
// };

// const DashboardContext = createContext<DashboardContextValue | null>(null);

// export function useVendorDashboard() {
//   const context = useContext(DashboardContext);

//   if (!context) {
//     throw new Error("useVendorDashboard must be used inside the dashboard layout.");
//   }

//   return context;
// }

// const moduleLabels: Record<string, string> = {
//   FOOD: "Food",
//   MART: "Mart",
//   PHARMACY: "Pharmacy",
//   SHOPPING: "Shopping",
//   STAY: "Stay",
//   HOME_SERVICES: "Home Services",
// };

// function getModuleLabel(moduleId?: string) {
//   if (!moduleId) return "Vendor";
//   return moduleLabels[moduleId] ?? moduleId.replaceAll("_", " ");
// }

// function navigationFor(moduleId?: string): NavItem[] {
//   const catalog: Record<string, NavItem[]> = {
//     FOOD: [
//       { label: "Menu", href: "/food/menu", icon: "store" },
//       { label: "Categories", href: "/food/categories", icon: "layers" },
//       { label: "Add-ons", href: "/food/add-ons", icon: "plus" },
//       { label: "Stock", href: "/food/stock", icon: "boxes" },
//     ],
//     MART: [
//       { label: "Products", href: "/mart/products", icon: "store" },
//       { label: "Categories", href: "/mart/categories", icon: "layers" },
//       { label: "Inventory", href: "/mart/inventory", icon: "boxes" },
//     ],
//     PHARMACY: [
//       { label: "Medicines", href: "/pharmacy/medicines", icon: "store" },
//       { label: "Categories", href: "/pharmacy/categories", icon: "layers" },
//       { label: "Inventory", href: "/pharmacy/inventory", icon: "boxes" },
//     ],
//     SHOPPING: [
//       { label: "Products", href: "/shopping/products", icon: "store" },
//       { label: "Categories", href: "/shopping/categories", icon: "layers" },
//       { label: "Inventory", href: "/shopping/inventory", icon: "boxes" },
//     ],
//     STAY: [
//       { label: "Properties", href: "/stay/properties", icon: "store" },
//       { label: "Packages", href: "/stay/packages", icon: "layers" },
//       { label: "Calendar", href: "/stay/availability", icon: "clock" },
//       { label: "Stay bookings", href: "/stay/bookings", icon: "package" },
//     ],
//     HOME_SERVICES: [
//       { label: "Services", href: "/home-services/services", icon: "store" },
//       { label: "Availability", href: "/home-services/availability", icon: "clock" },
//       { label: "Appointments", href: "/home-services/appointments", icon: "package" },
//     ],
//   };

//   const module = moduleId ?? "";
//   const orders: NavItem[] =
//     module === "STAY" || module === "HOME_SERVICES"
//       ? [{ label: "Bookings", href: "/bookings", icon: "package" }]
//       : [
//           { label: "Live orders", href: "/orders/live", icon: "package" },
//           { label: "Order history", href: "/orders/history", icon: "history" },
//         ];

//   return [
//     { label: "Overview", href: "/dashboard", icon: "grid" },
//     ...(module ? [{ label: getModuleLabel(module), href: `/${module === "HOME_SERVICES" ? "home-services" : module.toLowerCase()}`, icon: "grid" }] : []),
//     ...orders,
//     ...(catalog[module] ?? []),
//     { label: "Reviews", href: "/reviews", icon: "star" },
//     { label: "Settlements", href: "/settlements", icon: "wallet" },
//     { label: "Ledger", href: "/settlements/ledger", icon: "receipt" },
//     { label: "Earnings", href: "/earnings", icon: "chart" },
//     { label: "Documents", href: "/settings/documents", icon: "file" },
//     { label: "Settings", href: "/settings", icon: "settings" },
//     { label: "Support", href: "/support", icon: "shield" },
//   ];
// }

// function Icon({ name, size = 20 }: { name: string; size?: number }) {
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
//     case "grid":
//       return (
//         <svg {...common}>
//           <rect x="3" y="3" width="7" height="7" rx="1.5" />
//           <rect x="14" y="3" width="7" height="7" rx="1.5" />
//           <rect x="3" y="14" width="7" height="7" rx="1.5" />
//           <rect x="14" y="14" width="7" height="7" rx="1.5" />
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
//     case "history":
//       return (
//         <svg {...common}>
//           <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
//           <path d="M3 3v5h5" />
//           <path d="M12 7v5l3 2" />
//         </svg>
//       );
//     case "store":
//       return (
//         <svg {...common}>
//           <path d="M3 10v10h18V10" />
//           <path d="m3 10 2-7h14l2 7" />
//           <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
//           <path d="M9 20v-6h6v6" />
//         </svg>
//       );
//     case "boxes":
//       return (
//         <svg {...common}>
//           <path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z" />
//           <path d="M4 7.5V16l8 5 8-5V7.5" />
//           <path d="M12 12v9" />
//         </svg>
//       );
//     case "layers":
//       return (
//         <svg {...common}>
//           <path d="m12 3 9 5-9 5-9-5 9-5Z" />
//           <path d="m3 12 9 5 9-5" />
//           <path d="m3 16 9 5 9-5" />
//         </svg>
//       );
//     case "plus":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="9" />
//           <path d="M12 8v8M8 12h8" />
//         </svg>
//       );
//     case "settings":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="3" />
//           <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
//         </svg>
//       );
//     case "file":
//       return (
//         <svg {...common}>
//           <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
//           <path d="M14 2v6h6M8 13h8M8 17h8" />
//         </svg>
//       );
//     case "wallet":
//       return (
//         <svg {...common}>
//           <rect x="3" y="5" width="18" height="15" rx="2" />
//           <path d="M3 9h18M16 14h2" />
//         </svg>
//       );
//     case "receipt":
//       return (
//         <svg {...common}>
//           <path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z" />
//           <path d="M8 8h8M8 12h8M8 16h4" />
//         </svg>
//       );
//     case "chart":
//       return (
//         <svg {...common}>
//           <path d="M3 3v18h18" />
//           <path d="m7 14 4-4 3 3 6-7" />
//         </svg>
//       );
//     case "star":
//       return (
//         <svg {...common}>
//           <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
//         </svg>
//       );
//     case "menu":
//       return (
//         <svg {...common}>
//           <path d="M4 6h16M4 12h16M4 18h16" />
//         </svg>
//       );
//     case "logout":
//       return (
//         <svg {...common}>
//           <path d="M10 17l5-5-5-5" />
//           <path d="M15 12H3" />
//           <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
//         </svg>
//       );
//     case "arrow":
//       return (
//         <svg {...common}>
//           <path d="M5 12h14M13 6l6 6-6 6" />
//         </svg>
//       );
//     case "shield":
//       return (
//         <svg {...common}>
//           <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
//         </svg>
//       );
//     case "clock":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="9" />
//           <path d="M12 7v5l3 2" />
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

// function getStatusLabel(status?: string) {
//   switch ((status ?? "").toUpperCase()) {
//     case "ACTIVE":
//       return "Active";
//     case "SUBMITTED":
//       return "Submitted for review";
//     case "PENDING":
//       return "Under review";
//     case "REJECTED":
//       return "Changes required";
//     case "DRAFT":
//       return "Draft";
//     default:
//       return "Not submitted";
//   }
// }

// function getStatusClass(status?: string) {
//   switch ((status ?? "").toUpperCase()) {
//     case "ACTIVE":
//       return "status-active";
//     case "SUBMITTED":
//     case "PENDING":
//       return "status-pending";
//     case "REJECTED":
//       return "status-rejected";
//     default:
//       return "status-draft";
//   }
// }

// function DashboardLoading() {
//   return (
//     <main className="vd-loading-screen">
//       <div className="vd-loading-card">
//         <div className="vd-loading-logo">JU</div>
//         <div className="vd-spinner" />
//         <h2>Preparing your workspace</h2>
//         <p>Checking your account and vendor application...</p>
//       </div>
//       <style jsx>{`
//         .vd-loading-screen {
//           min-height: 100vh;
//           display: grid;
//           place-items: center;
//           background: #fffaf5;
//           padding: 24px;
//           font-family: Arial, sans-serif;
//         }
//         .vd-loading-card {
//           width: 100%;
//           max-width: 360px;
//           text-align: center;
//           padding: 36px 24px;
//           border: 1px solid #f3e7da;
//           border-radius: 22px;
//           background: #ffffff;
//         }
//         .vd-loading-logo {
//           width: 54px;
//           height: 54px;
//           margin: 0 auto 22px;
//           display: grid;
//           place-items: center;
//           border-radius: 16px;
//           background: #F47B20;
//           color: #ffffff;
//           font-weight: 800;
//         }
//         .vd-spinner {
//           width: 28px;
//           height: 28px;
//           margin: 0 auto 18px;
//           border: 3px solid #ffedd5;
//           border-top-color: #F47B20;
//           border-radius: 50%;
//           animation: spin 0.8s linear infinite;
//         }
//         h2 { margin: 0 0 8px; color: #242424; font-size: 19px; }
//         p { margin: 0; color: #666666; font-size: 13px; }
//         @keyframes spin { to { transform: rotate(360deg); } }
//       `}</style>
//     </main>
//   );
// }

// export default function DashboardLayout({ children }: { children: ReactNode }) {
//   const router = useRouter();
//   const pathname = usePathname();
//   const [user, setUser] = useState<User | null>(null);
//   const [application, setApplication] = useState<VendorApplication | null>(null);
//   const [applicationId, setApplicationId] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [signingOut, setSigningOut] = useState(false);

//   const loadApplication = useCallback(
//     async (currentUser: User) => {
//       const storedApplicationId = window.sessionStorage.getItem("juvendor_application_id");
//       const storedModule = window.sessionStorage.getItem("juvendor_selected_module");
//       let foundApplicationId = storedApplicationId ?? "";
//       let foundApplication: VendorApplication | null = null;

//       if (foundApplicationId) {
//         const snapshot = await getDoc(doc(db, "vendors", foundApplicationId));
//         if (snapshot.exists() && snapshot.data().ownerUid === currentUser.uid) {
//           foundApplication = snapshot.data() as VendorApplication;
//         } else {
//           foundApplicationId = "";
//         }
//       }

//       if (!foundApplication && storedModule) {
//         const fallbackId = `${currentUser.uid}_${storedModule}`;
//         const snapshot = await getDoc(doc(db, "vendors", fallbackId));
//         if (snapshot.exists() && snapshot.data().ownerUid === currentUser.uid) {
//           foundApplication = snapshot.data() as VendorApplication;
//           foundApplicationId = fallbackId;
//         }
//       }

//       if (!foundApplication) {
//         router.replace("/onboarding/modules");
//         return;
//       }

//       if (foundApplication.vendorStatus !== "ACTIVE") {
//         router.replace("/onboarding/application-status");
//         return;
//       }

//       setApplication(foundApplication);
//       setApplicationId(foundApplicationId);
//       window.sessionStorage.setItem("juvendor_application_id", foundApplicationId);
//     },
//     [router],
//   );

//   useEffect(() => {
//     const preview = readDeveloperPreview();

//     if (preview) {
//       setUser({
//         uid: preview.applicationId,
//         email: preview.phone,
//         displayName: preview.businessName,
//         phoneNumber: preview.phone,
//       } as User);
//       setApplication({
//         vendorId: preview.applicationId,
//         ownerUid: preview.applicationId,
//         selectedModule: preview.moduleId,
//         moduleId: preview.moduleId,
//         businessName: preview.businessName,
//         fullName: preview.businessName,
//         email: preview.phone,
//         phone: preview.phone,
//         vendorStatus: preview.vendorStatus,
//         accountStatus: preview.accountStatus,
//         onboardingStep: "COMPLETED",
//       });
//       setApplicationId(preview.applicationId);
//       setError("");
//       setLoading(false);
//       return;
//     }

//     const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
//       setLoading(true);
//       setError("");

//       if (!currentUser) {
//         setUser(null);
//         setApplication(null);
//         router.replace("/login");
//         setLoading(false);
//         return;
//       }

//       try {
//         setUser(currentUser);
//         await loadApplication(currentUser);
//       } catch (caughtError) {
//         console.error("Unable to load the vendor dashboard:", caughtError);
//         setError("We couldn't load your vendor account. Check your connection and try again.");
//       } finally {
//         setLoading(false);
//       }
//     });

//     return () => unsubscribe();
//   }, [loadApplication, router]);

//   const refreshApplication = useCallback(async () => {
//     if (readDeveloperPreview() || !user) return;
//     setError("");
//     try {
//       await loadApplication(user);
//     } catch (caughtError) {
//       console.error(caughtError);
//       setError("Unable to refresh your vendor account.");
//     }
//   }, [loadApplication, user]);

//   async function handleSignOut() {
//     if (signingOut) return;
//     setSigningOut(true);
//     try {
//       clearDeveloperPreview();
//       await signOut(auth);
//       router.replace("/login");
//     } catch (caughtError) {
//       console.error("Sign-out failed:", caughtError);
//       setError("Unable to sign out. Please try again.");
//       setSigningOut(false);
//     }
//   }

//   function isActiveRoute(href: string) {
//     return pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
//   }

//   if (loading) return <DashboardLoading />;

//   if (!user || !application) {
//     return (
//       <main className="vd-error-screen">
//         <div className="vd-error-card">
//           <h2>Unable to open your workspace</h2>
//           <p>{error || "Your vendor application could not be loaded."}</p>
//           <button type="button" className="vd-primary-button" onClick={() => router.replace("/onboarding/application-status")}>
//             View application status
//           </button>
//           <button type="button" className="vd-text-button" onClick={() => router.replace("/login")}>
//             Return to login
//           </button>
//         </div>
//         <style jsx>{`
//           .vd-error-screen {
//             min-height: 100vh;
//             display: grid;
//             place-items: center;
//             padding: 24px;
//             background: #fffaf5;
//             font-family: Arial, sans-serif;
//           }
//           .vd-error-card {
//             width: 100%;
//             max-width: 420px;
//             padding: 32px;
//             text-align: center;
//             border: 1px solid #f3e7da;
//             border-radius: 20px;
//             background: #ffffff;
//           }
//           h2 { margin: 0 0 10px; color: #242424; }
//           p { margin: 0 0 22px; color: #666666; line-height: 1.6; }
//           .vd-primary-button, .vd-text-button {
//             width: 100%;
//             border: 0;
//             cursor: pointer;
//             font: inherit;
//           }
//           .vd-primary-button {
//             border-radius: 11px;
//             padding: 13px 16px;
//             color: white;
//             background: #F47B20;
//             font-weight: 700;
//           }
//           .vd-text-button {
//             margin-top: 14px;
//             background: transparent;
//             color: #666666;
//             padding: 8px;
//           }
//         `}</style>
//       </main>
//     );
//   }

//   const moduleId = application.selectedModule || application.moduleId;
//   const navigationItems = navigationFor(moduleId);
//   const status = application.vendorStatus;
//   const displayName = application.businessName || application.fullName || user.displayName || "Vendor";
//   const pageName =
//     pathname === "/dashboard"
//       ? "Overview"
//       : pathname.split("/").filter(Boolean).slice(-1)[0]?.replaceAll("-", " ").replace(/\b\w/g, (character) => character.toUpperCase());

//   return (
//     <DashboardContext.Provider value={{ user, application, applicationId, refreshApplication }}>
//       <div className="vd-shell">
//         {sidebarOpen ? (
//           <button type="button" aria-label="Close navigation" className="vd-sidebar-overlay" onClick={() => setSidebarOpen(false)} />
//         ) : null}

//         <aside className={`vd-sidebar ${sidebarOpen ? "vd-sidebar-open" : ""}`}>
//           <Link href="/dashboard" className="vd-brand" onClick={() => setSidebarOpen(false)}>
//             <span className="vd-brand-mark">JU</span>
//             <span className="vd-brand-copy">
//               <strong>JUONE</strong>
//               <small>Vendor Portal</small>
//             </span>
//           </Link>

//           <div className="vd-sidebar-section-label">WORKSPACE</div>
//           <nav className="vd-navigation">
//             {navigationItems.map((item) => (
//               <Link
//                 key={item.href}
//                 href={item.href}
//                 className={`vd-nav-link ${isActiveRoute(item.href) ? "vd-nav-link-active" : ""}`}
//                 onClick={() => setSidebarOpen(false)}
//               >
//                 <Icon name={item.icon} size={19} />
//                 <span>{item.label}</span>
//               </Link>
//             ))}
//           </nav>

//           <div className="vd-sidebar-bottom">
//             <button type="button" className="vd-signout-button" onClick={handleSignOut} disabled={signingOut}>
//               <Icon name="logout" size={19} />
//               <span>{signingOut ? "Signing out..." : "Sign out"}</span>
//             </button>
//           </div>
//         </aside>

//         <div className="vd-main">
//           <header className="vd-topbar">
//             <div className="vd-topbar-left">
//               <button type="button" className="vd-menu-button" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}>
//                 <Icon name="menu" size={22} />
//               </button>
//               <div className="vd-breadcrumb">
//                 <span>Workspace</span>
//                 <span className="vd-breadcrumb-separator">/</span>
//                 <strong>{pageName}</strong>
//               </div>
//             </div>
//             <div className="vd-topbar-right">
//               <div className="vd-module-pill">
//                 <span className="vd-module-dot" />
//                 {getModuleLabel(moduleId)}
//               </div>
//               <div className="vd-user-menu">
//                 <div className="vd-avatar">{displayName.charAt(0).toUpperCase()}</div>
//                 <div className="vd-user-copy">
//                   <strong>{displayName}</strong>
//                   <span>{application.phone || user.email || "Vendor account"}</span>
//                 </div>
//               </div>
//             </div>
//           </header>

//           <div className="vd-status-strip">
//             <span className="vd-status-strip-label">Account status</span>
//             <span className={`vd-status-badge ${getStatusClass(status)}`}>
//               <span className="vd-status-dot" />
//               {getStatusLabel(status)}
//             </span>
//           </div>

//           {error ? (
//             <div className="vd-global-error" role="alert">
//               {error}
//               <button type="button" onClick={() => setError("")} aria-label="Dismiss error">×</button>
//             </div>
//           ) : null}

//           <main className="vd-page-content">{children}</main>
//         </div>
//       </div>

//       <style jsx global>{`
//         :root {
//           --vd-orange: #F47B20;
//           --vd-orange-dark: #D96510;
//           --vd-orange-light: #FFF1E4;
//           --vd-text: #242424;
//           --vd-muted: #666666;
//           --vd-border: #F0E5DC;
//           --vd-background: #fffaf5;
//           --vd-white: #ffffff;
//         }
//         * { box-sizing: border-box; }
//         .vd-shell {
//           display: flex;
//           min-height: 100vh;
//           background: var(--vd-background);
//           color: var(--vd-text);
//           font-family: Arial, Helvetica, sans-serif;
//         }
//         .vd-sidebar {
//           position: fixed;
//           inset: 0 auto 0 0;
//           z-index: 50;
//           display: flex;
//           flex-direction: column;
//           width: 250px;
//           height: 100vh;
//           padding: 18px 14px;
//           overflow-y: auto;
//           background: var(--vd-white);
//           border-right: 1px solid var(--vd-border);
//         }
//         .vd-brand {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           padding: 4px 8px 20px;
//           color: inherit;
//           text-decoration: none;
//         }
//         .vd-brand-mark {
//           display: grid;
//           width: 40px;
//           height: 40px;
//           place-items: center;
//           border-radius: 12px;
//           color: #ffffff;
//           background: #F47B20;
//           font-weight: 800;
//         }
//         .vd-brand-copy { display: flex; flex-direction: column; }
//         .vd-brand-copy small { color: var(--vd-muted); font-size: 12px; }
//         .vd-sidebar-section-label {
//           padding: 8px 12px;
//           color: #777777;
//           font-size: 10px;
//           font-weight: 800;
//           letter-spacing: 1.2px;
//         }
//         .vd-navigation { display: flex; flex-direction: column; gap: 2px; }
//         .vd-nav-link {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           min-height: 40px;
//           padding: 8px 12px;
//           border-radius: 10px;
//           color: #444444;
//           text-decoration: none;
//           font-size: 13px;
//         }
//         .vd-nav-link:hover, .vd-nav-link-active {
//           color: var(--vd-orange-dark);
//           background: var(--vd-orange-light);
//         }
//         .vd-nav-link-active { font-weight: 700; }
//         .vd-sidebar-bottom { margin-top: auto; padding-top: 16px; }
//         .vd-signout-button {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           width: 100%;
//           padding: 12px;
//           border: 0;
//           border-radius: 10px;
//           background: transparent;
//           color: #666666;
//           cursor: pointer;
//           font-size: 13px;
//         }
//         .vd-signout-button:hover { color: #b91c1c; background: #fef2f2; }
//         .vd-main {
//           display: flex;
//           flex: 1;
//           flex-direction: column;
//           min-width: 0;
//           min-height: 100vh;
//           margin-left: 250px;
//         }
//         .vd-topbar {
//           position: sticky;
//           top: 0;
//           z-index: 30;
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 16px;
//           min-height: 68px;
//           padding: 12px 24px;
//           border-bottom: 1px solid var(--vd-border);
//           background: rgba(255, 255, 255, 0.96);
//         }
//         .vd-topbar-left, .vd-topbar-right { display: flex; align-items: center; gap: 14px; min-width: 0; }
//         .vd-breadcrumb { display: flex; align-items: center; gap: 8px; color: #777777; font-size: 12px; }
//         .vd-breadcrumb strong { color: var(--vd-text); font-size: 13px; }
//         .vd-module-pill {
//           display: inline-flex;
//           align-items: center;
//           gap: 8px;
//           padding: 8px 12px;
//           border: 1px solid #fed7aa;
//           border-radius: 999px;
//           background: #FFFAF6;
//           color: #9a3412;
//           font-size: 12px;
//           font-weight: 700;
//         }
//         .vd-module-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--vd-orange); }
//         .vd-user-menu { display: flex; align-items: center; gap: 10px; }
//         .vd-avatar {
//           display: grid;
//           width: 36px;
//           height: 36px;
//           place-items: center;
//           border-radius: 10px;
//           background: #ffedd5;
//           color: #9a3412;
//           font-weight: 800;
//         }
//         .vd-user-copy { display: flex; flex-direction: column; }
//         .vd-user-copy strong, .vd-user-copy span {
//           max-width: 160px;
//           overflow: hidden;
//           text-overflow: ellipsis;
//           white-space: nowrap;
//         }
//         .vd-user-copy strong { font-size: 12px; }
//         .vd-user-copy span { color: #777777; font-size: 11px; }
//         .vd-menu-button { display: none; width: 38px; height: 38px; place-items: center; border: 1px solid var(--vd-border); border-radius: 10px; background: #fff; cursor: pointer; }
//         .vd-status-strip { display: flex; align-items: center; gap: 10px; min-height: 46px; padding: 8px 24px; border-bottom: 1px solid var(--vd-border); background: #fff; }
//         .vd-status-strip-label { color: #777777; font-size: 12px; }
//         .vd-status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; }
//         .vd-status-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
//         .status-active { color: #166534; background: #dcfce7; }
//         .status-pending { color: #92400e; background: #fef3c7; }
//         .status-rejected { color: #991b1b; background: #fee2e2; }
//         .status-draft { color: #444444; background: #FFF8F2; }
//         .vd-global-error { display: flex; justify-content: space-between; margin: 16px 24px 0; padding: 12px; border-radius: 10px; background: #fef2f2; color: #991b1b; font-size: 13px; }
//         .vd-global-error button { border: 0; background: transparent; color: inherit; cursor: pointer; font-size: 18px; }
//         .vd-page-content { flex: 1; padding: 24px; }
//         .vd-sidebar-overlay { display: none; }
//         @media (max-width: 900px) {
//           .vd-sidebar { transform: translateX(-100%); transition: transform 0.2s ease; }
//           .vd-sidebar-open { transform: translateX(0); }
//           .vd-sidebar-overlay { position: fixed; inset: 0; z-index: 40; display: block; border: 0; background: rgba(41, 37, 36, 0.36); }
//           .vd-main { margin-left: 0; }
//           .vd-menu-button { display: grid; }
//           .vd-user-copy { display: none; }
//         }
//       `}</style>
//     </DashboardContext.Provider>
//   );
// }


















// "use client";

// import {
//   createContext,
//   useCallback,
//   useContext,
//   useEffect,
//   useState,
//   type ReactNode,
// } from "react";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import { onAuthStateChanged, signOut, type User } from "firebase/auth";
// import { doc, getDoc } from "firebase/firestore";

// import { auth, db } from "@/lib/firebase/config";
// import {
//   clearDeveloperPreview,
//   readDeveloperPreview,
// } from "@/lib/developer-mode";

// type VendorApplication = {
//   vendorId?: string;
//   ownerUid?: string;
//   selectedModule?: string;
//   moduleId?: string;
//   businessName?: string;
//   fullName?: string;
//   email?: string;
//   phone?: string;
//   vendorStatus?: string;
//   accountStatus?: string;
//   onboardingStep?: string;
// };

// type DashboardContextValue = {
//   user: User;
//   application: VendorApplication;
//   applicationId: string;
//   moduleId: string;
//   refreshApplication: () => Promise<void>;
// };

// type NavItem = {
//   label: string;
//   href: string;
//   icon: string;
// };

// const DashboardContext = createContext<DashboardContextValue | null>(null);

// export function useVendorDashboard() {
//   const context = useContext(DashboardContext);

//   if (!context) {
//     throw new Error(
//       "useVendorDashboard must be used inside the dashboard layout."
//     );
//   }

//   return context;
// }

// const moduleLabels: Record<string, string> = {
//   FOOD: "Food",
//   MART: "Mart",
//   PHARMACY: "Pharmacy",
//   SHOPPING: "Shopping",
//   STAY: "Stay",
//   HOME_SERVICES: "Home Services",
// };

// function getModuleLabel(moduleId?: string) {
//   if (!moduleId) return "Vendor";
//   return moduleLabels[moduleId] ?? moduleId.replaceAll("_", " ");
// }

// function moduleHomePath(moduleId?: string): string {
//   if (!moduleId) return "/dashboard";
//   if (moduleId === "HOME_SERVICES") return "/home-services";
//   return `/${moduleId.toLowerCase()}`;
// }

// function navigationFor(moduleId?: string): NavItem[] {
//   const catalog: Record<string, NavItem[]> = {
//     FOOD: [
//       { label: "Menu", href: "/food/menu", icon: "store" },
//       { label: "Categories", href: "/food/categories", icon: "layers" },
//       { label: "Add-ons", href: "/food/add-ons", icon: "plus" },
//       { label: "Stock", href: "/food/stock", icon: "boxes" },
//     ],
//     MART: [
//       { label: "Products", href: "/mart/products", icon: "store" },
//       { label: "Categories", href: "/mart/categories", icon: "layers" },
//       { label: "Inventory", href: "/mart/inventory", icon: "boxes" },
//     ],
//     PHARMACY: [
//       { label: "Medicines", href: "/pharmacy/medicines", icon: "store" },
//       { label: "Categories", href: "/pharmacy/categories", icon: "layers" },
//       { label: "Inventory", href: "/pharmacy/inventory", icon: "boxes" },
//     ],
//     SHOPPING: [
//       { label: "Products", href: "/shopping/products", icon: "store" },
//       { label: "Categories", href: "/shopping/categories", icon: "layers" },
//       { label: "Inventory", href: "/shopping/inventory", icon: "boxes" },
//     ],
//     STAY: [
//       { label: "Properties", href: "/stay/properties", icon: "store" },
//       { label: "Packages", href: "/stay/packages", icon: "layers" },
//       { label: "Calendar", href: "/stay/availability", icon: "clock" },
//     ],
//     HOME_SERVICES: [
//       { label: "Services", href: "/home-services/services", icon: "store" },
//       {
//         label: "Availability",
//         href: "/home-services/availability",
//         icon: "clock",
//       },
//     ],
//   };

//   const module = moduleId ?? "";
//   const isBookingModule =
//     module === "STAY" || module === "HOME_SERVICES";

//   const ordersOrBookings: NavItem[] = isBookingModule
//     ? [{ label: "Bookings", href: "/bookings", icon: "package" }]
//     : [
//         { label: "Live orders", href: "/orders/live", icon: "package" },
//         { label: "Order history", href: "/orders/history", icon: "history" },
//       ];

//   return [
//     { label: "Overview", href: "/dashboard", icon: "grid" },
//     ...(module
//       ? [
//           {
//             label: getModuleLabel(module),
//             href: moduleHomePath(module),
//             icon: "grid",
//           },
//         ]
//       : []),
//     ...ordersOrBookings,
//     ...(catalog[module] ?? []),
//     { label: "Reviews", href: "/reviews", icon: "star" },
//     { label: "Settlements", href: "/settlements", icon: "wallet" },
//     { label: "Ledger", href: "/settlements/ledger", icon: "receipt" },
//     { label: "Earnings", href: "/earnings", icon: "chart" },
//     { label: "Documents", href: "/settings/documents", icon: "file" },
//     { label: "Settings", href: "/settings", icon: "settings" },
//     { label: "Support", href: "/support", icon: "shield" },
//   ];
// }

// function Icon({ name, size = 20 }: { name: string; size?: number }) {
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
//     case "grid":
//       return (
//         <svg {...common}>
//           <rect x="3" y="3" width="7" height="7" rx="1.5" />
//           <rect x="14" y="3" width="7" height="7" rx="1.5" />
//           <rect x="3" y="14" width="7" height="7" rx="1.5" />
//           <rect x="14" y="14" width="7" height="7" rx="1.5" />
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
//     case "history":
//       return (
//         <svg {...common}>
//           <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
//           <path d="M3 3v5h5" />
//           <path d="M12 7v5l3 2" />
//         </svg>
//       );
//     case "store":
//       return (
//         <svg {...common}>
//           <path d="M3 10v10h18V10" />
//           <path d="m3 10 2-7h14l2 7" />
//           <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
//           <path d="M9 20v-6h6v6" />
//         </svg>
//       );
//     case "boxes":
//       return (
//         <svg {...common}>
//           <path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z" />
//           <path d="M4 7.5V16l8 5 8-5V7.5" />
//           <path d="M12 12v9" />
//         </svg>
//       );
//     case "layers":
//       return (
//         <svg {...common}>
//           <path d="m12 3 9 5-9 5-9-5 9-5Z" />
//           <path d="m3 12 9 5 9-5" />
//           <path d="m3 16 9 5 9-5" />
//         </svg>
//       );
//     case "plus":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="9" />
//           <path d="M12 8v8M8 12h8" />
//         </svg>
//       );
//     case "settings":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="3" />
//           <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
//         </svg>
//       );
//     case "file":
//       return (
//         <svg {...common}>
//           <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
//           <path d="M14 2v6h6M8 13h8M8 17h8" />
//         </svg>
//       );
//     case "wallet":
//       return (
//         <svg {...common}>
//           <rect x="3" y="5" width="18" height="15" rx="2" />
//           <path d="M3 9h18M16 14h2" />
//         </svg>
//       );
//     case "receipt":
//       return (
//         <svg {...common}>
//           <path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z" />
//           <path d="M8 8h8M8 12h8M8 16h4" />
//         </svg>
//       );
//     case "chart":
//       return (
//         <svg {...common}>
//           <path d="M3 3v18h18" />
//           <path d="m7 14 4-4 3 3 6-7" />
//         </svg>
//       );
//     case "star":
//       return (
//         <svg {...common}>
//           <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
//         </svg>
//       );
//     case "menu":
//       return (
//         <svg {...common}>
//           <path d="M4 6h16M4 12h16M4 18h16" />
//         </svg>
//       );
//     case "logout":
//       return (
//         <svg {...common}>
//           <path d="M10 17l5-5-5-5" />
//           <path d="M15 12H3" />
//           <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
//         </svg>
//       );
//     case "shield":
//       return (
//         <svg {...common}>
//           <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
//         </svg>
//       );
//     case "clock":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="9" />
//           <path d="M12 7v5l3 2" />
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

// function getStatusLabel(status?: string) {
//   switch ((status ?? "").toUpperCase()) {
//     case "ACTIVE":
//       return "Active";
//     case "SUBMITTED":
//       return "Submitted for review";
//     case "PENDING":
//       return "Under review";
//     case "REJECTED":
//       return "Changes required";
//     case "DRAFT":
//       return "Draft";
//     default:
//       return "Not submitted";
//   }
// }

// function getStatusClass(status?: string) {
//   switch ((status ?? "").toUpperCase()) {
//     case "ACTIVE":
//       return "status-active";
//     case "SUBMITTED":
//     case "PENDING":
//       return "status-pending";
//     case "REJECTED":
//       return "status-rejected";
//     default:
//       return "status-draft";
//   }
// }

// function DashboardLoading() {
//   return (
//     <main className="vd-loading-screen">
//       <div className="vd-loading-card">
//         <div className="vd-loading-logo">JU</div>
//         <div className="vd-spinner" />
//         <h2>Preparing your workspace</h2>
//         <p>Checking your account and vendor application...</p>
//       </div>
//       <style jsx>{`
//         .vd-loading-screen {
//           min-height: 100vh;
//           display: grid;
//           place-items: center;
//           background: #fffaf5;
//           padding: 24px;
//           font-family: Arial, sans-serif;
//         }
//         .vd-loading-card {
//           width: 100%;
//           max-width: 360px;
//           text-align: center;
//           padding: 36px 24px;
//           border: 1px solid #f3e7da;
//           border-radius: 22px;
//           background: #ffffff;
//         }
//         .vd-loading-logo {
//           width: 54px;
//           height: 54px;
//           margin: 0 auto 22px;
//           display: grid;
//           place-items: center;
//           border-radius: 16px;
//           background: #F47B20;
//           color: #ffffff;
//           font-weight: 800;
//         }
//         .vd-spinner {
//           width: 28px;
//           height: 28px;
//           margin: 0 auto 18px;
//           border: 3px solid #ffedd5;
//           border-top-color: #F47B20;
//           border-radius: 50%;
//           animation: spin 0.8s linear infinite;
//         }
//         h2 {
//           margin: 0 0 8px;
//           color: #242424;
//           font-size: 19px;
//         }
//         p {
//           margin: 0;
//           color: #666666;
//           font-size: 13px;
//         }
//         @keyframes spin {
//           to {
//             transform: rotate(360deg);
//           }
//         }
//       `}</style>
//     </main>
//   );
// }

// export default function DashboardLayout({
//   children,
// }: {
//   children: ReactNode;
// }) {
//   const router = useRouter();
//   const pathname = usePathname();
//   const [user, setUser] = useState<User | null>(null);
//   const [application, setApplication] = useState<VendorApplication | null>(
//     null
//   );
//   const [applicationId, setApplicationId] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [signingOut, setSigningOut] = useState(false);

//   const loadApplication = useCallback(
//     async (currentUser: User) => {
//       const storedApplicationId = window.sessionStorage.getItem(
//         "juvendor_application_id"
//       );
//       const storedModule = window.sessionStorage.getItem(
//         "juvendor_selected_module"
//       );

//       let foundApplicationId = storedApplicationId ?? "";
//       let foundApplication: VendorApplication | null = null;

//       if (foundApplicationId) {
//         const snapshot = await getDoc(doc(db, "vendors", foundApplicationId));
//         if (
//           snapshot.exists() &&
//           snapshot.data().ownerUid === currentUser.uid
//         ) {
//           foundApplication = snapshot.data() as VendorApplication;
//         } else {
//           foundApplicationId = "";
//         }
//       }

//       if (!foundApplication && storedModule) {
//         const fallbackId = `${currentUser.uid}_${storedModule}`;
//         const snapshot = await getDoc(doc(db, "vendors", fallbackId));
//         if (
//           snapshot.exists() &&
//           snapshot.data().ownerUid === currentUser.uid
//         ) {
//           foundApplication = snapshot.data() as VendorApplication;
//           foundApplicationId = fallbackId;
//         }
//       }

//       if (!foundApplication) {
//         router.replace("/onboarding/modules");
//         return;
//       }

//       // Only ACTIVE vendors reach the dashboard
//       if ((foundApplication.vendorStatus ?? "").toUpperCase() !== "ACTIVE") {
//         router.replace("/onboarding/application-status");
//         return;
//       }

//       setApplication(foundApplication);
//       setApplicationId(foundApplicationId);
//       window.sessionStorage.setItem(
//         "juvendor_application_id",
//         foundApplicationId
//       );
//     },
//     [router]
//   );

//   useEffect(() => {
//     const preview = readDeveloperPreview();

//     if (preview) {
//       setUser({
//         uid: preview.applicationId,
//         email: preview.phone,
//         displayName: preview.businessName,
//         phoneNumber: preview.phone,
//       } as User);

//       setApplication({
//         vendorId: preview.applicationId,
//         ownerUid: preview.applicationId,
//         selectedModule: preview.moduleId,
//         moduleId: preview.moduleId,
//         businessName: preview.businessName,
//         fullName: preview.businessName,
//         email: preview.phone,
//         phone: preview.phone,
//         vendorStatus: preview.vendorStatus ?? "ACTIVE",
//         accountStatus: preview.accountStatus ?? "ACTIVE",
//         onboardingStep: "COMPLETED",
//       });

//       setApplicationId(preview.applicationId);
//       setError("");
//       setLoading(false);
//       return;
//     }

//     const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
//       setLoading(true);
//       setError("");

//       if (!currentUser) {
//         setUser(null);
//         setApplication(null);
//         router.replace("/login");
//         setLoading(false);
//         return;
//       }

//       try {
//         setUser(currentUser);
//         await loadApplication(currentUser);
//       } catch (caughtError) {
//         console.error("Unable to load the vendor dashboard:", caughtError);
//         setError(
//           "We couldn't load your vendor account. Check your connection and try again."
//         );
//       } finally {
//         setLoading(false);
//       }
//     });

//     return () => unsubscribe();
//   }, [loadApplication, router]);

//   const refreshApplication = useCallback(async () => {
//     if (readDeveloperPreview() || !user) return;
//     setError("");
//     try {
//       await loadApplication(user);
//     } catch (caughtError) {
//       console.error(caughtError);
//       setError("Unable to refresh your vendor account.");
//     }
//   }, [loadApplication, user]);

//   async function handleSignOut() {
//     if (signingOut) return;
//     setSigningOut(true);
//     try {
//       clearDeveloperPreview();
//       await signOut(auth);
//       router.replace("/login");
//     } catch (caughtError) {
//       console.error("Sign-out failed:", caughtError);
//       setError("Unable to sign out. Please try again.");
//       setSigningOut(false);
//     }
//   }

//   function isActiveRoute(href: string) {
//     return (
//       pathname === href ||
//       (href !== "/dashboard" && pathname.startsWith(`${href}/`))
//     );
//   }

//   if (loading) return <DashboardLoading />;

//   if (!user || !application) {
//     return (
//       <main className="vd-error-screen">
//         <div className="vd-error-card">
//           <h2>Unable to open your workspace</h2>
//           <p>
//             {error || "Your vendor application could not be loaded."}
//           </p>
//           <button
//             type="button"
//             className="vd-primary-button"
//             onClick={() =>
//               router.replace("/onboarding/application-status")
//             }
//           >
//             View application status
//           </button>
//           <button
//             type="button"
//             className="vd-text-button"
//             onClick={() => router.replace("/login")}
//           >
//             Return to login
//           </button>
//         </div>
//         <style jsx>{`
//           .vd-error-screen {
//             min-height: 100vh;
//             display: grid;
//             place-items: center;
//             padding: 24px;
//             background: #fffaf5;
//             font-family: Arial, sans-serif;
//           }
//           .vd-error-card {
//             width: 100%;
//             max-width: 420px;
//             padding: 32px;
//             text-align: center;
//             border: 1px solid #f3e7da;
//             border-radius: 20px;
//             background: #ffffff;
//           }
//           h2 {
//             margin: 0 0 10px;
//             color: #242424;
//           }
//           p {
//             margin: 0 0 22px;
//             color: #666666;
//             line-height: 1.6;
//           }
//           .vd-primary-button,
//           .vd-text-button {
//             width: 100%;
//             border: 0;
//             cursor: pointer;
//             font: inherit;
//           }
//           .vd-primary-button {
//             border-radius: 11px;
//             padding: 13px 16px;
//             color: white;
//             background: #F47B20;
//             font-weight: 700;
//           }
//           .vd-text-button {
//             margin-top: 14px;
//             background: transparent;
//             color: #666666;
//             padding: 8px;
//           }
//         `}</style>
//       </main>
//     );
//   }

//   const moduleId =
//     application.selectedModule || application.moduleId || "";
//   const navigationItems = navigationFor(moduleId);
//   const status = application.vendorStatus;
//   const displayName =
//     application.businessName ||
//     application.fullName ||
//     user.displayName ||
//     "Vendor";

//   const pageName =
//     pathname === "/dashboard"
//       ? "Overview"
//       : pathname
//           .split("/")
//           .filter(Boolean)
//           .slice(-1)[0]
//           ?.replaceAll("-", " ")
//           .replace(/\b\w/g, (c) => c.toUpperCase());

//   return (
//     <DashboardContext.Provider
//       value={{
//         user,
//         application,
//         applicationId,
//         moduleId,
//         refreshApplication,
//       }}
//     >
//       <div className="vd-shell">
//         {sidebarOpen ? (
//           <button
//             type="button"
//             aria-label="Close navigation"
//             className="vd-sidebar-overlay"
//             onClick={() => setSidebarOpen(false)}
//           />
//         ) : null}

//         <aside
//           className={`vd-sidebar ${sidebarOpen ? "vd-sidebar-open" : ""}`}
//         >
//           <Link
//             href="/dashboard"
//             className="vd-brand"
//             onClick={() => setSidebarOpen(false)}
//           >
//             <span className="vd-brand-mark">JU</span>
//             <span className="vd-brand-copy">
//               <strong>JUONE</strong>
//               <small>Vendor Portal</small>
//             </span>
//           </Link>

//           <div className="vd-sidebar-section-label">WORKSPACE</div>
//           <nav className="vd-navigation">
//             {navigationItems.map((item) => (
//               <Link
//                 key={item.href}
//                 href={item.href}
//                 className={`vd-nav-link ${
//                   isActiveRoute(item.href) ? "vd-nav-link-active" : ""
//                 }`}
//                 onClick={() => setSidebarOpen(false)}
//               >
//                 <Icon name={item.icon} size={19} />
//                 <span>{item.label}</span>
//               </Link>
//             ))}
//           </nav>

//           <div className="vd-sidebar-bottom">
//             <button
//               type="button"
//               className="vd-signout-button"
//               onClick={handleSignOut}
//               disabled={signingOut}
//             >
//               <Icon name="logout" size={19} />
//               <span>{signingOut ? "Signing out..." : "Sign out"}</span>
//             </button>
//           </div>
//         </aside>

//         <div className="vd-main">
//           <header className="vd-topbar">
//             <div className="vd-topbar-left">
//               <button
//                 type="button"
//                 className="vd-menu-button"
//                 aria-label="Open navigation"
//                 onClick={() => setSidebarOpen(true)}
//               >
//                 <Icon name="menu" size={22} />
//               </button>
//               <div className="vd-breadcrumb">
//                 <span>Workspace</span>
//                 <span className="vd-breadcrumb-separator">/</span>
//                 <strong>{pageName}</strong>
//               </div>
//             </div>
//             <div className="vd-topbar-right">
//               <div className="vd-module-pill">
//                 <span className="vd-module-dot" />
//                 {getModuleLabel(moduleId)}
//               </div>
//               <div className="vd-user-menu">
//                 <div className="vd-avatar">
//                   {displayName.charAt(0).toUpperCase()}
//                 </div>
//                 <div className="vd-user-copy">
//                   <strong>{displayName}</strong>
//                   <span>
//                     {application.phone || user.email || "Vendor account"}
//                   </span>
//                 </div>
//               </div>
//             </div>
//           </header>

//           <div className="vd-status-strip">
//             <span className="vd-status-strip-label">Account status</span>
//             <span className={`vd-status-badge ${getStatusClass(status)}`}>
//               <span className="vd-status-dot" />
//               {getStatusLabel(status)}
//             </span>
//           </div>

//           {error ? (
//             <div className="vd-global-error" role="alert">
//               {error}
//               <button
//                 type="button"
//                 onClick={() => setError("")}
//                 aria-label="Dismiss error"
//               >
//                 ×
//               </button>
//             </div>
//           ) : null}

//           <main className="vd-page-content">{children}</main>
//         </div>
//       </div>

//       <style jsx global>{`
//         :root {
//           --vd-orange: #F47B20;
//           --vd-orange-dark: #D96510;
//           --vd-orange-light: #FFF1E4;
//           --vd-text: #242424;
//           --vd-muted: #666666;
//           --vd-border: #F0E5DC;
//           --vd-background: #fffaf5;
//           --vd-white: #ffffff;
//         }
//         * {
//           box-sizing: border-box;
//         }
//         .vd-shell {
//           display: flex;
//           min-height: 100vh;
//           background: var(--vd-background);
//           color: var(--vd-text);
//           font-family: Arial, Helvetica, sans-serif;
//         }
//         .vd-sidebar {
//           position: fixed;
//           inset: 0 auto 0 0;
//           z-index: 50;
//           display: flex;
//           flex-direction: column;
//           width: 250px;
//           height: 100vh;
//           padding: 18px 14px;
//           overflow-y: auto;
//           background: var(--vd-white);
//           border-right: 1px solid var(--vd-border);
//         }
//         .vd-brand {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           padding: 4px 8px 20px;
//           color: inherit;
//           text-decoration: none;
//         }
//         .vd-brand-mark {
//           display: grid;
//           width: 40px;
//           height: 40px;
//           place-items: center;
//           border-radius: 12px;
//           color: #ffffff;
//           background: #F47B20;
//           font-weight: 800;
//         }
//         .vd-brand-copy {
//           display: flex;
//           flex-direction: column;
//         }
//         .vd-brand-copy small {
//           color: var(--vd-muted);
//           font-size: 12px;
//         }
//         .vd-sidebar-section-label {
//           padding: 8px 12px;
//           color: #777777;
//           font-size: 10px;
//           font-weight: 800;
//           letter-spacing: 1.2px;
//         }
//         .vd-navigation {
//           display: flex;
//           flex-direction: column;
//           gap: 2px;
//         }
//         .vd-nav-link {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           min-height: 40px;
//           padding: 8px 12px;
//           border-radius: 10px;
//           color: #444444;
//           text-decoration: none;
//           font-size: 13px;
//         }
//         .vd-nav-link:hover,
//         .vd-nav-link-active {
//           color: var(--vd-orange-dark);
//           background: var(--vd-orange-light);
//         }
//         .vd-nav-link-active {
//           font-weight: 700;
//         }
//         .vd-sidebar-bottom {
//           margin-top: auto;
//           padding-top: 16px;
//         }
//         .vd-signout-button {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           width: 100%;
//           padding: 12px;
//           border: 0;
//           border-radius: 10px;
//           background: transparent;
//           color: #666666;
//           cursor: pointer;
//           font-size: 13px;
//         }
//         .vd-signout-button:hover {
//           color: #b91c1c;
//           background: #fef2f2;
//         }
//         .vd-main {
//           display: flex;
//           flex: 1;
//           flex-direction: column;
//           min-width: 0;
//           min-height: 100vh;
//           margin-left: 250px;
//         }
//         .vd-topbar {
//           position: sticky;
//           top: 0;
//           z-index: 30;
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 16px;
//           min-height: 68px;
//           padding: 12px 24px;
//           border-bottom: 1px solid var(--vd-border);
//           background: rgba(255, 255, 255, 0.96);
//         }
//         .vd-topbar-left,
//         .vd-topbar-right {
//           display: flex;
//           align-items: center;
//           gap: 14px;
//           min-width: 0;
//         }
//         .vd-breadcrumb {
//           display: flex;
//           align-items: center;
//           gap: 8px;
//           color: #777777;
//           font-size: 12px;
//         }
//         .vd-breadcrumb strong {
//           color: var(--vd-text);
//           font-size: 13px;
//         }
//         .vd-module-pill {
//           display: inline-flex;
//           align-items: center;
//           gap: 8px;
//           padding: 8px 12px;
//           border: 1px solid #fed7aa;
//           border-radius: 999px;
//           background: #FFFAF6;
//           color: #9a3412;
//           font-size: 12px;
//           font-weight: 700;
//         }
//         .vd-module-dot {
//           width: 7px;
//           height: 7px;
//           border-radius: 50%;
//           background: var(--vd-orange);
//         }
//         .vd-user-menu {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//         }
//         .vd-avatar {
//           display: grid;
//           width: 36px;
//           height: 36px;
//           place-items: center;
//           border-radius: 10px;
//           background: #ffedd5;
//           color: #9a3412;
//           font-weight: 800;
//         }
//         .vd-user-copy {
//           display: flex;
//           flex-direction: column;
//         }
//         .vd-user-copy strong,
//         .vd-user-copy span {
//           max-width: 160px;
//           overflow: hidden;
//           text-overflow: ellipsis;
//           white-space: nowrap;
//         }
//         .vd-user-copy strong {
//           font-size: 12px;
//         }
//         .vd-user-copy span {
//           color: #777777;
//           font-size: 11px;
//         }
//         .vd-menu-button {
//           display: none;
//           width: 38px;
//           height: 38px;
//           place-items: center;
//           border: 1px solid var(--vd-border);
//           border-radius: 10px;
//           background: #fff;
//           cursor: pointer;
//         }
//         .vd-status-strip {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           min-height: 46px;
//           padding: 8px 24px;
//           border-bottom: 1px solid var(--vd-border);
//           background: #fff;
//         }
//         .vd-status-strip-label {
//           color: #777777;
//           font-size: 12px;
//         }
//         .vd-status-badge {
//           display: inline-flex;
//           align-items: center;
//           gap: 6px;
//           padding: 5px 10px;
//           border-radius: 999px;
//           font-size: 11px;
//           font-weight: 700;
//         }
//         .vd-status-dot {
//           width: 6px;
//           height: 6px;
//           border-radius: 50%;
//           background: currentColor;
//         }
//         .status-active {
//           color: #166534;
//           background: #dcfce7;
//         }
//         .status-pending {
//           color: #92400e;
//           background: #fef3c7;
//         }
//         .status-rejected {
//           color: #991b1b;
//           background: #fee2e2;
//         }
//         .status-draft {
//           color: #444444;
//           background: #FFF8F2;
//         }
//         .vd-global-error {
//           display: flex;
//           justify-content: space-between;
//           margin: 16px 24px 0;
//           padding: 12px;
//           border-radius: 10px;
//           background: #fef2f2;
//           color: #991b1b;
//           font-size: 13px;
//         }
//         .vd-global-error button {
//           border: 0;
//           background: transparent;
//           color: inherit;
//           cursor: pointer;
//           font-size: 18px;
//         }
//         .vd-page-content {
//           flex: 1;
//           padding: 24px;
//         }
//         .vd-sidebar-overlay {
//           display: none;
//         }
//         @media (max-width: 900px) {
//           .vd-sidebar {
//             transform: translateX(-100%);
//             transition: transform 0.2s ease;
//           }
//           .vd-sidebar-open {
//             transform: translateX(0);
//           }
//           .vd-sidebar-overlay {
//             position: fixed;
//             inset: 0;
//             z-index: 40;
//             display: block;
//             border: 0;
//             background: rgba(41, 37, 36, 0.36);
//           }
//           .vd-main {
//             margin-left: 0;
//           }
//           .vd-menu-button {
//             display: grid;
//           }
//           .vd-user-copy {
//             display: none;
//           }
//         }
//       `}</style>
//     </DashboardContext.Provider>
//   );
// }






























// "use client";

// import {
//   useCallback,
//   useEffect,
//   useState,
//   type ReactNode,
// } from "react";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import { onAuthStateChanged, signOut, type User } from "firebase/auth";
// import { doc, getDoc } from "firebase/firestore";
// import Image from "next/image";
// import { auth, db } from "@/lib/firebase/config";
// import { readDeveloperPreview } from "@/lib/developer-mode";
// import { clearApplicationSession } from "@/lib/onboarding/flow";
// import { AuthProvider } from "@/components/providers/AuthProvider";
// import { AudioProvider } from "@/components/providers/AudioProvider";
// import { FCMProvider } from "@/components/providers/FCMProvider";
// import AudioStatusWidget from "@/components/layout/AudioStatusWidget";
// import StoreStatusToggle from "@/components/layout/StoreStatusToggle";
// import DashboardRealtime from "@/components/layout/DashboardRealtime";
// import {
//   DashboardContext,
//   type VendorApplication,
// } from "@/components/dashboard/VendorDashboardContext";
// import ConnectionBanner from "@/components/layout/ConnectionBanner";
// import FoodStockSync from "@/components/layout/FoodStockSync";
// import NativePush from "@/components/providers/NativePush";

// type NavItem = {
//   label: string;
//   href: string;
//   icon: string;
// };

// const SIDEBAR_COLLAPSED_KEY = "juvendor_sidebar_collapsed";

// const moduleLabels: Record<string, string> = {
//   FOOD: "Food",
//   MART: "Mart",
//   PHARMACY: "Pharmacy",
//   SHOPPING: "Shopping",
//   STAY: "Stay",
//   HOME_SERVICES: "Home Services",
// };

// function getModuleLabel(moduleId?: string) {
//   if (!moduleId) return "Vendor";
//   return moduleLabels[moduleId] ?? moduleId.replaceAll("_", " ");
// }

// function moduleHomePath(moduleId?: string): string {
//   if (!moduleId) return "/dashboard";
//   if (moduleId === "HOME_SERVICES") return "/home-services";
//   return `/${moduleId.toLowerCase()}`;
// }

// function navigationFor(moduleId?: string): NavItem[] {
//   const catalog: Record<string, NavItem[]> = {
//     FOOD: [
//       { label: "Menu", href: "/food/menu", icon: "store" },
//       { label: "Categories", href: "/food/categories", icon: "layers" },
//       { label: "Add-ons", href: "/food/add-ons", icon: "plus" },
//       { label: "Stock", href: "/food/stock", icon: "boxes" },
//     ],
//     MART: [
//       { label: "Products", href: "/mart/products", icon: "store" },
//       { label: "Categories", href: "/mart/categories", icon: "layers" },
//       { label: "Inventory", href: "/mart/inventory", icon: "boxes" },
//     ],
//     PHARMACY: [
//       { label: "Medicines", href: "/pharmacy/medicines", icon: "store" },
//       { label: "Categories", href: "/pharmacy/categories", icon: "layers" },
//       { label: "Inventory", href: "/pharmacy/inventory", icon: "boxes" },
//       { label: "Prescriptions", href: "/pharmacy/prescriptions", icon: "package" },
//     ],
//     SHOPPING: [
//       { label: "Products", href: "/shopping/products", icon: "store" },
//       { label: "Categories", href: "/shopping/categories", icon: "layers" },
//       { label: "Inventory", href: "/shopping/inventory", icon: "boxes" },
//       { label: "Returns", href: "/shopping/returns", icon: "package" },
//     ],
//     STAY: [
//       { label: "Properties", href: "/stay/properties", icon: "store" },
//       { label: "Packages", href: "/stay/packages", icon: "layers" },
//       { label: "Calendar", href: "/stay/availability", icon: "clock" },
//       { label: "Bookings", href: "/stay/bookings", icon: "package" },
//       { label: "Rooms", href: "/stay/rooms", icon: "store" },
//       { label: "Rates & policy", href: "/stay/pricing", icon: "layers" },
//     ],
//     HOME_SERVICES: [
//       { label: "Services", href: "/home-services/services", icon: "store" },
//       {
//         label: "Availability",
//         href: "/home-services/availability",
//         icon: "clock",
//       },
//       {
//         label: "Appointments",
//         href: "/home-services/appointments",
//         icon: "package",
//       },
//       { label: "Jobs", href: "/home-services/jobs", icon: "clock" },
//       { label: "Staff", href: "/home-services/staff", icon: "plus" },
//     ],
//   };

//   const module = moduleId ?? "";
//   const isBookingModule = module === "STAY" || module === "HOME_SERVICES";

//   const ordersOrBookings: NavItem[] = isBookingModule
//     ? []
//     : [
//         { label: "Live orders", href: "/orders/live", icon: "package" },
//         { label: "Order history", href: "/orders/history", icon: "history" },
//       ];

//   return [
//     { label: "Overview", href: "/dashboard", icon: "grid" },
//     ...(module
//       ? [
//           {
//             label: getModuleLabel(module),
//             href: moduleHomePath(module),
//             // Its own icon, so it no longer looks identical to "Overview".
//             icon: "home",
//           },
//         ]
//       : []),
//     ...ordersOrBookings,
//     ...(catalog[module] ?? []),
//     { label: "Reviews", href: "/reviews", icon: "star" },
//     { label: "Settlements", href: "/settlements", icon: "wallet" },
//     { label: "Ledger", href: "/settlements/ledger", icon: "receipt" },
//     { label: "Earnings", href: "/earnings", icon: "chart" },
//     { label: "Documents", href: "/settings/documents", icon: "file" },
//     { label: "Settings", href: "/settings", icon: "settings" },
//     { label: "Support", href: "/support", icon: "shield" },
//   ];
// }

// function Icon({ name, size = 20 }: { name: string; size?: number }) {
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
//     case "grid":
//       return (
//         <svg {...common}>
//           <rect x="3" y="3" width="7" height="7" rx="1.5" />
//           <rect x="14" y="3" width="7" height="7" rx="1.5" />
//           <rect x="3" y="14" width="7" height="7" rx="1.5" />
//           <rect x="14" y="14" width="7" height="7" rx="1.5" />
//         </svg>
//       );
//     case "home":
//       return (
//         <svg {...common}>
//           <path d="m3 11 9-8 9 8" />
//           <path d="M5 10v10h14V10" />
//           <path d="M10 20v-6h4v6" />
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
//     case "history":
//       return (
//         <svg {...common}>
//           <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
//           <path d="M3 3v5h5" />
//           <path d="M12 7v5l3 2" />
//         </svg>
//       );
//     case "store":
//       return (
//         <svg {...common}>
//           <path d="M3 10v10h18V10" />
//           <path d="m3 10 2-7h14l2 7" />
//           <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
//           <path d="M9 20v-6h6v6" />
//         </svg>
//       );
//     case "boxes":
//       return (
//         <svg {...common}>
//           <path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z" />
//           <path d="M4 7.5V16l8 5 8-5V7.5" />
//           <path d="M12 12v9" />
//         </svg>
//       );
//     case "layers":
//       return (
//         <svg {...common}>
//           <path d="m12 3 9 5-9 5-9-5 9-5Z" />
//           <path d="m3 12 9 5 9-5" />
//           <path d="m3 16 9 5 9-5" />
//         </svg>
//       );
//     case "plus":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="9" />
//           <path d="M12 8v8M8 12h8" />
//         </svg>
//       );
//     case "settings":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="3" />
//           <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
//         </svg>
//       );
//     case "file":
//       return (
//         <svg {...common}>
//           <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
//           <path d="M14 2v6h6M8 13h8M8 17h8" />
//         </svg>
//       );
//     case "wallet":
//       return (
//         <svg {...common}>
//           <rect x="3" y="5" width="18" height="15" rx="2" />
//           <path d="M3 9h18M16 14h2" />
//         </svg>
//       );
//     case "receipt":
//       return (
//         <svg {...common}>
//           <path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z" />
//           <path d="M8 8h8M8 12h8M8 16h4" />
//         </svg>
//       );
//     case "chart":
//       return (
//         <svg {...common}>
//           <path d="M3 3v18h18" />
//           <path d="m7 14 4-4 3 3 6-7" />
//         </svg>
//       );
//     case "star":
//       return (
//         <svg {...common}>
//           <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
//         </svg>
//       );
//     case "menu":
//       return (
//         <svg {...common}>
//           <path d="M4 6h16M4 12h16M4 18h16" />
//         </svg>
//       );
//     case "close":
//       return (
//         <svg {...common}>
//           <path d="M6 6l12 12M18 6 6 18" />
//         </svg>
//       );
//     case "chevron-left":
//       return (
//         <svg {...common}>
//           <path d="m15 6-6 6 6 6" />
//         </svg>
//       );
//     case "chevron-right":
//       return (
//         <svg {...common}>
//           <path d="m9 6 6 6-6 6" />
//         </svg>
//       );
//     case "logout":
//       return (
//         <svg {...common}>
//           <path d="M10 17l5-5-5-5" />
//           <path d="M15 12H3" />
//           <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
//         </svg>
//       );
//     case "shield":
//       return (
//         <svg {...common}>
//           <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
//         </svg>
//       );
//     case "clock":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="9" />
//           <path d="M12 7v5l3 2" />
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

// function getStatusLabel(status?: string) {
//   switch ((status ?? "").toUpperCase()) {
//     case "ACTIVE":
//       return "Active";
//     case "SUBMITTED":
//       return "Submitted for review";
//     case "PENDING":
//       return "Under review";
//     case "REJECTED":
//       return "Changes required";
//     case "DRAFT":
//       return "Draft";
//     default:
//       return "Not submitted";
//   }
// }

// function getStatusClass(status?: string) {
//   switch ((status ?? "").toUpperCase()) {
//     case "ACTIVE":
//       return "status-active";
//     case "SUBMITTED":
//     case "PENDING":
//       return "status-pending";
//     case "REJECTED":
//       return "status-rejected";
//     default:
//       return "status-draft";
//   }
// }

// function DashboardLoading() {
//   return (
//     <main className="vd-loading-screen">
//       <div className="vd-loading-card">
//         <div className="vd-loading-logo">JU</div>
//         <div className="vd-spinner" />
//         <h2>Preparing your workspace</h2>
//         <p>Checking your account and vendor application...</p>
//       </div>
//       <style jsx>{`
//         .vd-loading-screen {
//           min-height: 100vh;
//           display: grid;
//           place-items: center;
//           background: #fff9f3;
//           padding: 24px;
//           font-family: Arial, sans-serif;
//         }
//         .vd-loading-card {
//           width: 100%;
//           max-width: 360px;
//           text-align: center;
//           padding: 36px 24px;
//           border: 1px solid #e8ecf2;
//           border-radius: 22px;
//           background: #ffffff;
//         }
//         .vd-loading-logo {
//           width: 54px;
//           height: 54px;
//           margin: 0 auto 22px;
//           display: grid;
//           place-items: center;
//           border-radius: 16px;
//           background: #f47719;
//           color: #ffffff;
//           font-weight: 800;
//         }
//         .vd-spinner {
//           width: 28px;
//           height: 28px;
//           margin: 0 auto 18px;
//           border: 3px solid #ffedd5;
//           border-top-color: #f47719;
//           border-radius: 50%;
//           animation: spin 0.8s linear infinite;
//         }
//         h2 {
//           margin: 0 0 8px;
//           color: #07152d;
//           font-size: 19px;
//         }
//         p {
//           margin: 0;
//           color: #64748b;
//           font-size: 13px;
//         }
//         @keyframes spin {
//           to {
//             transform: rotate(360deg);
//           }
//         }
//       `}</style>
//     </main>
//   );
// }

// export default function DashboardLayout({
//   children,
// }: {
//   children: ReactNode;
// }) {
//   return (
//     <AuthProvider>
//       <AudioProvider>
//         <FCMProvider>
//           <NativePush />
//           <DashboardShell>{children}</DashboardShell>
//         </FCMProvider>
//       </AudioProvider>
//     </AuthProvider>
//   );
// }

// function DashboardShell({
//   children,
// }: {
//   children: ReactNode;
// }) {
//   const router = useRouter();

//   const pathname = usePathname();
//   const [user, setUser] = useState<User | null>(null);
//   const [application, setApplication] = useState<VendorApplication | null>(
//     null
//   );
//   const [applicationId, setApplicationId] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [mobileOpen, setMobileOpen] = useState(false);
//   const [collapsed, setCollapsed] = useState(false);
//   const [signingOut, setSigningOut] = useState(false);

//   // Restore collapsed preference
//   useEffect(() => {
//     try {
//       const stored = window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
//       if (stored === "1") setCollapsed(true);
//     } catch {
//       // ignore storage errors
//     }
//   }, []);

//   // Close mobile drawer on route change
//   useEffect(() => {
//     setMobileOpen(false);
//   }, [pathname]);

//   // Lock body scroll when mobile drawer is open
//   useEffect(() => {
//     if (!mobileOpen) return;
//     const previous = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     return () => {
//       document.body.style.overflow = previous;
//     };
//   }, [mobileOpen]);

//   // Close mobile drawer on Escape
//   useEffect(() => {
//     function onKeyDown(event: KeyboardEvent) {
//       if (event.key === "Escape") setMobileOpen(false);
//     }
//     window.addEventListener("keydown", onKeyDown);
//     return () => window.removeEventListener("keydown", onKeyDown);
//   }, []);

//   const loadApplication = useCallback(
//     async (currentUser: User) => {
//       const storedApplicationId = window.sessionStorage.getItem(
//         "juvendor_application_id"
//       );
//       const storedModule = window.sessionStorage.getItem(
//         "juvendor_selected_module"
//       );

//       let foundApplicationId = storedApplicationId ?? "";
//       let foundApplication: VendorApplication | null = null;

//       if (foundApplicationId) {
//         const snapshot = await getDoc(doc(db, "vendors", foundApplicationId));
//         if (
//           snapshot.exists() &&
//           snapshot.data().ownerUid === currentUser.uid
//         ) {
//           foundApplication = snapshot.data() as VendorApplication;
//         } else {
//           foundApplicationId = "";
//         }
//       }

//       if (!foundApplication && storedModule) {
//         const fallbackId = `${currentUser.uid}_${storedModule}`;
//         const snapshot = await getDoc(doc(db, "vendors", fallbackId));
//         if (
//           snapshot.exists() &&
//           snapshot.data().ownerUid === currentUser.uid
//         ) {
//           foundApplication = snapshot.data() as VendorApplication;
//           foundApplicationId = fallbackId;
//         }
//       }

//       if (!foundApplication) {
//         router.replace("/onboarding/modules");
//         return;
//       }

//       if ((foundApplication.vendorStatus ?? "").toUpperCase() !== "ACTIVE") {
//         router.replace("/onboarding/application-status");
//         return;
//       }

//       setApplication(foundApplication);
//       setApplicationId(foundApplicationId);
//       window.sessionStorage.setItem(
//         "juvendor_application_id",
//         foundApplicationId
//       );
//     },
//     [router]
//   );

//   useEffect(() => {
//     const preview = readDeveloperPreview();

//     if (preview) {
//       setUser({
//         uid: preview.applicationId,
//         email: preview.phone,
//         displayName: preview.businessName,
//         phoneNumber: preview.phone,
//       } as User);

//       setApplication({
//         vendorId: preview.applicationId,
//         ownerUid: preview.applicationId,
//         selectedModule: preview.moduleId,
//         moduleId: preview.moduleId,
//         businessName: preview.businessName,
//         fullName: preview.businessName,
//         email: preview.phone,
//         phone: preview.phone,
//         vendorStatus: preview.vendorStatus ?? "ACTIVE",
//         accountStatus: preview.accountStatus ?? "ACTIVE",
//         onboardingStep: "COMPLETED",
//       });

//       setApplicationId(preview.applicationId);
//       setError("");
//       setLoading(false);
//       return;
//     }

//     const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
//       setLoading(true);
//       setError("");

//       if (!currentUser) {
//         setUser(null);
//         setApplication(null);
//         router.replace("/login");
//         setLoading(false);
//         return;
//       }

//       try {
//         setUser(currentUser);
//         await loadApplication(currentUser);
//       } catch (caughtError) {
//         console.error("Unable to load the vendor dashboard:", caughtError);
//         setError(
//           "We couldn't load your vendor account. Check your connection and try again."
//         );
//       } finally {
//         setLoading(false);
//       }
//     });

//     return () => unsubscribe();
//   }, [loadApplication, router]);

//   const refreshApplication = useCallback(async () => {
//     if (readDeveloperPreview() || !user) return;
//     setError("");
//     try {
//       await loadApplication(user);
//     } catch (caughtError) {
//       console.error(caughtError);
//       setError("Unable to refresh your vendor account.");
//     }
//   }, [loadApplication, user]);

//   function toggleCollapsed() {
//     setCollapsed((prev) => {
//       const next = !prev;
//       try {
//         window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
//       } catch {
//         // ignore
//       }
//       return next;
//     });
//   }

//   async function handleSignOut() {
//     if (signingOut) return;
//     setSigningOut(true);
//     try {
//       clearApplicationSession();
//       await signOut(auth);
//       router.replace("/login");
//     } catch (caughtError) {
//       console.error("Sign-out failed:", caughtError);
//       setError("Unable to sign out. Please try again.");
//       setSigningOut(false);
//     }
//   }

//   function isActiveRoute(href: string) {
//     return (
//       pathname === href ||
//       (href !== "/dashboard" && pathname.startsWith(`${href}/`))
//     );
//   }

//   if (loading) return <DashboardLoading />;

//   if (!user || !application) {
//     return (
//       <main className="vd-error-screen">
//         <div className="vd-error-card">
//           <h2>Unable to open your workspace</h2>
//           <p>{error || "Your vendor application could not be loaded."}</p>
//           <button
//             type="button"
//             className="vd-primary-button"
//             onClick={() => router.replace("/onboarding/application-status")}
//           >
//             View application status
//           </button>
//           <button
//             type="button"
//             className="vd-text-button"
//             onClick={() => router.replace("/login")}
//           >
//             Return to login
//           </button>
//         </div>
//         <style jsx>{`
//           .vd-error-screen {
//             min-height: 100vh;
//             display: grid;
//             place-items: center;
//             padding: 24px;
//             background: #fff9f3;
//             font-family: Arial, sans-serif;
//           }
//           .vd-error-card {
//             width: 100%;
//             max-width: 420px;
//             padding: 32px;
//             text-align: center;
//             border: 1px solid #e8ecf2;
//             border-radius: 20px;
//             background: #ffffff;
//           }
//           h2 {
//             margin: 0 0 10px;
//             color: #07152d;
//           }
//           p {
//             margin: 0 0 22px;
//             color: #64748b;
//             line-height: 1.6;
//           }
//           .vd-primary-button,
//           .vd-text-button {
//             width: 100%;
//             border: 0;
//             cursor: pointer;
//             font: inherit;
//           }
//           .vd-primary-button {
//             border-radius: 11px;
//             padding: 13px 16px;
//             color: white;
//             background: #f47719;
//             font-weight: 700;
//           }
//           .vd-text-button {
//             margin-top: 14px;
//             background: transparent;
//             color: #64748b;
//             padding: 8px;
//           }
//         `}</style>
//       </main>
//     );
//   }

//   const moduleId = application.selectedModule || application.moduleId || "";
//   const navigationItems = navigationFor(moduleId);
//   const status = application.vendorStatus;
//   const displayName =
//     application.businessName ||
//     application.fullName ||
//     user.displayName ||
//     "Vendor";

//   const pageName =
//     pathname === "/dashboard"
//       ? "Overview"
//       : pathname
//           .split("/")
//           .filter(Boolean)
//           .slice(-1)[0]
//           ?.replaceAll("-", " ")
//           .replace(/\b\w/g, (c) => c.toUpperCase());

//   return (
//     <DashboardContext.Provider
//       value={{
//         user,
//         application,
//         applicationId,
//         moduleId,
//         refreshApplication,
//       }}
//     >
//       <div
//         className={`vd-shell ${collapsed ? "vd-shell-collapsed" : ""} ${
//           mobileOpen ? "vd-shell-mobile-open" : ""
//         }`}
//       >
//         {/* Mobile overlay */}
//         <button
//           type="button"
//           aria-label="Close navigation"
//           className="vd-sidebar-overlay"
//           onClick={() => setMobileOpen(false)}
//           tabIndex={mobileOpen ? 0 : -1}
//         />

//         <aside className="vd-sidebar" aria-label="Vendor navigation">
//           <div className="vd-sidebar-top">
//             <Link
//               href="/dashboard"
//               className="vd-brand"
//               onClick={() => setMobileOpen(false)}
//               title="JUONE Vendor Portal"
//             >
//               <span className="vd-brand-mark">
//                 <Image
//                   src="/logo.png"
//                   alt="JUONE Logo"
//                   width={40}
//                   height={40}
//                   style={{ objectFit: "contain" }}
//                 />
//               </span>
//               <span className="vd-brand-copy">
//                 <strong>JUOne</strong>
//                 <small>Vendor Portal</small>
//               </span>
//             </Link>

//             {/* Desktop collapse toggle */}
//             <button
//               type="button"
//               className="vd-collapse-button"
//               onClick={toggleCollapsed}
//               aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
//               title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
//             >
//               <Icon
//                 name={collapsed ? "chevron-right" : "chevron-left"}
//                 size={18}
//               />
//             </button>

//             {/* Mobile close */}
//             <button
//               type="button"
//               className="vd-mobile-close"
//               onClick={() => setMobileOpen(false)}
//               aria-label="Close navigation"
//             >
//               <Icon name="close" size={18} />
//             </button>
//           </div>

//           <div className="vd-sidebar-section-label">Workspace</div>

//           <nav className="vd-navigation">
//             {navigationItems.map((item) => {
//               const active = isActiveRoute(item.href);
//               return (
//                 <Link
//                   key={item.href}
//                   href={item.href}
//                   className={`vd-nav-link ${
//                     active ? "vd-nav-link-active" : ""
//                   }`}
//                   onClick={() => setMobileOpen(false)}
//                   title={item.label}
//                   aria-current={active ? "page" : undefined}
//                 >
//                   <span className="vd-nav-icon">
//                     <Icon name={item.icon} size={19} />
//                   </span>
//                   <span className="vd-nav-label">{item.label}</span>
//                 </Link>
//               );
//             })}
//           </nav>

//           <div className="vd-sidebar-bottom">
//             <button
//               type="button"
//               className="vd-signout-button"
//               onClick={handleSignOut}
//               disabled={signingOut}
//               title="Sign out"
//             >
//               <span className="vd-nav-icon">
//                 <Icon name="logout" size={19} />
//               </span>
//               <span className="vd-nav-label">
//                 {signingOut ? "Signing out..." : "Sign out"}
//               </span>
//             </button>
//           </div>
//         </aside>

//         <div className="vd-main">
//           <header className="vd-topbar">
//             <div className="vd-topbar-left">
//               <button
//                 type="button"
//                 className="vd-menu-button"
//                 aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
//                 aria-expanded={mobileOpen}
//                 onClick={() => setMobileOpen((prev) => !prev)}
//               >
//                 <Icon name={mobileOpen ? "close" : "menu"} size={22} />
//               </button>

//               {/* Desktop expand when collapsed */}
//               {collapsed ? (
//                 <button
//                   type="button"
//                   className="vd-expand-button"
//                   aria-label="Expand sidebar"
//                   onClick={toggleCollapsed}
//                   title="Expand sidebar"
//                 >
//                   <Icon name="menu" size={20} />
//                 </button>
//               ) : null}

//               <div className="vd-breadcrumb">
//                 <span>Workspace</span>
//                 <span className="vd-breadcrumb-separator">/</span>
//                 <strong>{pageName}</strong>
//               </div>
//             </div>

//             <div className="vd-topbar-right">
//               {readDeveloperPreview() ? null : (
//                 <>
//                   <AudioStatusWidget compact />
//                   <StoreStatusToggle compact applicationId={applicationId} />
//                 </>
//               )}
//               <div className="vd-module-pill">
//                 <span className="vd-module-dot" />
//                 {getModuleLabel(moduleId)}
//               </div>
//               <div className="vd-user-menu">
//                 <div className="vd-avatar">
//                   {displayName.charAt(0).toUpperCase()}
//                 </div>
//                 <div className="vd-user-copy">
//                   <strong>{displayName}</strong>
//                   <span>
//                     {application.phone || user.email || "Vendor account"}
//                   </span>
//                 </div>
//               </div>
//             </div>
//           </header>

//           <div className="vd-status-strip">
//             <span className="vd-status-strip-label">Account status</span>
//             <span className={`vd-status-badge ${getStatusClass(status)}`}>
//               <span className="vd-status-dot" />
//               {getStatusLabel(status)}
//             </span>
//           </div>

//           {error ? (
//             <div className="vd-global-error" role="alert">
//               {error}
//               <button
//                 type="button"
//                 onClick={() => setError("")}
//                 aria-label="Dismiss error"
//               >
//                 ×
//               </button>
//             </div>
//           ) : null}

//           <ConnectionBanner />
//           <FoodStockSync
//             applicationId={applicationId}
//             ownerUid={user.uid}
//             moduleId={moduleId}
//             enabled={!readDeveloperPreview()}
//           />
//           <DashboardRealtime
//             applicationId={applicationId}
//             ownerUid={user.uid}
//             moduleId={moduleId}
//             enabled={!readDeveloperPreview()}
//           />
//           <main className="vd-page-content">{children}</main>
//         </div>
//       </div>

//       <style jsx global>{`
//         :root {
//           --vd-orange: #f47719;
//           --vd-orange-dark: #e9680b;
//           --vd-orange-light: #fff0e5;
//           --vd-navy: #07152d;
//           --vd-navy-soft: #172b48;
//           --vd-text: #172033;
//           --vd-muted: #64748b;
//           --vd-border: #e8ecf2;
//           --vd-background: #fff9f3;
//           --vd-white: #ffffff;
//           --vd-sidebar-width: 260px;
//           --vd-sidebar-collapsed: 76px;
//         }

//         * {
//           box-sizing: border-box;
//         }

//         .vd-shell {
//           display: flex;
//           min-height: 100vh;
//           background: var(--vd-background);
//           color: var(--vd-text);
//           font-family: Arial, Helvetica, sans-serif;
//         }

//         /* ── Sidebar ──
//            The sidebar itself no longer scrolls. Only the link list does,
//            so "Workspace" can't be squashed and Sign out is always visible. */
//         .vd-sidebar {
//           position: fixed;
//           inset: 0 auto 0 0;
//           z-index: 50;
//           display: flex;
//           flex-direction: column;
//           width: var(--vd-sidebar-width);
//           height: 100vh;
//           padding: 14px 12px;
//           overflow: hidden;
//           background: var(--vd-navy);
//           border-right: 1px solid #182944;
//           color: #ffffff;
//           transition:
//             width 0.22s ease,
//             transform 0.22s ease;
//         }

//         .vd-shell-collapsed .vd-sidebar {
//           width: var(--vd-sidebar-collapsed);
//         }

//         .vd-sidebar-top {
//           display: flex;
//           flex-shrink: 0;
//           align-items: center;
//           gap: 8px;
//           margin-bottom: 8px;
//         }

//         .vd-brand {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           min-width: 0;
//           flex: 1;
//           padding: 6px 6px 10px;
//           color: #ffffff;
//           text-decoration: none;
//         }

//         .vd-brand-mark {
//           display: grid;
//           width: 40px;
//           height: 40px;
//           flex-shrink: 0;
//           place-items: center;
//           overflow: hidden;
//           border-radius: 10px;
//           background: transparent;
//           font-weight: 800;
//         }

//         .vd-brand-copy {
//           display: flex;
//           flex-direction: column;
//           min-width: 0;
//           overflow: hidden;
//           white-space: nowrap;
//           opacity: 1;
//           transition: opacity 0.15s ease;
//         }

//         .vd-brand-copy small {
//           color: #b8c3d4;
//           font-size: 12px;
//         }

//         .vd-shell-collapsed .vd-brand-copy {
//           opacity: 0;
//           width: 0;
//           pointer-events: none;
//         }

//         .vd-collapse-button,
//         .vd-mobile-close {
//           display: grid;
//           width: 34px;
//           height: 34px;
//           flex-shrink: 0;
//           place-items: center;
//           border: 1px solid #30415a;
//           border-radius: 9px;
//           background: var(--vd-navy-soft);
//           color: #ffffff;
//           cursor: pointer;
//           transition: background 0.15s ease;
//         }

//         .vd-collapse-button:hover,
//         .vd-mobile-close:hover {
//           background: #263d5d;
//         }

//         .vd-mobile-close {
//           display: none;
//         }

//         .vd-sidebar-section-label {
//           flex-shrink: 0;
//           padding: 10px 12px 6px;
//           overflow: hidden;
//           color: #91a0b7;
//           font-size: 10px;
//           font-weight: 800;
//           letter-spacing: 1.2px;
//           line-height: 1.4;
//           text-transform: uppercase;
//           white-space: nowrap;
//           opacity: 1;
//           transition: opacity 0.15s ease;
//         }

//         .vd-shell-collapsed .vd-sidebar-section-label {
//           opacity: 0;
//           height: 0;
//           padding: 0;
//         }

//         .vd-navigation {
//           display: flex;
//           flex: 1 1 auto;
//           flex-direction: column;
//           gap: 2px;
//           min-height: 0;
//           overflow-x: hidden;
//           overflow-y: auto;
//           /* Scrolling still works, but the bar stays invisible until the
//              pointer is over the menu, so it never looks heavy. */
//           scrollbar-width: thin;
//           scrollbar-color: transparent transparent;
//         }

//         .vd-navigation:hover {
//           scrollbar-color: #3a4d6b transparent;
//         }

//         .vd-navigation::-webkit-scrollbar {
//           width: 6px;
//         }

//         .vd-navigation::-webkit-scrollbar-thumb {
//           border-radius: 999px;
//           background: transparent;
//         }

//         .vd-navigation:hover::-webkit-scrollbar-thumb {
//           background: #3a4d6b;
//         }

//         .vd-nav-link {
//           display: flex;
//           flex-shrink: 0;
//           align-items: center;
//           gap: 11px;
//           min-height: 42px;
//           padding: 9px 12px;
//           border-radius: 11px;
//           color: #d5dce8;
//           text-decoration: none;
//           font-size: 13.5px;
//           transition:
//             background 0.15s ease,
//             color 0.15s ease;
//         }

//         .vd-nav-icon {
//           display: grid;
//           place-items: center;
//           width: 22px;
//           flex-shrink: 0;
//         }

//         .vd-nav-label {
//           overflow: hidden;
//           white-space: nowrap;
//           opacity: 1;
//           transition: opacity 0.12s ease;
//         }

//         .vd-shell-collapsed .vd-nav-label {
//           opacity: 0;
//           width: 0;
//         }

//         .vd-shell-collapsed .vd-nav-link {
//           justify-content: center;
//           padding-left: 0;
//           padding-right: 0;
//         }

//         .vd-nav-link:hover {
//           color: #ffffff;
//           background: var(--vd-navy-soft);
//         }

//         .vd-nav-link-active {
//           color: #ffffff;
//           background: var(--vd-orange);
//           font-weight: 700;
//         }

//         .vd-nav-link-active:hover {
//           color: #ffffff;
//           background: var(--vd-orange-dark);
//         }

//         .vd-sidebar-bottom {
//           flex-shrink: 0;
//           margin-top: 8px;
//           padding-top: 12px;
//           border-top: 1px solid #182944;
//         }

//         .vd-signout-button {
//           display: flex;
//           align-items: center;
//           gap: 11px;
//           width: 100%;
//           min-height: 42px;
//           padding: 9px 12px;
//           border: 0;
//           border-radius: 11px;
//           background: transparent;
//           color: #d5dce8;
//           cursor: pointer;
//           font-size: 13.5px;
//           transition:
//             background 0.15s ease,
//             color 0.15s ease;
//         }

//         .vd-shell-collapsed .vd-signout-button {
//           justify-content: center;
//           padding-left: 0;
//           padding-right: 0;
//         }

//         .vd-signout-button:hover {
//           color: #ffffff;
//           background: var(--vd-navy-soft);
//         }

//         .vd-signout-button:disabled {
//           opacity: 0.6;
//           cursor: not-allowed;
//         }

//         /* ── Main ── */
//         .vd-main {
//           display: flex;
//           flex: 1;
//           flex-direction: column;
//           min-width: 0;
//           min-height: 100vh;
//           margin-left: var(--vd-sidebar-width);
//           transition: margin-left 0.22s ease;
//         }

//         .vd-shell-collapsed .vd-main {
//           margin-left: var(--vd-sidebar-collapsed);
//         }

//         .vd-topbar {
//           position: sticky;
//           top: 0;
//           z-index: 30;
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 16px;
//           min-height: 68px;
//           padding: 12px 24px;
//           border-bottom: 1px solid var(--vd-border);
//           background: #ffffff;
//         }

//         .vd-topbar-left,
//         .vd-topbar-right {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           min-width: 0;
//         }

//         .vd-breadcrumb {
//           display: flex;
//           align-items: center;
//           gap: 8px;
//           color: #8491a3;
//           font-size: 12px;
//         }

//         .vd-breadcrumb strong {
//           color: var(--vd-text);
//           font-size: 13px;
//         }

//         .vd-module-pill {
//           display: inline-flex;
//           align-items: center;
//           gap: 8px;
//           padding: 8px 12px;
//           border: 1px solid #fed7aa;
//           border-radius: 999px;
//           background: #fff9f3;
//           color: #9a3412;
//           font-size: 12px;
//           font-weight: 700;
//           white-space: nowrap;
//         }

//         .vd-module-dot {
//           width: 7px;
//           height: 7px;
//           border-radius: 50%;
//           background: var(--vd-orange);
//         }

//         .vd-user-menu {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//         }

//         .vd-avatar {
//           display: grid;
//           width: 36px;
//           height: 36px;
//           place-items: center;
//           border-radius: 10px;
//           background: #ffedd5;
//           color: #9a3412;
//           font-weight: 800;
//         }

//         .vd-user-copy {
//           display: flex;
//           flex-direction: column;
//         }

//         .vd-user-copy strong,
//         .vd-user-copy span {
//           max-width: 160px;
//           overflow: hidden;
//           text-overflow: ellipsis;
//           white-space: nowrap;
//         }

//         .vd-user-copy strong {
//           font-size: 12px;
//         }

//         .vd-user-copy span {
//           color: #8491a3;
//           font-size: 11px;
//         }

//         .vd-menu-button,
//         .vd-expand-button {
//           display: none;
//           width: 38px;
//           height: 38px;
//           place-items: center;
//           border: 1px solid var(--vd-border);
//           border-radius: 10px;
//           background: #ffffff;
//           color: var(--vd-navy);
//           cursor: pointer;
//         }

//         .vd-expand-button {
//           display: grid;
//         }

//         .vd-shell:not(.vd-shell-collapsed) .vd-expand-button {
//           display: none;
//         }

//         .vd-status-strip {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           min-height: 46px;
//           padding: 8px 24px;
//           border-bottom: 1px solid var(--vd-border);
//           background: #ffffff;
//         }

//         .vd-status-strip-label {
//           color: #8491a3;
//           font-size: 12px;
//         }

//         .vd-status-badge {
//           display: inline-flex;
//           align-items: center;
//           gap: 6px;
//           padding: 5px 10px;
//           border-radius: 999px;
//           font-size: 11px;
//           font-weight: 700;
//         }

//         .vd-status-dot {
//           width: 6px;
//           height: 6px;
//           border-radius: 50%;
//           background: currentColor;
//         }

//         .status-active {
//           color: #166534;
//           background: #dcfce7;
//         }

//         .status-pending {
//           color: #92400e;
//           background: #fef3c7;
//         }

//         .status-rejected {
//           color: #991b1b;
//           background: #fee2e2;
//         }

//         .status-draft {
//           color: #475569;
//           background: #f1f5f9;
//         }

//         .vd-global-error {
//           display: flex;
//           justify-content: space-between;
//           margin: 16px 24px 0;
//           padding: 12px;
//           border-radius: 10px;
//           background: #fef2f2;
//           color: #991b1b;
//           font-size: 13px;
//         }

//         .vd-global-error button {
//           border: 0;
//           background: transparent;
//           color: inherit;
//           cursor: pointer;
//           font-size: 18px;
//         }

//         .vd-page-content {
//           flex: 1;
//           padding: 24px;
//         }

//         .vd-sidebar-overlay {
//           position: fixed;
//           inset: 0;
//           z-index: 40;
//           display: none;
//           border: 0;
//           background: rgba(7, 21, 45, 0.5);
//           opacity: 0;
//           pointer-events: none;
//           transition: opacity 0.2s ease;
//         }

//         /* ── Mobile ── */
//         @media (max-width: 900px) {
//           .vd-sidebar {
//             width: min(288px, 86vw);
//             transform: translateX(-105%);
//             box-shadow: 8px 0 30px rgba(0, 0, 0, 0.2);
//           }

//           .vd-shell-mobile-open .vd-sidebar {
//             transform: translateX(0);
//           }

//           .vd-shell-collapsed .vd-sidebar {
//             width: min(288px, 86vw);
//           }

//           .vd-shell-collapsed .vd-brand-copy,
//           .vd-shell-collapsed .vd-nav-label,
//           .vd-shell-collapsed .vd-sidebar-section-label {
//             opacity: 1;
//             width: auto;
//             height: auto;
//             pointer-events: auto;
//           }

//           .vd-shell-collapsed .vd-sidebar-section-label {
//             padding: 10px 12px 6px;
//           }

//           .vd-shell-collapsed .vd-nav-link,
//           .vd-shell-collapsed .vd-signout-button {
//             justify-content: flex-start;
//             padding-left: 12px;
//             padding-right: 12px;
//           }

//           .vd-collapse-button {
//             display: none;
//           }

//           .vd-mobile-close {
//             display: grid;
//           }

//           .vd-sidebar-overlay {
//             display: block;
//           }

//           .vd-shell-mobile-open .vd-sidebar-overlay {
//             opacity: 1;
//             pointer-events: auto;
//           }

//           .vd-main {
//             margin-left: 0 !important;
//           }

//           .vd-menu-button {
//             display: grid;
//           }

//           .vd-expand-button {
//             display: none !important;
//           }

//           .vd-user-copy {
//             display: none;
//           }

//           .vd-page-content {
//             padding: 18px;
//           }

//           .vd-topbar,
//           .vd-status-strip {
//             padding-left: 16px;
//             padding-right: 16px;
//           }
//             @media (max-width: 600px) {
//   .vd-page-content {
//     padding: 12px;
//     min-width: 0;
//   }

//   .vd-topbar {
//     min-height: 58px;
//     gap: 8px;
//     padding: 9px 12px;
//   }

//   .vd-status-strip {
//     flex-wrap: wrap;
//     padding: 8px 12px;
//   }

//   .vd-breadcrumb {
//     gap: 6px;
//     font-size: 11px;
//   }
// }
//         }
//       `}</style>
//     </DashboardContext.Provider>
//   );
// }





























"use client";

import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import Image from "next/image";
import { auth, db } from "@/lib/firebase/config";
import { readDeveloperPreview } from "@/lib/developer-mode";
import {
  clearApplicationSession,
  findOwnedApplications,
  getRouteForApplication,
  pickPrimaryApplication,
} from "@/lib/onboarding/flow";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { AudioProvider } from "@/components/providers/AudioProvider";
import { FCMProvider } from "@/components/providers/FCMProvider";
import AudioStatusWidget from "@/components/layout/AudioStatusWidget";
import StoreStatusToggle from "@/components/layout/StoreStatusToggle";
import DashboardRealtime from "@/components/layout/DashboardRealtime";
import {
  DashboardContext,
  type VendorApplication,
} from "@/components/dashboard/VendorDashboardContext";
import ConnectionBanner from "@/components/layout/ConnectionBanner";
import FoodStockSync from "@/components/layout/FoodStockSync";
import NativePush from "@/components/providers/NativePush";

type NavItem = {
  label: string;
  href: string;
  icon: string;
};

const SIDEBAR_COLLAPSED_KEY = "juvendor_sidebar_collapsed";

const moduleLabels: Record<string, string> = {
  FOOD: "Food",
  MART: "Mart",
  PHARMACY: "Pharmacy",
  SHOPPING: "Shopping",
  STAY: "Stay",
  HOME_SERVICES: "Home Services",
};

function getModuleLabel(moduleId?: string) {
  if (!moduleId) return "Vendor";
  return moduleLabels[moduleId] ?? moduleId.replaceAll("_", " ");
}

function moduleHomePath(moduleId?: string): string {
  if (!moduleId) return "/dashboard";
  if (moduleId === "HOME_SERVICES") return "/home-services";
  return `/${moduleId.toLowerCase()}`;
}

function navigationFor(moduleId?: string): NavItem[] {
  const catalog: Record<string, NavItem[]> = {
    FOOD: [
      { label: "Menu", href: "/food/menu", icon: "store" },
      { label: "Categories", href: "/food/categories", icon: "layers" },
      { label: "Add-ons", href: "/food/add-ons", icon: "plus" },
      { label: "Stock", href: "/food/stock", icon: "boxes" },
    ],
    MART: [
      { label: "Products", href: "/mart/products", icon: "store" },
      { label: "Categories", href: "/mart/categories", icon: "layers" },
      { label: "Inventory", href: "/mart/inventory", icon: "boxes" },
    ],
    PHARMACY: [
      { label: "Medicines", href: "/pharmacy/medicines", icon: "store" },
      { label: "Categories", href: "/pharmacy/categories", icon: "layers" },
      { label: "Inventory", href: "/pharmacy/inventory", icon: "boxes" },
      { label: "Prescriptions", href: "/pharmacy/prescriptions", icon: "package" },
    ],
    SHOPPING: [
      { label: "Products", href: "/shopping/products", icon: "store" },
      { label: "Categories", href: "/shopping/categories", icon: "layers" },
      { label: "Inventory", href: "/shopping/inventory", icon: "boxes" },
      { label: "Returns", href: "/shopping/returns", icon: "package" },
    ],
    STAY: [
      { label: "Properties", href: "/stay/properties", icon: "store" },
      { label: "Packages", href: "/stay/packages", icon: "layers" },
      { label: "Calendar", href: "/stay/availability", icon: "clock" },
      { label: "Bookings", href: "/stay/bookings", icon: "package" },
      { label: "Rooms", href: "/stay/rooms", icon: "store" },
      { label: "Rates & policy", href: "/stay/pricing", icon: "layers" },
    ],
    HOME_SERVICES: [
      { label: "Services", href: "/home-services/services", icon: "store" },
      {
        label: "Availability",
        href: "/home-services/availability",
        icon: "clock",
      },
      {
        label: "Appointments",
        href: "/home-services/appointments",
        icon: "package",
      },
      { label: "Jobs", href: "/home-services/jobs", icon: "clock" },
      { label: "Staff", href: "/home-services/staff", icon: "plus" },
    ],
  };

  const module = moduleId ?? "";
  const isBookingModule = module === "STAY" || module === "HOME_SERVICES";

  const ordersOrBookings: NavItem[] = isBookingModule
    ? []
    : [
        { label: "Live orders", href: "/orders/live", icon: "package" },
        { label: "Order history", href: "/orders/history", icon: "history" },
      ];

  return [
    { label: "Overview", href: "/dashboard", icon: "grid" },
    { label: "Offers", href: "/offers", icon: "layers" },
    { label: "Referrals", href: "/referrals", icon: "plus" },
    ...(module
      ? [
          {
            label: getModuleLabel(module),
            href: moduleHomePath(module),
            // Its own icon, so it no longer looks identical to "Overview".
            icon: "home",
          },
        ]
      : []),
    ...ordersOrBookings,
    ...(catalog[module] ?? []),
    { label: "Reviews", href: "/reviews", icon: "star" },
    { label: "Settlements", href: "/settlements", icon: "wallet" },
    { label: "Ledger", href: "/settlements/ledger", icon: "receipt" },
    { label: "Earnings", href: "/earnings", icon: "chart" },
    { label: "Documents", href: "/settings/documents", icon: "file" },
    { label: "Settings", href: "/settings", icon: "settings" },
    { label: "Support", href: "/support", icon: "shield" },
  ];
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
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
    case "grid":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "home":
      return (
        <svg {...common}>
          <path d="m3 11 9-8 9 8" />
          <path d="M5 10v10h14V10" />
          <path d="M10 20v-6h4v6" />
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
    case "history":
      return (
        <svg {...common}>
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case "store":
      return (
        <svg {...common}>
          <path d="M3 10v10h18V10" />
          <path d="m3 10 2-7h14l2 7" />
          <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
          <path d="M9 20v-6h6v6" />
        </svg>
      );
    case "boxes":
      return (
        <svg {...common}>
          <path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z" />
          <path d="M4 7.5V16l8 5 8-5V7.5" />
          <path d="M12 12v9" />
        </svg>
      );
    case "layers":
      return (
        <svg {...common}>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="m3 12 9 5 9-5" />
          <path d="m3 16 9 5 9-5" />
        </svg>
      );
    case "plus":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      );
    case "settings":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      );
    case "file":
      return (
        <svg {...common}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6M8 13h8M8 17h8" />
        </svg>
      );
    case "wallet":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="15" rx="2" />
          <path d="M3 9h18M16 14h2" />
        </svg>
      );
    case "receipt":
      return (
        <svg {...common}>
          <path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z" />
          <path d="M8 8h8M8 12h8M8 16h4" />
        </svg>
      );
    case "chart":
      return (
        <svg {...common}>
          <path d="M3 3v18h18" />
          <path d="m7 14 4-4 3 3 6-7" />
        </svg>
      );
    case "star":
      return (
        <svg {...common}>
          <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
        </svg>
      );
    case "menu":
      return (
        <svg {...common}>
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      );
    case "close":
      return (
        <svg {...common}>
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      );
    case "chevron-left":
      return (
        <svg {...common}>
          <path d="m15 6-6 6 6 6" />
        </svg>
      );
    case "chevron-right":
      return (
        <svg {...common}>
          <path d="m9 6 6 6-6 6" />
        </svg>
      );
    case "logout":
      return (
        <svg {...common}>
          <path d="M10 17l5-5-5-5" />
          <path d="M15 12H3" />
          <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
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

function getStatusLabel(status?: string) {
  switch ((status ?? "").toUpperCase()) {
    case "ACTIVE":
      return "Active";
    case "SUBMITTED":
      return "Submitted for review";
    case "PENDING":
      return "Under review";
    case "REJECTED":
      return "Changes required";
    case "DRAFT":
      return "Draft";
    default:
      return "Not submitted";
  }
}

function getStatusClass(status?: string) {
  switch ((status ?? "").toUpperCase()) {
    case "ACTIVE":
      return "status-active";
    case "SUBMITTED":
    case "PENDING":
      return "status-pending";
    case "REJECTED":
      return "status-rejected";
    default:
      return "status-draft";
  }
}

function DashboardLoading() {
  return (
    <main className="vd-loading-screen">
      <div className="vd-loading-card">
        <div className="vd-loading-logo">JU</div>
        <div className="vd-spinner" />
        <h2>Preparing your workspace</h2>
        <p>Checking your account and vendor application...</p>
      </div>
      <style jsx>{`
        .vd-loading-screen {
          min-height: 100vh;
          display: grid;
          place-items: center;
          background: #fff9f3;
          padding: 24px;
          font-family: Arial, sans-serif;
        }
        .vd-loading-card {
          width: 100%;
          max-width: 360px;
          text-align: center;
          padding: 36px 24px;
          border: 1px solid #e8ecf2;
          border-radius: 22px;
          background: #ffffff;
        }
        .vd-loading-logo {
          width: 54px;
          height: 54px;
          margin: 0 auto 22px;
          display: grid;
          place-items: center;
          border-radius: 16px;
          background: #f47719;
          color: #ffffff;
          font-weight: 800;
        }
        .vd-spinner {
          width: 28px;
          height: 28px;
          margin: 0 auto 18px;
          border: 3px solid #ffedd5;
          border-top-color: #f47719;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        h2 {
          margin: 0 0 8px;
          color: #07152d;
          font-size: 19px;
        }
        p {
          margin: 0;
          color: #64748b;
          font-size: 13px;
        }
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </main>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthProvider>
      <AudioProvider>
        <FCMProvider>
          <NativePush />
          <DashboardShell>{children}</DashboardShell>
        </FCMProvider>
      </AudioProvider>
    </AuthProvider>
  );
}

function DashboardShell({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();

  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [application, setApplication] = useState<VendorApplication | null>(
    null
  );
  const [applicationId, setApplicationId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // Restore collapsed preference
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
      if (stored === "1") setCollapsed(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  // Close mobile drawer on Escape
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const loadApplication = useCallback(
    async (currentUser: User) => {
      const storedApplicationId = window.sessionStorage.getItem(
        "juvendor_application_id"
      );
      const storedModule = window.sessionStorage.getItem(
        "juvendor_selected_module"
      );

      let foundApplicationId = storedApplicationId ?? "";
      let foundApplication: VendorApplication | null = null;

      if (foundApplicationId) {
        const snapshot = await getDoc(doc(db, "vendors", foundApplicationId));
        if (
          snapshot.exists() &&
          snapshot.data().ownerUid === currentUser.uid
        ) {
          foundApplication = snapshot.data() as VendorApplication;
        } else {
          foundApplicationId = "";
        }
      }

      if (!foundApplication && storedModule) {
        const fallbackId = `${currentUser.uid}_${storedModule}`;
        const snapshot = await getDoc(doc(db, "vendors", fallbackId));
        if (
          snapshot.exists() &&
          snapshot.data().ownerUid === currentUser.uid
        ) {
          foundApplication = snapshot.data() as VendorApplication;
          foundApplicationId = fallbackId;
        }
      }

      if (!foundApplication) {
        const primary = pickPrimaryApplication(
          await findOwnedApplications(currentUser.uid)
        );
        if (!primary) {
          router.replace("/login");
          return;
        }
        foundApplication = primary.data as VendorApplication;
        foundApplicationId = primary.id;
      }

      const status = (foundApplication.vendorStatus ?? "").toUpperCase();
      if (status !== "ACTIVE") {
        router.replace(
          status === "DRAFT" || status === "REJECTED"
            ? getRouteForApplication(foundApplication)
            : "/onboarding/application-status"
        );
        return;
      }

      setApplication(foundApplication);
      setApplicationId(foundApplicationId);
      window.sessionStorage.setItem(
        "juvendor_application_id",
        foundApplicationId
      );
    },
    [router]
  );

  useEffect(() => {
    const preview = readDeveloperPreview();

    if (preview) {
      setUser({
        uid: preview.applicationId,
        email: preview.phone,
        displayName: preview.businessName,
        phoneNumber: preview.phone,
      } as User);

      setApplication({
        vendorId: preview.applicationId,
        ownerUid: preview.applicationId,
        selectedModule: preview.moduleId,
        moduleId: preview.moduleId,
        businessName: preview.businessName,
        fullName: preview.businessName,
        email: preview.phone,
        phone: preview.phone,
        vendorStatus: preview.vendorStatus ?? "ACTIVE",
        accountStatus: preview.accountStatus ?? "ACTIVE",
        onboardingStep: "COMPLETED",
      });

      setApplicationId(preview.applicationId);
      setError("");
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);
      setError("");

      if (!currentUser) {
        setUser(null);
        setApplication(null);
        router.replace("/login");
        setLoading(false);
        return;
      }

      try {
        setUser(currentUser);
        await loadApplication(currentUser);
      } catch (caughtError) {
        console.error("Unable to load the vendor dashboard:", caughtError);
        setError(
          "We couldn't load your vendor account. Check your connection and try again."
        );
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [loadApplication, router]);

  const refreshApplication = useCallback(async () => {
    if (readDeveloperPreview() || !user) return;
    setError("");
    try {
      await loadApplication(user);
    } catch (caughtError) {
      console.error(caughtError);
      setError("Unable to refresh your vendor account.");
    }
  }, [loadApplication, user]);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  }

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      clearApplicationSession();
      await signOut(auth);
      router.replace("/login");
    } catch (caughtError) {
      console.error("Sign-out failed:", caughtError);
      setError("Unable to sign out. Please try again.");
      setSigningOut(false);
    }
  }

  function isActiveRoute(href: string) {
    return (
      pathname === href ||
      (href !== "/dashboard" && pathname.startsWith(`${href}/`))
    );
  }

  if (loading) return <DashboardLoading />;

  if (!user || !application) {
    return (
      <main className="vd-error-screen">
        <div className="vd-error-card">
          <h2>Unable to open your workspace</h2>
          <p>{error || "Your vendor application could not be loaded."}</p>
          <button
            type="button"
            className="vd-primary-button"
            onClick={() => router.replace("/onboarding/application-status")}
          >
            View application status
          </button>
          <button
            type="button"
            className="vd-text-button"
            onClick={() => router.replace("/login")}
          >
            Return to login
          </button>
        </div>
        <style jsx>{`
          .vd-error-screen {
            min-height: 100vh;
            display: grid;
            place-items: center;
            padding: 24px;
            background: #fff9f3;
            font-family: Arial, sans-serif;
          }
          .vd-error-card {
            width: 100%;
            max-width: 420px;
            padding: 32px;
            text-align: center;
            border: 1px solid #e8ecf2;
            border-radius: 20px;
            background: #ffffff;
          }
          h2 {
            margin: 0 0 10px;
            color: #07152d;
          }
          p {
            margin: 0 0 22px;
            color: #64748b;
            line-height: 1.6;
          }
          .vd-primary-button,
          .vd-text-button {
            width: 100%;
            border: 0;
            cursor: pointer;
            font: inherit;
          }
          .vd-primary-button {
            border-radius: 11px;
            padding: 13px 16px;
            color: white;
            background: #f47719;
            font-weight: 700;
          }
          .vd-text-button {
            margin-top: 14px;
            background: transparent;
            color: #64748b;
            padding: 8px;
          }
        `}</style>
      </main>
    );
  }

  const moduleId = application.selectedModule || application.moduleId || "";
  const navigationItems = navigationFor(moduleId);
  const status = application.vendorStatus;
  const displayName =
    application.businessName ||
    application.fullName ||
    user.displayName ||
    "Vendor";

  const pageName =
    pathname === "/dashboard"
      ? "Overview"
      : pathname
          .split("/")
          .filter(Boolean)
          .slice(-1)[0]
          ?.replaceAll("-", " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <DashboardContext.Provider
      value={{
        user,
        application,
        applicationId,
        moduleId,
        refreshApplication,
      }}
    >
      <div
        className={`vd-shell ${collapsed ? "vd-shell-collapsed" : ""} ${
          mobileOpen ? "vd-shell-mobile-open" : ""
        }`}
      >
        {/* Mobile overlay */}
        <button
          type="button"
          aria-label="Close navigation"
          className="vd-sidebar-overlay"
          onClick={() => setMobileOpen(false)}
          tabIndex={mobileOpen ? 0 : -1}
        />

        <aside className="vd-sidebar" aria-label="Vendor navigation">
          <div className="vd-sidebar-top">
            <Link
              href="/dashboard"
              className="vd-brand"
              onClick={() => setMobileOpen(false)}
              title="JUONE Vendor Portal"
            >
              <span className="vd-brand-mark">
                <Image
                  src="/logo.png"
                  alt="JUONE Logo"
                  width={40}
                  height={40}
                  style={{ objectFit: "contain" }}
                />
              </span>
              <span className="vd-brand-copy">
                <strong>JUOne</strong>
                <small>Vendor Portal</small>
              </span>
            </Link>

            {/* Desktop collapse toggle */}
            <button
              type="button"
              className="vd-collapse-button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <Icon
                name={collapsed ? "chevron-right" : "chevron-left"}
                size={18}
              />
            </button>

            {/* Mobile close */}
            <button
              type="button"
              className="vd-mobile-close"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
            >
              <Icon name="close" size={18} />
            </button>
          </div>

          <div className="vd-sidebar-section-label">Workspace</div>

          <nav className="vd-navigation">
            {navigationItems.map((item) => {
              const active = isActiveRoute(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`vd-nav-link ${
                    active ? "vd-nav-link-active" : ""
                  }`}
                  onClick={() => setMobileOpen(false)}
                  title={item.label}
                  aria-current={active ? "page" : undefined}
                >
                  <span className="vd-nav-icon">
                    <Icon name={item.icon} size={19} />
                  </span>
                  <span className="vd-nav-label">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="vd-sidebar-bottom">
            <button
              type="button"
              className="vd-signout-button"
              onClick={handleSignOut}
              disabled={signingOut}
              title="Sign out"
            >
              <span className="vd-nav-icon">
                <Icon name="logout" size={19} />
              </span>
              <span className="vd-nav-label">
                {signingOut ? "Signing out..." : "Sign out"}
              </span>
            </button>
          </div>
        </aside>

        <div className="vd-main">
          <header className="vd-topbar">
            <div className="vd-topbar-left">
              <button
                type="button"
                className="vd-menu-button"
                aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((prev) => !prev)}
              >
                <Icon name={mobileOpen ? "close" : "menu"} size={22} />
              </button>

              {/* Desktop expand when collapsed */}
              {collapsed ? (
                <button
                  type="button"
                  className="vd-expand-button"
                  aria-label="Expand sidebar"
                  onClick={toggleCollapsed}
                  title="Expand sidebar"
                >
                  <Icon name="menu" size={20} />
                </button>
              ) : null}

              <div className="vd-breadcrumb">
                <span>Workspace</span>
                <span className="vd-breadcrumb-separator">/</span>
                <strong>{pageName}</strong>
              </div>
            </div>

            <div className="vd-topbar-right">
              {readDeveloperPreview() ? null : (
                <>
                  <AudioStatusWidget compact />
                  <StoreStatusToggle compact applicationId={applicationId} />
                </>
              )}
              <div className="vd-module-pill">
                <span className="vd-module-dot" />
                {getModuleLabel(moduleId)}
              </div>
              <div className="vd-user-menu">
                <div className="vd-avatar">
                  {displayName.charAt(0).toUpperCase()}
                </div>
                <div className="vd-user-copy">
                  <strong>{displayName}</strong>
                  <span>
                    {application.phone || user.email || "Vendor account"}
                  </span>
                </div>
              </div>
            </div>
          </header>

          <div className="vd-status-strip">
            <span className="vd-status-strip-label">Account status</span>
            <span className={`vd-status-badge ${getStatusClass(status)}`}>
              <span className="vd-status-dot" />
              {getStatusLabel(status)}
            </span>
          </div>

          {error ? (
            <div className="vd-global-error" role="alert">
              {error}
              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          ) : null}

          <ConnectionBanner />
          <FoodStockSync
            applicationId={applicationId}
            ownerUid={user.uid}
            moduleId={moduleId}
            enabled={!readDeveloperPreview()}
          />
          <DashboardRealtime
            applicationId={applicationId}
            ownerUid={user.uid}
            moduleId={moduleId}
            enabled={!readDeveloperPreview()}
          />
          <main className="vd-page-content">{children}</main>
        </div>
      </div>

      <style jsx global>{`
        :root {
          --vd-orange: #f47719;
          --vd-orange-dark: #e9680b;
          --vd-orange-light: #fff0e5;
          --vd-navy: #07152d;
          --vd-navy-soft: #172b48;
          --vd-text: #172033;
          --vd-muted: #64748b;
          --vd-border: #e8ecf2;
          --vd-background: #fff9f3;
          --vd-white: #ffffff;
          --vd-sidebar-width: 260px;
          --vd-sidebar-collapsed: 76px;
        }

        * {
          box-sizing: border-box;
        }

        .vd-shell {
          display: flex;
          min-height: 100vh;
          background: var(--vd-background);
          color: var(--vd-text);
          font-family: Arial, Helvetica, sans-serif;
        }

        /* ── Sidebar ──
           The sidebar itself no longer scrolls. Only the link list does,
           so "Workspace" can't be squashed and Sign out is always visible. */
        .vd-sidebar {
          position: fixed;
          inset: 0 auto 0 0;
          z-index: 50;
          display: flex;
          flex-direction: column;
          width: var(--vd-sidebar-width);
          height: 100vh;
          padding: 14px 12px;
          overflow: hidden;
          background: var(--vd-navy);
          border-right: 1px solid #182944;
          color: #ffffff;
          transition:
            width 0.22s ease,
            transform 0.22s ease;
        }

        .vd-shell-collapsed .vd-sidebar {
          width: var(--vd-sidebar-collapsed);
        }

        .vd-sidebar-top {
          display: flex;
          flex-shrink: 0;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }

        .vd-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
          flex: 1;
          padding: 6px 6px 10px;
          color: #ffffff;
          text-decoration: none;
        }

        .vd-brand-mark {
          display: grid;
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          place-items: center;
          overflow: hidden;
          border-radius: 10px;
          background: transparent;
          font-weight: 800;
        }

        .vd-brand-copy {
          display: flex;
          flex-direction: column;
          min-width: 0;
          overflow: hidden;
          white-space: nowrap;
          opacity: 1;
          transition: opacity 0.15s ease;
        }

        .vd-brand-copy small {
          color: #b8c3d4;
          font-size: 12px;
        }

        .vd-shell-collapsed .vd-brand-copy {
          opacity: 0;
          width: 0;
          pointer-events: none;
        }

        .vd-collapse-button,
        .vd-mobile-close {
          display: grid;
          width: 34px;
          height: 34px;
          flex-shrink: 0;
          place-items: center;
          border: 1px solid #30415a;
          border-radius: 9px;
          background: var(--vd-navy-soft);
          color: #ffffff;
          cursor: pointer;
          transition: background 0.15s ease;
        }

        .vd-collapse-button:hover,
        .vd-mobile-close:hover {
          background: #263d5d;
        }

        .vd-mobile-close {
          display: none;
        }

        .vd-sidebar-section-label {
          flex-shrink: 0;
          padding: 10px 12px 6px;
          overflow: hidden;
          color: #91a0b7;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.2px;
          line-height: 1.4;
          text-transform: uppercase;
          white-space: nowrap;
          opacity: 1;
          transition: opacity 0.15s ease;
        }

        .vd-shell-collapsed .vd-sidebar-section-label {
          opacity: 0;
          height: 0;
          padding: 0;
        }

        .vd-navigation {
          display: flex;
          flex: 1 1 auto;
          flex-direction: column;
          gap: 2px;
          min-height: 0;
          overflow-x: hidden;
          overflow-y: auto;
          /* Scrolling still works, but the bar stays invisible until the
             pointer is over the menu, so it never looks heavy. */
          scrollbar-width: thin;
          scrollbar-color: transparent transparent;
        }

        .vd-navigation:hover {
          scrollbar-color: #3a4d6b transparent;
        }

        .vd-navigation::-webkit-scrollbar {
          width: 6px;
        }

        .vd-navigation::-webkit-scrollbar-thumb {
          border-radius: 999px;
          background: transparent;
        }

        .vd-navigation:hover::-webkit-scrollbar-thumb {
          background: #3a4d6b;
        }

        .vd-nav-link {
          display: flex;
          flex-shrink: 0;
          align-items: center;
          gap: 11px;
          min-height: 42px;
          padding: 9px 12px;
          border-radius: 11px;
          color: #d5dce8;
          text-decoration: none;
          font-size: 13.5px;
          transition:
            background 0.15s ease,
            color 0.15s ease;
        }

        .vd-nav-icon {
          display: grid;
          place-items: center;
          width: 22px;
          flex-shrink: 0;
        }

        .vd-nav-label {
          overflow: hidden;
          white-space: nowrap;
          opacity: 1;
          transition: opacity 0.12s ease;
        }

        .vd-shell-collapsed .vd-nav-label {
          opacity: 0;
          width: 0;
        }

        .vd-shell-collapsed .vd-nav-link {
          justify-content: center;
          padding-left: 0;
          padding-right: 0;
        }

        .vd-nav-link:hover {
          color: #ffffff;
          background: var(--vd-navy-soft);
        }

        .vd-nav-link-active {
          color: #ffffff;
          background: var(--vd-orange);
          font-weight: 700;
        }

        .vd-nav-link-active:hover {
          color: #ffffff;
          background: var(--vd-orange-dark);
        }

        .vd-sidebar-bottom {
          flex-shrink: 0;
          margin-top: 8px;
          padding-top: 12px;
          border-top: 1px solid #182944;
        }

        .vd-signout-button {
          display: flex;
          align-items: center;
          gap: 11px;
          width: 100%;
          min-height: 42px;
          padding: 9px 12px;
          border: 0;
          border-radius: 11px;
          background: transparent;
          color: #d5dce8;
          cursor: pointer;
          font-size: 13.5px;
          transition:
            background 0.15s ease,
            color 0.15s ease;
        }

        .vd-shell-collapsed .vd-signout-button {
          justify-content: center;
          padding-left: 0;
          padding-right: 0;
        }

        .vd-signout-button:hover {
          color: #ffffff;
          background: var(--vd-navy-soft);
        }

        .vd-signout-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* ── Main ── */
        .vd-main {
          display: flex;
          flex: 1;
          flex-direction: column;
          min-width: 0;
          min-height: 100vh;
          margin-left: var(--vd-sidebar-width);
          transition: margin-left 0.22s ease;
        }

        .vd-shell-collapsed .vd-main {
          margin-left: var(--vd-sidebar-collapsed);
        }

        .vd-topbar {
          position: sticky;
          top: 0;
          z-index: 30;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          min-height: 68px;
          padding: 12px 24px;
          border-bottom: 1px solid var(--vd-border);
          background: #ffffff;
        }

        .vd-topbar-left,
        .vd-topbar-right {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .vd-breadcrumb {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #8491a3;
          font-size: 12px;
        }

        .vd-breadcrumb strong {
          color: var(--vd-text);
          font-size: 13px;
        }

        .vd-module-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          border: 1px solid #fed7aa;
          border-radius: 999px;
          background: #fff9f3;
          color: #9a3412;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
        }

        .vd-module-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--vd-orange);
        }

        .vd-user-menu {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .vd-avatar {
          display: grid;
          width: 36px;
          height: 36px;
          place-items: center;
          border-radius: 10px;
          background: #ffedd5;
          color: #9a3412;
          font-weight: 800;
        }

        .vd-user-copy {
          display: flex;
          flex-direction: column;
        }

        .vd-user-copy strong,
        .vd-user-copy span {
          max-width: 160px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .vd-user-copy strong {
          font-size: 12px;
        }

        .vd-user-copy span {
          color: #8491a3;
          font-size: 11px;
        }

        .vd-menu-button,
        .vd-expand-button {
          display: none;
          width: 38px;
          height: 38px;
          place-items: center;
          border: 1px solid var(--vd-border);
          border-radius: 10px;
          background: #ffffff;
          color: var(--vd-navy);
          cursor: pointer;
        }

        .vd-expand-button {
          display: grid;
        }

        .vd-shell:not(.vd-shell-collapsed) .vd-expand-button {
          display: none;
        }

        .vd-status-strip {
          display: flex;
          align-items: center;
          gap: 10px;
          min-height: 46px;
          padding: 8px 24px;
          border-bottom: 1px solid var(--vd-border);
          background: #ffffff;
        }

        .vd-status-strip-label {
          color: #8491a3;
          font-size: 12px;
        }

        .vd-status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 10px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
        }

        .vd-status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }

        .status-active {
          color: #166534;
          background: #dcfce7;
        }

        .status-pending {
          color: #92400e;
          background: #fef3c7;
        }

        .status-rejected {
          color: #991b1b;
          background: #fee2e2;
        }

        .status-draft {
          color: #475569;
          background: #f1f5f9;
        }

        .vd-global-error {
          display: flex;
          justify-content: space-between;
          margin: 16px 24px 0;
          padding: 12px;
          border-radius: 10px;
          background: #fef2f2;
          color: #991b1b;
          font-size: 13px;
        }

        .vd-global-error button {
          border: 0;
          background: transparent;
          color: inherit;
          cursor: pointer;
          font-size: 18px;
        }

        .vd-page-content {
          flex: 1;
          padding: 24px;
        }

        .vd-sidebar-overlay {
          position: fixed;
          inset: 0;
          z-index: 40;
          display: none;
          border: 0;
          background: rgba(7, 21, 45, 0.5);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.2s ease;
        }

        /* ── Mobile ── */
        @media (max-width: 900px) {
          .vd-sidebar {
            width: min(288px, 86vw);
            transform: translateX(-105%);
            box-shadow: 8px 0 30px rgba(0, 0, 0, 0.2);
          }

          .vd-shell-mobile-open .vd-sidebar {
            transform: translateX(0);
          }

          .vd-shell-collapsed .vd-sidebar {
            width: min(288px, 86vw);
          }

          .vd-shell-collapsed .vd-brand-copy,
          .vd-shell-collapsed .vd-nav-label,
          .vd-shell-collapsed .vd-sidebar-section-label {
            opacity: 1;
            width: auto;
            height: auto;
            pointer-events: auto;
          }

          .vd-shell-collapsed .vd-sidebar-section-label {
            padding: 10px 12px 6px;
          }

          .vd-shell-collapsed .vd-nav-link,
          .vd-shell-collapsed .vd-signout-button {
            justify-content: flex-start;
            padding-left: 12px;
            padding-right: 12px;
          }

          .vd-collapse-button {
            display: none;
          }

          .vd-mobile-close {
            display: grid;
          }

          .vd-sidebar-overlay {
            display: block;
          }

          .vd-shell-mobile-open .vd-sidebar-overlay {
            opacity: 1;
            pointer-events: auto;
          }

          .vd-main {
            margin-left: 0 !important;
          }

          .vd-menu-button {
            display: grid;
          }

          .vd-expand-button {
            display: none !important;
          }

          .vd-user-copy {
            display: none;
          }

          .vd-page-content {
            padding: 18px;
          }

          .vd-topbar,
          .vd-status-strip {
            padding-left: 16px;
            padding-right: 16px;
          }
            @media (max-width: 600px) {
  .vd-page-content {
    padding: 12px;
    min-width: 0;
  }

  .vd-topbar {
    min-height: 58px;
    gap: 8px;
    padding: 9px 12px;
  }

  .vd-status-strip {
    flex-wrap: wrap;
    padding: 8px 12px;
  }

  .vd-breadcrumb {
    gap: 6px;
    font-size: 11px;
  }
}
        }
      `}</style>
    </DashboardContext.Provider>
  );
}