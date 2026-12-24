// "use client";

// import Link from "next/link";
// import { useEffect, useMemo, useState } from "react";
// import {
//   collection,
//   onSnapshot,
//   query,
//   where,
// } from "firebase/firestore";
// import { db } from "@/lib/firebase/config";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

// type AppointmentRecord = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   appointmentReference: string;
//   serviceId: string;
//   serviceName: string;
//   customerName: string;
//   customerPhone: string;
//   customerEmail: string;
//   appointmentDate: string;
//   startTime: string;
//   endTime: string;
//   address: string;
//   city: string;
//   notes: string;
//   appointmentStatus: string;
//   paymentStatus: string;
//   totalAmountPaise: number;
//   currency: string;
//   createdAt?: unknown;
// };

// const APPOINTMENT_STATUSES = [
//   "ALL",
//   "PENDING",
//   "REQUESTED",
//   "PENDING_CONFIRMATION",
//   "CONFIRMED",
//   "IN_PROGRESS",
//   "COMPLETED",
//   "CANCELLED",
//   "REJECTED",
//   "NO_SHOW",
// ];

// const PAYMENT_STATUSES = [
//   "ALL",
//   "PENDING",
//   "PAID",
//   "FAILED",
//   "REFUNDED",
//   "PARTIALLY_REFUNDED",
// ];

// function normaliseStatus(value: unknown): string {
//   return String(value ?? "PENDING").trim().toUpperCase();
// }

// function formatAmount(amountPaise: number, currency: string) {
//   const amount = Number.isFinite(amountPaise) ? amountPaise / 100 : 0;

//   try {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: currency || "INR",
//       maximumFractionDigits: 2,
//     }).format(amount);
//   } catch {
//     return `₹${amount.toLocaleString("en-IN")}`;
//   }
// }

// function formatDate(value: string) {
//   if (!value) return "—";

//   const parsed = new Date(`${value.slice(0, 10)}T00:00:00`);

//   if (Number.isNaN(parsed.getTime())) return value;

//   return parsed.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// }

// function getStatusStyle(status: string): React.CSSProperties {
//   if (
//     ["CONFIRMED", "IN_PROGRESS", "COMPLETED", "PAID"].includes(status)
//   ) {
//     return { background: "#E9F9EE", color: "#237A43" };
//   }

//   if (["CANCELLED", "REJECTED", "FAILED", "NO_SHOW"].includes(status)) {
//     return { background: "#FFF0F0", color: "#B42318" };
//   }

//   if (
//     ["PENDING", "REQUESTED", "PENDING_CONFIRMATION", "UNKNOWN"].includes(status)
//   ) {
//     return { background: "#FFF1E4", color: "#A9510C" };
//   }

//   return { background: "#F0F0F0", color: "#555" };
// }

// export default function HomeServicesAppointmentsPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [search, setSearch] = useState("");
//   const [appointmentStatus, setAppointmentStatus] = useState("ALL");
//   const [paymentStatus, setPaymentStatus] = useState("ALL");
//   const [dateFilter, setDateFilter] = useState("");
//   const [selectedAppointment, setSelectedAppointment] =
//     useState<AppointmentRecord | null>(null);

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");

//     const appointmentsQuery = query(
//       collection(db, "appointments"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     return onSnapshot(
//       appointmentsQuery,
//       (snapshot) => {
//         setAppointments(
//           snapshot.docs.map((item) => {
//             const data = item.data();

//             return {
//               id: item.id,
//               applicationId: String(data.applicationId ?? ""),
//               ownerUid: String(data.ownerUid ?? ""),
//               appointmentReference: String(
//                 data.appointmentReference ??
//                   data.appointmentNumber ??
//                   item.id
//               ),
//               serviceId: String(data.serviceId ?? ""),
//               serviceName: String(data.serviceName ?? "Service"),
//               customerName: String(
//                 data.customerName ?? data.guestName ?? "Customer"
//               ),
//               customerPhone: String(
//                 data.customerPhone ?? data.guestPhone ?? ""
//               ),
//               customerEmail: String(
//                 data.customerEmail ?? data.guestEmail ?? ""
//               ),
//               appointmentDate: String(
//                 data.appointmentDate ?? data.date ?? ""
//               ),
//               startTime: String(data.startTime ?? ""),
//               endTime: String(data.endTime ?? ""),
//               address: String(data.address ?? data.serviceAddress ?? ""),
//               city: String(data.city ?? ""),
//               notes: String(data.notes ?? data.customerNotes ?? ""),
//               appointmentStatus: normaliseStatus(
//                 data.appointmentStatus ?? data.status
//               ),
//               paymentStatus: normaliseStatus(data.paymentStatus),
//               totalAmountPaise: Number(
//                 data.totalAmountPaise ?? data.amountPaise ?? 0
//               ),
//               currency: String(data.currency ?? "INR"),
//               createdAt: data.createdAt,
//             };
//           })
//         );

//         setLoading(false);
//       },
//       () => {
//         setError(
//           "Unable to load appointments. Verify your Firestore permissions and appointment data schema."
//         );
//         setLoading(false);
//       }
//     );
//   }, [user?.uid, applicationId]);

//   const filteredAppointments = useMemo(() => {
//     const term = search.trim().toLowerCase();

//     return [...appointments]
//       .filter((appointment) => {
//         const matchesSearch =
//           !term ||
//           appointment.appointmentReference.toLowerCase().includes(term) ||
//           appointment.customerName.toLowerCase().includes(term) ||
//           appointment.customerPhone.toLowerCase().includes(term) ||
//           appointment.customerEmail.toLowerCase().includes(term) ||
//           appointment.serviceName.toLowerCase().includes(term) ||
//           appointment.city.toLowerCase().includes(term);

//         const matchesAppointmentStatus =
//           appointmentStatus === "ALL" ||
//           appointment.appointmentStatus === appointmentStatus;

//         const matchesPaymentStatus =
//           paymentStatus === "ALL" ||
//           appointment.paymentStatus === paymentStatus;

//         const matchesDate =
//           !dateFilter ||
//           appointment.appointmentDate.slice(0, 10) === dateFilter;

//         return (
//           matchesSearch &&
//           matchesAppointmentStatus &&
//           matchesPaymentStatus &&
//           matchesDate
//         );
//       })
//       .sort((a, b) => {
//         const first = `${a.appointmentDate} ${a.startTime}`;
//         const second = `${b.appointmentDate} ${b.startTime}`;
//         return first.localeCompare(second);
//       });
//   }, [
//     appointments,
//     search,
//     appointmentStatus,
//     paymentStatus,
//     dateFilter,
//   ]);

//   const pendingCount = appointments.filter((item) =>
//     ["PENDING", "REQUESTED", "PENDING_CONFIRMATION"].includes(
//       item.appointmentStatus
//     )
//   ).length;

//   const confirmedCount = appointments.filter(
//     (item) => item.appointmentStatus === "CONFIRMED"
//   ).length;

//   const completedCount = appointments.filter(
//     (item) => item.appointmentStatus === "COMPLETED"
//   ).length;

//   const today = new Date().toISOString().slice(0, 10);

//   const todayCount = appointments.filter(
//     (item) => item.appointmentDate.slice(0, 10) === today
//   ).length;

//   const paidAmountPaise = appointments
//     .filter((item) => item.paymentStatus === "PAID")
//     .reduce((sum, item) => sum + item.totalAmountPaise, 0);

//   return (
//     <main style={styles.page}>
//       <header style={styles.header}>
//         <div>
//           <Link href="/home-services" style={styles.backLink}>
//             ← Home Services dashboard
//           </Link>
//           <div style={styles.eyebrow}>HOME SERVICES</div>
//           <h1 style={styles.title}>Appointments</h1>
//           <p style={styles.subtitle}>
//             Review customer requests, service schedules, booking statuses, and
//             recorded payment information.
//           </p>
//         </div>
//       </header>

//       {error && <div style={styles.error}>{error}</div>}

//       {!user && (
//         <div style={styles.notice}>
//           Please sign in to view appointments.
//         </div>
//       )}

//       {user && !applicationId && (
//         <div style={styles.notice}>
//           Your vendor application could not be identified.
//         </div>
//       )}

//       <section style={styles.statsGrid}>
//         <div style={styles.statCard}>
//           <div style={styles.statLabel}>Total appointments</div>
//           <div style={styles.statValue}>
//             {loading ? "—" : appointments.length}
//           </div>
//         </div>

//         <div style={styles.statCard}>
//           <div style={styles.statLabel}>Awaiting action</div>
//           <div style={styles.statValue}>
//             {loading ? "—" : pendingCount}
//           </div>
//         </div>

//         <div style={styles.statCard}>
//           <div style={styles.statLabel}>Confirmed</div>
//           <div style={styles.statValue}>
//             {loading ? "—" : confirmedCount}
//           </div>
//         </div>

//         <div style={styles.statCard}>
//           <div style={styles.statLabel}>Completed</div>
//           <div style={styles.statValue}>
//             {loading ? "—" : completedCount}
//           </div>
//         </div>

//         <div style={styles.statCard}>
//           <div style={styles.statLabel}>Today's appointments</div>
//           <div style={styles.statValue}>
//             {loading ? "—" : todayCount}
//           </div>
//         </div>

//         <div style={styles.statCard}>
//           <div style={styles.statLabel}>Recorded paid amount</div>
//           <div style={styles.statValueSmall}>
//             {loading ? "—" : formatAmount(paidAmountPaise, "INR")}
//           </div>
//           <div style={styles.statHint}>
//             Based on appointment records marked PAID, not a payout statement.
//           </div>
//         </div>
//       </section>

//       <section style={styles.filters}>
//         <input
//           value={search}
//           onChange={(event) => setSearch(event.target.value)}
//           placeholder="Search reference, customer, phone, or service..."
//           style={styles.search}
//         />

//         <input
//           type="date"
//           value={dateFilter}
//           onChange={(event) => setDateFilter(event.target.value)}
//           style={styles.filter}
//           aria-label="Filter appointments by date"
//         />

//         <select
//           value={appointmentStatus}
//           onChange={(event) => setAppointmentStatus(event.target.value)}
//           style={styles.filter}
//           aria-label="Filter by appointment status"
//         >
//           {APPOINTMENT_STATUSES.map((status) => (
//             <option key={status} value={status}>
//               {status === "ALL"
//                 ? "All appointment statuses"
//                 : status.replaceAll("_", " ")}
//             </option>
//           ))}
//         </select>

//         <select
//           value={paymentStatus}
//           onChange={(event) => setPaymentStatus(event.target.value)}
//           style={styles.filter}
//           aria-label="Filter by payment status"
//         >
//           {PAYMENT_STATUSES.map((status) => (
//             <option key={status} value={status}>
//               {status === "ALL"
//                 ? "All payment statuses"
//                 : status.replaceAll("_", " ")}
//             </option>
//           ))}
//         </select>

//         <button
//           type="button"
//           style={styles.secondaryButton}
//           onClick={() => {
//             setSearch("");
//             setDateFilter("");
//             setAppointmentStatus("ALL");
//             setPaymentStatus("ALL");
//           }}
//         >
//           Reset filters
//         </button>
//       </section>

//       {loading ? (
//         <div style={styles.empty}>Loading appointments...</div>
//       ) : filteredAppointments.length === 0 ? (
//         <div style={styles.empty}>
//           <div style={styles.emptyIcon}>▣</div>
//           <h3 style={{ margin: "0 0 7px" }}>No appointments found</h3>
//           <p style={{ margin: 0 }}>
//             Try another search or adjust the filters.
//           </p>
//         </div>
//       ) : (
//         <div style={styles.tableWrap}>
//           <table style={styles.table}>
//             <thead>
//               <tr>
//                 <th style={styles.th}>Reference</th>
//                 <th style={styles.th}>Customer</th>
//                 <th style={styles.th}>Service</th>
//                 <th style={styles.th}>Date and time</th>
//                 <th style={styles.th}>Amount</th>
//                 <th style={styles.th}>Appointment status</th>
//                 <th style={styles.th}>Payment</th>
//                 <th style={styles.th}>Details</th>
//               </tr>
//             </thead>

//             <tbody>
//               {filteredAppointments.map((appointment) => (
//                 <tr key={appointment.id}>
//                   <td style={styles.td}>
//                     <strong>{appointment.appointmentReference}</strong>
//                   </td>

//                   <td style={styles.td}>
//                     <strong>{appointment.customerName}</strong>
//                     {appointment.customerPhone && (
//                       <small style={styles.subText}>
//                         {appointment.customerPhone}
//                       </small>
//                     )}
//                     {appointment.customerEmail && (
//                       <small style={styles.subText}>
//                         {appointment.customerEmail}
//                       </small>
//                     )}
//                   </td>

//                   <td style={styles.td}>{appointment.serviceName}</td>

//                   <td style={styles.td}>
//                     <div>{formatDate(appointment.appointmentDate)}</div>
//                     <small style={styles.subText}>
//                       {appointment.startTime || "—"}
//                       {appointment.endTime
//                         ? ` – ${appointment.endTime}`
//                         : ""}
//                     </small>
//                   </td>

//                   <td style={styles.td}>
//                     {formatAmount(
//                       appointment.totalAmountPaise,
//                       appointment.currency
//                     )}
//                   </td>

//                   <td style={styles.td}>
//                     <span
//                       style={{
//                         ...styles.badge,
//                         ...getStatusStyle(appointment.appointmentStatus),
//                       }}
//                     >
//                       {appointment.appointmentStatus.replaceAll("_", " ")}
//                     </span>
//                   </td>

//                   <td style={styles.td}>
//                     <span
//                       style={{
//                         ...styles.badge,
//                         ...getStatusStyle(appointment.paymentStatus),
//                       }}
//                     >
//                       {appointment.paymentStatus.replaceAll("_", " ")}
//                     </span>
//                   </td>

//                   <td style={styles.td}>
//                     <button
//                       type="button"
//                       style={styles.viewButton}
//                       onClick={() => setSelectedAppointment(appointment)}
//                     >
//                       View details
//                     </button>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}

//       <p style={styles.footerNote}>
//         This page displays recorded appointment data. It does not confirm or
//         cancel appointments, issue refunds, change payment status, or guarantee
//         appointment capacity. Those actions must be validated by the trusted
//         backend.
//       </p>

//       {selectedAppointment && (
//         <div
//           style={styles.modalBackdrop}
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget) {
//               setSelectedAppointment(null);
//             }
//           }}
//         >
//           <section
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="appointment-modal-title"
//             style={styles.modal}
//           >
//             <div style={styles.modalHeader}>
//               <div>
//                 <div style={styles.eyebrow}>APPOINTMENT DETAILS</div>
//                 <h2 id="appointment-modal-title" style={styles.modalTitle}>
//                   {selectedAppointment.appointmentReference}
//                 </h2>
//               </div>

//               <button
//                 type="button"
//                 style={styles.closeButton}
//                 onClick={() => setSelectedAppointment(null)}
//                 aria-label="Close appointment details"
//               >
//                 ✕
//               </button>
//             </div>

//             <div style={styles.detailsGrid}>
//               <Detail label="Customer" value={selectedAppointment.customerName} />
//               <Detail
//                 label="Phone"
//                 value={selectedAppointment.customerPhone || "—"}
//               />
//               <Detail
//                 label="Email"
//                 value={selectedAppointment.customerEmail || "—"}
//               />
//               <Detail label="Service" value={selectedAppointment.serviceName} />
//               <Detail
//                 label="Appointment date"
//                 value={formatDate(selectedAppointment.appointmentDate)}
//               />
//               <Detail
//                 label="Time"
//                 value={
//                   selectedAppointment.startTime
//                     ? `${selectedAppointment.startTime}${
//                         selectedAppointment.endTime
//                           ? ` – ${selectedAppointment.endTime}`
//                           : ""
//                       }`
//                     : "—"
//                 }
//               />
//               <Detail
//                 label="Service address"
//                 value={selectedAppointment.address || "—"}
//               />
//               <Detail
//                 label="City"
//                 value={selectedAppointment.city || "—"}
//               />
//               <Detail
//                 label="Amount"
//                 value={formatAmount(
//                   selectedAppointment.totalAmountPaise,
//                   selectedAppointment.currency
//                 )}
//               />
//               <Detail
//                 label="Appointment status"
//                 value={selectedAppointment.appointmentStatus}
//               />
//               <Detail
//                 label="Payment status"
//                 value={selectedAppointment.paymentStatus}
//               />
//               <Detail
//                 label="Customer notes"
//                 value={selectedAppointment.notes || "No notes provided."}
//               />
//             </div>

//             <div style={styles.modalActions}>
//               <button
//                 type="button"
//                 style={styles.primaryButton}
//                 onClick={() => setSelectedAppointment(null)}
//               >
//                 Close details
//               </button>
//             </div>
//           </section>
//         </div>
//       )}
//     </main>
//   );
// }

// function Detail({ label, value }: { label: string; value: string }) {
//   return (
//     <div style={styles.detailItem}>
//       <div style={styles.detailLabel}>{label}</div>
//       <div style={styles.detailValue}>{value || "—"}</div>
//     </div>
//   );
// }

// const styles: Record<string, React.CSSProperties> = {
//   page: { padding: 28, minHeight: "100%", background: "#FFFDFC", color: "#292929" },
//   header: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 24 },
//   backLink: { display: "inline-block", color: "#E96C12", textDecoration: "none", fontSize: 12, fontWeight: 700, marginBottom: 14 },
//   eyebrow: { fontSize: 11, fontWeight: 800, letterSpacing: 1.3, color: "#E96C12" },
//   title: { margin: "7px 0", fontSize: 28, fontWeight: 800 },
//   subtitle: { color: "#777", fontSize: 13, lineHeight: 1.6, margin: 0, maxWidth: 700 },
//   error: { padding: 12, borderRadius: 9, color: "#B42318", background: "#FFF0F0", marginBottom: 14, fontSize: 13 },
//   notice: { background: "#FFF4E8", border: "1px solid #F9D8B6", color: "#8D4A0B", padding: 14, borderRadius: 10, marginBottom: 16, fontSize: 13 },
//   statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(175px,1fr))", gap: 14, marginBottom: 22 },
//   statCard: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 13, padding: 17, minWidth: 0 },
//   statLabel: { fontSize: 12, color: "#777" },
//   statValue: { fontSize: 27, fontWeight: 800, marginTop: 9 },
//   statValueSmall: { fontSize: 18, fontWeight: 800, marginTop: 9, overflowWrap: "anywhere" },
//   statHint: { fontSize: 10, color: "#888", marginTop: 7, lineHeight: 1.5 },
//   filters: { display: "flex", gap: 11, flexWrap: "wrap", marginBottom: 18, alignItems: "center" },
//   search: { flex: "1 1 260px", minWidth: 0, padding: "11px 13px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 13, background: "#fff" },
//   filter: { padding: "11px 12px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 12, background: "#fff" },
//   secondaryButton: { border: "1px solid #E8DCD0", borderRadius: 8, background: "#fff", color: "#51473F", padding: "10px 12px", fontWeight: 700, fontSize: 12, cursor: "pointer" },
//   empty: { textAlign: "center", padding: 45, border: "1px dashed #E5D7CA", borderRadius: 14, background: "#fff", color: "#777" },
//   emptyIcon: { fontSize: 36, color: "#F07818", marginBottom: 10 },
//   tableWrap: { overflowX: "auto", border: "1px solid #F0E8E0", borderRadius: 13, background: "#fff" },
//   table: { width: "100%", borderCollapse: "collapse", minWidth: 1150 },
//   th: { background: "#FFF7F0", color: "#6F6258", padding: 13, textAlign: "left", fontSize: 11, whiteSpace: "nowrap" },
//   td: { borderTop: "1px solid #F3ECE5", padding: 13, fontSize: 12, verticalAlign: "top" },
//   subText: { display: "block", marginTop: 4, fontSize: 10, color: "#888", maxWidth: 170, overflowWrap: "anywhere" },
//   badge: { display: "inline-block", fontSize: 10, fontWeight: 800, padding: "6px 8px", borderRadius: 20, whiteSpace: "nowrap" },
//   viewButton: { border: "1px solid #F4CBA8", borderRadius: 7, background: "#FFF4E8", color: "#A9510C", padding: "7px 10px", cursor: "pointer", fontWeight: 700, fontSize: 11, whiteSpace: "nowrap" },
//   footerNote: { color: "#888", fontSize: 11, lineHeight: 1.6, marginTop: 17 },
//   modalBackdrop: { position: "fixed", inset: 0, zIndex: 1000, background: "rgba(28,20,12,.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: 18 },
//   modal: { width: "100%", maxWidth: 750, maxHeight: "90vh", overflowY: "auto", background: "#fff", borderRadius: 16, padding: 23, boxShadow: "0 20px 70px rgba(0,0,0,.2)" },
//   modalHeader: { display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 20 },
//   modalTitle: { margin: "7px 0 0", fontSize: 21, fontWeight: 800 },
//   closeButton: { width: 34, height: 34, border: "1px solid #E8DCD0", borderRadius: 8, background: "#fff", cursor: "pointer" },
//   detailsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 12 },
//   detailItem: { padding: 12, border: "1px solid #F0E8E0", borderRadius: 9, minWidth: 0 },
//   detailLabel: { fontSize: 10, color: "#888", marginBottom: 6 },
//   detailValue: { fontSize: 13, fontWeight: 700, overflowWrap: "anywhere", whiteSpace: "pre-wrap" },
//   modalActions: { display: "flex", justifyContent: "flex-end", marginTop: 22 },
//   primaryButton: { border: 0, borderRadius: 9, background: "#F07818", color: "#fff", padding: "11px 16px", fontWeight: 700, fontSize: 13, cursor: "pointer" },
// };

































"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type AppointmentRecord = {
  id: string;
  applicationId: string;
  ownerUid: string;
  appointmentReference: string;
  serviceId: string;
  serviceName: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  address: string;
  city: string;
  notes: string;
  appointmentStatus: string;
  paymentStatus: string;
  totalAmountPaise: number;
  currency: string;
  createdAt?: unknown;
};

const APPOINTMENT_STATUSES = [
  "ALL",
  "PENDING",
  "REQUESTED",
  "PENDING_CONFIRMATION",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
  "NO_SHOW",
];

const PAYMENT_STATUSES = [
  "ALL",
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
  "PARTIALLY_REFUNDED",
];

function normaliseStatus(value: unknown): string {
  return String(value ?? "PENDING").trim().toUpperCase();
}

function formatAmount(amountPaise: number, currency: string) {
  const amount = Number.isFinite(amountPaise) ? amountPaise / 100 : 0;

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `₹${amount.toLocaleString("en-IN")}`;
  }
}

function formatDate(value: string) {
  if (!value) return "—";

  const parsed = new Date(`${value.slice(0, 10)}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return value;

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusClass(status: string) {
  if (["CONFIRMED", "IN_PROGRESS", "COMPLETED", "PAID"].includes(status)) {
    return "success";
  }

  if (["CANCELLED", "REJECTED", "FAILED", "NO_SHOW"].includes(status)) {
    return "danger";
  }

  if (
    ["PENDING", "REQUESTED", "PENDING_CONFIRMATION", "UNKNOWN"].includes(status)
  ) {
    return "warning";
  }

  return "neutral";
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="detail-item">
      <div className="detail-label">{label}</div>
      <div className="detail-value">{value || "—"}</div>
    </div>
  );
}

export default function HomeServicesAppointmentsPage() {
  const { user, applicationId } = useVendorDashboard();

  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [appointmentStatus, setAppointmentStatus] = useState("ALL");
  const [paymentStatus, setPaymentStatus] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedAppointment, setSelectedAppointment] =
    useState<AppointmentRecord | null>(null);

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const appointmentsQuery = query(
      collection(db, "appointments"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    return onSnapshot(
      appointmentsQuery,
      (snapshot) => {
        setAppointments(
          snapshot.docs.map((item) => {
            const data = item.data();

            return {
              id: item.id,
              applicationId: String(data.applicationId ?? ""),
              ownerUid: String(data.ownerUid ?? ""),
              appointmentReference: String(
                data.appointmentReference ?? data.appointmentNumber ?? item.id
              ),
              serviceId: String(data.serviceId ?? ""),
              serviceName: String(data.serviceName ?? "Service"),
              customerName: String(
                data.customerName ?? data.guestName ?? "Customer"
              ),
              customerPhone: String(
                data.customerPhone ?? data.guestPhone ?? ""
              ),
              customerEmail: String(
                data.customerEmail ?? data.guestEmail ?? ""
              ),
              appointmentDate: String(
                data.appointmentDate ?? data.date ?? ""
              ),
              startTime: String(data.startTime ?? ""),
              endTime: String(data.endTime ?? ""),
              address: String(data.address ?? data.serviceAddress ?? ""),
              city: String(data.city ?? ""),
              notes: String(data.notes ?? data.customerNotes ?? ""),
              appointmentStatus: normaliseStatus(
                data.appointmentStatus ?? data.status
              ),
              paymentStatus: normaliseStatus(data.paymentStatus),
              totalAmountPaise: Number(
                data.totalAmountPaise ?? data.amountPaise ?? 0
              ),
              currency: String(data.currency ?? "INR"),
              createdAt: data.createdAt,
            };
          })
        );

        setLoading(false);
      },
      () => {
        setError(
          "Unable to load appointments. Verify your Firestore permissions and appointment data schema."
        );
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  const filteredAppointments = useMemo(() => {
    const term = search.trim().toLowerCase();

    return [...appointments]
      .filter((appointment) => {
        const matchesSearch =
          !term ||
          appointment.appointmentReference.toLowerCase().includes(term) ||
          appointment.customerName.toLowerCase().includes(term) ||
          appointment.customerPhone.toLowerCase().includes(term) ||
          appointment.customerEmail.toLowerCase().includes(term) ||
          appointment.serviceName.toLowerCase().includes(term) ||
          appointment.city.toLowerCase().includes(term);

        const matchesAppointmentStatus =
          appointmentStatus === "ALL" ||
          appointment.appointmentStatus === appointmentStatus;

        const matchesPaymentStatus =
          paymentStatus === "ALL" ||
          appointment.paymentStatus === paymentStatus;

        const matchesDate =
          !dateFilter ||
          appointment.appointmentDate.slice(0, 10) === dateFilter;

        return (
          matchesSearch &&
          matchesAppointmentStatus &&
          matchesPaymentStatus &&
          matchesDate
        );
      })
      .sort((a, b) => {
        const first = `${a.appointmentDate} ${a.startTime}`;
        const second = `${b.appointmentDate} ${b.startTime}`;
        return first.localeCompare(second);
      });
  }, [
    appointments,
    search,
    appointmentStatus,
    paymentStatus,
    dateFilter,
  ]);

  const pendingCount = appointments.filter((item) =>
    ["PENDING", "REQUESTED", "PENDING_CONFIRMATION"].includes(
      item.appointmentStatus
    )
  ).length;

  const confirmedCount = appointments.filter(
    (item) => item.appointmentStatus === "CONFIRMED"
  ).length;

  const completedCount = appointments.filter(
    (item) => item.appointmentStatus === "COMPLETED"
  ).length;

  const today = new Date().toISOString().slice(0, 10);

  const todayCount = appointments.filter(
    (item) => item.appointmentDate.slice(0, 10) === today
  ).length;

  const paidAmountPaise = appointments
    .filter((item) => item.paymentStatus === "PAID")
    .reduce((sum, item) => sum + item.totalAmountPaise, 0);

  const resetFilters = () => {
    setSearch("");
    setDateFilter("");
    setAppointmentStatus("ALL");
    setPaymentStatus("ALL");
  };

  return (
    <main className="appointments-page">
      <style jsx>{`
        .appointments-page {
          min-height: 100%;
          padding: 28px;
          color: #17243b;
          background: #f5f7fb;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 24px;
        }

        .back-link {
          display: inline-block;
          margin-bottom: 13px;
          color: #f47719;
          font-size: 12px;
          font-weight: 800;
          text-decoration: none;
        }

        .eyebrow {
          margin: 0 0 8px;
          color: #f47719;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        h1 {
          margin: 0;
          color: #07152d;
          font-size: clamp(25px, 4vw, 32px);
          font-weight: 850;
          letter-spacing: -0.7px;
        }

        .subtitle {
          margin: 9px 0 0;
          max-width: 680px;
          color: #6b778b;
          font-size: 14px;
          line-height: 1.6;
        }

        .header-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 13px;
          border: 1px solid #dce5f1;
          border-radius: 10px;
          color: #34445e;
          background: #fff;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
        }

        .header-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #20a46b;
        }

        .hero {
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 22px;
          padding: 25px 28px;
          border-radius: 16px;
          color: #fff;
          background: linear-gradient(115deg, #07152d, #102d52);
        }

        .hero::after {
          position: absolute;
          top: -75px;
          right: 70px;
          width: 210px;
          height: 210px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 50%;
          content: "";
        }

        .hero-content {
          position: relative;
          z-index: 1;
        }

        .hero-label {
          margin: 0 0 9px;
          color: #ffb16f;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .hero h2 {
          margin: 0;
          font-size: clamp(19px, 3vw, 25px);
          font-weight: 800;
        }

        .hero p:last-child {
          margin: 8px 0 0;
          color: #c4d1e2;
          font-size: 13px;
          line-height: 1.6;
        }

        .hero-icon {
          position: relative;
          z-index: 1;
          display: grid;
          width: 65px;
          height: 65px;
          flex-shrink: 0;
          place-items: center;
          border: 1px solid rgba(255, 255, 255, 0.18);
          border-radius: 18px;
          color: #ff9b4c;
          background: rgba(255, 255, 255, 0.09);
          font-size: 30px;
        }

        .stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 15px;
          margin-bottom: 22px;
        }

        .stat-card {
          min-width: 0;
          padding: 19px;
          border: 1px solid #e6ebf2;
          border-radius: 13px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.025);
        }

        .stat-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .stat-label {
          color: #738096;
          font-size: 12px;
          font-weight: 650;
        }

        .stat-icon {
          display: grid;
          width: 34px;
          height: 34px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 10px;
          color: #f47719;
          background: #fff2e8;
          font-size: 16px;
        }

        .stat-value {
          margin-top: 12px;
          color: #07152d;
          font-size: 27px;
          font-weight: 850;
          overflow-wrap: anywhere;
        }

        .stat-hint {
          margin-top: 6px;
          color: #8a95a6;
          font-size: 10px;
          line-height: 1.5;
        }

        .section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 13px;
        }

        .section-heading h2 {
          margin: 0;
          color: #07152d;
          font-size: 16px;
          font-weight: 800;
        }

        .section-heading span {
          color: #8994a6;
          font-size: 11px;
        }

        .filters-card {
          margin-bottom: 17px;
          padding: 18px;
          border: 1px solid #e6ebf2;
          border-radius: 13px;
          background: #fff;
        }

        .filters {
          display: grid;
          grid-template-columns: minmax(200px, 1.7fr) repeat(3, minmax(130px, 1fr)) auto;
          gap: 10px;
        }

        .search,
        .filter {
          width: 100%;
          min-width: 0;
          padding: 11px 12px;
          border: 1px solid #dfe5ee;
          border-radius: 9px;
          outline: none;
          color: #26364f;
          background: #fff;
          font-family: inherit;
          font-size: 12px;
        }

        .search:focus,
        .filter:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.1);
        }

        .reset-button {
          padding: 10px 13px;
          border: 1px solid #dfe5ee;
          border-radius: 9px;
          color: #42516a;
          background: #fff;
          font-size: 11px;
          font-weight: 750;
          cursor: pointer;
          white-space: nowrap;
        }

        .reset-button:hover {
          border-color: #f47719;
          color: #d9630d;
        }

        .message {
          margin-bottom: 16px;
          padding: 12px 14px;
          border-radius: 9px;
          font-size: 13px;
          line-height: 1.6;
        }

        .error {
          border: 1px solid #f0c3c3;
          color: #992525;
          background: #fff0f0;
        }

        .notice {
          border: 1px solid #f3d2aa;
          color: #825016;
          background: #fff6e9;
        }

        .table-card {
          overflow: hidden;
          border: 1px solid #e6ebf2;
          border-radius: 13px;
          background: #fff;
        }

        .table-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 17px 19px;
          border-bottom: 1px solid #edf0f5;
        }

        .table-header h2 {
          margin: 0;
          color: #07152d;
          font-size: 15px;
          font-weight: 800;
        }

        .result-count {
          color: #7b8799;
          font-size: 11px;
        }

        .table-wrap {
          overflow-x: auto;
        }

        table {
          width: 100%;
          min-width: 1050px;
          border-collapse: collapse;
          text-align: left;
        }

        th,
        td {
          padding: 14px 15px;
          border-bottom: 1px solid #edf0f5;
          font-size: 12px;
          vertical-align: middle;
        }

        th {
          color: #748096;
          background: #f8fafd;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.6px;
          text-transform: uppercase;
          white-space: nowrap;
        }

        td {
          color: #34435a;
        }

        tbody tr:last-child td {
          border-bottom: 0;
        }

        tbody tr:hover {
          background: #fbfcfe;
        }

        .primary-text {
          display: block;
          color: #07152d;
          font-weight: 750;
        }

        .sub-text {
          display: block;
          margin-top: 5px;
          color: #8a95a6;
          font-size: 10px;
          overflow-wrap: anywhere;
        }

        .badge {
          display: inline-flex;
          align-items: center;
          padding: 5px 9px;
          border-radius: 999px;
          font-size: 10px;
          font-weight: 800;
          white-space: nowrap;
        }

        .success {
          color: #197447;
          background: #e8f7ef;
        }

        .danger {
          color: #b42318;
          background: #fff0f0;
        }

        .warning {
          color: #a9510c;
          background: #fff1e4;
        }

        .neutral {
          color: #596579;
          background: #eef1f5;
        }

        .view-button {
          padding: 8px 11px;
          border: 1px solid #f5c59f;
          border-radius: 8px;
          color: #d96512;
          background: #fff5ed;
          font-size: 10px;
          font-weight: 800;
          cursor: pointer;
          white-space: nowrap;
        }

        .view-button:hover {
          color: #fff;
          border-color: #f47719;
          background: #f47719;
        }

        .empty {
          padding: 45px 18px;
          color: #7b8799;
          text-align: center;
        }

        .empty-icon {
          margin-bottom: 10px;
          font-size: 30px;
        }

        .empty h3 {
          margin: 0 0 7px;
          color: #07152d;
          font-size: 15px;
        }

        .empty p {
          margin: 0;
          font-size: 12px;
        }

        .footer-note {
          margin-top: 15px;
          color: #8994a6;
          font-size: 10px;
          line-height: 1.6;
        }

        .modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
          background: rgba(7, 21, 45, 0.58);
        }

        .modal {
          width: 100%;
          max-width: 750px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 23px;
          border: 1px solid #e6ebf2;
          border-radius: 16px;
          background: #fff;
          box-shadow: 0 20px 70px rgba(0, 0, 0, 0.2);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 15px;
          margin-bottom: 20px;
        }

        .modal-title {
          margin: 5px 0 0;
          color: #07152d;
          font-size: 21px;
          font-weight: 850;
          overflow-wrap: anywhere;
        }

        .close-button {
          width: 35px;
          height: 35px;
          flex-shrink: 0;
          border: 1px solid #e1e7ef;
          border-radius: 9px;
          color: #536078;
          background: #fff;
          font-size: 17px;
          cursor: pointer;
        }

        .details-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .detail-item {
          min-width: 0;
          padding: 13px;
          border: 1px solid #e8edf4;
          border-radius: 10px;
          background: #fbfcfe;
        }

        .detail-label {
          margin-bottom: 7px;
          color: #8792a4;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }

        .detail-value {
          color: #17243b;
          font-size: 12px;
          font-weight: 700;
          overflow-wrap: anywhere;
          white-space: pre-wrap;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          margin-top: 20px;
        }

        .primary-button {
          padding: 11px 17px;
          border: 0;
          border-radius: 9px;
          color: #fff;
          background: #f47719;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
        }

        .primary-button:hover {
          background: #dc650f;
        }

        @media (max-width: 1100px) {
          .filters {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .search {
            grid-column: span 2;
          }
        }

        @media (max-width: 750px) {
          .appointments-page {
            padding: 18px;
          }

          .page-header {
            flex-direction: column;
          }

          .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .hero {
            padding: 21px;
          }
        }

        @media (max-width: 480px) {
          .appointments-page {
            padding: 14px;
          }

          .stats {
            gap: 10px;
          }

          .stat-card {
            padding: 14px;
          }

          .stat-value {
            font-size: 23px;
          }

          .filters {
            grid-template-columns: 1fr;
          }

          .search {
            grid-column: auto;
          }

          .hero-icon {
            width: 48px;
            height: 48px;
            font-size: 23px;
          }

          .details-grid {
            grid-template-columns: 1fr;
          }

          .modal {
            padding: 17px;
          }
        }
      `}</style>

      <header className="page-header">
        <div>
          <Link href="/home-services" className="back-link">
            ← Home Services Dashboard
          </Link>
          <p className="eyebrow">Home Services / Operations</p>
          <h1>Appointments</h1>
          <p className="subtitle">
            Track customer appointments, service schedules, booking statuses
            and recorded payment information in one place.
          </p>
        </div>

        <div className="header-tag">
          <span className="header-dot" />
          Live appointment records
        </div>
      </header>

      <section className="hero">
        <div className="hero-content">
          <p className="hero-label">Appointment Management</p>
          <h2>Stay on top of every booking.</h2>
          <p>
            Review upcoming requests and monitor your completed service
            appointments.
          </p>
        </div>
        <div className="hero-icon">▣</div>
      </section>

      {error && <div className="message error">{error}</div>}

      {!user && (
        <div className="message notice">
          Please sign in to view appointments.
        </div>
      )}

      {user && !applicationId && (
        <div className="message notice">
          Your vendor application could not be identified.
        </div>
      )}

      <div className="section-heading">
        <h2>Appointment Overview</h2>
        <span>Summary of your appointment records</span>
      </div>

      <section className="stats" aria-label="Appointment summary">
        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Total appointments</span>
            <span className="stat-icon">▣</span>
          </div>
          <div className="stat-value">
            {loading ? "—" : appointments.length.toLocaleString("en-IN")}
          </div>
          <div className="stat-hint">All recorded appointments</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Awaiting action</span>
            <span className="stat-icon">◷</span>
          </div>
          <div className="stat-value">
            {loading ? "—" : pendingCount.toLocaleString("en-IN")}
          </div>
          <div className="stat-hint">Pending or requested appointments</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Confirmed</span>
            <span className="stat-icon">✓</span>
          </div>
          <div className="stat-value">
            {loading ? "—" : confirmedCount.toLocaleString("en-IN")}
          </div>
          <div className="stat-hint">Confirmed appointments</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Completed</span>
            <span className="stat-icon">★</span>
          </div>
          <div className="stat-value">
            {loading ? "—" : completedCount.toLocaleString("en-IN")}
          </div>
          <div className="stat-hint">Successfully completed services</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Today's appointments</span>
            <span className="stat-icon">▦</span>
          </div>
          <div className="stat-value">
            {loading ? "—" : todayCount.toLocaleString("en-IN")}
          </div>
          <div className="stat-hint">Appointments scheduled for today</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Recorded paid amount</span>
            <span className="stat-icon">₹</span>
          </div>
          <div className="stat-value" style={{ fontSize: 21 }}>
            {loading ? "—" : formatAmount(paidAmountPaise, "INR")}
          </div>
          <div className="stat-hint">
            Records marked PAID, not a payout statement
          </div>
        </article>
      </section>

      <section className="filters-card">
        <div className="section-heading">
          <h2>Find Appointments</h2>
          <span>Search and filter your records</span>
        </div>

        <div className="filters">
          <input
            className="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer, reference, phone or service..."
            aria-label="Search appointments"
          />

          <input
            className="filter"
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter appointments by date"
          />

          <select
            className="filter"
            value={appointmentStatus}
            onChange={(e) => setAppointmentStatus(e.target.value)}
            aria-label="Filter by appointment status"
          >
            {APPOINTMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status === "ALL"
                  ? "All appointment statuses"
                  : status.replaceAll("_", " ")}
              </option>
            ))}
          </select>

          <select
            className="filter"
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
            aria-label="Filter by payment status"
          >
            {PAYMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status === "ALL"
                  ? "All payment statuses"
                  : status.replaceAll("_", " ")}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="reset-button"
            onClick={resetFilters}
          >
            Reset filters
          </button>
        </div>
      </section>

      <section className="table-card">
        <div className="table-header">
          <h2>Appointment Records</h2>
          <span className="result-count">
            {loading ? "Loading..." : `${filteredAppointments.length} results`}
          </span>
        </div>

        {loading ? (
          <div className="empty">
            <div className="empty-icon">◷</div>
            <h3>Loading appointments</h3>
            <p>Please wait while your appointment records are fetched.</p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">▣</div>
            <h3>No appointments found</h3>
            <p>Try another search or adjust your filters.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Date and time</th>
                  <th>Amount</th>
                  <th>Appointment status</th>
                  <th>Payment</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredAppointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>
                      <span className="primary-text">
                        {appointment.appointmentReference}
                      </span>
                    </td>

                    <td>
                      <span className="primary-text">
                        {appointment.customerName}
                      </span>
                      {appointment.customerPhone && (
                        <span className="sub-text">
                          {appointment.customerPhone}
                        </span>
                      )}
                      {appointment.customerEmail && (
                        <span className="sub-text">
                          {appointment.customerEmail}
                        </span>
                      )}
                    </td>

                    <td>{appointment.serviceName}</td>

                    <td>
                      <span className="primary-text">
                        {formatDate(appointment.appointmentDate)}
                      </span>
                      <span className="sub-text">
                        {appointment.startTime || "—"}
                        {appointment.endTime
                          ? ` – ${appointment.endTime}`
                          : ""}
                      </span>
                    </td>

                    <td>
                      {formatAmount(
                        appointment.totalAmountPaise,
                        appointment.currency
                      )}
                    </td>

                    <td>
                      <span
                        className={`badge ${getStatusClass(
                          appointment.appointmentStatus
                        )}`}
                      >
                        {appointment.appointmentStatus.replaceAll("_", " ")}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`badge ${getStatusClass(
                          appointment.paymentStatus
                        )}`}
                      >
                        {appointment.paymentStatus.replaceAll("_", " ")}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="view-button"
                        onClick={() => setSelectedAppointment(appointment)}
                      >
                        View details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="footer-note">
        This page displays recorded appointment data. It does not confirm or
        cancel appointments, issue refunds, change payment status, or guarantee
        appointment capacity. Those actions must be validated by the trusted
        backend.
      </p>

      {selectedAppointment && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedAppointment(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="appointment-modal-title"
            className="modal"
          >
            <div className="modal-header">
              <div>
                <p className="eyebrow">Appointment Details</p>
                <h2 id="appointment-modal-title" className="modal-title">
                  {selectedAppointment.appointmentReference}
                </h2>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setSelectedAppointment(null)}
                aria-label="Close appointment details"
              >
                ✕
              </button>
            </div>

            <div className="details-grid">
              <Detail
                label="Customer"
                value={selectedAppointment.customerName}
              />
              <Detail
                label="Phone"
                value={selectedAppointment.customerPhone || "—"}
              />
              <Detail
                label="Email"
                value={selectedAppointment.customerEmail || "—"}
              />
              <Detail
                label="Service"
                value={selectedAppointment.serviceName}
              />
              <Detail
                label="Appointment date"
                value={formatDate(selectedAppointment.appointmentDate)}
              />
              <Detail
                label="Time"
                value={
                  selectedAppointment.startTime
                    ? `${selectedAppointment.startTime}${
                        selectedAppointment.endTime
                          ? ` – ${selectedAppointment.endTime}`
                          : ""
                      }`
                    : "—"
                }
              />
              <Detail
                label="Service address"
                value={selectedAppointment.address || "—"}
              />
              <Detail
                label="City"
                value={selectedAppointment.city || "—"}
              />
              <Detail
                label="Amount"
                value={formatAmount(
                  selectedAppointment.totalAmountPaise,
                  selectedAppointment.currency
                )}
              />
              <Detail
                label="Appointment status"
                value={selectedAppointment.appointmentStatus}
              />
              <Detail
                label="Payment status"
                value={selectedAppointment.paymentStatus}
              />
              <Detail
                label="Customer notes"
                value={selectedAppointment.notes || "No notes provided."}
              />
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="primary-button"
                onClick={() => setSelectedAppointment(null)}
              >
                Close details
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
