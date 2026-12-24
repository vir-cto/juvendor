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

// type StayProperty = {
//   id: string;
//   name?: string;
//   catalogType?: string;
//   status?: string;
//   isActive?: boolean;
//   applicationId?: string;
//   ownerUid?: string;
// };

// type StayPackage = {
//   id: string;
//   name?: string;
//   catalogType?: string;
//   status?: string;
//   isActive?: boolean;
//   applicationId?: string;
//   ownerUid?: string;
// };

// type StayAvailability = {
//   id: string;
//   inventoryType?: string;
//   applicationId?: string;
//   ownerUid?: string;
//   availableRooms?: number;
//   totalRooms?: number;
// };

// type StayBooking = {
//   id: string;
//   applicationId?: string;
//   vendorId?: string;
//   ownerUid?: string;
//   status?: string;
// };

// export default function StayDashboardPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [properties, setProperties] = useState<StayProperty[]>([]);
//   const [packages, setPackages] = useState<StayPackage[]>([]);
//   const [availability, setAvailability] = useState<StayAvailability[]>([]);
//   const [bookings, setBookings] = useState<StayBooking[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");

//     const commonFilters = [
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid),
//     ];

//     const unsubscribers = [
//       onSnapshot(
//         query(
//           collection(db, "vendor_catalogs"),
//           ...commonFilters,
//           where("catalogType", "==", "STAY_PROPERTY")
//         ),
//         (snapshot) => {
//           setProperties(
//             snapshot.docs.map((item) => ({
//               id: item.id,
//               ...item.data(),
//             })) as StayProperty[]
//           );
//         },
//         () => setError("Unable to load properties.")
//       ),

//       onSnapshot(
//         query(
//           collection(db, "vendor_catalogs"),
//           ...commonFilters,
//           where("catalogType", "==", "STAY_PACKAGE")
//         ),
//         (snapshot) => {
//           setPackages(
//             snapshot.docs.map((item) => ({
//               id: item.id,
//               ...item.data(),
//             })) as StayPackage[]
//           );
//         },
//         () => setError("Unable to load packages.")
//       ),

//       onSnapshot(
//         query(
//           collection(db, "vendor_inventory"),
//           ...commonFilters,
//           where("inventoryType", "==", "STAY_AVAILABILITY")
//         ),
//         (snapshot) => {
//           setAvailability(
//             snapshot.docs.map((item) => ({
//               id: item.id,
//               ...item.data(),
//             })) as StayAvailability[]
//           );
//         },
//         () => setError("Unable to load availability.")
//       ),

//       onSnapshot(
//         query(
//           collection(db, "bookings"),
//           where("applicationId", "==", applicationId),
//           where("ownerUid", "==", user.uid)
//         ),
//         (snapshot) => {
//           setBookings(
//             snapshot.docs.map((item) => ({
//               id: item.id,
//               ...item.data(),
//             })) as StayBooking[]
//           );
//           setLoading(false);
//         },
//         () => {
//           setError("Unable to load bookings.");
//           setLoading(false);
//         }
//       ),
//     ];

//     return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
//   }, [user?.uid, applicationId]);

//   const activeProperties = properties.filter(
//     (property) =>
//       property.isActive === true || property.status === "ACTIVE"
//   ).length;

//   const activePackages = packages.filter(
//     (item) => item.isActive === true || item.status === "ACTIVE"
//   ).length;

//   const pendingBookings = bookings.filter((booking) =>
//     ["PENDING", "PENDING_CONFIRMATION", "REQUESTED"].includes(
//       String(booking.status ?? "").toUpperCase()
//     )
//   ).length;

//   const cards = [
//     {
//       title: "Properties",
//       value: properties.length,
//       detail: `${activeProperties} active`,
//       href: "/stay/properties",
//       icon: "⌂",
//     },
//     {
//       title: "Packages",
//       value: packages.length,
//       detail: `${activePackages} active`,
//       href: "/stay/packages",
//       icon: "▤",
//     },
//     {
//       title: "Availability records",
//       value: availability.length,
//       detail: "Room availability entries",
//       href: "/stay/availability",
//       icon: "▦",
//     },
//     {
//       title: "Bookings",
//       value: bookings.length,
//       detail: `${pendingBookings} awaiting action`,
//       href: "/stay/bookings",
//       icon: "▣",
//     },
//   ];

//   return (
//     <main style={styles.page}>
//       <div style={styles.header}>
//         <div>
//           <div style={styles.eyebrow}>JUONE VENDOR PORTAL</div>
//           <h1 style={styles.title}>Stay dashboard</h1>
//           <p style={styles.subtitle}>
//             Manage your properties, packages, room availability, and bookings.
//           </p>
//         </div>

//         <Link href="/stay/properties" style={styles.primaryButton}>
//           + Add property
//         </Link>
//       </div>

//       {!user && (
//         <div style={styles.notice}>
//           Please sign in to access your Stay dashboard.
//         </div>
//       )}

//       {user && !applicationId && (
//         <div style={styles.notice}>
//           Your vendor application could not be identified. Complete onboarding
//           or reopen your approved Stay application.
//         </div>
//       )}

//       {error && <div style={styles.error}>{error}</div>}

//       <section style={styles.banner}>
//         <div>
//           <div style={styles.bannerLabel}>STAY MANAGEMENT</div>
//           <h2 style={styles.bannerTitle}>Your hospitality workspace</h2>
//           <p style={styles.bannerText}>
//             Keep property details, package offerings, and room availability
//             organised in one place.
//           </p>
//         </div>
//         <div style={styles.bannerIcon}>⌂</div>
//       </section>

//       <section style={styles.grid}>
//         {cards.map((card) => (
//           <Link href={card.href} key={card.title} style={styles.statCard}>
//             <div style={styles.statTop}>
//               <span style={styles.statIcon}>{card.icon}</span>
//               <span style={styles.statArrow}>↗</span>
//             </div>
//             <div style={styles.statTitle}>{card.title}</div>
//             <div style={styles.statValue}>
//               {loading ? "—" : card.value}
//             </div>
//             <div style={styles.statDetail}>{card.detail}</div>
//           </Link>
//         ))}
//       </section>

//       <section style={styles.section}>
//         <h2 style={styles.sectionTitle}>Quick actions</h2>
//         <div style={styles.actionGrid}>
//           <Link href="/stay/properties" style={styles.actionCard}>
//             <span style={styles.actionIcon}>⌂</span>
//             <span>
//               <strong>Manage properties</strong>
//               <small>Add or update your property details.</small>
//             </span>
//             <span style={styles.actionArrow}>→</span>
//           </Link>

//           <Link href="/stay/availability" style={styles.actionCard}>
//             <span style={styles.actionIcon}>▦</span>
//             <span>
//               <strong>Update availability</strong>
//               <small>Maintain room counts and availability dates.</small>
//             </span>
//             <span style={styles.actionArrow}>→</span>
//           </Link>

//           <Link href="/stay/packages" style={styles.actionCard}>
//             <span style={styles.actionIcon}>▤</span>
//             <span>
//               <strong>Manage packages</strong>
//               <small>Maintain your stay plans and pricing.</small>
//             </span>
//             <span style={styles.actionArrow}>→</span>
//           </Link>

//           <Link href="/stay/bookings" style={styles.actionCard}>
//             <span style={styles.actionIcon}>▣</span>
//             <span>
//               <strong>View bookings</strong>
//               <small>Review booking details and their current status.</small>
//             </span>
//             <span style={styles.actionArrow}>→</span>
//           </Link>
//         </div>
//       </section>

//       <section style={styles.section}>
//         <h2 style={styles.sectionTitle}>Recent bookings</h2>

//         {loading ? (
//           <div style={styles.empty}>Loading bookings...</div>
//         ) : bookings.length === 0 ? (
//           <div style={styles.empty}>
//             <div style={styles.emptyIcon}>▣</div>
//             <strong>No bookings yet</strong>
//             <p>Bookings associated with your Stay application will appear here.</p>
//           </div>
//         ) : (
//           <div style={styles.tableWrap}>
//             <table style={styles.table}>
//               <thead>
//                 <tr>
//                   <th style={styles.th}>Booking ID</th>
//                   <th style={styles.th}>Property</th>
//                   <th style={styles.th}>Status</th>
//                   <th style={styles.th}>Details</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {[...bookings].slice(0, 5).map((booking) => (
//                   <tr key={booking.id}>
//                     <td style={styles.td}>
//                       {booking.id.slice(0, 12).toUpperCase()}
//                     </td>
//                     <td style={styles.td}>
//                       {String(
//                         (booking as Record<string, unknown>).propertyName ??
//                           (booking as Record<string, unknown>).propertyId ??
//                           "—"
//                       )}
//                     </td>
//                     <td style={styles.td}>
//                       <span style={styles.statusPill}>
//                         {booking.status ?? "UNKNOWN"}
//                       </span>
//                     </td>
//                     <td style={styles.td}>
//                       <Link href="/stay/bookings" style={styles.textLink}>
//                         View bookings
//                       </Link>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </section>
//     </main>
//   );
// }

// const styles: Record<string, React.CSSProperties> = {
//   page: {
//     padding: "28px",
//     color: "#252525",
//     background: "#FFFDFC",
//     minHeight: "100%",
//   },
//   header: {
//     display: "flex",
//     justifyContent: "space-between",
//     alignItems: "center",
//     gap: 16,
//     flexWrap: "wrap",
//     marginBottom: 24,
//   },
//   eyebrow: {
//     color: "#E96C12",
//     fontSize: 11,
//     fontWeight: 800,
//     letterSpacing: 1.5,
//   },
//   title: { fontSize: 29, fontWeight: 800, margin: "8px 0" },
//   subtitle: { color: "#777", margin: 0, fontSize: 14 },
//   primaryButton: {
//     background: "#F07818",
//     color: "#fff",
//     padding: "12px 17px",
//     borderRadius: 10,
//     textDecoration: "none",
//     fontWeight: 700,
//     fontSize: 13,
//   },
//   notice: {
//     background: "#FFF4E8",
//     border: "1px solid #F9D8B6",
//     color: "#8D4A0B",
//     padding: 14,
//     borderRadius: 10,
//     marginBottom: 16,
//   },
//   error: {
//     background: "#FFF0F0",
//     color: "#B42318",
//     padding: 12,
//     borderRadius: 9,
//     marginBottom: 16,
//   },
//   banner: {
//     display: "flex",
//     justifyContent: "space-between",
//     alignItems: "center",
//     gap: 18,
//     padding: "27px 28px",
//     borderRadius: 18,
//     color: "#fff",
//     background: "linear-gradient(120deg, #F07818, #F7A44B)",
//     marginBottom: 22,
//   },
//   bannerLabel: {
//     fontSize: 11,
//     fontWeight: 800,
//     letterSpacing: 1.4,
//     opacity: 0.9,
//   },
//   bannerTitle: { fontSize: 24, margin: "9px 0", fontWeight: 800 },
//   bannerText: { margin: 0, maxWidth: 560, fontSize: 13, lineHeight: 1.7 },
//   bannerIcon: {
//     fontSize: 48,
//     background: "rgba(255,255,255,.2)",
//     width: 82,
//     height: 82,
//     display: "grid",
//     placeItems: "center",
//     borderRadius: 20,
//     flexShrink: 0,
//   },
//   grid: {
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
//     gap: 16,
//   },
//   statCard: {
//     textDecoration: "none",
//     color: "inherit",
//     background: "#fff",
//     border: "1px solid #F0E8E0",
//     borderRadius: 15,
//     padding: 19,
//     boxShadow: "0 4px 18px rgba(48,31,15,.035)",
//   },
//   statTop: {
//     display: "flex",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   statIcon: {
//     background: "#FFF0E2",
//     color: "#E96C12",
//     borderRadius: 10,
//     width: 39,
//     height: 39,
//     display: "grid",
//     placeItems: "center",
//     fontSize: 20,
//   },
//   statArrow: { color: "#AAA", fontSize: 18 },
//   statTitle: { color: "#666", fontSize: 13 },
//   statValue: { fontSize: 29, fontWeight: 800, marginTop: 8 },
//   statDetail: { color: "#888", fontSize: 12, marginTop: 5 },
//   section: { marginTop: 30 },
//   sectionTitle: { fontSize: 18, fontWeight: 800, margin: "0 0 15px" },
//   actionGrid: {
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))",
//     gap: 13,
//   },
//   actionCard: {
//     display: "flex",
//     alignItems: "center",
//     gap: 12,
//     padding: 16,
//     borderRadius: 13,
//     border: "1px solid #F0E8E0",
//     background: "#fff",
//     textDecoration: "none",
//     color: "inherit",
//   },
//   actionIcon: {
//     display: "grid",
//     placeItems: "center",
//     width: 42,
//     height: 42,
//     borderRadius: 11,
//     background: "#FFF0E2",
//     color: "#E96C12",
//     fontSize: 21,
//     flexShrink: 0,
//   },
//   actionArrow: { marginLeft: "auto", color: "#E96C12" },
//   empty: {
//     padding: 30,
//     textAlign: "center",
//     border: "1px dashed #E7D8CA",
//     borderRadius: 14,
//     background: "#fff",
//     color: "#777",
//   },
//   emptyIcon: { fontSize: 30, marginBottom: 8, color: "#E96C12" },
//   tableWrap: {
//     overflowX: "auto",
//     border: "1px solid #F0E8E0",
//     borderRadius: 13,
//     background: "#fff",
//   },
//   table: { width: "100%", borderCollapse: "collapse", minWidth: 650 },
//   th: {
//     background: "#FFF7F0",
//     color: "#6F6258",
//     padding: 13,
//     textAlign: "left",
//     fontSize: 12,
//     whiteSpace: "nowrap",
//   },
//   td: {
//     borderTop: "1px solid #F3ECE5",
//     padding: 13,
//     fontSize: 13,
//   },
//   statusPill: {
//     background: "#FFF0E2",
//     color: "#A9510C",
//     padding: "5px 8px",
//     borderRadius: 20,
//     fontSize: 11,
//     fontWeight: 700,
//   },
//   textLink: { color: "#E96C12", textDecoration: "none", fontWeight: 700 },
// };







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

type StayProperty = {
  id: string;
  name?: string;
  catalogType?: string;
  status?: string;
  isActive?: boolean;
};

type StayPackage = {
  id: string;
  name?: string;
  catalogType?: string;
  status?: string;
  isActive?: boolean;
};

type StayAvailability = {
  id: string;
  inventoryType?: string;
  availableRooms?: number;
  totalRooms?: number;
};

type StayBooking = {
  id: string;
  status?: string;
  propertyName?: string;
  propertyId?: string;
};

export default function StayDashboardPage() {
  const { user, applicationId } = useVendorDashboard();

  const [properties, setProperties] = useState<StayProperty[]>([]);
  const [packages, setPackages] = useState<StayPackage[]>([]);
  const [availability, setAvailability] = useState<StayAvailability[]>([]);
  const [bookings, setBookings] = useState<StayBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const commonFilters = [
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid),
    ];

    let propertiesLoaded = false;
    let packagesLoaded = false;
    let availabilityLoaded = false;
    let bookingsLoaded = false;

    const finishLoading = () => {
      if (
        propertiesLoaded &&
        packagesLoaded &&
        availabilityLoaded &&
        bookingsLoaded
      ) {
        setLoading(false);
      }
    };

    const unsubscribers = [
      onSnapshot(
        query(collection(db, "stay_properties"), ...commonFilters),
        (snapshot) => {
          setProperties(
            snapshot.docs.map((item) => ({
              id: item.id,
              ...item.data(),
            })) as StayProperty[]
          );
          propertiesLoaded = true;
          finishLoading();
        },
        () => {
          setError("Unable to load properties.");
          propertiesLoaded = true;
          finishLoading();
        }
      ),

      onSnapshot(
        query(collection(db, "stay_packages"), ...commonFilters),
        (snapshot) => {
          setPackages(
            snapshot.docs.map((item) => ({
              id: item.id,
              ...item.data(),
            })) as StayPackage[]
          );
          packagesLoaded = true;
          finishLoading();
        },
        () => {
          setError("Unable to load packages.");
          packagesLoaded = true;
          finishLoading();
        }
      ),

      onSnapshot(
        query(collection(db, "stay_inventory"), ...commonFilters),
        (snapshot) => {
          setAvailability(
            snapshot.docs.map((item) => ({
              id: item.id,
              ...item.data(),
            })) as StayAvailability[]
          );
          availabilityLoaded = true;
          finishLoading();
        },
        () => {
          setError("Unable to load availability.");
          availabilityLoaded = true;
          finishLoading();
        }
      ),

      onSnapshot(
        query(
          collection(db, "bookings"),
          where("applicationId", "==", applicationId),
          where("ownerUid", "==", user.uid)
        ),
        (snapshot) => {
          setBookings(
            snapshot.docs.map((item) => ({
              id: item.id,
              ...item.data(),
            })) as StayBooking[]
          );
          bookingsLoaded = true;
          finishLoading();
        },
        () => {
          setError("Unable to load bookings.");
          bookingsLoaded = true;
          finishLoading();
        }
      ),
    ];

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [user?.uid, applicationId]);

  const activeProperties = properties.filter(
    (property) =>
      property.isActive === true || property.status === "ACTIVE"
  ).length;

  const activePackages = packages.filter(
    (item) => item.isActive === true || item.status === "ACTIVE"
  ).length;

  const pendingBookings = bookings.filter((booking) =>
    ["PENDING", "PENDING_CONFIRMATION", "REQUESTED"].includes(
      String(booking.status ?? "").toUpperCase()
    )
  ).length;

  const cards = [
    {
      title: "Properties",
      value: properties.length,
      detail: `${activeProperties} active`,
      href: "/stay/properties",
      icon: "🏠",
      color: "blue",
    },
    {
      title: "Packages",
      value: packages.length,
      detail: `${activePackages} active`,
      href: "/stay/packages",
      icon: "📦",
      color: "orange",
    },
    {
      title: "Availability",
      value: availability.length,
      detail: "Room availability records",
      href: "/stay/availability",
      icon: "📅",
      color: "green",
    },
    {
      title: "Bookings",
      value: bookings.length,
      detail: `${pendingBookings} awaiting action`,
      href: "/stay/bookings",
      icon: "📋",
      color: "purple",
    },
  ];

  const actions = [
    {
      title: "Manage Properties",
      description: "Add or update hotel, PG, hall or tourism listings.",
      href: "/stay/properties",
      icon: "🏠",
      color: "blue",
    },
    {
      title: "Manage Packages",
      description: "Maintain stay plans, pricing and inclusions.",
      href: "/stay/packages",
      icon: "📦",
      color: "orange",
    },
    {
      title: "Update Availability",
      description: "Set room counts and calendar availability.",
      href: "/stay/availability",
      icon: "📅",
      color: "green",
    },
    {
      title: "View Bookings",
      description: "Confirm, check-in and collect remaining balance.",
      href: "/stay/bookings",
      icon: "📋",
      color: "purple",
    },
  ];

  return (
    <main className="stay-dashboard">
      <style jsx>{`
        .stay-dashboard {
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

        .message {
          margin-bottom: 18px;
          padding: 13px 16px;
          border-radius: 9px;
          font-size: 13px;
          line-height: 1.6;
        }

        .error {
          border: 1px solid #f2c6c6;
          color: #9b2525;
          background: #fff0f0;
        }

        .notice {
          border: 1px solid #f5d8ad;
          color: #865516;
          background: #fff8eb;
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
          display: block;
          min-width: 0;
          padding: 20px;
          border: 1px solid #e8edf4;
          border-radius: 14px;
          color: inherit;
          background: white;
          text-decoration: none;
          box-shadow: 0 4px 15px rgba(7, 21, 45, 0.035);
          transition: transform 0.2s, border-color 0.2s;
        }

        .stat-card:hover {
          transform: translateY(-3px);
          border-color: #f47719;
        }

        .stat-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }

        .stat-icon {
          display: grid;
          place-items: center;
          width: 43px;
          height: 43px;
          border-radius: 12px;
          font-size: 22px;
        }

        .blue { background: #e9f1ff; }
        .orange { background: #fff0e4; }
        .green { background: #e8f8ef; }
        .purple { background: #f1edff; }

        .stat-arrow {
          color: #a2adbc;
          font-size: 17px;
        }

        .stat-title {
          color: #64748b;
          font-size: 12px;
          font-weight: 600;
        }

        .stat-value {
          margin-top: 8px;
          color: #07152d;
          font-size: 29px;
          font-weight: 800;
        }

        .stat-detail {
          margin-top: 5px;
          color: #8995a6;
          font-size: 11px;
        }

        .section-heading {
          margin-bottom: 16px;
        }

        .section-title {
          margin: 0;
          color: #07152d;
          font-size: 19px;
          font-weight: 800;
        }

        .action-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
          margin-bottom: 30px;
        }

        .action-card {
          display: flex;
          align-items: center;
          gap: 14px;
          min-width: 0;
          padding: 18px;
          border: 1px solid #e8edf4;
          border-radius: 13px;
          color: inherit;
          background: white;
          text-decoration: none;
          transition: border-color 0.2s, transform 0.2s;
        }

        .action-card:hover {
          transform: translateY(-2px);
          border-color: #f47719;
        }

        .action-icon {
          display: grid;
          place-items: center;
          width: 46px;
          height: 46px;
          flex-shrink: 0;
          border-radius: 12px;
          font-size: 22px;
        }

        .action-copy {
          min-width: 0;
        }

        .action-card strong {
          display: block;
          margin-bottom: 5px;
          color: #14243c;
          font-size: 13px;
        }

        .action-card small {
          display: block;
          color: #8490a1;
          font-size: 11px;
          line-height: 1.6;
        }

        .action-arrow {
          margin-left: auto;
          color: #f47719;
          font-size: 18px;
          font-weight: 800;
        }

        .table-wrap {
          overflow-x: auto;
          border: 1px solid #e8edf4;
          border-radius: 13px;
          background: white;
          box-shadow: 0 4px 15px rgba(7, 21, 45, 0.025);
        }

        table {
          width: 100%;
          min-width: 600px;
          border-collapse: collapse;
          text-align: left;
        }

        th,
        td {
          padding: 15px 16px;
          border-bottom: 1px solid #edf0f5;
          font-size: 12px;
          vertical-align: middle;
        }

        th {
          color: #64748b;
          background: #f8fafd;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.7px;
          text-transform: uppercase;
          white-space: nowrap;
        }

        td {
          color: #435169;
        }

        tbody tr:last-child td {
          border-bottom: 0;
        }

        .status-pill {
          display: inline-flex;
          padding: 6px 10px;
          border-radius: 20px;
          color: #8b510e;
          background: #fff2df;
          font-size: 10px;
          font-weight: 800;
          white-space: nowrap;
        }

        .text-link {
          color: #e66d12;
          font-size: 11px;
          font-weight: 800;
          text-decoration: none;
          white-space: nowrap;
        }

        .empty {
          padding: 32px 18px;
          border: 1px dashed #d8e0eb;
          border-radius: 13px;
          color: #8290a3;
          background: white;
          text-align: center;
          font-size: 13px;
          line-height: 1.7;
        }

        @media (max-width: 1100px) {
          .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 700px) {
          .stay-dashboard {
            padding: 17px;
          }

          .stats,
          .action-grid {
            grid-template-columns: 1fr;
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
          <h1>Stay Dashboard</h1>
          <p className="subtitle">
            Manage your properties, packages, room availability and bookings.
          </p>
        </div>

        <Link href="/stay/properties" className="primary-button">
          + Add Property
        </Link>
      </header>

      {!user && (
        <div className="message notice">
          Please sign in to access your Stay dashboard.
        </div>
      )}

      {user && !applicationId && (
        <div className="message notice">
          Your vendor application could not be identified. Complete onboarding
          or reopen your approved Stay application.
        </div>
      )}

      {error && <div className="message error">{error}</div>}

      <section className="banner">
        <div>
          <div className="banner-label">STAY MANAGEMENT</div>
          <h2 className="banner-title">
            Your <span>hospitality</span> workspace
          </h2>
          <p className="banner-text">
            Keep property details, package offerings and room availability
            organised in one place. Check-in and balance collection are handled
            from the bookings section.
          </p>
        </div>

        <div className="banner-icon">🏨</div>
      </section>

      <section className="stats" aria-label="Stay summary">
        {cards.map((card) => (
          <Link href={card.href} key={card.title} className="stat-card">
            <div className="stat-top">
              <span className={`stat-icon ${card.color}`}>
                {card.icon}
              </span>
              <span className="stat-arrow">↗</span>
            </div>

            <div className="stat-title">{card.title}</div>

            <div className="stat-value">
              {loading ? "—" : card.value.toLocaleString("en-IN")}
            </div>

            <div className="stat-detail">{card.detail}</div>
          </Link>
        ))}
      </section>

      <section>
        <div className="section-heading">
          <h2 className="section-title">Quick Actions</h2>
        </div>

        <div className="action-grid">
          {actions.map((action) => (
            <Link
              href={action.href}
              className="action-card"
              key={action.href}
            >
              <span className={`action-icon ${action.color}`}>
                {action.icon}
              </span>

              <span className="action-copy">
                <strong>{action.title}</strong>
                <small>{action.description}</small>
              </span>

              <span className="action-arrow">→</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="section-heading">
          <h2 className="section-title">Recent Bookings</h2>
        </div>

        {loading ? (
          <div className="empty">Loading bookings...</div>
        ) : bookings.length === 0 ? (
          <div className="empty">
            No bookings yet. Bookings associated with your Stay application
            will appear here.
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Property</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {[...bookings].slice(0, 5).map((booking) => (
                  <tr key={booking.id}>
                    <td>{booking.id.slice(0, 12).toUpperCase()}</td>

                    <td>
                      {booking.propertyName || booking.propertyId || "—"}
                    </td>

                    <td>
                      <span className="status-pill">
                        {booking.status ?? "UNKNOWN"}
                      </span>
                    </td>

                    <td>
                      <Link href="/stay/bookings" className="text-link">
                        View bookings
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
