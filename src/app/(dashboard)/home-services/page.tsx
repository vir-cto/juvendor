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

// type ServiceRecord = {
//   id: string;
//   name: string;
//   isActive: boolean;
//   status: string;
// };

// type AvailabilityRecord = {
//   id: string;
//   date: string;
//   isAvailable: boolean;
// };

// type AppointmentRecord = {
//   id: string;
//   appointmentStatus: string;
//   serviceName: string;
//   customerName: string;
//   appointmentDate: string;
//   totalAmountPaise: number;
// };

// function statusIsPending(status: string) {
//   return ["PENDING", "REQUESTED", "PENDING_CONFIRMATION"].includes(
//     status.toUpperCase()
//   );
// }

// export default function HomeServicesDashboardPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [services, setServices] = useState<ServiceRecord[]>([]);
//   const [availability, setAvailability] = useState<AvailabilityRecord[]>([]);
//   const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");

//     const unsubscribeServices = onSnapshot(
//       query(
//         collection(db, "vendor_catalogs"),
//         where("applicationId", "==", applicationId),
//         where("ownerUid", "==", user.uid),
//         where("catalogType", "==", "HOME_SERVICE")
//       ),
//       (snapshot) => {
//         setServices(
//           snapshot.docs.map((item) => {
//             const data = item.data();

//             return {
//               id: item.id,
//               name: String(data.name ?? "Unnamed service"),
//               isActive: data.isActive === true,
//               status: String(data.status ?? "DRAFT"),
//             };
//           })
//         );
//       },
//       () => setError("Unable to load services.")
//     );

//     const unsubscribeAvailability = onSnapshot(
//       query(
//         collection(db, "vendor_inventory"),
//         where("applicationId", "==", applicationId),
//         where("ownerUid", "==", user.uid),
//         where("inventoryType", "==", "HOME_SERVICE_AVAILABILITY")
//       ),
//       (snapshot) => {
//         setAvailability(
//           snapshot.docs.map((item) => {
//             const data = item.data();

//             return {
//               id: item.id,
//               date: String(data.date ?? ""),
//               isAvailable: data.isAvailable === true,
//             };
//           })
//         );
//       },
//       () => setError("Unable to load service availability.")
//     );

//     const unsubscribeAppointments = onSnapshot(
//       query(
//         collection(db, "appointments"),
//         where("applicationId", "==", applicationId),
//         where("ownerUid", "==", user.uid)
//       ),
//       (snapshot) => {
//         setAppointments(
//           snapshot.docs.map((item) => {
//             const data = item.data();

//             return {
//               id: item.id,
//               appointmentStatus: String(
//                 data.appointmentStatus ?? data.status ?? "PENDING"
//               ).toUpperCase(),
//               serviceName: String(data.serviceName ?? "Service"),
//               customerName: String(data.customerName ?? "Customer"),
//               appointmentDate: String(
//                 data.appointmentDate ?? data.date ?? ""
//               ),
//               totalAmountPaise: Number(
//                 data.totalAmountPaise ?? data.amountPaise ?? 0
//               ),
//             };
//           })
//         );
//         setLoading(false);
//       },
//       () => {
//         setError("Unable to load appointments.");
//         setLoading(false);
//       }
//     );

//     return () => {
//       unsubscribeServices();
//       unsubscribeAvailability();
//       unsubscribeAppointments();
//     };
//   }, [user?.uid, applicationId]);

//   const activeServices = services.filter(
//     (service) => service.isActive && service.status === "ACTIVE"
//   ).length;

//   const pendingAppointments = appointments.filter((appointment) =>
//     statusIsPending(appointment.appointmentStatus)
//   ).length;

//   const today = new Date().toISOString().slice(0, 10);

//   const todayAppointments = appointments.filter(
//     (appointment) => appointment.appointmentDate.slice(0, 10) === today
//   ).length;

//   const cards = [
//     {
//       title: "Total services",
//       value: services.length,
//       detail: `${activeServices} active`,
//       href: "/home-services/services",
//       icon: "✦",
//     },
//     {
//       title: "Availability records",
//       value: availability.length,
//       detail: `${availability.filter((item) => item.isAvailable).length} marked available`,
//       href: "/home-services/availability",
//       icon: "▦",
//     },
//     {
//       title: "Appointments",
//       value: appointments.length,
//       detail: `${pendingAppointments} pending`,
//       href: "/home-services/appointments",
//       icon: "▣",
//     },
//     {
//       title: "Today's appointments",
//       value: todayAppointments,
//       detail: "Based on appointment dates",
//       href: "/home-services/appointments",
//       icon: "◷",
//     },
//   ];

//   return (
//     <main style={styles.page}>
//       <header style={styles.header}>
//         <div>
//           <div style={styles.eyebrow}>JUONE VENDOR PORTAL</div>
//           <h1 style={styles.title}>Home Services</h1>
//           <p style={styles.subtitle}>
//             Manage your services, schedule availability, and customer appointments.
//           </p>
//         </div>

//         <Link href="/home-services/services" style={styles.primaryButton}>
//           + Add service
//         </Link>
//       </header>

//       {!user && (
//         <div style={styles.notice}>
//           Please sign in to access your Home Services dashboard.
//         </div>
//       )}

//       {user && !applicationId && (
//         <div style={styles.notice}>
//           Your vendor application could not be identified. Please complete
//           onboarding or open your existing application.
//         </div>
//       )}

//       {error && <div style={styles.error}>{error}</div>}

//       <section style={styles.banner}>
//         <div>
//           <div style={styles.bannerLabel}>SERVICE MANAGEMENT</div>
//           <h2 style={styles.bannerTitle}>Your services, organised</h2>
//           <p style={styles.bannerText}>
//             Maintain service listings and schedules in one workspace. Appointment
//             confirmations and payment updates must be handled by the authorised
//             backend workflow.
//           </p>
//         </div>
//         <div style={styles.bannerIcon}>✦</div>
//       </section>

//       <section style={styles.statsGrid}>
//         {cards.map((card) => (
//           <Link href={card.href} key={card.title} style={styles.statCard}>
//             <div style={styles.statTop}>
//               <span style={styles.statIcon}>{card.icon}</span>
//               <span style={styles.statArrow}>↗</span>
//             </div>
//             <div style={styles.statLabel}>{card.title}</div>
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
//           <QuickAction
//             href="/home-services/services"
//             icon="✦"
//             title="Manage services"
//             description="Create service listings, set pricing, and update descriptions."
//           />
//           <QuickAction
//             href="/home-services/availability"
//             icon="▦"
//             title="Manage availability"
//             description="Set dates, time slots, and service capacity."
//           />
//           <QuickAction
//             href="/home-services/appointments"
//             icon="▣"
//             title="View appointments"
//             description="Review appointment requests and their recorded status."
//           />
//         </div>
//       </section>

//       <section style={styles.section}>
//         <h2 style={styles.sectionTitle}>Recent appointments</h2>

//         {loading ? (
//           <div style={styles.empty}>Loading appointments...</div>
//         ) : appointments.length === 0 ? (
//           <div style={styles.empty}>
//             <div style={styles.emptyIcon}>▣</div>
//             <strong>No appointments yet</strong>
//             <p>Appointments linked to your application will appear here.</p>
//           </div>
//         ) : (
//           <div style={styles.tableWrap}>
//             <table style={styles.table}>
//               <thead>
//                 <tr>
//                   <th style={styles.th}>Customer</th>
//                   <th style={styles.th}>Service</th>
//                   <th style={styles.th}>Date</th>
//                   <th style={styles.th}>Status</th>
//                   <th style={styles.th}>Details</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {[...appointments]
//                   .sort((a, b) =>
//                     b.appointmentDate.localeCompare(a.appointmentDate)
//                   )
//                   .slice(0, 5)
//                   .map((appointment) => (
//                     <tr key={appointment.id}>
//                       <td style={styles.td}>{appointment.customerName}</td>
//                       <td style={styles.td}>{appointment.serviceName}</td>
//                       <td style={styles.td}>
//                         {appointment.appointmentDate || "—"}
//                       </td>
//                       <td style={styles.td}>
//                         <span style={styles.statusPill}>
//                           {appointment.appointmentStatus.replaceAll("_", " ")}
//                         </span>
//                       </td>
//                       <td style={styles.td}>
//                         <Link
//                           href="/home-services/appointments"
//                           style={styles.textLink}
//                         >
//                           View appointments
//                         </Link>
//                       </td>
//                     </tr>
//                   ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </section>
//     </main>
//   );
// }

// function QuickAction({
//   href,
//   icon,
//   title,
//   description,
// }: {
//   href: string;
//   icon: string;
//   title: string;
//   description: string;
// }) {
//   return (
//     <Link href={href} style={styles.actionCard}>
//       <span style={styles.actionIcon}>{icon}</span>
//       <span style={styles.actionText}>
//         <strong>{title}</strong>
//         <small>{description}</small>
//       </span>
//       <span style={styles.actionArrow}>→</span>
//     </Link>
//   );
// }

// const styles: Record<string, React.CSSProperties> = {
//   page: { padding: 28, minHeight: "100%", background: "#FFFDFC", color: "#292929" },
//   header: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 24 },
//   eyebrow: { fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: "#E96C12" },
//   title: { fontSize: 29, fontWeight: 800, margin: "8px 0" },
//   subtitle: { color: "#777", margin: 0, fontSize: 14, lineHeight: 1.6 },
//   primaryButton: { display: "inline-block", background: "#F07818", color: "#fff", padding: "12px 17px", borderRadius: 9, textDecoration: "none", fontWeight: 700, fontSize: 13 },
//   notice: { background: "#FFF4E8", border: "1px solid #F9D8B6", color: "#8D4A0B", padding: 14, borderRadius: 10, marginBottom: 16, fontSize: 13 },
//   error: { background: "#FFF0F0", color: "#B42318", padding: 12, borderRadius: 9, marginBottom: 16, fontSize: 13 },
//   banner: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 18, padding: "27px 28px", borderRadius: 18, color: "#fff", background: "linear-gradient(120deg, #F07818, #F7A44B)", marginBottom: 22 },
//   bannerLabel: { fontSize: 11, fontWeight: 800, letterSpacing: 1.4 },
//   bannerTitle: { fontSize: 24, margin: "9px 0", fontWeight: 800 },
//   bannerText: { margin: 0, maxWidth: 620, fontSize: 13, lineHeight: 1.7 },
//   bannerIcon: { fontSize: 44, background: "rgba(255,255,255,.2)", width: 78, height: 78, display: "grid", placeItems: "center", borderRadius: 20, flexShrink: 0 },
//   statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 16 },
//   statCard: { color: "inherit", textDecoration: "none", background: "#fff", border: "1px solid #F0E8E0", borderRadius: 15, padding: 19, boxShadow: "0 4px 18px rgba(48,31,15,.035)" },
//   statTop: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
//   statIcon: { background: "#FFF0E2", color: "#E96C12", borderRadius: 10, width: 39, height: 39, display: "grid", placeItems: "center", fontSize: 20 },
//   statArrow: { color: "#AAA", fontSize: 18 },
//   statLabel: { color: "#666", fontSize: 13 },
//   statValue: { fontSize: 29, fontWeight: 800, marginTop: 8 },
//   statDetail: { color: "#888", fontSize: 12, marginTop: 5 },
//   section: { marginTop: 30 },
//   sectionTitle: { fontSize: 18, fontWeight: 800, margin: "0 0 15px" },
//   actionGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 13 },
//   actionCard: { display: "flex", alignItems: "center", gap: 12, padding: 16, borderRadius: 13, border: "1px solid #F0E8E0", background: "#fff", textDecoration: "none", color: "inherit" },
//   actionIcon: { display: "grid", placeItems: "center", width: 42, height: 42, borderRadius: 11, background: "#FFF0E2", color: "#E96C12", fontSize: 21, flexShrink: 0 },
//   actionText: { display: "flex", flexDirection: "column", gap: 5, fontSize: 13 },
//   actionTextSmall: { color: "#777", fontSize: 11 },
//   actionArrow: { marginLeft: "auto", color: "#E96C12" },
//   empty: { padding: 30, textAlign: "center", border: "1px dashed #E7D8CA", borderRadius: 14, background: "#fff", color: "#777" },
//   emptyIcon: { fontSize: 30, marginBottom: 8, color: "#E96C12" },
//   tableWrap: { overflowX: "auto", border: "1px solid #F0E8E0", borderRadius: 13, background: "#fff" },
//   table: { width: "100%", borderCollapse: "collapse", minWidth: 700 },
//   th: { background: "#FFF7F0", color: "#6F6258", padding: 13, textAlign: "left", fontSize: 12, whiteSpace: "nowrap" },
//   td: { borderTop: "1px solid #F3ECE5", padding: 13, fontSize: 13 },
//   statusPill: { background: "#FFF0E2", color: "#A9510C", padding: "5px 8px", borderRadius: 20, fontSize: 11, fontWeight: 700 },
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

type ServiceRecord = {
  id: string;
  name: string;
  isActive: boolean;
  status: string;
};

type AvailabilityRecord = {
  id: string;
  date: string;
  isAvailable: boolean;
};

type AppointmentRecord = {
  id: string;
  appointmentStatus: string;
  serviceName: string;
  customerName: string;
  appointmentDate: string;
  totalAmountPaise: number;
};

function statusIsPending(status: string) {
  return ["PENDING", "REQUESTED", "PENDING_CONFIRMATION"].includes(
    status.toUpperCase()
  );
}

export default function HomeServicesDashboardPage() {
  const { user, applicationId } = useVendorDashboard();

  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [availability, setAvailability] = useState<AvailabilityRecord[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    let servicesLoaded = false;
    let availabilityLoaded = false;
    let appointmentsLoaded = false;

    const finishLoading = () => {
      if (servicesLoaded && availabilityLoaded && appointmentsLoaded) {
        setLoading(false);
      }
    };

    const unsubscribeServices = onSnapshot(
      query(
        collection(db, "home_service_items"),
        where("applicationId", "==", applicationId),
        where("ownerUid", "==", user.uid)
      ),
      (snapshot) => {
        setServices(
          snapshot.docs.map((item) => {
            const data = item.data();
            return {
              id: item.id,
              name: String(data.name ?? "Unnamed service"),
              isActive: data.isActive === true,
              status: String(data.status ?? "DRAFT"),
            };
          })
        );
        servicesLoaded = true;
        finishLoading();
      },
      () => {
        setError("Unable to load services.");
        servicesLoaded = true;
        finishLoading();
      }
    );

    const unsubscribeAvailability = onSnapshot(
      query(
        collection(db, "home_service_inventory"),
        where("applicationId", "==", applicationId),
        where("ownerUid", "==", user.uid)
      ),
      (snapshot) => {
        setAvailability(
          snapshot.docs.map((item) => {
            const data = item.data();
            return {
              id: item.id,
              date: String(data.date ?? ""),
              isAvailable: data.isAvailable === true,
            };
          })
        );
        availabilityLoaded = true;
        finishLoading();
      },
      () => {
        setError("Unable to load service availability.");
        availabilityLoaded = true;
        finishLoading();
      }
    );

    const unsubscribeAppointments = onSnapshot(
      query(
        collection(db, "appointments"),
        where("applicationId", "==", applicationId),
        where("ownerUid", "==", user.uid)
      ),
      (snapshot) => {
        setAppointments(
          snapshot.docs.map((item) => {
            const data = item.data();
            return {
              id: item.id,
              appointmentStatus: String(
                data.appointmentStatus ?? data.status ?? "PENDING"
              ).toUpperCase(),
              serviceName: String(data.serviceName ?? "Service"),
              customerName: String(data.customerName ?? "Customer"),
              appointmentDate: String(
                data.appointmentDate ?? data.date ?? ""
              ),
              totalAmountPaise: Number(
                data.totalAmountPaise ?? data.amountPaise ?? 0
              ),
            };
          })
        );
        appointmentsLoaded = true;
        finishLoading();
      },
      () => {
        setError("Unable to load appointments.");
        appointmentsLoaded = true;
        finishLoading();
      }
    );

    return () => {
      unsubscribeServices();
      unsubscribeAvailability();
      unsubscribeAppointments();
    };
  }, [user?.uid, applicationId]);

  const activeServices = services.filter(
    (service) => service.isActive || service.status === "ACTIVE"
  ).length;

  const pendingAppointments = appointments.filter((appointment) =>
    statusIsPending(appointment.appointmentStatus)
  ).length;

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;

  const todayAppointments = appointments.filter(
    (appointment) => appointment.appointmentDate.slice(0, 10) === today
  ).length;

  const cards = [
    {
      title: "Total Services",
      value: services.length,
      detail: `${activeServices} active`,
      href: "/home-services/services",
      icon: "🔧",
      color: "blue",
    },
    {
      title: "Availability Records",
      value: availability.length,
      detail: `${availability.filter((item) => item.isAvailable).length} marked available`,
      href: "/home-services/availability",
      icon: "📅",
      color: "green",
    },
    {
      title: "Appointments",
      value: appointments.length,
      detail: `${pendingAppointments} pending`,
      href: "/home-services/appointments",
      icon: "📋",
      color: "orange",
    },
    {
      title: "Today's Appointments",
      value: todayAppointments,
      detail: "Based on appointment dates",
      href: "/home-services/appointments",
      icon: "⏰",
      color: "purple",
    },
  ];

  const actions = [
    {
      title: "Manage Services",
      description: "Create service listings, set pricing and update descriptions.",
      href: "/home-services/services",
      icon: "🔧",
    },
    {
      title: "Manage Availability",
      description: "Set dates, time slots and service capacity.",
      href: "/home-services/availability",
      icon: "📅",
    },
    {
      title: "View Appointments",
      description: "Review appointment requests and their recorded status.",
      href: "/home-services/appointments",
      icon: "📋",
    },
  ];

  return (
    <main className="home-dashboard">
      <style jsx>{`
        .home-dashboard {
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
          font-size: clamp(25px, 4vw, 33px);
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
          transition: background 0.2s;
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
          padding: 30px;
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

        .banner-text {
          max-width: 600px;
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
          margin-bottom: 16px;
        }

        .stat-icon {
          display: grid;
          place-items: center;
          width: 43px;
          height: 43px;
          border-radius: 12px;
          font-size: 21px;
        }

        .blue { background: #e9f1ff; }
        .green { background: #e8f8ef; }
        .orange { background: #fff0e4; }
        .purple { background: #f1edff; }

        .stat-arrow {
          color: #a2adbc;
          font-size: 17px;
        }

        .stat-label {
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
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 15px;
        }

        .section-title {
          margin: 0;
          color: #07152d;
          font-size: 18px;
          font-weight: 800;
        }

        .action-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 15px;
          margin-bottom: 30px;
        }

        .action-card {
          display: flex;
          align-items: center;
          gap: 13px;
          min-width: 0;
          padding: 19px;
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
          width: 45px;
          height: 45px;
          flex-shrink: 0;
          border-radius: 12px;
          background: #fff0e4;
          font-size: 21px;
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
          font-size: 19px;
          font-weight: 800;
        }

        .message {
          margin-bottom: 18px;
          padding: 13px 16px;
          border-radius: 9px;
          font-size: 13px;
          line-height: 1.6;
        }

        .notice {
          border: 1px solid #f5d8ad;
          color: #865516;
          background: #fff8eb;
        }

        .error {
          border: 1px solid #f2c6c6;
          color: #9b2525;
          background: #fff0f0;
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
          min-width: 650px;
          border-collapse: collapse;
          text-align: left;
        }

        th, td {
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

          .action-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 700px) {
          .home-dashboard {
            padding: 17px;
          }

          .stats {
            grid-template-columns: 1fr;
            gap: 12px;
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

          .action-card {
            padding: 15px;
          }
        }
      `}</style>

      <header className="header">
        <div>
          <p className="eyebrow">JUONE Vendor Portal</p>
          <h1>Home Services</h1>
          <p className="subtitle">
            Manage your services, schedules and customer appointments from one place.
          </p>
        </div>

        <Link href="/home-services/services" className="primary-button">
          + Add Service
        </Link>
      </header>

      {!user && (
        <div className="message notice">
          Please sign in to access your Home Services dashboard.
        </div>
      )}

      {user && !applicationId && (
        <div className="message notice">
          Your vendor application could not be identified. Please complete
          onboarding or open your existing application.
        </div>
      )}

      {error && <div className="message error">{error}</div>}

      <section className="banner">
        <div>
          <div className="banner-label">HOME SERVICES MANAGEMENT</div>
          <h2 className="banner-title">Manage your services with ease</h2>
          <p className="banner-text">
            Keep your service listings, availability and customer appointments
            organised in one place. Monitor your activity and manage your
            daily operations from your vendor dashboard.
          </p>
        </div>
        <div className="banner-icon">🔧</div>
      </section>

      <section className="stats" aria-label="Home Services summary">
        {cards.map((card) => (
          <Link href={card.href} key={card.title} className="stat-card">
            <div className="stat-top">
              <span className={`stat-icon ${card.color}`}>{card.icon}</span>
              <span className="stat-arrow">↗</span>
            </div>
            <div className="stat-label">{card.title}</div>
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
              key={action.title}
            >
              <span className="action-icon">{action.icon}</span>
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
          <h2 className="section-title">Recent Appointments</h2>
          <Link
            href="/home-services/appointments"
            className="text-link"
          >
            View all appointments →
          </Link>
        </div>

        {loading ? (
          <div className="empty">Loading appointments...</div>
        ) : appointments.length === 0 ? (
          <div className="empty">
            No appointments yet. Appointments linked to your application will
            appear here.
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {[...appointments]
                  .sort((a, b) =>
                    b.appointmentDate.localeCompare(a.appointmentDate)
                  )
                  .slice(0, 5)
                  .map((appointment) => (
                    <tr key={appointment.id}>
                      <td>{appointment.customerName}</td>
                      <td>{appointment.serviceName}</td>
                      <td>{appointment.appointmentDate || "—"}</td>
                      <td>
                        <span className="status-pill">
                          {appointment.appointmentStatus.replaceAll("_", " ")}
                        </span>
                      </td>
                      <td>
                        <Link
                          href="/home-services/appointments"
                          className="text-link"
                        >
                          View details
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
