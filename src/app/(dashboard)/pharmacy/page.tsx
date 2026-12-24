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
//   medicines: number;
//   categories: number;
//   inventoryItems: number;
// };

// const sections = [
//   {
//     title: "Manage Medicines",
//     description: "Maintain medicine names, strengths, prices, and product details.",
//     href: "/pharmacy/medicines",
//     icon: "💊",
//   },
//   {
//     title: "Medicine Categories",
//     description: "Organize medicines into categories for easier catalog management.",
//     href: "/pharmacy/categories",
//     icon: "🗂️",
//   },
//   {
//     title: "Medicine Inventory",
//     description: "Track available quantities and identify medicines running low.",
//     href: "/pharmacy/inventory",
//     icon: "📊",
//   },
// ];

// export default function PharmacyDashboardPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [summary, setSummary] = useState<Summary>({
//     medicines: 0,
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

//     let medicinesCount = 0;
//     let categoriesCount = 0;
//     let inventoryCount = 0;
//     let medicinesLoaded = false;
//     let categoriesLoaded = false;
//     let inventoryLoaded = false;

//     const updateSummary = () => {
//       setSummary({
//         medicines: medicinesCount,
//         categories: categoriesCount,
//         inventoryItems: inventoryCount,
//       });

//       if (medicinesLoaded && categoriesLoaded && inventoryLoaded) {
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

//     const unsubscribeMedicines = onSnapshot(
//       vendorQuery("pharmacy_medicines"),
//       (snapshot) => {
//         medicinesCount = snapshot.size;
//         medicinesLoaded = true;
//         updateSummary();
//       },
//       () => handleError("Unable to load medicines. Check your access permissions.")
//     );

//     const unsubscribeCategories = onSnapshot(
//       vendorQuery("pharmacy_categories"),
//       (snapshot) => {
//         categoriesCount = snapshot.size;
//         categoriesLoaded = true;
//         updateSummary();
//       },
//       () => handleError("Unable to load medicine categories.")
//     );

//     const unsubscribeInventory = onSnapshot(
//       vendorQuery("pharmacy_inventory"),
//       (snapshot) => {
//         inventoryCount = snapshot.size;
//         inventoryLoaded = true;
//         updateSummary();
//       },
//       () => handleError("Unable to load pharmacy inventory.")
//     );

//     return () => {
//       unsubscribeMedicines();
//       unsubscribeCategories();
//       unsubscribeInventory();
//     };
//   }, [user?.uid, applicationId]);

//   const stats = [
//     {
//       label: "Medicines",
//       value: summary.medicines,
//       icon: "💊",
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
//     <main className="pharmacy-dashboard">
//       <style jsx>{`
//         .pharmacy-dashboard {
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
//           color: white;
//           background: #f47b20;
//           font-size: 14px;
//           font-weight: 800;
//           text-decoration: none;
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
//           .pharmacy-dashboard {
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
//           <h1>Pharmacy Dashboard</h1>
//           <p className="subtitle">
//             Manage medicines, medicine categories, and pharmacy stock.
//           </p>
//         </div>

//         <Link href="/pharmacy/medicines" className="primary-button">
//           + Add Medicine
//         </Link>
//       </header>

//       {error && <div className="message error">{error}</div>}

//       <section className="stats" aria-label="Pharmacy summary">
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
//         <h2 className="section-title">Manage your pharmacy</h2>
//         <p className="section-description">
//           Choose a section to maintain your pharmacy catalog and inventory.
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
  medicines: number;
  categories: number;
  inventoryItems: number;
  lowStock: number;
};

const sections = [
  {
    title: "Manage Medicines",
    description:
      "Add medicines with name, strength, brand, MRP, selling price and pack details.",
    href: "/pharmacy/medicines",
    icon: "💊",
    color: "orange",
  },
  {
    title: "Medicine Categories",
    description:
      "Organize medicines into clear categories for easier catalog management.",
    href: "/pharmacy/categories",
    icon: "🗂️",
    color: "blue",
  },
  {
    title: "Medicine Inventory",
    description:
      "Track batch-aware stock, low-stock warnings and out-of-stock items.",
    href: "/pharmacy/inventory",
    icon: "📊",
    color: "green",
  },
];

export default function PharmacyDashboardPage() {
  const { user, applicationId } = useVendorDashboard();

  const [summary, setSummary] = useState<Summary>({
    medicines: 0,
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

    let medicinesCount = 0;
    let categoriesCount = 0;
    let inventoryCount = 0;
    let lowStockCount = 0;

    let medicinesLoaded = false;
    let categoriesLoaded = false;
    let inventoryLoaded = false;
    let cancelled = false;

    const updateSummary = () => {
      setSummary({
        medicines: medicinesCount,
        categories: categoriesCount,
        inventoryItems: inventoryCount,
        lowStock: lowStockCount,
      });

      if (medicinesLoaded && categoriesLoaded && inventoryLoaded) {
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
      setError(message);
      setLoading(false);
    };

    const unsubscribeMedicines = onSnapshot(
      vendorQuery("pharmacy_medicines"),
      (snapshot) => {
        medicinesCount = snapshot.size;
        medicinesLoaded = true;
        updateSummary();
      },
      () =>
        handleError(
          "Unable to load medicines. Check your access permissions."
        )
    );

    CategoryService.getMainCategories("PHARMACY")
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
      vendorQuery("pharmacy_inventory"),
      (snapshot) => {
        inventoryCount = snapshot.size;

        lowStockCount = snapshot.docs.filter((doc) => {
          const data = doc.data();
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
      () => handleError("Unable to load pharmacy inventory.")
    );

    return () => {
      unsubscribeMedicines();
      cancelled = true;
      unsubscribeInventory();
    };
  }, [user?.uid, applicationId]);

  const stats = [
    {
      label: "Total Medicines",
      value: summary.medicines,
      icon: "💊",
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
    <main className="pharmacy-dashboard">
      <style jsx>{`
        .pharmacy-dashboard {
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

        .section-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }

        .section-card {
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

        .section-card:hover {
          transform: translateY(-3px);
          border-color: #f47719;
          box-shadow: 0 10px 25px rgba(7, 21, 45, 0.07);
        }

        .section-icon {
          display: grid;
          place-items: center;
          width: 49px;
          height: 49px;
          margin-bottom: 17px;
          border-radius: 13px;
          font-size: 23px;
        }

        .section-card h3 {
          margin: 0 0 9px;
          color: #14243c;
          font-size: 16px;
          font-weight: 800;
        }

        .section-card p {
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

          .section-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .pharmacy-dashboard {
            padding: 17px;
          }

          .stats,
          .section-grid {
            grid-template-columns: 1fr;
          }

          .stat-card,
          .section-card {
            padding: 17px;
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
          <h1>Pharmacy Dashboard</h1>
          <p className="subtitle">
            Manage medicines, categories and live pharmacy stock from one place.
          </p>
        </div>

        <Link href="/pharmacy/medicines" className="primary-button">
          + Add Medicine
        </Link>
      </header>

      {error && <div className="message error">{error}</div>}

      <section className="banner">
        <div>
          <div className="banner-label">PHARMACY MANAGEMENT</div>
          <h2 className="banner-title">
            Manage your <span>pharmacy</span> with ease
          </h2>
          <p className="banner-text">
            Keep your medicine catalog, categories and inventory organised.
            Monitor your pharmacy stock and manage your products from one
            convenient workspace.
          </p>
        </div>

        <div className="banner-icon">💊</div>
      </section>

      <section className="stats" aria-label="Pharmacy summary">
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
          <h2 className="section-title">Manage Your Pharmacy</h2>
          <p className="section-description">
            Choose a section to maintain your pharmacy catalog and inventory.
          </p>
        </div>

        <div className="section-grid">
          {sections.map((section) => (
            <Link
              href={section.href}
              className="section-card"
              key={section.href}
            >
              <div className={`section-icon ${section.color}`}>
                {section.icon}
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
