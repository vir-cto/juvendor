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

// type BookingRecord = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   bookingReference: string;
//   bookingType: string;
//   serviceName: string;
//   customerName: string;
//   customerPhone: string;
//   customerEmail: string;
//   bookingDate: string;
//   startTime: string;
//   endTime: string;
//   bookingStatus: string;
//   paymentStatus: string;
//   totalAmountPaise: number;
//   currency: string;
//   address: string;
//   notes: string;
//   createdAt: unknown;
// };

// const BOOKING_STATUSES = [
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

// function formatAmount(amountPaise: number, currency = "INR"): string {
//   const amount = Number.isFinite(amountPaise) ? amountPaise / 100 : 0;

//   try {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency,
//       maximumFractionDigits: 2,
//     }).format(amount);
//   } catch {
//     return `₹${amount.toLocaleString("en-IN")}`;
//   }
// }

// function timestampToMillis(value: unknown): number {
//   if (
//     typeof value === "object" &&
//     value !== null &&
//     "toMillis" in value &&
//     typeof value.toMillis === "function"
//   ) {
//     return value.toMillis();
//   }

//   if (typeof value === "string" || typeof value === "number") {
//     const millis = new Date(value).getTime();
//     return Number.isFinite(millis) ? millis : 0;
//   }

//   return 0;
// }

// function formatDate(value: string): string {
//   if (!value) return "—";

//   const parsed = new Date(`${value.slice(0, 10)}T00:00:00`);

//   if (Number.isNaN(parsed.getTime())) return value;

//   return parsed.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// }

// function formatDateTime(value: unknown): string {
//   const millis = timestampToMillis(value);

//   if (!millis) return "—";

//   return new Date(millis).toLocaleString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//     hour: "2-digit",
//     minute: "2-digit",
//   });
// }

// function getStatusStyle(status: string): React.CSSProperties {
//   if (
//     ["CONFIRMED", "IN_PROGRESS", "COMPLETED", "PAID"].includes(status)
//   ) {
//     return { background: "#E9F9EE", color: "#237A43" };
//   }

//   if (
//     ["CANCELLED", "REJECTED", "FAILED", "NO_SHOW"].includes(status)
//   ) {
//     return { background: "#FFF0F0", color: "#B42318" };
//   }

//   if (
//     [
//       "PENDING",
//       "REQUESTED",
//       "PENDING_CONFIRMATION",
//       "PARTIALLY_REFUNDED",
//     ].includes(status)
//   ) {
//     return { background: "#FFF1E4", color: "#A9510C" };
//   }

//   return { background: "#F0F0F0", color: "#555" };
// }

// export default function BookingsPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [bookings, setBookings] = useState<BookingRecord[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [search, setSearch] = useState("");
//   const [bookingStatus, setBookingStatus] = useState("ALL");
//   const [paymentStatus, setPaymentStatus] = useState("ALL");
//   const [dateFilter, setDateFilter] = useState("");
//   const [startDate, setStartDate] = useState("");
//   const [endDate, setEndDate] = useState("");

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");

//     const bookingsQuery = query(
//       collection(db, "bookings"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     return onSnapshot(
//       bookingsQuery,
//       (snapshot) => {
//         const parsed: BookingRecord[] = snapshot.docs.map((item) => {
//           const data = item.data();

//           return {
//             id: item.id,
//             applicationId: String(data.applicationId ?? ""),
//             ownerUid: String(data.ownerUid ?? ""),
//             bookingReference: String(
//               data.bookingReference ??
//                 data.bookingNumber ??
//                 item.id
//             ),
//             bookingType: String(
//               data.bookingType ?? data.moduleId ?? "BOOKING"
//             ),
//             serviceName: String(
//               data.serviceName ??
//                 data.propertyName ??
//                 data.packageName ??
//                 "Booking"
//             ),
//             customerName: String(
//               data.customerName ?? data.customer?.name ?? "Customer"
//             ),
//             customerPhone: String(
//               data.customerPhone ?? data.customer?.phone ?? ""
//             ),
//             customerEmail: String(
//               data.customerEmail ?? data.customer?.email ?? ""
//             ),
//             bookingDate: String(
//               data.bookingDate ?? data.checkInDate ?? data.date ?? ""
//             ),
//             startTime: String(data.startTime ?? ""),
//             endTime: String(data.endTime ?? ""),
//             bookingStatus: normaliseStatus(
//               data.bookingStatus ?? data.status
//             ),
//             paymentStatus: normaliseStatus(data.paymentStatus),
//             totalAmountPaise: Number(
//               data.totalAmountPaise ??
//                 data.totalPaise ??
//                 data.amountPaise ??
//                 0
//             ),
//             currency: String(data.currency ?? "INR"),
//             address: String(
//               data.address ??
//                 data.propertyAddress ??
//                 data.serviceAddress ??
//                 ""
//             ),
//             notes: String(data.notes ?? data.customerNotes ?? ""),
//             createdAt: data.createdAt ?? data.bookedAt ?? null,
//           };
//         });

//         setBookings(
//           parsed.sort(
//             (a, b) =>
//               timestampToMillis(b.createdAt) -
//               timestampToMillis(a.createdAt)
//           )
//         );

//         setLoading(false);
//       },
//       () => {
//         setError(
//           "Unable to load bookings. Check your Firestore permissions and booking data schema."
//         );
//         setLoading(false);
//       }
//     );
//   }, [user?.uid, applicationId]);

//   const filteredBookings = useMemo(() => {
//     const term = search.trim().toLowerCase();

//     return bookings.filter((booking) => {
//       const matchesSearch =
//         !term ||
//         booking.bookingReference.toLowerCase().includes(term) ||
//         booking.customerName.toLowerCase().includes(term) ||
//         booking.customerPhone.toLowerCase().includes(term) ||
//         booking.customerEmail.toLowerCase().includes(term) ||
//         booking.serviceName.toLowerCase().includes(term) ||
//         booking.bookingType.toLowerCase().includes(term);

//       const matchesBookingStatus =
//         bookingStatus === "ALL" ||
//         booking.bookingStatus === bookingStatus;

//       const matchesPaymentStatus =
//         paymentStatus === "ALL" ||
//         booking.paymentStatus === paymentStatus;

//       const date = booking.bookingDate.slice(0, 10);

//       const matchesDate = !dateFilter || date === dateFilter;
//       const matchesStart = !startDate || (date !== "" && date >= startDate);
//       const matchesEnd = !endDate || (date !== "" && date <= endDate);

//       return (
//         matchesSearch &&
//         matchesBookingStatus &&
//         matchesPaymentStatus &&
//         matchesDate &&
//         matchesStart &&
//         matchesEnd
//       );
//     });
//   }, [
//     bookings,
//     search,
//     bookingStatus,
//     paymentStatus,
//     dateFilter,
//     startDate,
//     endDate,
//   ]);

//   const today = new Date().toISOString().slice(0, 10);

//   const todayCount = bookings.filter(
//     (booking) => booking.bookingDate.slice(0, 10) === today
//   ).length;

//   const pendingCount = bookings.filter((booking) =>
//     ["PENDING", "REQUESTED", "PENDING_CONFIRMATION"].includes(
//       booking.bookingStatus
//     )
//   ).length;

//   const confirmedCount = bookings.filter(
//     (booking) => booking.bookingStatus === "CONFIRMED"
//   ).length;

//   const completedCount = bookings.filter(
//     (booking) => booking.bookingStatus === "COMPLETED"
//   ).length;

//   const paidAmountPaise = bookings
//     .filter((booking) => booking.paymentStatus === "PAID")
//     .reduce((sum, booking) => sum + booking.totalAmountPaise, 0);

//   function resetFilters() {
//     setSearch("");
//     setBookingStatus("ALL");
//     setPaymentStatus("ALL");
//     setDateFilter("");
//     setStartDate("");
//     setEndDate("");
//   }

//   return (
//     <main style={styles.page}>
//       <header style={styles.header}>
//         <div>
//           <Link href="/dashboard" style={styles.backLink}>
//             ← Dashboard
//           </Link>
//           <div style={styles.eyebrow}>BOOKING MANAGEMENT</div>
//           <h1 style={styles.title}>Bookings</h1>
//           <p style={styles.subtitle}>
//             Monitor customer reservations, service appointments, property
//             bookings, schedules, and recorded payment statuses.
//           </p>
//         </div>

//         <button
//           type="button"
//           style={styles.secondaryButton}
//           onClick={resetFilters}
//         >
//           Reset filters
//         </button>
//       </header>

//       {error && <div style={styles.error}>{error}</div>}

//       {!user && (
//         <div style={styles.notice}>Sign in to view your bookings.</div>
//       )}

//       {user && !applicationId && (
//         <div style={styles.notice}>
//           Your vendor application could not be identified.
//         </div>
//       )}

//       <section style={styles.statsGrid}>
//         <StatCard label="Total bookings" value={loading ? "—" : bookings.length} />
//         <StatCard label="Today's bookings" value={loading ? "—" : todayCount} />
//         <StatCard label="Awaiting confirmation" value={loading ? "—" : pendingCount} />
//         <StatCard label="Confirmed" value={loading ? "—" : confirmedCount} />
//         <StatCard label="Completed" value={loading ? "—" : completedCount} />
//         <StatCard
//           label="Recorded paid amount"
//           value={loading ? "—" : formatAmount(paidAmountPaise)}
//           small
//         />
//       </section>

//       <section style={styles.filters}>
//         <input
//           value={search}
//           onChange={(event) => setSearch(event.target.value)}
//           placeholder="Search booking, customer, phone, or service..."
//           style={styles.search}
//         />

//         <select
//           value={bookingStatus}
//           onChange={(event) => setBookingStatus(event.target.value)}
//           style={styles.filter}
//           aria-label="Filter by booking status"
//         >
//           {BOOKING_STATUSES.map((status) => (
//             <option key={status} value={status}>
//               {status === "ALL"
//                 ? "All booking statuses"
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

//         <input
//           type="date"
//           value={dateFilter}
//           onChange={(event) => {
//             setDateFilter(event.target.value);
//             setStartDate("");
//             setEndDate("");
//           }}
//           style={styles.filter}
//           aria-label="Filter by exact booking date"
//         />

//         <input
//           type="date"
//           value={startDate}
//           onChange={(event) => {
//             setStartDate(event.target.value);
//             setDateFilter("");
//           }}
//           style={styles.filter}
//           aria-label="Start date"
//         />

//         <input
//           type="date"
//           value={endDate}
//           min={startDate || undefined}
//           onChange={(event) => {
//             setEndDate(event.target.value);
//             setDateFilter("");
//           }}
//           style={styles.filter}
//           aria-label="End date"
//         />
//       </section>

//       {loading ? (
//         <div style={styles.empty}>Loading bookings...</div>
//       ) : filteredBookings.length === 0 ? (
//         <div style={styles.empty}>
//           <div style={styles.emptyIcon}>▣</div>
//           <h3 style={{ margin: "0 0 7px" }}>No bookings found</h3>
//           <p style={{ margin: 0 }}>
//             Change your filters or check again when new bookings arrive.
//           </p>
//         </div>
//       ) : (
//         <div style={styles.tableWrap}>
//           <table style={styles.table}>
//             <thead>
//               <tr>
//                 <th style={styles.th}>Booking reference</th>
//                 <th style={styles.th}>Customer</th>
//                 <th style={styles.th}>Service / property</th>
//                 <th style={styles.th}>Date and time</th>
//                 <th style={styles.th}>Amount</th>
//                 <th style={styles.th}>Booking status</th>
//                 <th style={styles.th}>Payment</th>
//                 <th style={styles.th}>Details</th>
//               </tr>
//             </thead>
//             <tbody>
//               {filteredBookings.map((booking) => (
//                 <tr key={booking.id}>
//                   <td style={styles.td}>
//                     <strong>{booking.bookingReference}</strong>
//                     <small style={styles.subText}>{booking.bookingType}</small>
//                   </td>

//                   <td style={styles.td}>
//                     <strong>{booking.customerName}</strong>
//                     <small style={styles.subText}>
//                       {booking.customerPhone || "Phone not provided"}
//                     </small>
//                   </td>

//                   <td style={styles.td}>{booking.serviceName}</td>

//                   <td style={styles.td}>
//                     {formatDate(booking.bookingDate)}
//                     <small style={styles.subText}>
//                       {booking.startTime || "—"}
//                       {booking.endTime ? ` – ${booking.endTime}` : ""}
//                     </small>
//                   </td>

//                   <td style={styles.td}>
//                     {formatAmount(
//                       booking.totalAmountPaise,
//                       booking.currency
//                     )}
//                   </td>

//                   <td style={styles.td}>
//                     <span
//                       style={{
//                         ...styles.badge,
//                         ...getStatusStyle(booking.bookingStatus),
//                       }}
//                     >
//                       {booking.bookingStatus.replaceAll("_", " ")}
//                     </span>
//                   </td>

//                   <td style={styles.td}>
//                     <span
//                       style={{
//                         ...styles.badge,
//                         ...getStatusStyle(booking.paymentStatus),
//                       }}
//                     >
//                       {booking.paymentStatus.replaceAll("_", " ")}
//                     </span>
//                   </td>

//                   <td style={styles.td}>
//                     <Link
//                       href={`/bookings/${encodeURIComponent(booking.id)}`}
//                       style={styles.detailsLink}
//                     >
//                       View booking →
//                     </Link>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}

//       <p style={styles.footerNote}>
//         Payment totals reflect records marked PAID; they are not payout
//         statements. Booking confirmation, cancellation, refunds, and capacity
//         enforcement must be validated by your trusted backend.
//       </p>
//     </main>
//   );
// }

// function StatCard({
//   label,
//   value,
//   small = false,
// }: {
//   label: string;
//   value: string | number;
//   small?: boolean;
// }) {
//   return (
//     <article style={styles.statCard}>
//       <div style={styles.statLabel}>{label}</div>
//       <div style={small ? styles.statValueSmall : styles.statValue}>
//         {value}
//       </div>
//     </article>
//   );
// }

// const styles: Record<string, React.CSSProperties> = {
//   page: { padding: 28, minHeight: "100%", background: "#FFFDFC", color: "#292929" },
//   header: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 24 },
//   backLink: { display: "inline-block", color: "#E96C12", textDecoration: "none", fontSize: 12, fontWeight: 700, marginBottom: 14 },
//   eyebrow: { fontSize: 11, fontWeight: 800, letterSpacing: 1.3, color: "#E96C12" },
//   title: { margin: "7px 0", fontSize: 28, fontWeight: 800 },
//   subtitle: { color: "#777", fontSize: 13, lineHeight: 1.6, margin: 0, maxWidth: 750 },
//   secondaryButton: { border: "1px solid #E8DCD0", borderRadius: 8, background: "#fff", color: "#51473F", padding: "10px 12px", fontWeight: 700, fontSize: 12, cursor: "pointer" },
//   error: { padding: 12, borderRadius: 9, color: "#B42318", background: "#FFF0F0", marginBottom: 14, fontSize: 13 },
//   notice: { background: "#FFF4E8", border: "1px solid #F9D8B6", color: "#8D4A0B", padding: 14, borderRadius: 10, marginBottom: 16, fontSize: 13 },
//   statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 14, marginBottom: 22 },
//   statCard: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 13, padding: 17, minWidth: 0 },
//   statLabel: { fontSize: 12, color: "#777" },
//   statValue: { fontSize: 27, fontWeight: 800, marginTop: 9 },
//   statValueSmall: { fontSize: 17, fontWeight: 800, marginTop: 9, overflowWrap: "anywhere" },
//   filters: { display: "flex", gap: 11, flexWrap: "wrap", marginBottom: 18, alignItems: "center" },
//   search: { flex: "1 1 260px", minWidth: 0, padding: "11px 13px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 13, background: "#fff" },
//   filter: { padding: "11px 12px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 12, background: "#fff" },
//   empty: { textAlign: "center", padding: 45, border: "1px dashed #E5D7CA", borderRadius: 14, background: "#fff", color: "#777" },
//   emptyIcon: { fontSize: 36, color: "#F07818", marginBottom: 10 },
//   tableWrap: { overflowX: "auto", border: "1px solid #F0E8E0", borderRadius: 13, background: "#fff" },
//   table: { width: "100%", borderCollapse: "collapse", minWidth: 1150 },
//   th: { background: "#FFF7F0", color: "#6F6258", padding: 13, textAlign: "left", fontSize: 11, whiteSpace: "nowrap" },
//   td: { borderTop: "1px solid #F3ECE5", padding: 13, fontSize: 12, verticalAlign: "top" },
//   subText: { display: "block", marginTop: 4, color: "#888", fontSize: 10, lineHeight: 1.5 },
//   badge: { display: "inline-block", fontSize: 10, fontWeight: 800, padding: "6px 8px", borderRadius: 20, whiteSpace: "nowrap" },
//   detailsLink: { color: "#B9580B", fontSize: 11, fontWeight: 800, textDecoration: "none", whiteSpace: "nowrap" },
//   footerNote: { color: "#888", fontSize: 11, lineHeight: 1.6, marginTop: 17 },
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

type BookingRecord = {
  id: string;
  applicationId: string;
  ownerUid: string;
  bookingReference: string;
  moduleId: string;
  serviceName: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  bookingStatus: string;
  paymentStatus: string;
  totalAmountPaise: number;
  advancePaidPaise: number;
  balanceDuePaise: number;
  currency: string;
  address: string;
  notes: string;
  createdAt: unknown;
};

/** Canonical booking statuses used across Stay + Home Services */
const BOOKING_STATUSES = [
  "ALL",
  "CREATED",
  "PAYMENT_PENDING",
  "CONFIRMED",
  "CHECK_IN_PENDING",
  "CHECKED_IN",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
  "NO_SHOW",
] as const;

const PAYMENT_STATUSES = [
  "ALL",
  "PENDING",
  "PAID",
  "PARTIALLY_PAID",
  "FAILED",
  "REFUNDED",
  "PARTIALLY_REFUNDED",
] as const;

function normaliseStatus(value: unknown): string {
  return String(value ?? "CREATED").trim().toUpperCase();
}

function formatAmount(amountPaise: number, currency = "INR"): string {
  const amount = Number.isFinite(amountPaise) ? amountPaise / 100 : 0;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `₹${amount.toLocaleString("en-IN")}`;
  }
}

function timestampToMillis(value: unknown): number {
  if (
    typeof value === "object" &&
    value !== null &&
    "toMillis" in value &&
    typeof (value as { toMillis: () => number }).toMillis === "function"
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }
  if (typeof value === "string" || typeof value === "number") {
    const millis = new Date(value).getTime();
    return Number.isFinite(millis) ? millis : 0;
  }
  return 0;
}

function formatDate(value: string): string {
  if (!value) return "—";
  const parsed = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status: string): React.CSSProperties {
  const s = normaliseStatus(status);
  if (
    ["CONFIRMED", "CHECKED_IN", "IN_PROGRESS", "COMPLETED", "PAID"].includes(s)
  ) {
    return { background: "#E9F9EE", color: "#237A43" };
  }
  if (["CANCELLED", "REJECTED", "FAILED", "NO_SHOW"].includes(s)) {
    return { background: "#FFF0F0", color: "#B42318" };
  }
  if (
    [
      "CREATED",
      "PAYMENT_PENDING",
      "CHECK_IN_PENDING",
      "PARTIALLY_PAID",
      "PARTIALLY_REFUNDED",
    ].includes(s)
  ) {
    return { background: "#FFF1E4", color: "#A9510C" };
  }
  return { background: "#F0F0F0", color: "#555" };
}

export default function BookingsPage() {
  const { user, applicationId } = useVendorDashboard();

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [bookingStatus, setBookingStatus] = useState("ALL");
  const [paymentStatus, setPaymentStatus] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const bookingsQuery = query(
      collection(db, "bookings"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    return onSnapshot(
      bookingsQuery,
      (snapshot) => {
        const parsed: BookingRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();

          const totalAmountPaise = Number(
            data.totalAmountPaise ?? data.totalPaise ?? data.amountPaise ?? 0
          );
          const advancePaidPaise = Number(
            data.advancePaidPaise ?? data.advanceAmountPaise ?? 0
          );

          return {
            id: docSnap.id,
            applicationId: String(data.applicationId ?? ""),
            ownerUid: String(data.ownerUid ?? ""),
            bookingReference: String(
              data.bookingReference ?? data.bookingNumber ?? docSnap.id
            ),
            moduleId: String(data.moduleId ?? data.bookingType ?? "STAY"),
            serviceName: String(
              data.serviceName ??
                data.propertyName ??
                data.packageName ??
                data.roomName ??
                "Booking"
            ),
            customerName: String(
              data.customerName ?? data.customer?.name ?? "Customer"
            ),
            customerPhone: String(
              data.customerPhone ?? data.customer?.phone ?? ""
            ),
            customerEmail: String(
              data.customerEmail ?? data.customer?.email ?? ""
            ),
            bookingDate: String(
              data.bookingDate ?? data.checkInDate ?? data.date ?? ""
            ),
            startTime: String(data.startTime ?? ""),
            endTime: String(data.endTime ?? ""),
            bookingStatus: normaliseStatus(data.bookingStatus ?? data.status),
            paymentStatus: normaliseStatus(data.paymentStatus),
            totalAmountPaise,
            advancePaidPaise,
            balanceDuePaise: Math.max(0, totalAmountPaise - advancePaidPaise),
            currency: String(data.currency ?? "INR"),
            address: String(
              data.address ??
                data.propertyAddress ??
                data.serviceAddress ??
                ""
            ),
            notes: String(data.notes ?? data.customerNotes ?? ""),
            createdAt: data.createdAt ?? data.bookedAt ?? null,
          };
        });

        setBookings(
          parsed.sort(
            (a, b) =>
              timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt)
          )
        );
        setLoading(false);
      },
      () => {
        setError(
          "Unable to load bookings. Check Firestore permissions and booking schema."
        );
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  const filteredBookings = useMemo(() => {
    const term = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const matchesSearch =
        !term ||
        booking.bookingReference.toLowerCase().includes(term) ||
        booking.customerName.toLowerCase().includes(term) ||
        booking.customerPhone.toLowerCase().includes(term) ||
        booking.customerEmail.toLowerCase().includes(term) ||
        booking.serviceName.toLowerCase().includes(term) ||
        booking.moduleId.toLowerCase().includes(term);

      const matchesBookingStatus =
        bookingStatus === "ALL" || booking.bookingStatus === bookingStatus;

      const matchesPaymentStatus =
        paymentStatus === "ALL" || booking.paymentStatus === paymentStatus;

      const date = booking.bookingDate.slice(0, 10);
      const matchesDate = !dateFilter || date === dateFilter;
      const matchesStart = !startDate || (date !== "" && date >= startDate);
      const matchesEnd = !endDate || (date !== "" && date <= endDate);

      return (
        matchesSearch &&
        matchesBookingStatus &&
        matchesPaymentStatus &&
        matchesDate &&
        matchesStart &&
        matchesEnd
      );
    });
  }, [
    bookings,
    search,
    bookingStatus,
    paymentStatus,
    dateFilter,
    startDate,
    endDate,
  ]);

  const today = new Date().toISOString().slice(0, 10);

  const todayCount = bookings.filter(
    (b) => b.bookingDate.slice(0, 10) === today
  ).length;

  const pendingCount = bookings.filter((b) =>
    ["CREATED", "PAYMENT_PENDING", "CHECK_IN_PENDING"].includes(b.bookingStatus)
  ).length;

  const confirmedCount = bookings.filter((b) =>
    ["CONFIRMED", "CHECKED_IN", "IN_PROGRESS"].includes(b.bookingStatus)
  ).length;

  const completedCount = bookings.filter(
    (b) => b.bookingStatus === "COMPLETED"
  ).length;

  const paidAmountPaise = bookings
    .filter((b) =>
      ["PAID", "PARTIALLY_PAID"].includes(b.paymentStatus)
    )
    .reduce((sum, b) => sum + b.advancePaidPaise || b.totalAmountPaise, 0);

  function resetFilters() {
    setSearch("");
    setBookingStatus("ALL");
    setPaymentStatus("ALL");
    setDateFilter("");
    setStartDate("");
    setEndDate("");
  }

  return (
    <main className="juone-bookings-page" style={styles.page}>
      <header style={styles.header}>
        <div>
          <Link href="/dashboard" style={styles.backLink}>
            ← Dashboard
          </Link>
          <div style={styles.eyebrow}>BOOKING MANAGEMENT</div>
          <h1 style={styles.title}>Bookings</h1>
          <p style={styles.subtitle}>
            Stay and Home Services reservations. Confirm after advance payment,
            record check-in / start, and mark complete. Money values are
            read-only snapshots.
          </p>
        </div>

        <button
          type="button"
          style={styles.secondaryButton}
          onClick={resetFilters}
        >
          Reset filters
        </button>
      </header>

      {error && <div style={styles.error}>{error}</div>}

      {!user && (
        <div style={styles.notice}>Sign in to view your bookings.</div>
      )}

      {user && !applicationId && (
        <div style={styles.notice}>
          Your vendor application could not be identified.
        </div>
      )}

      <section style={styles.statsGrid}>
        <StatCard
          label="Total bookings"
          value={loading ? "—" : bookings.length}
        />
        <StatCard
          label="Today"
          value={loading ? "—" : todayCount}
        />
        <StatCard
          label="Awaiting action"
          value={loading ? "—" : pendingCount}
        />
        <StatCard
          label="Active / confirmed"
          value={loading ? "—" : confirmedCount}
        />
        <StatCard
          label="Completed"
          value={loading ? "—" : completedCount}
        />
        <StatCard
          label="Recorded paid"
          value={loading ? "—" : formatAmount(paidAmountPaise)}
          small
        />
      </section>

      <section style={styles.filters}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search booking, customer, phone or service..."
          style={styles.search}
        />

        <select
          value={bookingStatus}
          onChange={(e) => setBookingStatus(e.target.value)}
          style={styles.filter}
          aria-label="Filter by booking status"
        >
          {BOOKING_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status === "ALL"
                ? "All booking statuses"
                : status.replaceAll("_", " ")}
            </option>
          ))}
        </select>

        <select
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
          style={styles.filter}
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

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value);
            setStartDate("");
            setEndDate("");
          }}
          style={styles.filter}
          aria-label="Filter by exact booking date"
        />

        <input
          type="date"
          value={startDate}
          onChange={(e) => {
            setStartDate(e.target.value);
            setDateFilter("");
          }}
          style={styles.filter}
          aria-label="Start date"
        />

        <input
          type="date"
          value={endDate}
          min={startDate || undefined}
          onChange={(e) => {
            setEndDate(e.target.value);
            setDateFilter("");
          }}
          style={styles.filter}
          aria-label="End date"
        />
      </section>

      {loading ? (
        <div style={styles.empty}>Loading bookings...</div>
      ) : filteredBookings.length === 0 ? (
        <div style={styles.empty}>
          <div style={styles.emptyIcon}>▣</div>
          <h3 style={{ margin: "0 0 7px" }}>No bookings found</h3>
          <p style={{ margin: 0 }}>
            Change your filters or wait for new bookings.
          </p>
        </div>
      ) : (
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Booking</th>
                <th style={styles.th}>Customer</th>
                <th style={styles.th}>Service / property</th>
                <th style={styles.th}>Date & time</th>
                <th style={styles.th}>Amount</th>
                <th style={styles.th}>Booking status</th>
                <th style={styles.th}>Payment</th>
                <th style={styles.th}>Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((booking) => (
                <tr key={booking.id}>
                  <td style={styles.td}>
                    <strong>{booking.bookingReference}</strong>
                    <small style={styles.subText}>{booking.moduleId}</small>
                  </td>

                  <td style={styles.td}>
                    <strong>{booking.customerName}</strong>
                    <small style={styles.subText}>
                      {booking.customerPhone || "Phone not provided"}
                    </small>
                  </td>

                  <td style={styles.td}>{booking.serviceName}</td>

                  <td style={styles.td}>
                    {formatDate(booking.bookingDate)}
                    <small style={styles.subText}>
                      {booking.startTime || "—"}
                      {booking.endTime ? ` – ${booking.endTime}` : ""}
                    </small>
                  </td>

                  <td style={styles.td}>
                    {formatAmount(booking.totalAmountPaise, booking.currency)}
                    {booking.balanceDuePaise > 0 && (
                      <small style={styles.subText}>
                        Balance:{" "}
                        {formatAmount(
                          booking.balanceDuePaise,
                          booking.currency
                        )}
                      </small>
                    )}
                  </td>

                  <td style={styles.td}>
                    <span
                      style={{
                        ...styles.badge,
                        ...getStatusStyle(booking.bookingStatus),
                      }}
                    >
                      {booking.bookingStatus.replaceAll("_", " ")}
                    </span>
                  </td>

                  <td style={styles.td}>
                    <span
                      style={{
                        ...styles.badge,
                        ...getStatusStyle(booking.paymentStatus),
                      }}
                    >
                      {booking.paymentStatus.replaceAll("_", " ")}
                    </span>
                  </td>

                  <td style={styles.td}>
                    <Link
                      href={`/bookings/${encodeURIComponent(booking.id)}`}
                      style={styles.detailsLink}
                    >
                      View booking →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <style jsx global>{`
        .juone-bookings-page input:focus,
        .juone-bookings-page select:focus {
          border-color: #F47719 !important;
          box-shadow: 0 0 0 3px rgba(244,119,25,.11);
          outline: none;
        }
        .juone-bookings-page tbody tr {
          transition: background .15s ease;
        }
        .juone-bookings-page tbody tr:hover {
          background: #FFFAF6;
        }
        .juone-bookings-page button:hover {
          filter: brightness(.98);
        }
        .juone-bookings-page a:hover {
          color: #E96C12 !important;
        }
        @media (max-width: 760px) {
          .juone-bookings-page { padding: 18px 14px !important; }
          .juone-bookings-page h1 { font-size: 26px !important; }
          .juone-bookings-page section[style] { min-width: 0; }
          .juone-bookings-page table { min-width: 1050px; }
        }
      `}</style>
      <p style={styles.footerNote}>
        Amounts shown are stored snapshots. Stay requires 50% advance before
        confirmation; remaining balance is collected at check-in. Home Services
        moves from Accept → Start → Complete. Use the booking detail page for
        permitted actions.
      </p>
    </main>
  );
}

function StatCard({
  label,
  value,
  small = false,
}: {
  label: string;
  value: string | number;
  small?: boolean;
}) {
  return (
    <article style={styles.statCard}>
      <div style={styles.statLabel}>{label}</div>
      <div style={small ? styles.statValueSmall : styles.statValue}>
        {value}
      </div>
    </article>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    padding: 28,
    minHeight: "100%",
    background: "#F5F7FB",
    color: "#14213A",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 18,
    flexWrap: "wrap",
    marginBottom: 24,
  },
  backLink: {
    display: "inline-block",
    color: "#F47719",
    textDecoration: "none",
    fontSize: 12,
    fontWeight: 800,
    marginBottom: 13,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: 850,
    letterSpacing: 1.5,
    color: "#E96C12",
  },
  title: {
    margin: "7px 0",
    color: "#07152D",
    fontSize: 31,
    fontWeight: 850,
    letterSpacing: "-.8px",
  },
  subtitle: {
    color: "#718096",
    fontSize: 13,
    lineHeight: 1.65,
    margin: 0,
    maxWidth: 750,
  },
  secondaryButton: {
    border: "1px solid #F0C9AC",
    borderRadius: 9,
    background: "#fff",
    color: "#B9580B",
    padding: "11px 15px",
    fontWeight: 800,
    fontSize: 11,
    cursor: "pointer",
  },
  error: {
    padding: 13,
    borderRadius: 10,
    color: "#B42318",
    background: "#FFF0F0",
    border: "1px solid #F5D0D0",
    marginBottom: 14,
    fontSize: 12,
  },
  notice: {
    background: "#FFF5EB",
    border: "1px solid #F7D8BC",
    color: "#8D4A0B",
    padding: 14,
    borderRadius: 10,
    marginBottom: 16,
    fontSize: 12,
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(165px,1fr))",
    gap: 13,
    marginBottom: 22,
  },
  statCard: {
    background: "#fff",
    border: "1px solid #E7ECF3",
    borderRadius: 14,
    padding: 18,
    minWidth: 0,
    boxShadow: "0 4px 14px rgba(7,21,45,.04)",
  },
  statLabel: {
    fontSize: 11,
    color: "#778399",
    fontWeight: 650,
  },
  statValue: {
    fontSize: 27,
    color: "#07152D",
    fontWeight: 850,
    marginTop: 9,
  },
  statValueSmall: {
    fontSize: 17,
    color: "#E96C12",
    fontWeight: 850,
    marginTop: 9,
    overflowWrap: "anywhere",
  },
  filters: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
    marginBottom: 18,
    alignItems: "center",
    padding: 15,
    border: "1px solid #E7ECF3",
    borderRadius: 14,
    background: "#fff",
    boxShadow: "0 3px 12px rgba(7,21,45,.025)",
  },
  search: {
    flex: "1 1 260px",
    minWidth: 0,
    padding: "12px 13px",
    border: "1px solid #DDE4EE",
    borderRadius: 9,
    fontSize: 12,
    background: "#FBFCFE",
    color: "#26354C",
    outlineColor: "#F47719",
  },
  filter: {
    padding: "11px 12px",
    border: "1px solid #DDE4EE",
    borderRadius: 9,
    fontSize: 11,
    background: "#FBFCFE",
    color: "#26354C",
    minHeight: 42,
    outlineColor: "#F47719",
  },
  empty: {
    textAlign: "center",
    padding: 48,
    border: "1px dashed #D8E0EB",
    borderRadius: 14,
    background: "#fff",
    color: "#778399",
  },
  emptyIcon: {
    fontSize: 36,
    color: "#F47719",
    marginBottom: 10,
  },
  tableWrap: {
    overflowX: "auto",
    border: "1px solid #E7ECF3",
    borderRadius: 14,
    background: "#fff",
    boxShadow: "0 4px 16px rgba(7,21,45,.035)",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: 1120,
  },
  th: {
    background: "#07152D",
    color: "#fff",
    padding: "14px 13px",
    textAlign: "left",
    fontSize: 10,
    fontWeight: 800,
    letterSpacing: ".45px",
    whiteSpace: "nowrap",
  },
  td: {
    borderTop: "1px solid #EDF0F5",
    padding: "15px 13px",
    fontSize: 11,
    color: "#26354C",
    verticalAlign: "middle",
  },
  subText: {
    display: "block",
    marginTop: 5,
    color: "#8994A5",
    fontSize: 10,
    lineHeight: 1.5,
  },
  badge: {
    display: "inline-block",
    fontSize: 9,
    fontWeight: 850,
    padding: "6px 9px",
    borderRadius: 20,
    whiteSpace: "nowrap",
  },
  detailsLink: {
    display: "inline-block",
    color: "#C65F12",
    background: "#FFF5ED",
    border: "1px solid #F5D6C0",
    borderRadius: 8,
    padding: "8px 10px",
    fontSize: 10,
    fontWeight: 850,
    textDecoration: "none",
    whiteSpace: "nowrap",
  },
  footerNote: {
    color: "#8792A3",
    fontSize: 10,
    lineHeight: 1.7,
    marginTop: 17,
    padding: "12px 14px",
    background: "#EEF2F8",
    borderRadius: 10,
  },
};
