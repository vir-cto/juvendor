// "use client";

// import Link from "next/link";
// import { useEffect, useState } from "react";
// import {
//   collection,
//   onSnapshot,
//   query,
//   where,
// } from "firebase/firestore";
// import { db } from "@/lib/firebase/config";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

// type Summary = {
//   products: number;
//   categories: number;
//   inventoryItems: number;
// };

// const quickLinks = [
//   {
//     title: "Manage Products",
//     description: "Add products, update prices, and manage product details.",
//     href: "/mart/products",
//     icon: "📦",
//   },
//   {
//     title: "Product Categories",
//     description: "Organize products into clear, easy-to-browse categories.",
//     href: "/mart/categories",
//     icon: "🗂️",
//   },
//   {
//     title: "Inventory",
//     description: "Track stock quantities and identify low-stock products.",
//     href: "/mart/inventory",
//     icon: "📊",
//   },
// ];

// export default function MartDashboardPage() {
//   const { user, applicationId } = useVendorDashboard();
//   const [summary, setSummary] = useState<Summary>({
//     products: 0,
//     categories: 0,
//     inventoryItems: 0,
//   });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");

//     const createVendorQuery = (collectionName: string) =>
//       query(
//         collection(db, collectionName),
//         where("applicationId", "==", applicationId),
//         where("ownerUid", "==", user.uid)
//       );

//     let products: unknown[] = [];
//     let categories: unknown[] = [];
//     let inventory: unknown[] = [];

//     const updateSummary = () => {
//       setSummary({
//         products: products.length,
//         categories: categories.length,
//         inventoryItems: inventory.length,
//       });
//       setLoading(false);
//     };

//     const handleError = (message: string) => {
//       setError(message);
//       setLoading(false);
//     };

//     const unsubscribeProducts = onSnapshot(
//       createVendorQuery("mart_products"),
//       (snapshot) => {
//         products = snapshot.docs.map((item) => item.data());
//         updateSummary();
//       },
//       () => handleError("Unable to load products. Please check your access and try again.")
//     );

//     const unsubscribeCategories = onSnapshot(
//       createVendorQuery("mart_categories"),
//       (snapshot) => {
//         categories = snapshot.docs.map((item) => item.data());
//         updateSummary();
//       },
//       () => handleError("Unable to load categories. Please check your access and try again.")
//     );

//     const unsubscribeInventory = onSnapshot(
//       createVendorQuery("mart_inventory"),
//       (snapshot) => {
//         inventory = snapshot.docs.map((item) => item.data());
//         updateSummary();
//       },
//       () => handleError("Unable to load inventory. Please check your access and try again.")
//     );

//     return () => {
//       unsubscribeProducts();
//       unsubscribeCategories();
//       unsubscribeInventory();
//     };
//   }, [user?.uid, applicationId]);

//   const stats = [
//     {
//       label: "Total Products",
//       value: summary.products,
//       icon: "📦",
//       color: "#FFF0E5",
//     },
//     {
//       label: "Categories",
//       value: summary.categories,
//       icon: "🗂️",
//       color: "#FFF5D9",
//     },
//     {
//       label: "Inventory Records",
//       value: summary.inventoryItems,
//       icon: "📊",
//       color: "#E8F6EE",
//     },
//   ];

//   return (
//     <main className="mart-page">
//       <style jsx>{`
//         .mart-page {
//           min-height: 100%;
//           padding: 28px;
//           color: #242424;
//           background: #fffaf6;
//         }

//         .header {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           flex-wrap: wrap;
//           gap: 18px;
//           margin-bottom: 28px;
//         }

//         .eyebrow {
//           margin: 0 0 8px;
//           color: #e87519;
//           font-size: 12px;
//           font-weight: 800;
//           letter-spacing: 1.5px;
//           text-transform: uppercase;
//         }

//         h1 {
//           margin: 0;
//           font-size: clamp(25px, 4vw, 34px);
//           font-weight: 800;
//           letter-spacing: -0.8px;
//         }

//         .subtitle {
//           margin: 10px 0 0;
//           color: #777;
//           font-size: 14px;
//           line-height: 1.7;
//         }

//         .primary-button {
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           padding: 12px 18px;
//           border: 0;
//           border-radius: 10px;
//           color: white;
//           background: #f47b20;
//           font-size: 14px;
//           font-weight: 700;
//           text-decoration: none;
//           transition: background 0.2s ease;
//         }

//         .primary-button:hover {
//           background: #d96510;
//         }

//         .stats {
//           display: grid;
//           grid-template-columns: repeat(3, minmax(0, 1fr));
//           gap: 18px;
//           margin-bottom: 32px;
//         }

//         .stat-card {
//           display: flex;
//           align-items: center;
//           gap: 16px;
//           min-width: 0;
//           padding: 22px;
//           border: 1px solid #f1e7df;
//           border-radius: 16px;
//           background: #fff;
//           box-shadow: 0 4px 18px rgba(50, 30, 10, 0.035);
//         }

//         .stat-icon {
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           width: 52px;
//           height: 52px;
//           flex-shrink: 0;
//           border-radius: 14px;
//           font-size: 24px;
//         }

//         .stat-label {
//           margin: 0 0 7px;
//           color: #777;
//           font-size: 13px;
//         }

//         .stat-value {
//           margin: 0;
//           font-size: 28px;
//           font-weight: 800;
//         }

//         .section-title {
//           margin: 0 0 6px;
//           font-size: 20px;
//           font-weight: 800;
//         }

//         .section-description {
//           margin: 0 0 18px;
//           color: #777;
//           font-size: 14px;
//           line-height: 1.6;
//         }

//         .quick-links {
//           display: grid;
//           grid-template-columns: repeat(3, minmax(0, 1fr));
//           gap: 18px;
//         }

//         .quick-card {
//           display: flex;
//           flex-direction: column;
//           align-items: flex-start;
//           min-height: 220px;
//           padding: 22px;
//           border: 1px solid #f1e7df;
//           border-radius: 16px;
//           color: inherit;
//           background: #fff;
//           text-decoration: none;
//           box-shadow: 0 4px 18px rgba(50, 30, 10, 0.035);
//           transition:
//             transform 0.2s ease,
//             border-color 0.2s ease,
//             box-shadow 0.2s ease;
//         }

//         .quick-card:hover {
//           transform: translateY(-3px);
//           border-color: #f4b17e;
//           box-shadow: 0 10px 25px rgba(50, 30, 10, 0.07);
//         }

//         .quick-icon {
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           width: 48px;
//           height: 48px;
//           margin-bottom: 18px;
//           border-radius: 13px;
//           background: #fff0e5;
//           font-size: 23px;
//         }

//         .quick-title {
//           margin: 0 0 9px;
//           font-size: 17px;
//           font-weight: 800;
//         }

//         .quick-description {
//           margin: 0;
//           color: #777;
//           font-size: 13px;
//           line-height: 1.7;
//         }

//         .card-footer {
//           display: flex;
//           align-items: center;
//           gap: 6px;
//           margin-top: auto;
//           padding-top: 20px;
//           color: #e87519;
//           font-size: 13px;
//           font-weight: 800;
//         }

//         .message {
//           margin-bottom: 20px;
//           padding: 14px 16px;
//           border-radius: 10px;
//           font-size: 13px;
//           line-height: 1.6;
//         }

//         .error {
//           border: 1px solid #f3c3c3;
//           color: #9c2525;
//           background: #fff0f0;
//         }

//         .loading {
//           color: #777;
//           font-size: 14px;
//         }

//         @media (max-width: 900px) {
//           .stats,
//           .quick-links {
//             grid-template-columns: repeat(2, minmax(0, 1fr));
//           }
//         }

//         @media (max-width: 600px) {
//           .mart-page {
//             padding: 18px;
//           }

//           .stats,
//           .quick-links {
//             grid-template-columns: 1fr;
//           }

//           .stat-card {
//             padding: 18px;
//           }

//           .quick-card {
//             min-height: 190px;
//           }
//         }
//       `}</style>

//       <header className="header">
//         <div>
//           <p className="eyebrow">JUONE Vendor Portal</p>
//           <h1>MART Dashboard</h1>
//           <p className="subtitle">
//             Manage your products, categories, and stock from one place.
//           </p>
//         </div>

//         <Link href="/mart/products" className="primary-button">
//           + Add Product
//         </Link>
//       </header>

//       {error && <div className="message error">{error}</div>}

//       <section className="stats" aria-label="MART summary">
//         {stats.map((stat) => (
//           <article className="stat-card" key={stat.label}>
//             <div className="stat-icon" style={{ background: stat.color }}>
//               {stat.icon}
//             </div>
//             <div>
//               <p className="stat-label">{stat.label}</p>
//               <p className="stat-value">
//                 {loading ? "—" : stat.value.toLocaleString("en-IN")}
//               </p>
//             </div>
//           </article>
//         ))}
//       </section>

//       <section>
//         <h2 className="section-title">Manage your store</h2>
//         <p className="section-description">
//           Choose a section to manage your MART catalog and inventory.
//         </p>

//         <div className="quick-links">
//           {quickLinks.map((item) => (
//             <Link href={item.href} className="quick-card" key={item.href}>
//               <div className="quick-icon">{item.icon}</div>
//               <h3 className="quick-title">{item.title}</h3>
//               <p className="quick-description">{item.description}</p>
//               <div className="card-footer">
//                 Open section <span aria-hidden="true">→</span>
//               </div>
//             </Link>
//           ))}
//         </div>
//       </section>

//       {!user && (
//         <p className="subtitle">
//           Sign in to view the data for your vendor application.
//         </p>
//       )}
//     </main>
//   );
// }






// "use client";

// import Link from "next/link";
// import { useEffect, useState } from "react";
// import {
//   collection,
//   onSnapshot,
//   query,
//   where,
// } from "firebase/firestore";
// import { db } from "@/lib/firebase/config";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
// import { CategoryService } from "@/lib/services/CategoryService";
// type Summary = {
//   products: number;
//   categories: number;
//   inventoryItems: number;
//   lowStock: number;
// };

// const quickLinks = [
//   {
//     title: "Manage Products",
//     description: "Add products, set MRP, selling price, discount, brand and pack size.",
//     href: "/mart/products",
//     icon: "📦",
//   },
//   {
//     title: "Product Categories",
//     description: "Organize grocery items into clear categories for customers.",
//     href: "/mart/categories",
//     icon: "🗂️",
//   },
//   {
//     title: "Inventory",
//     description: "Track live stock, low-stock warnings and out-of-stock items.",
//     href: "/mart/inventory",
//     icon: "📊",
//   },
// ];

// export default function MartDashboardPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [summary, setSummary] = useState<Summary>({
//     products: 0,
//     categories: 0,
//     inventoryItems: 0,
//     lowStock: 0,
//   });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");

//     const createVendorQuery = (collectionName: string) =>
//       query(
//         collection(db, collectionName),
//         where("applicationId", "==", applicationId),
//         where("ownerUid", "==", user.uid)
//       );

//     let productsCount = 0;
//     let categoriesCount = 0;
//     let inventoryCount = 0;
//     let lowStockCount = 0;

//     const updateSummary = () => {
//       setSummary({
//         products: productsCount,
//         categories: categoriesCount,
//         inventoryItems: inventoryCount,
//         lowStock: lowStockCount,
//       });
//       setLoading(false);
//     };

//     const handleError = (message: string) => {
//       setError(message);
//       setLoading(false);
//     };

//     const unsubscribeProducts = onSnapshot(
//       createVendorQuery("mart_products"),
//       (snapshot) => {
//         productsCount = snapshot.size;
//         updateSummary();
//       },
//       () =>
//         handleError(
//           "Unable to load products. Please check your access and try again."
//         )
//     );

//     const unsubscribeCategories = onSnapshot(
//       createVendorQuery("mart_categories"),
//       (snapshot) => {
//         categoriesCount = snapshot.size;
//         updateSummary();
//       },
//       () =>
//         handleError(
//           "Unable to load categories. Please check your access and try again."
//         )
//     );

//     const unsubscribeInventory = onSnapshot(
//       createVendorQuery("mart_inventory"),
//       (snapshot) => {
//         inventoryCount = snapshot.size;
//         lowStockCount = snapshot.docs.filter((doc) => {
//           const data = doc.data();
//           const qty =
//             typeof data.quantity === "number" ? data.quantity : 0;
//           return qty > 0 && qty <= 5;
//         }).length;
//         updateSummary();
//       },
//       () =>
//         handleError(
//           "Unable to load inventory. Please check your access and try again."
//         )
//     );

//     return () => {
//       unsubscribeProducts();
//       unsubscribeCategories();
//       unsubscribeInventory();
//     };
//   }, [user?.uid, applicationId]);

//   const stats = [
//     {
//       label: "Total Products",
//       value: summary.products,
//       icon: "📦",
//       color: "#FFF0E5",
//     },
//     {
//       label: "Categories",
//       value: summary.categories,
//       icon: "🗂️",
//       color: "#FFF5D9",
//     },
//     {
//       label: "Inventory Records",
//       value: summary.inventoryItems,
//       icon: "📊",
//       color: "#E8F6EE",
//     },
//     {
//       label: "Low Stock",
//       value: summary.lowStock,
//       icon: "⚠️",
//       color: "#FFF0F0",
//     },
//   ];

//   return (
//     <main className="mart-page">
//       <style jsx>{`
//         .mart-page {
//           min-height: 100%;
//           padding: 28px;
//           color: #242424;
//           background: #fffaf6;
//         }

//         .header {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           flex-wrap: wrap;
//           gap: 18px;
//           margin-bottom: 28px;
//         }

//         .eyebrow {
//           margin: 0 0 8px;
//           color: #e87519;
//           font-size: 12px;
//           font-weight: 800;
//           letter-spacing: 1.5px;
//           text-transform: uppercase;
//         }

//         h1 {
//           margin: 0;
//           font-size: clamp(25px, 4vw, 34px);
//           font-weight: 800;
//           letter-spacing: -0.8px;
//         }

//         .subtitle {
//           margin: 10px 0 0;
//           color: #777;
//           font-size: 14px;
//           line-height: 1.7;
//         }

//         .primary-button {
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           padding: 12px 18px;
//           border: 0;
//           border-radius: 10px;
//           color: white;
//           background: #f47b20;
//           font-size: 14px;
//           font-weight: 700;
//           text-decoration: none;
//           transition: background 0.2s ease;
//         }

//         .primary-button:hover {
//           background: #d96510;
//         }

//         .stats {
//           display: grid;
//           grid-template-columns: repeat(4, minmax(0, 1fr));
//           gap: 18px;
//           margin-bottom: 32px;
//         }

//         .stat-card {
//           display: flex;
//           align-items: center;
//           gap: 16px;
//           min-width: 0;
//           padding: 22px;
//           border: 1px solid #f1e7df;
//           border-radius: 16px;
//           background: #fff;
//           box-shadow: 0 4px 18px rgba(50, 30, 10, 0.035);
//         }

//         .stat-icon {
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           width: 52px;
//           height: 52px;
//           flex-shrink: 0;
//           border-radius: 14px;
//           font-size: 24px;
//         }

//         .stat-label {
//           margin: 0 0 7px;
//           color: #777;
//           font-size: 13px;
//         }

//         .stat-value {
//           margin: 0;
//           font-size: 28px;
//           font-weight: 800;
//         }

//         .section-title {
//           margin: 0 0 6px;
//           font-size: 20px;
//           font-weight: 800;
//         }

//         .section-description {
//           margin: 0 0 18px;
//           color: #777;
//           font-size: 14px;
//           line-height: 1.6;
//         }

//         .quick-links {
//           display: grid;
//           grid-template-columns: repeat(3, minmax(0, 1fr));
//           gap: 18px;
//         }

//         .quick-card {
//           display: flex;
//           flex-direction: column;
//           align-items: flex-start;
//           min-height: 220px;
//           padding: 22px;
//           border: 1px solid #f1e7df;
//           border-radius: 16px;
//           color: inherit;
//           background: #fff;
//           text-decoration: none;
//           box-shadow: 0 4px 18px rgba(50, 30, 10, 0.035);
//           transition:
//             transform 0.2s ease,
//             border-color 0.2s ease,
//             box-shadow 0.2s ease;
//         }

//         .quick-card:hover {
//           transform: translateY(-3px);
//           border-color: #f4b17e;
//           box-shadow: 0 10px 25px rgba(50, 30, 10, 0.07);
//         }

//         .quick-icon {
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           width: 48px;
//           height: 48px;
//           margin-bottom: 18px;
//           border-radius: 13px;
//           background: #fff0e5;
//           font-size: 23px;
//         }

//         .quick-title {
//           margin: 0 0 9px;
//           font-size: 17px;
//           font-weight: 800;
//         }

//         .quick-description {
//           margin: 0;
//           color: #777;
//           font-size: 13px;
//           line-height: 1.7;
//         }

//         .card-footer {
//           display: flex;
//           align-items: center;
//           gap: 6px;
//           margin-top: auto;
//           padding-top: 20px;
//           color: #e87519;
//           font-size: 13px;
//           font-weight: 800;
//         }

//         .message {
//           margin-bottom: 20px;
//           padding: 14px 16px;
//           border-radius: 10px;
//           font-size: 13px;
//           line-height: 1.6;
//         }

//         .error {
//           border: 1px solid #f3c3c3;
//           color: #9c2525;
//           background: #fff0f0;
//         }

//         @media (max-width: 1100px) {
//           .stats {
//             grid-template-columns: repeat(2, minmax(0, 1fr));
//           }
//         }

//         @media (max-width: 900px) {
//           .quick-links {
//             grid-template-columns: repeat(2, minmax(0, 1fr));
//           }
//         }

//         @media (max-width: 600px) {
//           .mart-page {
//             padding: 18px;
//           }

//           .stats,
//           .quick-links {
//             grid-template-columns: 1fr;
//           }

//           .stat-card {
//             padding: 18px;
//           }

//           .quick-card {
//             min-height: 190px;
//           }
//         }
//       `}</style>

//       <header className="header">
//         <div>
//           <p className="eyebrow">JUONE Vendor Portal</p>
//           <h1>MART Dashboard</h1>
//           <p className="subtitle">
//             Manage your grocery products, categories and live stock from one
//             place.
//           </p>
//         </div>

//         <Link href="/mart/products" className="primary-button">
//           + Add Product
//         </Link>
//       </header>

//       {error && <div className="message error">{error}</div>}

//       <section className="stats" aria-label="MART summary">
//         {stats.map((stat) => (
//           <article className="stat-card" key={stat.label}>
//             <div
//               className="stat-icon"
//               style={{ background: stat.color }}
//             >
//               {stat.icon}
//             </div>
//             <div>
//               <p className="stat-label">{stat.label}</p>
//               <p className="stat-value">
//                 {loading ? "—" : stat.value.toLocaleString("en-IN")}
//               </p>
//             </div>
//           </article>
//         ))}
//       </section>

//       <section>
//         <h2 className="section-title">Manage your store</h2>
//         <p className="section-description">
//           Choose a section to manage your MART catalog and inventory.
//         </p>

//         <div className="quick-links">
//           {quickLinks.map((item) => (
//             <Link
//               href={item.href}
//               className="quick-card"
//               key={item.href}
//             >
//               <div className="quick-icon">{item.icon}</div>
//               <h3 className="quick-title">{item.title}</h3>
//               <p className="quick-description">{item.description}</p>
//               <div className="card-footer">
//                 Open section <span aria-hidden="true">→</span>
//               </div>
//             </Link>
//           ))}
//         </div>
//       </section>
//     </main>
//   );
// }




















"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
import { CategoryService } from "@/lib/services/CategoryService";

type Summary = {
  products: number;
  categories: number;
  inventoryItems: number;
  lowStock: number;
};

const quickLinks = [
  {
    title: "Manage Products",
    description:
      "Add products, set MRP, selling price, discount, brand and pack size.",
    href: "/mart/products",
    icon: "📦",
    color: "orange",
  },
  {
    title: "Product Categories",
    description:
      "View the product categories managed by JuERP for your store.",
    href: "/mart/categories",
    icon: "🗂️",
    color: "blue",
  },
  {
    title: "Inventory",
    description:
      "Track live stock, low-stock warnings and out-of-stock items.",
    href: "/mart/inventory",
    icon: "📊",
    color: "green",
  },
];

export default function MartDashboardPage() {
  const { user, applicationId } = useVendorDashboard();

  const [summary, setSummary] = useState<Summary>({
    products: 0,
    categories: 0,
    inventoryItems: 0,
    lowStock: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const createVendorQuery = (collectionName: string) =>
      query(
        collection(db, collectionName),
        where("applicationId", "==", applicationId),
        where("ownerUid", "==", user.uid)
      );

    let cancelled = false;
    let productsCount = 0;
    let categoriesCount = 0;
    let inventoryCount = 0;
    let lowStockCount = 0;

    const updateSummary = () => {
      setSummary({
        products: productsCount,
        categories: categoriesCount,
        inventoryItems: inventoryCount,
        lowStock: lowStockCount,
      });
      setLoading(false);
    };

    const handleError = (message: string) => {
      setError(message);
      setLoading(false);
    };

    const unsubscribeProducts = onSnapshot(
      createVendorQuery("mart_products"),
      (snapshot) => {
        productsCount = snapshot.size;
        updateSummary();
      },
      () =>
        handleError(
          "Unable to load products. Please check your access and try again."
        )
    );

    // Categories are managed by JuERP and loaded through the categories API.
    CategoryService.getMainCategories("MART")
      .then((list) => {
        if (cancelled) return;
        categoriesCount = list.length;
        updateSummary();
      })
      .catch((caughtError) => {
        console.error("Unable to load categories:", caughtError);
        if (cancelled) return;
        categoriesCount = 0;
        updateSummary();
      });

    const unsubscribeInventory = onSnapshot(
      createVendorQuery("mart_inventory"),
      (snapshot) => {
        inventoryCount = snapshot.size;
        lowStockCount = snapshot.docs.filter((doc) => {
          const data = doc.data();
          const qty =
            typeof data.quantity === "number" ? data.quantity : 0;
          return qty > 0 && qty <= 5;
        }).length;
        updateSummary();
      },
      () =>
        handleError(
          "Unable to load inventory. Please check your access and try again."
        )
    );

    return () => {
      cancelled = true;
      unsubscribeProducts();
      unsubscribeInventory();
    };
  }, [user?.uid, applicationId]);

  const stats = [
    {
      label: "Total Products",
      value: summary.products,
      icon: "📦",
      color: "orange",
    },
    {
      label: "Categories",
      value: summary.categories,
      icon: "🗂️",
      color: "blue",
    },
    {
      label: "Inventory Records",
      value: summary.inventoryItems,
      icon: "📊",
      color: "green",
    },
    {
      label: "Low Stock",
      value: summary.lowStock,
      icon: "⚠️",
      color: "red",
    },
  ];

  return (
    <main className="mart-page">
      <style jsx>{`
        .mart-page {
          min-height: 100%;
          padding: 28px;
          color: #17243a;
          background: #f5f7fb;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 18px;
          margin-bottom: 25px;
        }

        .eyebrow {
          margin: 0 0 7px;
          color: #f47719;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        h1 {
          margin: 0;
          color: #07152d;
          font-size: clamp(25px, 4vw, 34px);
          font-weight: 800;
          letter-spacing: -0.8px;
        }

        .subtitle {
          margin: 9px 0 0;
          color: #718096;
          font-size: 14px;
          line-height: 1.7;
        }

        .primary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 12px 19px;
          border: 0;
          border-radius: 9px;
          color: white;
          background: #f47719;
          font-size: 13px;
          font-weight: 800;
          text-decoration: none;
          transition: background 0.2s ease;
        }

        .primary-button:hover {
          background: #dc650d;
        }

        .banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 25px;
          padding: 29px 30px;
          border-radius: 17px;
          color: white;
          background: linear-gradient(115deg, #07152d, #163761);
          box-shadow: 0 8px 24px rgba(7, 21, 45, 0.12);
        }

        .banner-label {
          color: #ffad69;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.6px;
        }

        .banner-title {
          margin: 10px 0;
          font-size: clamp(21px, 3vw, 27px);
          font-weight: 800;
        }

        .banner-title span {
          color: #ff922e;
        }

        .banner-text {
          max-width: 620px;
          margin: 0;
          color: #d7e1ef;
          font-size: 13px;
          line-height: 1.8;
        }

        .banner-icon {
          display: grid;
          place-items: center;
          width: 82px;
          height: 82px;
          flex-shrink: 0;
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 20px;
          background: rgba(255, 255, 255, 0.1);
          font-size: 39px;
        }

        .stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 31px;
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: 15px;
          min-width: 0;
          padding: 20px;
          border: 1px solid #e8edf4;
          border-radius: 14px;
          background: white;
          box-shadow: 0 4px 15px rgba(7, 21, 45, 0.035);
        }

        .stat-icon {
          display: grid;
          place-items: center;
          width: 49px;
          height: 49px;
          flex-shrink: 0;
          border-radius: 13px;
          font-size: 23px;
        }

        .orange { background: #fff0e4; }
        .blue { background: #e9f1ff; }
        .green { background: #e8f8ef; }
        .red { background: #fff0f0; }

        .stat-label {
          margin: 0 0 7px;
          color: #718096;
          font-size: 12px;
          font-weight: 600;
        }

        .stat-value {
          margin: 0;
          color: #07152d;
          font-size: 28px;
          font-weight: 800;
        }

        .section-heading {
          margin-bottom: 17px;
        }

        .section-title {
          margin: 0 0 6px;
          color: #07152d;
          font-size: 19px;
          font-weight: 800;
        }

        .section-description {
          margin: 0;
          color: #8490a1;
          font-size: 13px;
          line-height: 1.7;
        }

        .quick-links {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }

        .quick-card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          min-width: 0;
          min-height: 220px;
          padding: 22px;
          border: 1px solid #e8edf4;
          border-radius: 14px;
          color: inherit;
          background: white;
          text-decoration: none;
          box-shadow: 0 4px 15px rgba(7, 21, 45, 0.035);
          transition:
            transform 0.2s ease,
            border-color 0.2s ease,
            box-shadow 0.2s ease;
        }

        .quick-card:hover {
          transform: translateY(-3px);
          border-color: #f47719;
          box-shadow: 0 10px 25px rgba(7, 21, 45, 0.07);
        }

        .quick-icon {
          display: grid;
          place-items: center;
          width: 49px;
          height: 49px;
          margin-bottom: 17px;
          border-radius: 13px;
          font-size: 23px;
        }

        .quick-title {
          margin: 0 0 9px;
          color: #14243c;
          font-size: 16px;
          font-weight: 800;
        }

        .quick-description {
          margin: 0;
          color: #8490a1;
          font-size: 12px;
          line-height: 1.7;
        }

        .card-footer {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: auto;
          padding-top: 20px;
          color: #f47719;
          font-size: 12px;
          font-weight: 800;
        }

        .message {
          margin-bottom: 20px;
          padding: 14px 16px;
          border-radius: 10px;
          font-size: 13px;
          line-height: 1.6;
        }

        .error {
          border: 1px solid #f3c3c3;
          color: #9c2525;
          background: #fff0f0;
        }

        @media (max-width: 1100px) {
          .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .quick-links {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .mart-page {
            padding: 17px;
          }

          .stats,
          .quick-links {
            grid-template-columns: 1fr;
          }

          .stat-card {
            padding: 17px;
          }

          .quick-card {
            min-height: 190px;
          }

          .banner {
            flex-direction: column;
            align-items: flex-start;
            padding: 23px;
          }

          .banner-icon {
            width: 60px;
            height: 60px;
            font-size: 29px;
          }

          .primary-button {
            width: 100%;
          }
        }
      `}</style>

      <header className="header">
        <div>
          <p className="eyebrow">JUONE Vendor Portal</p>
          <h1>MART Dashboard</h1>
          <p className="subtitle">
            Manage your grocery products, categories and live stock from one
            place.
          </p>
        </div>

        <Link href="/mart/products" className="primary-button">
          + Add Product
        </Link>
      </header>

      {error && <div className="message error">{error}</div>}

      <section className="banner">
        <div>
          <div className="banner-label">MART STORE MANAGEMENT</div>
          <h2 className="banner-title">
            Manage your <span>store</span> with ease
          </h2>
          <p className="banner-text">
            Keep your product catalog, categories and inventory organised.
            Monitor your store activity and manage your products from one
            convenient workspace.
          </p>
        </div>

        <div className="banner-icon">🛒</div>
      </section>

      <section className="stats" aria-label="MART summary">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.label}>
            <div className={`stat-icon ${stat.color}`}>
              {stat.icon}
            </div>
            <div>
              <p className="stat-label">{stat.label}</p>
              <p className="stat-value">
                {loading ? "—" : stat.value.toLocaleString("en-IN")}
              </p>
            </div>
          </article>
        ))}
      </section>

      <section>
        <div className="section-heading">
          <h2 className="section-title">Manage Your Store</h2>
          <p className="section-description">
            Choose a section to manage your MART catalog and inventory.
          </p>
        </div>

        <div className="quick-links">
          {quickLinks.map((item) => (
            <Link
              href={item.href}
              className="quick-card"
              key={item.href}
            >
              <div className={`quick-icon ${item.color}`}>
                {item.icon}
              </div>

              <h3 className="quick-title">{item.title}</h3>
              <p className="quick-description">{item.description}</p>

              <div className="card-footer">
                Open section <span aria-hidden="true">→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
