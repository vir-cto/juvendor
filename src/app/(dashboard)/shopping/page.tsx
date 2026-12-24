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

// const sections = [
//   {
//     title: "Manage Products",
//     description: "Add products, update prices, and maintain product information.",
//     href: "/shopping/products",
//     icon: "🛍️",
//   },
//   {
//     title: "Product Categories",
//     description: "Organize your catalog into clear, searchable categories.",
//     href: "/shopping/categories",
//     icon: "🗂️",
//   },
//   {
//     title: "Inventory",
//     description: "Track quantities, stock availability, and low-stock items.",
//     href: "/shopping/inventory",
//     icon: "📊",
//   },
// ];

// export default function ShoppingDashboardPage() {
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

//     let productsCount = 0;
//     let categoriesCount = 0;
//     let inventoryCount = 0;
//     let productsLoaded = false;
//     let categoriesLoaded = false;
//     let inventoryLoaded = false;

//     const updateSummary = () => {
//       setSummary({
//         products: productsCount,
//         categories: categoriesCount,
//         inventoryItems: inventoryCount,
//       });

//       if (productsLoaded && categoriesLoaded && inventoryLoaded) {
//         setLoading(false);
//       }
//     };

//     const vendorQuery = (collectionName: string) =>
//       query(
//         collection(db, collectionName),
//         where("applicationId", "==", applicationId),
//         where("ownerUid", "==", user.uid)
//       );

//     const handleError = (message: string) => {
//       setError(message);
//       setLoading(false);
//     };

//     const unsubscribeProducts = onSnapshot(
//       vendorQuery("shopping_products"),
//       (snapshot) => {
//         productsCount = snapshot.size;
//         productsLoaded = true;
//         updateSummary();
//       },
//       () => handleError("Unable to load products. Check your access permissions.")
//     );

//     const unsubscribeCategories = onSnapshot(
//       vendorQuery("shopping_categories"),
//       (snapshot) => {
//         categoriesCount = snapshot.size;
//         categoriesLoaded = true;
//         updateSummary();
//       },
//       () => handleError("Unable to load product categories.")
//     );

//     const unsubscribeInventory = onSnapshot(
//       vendorQuery("shopping_inventory"),
//       (snapshot) => {
//         inventoryCount = snapshot.size;
//         inventoryLoaded = true;
//         updateSummary();
//       },
//       () => handleError("Unable to load inventory records.")
//     );

//     return () => {
//       unsubscribeProducts();
//       unsubscribeCategories();
//       unsubscribeInventory();
//     };
//   }, [user?.uid, applicationId]);

//   const stats = [
//     {
//       label: "Products",
//       value: summary.products,
//       icon: "🛍️",
//       background: "#FFF0E5",
//     },
//     {
//       label: "Categories",
//       value: summary.categories,
//       icon: "🗂️",
//       background: "#FFF5D9",
//     },
//     {
//       label: "Inventory Records",
//       value: summary.inventoryItems,
//       icon: "📊",
//       background: "#E8F6EE",
//     },
//   ];

//   return (
//     <main className="shopping-dashboard">
//       <style jsx>{`
//         .shopping-dashboard {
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
//           border-radius: 10px;
//           color: #fff;
//           background: #f47b20;
//           font-size: 14px;
//           font-weight: 800;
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

//         .section-grid {
//           display: grid;
//           grid-template-columns: repeat(3, minmax(0, 1fr));
//           gap: 18px;
//         }

//         .section-card {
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

//         .section-card:hover {
//           transform: translateY(-3px);
//           border-color: #f4b17e;
//           box-shadow: 0 10px 25px rgba(50, 30, 10, 0.07);
//         }

//         .section-icon {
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

//         .section-card h3 {
//           margin: 0 0 9px;
//           font-size: 17px;
//           font-weight: 800;
//         }

//         .section-card p {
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

//         @media (max-width: 900px) {
//           .stats,
//           .section-grid {
//             grid-template-columns: repeat(2, minmax(0, 1fr));
//           }
//         }

//         @media (max-width: 600px) {
//           .shopping-dashboard {
//             padding: 18px;
//           }

//           .stats,
//           .section-grid {
//             grid-template-columns: 1fr;
//           }

//           .stat-card,
//           .section-card {
//             padding: 18px;
//           }
//         }
//       `}</style>

//       <header className="header">
//         <div>
//           <p className="eyebrow">JUONE Vendor Portal</p>
//           <h1>Shopping Dashboard</h1>
//           <p className="subtitle">
//             Manage your shopping products, categories, and stock.
//           </p>
//         </div>

//         <Link href="/shopping/products" className="primary-button">
//           + Add Product
//         </Link>
//       </header>

//       {error && <div className="message error">{error}</div>}

//       <section className="stats" aria-label="Shopping summary">
//         {stats.map((stat) => (
//           <article className="stat-card" key={stat.label}>
//             <div
//               className="stat-icon"
//               style={{ background: stat.background }}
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
//         <h2 className="section-title">Manage your shopping store</h2>
//         <p className="section-description">
//           Choose a section to maintain your product catalog and inventory.
//         </p>

//         <div className="section-grid">
//           {sections.map((section) => (
//             <Link
//               href={section.href}
//               className="section-card"
//               key={section.href}
//             >
//               <div className="section-icon">{section.icon}</div>
//               <h3>{section.title}</h3>
//               <p>{section.description}</p>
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

const sections = [
  {
    title: "Manage Products",
    description:
      "Add and manage products, brands, variants, prices and product images.",
    href: "/shopping/products",
    icon: "🛍️",
    number: "01",
  },
  {
    title: "Product Categories",
    description:
      "Organize your catalog into clear and searchable product categories.",
    href: "/shopping/categories",
    icon: "🗂️",
    number: "02",
  },
  {
    title: "Inventory",
    description:
      "Monitor SKU-level stock, product availability and low-stock alerts.",
    href: "/shopping/inventory",
    icon: "📦",
    number: "03",
  },
];

export default function ShoppingDashboardPage() {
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

    let productsCount = 0;
    let categoriesCount = 0;
    let inventoryCount = 0;
    let lowStockCount = 0;

    let productsLoaded = false;
    let categoriesLoaded = false;
    let inventoryLoaded = false;
    let cancelled = false;

    const updateSummary = () => {
      if (cancelled) return;

      setSummary({
        products: productsCount,
        categories: categoriesCount,
        inventoryItems: inventoryCount,
        lowStock: lowStockCount,
      });

      if (productsLoaded && categoriesLoaded && inventoryLoaded) {
        setLoading(false);
      }
    };

    const vendorQuery = (collectionName: string) =>
      query(
        collection(db, collectionName),
        where("applicationId", "==", applicationId),
        where("ownerUid", "==", user.uid)
      );

    const handleError = (message: string) => {
      if (cancelled) return;
      setError(message);
      setLoading(false);
    };

    const unsubscribeProducts = onSnapshot(
      vendorQuery("shopping_products"),
      (snapshot) => {
        productsCount = snapshot.size;
        productsLoaded = true;
        updateSummary();
      },
      () =>
        handleError(
          "Unable to load products. Check your access permissions."
        )
    );

    CategoryService.getMainCategories("SHOPPING")
      .then((list) => {
        if (cancelled) return;

        categoriesCount = list.length;
        categoriesLoaded = true;
        updateSummary();
      })
      .catch((caughtError) => {
        console.error("Unable to load categories:", caughtError);

        if (cancelled) return;

        categoriesCount = 0;
        categoriesLoaded = true;
        updateSummary();
      });

    const unsubscribeInventory = onSnapshot(
      vendorQuery("shopping_inventory"),
      (snapshot) => {
        inventoryCount = snapshot.size;

        lowStockCount = snapshot.docs.filter((item) => {
          const data = item.data();

          const qty =
            typeof data.quantity === "number" ? data.quantity : 0;

          const threshold =
            typeof data.lowStockThreshold === "number"
              ? data.lowStockThreshold
              : 5;

          return qty > 0 && qty <= threshold;
        }).length;

        inventoryLoaded = true;
        updateSummary();
      },
      () => handleError("Unable to load inventory records.")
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
      icon: "🛍️",
      color: "#FFF0E5",
      accent: "#F47719",
    },
    {
      label: "Categories",
      value: summary.categories,
      icon: "🗂️",
      color: "#EEF2FF",
      accent: "#5369B5",
    },
    {
      label: "Inventory Records",
      value: summary.inventoryItems,
      icon: "📦",
      color: "#E8F6EE",
      accent: "#218653",
    },
    {
      label: "Low Stock Items",
      value: summary.lowStock,
      icon: "⚠️",
      color: "#FFF0F0",
      accent: "#D94B4B",
    },
  ];

  return (
    <main className="shopping-dashboard">
      <style jsx>{`
        .shopping-dashboard {
          width: 100%;
          min-height: 100%;
          padding: 28px;
          color: #17243a;
          background: #f7f9fc;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 20px;
          margin-bottom: 28px;
        }

        .eyebrow {
          margin: 0 0 8px;
          color: #f47719;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .header h1 {
          margin: 0;
          color: #07152d;
          font-size: clamp(25px, 4vw, 32px);
          font-weight: 800;
          letter-spacing: -0.7px;
        }

        .subtitle {
          margin: 9px 0 0;
          color: #718096;
          font-size: 14px;
          line-height: 1.7;
          max-width: 600px;
        }

        .primary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px 19px;
          border-radius: 10px;
          color: #fff;
          background: #f47719;
          font-size: 13px;
          font-weight: 800;
          text-decoration: none;
          transition: background 0.2s, transform 0.2s;
        }

        .primary-button:hover {
          background: #dc650d;
          transform: translateY(-2px);
        }

        .welcome-banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          overflow: hidden;
          position: relative;
          margin-bottom: 25px;
          padding: 27px 30px;
          border-radius: 17px;
          color: white;
          background: linear-gradient(115deg, #07152d, #173b66);
        }

        .welcome-banner::after {
          content: "";
          position: absolute;
          width: 190px;
          height: 190px;
          right: -45px;
          top: -100px;
          border: 28px solid rgba(255, 255, 255, 0.05);
          border-radius: 50%;
        }

        .banner-content {
          position: relative;
          z-index: 1;
        }

        .banner-label {
          color: #ffb476;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          margin-bottom: 9px;
        }

        .banner-title {
          margin: 0 0 7px;
          font-size: 21px;
          font-weight: 800;
        }

        .banner-description {
          margin: 0;
          color: #d1ddec;
          font-size: 13px;
          line-height: 1.7;
        }

        .banner-icon {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 76px;
          height: 76px;
          flex-shrink: 0;
          border-radius: 20px;
          background: rgba(244, 119, 25, 0.17);
          font-size: 38px;
        }

        .stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 17px;
          margin-bottom: 32px;
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: 14px;
          min-width: 0;
          padding: 20px;
          border: 1px solid #e8edf4;
          border-radius: 15px;
          background: #fff;
          box-shadow: 0 4px 15px rgba(15, 35, 65, 0.035);
        }

        .stat-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 49px;
          height: 49px;
          flex-shrink: 0;
          border-radius: 14px;
          font-size: 22px;
        }

        .stat-label {
          margin: 0 0 7px;
          color: #7b8798;
          font-size: 12px;
          font-weight: 600;
        }

        .stat-value {
          margin: 0;
          color: #07152d;
          font-size: 25px;
          font-weight: 800;
        }

        .section-header {
          margin-bottom: 18px;
        }

        .section-title {
          margin: 0 0 6px;
          color: #10213b;
          font-size: 19px;
          font-weight: 800;
        }

        .section-description {
          margin: 0;
          color: #8290a2;
          font-size: 13px;
          line-height: 1.6;
        }

        .section-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
        }

        .section-card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          min-width: 0;
          min-height: 230px;
          padding: 23px;
          border: 1px solid #e8edf4;
          border-radius: 16px;
          color: inherit;
          background: white;
          text-decoration: none;
          box-shadow: 0 4px 15px rgba(15, 35, 65, 0.035);
          transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s;
        }

        .section-card:hover {
          transform: translateY(-4px);
          border-color: #f5b47f;
          box-shadow: 0 12px 25px rgba(15, 35, 65, 0.08);
        }

        .card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          margin-bottom: 19px;
        }

        .section-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 49px;
          height: 49px;
          border-radius: 14px;
          background: #fff0e5;
          font-size: 23px;
        }

        .card-number {
          color: #c5cdd8;
          font-size: 12px;
          font-weight: 800;
        }

        .section-card h3 {
          margin: 0 0 9px;
          color: #14243d;
          font-size: 16px;
          font-weight: 800;
        }

        .section-card p {
          margin: 0;
          color: #8290a2;
          font-size: 13px;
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
          padding: 13px 16px;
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

          .section-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .shopping-dashboard {
            padding: 18px;
          }

          .welcome-banner {
            padding: 22px 19px;
          }

          .banner-title {
            font-size: 18px;
          }

          .banner-icon {
            width: 55px;
            height: 55px;
            font-size: 27px;
          }

          .stats,
          .section-grid {
            grid-template-columns: 1fr;
            gap: 13px;
          }

          .stat-card,
          .section-card {
            padding: 18px;
          }

          .stat-value {
            font-size: 23px;
          }

          .primary-button {
            width: 100%;
          }
        }

        @media (max-width: 380px) {
          .banner-icon {
            display: none;
          }
        }
      `}</style>

      <header className="header">
        <div>
          <p className="eyebrow">JUONE Vendor Portal</p>
          <h1>Shopping Dashboard</h1>
          <p className="subtitle">
            Manage your shopping products, categories and inventory
            from one place.
          </p>
        </div>

        <Link href="/shopping/products" className="primary-button">
          + Add Product
        </Link>
      </header>

      <section className="welcome-banner">
        <div className="banner-content">
          <div className="banner-label">Shopping Store Management</div>
          <h2 className="banner-title">
            Manage your store with ease
          </h2>
          <p className="banner-description">
            Keep your products organized, monitor stock and manage
            your catalog efficiently.
          </p>
        </div>

        <div className="banner-icon">🛍️</div>
      </section>

      {error && (
        <div className="message error" role="alert">
          {error}
        </div>
      )}

      <section className="stats" aria-label="Shopping summary">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.label}>
            <div
              className="stat-icon"
              style={{ background: stat.color }}
            >
              {stat.icon}
            </div>

            <div>
              <p className="stat-label">{stat.label}</p>
              <p
                className="stat-value"
                style={{ color: stat.accent }}
              >
                {loading
                  ? "—"
                  : stat.value.toLocaleString("en-IN")}
              </p>
            </div>
          </article>
        ))}
      </section>

      <section>
        <div className="section-header">
          <h2 className="section-title">
            Manage Your Shopping Store
          </h2>
          <p className="section-description">
            Choose a section to maintain your product catalog
            and inventory.
          </p>
        </div>

        <div className="section-grid">
          {sections.map((section) => (
            <Link
              href={section.href}
              className="section-card"
              key={section.href}
            >
              <div className="card-top">
                <div className="section-icon">
                  {section.icon}
                </div>
                <span className="card-number">
                  {section.number}
                </span>
              </div>

              <h3>{section.title}</h3>
              <p>{section.description}</p>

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
