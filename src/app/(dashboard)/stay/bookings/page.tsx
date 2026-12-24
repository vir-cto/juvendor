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
//   propertyId: string;
//   propertyName: string;
//   guestName: string;
//   guestEmail: string;
//   guestPhone: string;
//   checkIn: string;
//   checkOut: string;
//   guests: number;
//   rooms: number;
//   nights: number;
//   totalAmountPaise: number;
//   currency: string;
//   bookingStatus: string;
//   paymentStatus: string;
//   createdAt?: unknown;
// };

// const BOOKING_STATUSES = [
//   "ALL",
//   "PENDING",
//   "PENDING_CONFIRMATION",
//   "CONFIRMED",
//   "CHECKED_IN",
//   "CHECKED_OUT",
//   "CANCELLED",
//   "REJECTED",
// ];

// const PAYMENT_STATUSES = [
//   "ALL",
//   "PENDING",
//   "PAID",
//   "FAILED",
//   "REFUNDED",
//   "PARTIALLY_REFUNDED",
// ];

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

// function normaliseStatus(value: string | undefined) {
//   return String(value || "UNKNOWN").trim().toUpperCase();
// }

// function getStatusStyle(status: string): React.CSSProperties {
//   if (["CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "PAID"].includes(status)) {
//     return { background: "#E9F9EE", color: "#237A43" };
//   }

//   if (["CANCELLED", "REJECTED", "FAILED"].includes(status)) {
//     return { background: "#FFF0F0", color: "#B42318" };
//   }

//   if (["PENDING", "PENDING_CONFIRMATION", "UNKNOWN"].includes(status)) {
//     return { background: "#FFF1E4", color: "#A9510C" };
//   }

//   return { background: "#F0F0F0", color: "#555" };
// }

// export default function StayBookingsPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [bookings, setBookings] = useState<BookingRecord[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [search, setSearch] = useState("");
//   const [bookingStatus, setBookingStatus] = useState("ALL");
//   const [paymentStatus, setPaymentStatus] = useState("ALL");
//   const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(
//     null
//   );

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     const bookingsQuery = query(
//       collection(db, "bookings"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     return onSnapshot(
//       bookingsQuery,
//       (snapshot) => {
//         setBookings(
//           snapshot.docs.map((item) => {
//             const data = item.data();

//             return {
//               id: item.id,
//               applicationId: String(data.applicationId ?? ""),
//               ownerUid: String(data.ownerUid ?? ""),
//               bookingReference: String(
//                 data.bookingReference ?? data.bookingNumber ?? item.id
//               ),
//               propertyId: String(data.propertyId ?? ""),
//               propertyName: String(data.propertyName ?? "Property not specified"),
//               guestName: String(data.guestName ?? data.customerName ?? "Guest"),
//               guestEmail: String(data.guestEmail ?? data.customerEmail ?? ""),
//               guestPhone: String(data.guestPhone ?? data.customerPhone ?? ""),
//               checkIn: String(data.checkIn ?? data.checkInDate ?? ""),
//               checkOut: String(data.checkOut ?? data.checkOutDate ?? ""),
//               guests: Number(data.guests ?? data.guestCount ?? 0),
//               rooms: Number(data.rooms ?? data.roomCount ?? 0),
//               nights: Number(data.nights ?? 0),
//               totalAmountPaise: Number(
//                 data.totalAmountPaise ??
//                   data.amountPaise ??
//                   0
//               ),
//               currency: String(data.currency ?? "INR"),
//               bookingStatus: normaliseStatus(
//                 String(data.bookingStatus ?? data.status ?? "PENDING")
//               ),
//               paymentStatus: normaliseStatus(
//                 String(data.paymentStatus ?? "PENDING")
//               ),
//               createdAt: data.createdAt,
//             };
//           })
//         );
//         setLoading(false);
//         setError("");
//       },
//       () => {
//         setError(
//           "Unable to load bookings. Check that your Firestore rules allow access to bookings for your own application."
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
//         booking.propertyName.toLowerCase().includes(term) ||
//         booking.guestName.toLowerCase().includes(term) ||
//         booking.guestEmail.toLowerCase().includes(term) ||
//         booking.guestPhone.toLowerCase().includes(term);

//       const matchesBooking =
//         bookingStatus === "ALL" || booking.bookingStatus === bookingStatus;

//       const matchesPayment =
//         paymentStatus === "ALL" || booking.paymentStatus === paymentStatus;

//       return matchesSearch && matchesBooking && matchesPayment;
//     });
//   }, [bookings, search, bookingStatus, paymentStatus]);

//   const confirmedCount = bookings.filter((booking) =>
//     ["CONFIRMED", "CHECKED_IN"].includes(booking.bookingStatus)
//   ).length;

//   const pendingCount = bookings.filter((booking) =>
//     ["PENDING", "PENDING_CONFIRMATION"].includes(booking.bookingStatus)
//   ).length;

//   const paidAmountPaise = bookings
//     .filter((booking) => booking.paymentStatus === "PAID")
//     .reduce((total, booking) => total + booking.totalAmountPaise, 0);

//   return (
//     <main style={styles.page}>
//       <header style={styles.header}>
//         <div>
//           <Link href="/stay" style={styles.backLink}>← Stay dashboard</Link>
//           <div style={styles.eyebrow}>STAY MANAGEMENT</div>
//           <h1 style={styles.title}>Bookings</h1>
//           <p style={styles.subtitle}>
//             Review reservations, guest details, booking status, and payment status.
//           </p>
//         </div>
//       </header>

//       {error && <div style={styles.error}>{error}</div>}

//       <section style={styles.statsGrid}>
//         <div style={styles.statCard}>
//           <div style={styles.statLabel}>Total bookings</div>
//           <div style={styles.statValue}>{loading ? "—" : bookings.length}</div>
//         </div>
//         <div style={styles.statCard}>
//           <div style={styles.statLabel}>Confirmed / checked in</div>
//           <div style={styles.statValue}>{loading ? "—" : confirmedCount}</div>
//         </div>
//         <div style={styles.statCard}>
//           <div style={styles.statLabel}>Awaiting confirmation</div>
//           <div style={styles.statValue}>{loading ? "—" : pendingCount}</div>
//         </div>
//         <div style={styles.statCard}>
//           <div style={styles.statLabel}>Recorded paid amount</div>
//           <div style={styles.statValueSmall}>
//             {loading ? "—" : formatAmount(paidAmountPaise, "INR")}
//           </div>
//           <div style={styles.statHint}>
//             Based on booking records marked PAID; not a payout statement.
//           </div>
//         </div>
//       </section>

//       <section style={styles.filters}>
//         <input
//           value={search}
//           onChange={(event) => setSearch(event.target.value)}
//           placeholder="Search booking, guest, phone, or property..."
//           style={styles.search}
//         />

//         <select
//           value={bookingStatus}
//           onChange={(event) => setBookingStatus(event.target.value)}
//           style={styles.filter}
//         >
//           {BOOKING_STATUSES.map((status) => (
//             <option key={status} value={status}>
//               {status === "ALL" ? "All booking statuses" : status.replaceAll("_", " ")}
//             </option>
//           ))}
//         </select>

//         <select
//           value={paymentStatus}
//           onChange={(event) => setPaymentStatus(event.target.value)}
//           style={styles.filter}
//         >
//           {PAYMENT_STATUSES.map((status) => (
//             <option key={status} value={status}>
//               {status === "ALL" ? "All payment statuses" : status.replaceAll("_", " ")}
//             </option>
//           ))}
//         </select>

//         <button
//           type="button"
//           style={styles.secondaryButton}
//           onClick={() => {
//             setSearch("");
//             setBookingStatus("ALL");
//             setPaymentStatus("ALL");
//           }}
//         >
//           Reset
//         </button>
//       </section>

//       {loading ? (
//         <div style={styles.empty}>Loading bookings...</div>
//       ) : filteredBookings.length === 0 ? (
//         <div style={styles.empty}>
//           <div style={styles.emptyIcon}>▣</div>
//           <h3 style={{ margin: "0 0 7px" }}>No bookings found</h3>
//           <p style={{ margin: 0 }}>
//             Bookings matching your selected filters will appear here.
//           </p>
//         </div>
//       ) : (
//         <div style={styles.tableWrap}>
//           <table style={styles.table}>
//             <thead>
//               <tr>
//                 <th style={styles.th}>Booking</th>
//                 <th style={styles.th}>Guest</th>
//                 <th style={styles.th}>Property</th>
//                 <th style={styles.th}>Stay dates</th>
//                 <th style={styles.th}>Guests / rooms</th>
//                 <th style={styles.th}>Total</th>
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
//                   </td>
//                   <td style={styles.td}>
//                     <strong>{booking.guestName}</strong>
//                     {booking.guestPhone && (
//                       <small style={styles.subText}>{booking.guestPhone}</small>
//                     )}
//                     {booking.guestEmail && (
//                       <small style={styles.subText}>{booking.guestEmail}</small>
//                     )}
//                   </td>
//                   <td style={styles.td}>{booking.propertyName}</td>
//                   <td style={styles.td}>
//                     <div>{formatDate(booking.checkIn)}</div>
//                     <small style={styles.subText}>
//                       to {formatDate(booking.checkOut)}
//                     </small>
//                   </td>
//                   <td style={styles.td}>
//                     {booking.guests} guest(s)
//                     <small style={styles.subText}>
//                       {booking.rooms} room(s)
//                     </small>
//                   </td>
//                   <td style={styles.td}>
//                     {formatAmount(booking.totalAmountPaise, booking.currency)}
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
//                     <button
//                       type="button"
//                       style={styles.viewButton}
//                       onClick={() => setSelectedBooking(booking)}
//                     >
//                       View
//                     </button>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}

//       <div style={styles.footerNote}>
//         Booking statuses and payment statuses are displayed from the records
//         available to this application. This screen does not directly confirm,
//         cancel, refund, or modify bookings.
//       </div>

//       {selectedBooking && (
//         <div
//           style={styles.modalBackdrop}
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget) setSelectedBooking(null);
//           }}
//         >
//           <section
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="booking-details-title"
//             style={styles.modal}
//           >
//             <div style={styles.modalHeader}>
//               <div>
//                 <div style={styles.eyebrow}>BOOKING DETAILS</div>
//                 <h2 id="booking-details-title" style={styles.modalTitle}>
//                   {selectedBooking.bookingReference}
//                 </h2>
//               </div>
//               <button
//                 type="button"
//                 style={styles.closeButton}
//                 onClick={() => setSelectedBooking(null)}
//               >
//                 ✕
//               </button>
//             </div>

//             <div style={styles.detailsGrid}>
//               <Detail label="Guest" value={selectedBooking.guestName} />
//               <Detail label="Phone" value={selectedBooking.guestPhone || "—"} />
//               <Detail label="Email" value={selectedBooking.guestEmail || "—"} />
//               <Detail label="Property" value={selectedBooking.propertyName} />
//               <Detail label="Check-in" value={formatDate(selectedBooking.checkIn)} />
//               <Detail label="Check-out" value={formatDate(selectedBooking.checkOut)} />
//               <Detail label="Guests" value={String(selectedBooking.guests)} />
//               <Detail label="Rooms" value={String(selectedBooking.rooms)} />
//               <Detail label="Nights" value={String(selectedBooking.nights || "—")} />
//               <Detail
//                 label="Total amount"
//                 value={formatAmount(
//                   selectedBooking.totalAmountPaise,
//                   selectedBooking.currency
//                 )}
//               />
//               <Detail label="Booking status" value={selectedBooking.bookingStatus} />
//               <Detail label="Payment status" value={selectedBooking.paymentStatus} />
//             </div>

//             <div style={styles.modalActions}>
//               <button
//                 type="button"
//                 style={styles.primaryButton}
//                 onClick={() => setSelectedBooking(null)}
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
//   subtitle: { color: "#777", fontSize: 13, lineHeight: 1.6, margin: 0, maxWidth: 650 },
//   error: { padding: 12, borderRadius: 9, color: "#B42318", background: "#FFF0F0", marginBottom: 14, fontSize: 13 },
//   statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 14, marginBottom: 22 },
//   statCard: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 13, padding: 17 },
//   statLabel: { fontSize: 12, color: "#777" },
//   statValue: { fontSize: 27, fontWeight: 800, marginTop: 9 },
//   statValueSmall: { fontSize: 20, fontWeight: 800, marginTop: 9, overflowWrap: "anywhere" },
//   statHint: { fontSize: 10, color: "#888", marginTop: 7, lineHeight: 1.5 },
//   filters: { display: "flex", gap: 11, flexWrap: "wrap", marginBottom: 18, alignItems: "center" },
//   search: { flex: "1 1 270px", minWidth: 0, padding: "11px 13px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 13, background: "#fff" },
//   filter: { padding: "11px 12px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 12, background: "#fff" },
//   secondaryButton: { border: "1px solid #E8DCD0", borderRadius: 8, background: "#fff", color: "#51473F", padding: "10px 12px", fontWeight: 700, fontSize: 12, cursor: "pointer" },
//   empty: { textAlign: "center", padding: 45, border: "1px dashed #E5D7CA", borderRadius: 14, background: "#fff", color: "#777" },
//   emptyIcon: { fontSize: 36, color: "#F07818", marginBottom: 10 },
//   tableWrap: { overflowX: "auto", border: "1px solid #F0E8E0", borderRadius: 13, background: "#fff" },
//   table: { width: "100%", borderCollapse: "collapse", minWidth: 1250 },
//   th: { background: "#FFF7F0", color: "#6F6258", padding: 13, textAlign: "left", fontSize: 11, whiteSpace: "nowrap" },
//   td: { borderTop: "1px solid #F3ECE5", padding: 13, fontSize: 12, verticalAlign: "top" },
//   subText: { display: "block", marginTop: 4, fontSize: 10, color: "#888", maxWidth: 160, overflowWrap: "anywhere" },
//   badge: { display: "inline-block", fontSize: 10, fontWeight: 800, padding: "6px 8px", borderRadius: 20, whiteSpace: "nowrap" },
//   viewButton: { border: "1px solid #F4CBA8", borderRadius: 7, background: "#FFF4E8", color: "#A9510C", padding: "7px 10px", cursor: "pointer", fontWeight: 700, fontSize: 11 },
//   footerNote: { color: "#888", fontSize: 11, lineHeight: 1.6, marginTop: 17 },
//   modalBackdrop: { position: "fixed", inset: 0, zIndex: 1000, background: "rgba(28,20,12,.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: 18 },
//   modal: { width: "100%", maxWidth: 700, maxHeight: "90vh", overflowY: "auto", background: "#fff", borderRadius: 16, padding: 23, boxShadow: "0 20px 70px rgba(0,0,0,.2)" },
//   modalHeader: { display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 20 },
//   modalTitle: { margin: "7px 0 0", fontSize: 21, fontWeight: 800 },
//   closeButton: { width: 34, height: 34, border: "1px solid #E8DCD0", borderRadius: 8, background: "#fff", cursor: "pointer" },
//   detailsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 12 },
//   detailItem: { padding: 12, border: "1px solid #F0E8E0", borderRadius: 9, minWidth: 0 },
//   detailLabel: { fontSize: 10, color: "#888", marginBottom: 6 },
//   detailValue: { fontSize: 13, fontWeight: 700, overflowWrap: "anywhere" },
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
import { vendorApi } from "@/lib/client/vendorApi";

type BookingRecord = {
  id: string;
  applicationId: string;
  ownerUid: string;
  bookingReference: string;
  propertyId: string;
  propertyName: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
  nights: number;
  totalAmountPaise: number;
  currency: string;
  bookingStatus: string;
  paymentStatus: string;
  createdAt?: unknown;
};

const BOOKING_STATUSES = [
  "ALL",
  "PENDING",
  "PENDING_CONFIRMATION",
  "CONFIRMED",
  "CHECKED_IN",
  "CHECKED_OUT",
  "CANCELLED",
  "REJECTED",
];

const PAYMENT_STATUSES = [
  "ALL",
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
  "PARTIALLY_REFUNDED",
];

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

function normaliseStatus(value: string | undefined) {
  return String(value || "UNKNOWN").trim().toUpperCase();
}

function getStatusClass(status: string) {
  if (["CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "PAID"].includes(status)) {
    return "success";
  }

  if (["CANCELLED", "REJECTED", "FAILED"].includes(status)) {
    return "danger";
  }

  if (["PENDING", "PENDING_CONFIRMATION", "UNKNOWN"].includes(status)) {
    return "warning";
  }

  return "neutral";
}

export default function StayBookingsPage() {
  const { user, applicationId } = useVendorDashboard();

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [bookingStatus, setBookingStatus] = useState("ALL");
  const [paymentStatus, setPaymentStatus] = useState("ALL");
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(
    null
  );
  const [busyId, setBusyId] = useState("");

  async function moveBooking(bookingId: string, nextStatus: string) {
    if (!user || !applicationId) return;
    setBusyId(bookingId);
    try {
      await vendorApi(user, "/api/vendors/bookings/update-status", {
        applicationId,
        bookingId,
        nextStatus,
      });
    } finally {
      setBusyId("");
    }
  }

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    const bookingsQuery = query(
      collection(db, "bookings"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    return onSnapshot(
      bookingsQuery,
      (snapshot) => {
        setBookings(
          snapshot.docs.map((item) => {
            const data = item.data();

            return {
              id: item.id,
              applicationId: String(data.applicationId ?? ""),
              ownerUid: String(data.ownerUid ?? ""),
              bookingReference: String(
                data.bookingReference ?? data.bookingNumber ?? item.id
              ),
              propertyId: String(data.propertyId ?? ""),
              propertyName: String(
                data.propertyName ?? "Property not specified"
              ),
              guestName: String(data.guestName ?? data.customerName ?? "Guest"),
              guestEmail: String(data.guestEmail ?? data.customerEmail ?? ""),
              guestPhone: String(data.guestPhone ?? data.customerPhone ?? ""),
              checkIn: String(data.checkIn ?? data.checkInDate ?? ""),
              checkOut: String(data.checkOut ?? data.checkOutDate ?? ""),
              guests: Number(data.guests ?? data.guestCount ?? 0),
              rooms: Number(data.rooms ?? data.roomCount ?? 0),
              nights: Number(data.nights ?? 0),
              totalAmountPaise: Number(
                data.totalAmountPaise ?? data.amountPaise ?? 0
              ),
              currency: String(data.currency ?? "INR"),
              bookingStatus: normaliseStatus(
                String(data.bookingStatus ?? data.status ?? "PENDING")
              ),
              paymentStatus: normaliseStatus(
                String(data.paymentStatus ?? "PENDING")
              ),
              createdAt: data.createdAt,
            };
          })
        );
        setLoading(false);
        setError("");
      },
      () => {
        setError(
          "Unable to load bookings. Check that your Firestore rules allow access to bookings for your own application."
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
        booking.propertyName.toLowerCase().includes(term) ||
        booking.guestName.toLowerCase().includes(term) ||
        booking.guestEmail.toLowerCase().includes(term) ||
        booking.guestPhone.toLowerCase().includes(term);

      const matchesBooking =
        bookingStatus === "ALL" || booking.bookingStatus === bookingStatus;

      const matchesPayment =
        paymentStatus === "ALL" || booking.paymentStatus === paymentStatus;

      return matchesSearch && matchesBooking && matchesPayment;
    });
  }, [bookings, search, bookingStatus, paymentStatus]);

  const confirmedCount = bookings.filter((booking) =>
    ["CONFIRMED", "CHECKED_IN"].includes(booking.bookingStatus)
  ).length;

  const pendingCount = bookings.filter((booking) =>
    ["PENDING", "PENDING_CONFIRMATION"].includes(booking.bookingStatus)
  ).length;

  const paidAmountPaise = bookings
    .filter((booking) => booking.paymentStatus === "PAID")
    .reduce((total, booking) => total + booking.totalAmountPaise, 0);

  return (
    <main className="bookings-page">
      
<style jsx>{`
  .bookings-page {
    min-height: 100%;
    padding: 28px;
    color: #07152d;
    background: #f5f7fb;
  }

  .header {
    margin-bottom: 24px;
  }

  .back-link {
    display: inline-block;
    margin-bottom: 12px;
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
    letter-spacing: 1.4px;
    text-transform: uppercase;
  }

  h1 {
    margin: 0;
    color: #07152d;
    font-size: clamp(26px, 4vw, 34px);
    font-weight: 800;
  }

  .subtitle {
    max-width: 650px;
    margin: 8px 0 0;
    color: #718096;
    font-size: 13px;
    line-height: 1.7;
  }

  .message {
    margin-bottom: 16px;
    padding: 13px 15px;
    border-radius: 10px;
    font-size: 13px;
    line-height: 1.6;
  }

  .error {
    border: 1px solid #f0c3c3;
    color: #992525;
    background: #fff0f0;
  }

  .stats {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 15px;
    margin-bottom: 22px;
  }

  .stat-card {
    min-width: 0;
    padding: 19px;
    border: 1px solid #e4eaf2;
    border-radius: 14px;
    background: #fff;
    box-shadow: 0 3px 12px rgba(7,21,45,.035);
  }

  .stat-label {
    color: #718096;
    font-size: 12px;
    font-weight: 650;
  }

  .stat-value {
    margin-top: 11px;
    color: #07152d;
    font-size: 28px;
    font-weight: 850;
  }

  .stat-value-small {
    margin-top: 11px;
    color: #07152d;
    font-size: clamp(17px, 2vw, 23px);
    font-weight: 850;
    overflow-wrap: anywhere;
  }

  .stat-hint {
    margin-top: 7px;
    color: #8792a3;
    font-size: 10px;
    line-height: 1.5;
  }

  .filters {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 11px;
    padding: 15px;
    margin-bottom: 18px;
    border: 1px solid #e4eaf2;
    border-radius: 13px;
    background: #fff;
  }

  .search {
    flex: 1 1 260px;
    min-width: 0;
    padding: 12px 13px;
    border: 1px solid #dce3ed;
    border-radius: 9px;
    outline: none;
    color: #07152d;
    background: #fff;
    font-size: 13px;
  }

  .filter {
    min-width: 175px;
    padding: 12px;
    border: 1px solid #dce3ed;
    border-radius: 9px;
    outline: none;
    color: #07152d;
    background: #fff;
    font-size: 12px;
  }

  .search:focus,
  .filter:focus {
    border-color: #f47719;
    box-shadow: 0 0 0 3px rgba(244,119,25,.12);
  }

  .secondary-button {
    min-height: 40px;
    padding: 10px 14px;
    border: 1px solid #dce3ed;
    border-radius: 9px;
    color: #34445c;
    background: #fff;
    font-size: 12px;
    font-weight: 750;
    cursor: pointer;
  }

  .secondary-button:hover {
    background: #f0f4f9;
  }

  .empty {
    padding: 45px 18px;
    border: 1px dashed #dce3ed;
    border-radius: 14px;
    color: #718096;
    background: #fff;
    text-align: center;
    line-height: 1.7;
  }

  .table-wrap {
    overflow-x: auto;
    border: 1px solid #e4eaf2;
    border-radius: 13px;
    background: #fff;
    box-shadow: 0 3px 12px rgba(7,21,45,.035);
  }

  table {
    width: 100%;
    min-width: 1100px;
    border-collapse: collapse;
    text-align: left;
  }

  th,
  td {
    padding: 15px 13px;
    border-bottom: 1px solid #edf0f5;
    font-size: 12px;
    vertical-align: middle;
  }

  th {
    color: #718096;
    background: #f8fafd;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: .5px;
    text-transform: uppercase;
    white-space: nowrap;
  }

  td {
    color: #34445c;
  }

  tbody tr:hover {
    background: #fbfcfe;
  }

  tbody tr:last-child td {
    border-bottom: 0;
  }

  td strong {
    color: #07152d;
    font-weight: 750;
  }

  .sub-text {
    display: block;
    max-width: 160px;
    margin-top: 5px;
    color: #8792a3;
    font-size: 11px;
    overflow-wrap: anywhere;
  }

  .badge {
    display: inline-flex;
    align-items: center;
    padding: 6px 10px;
    border-radius: 999px;
    font-size: 10px;
    font-weight: 800;
    white-space: nowrap;
  }

  .success {
    color: #237a43;
    background: #e9f9ee;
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
    color: #536176;
    background: #edf1f6;
  }

  .view-button {
    padding: 8px 12px;
    border: 1px solid #f4cba8;
    border-radius: 8px;
    color: #b9580b;
    background: #fff4e8;
    font-size: 11px;
    font-weight: 800;
    cursor: pointer;
  }

  .view-button:hover {
    border-color: #f47719;
    background: #ffead8;
  }

  .footer-note {
    margin-top: 17px;
    color: #8792a3;
    font-size: 11px;
    line-height: 1.7;
  }

  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 18px;
    background: rgba(7,21,45,.58);
    backdrop-filter: blur(3px);
  }

  .modal {
    box-sizing: border-box;
    width: 100%;
    max-width: 700px;
    max-height: 90vh;
    overflow-y: auto;
    padding: 25px;
    border: 1px solid #e4eaf2;
    border-radius: 17px;
    background: #fff;
    box-shadow: 0 20px 70px rgba(7,21,45,.2);
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 15px;
    margin-bottom: 22px;
  }

  .modal-title {
    margin: 7px 0 0;
    color: #07152d;
    font-size: 21px;
    font-weight: 850;
    overflow-wrap: anywhere;
  }

  .close-button {
    flex-shrink: 0;
    width: 36px;
    height: 36px;
    border: 1px solid #dce3ed;
    border-radius: 9px;
    color: #34445c;
    background: #fff;
    cursor: pointer;
  }

  .close-button:hover {
    background: #f0f4f9;
  }

  .details-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .detail-item {
    min-width: 0;
    padding: 14px;
    border: 1px solid #e4eaf2;
    border-radius: 10px;
    background: #fbfcfe;
  }

  .detail-label {
    margin-bottom: 7px;
    color: #8792a3;
    font-size: 10px;
    font-weight: 750;
    text-transform: uppercase;
  }

  .detail-value {
    color: #07152d;
    font-size: 13px;
    font-weight: 750;
    overflow-wrap: anywhere;
  }

  .modal-actions {
    display: flex;
    justify-content: flex-end;
    margin-top: 22px;
  }

  .primary-button {
    min-height: 40px;
    padding: 10px 17px;
    border: 0;
    border-radius: 9px;
    color: #fff;
    background: #f47719;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
  }

  .primary-button:hover {
    background: #df650d;
  }

  @media (max-width: 950px) {
    .stats {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 700px) {
    .bookings-page {
      padding: 17px;
    }

    .filters {
      align-items: stretch;
    }

    .search,
    .filter {
      flex: 1 1 100%;
      min-width: 0;
    }

    .details-grid {
      grid-template-columns: 1fr;
    }

    .modal {
      padding: 18px;
    }
  }

  @media (max-width: 430px) {
    .stats {
      grid-template-columns: 1fr;
    }
  }
`}</style>


      <header className="header">
        <Link href="/stay" className="back-link">
          ← Stay dashboard
        </Link>
        <p className="eyebrow">Stay / Operations</p>
        <h1>Bookings</h1>
        <p className="subtitle">
          Review reservations, guest details, booking status and payment status.
        </p>
      </header>

      {error && <div className="message error">{error}</div>}

      <section className="stats" aria-label="Booking summary">
        <article className="stat-card">
          <div className="stat-label">Total bookings</div>
          <div className="stat-value">
            {loading ? "—" : bookings.length.toLocaleString("en-IN")}
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-label">Confirmed / checked in</div>
          <div className="stat-value">
            {loading ? "—" : confirmedCount.toLocaleString("en-IN")}
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-label">Awaiting confirmation</div>
          <div className="stat-value">
            {loading ? "—" : pendingCount.toLocaleString("en-IN")}
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-label">Recorded paid amount</div>
          <div className="stat-value-small">
            {loading ? "—" : formatAmount(paidAmountPaise, "INR")}
          </div>
          <div className="stat-hint">
            Based on booking records marked PAID; not a payout statement.
          </div>
        </article>
      </section>

      <section className="filters">
        <input
          className="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search booking, guest, phone, or property..."
        />

        <select
          className="filter"
          value={bookingStatus}
          onChange={(e) => setBookingStatus(e.target.value)}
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
          className="filter"
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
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
          className="secondary-button"
          onClick={() => {
            setSearch("");
            setBookingStatus("ALL");
            setPaymentStatus("ALL");
          }}
        >
          Reset
        </button>
      </section>

      {loading ? (
        <div className="empty">Loading bookings...</div>
      ) : filteredBookings.length === 0 ? (
        <div className="empty">
          <h3 style={{ margin: "0 0 7px" }}>No bookings found</h3>
          <p style={{ margin: 0 }}>
            Bookings matching your selected filters will appear here.
          </p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Booking</th>
                <th>Guest</th>
                <th>Property</th>
                <th>Stay dates</th>
                <th>Guests / rooms</th>
                <th>Total</th>
                <th>Booking status</th>
                <th>Payment</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((booking) => (
                <tr key={booking.id}>
                  <td>
                    <strong>{booking.bookingReference}</strong>
                  </td>
                  <td>
                    <strong>{booking.guestName}</strong>
                    {booking.guestPhone && (
                      <span className="sub-text">{booking.guestPhone}</span>
                    )}
                    {booking.guestEmail && (
                      <span className="sub-text">{booking.guestEmail}</span>
                    )}
                  </td>
                  <td>{booking.propertyName}</td>
                  <td>
                    <div>{formatDate(booking.checkIn)}</div>
                    <span className="sub-text">
                      to {formatDate(booking.checkOut)}
                    </span>
                  </td>
                  <td>
                    {booking.guests} guest(s)
                    <span className="sub-text">
                      {booking.rooms} room(s)
                    </span>
                  </td>
                  <td>
                    {formatAmount(booking.totalAmountPaise, booking.currency)}
                  </td>
                  <td>
                    <span
                      className={`badge ${getStatusClass(
                        booking.bookingStatus
                      )}`}
                    >
                      {booking.bookingStatus.replaceAll("_", " ")}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`badge ${getStatusClass(
                        booking.paymentStatus
                      )}`}
                    >
                      {booking.paymentStatus.replaceAll("_", " ")}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="view-button"
                      onClick={() => setSelectedBooking(booking)}
                    >
                      View
                    </button>
                    {booking.bookingStatus === "REQUESTED" && (
                      <button
                        type="button"
                        disabled={busyId === booking.id}
                        onClick={() => moveBooking(booking.id, "CONFIRMED")}
                      >
                        Confirm
                      </button>
                    )}
                    {booking.bookingStatus === "CONFIRMED" && (
                      <button
                        type="button"
                        disabled={busyId === booking.id}
                        onClick={() => moveBooking(booking.id, "CHECKED_IN")}
                      >
                        Check in
                      </button>
                    )}
                    {booking.bookingStatus === "CHECKED_IN" && (
                      <button
                        type="button"
                        disabled={busyId === booking.id}
                        onClick={() => moveBooking(booking.id, "CHECKED_OUT")}
                      >
                        Check out
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="footer-note">
        Booking and payment statuses are shown from the records available to
        this application. This screen does not directly confirm, cancel, refund
        or modify bookings.
      </p>

      {selectedBooking && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedBooking(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-details-title"
            className="modal"
          >
            <div className="modal-header">
              <div>
                <p className="eyebrow">BOOKING DETAILS</p>
                <h2 id="booking-details-title" className="modal-title">
                  {selectedBooking.bookingReference}
                </h2>
              </div>
              <button
                type="button"
                className="close-button"
                onClick={() => setSelectedBooking(null)}
              >
                ✕
              </button>
            </div>

            <div className="details-grid">
              <Detail label="Guest" value={selectedBooking.guestName} />
              <Detail label="Phone" value={selectedBooking.guestPhone || "—"} />
              <Detail label="Email" value={selectedBooking.guestEmail || "—"} />
              <Detail label="Property" value={selectedBooking.propertyName} />
              <Detail
                label="Check-in"
                value={formatDate(selectedBooking.checkIn)}
              />
              <Detail
                label="Check-out"
                value={formatDate(selectedBooking.checkOut)}
              />
              <Detail label="Guests" value={String(selectedBooking.guests)} />
              <Detail label="Rooms" value={String(selectedBooking.rooms)} />
              <Detail
                label="Nights"
                value={String(selectedBooking.nights || "—")}
              />
              <Detail
                label="Total amount"
                value={formatAmount(
                  selectedBooking.totalAmountPaise,
                  selectedBooking.currency
                )}
              />
              <Detail
                label="Booking status"
                value={selectedBooking.bookingStatus}
              />
              <Detail
                label="Payment status"
                value={selectedBooking.paymentStatus}
              />
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="primary-button"
                onClick={() => setSelectedBooking(null)}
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

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="detail-item">
      <div className="detail-label">{label}</div>
      <div className="detail-value">{value || "—"}</div>
    </div>
  );
}