
// "use client";

// import Link from "next/link";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

// const foodLinks = [
//   {
//     title: "Menu Management",
//     description: "Create and manage food items, prices, and descriptions.",
//     href: "/food/menu",
//     icon: "menu",
//     label: "Manage menu",
//   },
//   {
//     title: "Categories",
//     description:
//       "Organize your menu into categories such as starters and meals.",
//     href: "/food/categories",
//     icon: "categories",
//     label: "Manage categories",
//   },
//   {
//     title: "Add-ons",
//     description:
//       "Configure extras, toppings, and customer customizations.",
//     href: "/food/add-ons",
//     icon: "addons",
//     label: "Manage add-ons",
//   },
//   {
//     title: "Stock Control",
//     description:
//       "Track availability and stock levels for your food items.",
//     href: "/food/stock",
//     icon: "stock",
//     label: "Manage stock",
//   },
// ];

// function FoodIcon({
//   name,
//   size = 23,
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
//     case "food":
//       return (
//         <svg {...common}>
//           <path d="M3 11h18" />
//           <path d="M5 11a7 7 0 0 1 14 0" />
//           <path d="M5 11v2a7 7 0 0 0 14 0v-2" />
//           <path d="M12 4V2M8 6 7 4M16 6l1-2" />
//         </svg>
//       );

//     case "menu":
//       return (
//         <svg {...common}>
//           <path d="M4 6h16M4 12h16M4 18h16" />
//           <circle cx="2.5" cy="6" r=".5" />
//           <circle cx="2.5" cy="12" r=".5" />
//           <circle cx="2.5" cy="18" r=".5" />
//         </svg>
//       );

//     case "categories":
//       return (
//         <svg {...common}>
//           <rect x="3" y="3" width="7" height="7" rx="1.5" />
//           <rect x="14" y="3" width="7" height="7" rx="1.5" />
//           <rect x="3" y="14" width="7" height="7" rx="1.5" />
//           <rect x="14" y="14" width="7" height="7" rx="1.5" />
//         </svg>
//       );

//     case "addons":
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="9" />
//           <path d="M12 8v8M8 12h8" />
//         </svg>
//       );

//     case "stock":
//       return (
//         <svg {...common}>
//           <path d="m12 3 9 5-9 5-9-5 9-5Z" />
//           <path d="M3 8v8l9 5 9-5V8M12 13v8" />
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

//     case "store":
//       return (
//         <svg {...common}>
//           <path d="M3 10v10h18V10M3 10l2-7h14l2 7" />
//           <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
//           <path d="M9 20v-6h6v6" />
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

// export default function FoodDashboardPage() {
//   const { application } = useVendorDashboard();

//   const businessName =
//     application.businessName ||
//     application.fullName ||
//     "Your food business";

//   /*
//    * Some VendorApplication definitions do not declare city
//    * and stateName. Read these optional fields safely without
//    * modifying the shared application type.
//    */
//   const applicationFields =
//     application as unknown as Record<string, unknown>;

//   const businessLocation = [
//     applicationFields.city,
//     applicationFields.stateName,
//   ]
//     .filter(
//       (value): value is string =>
//         typeof value === "string" && value.trim().length > 0
//     )
//     .map((value) => value.trim())
//     .join(", ");

//   const status = (
//     application.vendorStatus || "DRAFT"
//   ).toUpperCase();

//   const statusLabel =
//     status === "ACTIVE"
//       ? "Active"
//       : status === "REJECTED"
//         ? "Changes required"
//         : status === "SUBMITTED" || status === "PENDING"
//           ? "Under review"
//           : "Onboarding in progress";

//   const accountActive =
//     status === "ACTIVE" &&
//     application.accountStatus === "ACTIVE";

//   return (
//     <div className="food-page">
//       <section className="food-hero">
//         <div className="food-hero-content">
//           <div className="food-eyebrow">
//             <span />
//             JUONE FOOD MODULE
//           </div>

//           <h1>
//             Manage your <span>food business</span>
//           </h1>

//           <p>
//             Manage your menu, organize categories, configure add-ons,
//             and maintain item availability from one workspace.
//           </p>

//           <div className="food-hero-actions">
//             <Link
//               href="/food/menu"
//               className="food-primary-button"
//             >
//               Open menu
//               <FoodIcon name="arrow" size={17} />
//             </Link>

//             <Link
//               href="/onboarding/application-status"
//               className="food-secondary-button"
//             >
//               Application status
//             </Link>
//           </div>
//         </div>

//         <div className="food-hero-art" aria-hidden="true">
//           <div className="food-hero-circle food-hero-circle-one" />
//           <div className="food-hero-circle food-hero-circle-two" />

//           <div className="food-plate">
//             <FoodIcon name="food" size={67} />
//           </div>

//           <span className="food-floating food-floating-one">
//             MENU
//           </span>

//           <span className="food-floating food-floating-two">
//             JUONE
//           </span>
//         </div>
//       </section>

//       <section className="food-business-panel">
//         <div className="food-business-icon">
//           <FoodIcon name="store" size={25} />
//         </div>

//         <div className="food-business-details">
//           <span>YOUR REGISTERED BUSINESS</span>

//           <h2>{businessName}</h2>

//           <p>
//             {businessLocation || "Business location not provided"}
//           </p>
//         </div>

//         <div
//           className={`food-status ${
//             accountActive
//               ? "food-status-active"
//               : "food-status-pending"
//           }`}
//         >
//           <span />
//           {statusLabel}
//         </div>
//       </section>

//       {!accountActive && (
//         <section className="food-review-notice">
//           <span className="food-notice-icon">
//             <FoodIcon name="shield" size={20} />
//           </span>

//           <div>
//             <strong>Your account is not yet active</strong>

//             <p>
//               Food management access may be restricted until the JUONE
//               administration team approves your vendor application.
//               Payment alone does not activate your account.
//             </p>
//           </div>

//           <Link href="/onboarding/application-status">
//             View status
//             <FoodIcon name="arrow" size={15} />
//           </Link>
//         </section>
//       )}

//       <div className="food-section-heading">
//         <div>
//           <h2>Food management</h2>
//           <p>Choose a section to manage your food business.</p>
//         </div>
//       </div>

//       <section className="food-links-grid">
//         {foodLinks.map((item) => (
//           <Link
//             href={item.href}
//             key={item.href}
//             className="food-link-card"
//           >
//             <div className="food-link-card-top">
//               <span className="food-link-icon">
//                 <FoodIcon name={item.icon} size={24} />
//               </span>

//               <span className="food-link-arrow">
//                 <FoodIcon name="arrow" size={17} />
//               </span>
//             </div>

//             <h3>{item.title}</h3>
//             <p>{item.description}</p>

//             <span className="food-link-label">
//               {item.label}
//               <FoodIcon name="arrow" size={15} />
//             </span>
//           </Link>
//         ))}
//       </section>

//       <section className="food-bottom-panel">
//         <span className="food-bottom-icon">
//           <FoodIcon name="shield" size={22} />
//         </span>

//         <div>
//           <h3>Keep your business information up to date</h3>

//           <p>
//             Keep your business profile and submitted documents accurate.
//             The JUONE administration team controls vendor approval and
//             account activation.
//           </p>
//         </div>

//         <Link href="/profile">View profile</Link>
//       </section>

//       <style jsx>{`
//         .food-page {
//           max-width: 1500px;
//           margin: 0 auto;
//           color: #292524;
//         }

//         .food-hero {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 25px;
//           min-height: 260px;
//           padding: 32px 36px;
//           overflow: hidden;
//           border: 1px solid #ffdfc1;
//           border-radius: 22px;
//           background: linear-gradient(
//             115deg,
//             #fff1e6,
//             #fffaf5 65%,
//             #ffedd5
//           );
//         }

//         .food-hero-content {
//           position: relative;
//           z-index: 1;
//           width: 65%;
//           max-width: 690px;
//         }

//         .food-eyebrow {
//           display: flex;
//           align-items: center;
//           gap: 8px;
//           margin-bottom: 16px;
//           color: #c2410c;
//           font-size: 10px;
//           font-weight: 800;
//           letter-spacing: 1.4px;
//         }

//         .food-eyebrow span {
//           width: 7px;
//           height: 7px;
//           border-radius: 50%;
//           background: #f97316;
//         }

//         .food-hero h1 {
//           margin: 0;
//           font-size: clamp(26px, 3vw, 36px);
//           line-height: 1.25;
//           letter-spacing: -1px;
//           font-weight: 800;
//         }

//         .food-hero h1 span {
//           color: #ea580c;
//         }

//         .food-hero-content > p {
//           max-width: 560px;
//           margin: 13px 0 22px;
//           color: #78716c;
//           font-size: 12px;
//           line-height: 1.9;
//         }

//         .food-hero-actions {
//           display: flex;
//           flex-wrap: wrap;
//           gap: 10px;
//         }

//         .food-primary-button,
//         .food-secondary-button {
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           gap: 9px;
//           min-height: 42px;
//           padding: 11px 16px;
//           border-radius: 10px;
//           text-decoration: none;
//           font-size: 11px;
//           font-weight: 800;
//         }

//         .food-primary-button {
//           color: #ffffff;
//           background: #f97316;
//         }

//         .food-primary-button:hover {
//           background: #ea580c;
//         }

//         .food-secondary-button {
//           border: 1px solid #fed7aa;
//           color: #9a3412;
//           background: #ffffff;
//         }

//         .food-hero-art {
//           position: relative;
//           display: grid;
//           width: 30%;
//           min-width: 205px;
//           min-height: 190px;
//           place-items: center;
//         }

//         .food-hero-circle {
//           position: absolute;
//           border: 1px solid rgba(249, 115, 22, 0.18);
//           border-radius: 50%;
//         }

//         .food-hero-circle-one {
//           width: 205px;
//           height: 205px;
//         }

//         .food-hero-circle-two {
//           width: 155px;
//           height: 155px;
//         }

//         .food-plate {
//           position: relative;
//           z-index: 1;
//           display: grid;
//           width: 120px;
//           height: 120px;
//           place-items: center;
//           border: 10px solid #ffffff;
//           border-radius: 50%;
//           background: #fff7ed;
//           color: #ea580c;
//           box-shadow: 0 12px 35px rgba(154, 52, 18, 0.12);
//         }

//         .food-floating {
//           position: absolute;
//           z-index: 2;
//           padding: 10px 12px;
//           border: 1px solid #ffdfc1;
//           border-radius: 10px;
//           background: #ffffff;
//           color: #c2410c;
//           font-size: 9px;
//           font-weight: 800;
//           letter-spacing: 0.8px;
//           box-shadow: 0 5px 15px rgba(154, 52, 18, 0.07);
//         }

//         .food-floating-one {
//           top: 9px;
//           right: 0;
//         }

//         .food-floating-two {
//           bottom: 10px;
//           left: 0;
//         }

//         .food-business-panel {
//           display: flex;
//           align-items: center;
//           gap: 15px;
//           margin-top: 20px;
//           padding: 19px;
//           border: 1px solid #eee7e0;
//           border-radius: 15px;
//           background: #ffffff;
//         }

//         .food-business-icon {
//           display: grid;
//           width: 50px;
//           height: 50px;
//           flex-shrink: 0;
//           place-items: center;
//           border-radius: 14px;
//           background: #fff1e6;
//           color: #ea580c;
//         }

//         .food-business-details {
//           flex: 1;
//           min-width: 0;
//         }

//         .food-business-details > span {
//           color: #a8a29e;
//           font-size: 9px;
//           font-weight: 800;
//           letter-spacing: 1px;
//         }

//         .food-business-details h2 {
//           margin: 6px 0;
//           overflow-wrap: anywhere;
//           font-size: 15px;
//           font-weight: 800;
//         }

//         .food-business-details p {
//           margin: 0;
//           color: #a8a29e;
//           font-size: 11px;
//         }

//         .food-status {
//           display: inline-flex;
//           align-items: center;
//           gap: 7px;
//           flex-shrink: 0;
//           padding: 8px 11px;
//           border-radius: 999px;
//           font-size: 10px;
//           font-weight: 800;
//         }

//         .food-status > span {
//           width: 6px;
//           height: 6px;
//           border-radius: 50%;
//           background: currentColor;
//         }

//         .food-status-active {
//           background: #dcfce7;
//           color: #166534;
//         }

//         .food-status-pending {
//           background: #fef3c7;
//           color: #92400e;
//         }

//         .food-review-notice {
//           display: flex;
//           align-items: flex-start;
//           gap: 13px;
//           margin-top: 17px;
//           padding: 15px;
//           border: 1px solid #fed7aa;
//           border-radius: 13px;
//           background: #fff7ed;
//         }

//         .food-notice-icon {
//           display: grid;
//           width: 37px;
//           height: 37px;
//           flex-shrink: 0;
//           place-items: center;
//           border-radius: 11px;
//           background: #ffffff;
//           color: #ea580c;
//         }

//         .food-review-notice > div {
//           flex: 1;
//           min-width: 0;
//         }

//         .food-review-notice strong {
//           display: block;
//           margin-bottom: 5px;
//           color: #9a3412;
//           font-size: 12px;
//         }

//         .food-review-notice p {
//           margin: 0;
//           color: #9a3412;
//           font-size: 10px;
//           line-height: 1.8;
//         }

//         .food-review-notice a {
//           display: inline-flex;
//           align-items: center;
//           gap: 5px;
//           flex-shrink: 0;
//           color: #c2410c;
//           text-decoration: none;
//           font-size: 10px;
//           font-weight: 800;
//         }

//         .food-section-heading {
//           margin: 30px 0 17px;
//         }

//         .food-section-heading h2 {
//           margin: 0 0 7px;
//           font-size: 17px;
//           font-weight: 800;
//         }

//         .food-section-heading p {
//           margin: 0;
//           color: #a8a29e;
//           font-size: 11px;
//         }

//         .food-links-grid {
//           display: grid;
//           grid-template-columns: repeat(2, minmax(0, 1fr));
//           gap: 16px;
//         }

//         .food-link-card {
//           display: flex;
//           flex-direction: column;
//           min-width: 0;
//           min-height: 205px;
//           padding: 22px;
//           border: 1px solid #eee7e0;
//           border-radius: 16px;
//           background: #ffffff;
//           color: inherit;
//           text-decoration: none;
//           transition:
//             border-color 0.18s ease,
//             transform 0.18s ease,
//             box-shadow 0.18s ease;
//         }

//         .food-link-card:hover {
//           transform: translateY(-2px);
//           border-color: #fed7aa;
//           box-shadow: 0 10px 24px rgba(41, 37, 36, 0.05);
//         }

//         .food-link-card-top {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           margin-bottom: 18px;
//         }

//         .food-link-icon {
//           display: grid;
//           width: 48px;
//           height: 48px;
//           place-items: center;
//           border-radius: 14px;
//           background: #fff1e6;
//           color: #ea580c;
//         }

//         .food-link-arrow {
//           display: grid;
//           width: 34px;
//           height: 34px;
//           place-items: center;
//           border: 1px solid #eee7e0;
//           border-radius: 10px;
//           color: #a8a29e;
//         }

//         .food-link-card:hover .food-link-arrow {
//           border-color: #fed7aa;
//           color: #ea580c;
//         }

//         .food-link-card h3 {
//           margin: 0 0 8px;
//           font-size: 14px;
//           font-weight: 800;
//         }

//         .food-link-card > p {
//           margin: 0;
//           color: #a8a29e;
//           font-size: 11px;
//           line-height: 1.8;
//         }

//         .food-link-label {
//           display: inline-flex;
//           align-items: center;
//           gap: 7px;
//           margin-top: auto;
//           padding-top: 17px;
//           color: #ea580c;
//           font-size: 10px;
//           font-weight: 800;
//         }

//         .food-bottom-panel {
//           display: flex;
//           align-items: center;
//           gap: 14px;
//           margin-top: 22px;
//           padding: 17px;
//           border: 1px solid #eee7e0;
//           border-radius: 14px;
//           background: #ffffff;
//         }

//         .food-bottom-icon {
//           display: grid;
//           width: 42px;
//           height: 42px;
//           flex-shrink: 0;
//           place-items: center;
//           border-radius: 13px;
//           background: #dcfce7;
//           color: #15803d;
//         }

//         .food-bottom-panel > div {
//           flex: 1;
//           min-width: 0;
//         }

//         .food-bottom-panel h3 {
//           margin: 0 0 5px;
//           font-size: 12px;
//           font-weight: 800;
//         }

//         .food-bottom-panel p {
//           margin: 0;
//           color: #a8a29e;
//           font-size: 10px;
//           line-height: 1.7;
//         }

//         .food-bottom-panel > a {
//           flex-shrink: 0;
//           color: #ea580c;
//           text-decoration: none;
//           font-size: 10px;
//           font-weight: 800;
//         }

//         @media (max-width: 900px) {
//           .food-hero {
//             padding: 25px;
//           }

//           .food-hero-art {
//             min-width: 170px;
//           }

//           .food-hero-circle-one {
//             width: 175px;
//             height: 175px;
//           }

//           .food-hero-circle-two {
//             width: 135px;
//             height: 135px;
//           }

//           .food-plate {
//             width: 100px;
//             height: 100px;
//           }
//         }

//         @media (max-width: 650px) {
//           .food-hero-art {
//             display: none;
//           }

//           .food-hero-content {
//             width: 100%;
//           }

//           .food-hero {
//             min-height: auto;
//             padding: 23px 19px;
//             border-radius: 17px;
//           }

//           .food-hero h1 {
//             font-size: 27px;
//           }

//           .food-business-panel {
//             align-items: flex-start;
//             flex-wrap: wrap;
//             padding: 15px;
//           }

//           .food-business-details {
//             flex-basis: calc(100% - 70px);
//           }

//           .food-status {
//             margin-left: 65px;
//           }

//           .food-review-notice {
//             flex-wrap: wrap;
//           }

//           .food-review-notice a {
//             margin-left: 50px;
//           }

//           .food-links-grid {
//             grid-template-columns: 1fr;
//           }

//           .food-link-card {
//             min-height: 180px;
//           }

//           .food-bottom-panel {
//             align-items: flex-start;
//             flex-wrap: wrap;
//           }

//           .food-bottom-panel > div {
//             flex-basis: calc(100% - 60px);
//           }

//           .food-bottom-panel > a {
//             margin-left: 56px;
//           }
//         }

//         @media (prefers-reduced-motion: reduce) {
//           *,
//           *::before,
//           *::after {
//             scroll-behavior: auto !important;
//             transition-duration: 0.01ms !important;
//           }
//         }
//       `}</style>
//     </div>
//   );
// }













"use client";

import Link from "next/link";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

const foodLinks = [
  {
    title: "Menu Management",
    description:
      "Create and manage food items, prices, variants, veg/non-veg flags and descriptions.",
    href: "/food/menu",
    icon: "menu",
    label: "Manage menu",
  },
  {
    title: "Categories",
    description:
      "Organize your menu into categories such as starters, mains, desserts and beverages.",
    href: "/food/categories",
    icon: "categories",
    label: "Manage categories",
  },
  {
    title: "Add-ons",
    description:
      "Configure extras, toppings, size variants and customer customizations with their own prices.",
    href: "/food/add-ons",
    icon: "addons",
    label: "Manage add-ons",
  },
  {
    title: "Stock Control",
    description:
      "Mark items or variants out of stock and control availability in real time.",
    href: "/food/stock",
    icon: "stock",
    label: "Manage stock",
  },
] as const;

function FoodIcon({
  name,
  size = 23,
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
    case "food":
      return (
        <svg {...common}>
          <path d="M3 11h18" />
          <path d="M5 11a7 7 0 0 1 14 0" />
          <path d="M5 11v2a7 7 0 0 0 14 0v-2" />
          <path d="M12 4V2M8 6 7 4M16 6l1-2" />
        </svg>
      );
    case "menu":
      return (
        <svg {...common}>
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      );
    case "categories":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "addons":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      );
    case "stock":
      return (
        <svg {...common}>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="M3 8v8l9 5 9-5V8M12 13v8" />
        </svg>
      );
    case "arrow":
      return (
        <svg {...common}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "store":
      return (
        <svg {...common}>
          <path d="M3 10v10h18V10M3 10l2-7h14l2 7" />
          <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
          <path d="M9 20v-6h6v6" />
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

export default function FoodDashboardPage() {
  const { application } = useVendorDashboard();

  const businessName =
    application?.businessName ||
    application?.fullName ||
    "Your food business";

  // Optional location fields – read safely
  const applicationFields =
    (application as unknown as Record<string, unknown>) || {};

  const businessLocation = [applicationFields.city, applicationFields.stateName]
    .filter(
      (value): value is string =>
        typeof value === "string" && value.trim().length > 0
    )
    .map((value) => value.trim())
    .join(", ");

  const status = (application?.vendorStatus || "DRAFT").toUpperCase();

  const statusLabel =
    status === "ACTIVE"
      ? "Active"
      : status === "REJECTED"
        ? "Changes required"
        : status === "SUBMITTED" || status === "PENDING"
          ? "Under review"
          : "Onboarding in progress";

  const accountActive =
    status === "ACTIVE" && application?.accountStatus === "ACTIVE";

  return (
    <div className="food-page">
      {/* Hero */}
      <section className="food-hero">
        <div className="food-hero-content">
          <div className="food-eyebrow">
            <span />
            JUONE FOOD MODULE
          </div>

          <h1>
            Manage your <span>food business</span>
          </h1>

          <p>
            Create your menu, organise categories, configure add-ons and control
            stock availability. Orders appear in Live Orders once a customer
            pays.
          </p>

          <div className="food-hero-actions">
            <Link href="/food/menu" className="food-primary-button">
              Open menu
              <FoodIcon name="arrow" size={17} />
            </Link>

            <Link href="/orders/live" className="food-secondary-button">
              Live orders
            </Link>
          </div>
        </div>

        <div className="food-hero-art" aria-hidden="true">
          <div className="food-hero-circle food-hero-circle-one" />
          <div className="food-hero-circle food-hero-circle-two" />

          <div className="food-plate">
            <FoodIcon name="food" size={67} />
          </div>

          <span className="food-floating food-floating-one">MENU</span>
          <span className="food-floating food-floating-two">JUONE</span>
        </div>
      </section>

      {/* Business panel */}
      <section className="food-business-panel">
        <div className="food-business-icon">
          <FoodIcon name="store" size={25} />
        </div>

        <div className="food-business-details">
          <span>YOUR REGISTERED BUSINESS</span>
          <h2>{businessName}</h2>
          <p>{businessLocation || "Business location not provided"}</p>
        </div>

        <div
          className={`food-status ${
            accountActive ? "food-status-active" : "food-status-pending"
          }`}
        >
          <span />
          {statusLabel}
        </div>
      </section>

      {/* Notice when not active */}
      {!accountActive && (
        <section className="food-review-notice">
          <span className="food-notice-icon">
            <FoodIcon name="shield" size={20} />
          </span>

          <div>
            <strong>Your account is not yet active</strong>
            <p>
              Menu and stock management is available only after JuERP approves
              your vendor application. Payment of the joining fee alone does not
              activate the account.
            </p>
          </div>

          <Link href="/onboarding/application-status">
            View status
            <FoodIcon name="arrow" size={15} />
          </Link>
        </section>
      )}

      {/* Section heading */}
      <div className="food-section-heading">
        <div>
          <h2>Food management</h2>
          <p>Choose a section to manage your food business.</p>
        </div>
      </div>

      {/* Link cards */}
      <section className="food-links-grid">
        {foodLinks.map((item) => (
          <Link href={item.href} key={item.href} className="food-link-card">
            <div className="food-link-card-top">
              <span className="food-link-icon">
                <FoodIcon name={item.icon} size={24} />
              </span>
              <span className="food-link-arrow">
                <FoodIcon name="arrow" size={17} />
              </span>
            </div>

            <h3>{item.title}</h3>
            <p>{item.description}</p>

            <span className="food-link-label">
              {item.label}
              <FoodIcon name="arrow" size={15} />
            </span>
          </Link>
        ))}
      </section>

      {/* Bottom note */}
      <section className="food-bottom-panel">
        <span className="food-bottom-icon">
          <FoodIcon name="shield" size={22} />
        </span>

        <div>
          <h3>Keep your information up to date</h3>
          <p>
            Commission, platform fee and JUONE extra are set by JuERP. You
            control only the catalog, prices and stock. Keep your business
            profile and documents accurate.
          </p>
        </div>

        <Link href="/profile">View profile</Link>
      </section>

      <style jsx>{`
        .food-page {
          max-width: 1500px;
          margin: 0 auto;
          color: #292524;
        }

        .food-hero {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          min-height: 260px;
          padding: 32px 36px;
          overflow: hidden;
          border: 1px solid #ffdfc1;
          border-radius: 22px;
          background: linear-gradient(
            115deg,
            #fff1e6,
            #fffaf5 65%,
            #ffedd5
          );
        }

        .food-hero-content {
          position: relative;
          z-index: 1;
          width: 65%;
          max-width: 690px;
        }

        .food-eyebrow {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 16px;
          color: #c2410c;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.4px;
        }

        .food-eyebrow span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #f97316;
        }

        .food-hero h1 {
          margin: 0;
          font-size: clamp(26px, 3vw, 36px);
          line-height: 1.25;
          letter-spacing: -1px;
          font-weight: 800;
        }

        .food-hero h1 span {
          color: #ea580c;
        }

        .food-hero-content > p {
          max-width: 560px;
          margin: 13px 0 22px;
          color: #78716c;
          font-size: 12px;
          line-height: 1.9;
        }

        .food-hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .food-primary-button,
        .food-secondary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-height: 42px;
          padding: 11px 16px;
          border-radius: 10px;
          text-decoration: none;
          font-size: 11px;
          font-weight: 800;
        }

        .food-primary-button {
          color: #ffffff;
          background: #f97316;
        }

        .food-primary-button:hover {
          background: #ea580c;
        }

        .food-secondary-button {
          border: 1px solid #fed7aa;
          color: #9a3412;
          background: #ffffff;
        }

        .food-hero-art {
          position: relative;
          display: grid;
          width: 30%;
          min-width: 205px;
          min-height: 190px;
          place-items: center;
        }

        .food-hero-circle {
          position: absolute;
          border: 1px solid rgba(249, 115, 22, 0.18);
          border-radius: 50%;
        }

        .food-hero-circle-one {
          width: 205px;
          height: 205px;
        }

        .food-hero-circle-two {
          width: 155px;
          height: 155px;
        }

        .food-plate {
          position: relative;
          z-index: 1;
          display: grid;
          width: 120px;
          height: 120px;
          place-items: center;
          border: 10px solid #ffffff;
          border-radius: 50%;
          background: #fff7ed;
          color: #ea580c;
          box-shadow: 0 12px 35px rgba(154, 52, 18, 0.12);
        }

        .food-floating {
          position: absolute;
          z-index: 2;
          padding: 10px 12px;
          border: 1px solid #ffdfc1;
          border-radius: 10px;
          background: #ffffff;
          color: #c2410c;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.8px;
          box-shadow: 0 5px 15px rgba(154, 52, 18, 0.07);
        }

        .food-floating-one {
          top: 9px;
          right: 0;
        }

        .food-floating-two {
          bottom: 10px;
          left: 0;
        }

        .food-business-panel {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-top: 20px;
          padding: 19px;
          border: 1px solid #eee7e0;
          border-radius: 15px;
          background: #ffffff;
        }

        .food-business-icon {
          display: grid;
          width: 50px;
          height: 50px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 14px;
          background: #fff1e6;
          color: #ea580c;
        }

        .food-business-details {
          flex: 1;
          min-width: 0;
        }

        .food-business-details > span {
          color: #a8a29e;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .food-business-details h2 {
          margin: 6px 0;
          overflow-wrap: anywhere;
          font-size: 15px;
          font-weight: 800;
        }

        .food-business-details p {
          margin: 0;
          color: #a8a29e;
          font-size: 11px;
        }

        .food-status {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          flex-shrink: 0;
          padding: 8px 11px;
          border-radius: 999px;
          font-size: 10px;
          font-weight: 800;
        }

        .food-status > span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }

        .food-status-active {
          background: #dcfce7;
          color: #166534;
        }

        .food-status-pending {
          background: #fef3c7;
          color: #92400e;
        }

        .food-review-notice {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          margin-top: 17px;
          padding: 15px;
          border: 1px solid #fed7aa;
          border-radius: 13px;
          background: #fff7ed;
        }

        .food-notice-icon {
          display: grid;
          width: 37px;
          height: 37px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 11px;
          background: #ffffff;
          color: #ea580c;
        }

        .food-review-notice > div {
          flex: 1;
          min-width: 0;
        }

        .food-review-notice strong {
          display: block;
          margin-bottom: 5px;
          color: #9a3412;
          font-size: 12px;
        }

        .food-review-notice p {
          margin: 0;
          color: #9a3412;
          font-size: 10px;
          line-height: 1.8;
        }

        .food-review-notice a {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          flex-shrink: 0;
          color: #c2410c;
          text-decoration: none;
          font-size: 10px;
          font-weight: 800;
        }

        .food-section-heading {
          margin: 30px 0 17px;
        }

        .food-section-heading h2 {
          margin: 0 0 7px;
          font-size: 17px;
          font-weight: 800;
        }

        .food-section-heading p {
          margin: 0;
          color: #a8a29e;
          font-size: 11px;
        }

        .food-links-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .food-link-card {
          display: flex;
          flex-direction: column;
          min-width: 0;
          min-height: 205px;
          padding: 22px;
          border: 1px solid #eee7e0;
          border-radius: 16px;
          background: #ffffff;
          color: inherit;
          text-decoration: none;
          transition:
            border-color 0.18s ease,
            transform 0.18s ease,
            box-shadow 0.18s ease;
        }

        .food-link-card:hover {
          transform: translateY(-2px);
          border-color: #fed7aa;
          box-shadow: 0 10px 24px rgba(41, 37, 36, 0.05);
        }

        .food-link-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 18px;
        }

        .food-link-icon {
          display: grid;
          width: 48px;
          height: 48px;
          place-items: center;
          border-radius: 14px;
          background: #fff1e6;
          color: #ea580c;
        }

        .food-link-arrow {
          display: grid;
          width: 34px;
          height: 34px;
          place-items: center;
          border: 1px solid #eee7e0;
          border-radius: 10px;
          color: #a8a29e;
        }

        .food-link-card:hover .food-link-arrow {
          border-color: #fed7aa;
          color: #ea580c;
        }

        .food-link-card h3 {
          margin: 0 0 8px;
          font-size: 14px;
          font-weight: 800;
        }

        .food-link-card > p {
          margin: 0;
          color: #a8a29e;
          font-size: 11px;
          line-height: 1.8;
        }

        .food-link-label {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-top: auto;
          padding-top: 17px;
          color: #ea580c;
          font-size: 10px;
          font-weight: 800;
        }

        .food-bottom-panel {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-top: 22px;
          padding: 17px;
          border: 1px solid #eee7e0;
          border-radius: 14px;
          background: #ffffff;
        }

        .food-bottom-icon {
          display: grid;
          width: 42px;
          height: 42px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 13px;
          background: #dcfce7;
          color: #15803d;
        }

        .food-bottom-panel > div {
          flex: 1;
          min-width: 0;
        }

        .food-bottom-panel h3 {
          margin: 0 0 5px;
          font-size: 12px;
          font-weight: 800;
        }

        .food-bottom-panel p {
          margin: 0;
          color: #a8a29e;
          font-size: 10px;
          line-height: 1.7;
        }

        .food-bottom-panel > a {
          flex-shrink: 0;
          color: #ea580c;
          text-decoration: none;
          font-size: 10px;
          font-weight: 800;
        }

        @media (max-width: 900px) {
          .food-hero {
            padding: 25px;
          }
          .food-hero-art {
            min-width: 170px;
          }
          .food-hero-circle-one {
            width: 175px;
            height: 175px;
          }
          .food-hero-circle-two {
            width: 135px;
            height: 135px;
          }
          .food-plate {
            width: 100px;
            height: 100px;
          }
        }

        @media (max-width: 650px) {
          .food-hero-art {
            display: none;
          }
          .food-hero-content {
            width: 100%;
          }
          .food-hero {
            min-height: auto;
            padding: 23px 19px;
            border-radius: 17px;
          }
          .food-hero h1 {
            font-size: 27px;
          }
          .food-business-panel {
            align-items: flex-start;
            flex-wrap: wrap;
            padding: 15px;
          }
          .food-business-details {
            flex-basis: calc(100% - 70px);
          }
          .food-status {
            margin-left: 65px;
          }
          .food-review-notice {
            flex-wrap: wrap;
          }
          .food-review-notice a {
            margin-left: 50px;
          }
          .food-links-grid {
            grid-template-columns: 1fr;
          }
          .food-link-card {
            min-height: 180px;
          }
          .food-bottom-panel {
            align-items: flex-start;
            flex-wrap: wrap;
          }
          .food-bottom-panel > div {
            flex-basis: calc(100% - 60px);
          }
          .food-bottom-panel > a {
            margin-left: 56px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}