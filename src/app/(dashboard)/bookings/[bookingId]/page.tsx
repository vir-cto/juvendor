// "use client";

// import Link from "next/link";
// import { useParams } from "next/navigation";
// import { useEffect, useMemo, useState } from "react";
// import {
//   collection,
//   onSnapshot,
//   query,
//   where,
// } from "firebase/firestore";
// import { db } from "@/lib/firebase/config";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

// type BookingItem = {
//   id: string;
//   name: string;
//   quantity: number;
//   unitPricePaise: number;
//   totalPricePaise: number;
// };

// type BookingRecord = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   bookingReference: string;
//   bookingType: string;
//   serviceName: string;
//   serviceId: string;
//   customerName: string;
//   customerPhone: string;
//   customerEmail: string;
//   bookingDate: string;
//   checkInDate: string;
//   checkOutDate: string;
//   startTime: string;
//   endTime: string;
//   guestCount: number;
//   address: string;
//   city: string;
//   notes: string;
//   bookingStatus: string;
//   paymentStatus: string;
//   paymentMethod: string;
//   paymentReference: string;
//   totalAmountPaise: number;
//   currency: string;
//   items: BookingItem[];
//   createdAt: unknown;
//   updatedAt: unknown;
//   confirmedAt: unknown;
//   completedAt: unknown;
//   cancelledAt: unknown;
//   cancellationReason: string;
//   statusHistory: StatusHistoryEntry[];
// };

// type StatusHistoryEntry = {
//   status: string;
//   note: string;
//   changedAt: unknown;
//   changedByRole: string;
// };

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

//   if (
//     typeof value === "object" &&
//     value !== null &&
//     "toDate" in value &&
//     typeof value.toDate === "function"
//   ) {
//     const date = value.toDate() as Date;
//     return date.getTime();
//   }

//   if (typeof value === "string" || typeof value === "number") {
//     const millis = new Date(value).getTime();
//     return Number.isFinite(millis) ? millis : 0;
//   }

//   return 0;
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

// function formatDate(value: string): string {
//   if (!value) return "—";

//   const parsed = new Date(`${value.slice(0, 10)}T00:00:00`);

//   if (Number.isNaN(parsed.getTime())) return value;

//   return parsed.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "long",
//     year: "numeric",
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
//     ["PENDING", "REQUESTED", "PENDING_CONFIRMATION"].includes(status)
//   ) {
//     return { background: "#FFF1E4", color: "#A9510C" };
//   }

//   return { background: "#F0F0F0", color: "#555" };
// }

// function parseItems(value: unknown): BookingItem[] {
//   if (!Array.isArray(value)) return [];

//   return value.map((raw, index) => {
//     const item =
//       typeof raw === "object" && raw !== null
//         ? (raw as Record<string, unknown>)
//         : {};

//     const quantity = Math.max(0, Number(item.quantity ?? 0));
//     const unitPricePaise = Math.max(
//       0,
//       Number(item.unitPricePaise ?? item.pricePaise ?? 0)
//     );

//     return {
//       id: String(item.id ?? item.productId ?? index),
//       name: String(
//         item.name ?? item.serviceName ?? item.productName ?? "Booking item"
//       ),
//       quantity,
//       unitPricePaise,
//       totalPricePaise: Number(
//         item.totalPricePaise ?? quantity * unitPricePaise
//       ),
//     };
//   });
// }

// function parseStatusHistory(value: unknown): StatusHistoryEntry[] {
//   if (!Array.isArray(value)) return [];

//   return value.map((raw) => {
//     const entry =
//       typeof raw === "object" && raw !== null
//         ? (raw as Record<string, unknown>)
//         : {};

//     return {
//       status: normaliseStatus(entry.status ?? entry.bookingStatus),
//       note: String(entry.note ?? entry.message ?? ""),
//       changedAt: entry.changedAt ?? entry.createdAt ?? null,
//       changedByRole: String(entry.changedByRole ?? entry.actorRole ?? ""),
//     };
//   });
// }

// export default function BookingDetailsPage() {
//   const params = useParams<{ bookingId: string }>();
//   const bookingId = Array.isArray(params.bookingId)
//     ? params.bookingId[0]
//     : params.bookingId;

//   const { user, applicationId } = useVendorDashboard();

//   const [booking, setBooking] = useState<BookingRecord | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [actionError, setActionError] = useState("");
//   const [actionSuccess, setActionSuccess] = useState("");
//   const [actionLoading, setActionLoading] = useState(false);
//   const [cancellationReason, setCancellationReason] = useState("");

//   useEffect(() => {
//     if (!user?.uid || !applicationId || !bookingId) {
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");
//     setBooking(null);

//     const bookingQuery = query(
//       collection(db, "bookings"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     return onSnapshot(
//       bookingQuery,
//       (snapshot) => {
//         const matched = snapshot.docs.find((item) => item.id === bookingId);

//         if (!matched) {
//           setBooking(null);
//           setError(
//             "Booking not found, or it does not belong to your vendor application."
//           );
//           setLoading(false);
//           return;
//         }

//         const data = matched.data();

//         setBooking({
//           id: matched.id,
//           applicationId: String(data.applicationId ?? ""),
//           ownerUid: String(data.ownerUid ?? ""),
//           bookingReference: String(
//             data.bookingReference ?? data.bookingNumber ?? matched.id
//           ),
//           bookingType: String(
//             data.bookingType ?? data.moduleId ?? "BOOKING"
//           ),
//           serviceName: String(
//             data.serviceName ??
//               data.propertyName ??
//               data.packageName ??
//               "Booking"
//           ),
//           serviceId: String(data.serviceId ?? data.propertyId ?? ""),
//           customerName: String(
//             data.customerName ?? data.customer?.name ?? "Customer"
//           ),
//           customerPhone: String(
//             data.customerPhone ?? data.customer?.phone ?? ""
//           ),
//           customerEmail: String(
//             data.customerEmail ?? data.customer?.email ?? ""
//           ),
//           bookingDate: String(
//             data.bookingDate ?? data.date ?? data.checkInDate ?? ""
//           ),
//           checkInDate: String(data.checkInDate ?? ""),
//           checkOutDate: String(data.checkOutDate ?? ""),
//           startTime: String(data.startTime ?? ""),
//           endTime: String(data.endTime ?? ""),
//           guestCount: Number(data.guestCount ?? data.numberOfGuests ?? 0),
//           address: String(
//             data.address ??
//               data.propertyAddress ??
//               data.serviceAddress ??
//               ""
//           ),
//           city: String(data.city ?? ""),
//           notes: String(data.notes ?? data.customerNotes ?? ""),
//           bookingStatus: normaliseStatus(
//             data.bookingStatus ?? data.status
//           ),
//           paymentStatus: normaliseStatus(data.paymentStatus),
//           paymentMethod: String(data.paymentMethod ?? ""),
//           paymentReference: String(
//             data.paymentReference ?? data.paymentId ?? ""
//           ),
//           totalAmountPaise: Number(
//             data.totalAmountPaise ??
//               data.totalPaise ??
//               data.amountPaise ??
//               0
//           ),
//           currency: String(data.currency ?? "INR"),
//           items: parseItems(data.items ?? data.bookingItems),
//           createdAt: data.createdAt ?? data.bookedAt ?? null,
//           updatedAt: data.updatedAt ?? null,
//           confirmedAt: data.confirmedAt ?? null,
//           completedAt: data.completedAt ?? null,
//           cancelledAt: data.cancelledAt ?? null,
//           cancellationReason: String(data.cancellationReason ?? ""),
//           statusHistory: parseStatusHistory(data.statusHistory),
//         });

//         setLoading(false);
//       },
//       () => {
//         setError("Unable to load booking details. Check your access permissions.");
//         setLoading(false);
//       }
//     );
//   }, [user?.uid, applicationId, bookingId]);

//   const timeline = useMemo(() => {
//     if (!booking) return [];

//     const entries = [...booking.statusHistory];

//     if (entries.length === 0) {
//       if (booking.createdAt) {
//         entries.push({
//           status: "BOOKING_CREATED",
//           note: "Booking record created.",
//           changedAt: booking.createdAt,
//           changedByRole: "SYSTEM",
//         });
//       }

//       if (booking.confirmedAt) {
//         entries.push({
//           status: "CONFIRMED",
//           note: "Confirmation timestamp recorded.",
//           changedAt: booking.confirmedAt,
//           changedByRole: "SYSTEM",
//         });
//       }

//       if (booking.completedAt) {
//         entries.push({
//           status: "COMPLETED",
//           note: "Completion timestamp recorded.",
//           changedAt: booking.completedAt,
//           changedByRole: "SYSTEM",
//         });
//       }

//       if (booking.cancelledAt) {
//         entries.push({
//           status: "CANCELLED",
//           note: booking.cancellationReason || "Cancellation timestamp recorded.",
//           changedAt: booking.cancelledAt,
//           changedByRole: "SYSTEM",
//         });
//       }
//     }

//     return entries.sort(
//       (a, b) => timestampToMillis(a.changedAt) - timestampToMillis(b.changedAt)
//     );
//   }, [booking]);

//   async function submitStatusChange(
//     nextStatus: "CONFIRMED" | "CANCELLED" | "COMPLETED"
//   ) {
//     if (!user || !applicationId || !booking) {
//       setActionError("Your vendor session or booking could not be identified.");
//       return;
//     }

//     if (
//       booking.ownerUid !== user.uid ||
//       booking.applicationId !== applicationId
//     ) {
//       setActionError("You do not have permission to update this booking.");
//       return;
//     }

//     if (nextStatus === "CANCELLED" && !cancellationReason.trim()) {
//       setActionError("Enter a reason before requesting cancellation.");
//       return;
//     }

//     const message =
//       nextStatus === "CONFIRMED"
//         ? "Confirm this booking?"
//         : nextStatus === "COMPLETED"
//           ? "Mark this booking as completed?"
//           : "Submit a cancellation request for this booking?";

//     if (!window.confirm(message)) return;

//     setActionLoading(true);
//     setActionError("");
//     setActionSuccess("");

//     try {
//       const idToken = await user.getIdToken();

//       const response = await fetch("/api/vendor/bookings/update-status", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${idToken}`,
//         },
//         body: JSON.stringify({
//           applicationId,
//           bookingId: booking.id,
//           nextStatus,
//           cancellationReason:
//             nextStatus === "CANCELLED"
//               ? cancellationReason.trim()
//               : undefined,
//         }),
//       });

//       const result = (await response.json().catch(() => ({}))) as {
//         message?: string;
//         error?: string;
//       };

//       if (!response.ok) {
//         throw new Error(
//           result.message ??
//             result.error ??
//             "The booking update was rejected by the server."
//         );
//       }

//       setActionSuccess(
//         result.message ??
//           (nextStatus === "CANCELLED"
//             ? "Cancellation request submitted."
//             : `Booking marked ${nextStatus.toLowerCase()}.`)
//       );
//       setCancellationReason("");
//     } catch (err) {
//       setActionError(
//         err instanceof Error
//           ? err.message
//           : "Unable to update this booking."
//       );
//     } finally {
//       setActionLoading(false);
//     }
//   }

//   if (loading) {
//     return (
//       <main style={styles.page}>
//         <div style={styles.empty}>Loading booking details...</div>
//       </main>
//     );
//   }

//   if (!booking) {
//     return (
//       <main style={styles.page}>
//         <Link href="/bookings" style={styles.backLink}>
//           ← All bookings
//         </Link>

//         <div style={styles.error}>
//           {error || "Booking not found."}
//         </div>

//         <Link href="/bookings" style={styles.primaryLink}>
//           Return to bookings
//         </Link>
//       </main>
//     );
//   }

//   const canConfirm = [
//     "PENDING",
//     "REQUESTED",
//     "PENDING_CONFIRMATION",
//   ].includes(booking.bookingStatus);

//   const canComplete = [
//     "CONFIRMED",
//     "IN_PROGRESS",
//   ].includes(booking.bookingStatus);

//   const canRequestCancellation = ![
//     "COMPLETED",
//     "CANCELLED",
//     "REJECTED",
//     "NO_SHOW",
//   ].includes(booking.bookingStatus);

//   return (
//     <main style={styles.page}>
//       <header style={styles.header}>
//         <div>
//           <Link href="/bookings" style={styles.backLink}>
//             ← All bookings
//           </Link>
//           <div style={styles.eyebrow}>BOOKING DETAILS</div>
//           <h1 style={styles.title}>{booking.bookingReference}</h1>
//           <p style={styles.subtitle}>
//             Review the reservation, customer information, recorded payment,
//             and booking timeline.
//           </p>
//         </div>

//         <span
//           style={{
//             ...styles.badge,
//             ...getStatusStyle(booking.bookingStatus),
//           }}
//         >
//           {booking.bookingStatus.replaceAll("_", " ")}
//         </span>
//       </header>

//       {error && <div style={styles.error}>{error}</div>}
//       {actionError && <div style={styles.error}>{actionError}</div>}
//       {actionSuccess && <div style={styles.success}>{actionSuccess}</div>}

//       <section style={styles.summaryGrid}>
//         <article style={styles.summaryCard}>
//           <div style={styles.summaryLabel}>Booking amount</div>
//           <div style={styles.summaryValue}>
//             {formatAmount(booking.totalAmountPaise, booking.currency)}
//           </div>
//           <span
//             style={{
//               ...styles.badge,
//               ...getStatusStyle(booking.paymentStatus),
//             }}
//           >
//             Payment: {booking.paymentStatus.replaceAll("_", " ")}
//           </span>
//         </article>

//         <article style={styles.summaryCard}>
//           <div style={styles.summaryLabel}>Booking date</div>
//           <div style={styles.summaryValue}>
//             {formatDate(booking.bookingDate)}
//           </div>
//           <div style={styles.summaryHint}>
//             {booking.startTime || "Time not specified"}
//             {booking.endTime ? ` – ${booking.endTime}` : ""}
//           </div>
//         </article>

//         <article style={styles.summaryCard}>
//           <div style={styles.summaryLabel}>Customer</div>
//           <div style={styles.summaryValue}>{booking.customerName}</div>
//           <div style={styles.summaryHint}>
//             {booking.customerPhone || "Phone not provided"}
//           </div>
//         </article>
//       </section>

//       <div style={styles.contentGrid}>
//         <div style={styles.mainColumn}>
//           <section style={styles.card}>
//             <h2 style={styles.sectionTitle}>Booking information</h2>

//             <div style={styles.detailsGrid}>
//               <Detail label="Booking reference" value={booking.bookingReference} />
//               <Detail label="Booking type" value={booking.bookingType} />
//               <Detail label="Service / property" value={booking.serviceName} />
//               <Detail label="Service ID" value={booking.serviceId || "—"} />
//               <Detail label="Booking status" value={booking.bookingStatus} />
//               <Detail label="Created at" value={formatDateTime(booking.createdAt)} />
//               <Detail label="Last updated" value={formatDateTime(booking.updatedAt)} />
//               <Detail label="Guest count" value={booking.guestCount > 0 ? String(booking.guestCount) : "—"} />

//               {booking.checkInDate && (
//                 <Detail
//                   label="Check-in"
//                   value={formatDate(booking.checkInDate)}
//                 />
//               )}

//               {booking.checkOutDate && (
//                 <Detail
//                   label="Check-out"
//                   value={formatDate(booking.checkOutDate)}
//                 />
//               )}
//             </div>
//           </section>

//           <section style={styles.card}>
//             <h2 style={styles.sectionTitle}>Customer information</h2>

//             <div style={styles.detailsGrid}>
//               <Detail label="Customer name" value={booking.customerName} />
//               <Detail label="Phone number" value={booking.customerPhone || "—"} />
//               <Detail label="Email address" value={booking.customerEmail || "—"} />
//               <Detail label="City" value={booking.city || "—"} />
//               <Detail label="Address" value={booking.address || "—"} />
//               <Detail label="Customer notes" value={booking.notes || "No notes provided."} />
//             </div>
//           </section>

//           <section style={styles.card}>
//             <h2 style={styles.sectionTitle}>Payment information</h2>

//             <div style={styles.detailsGrid}>
//               <Detail
//                 label="Total amount"
//                 value={formatAmount(booking.totalAmountPaise, booking.currency)}
//               />
//               <Detail label="Currency" value={booking.currency} />
//               <Detail label="Payment status" value={booking.paymentStatus} />
//               <Detail label="Payment method" value={booking.paymentMethod || "—"} />
//               <Detail label="Payment reference" value={booking.paymentReference || "—"} />
//             </div>

//             <p style={styles.helperText}>
//               This is the payment information recorded on the booking. Verify
//               settlements and refunds in the authorised financial system.
//             </p>
//           </section>

//           <section style={styles.card}>
//             <h2 style={styles.sectionTitle}>Booked items</h2>

//             {booking.items.length === 0 ? (
//               <div style={styles.emptyInline}>
//                 No item breakdown is available for this booking.
//               </div>
//             ) : (
//               <div style={styles.itemList}>
//                 {booking.items.map((item, index) => (
//                   <div key={`${item.id}-${index}`} style={styles.itemRow}>
//                     <div style={styles.itemInfo}>
//                       <strong>{item.name}</strong>
//                       <small style={styles.itemMeta}>
//                         Quantity: {item.quantity} ×{" "}
//                         {formatAmount(item.unitPricePaise, booking.currency)}
//                       </small>
//                     </div>
//                     <strong>
//                       {formatAmount(item.totalPricePaise, booking.currency)}
//                     </strong>
//                   </div>
//                 ))}
//               </div>
//             )}

//             <div style={styles.totalRow}>
//               <span>Total recorded amount</span>
//               <strong>
//                 {formatAmount(booking.totalAmountPaise, booking.currency)}
//               </strong>
//             </div>
//           </section>
//         </div>

//         <aside style={styles.sideColumn}>
//           <section style={styles.card}>
//             <h2 style={styles.sectionTitle}>Booking actions</h2>

//             <p style={styles.helperText}>
//               Actions are sent to the trusted backend, which must validate the
//               booking's current status and your vendor permissions.
//             </p>

//             {canConfirm && (
//               <button
//                 type="button"
//                 style={styles.primaryButton}
//                 disabled={actionLoading}
//                 onClick={() => void submitStatusChange("CONFIRMED")}
//               >
//                 {actionLoading ? "Processing..." : "Confirm booking"}
//               </button>
//             )}

//             {canComplete && (
//               <button
//                 type="button"
//                 style={styles.primaryButton}
//                 disabled={actionLoading}
//                 onClick={() => void submitStatusChange("COMPLETED")}
//               >
//                 {actionLoading ? "Processing..." : "Mark completed"}
//               </button>
//             )}

//             {canRequestCancellation && (
//               <div style={styles.cancelBox}>
//                 <label style={styles.label}>
//                   Cancellation reason
//                   <textarea
//                     value={cancellationReason}
//                     onChange={(event) =>
//                       setCancellationReason(event.target.value)
//                     }
//                     maxLength={500}
//                     rows={3}
//                     placeholder="Explain why you need to cancel this booking."
//                     style={styles.textarea}
//                   />
//                 </label>

//                 <button
//                   type="button"
//                   style={styles.dangerButton}
//                   disabled={actionLoading || !cancellationReason.trim()}
//                   onClick={() => void submitStatusChange("CANCELLED")}
//                 >
//                   {actionLoading
//                     ? "Processing..."
//                     : "Request cancellation"}
//                 </button>
//               </div>
//             )}

//             {!canConfirm && !canComplete && !canRequestCancellation && (
//               <div style={styles.notice}>
//                 No booking actions are available for the current status.
//               </div>
//             )}
//           </section>

//           <section style={styles.card}>
//             <h2 style={styles.sectionTitle}>Status timeline</h2>

//             {timeline.length === 0 ? (
//               <div style={styles.emptyInline}>
//                 No status history has been recorded.
//               </div>
//             ) : (
//               <div style={styles.timeline}>
//                 {timeline.map((entry, index) => (
//                   <div key={`${entry.status}-${index}`} style={styles.timelineEntry}>
//                     <div style={styles.timelineMarker} />

//                     <div style={styles.timelineContent}>
//                       <strong>{entry.status.replaceAll("_", " ")}</strong>
//                       <small style={styles.timelineDate}>
//                         {formatDateTime(entry.changedAt)}
//                       </small>

//                       {entry.note && (
//                         <p style={styles.timelineNote}>{entry.note}</p>
//                       )}

//                       {entry.changedByRole && (
//                         <small style={styles.timelineActor}>
//                           By: {entry.changedByRole}
//                         </small>
//                       )}
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </section>

//           {booking.cancellationReason && (
//             <section style={styles.card}>
//               <h2 style={styles.sectionTitle}>Cancellation information</h2>
//               <p style={styles.cancellationText}>
//                 {booking.cancellationReason}
//               </p>
//               <div style={styles.summaryHint}>
//                 Cancelled at: {formatDateTime(booking.cancelledAt)}
//               </div>
//             </section>
//           )}
//         </aside>
//       </div>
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
//   title: { margin: "7px 0", fontSize: 28, fontWeight: 800, overflowWrap: "anywhere" },
//   subtitle: { color: "#777", fontSize: 13, lineHeight: 1.6, margin: 0, maxWidth: 700 },
//   badge: { display: "inline-block", fontSize: 10, fontWeight: 800, padding: "7px 10px", borderRadius: 20, whiteSpace: "nowrap" },
//   summaryGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 14, marginBottom: 20 },
//   summaryCard: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 13, padding: 17, minWidth: 0 },
//   summaryLabel: { fontSize: 12, color: "#777", marginBottom: 9 },
//   summaryValue: { fontSize: 20, fontWeight: 800, overflowWrap: "anywhere", marginBottom: 8 },
//   summaryHint: { fontSize: 11, color: "#888", lineHeight: 1.5, marginTop: 5 },
//   contentGrid: { display: "grid", gridTemplateColumns: "minmax(0,1.65fr) minmax(270px,1fr)", gap: 18, alignItems: "start" },
//   mainColumn: { display: "flex", flexDirection: "column", gap: 17, minWidth: 0 },
//   sideColumn: { display: "flex", flexDirection: "column", gap: 17, minWidth: 0 },
//   card: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 14, padding: 20, minWidth: 0 },
//   sectionTitle: { fontSize: 16, fontWeight: 800, margin: "0 0 17px" },
//   detailsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12 },
//   detailItem: { padding: 12, border: "1px solid #F0E8E0", borderRadius: 9, minWidth: 0 },
//   detailLabel: { fontSize: 10, color: "#888", marginBottom: 6 },
//   detailValue: { fontSize: 12, fontWeight: 700, lineHeight: 1.6, overflowWrap: "anywhere", whiteSpace: "pre-wrap" },
//   helperText: { color: "#777", fontSize: 11, lineHeight: 1.7, margin: "0 0 15px" },
//   primaryButton: { width: "100%", border: 0, borderRadius: 9, background: "#F07818", color: "#fff", padding: "12px 14px", fontWeight: 800, fontSize: 12, cursor: "pointer", marginBottom: 10 },
//   dangerButton: { width: "100%", border: "1px solid #F2C8C4", borderRadius: 9, background: "#FFF5F4", color: "#B42318", padding: "11px 14px", fontWeight: 800, fontSize: 12, cursor: "pointer" },
//   cancelBox: { marginTop: 10, paddingTop: 15, borderTop: "1px solid #F0E8E0" },
//   label: { display: "flex", flexDirection: "column", gap: 7, fontSize: 12, fontWeight: 700, color: "#51473F", marginBottom: 12 },
//   textarea: { width: "100%", boxSizing: "border-box", border: "1px solid #E5DCD3", borderRadius: 8, padding: 11, resize: "vertical", font: "inherit", fontSize: 12, outlineColor: "#F07818" },
//   notice: { background: "#FFF4E8", border: "1px solid #F9D8B6", color: "#8D4A0B", padding: 12, borderRadius: 9, fontSize: 12, lineHeight: 1.6 },
//   error: { padding: 12, borderRadius: 9, color: "#B42318", background: "#FFF0F0", marginBottom: 14, fontSize: 13 },
//   success: { padding: 12, borderRadius: 9, color: "#237A43", background: "#EDFFF3", marginBottom: 14, fontSize: 13 },
//   itemList: { border: "1px solid #F0E8E0", borderRadius: 10, overflow: "hidden" },
//   itemRow: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: 13, borderBottom: "1px solid #F3ECE5", fontSize: 12 },
//   itemInfo: { display: "flex", flexDirection: "column", gap: 4, minWidth: 0 },
//   itemMeta: { fontSize: 10, color: "#888" },
//   totalRow: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "16px 0 0", fontSize: 13 },
//   emptyInline: { padding: 18, borderRadius: 9, background: "#FFFAF5", color: "#888", fontSize: 12, textAlign: "center" },
//   timeline: { display: "flex", flexDirection: "column" },
//   timelineEntry: { display: "flex", gap: 12, position: "relative", paddingBottom: 20 },
//   timelineMarker: { flexShrink: 0, width: 11, height: 11, marginTop: 4, borderRadius: "50%", background: "#F07818", boxShadow: "0 0 0 4px #FFF0E2" },
//   timelineContent: { minWidth: 0, display: "flex", flexDirection: "column", gap: 5, fontSize: 12 },
//   timelineDate: { fontSize: 10, color: "#888" },
//   timelineNote: { margin: 0, fontSize: 11, color: "#777", lineHeight: 1.6, overflowWrap: "anywhere" },
//   timelineActor: { color: "#999", fontSize: 10 },
//   cancellationText: { fontSize: 12, color: "#777", lineHeight: 1.7, whiteSpace: "pre-wrap", overflowWrap: "anywhere" },
//   empty: { textAlign: "center", padding: 45, border: "1px dashed #E5D7CA", borderRadius: 14, background: "#fff", color: "#777" },
//   primaryLink: { display: "inline-block", textDecoration: "none", borderRadius: 9, background: "#F07818", color: "#fff", padding: "11px 16px", fontWeight: 700, fontSize: 12 },
// };



















"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
import StartJobWithOtp from "@/components/bookings/StartJobWithOtp";
type BookingItem = {
  id: string;
  name: string;
  quantity: number;
  unitPricePaise: number;
  totalPricePaise: number;
};

type StatusHistoryEntry = {
  status: string;
  note: string;
  changedAt: unknown;
  changedByRole: string;
};

type BookingRecord = {
  id: string;
  applicationId: string;
  ownerUid: string;
  bookingReference: string;
  moduleId: string;
  serviceName: string;
  serviceId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  bookingDate: string;
  checkInDate: string;
  checkOutDate: string;
  startTime: string;
  endTime: string;
  guestCount: number;
  address: string;
  city: string;
  notes: string;
  bookingStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  paymentReference: string;
  totalAmountPaise: number;
  advancePaidPaise: number;
  balanceDuePaise: number;
  currency: string;
  items: BookingItem[];
  createdAt: unknown;
  updatedAt: unknown;
  confirmedAt: unknown;
  checkedInAt: unknown;
  completedAt: unknown;
  cancelledAt: unknown;
  cancellationReason: string;
  remainingPaymentMode: string; // "IN_APP" | "AT_PROPERTY" | ""
  statusHistory: StatusHistoryEntry[];
};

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
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().getTime();
  }
  if (typeof value === "string" || typeof value === "number") {
    const millis = new Date(value).getTime();
    return Number.isFinite(millis) ? millis : 0;
  }
  return 0;
}

function formatDateTime(value: unknown): string {
  const millis = timestampToMillis(value);
  if (!millis) return "—";
  return new Date(millis).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(value: string): string {
  if (!value) return "—";
  const parsed = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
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
    ["CREATED", "PAYMENT_PENDING", "CHECK_IN_PENDING", "PARTIALLY_PAID"].includes(
      s
    )
  ) {
    return { background: "#FFF1E4", color: "#A9510C" };
  }
  return { background: "#F0F0F0", color: "#555" };
}

function parseItems(value: unknown): BookingItem[] {
  if (!Array.isArray(value)) return [];
  return value.map((raw, index) => {
    const item =
      typeof raw === "object" && raw !== null
        ? (raw as Record<string, unknown>)
        : {};
    const quantity = Math.max(0, Number(item.quantity ?? 0));
    const unitPricePaise = Math.max(
      0,
      Number(item.unitPricePaise ?? item.pricePaise ?? 0)
    );
    return {
      id: String(item.id ?? item.productId ?? index),
      name: String(
        item.name ?? item.serviceName ?? item.productName ?? "Booking item"
      ),
      quantity,
      unitPricePaise,
      totalPricePaise: Number(
        item.totalPricePaise ?? quantity * unitPricePaise
      ),
    };
  });
}

function parseStatusHistory(value: unknown): StatusHistoryEntry[] {
  if (!Array.isArray(value)) return [];
  return value.map((raw) => {
    const entry =
      typeof raw === "object" && raw !== null
        ? (raw as Record<string, unknown>)
        : {};
    return {
      status: normaliseStatus(entry.status ?? entry.bookingStatus),
      note: String(entry.note ?? entry.message ?? ""),
      changedAt: entry.changedAt ?? entry.createdAt ?? null,
      changedByRole: String(entry.changedByRole ?? entry.actorRole ?? ""),
    };
  });
}

export default function BookingDetailsPage() {
  const params = useParams<{ bookingId: string }>();
  const bookingId = Array.isArray(params.bookingId)
    ? params.bookingId[0]
    : params.bookingId;

  const { user, applicationId } = useVendorDashboard();

  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [cancellationReason, setCancellationReason] = useState("");
  const [remainingPaymentMode, setRemainingPaymentMode] = useState<
    "IN_APP" | "AT_PROPERTY" | ""
  >("");

  useEffect(() => {
    if (!user?.uid || !applicationId || !bookingId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    setBooking(null);

    // Direct document listener (more efficient than collection query)
    const bookingRef = doc(db, "bookings", bookingId);

    return onSnapshot(
      bookingRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          setBooking(null);
          setError("Booking not found.");
          setLoading(false);
          return;
        }

        const data = snapshot.data();

        if (
          data.ownerUid !== user.uid ||
          data.applicationId !== applicationId
        ) {
          setBooking(null);
          setError(
            "This booking does not belong to your vendor application."
          );
          setLoading(false);
          return;
        }

        const totalAmountPaise = Number(
          data.totalAmountPaise ?? data.totalPaise ?? data.amountPaise ?? 0
        );
        const advancePaidPaise = Number(
          data.advancePaidPaise ?? data.advanceAmountPaise ?? 0
        );

        setBooking({
          id: snapshot.id,
          applicationId: String(data.applicationId ?? ""),
          ownerUid: String(data.ownerUid ?? ""),
          bookingReference: String(
            data.bookingReference ?? data.bookingNumber ?? snapshot.id
          ),
          moduleId: String(data.moduleId ?? data.bookingType ?? "STAY"),
          serviceName: String(
            data.serviceName ??
              data.propertyName ??
              data.packageName ??
              data.roomName ??
              "Booking"
          ),
          serviceId: String(data.serviceId ?? data.propertyId ?? ""),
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
            data.bookingDate ?? data.date ?? data.checkInDate ?? ""
          ),
          checkInDate: String(data.checkInDate ?? ""),
          checkOutDate: String(data.checkOutDate ?? ""),
          startTime: String(data.startTime ?? ""),
          endTime: String(data.endTime ?? ""),
          guestCount: Number(data.guestCount ?? data.numberOfGuests ?? 0),
          address: String(
            data.address ??
              data.propertyAddress ??
              data.serviceAddress ??
              ""
          ),
          city: String(data.city ?? ""),
          notes: String(data.notes ?? data.customerNotes ?? ""),
          bookingStatus: normaliseStatus(data.bookingStatus ?? data.status),
          paymentStatus: normaliseStatus(data.paymentStatus),
          paymentMethod: String(data.paymentMethod ?? ""),
          paymentReference: String(
            data.paymentReference ?? data.paymentId ?? ""
          ),
          totalAmountPaise,
          advancePaidPaise,
          balanceDuePaise: Math.max(0, totalAmountPaise - advancePaidPaise),
          currency: String(data.currency ?? "INR"),
          items: parseItems(data.items ?? data.bookingItems),
          createdAt: data.createdAt ?? data.bookedAt ?? null,
          updatedAt: data.updatedAt ?? null,
          confirmedAt: data.confirmedAt ?? null,
          checkedInAt: data.checkedInAt ?? null,
          completedAt: data.completedAt ?? null,
          cancelledAt: data.cancelledAt ?? null,
          cancellationReason: String(data.cancellationReason ?? ""),
          remainingPaymentMode: String(
            data.remainingPaymentMode ?? ""
          ).toUpperCase(),
          statusHistory: parseStatusHistory(data.statusHistory),
        });

        setLoading(false);
      },
      () => {
        setError("Unable to load booking details. Check your access permissions.");
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId, bookingId]);

  const timeline = useMemo(() => {
    if (!booking) return [];

    const entries = [...booking.statusHistory];

    if (entries.length === 0) {
      if (booking.createdAt) {
        entries.push({
          status: "CREATED",
          note: "Booking record created.",
          changedAt: booking.createdAt,
          changedByRole: "SYSTEM",
        });
      }
      if (booking.confirmedAt) {
        entries.push({
          status: "CONFIRMED",
          note: "Confirmation recorded.",
          changedAt: booking.confirmedAt,
          changedByRole: "SYSTEM",
        });
      }
      if (booking.checkedInAt) {
        entries.push({
          status: "CHECKED_IN",
          note: "Check-in recorded.",
          changedAt: booking.checkedInAt,
          changedByRole: "SYSTEM",
        });
      }
      if (booking.completedAt) {
        entries.push({
          status: "COMPLETED",
          note: "Completion recorded.",
          changedAt: booking.completedAt,
          changedByRole: "SYSTEM",
        });
      }
      if (booking.cancelledAt) {
        entries.push({
          status: "CANCELLED",
          note: booking.cancellationReason || "Cancellation recorded.",
          changedAt: booking.cancelledAt,
          changedByRole: "SYSTEM",
        });
      }
    }

    return entries.sort(
      (a, b) => timestampToMillis(a.changedAt) - timestampToMillis(b.changedAt)
    );
  }, [booking]);

  async function submitStatusChange(
    nextStatus:
      | "CONFIRMED"
      | "REJECTED"
      | "CHECKED_IN"
      | "IN_PROGRESS"
      | "COMPLETED"
      | "CANCELLED"
      | "NO_SHOW",
    extra?: { remainingPaymentMode?: string; otp?: string }
  ) {
    if (!user || !applicationId || !booking) {
      setActionError("Your vendor session or booking could not be identified.");
      return;
    }

    if (
      booking.ownerUid !== user.uid ||
      booking.applicationId !== applicationId
    ) {
      setActionError("You do not have permission to update this booking.");
      return;
    }

    if (nextStatus === "CANCELLED" && !cancellationReason.trim()) {
      setActionError("Enter a reason before cancelling.");
      return;
    }

    if (
      nextStatus === "CHECKED_IN" &&
      booking.balanceDuePaise > 0 &&
      !extra?.remainingPaymentMode
    ) {
      setActionError(
        "Select how the remaining balance was collected (In-app or At property)."
      );
      return;
    }

    const labels: Record<string, string> = {
      CONFIRMED: "Confirm this booking?",
      REJECTED: "Reject this booking?",
      CHECKED_IN: "Record check-in?",
      IN_PROGRESS: "Start this job?",
      COMPLETED: "Mark this booking as completed?",
      CANCELLED: "Cancel this booking?",
      NO_SHOW: "Mark the customer as a no-show? No refund is given for a no-show.",
    };

    if (!window.confirm(labels[nextStatus] ?? "Continue?")) return;

    setActionLoading(true);
    setActionError("");
    setActionSuccess("");

    try {
      const idToken = await user.getIdToken();

      const response = await fetch("/api/vendors/bookings/update-status", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          applicationId,
          bookingId: booking.id,
          nextStatus,
          cancellationReason:
            nextStatus === "CANCELLED"
              ? cancellationReason.trim()
              : undefined,
          remainingPaymentMode: extra?.remainingPaymentMode,
          otp: extra?.otp,
        }),
      });

      const result = (await response.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          result.message ??
            result.error ??
            "The booking update was rejected by the server."
        );
      }

      setActionSuccess(
        result.message ?? `Booking updated to ${nextStatus.replaceAll("_", " ")}.`
      );
      setCancellationReason("");
      setRemainingPaymentMode("");
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Unable to update this booking."
      );
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="booking-details-page" style={styles.page}>
        <div style={styles.empty}>Loading booking details...</div>
      </main>
    );
  }

  if (!booking) {
    return (
      <main className="booking-details-page" style={styles.page}>
        <Link href="/bookings" style={styles.backLink}>
          ← All bookings
        </Link>
        <div style={styles.error}>{error || "Booking not found."}</div>
        <Link href="/bookings" style={styles.primaryLink}>
          Return to bookings
        </Link>
      </main>
    );
  }

  const isStay = booking.moduleId === "STAY";
  const isHome = booking.moduleId === "HOME_SERVICES";

  // ----- Action gates -----
  const canConfirm =
    ["CREATED", "PAYMENT_PENDING"].includes(booking.bookingStatus) &&
    (booking.paymentStatus === "PAID" ||
      booking.paymentStatus === "PARTIALLY_PAID" ||
      booking.advancePaidPaise > 0);

  const canReject = ["CREATED", "PAYMENT_PENDING"].includes(
    booking.bookingStatus
  );

  const canCheckIn =
    isStay &&
    ["CONFIRMED", "CHECK_IN_PENDING"].includes(booking.bookingStatus);

  const canStartJob =
    isHome && ["CONFIRMED"].includes(booking.bookingStatus);

  const canComplete =
    (isStay && ["CHECKED_IN"].includes(booking.bookingStatus)) ||
    (isHome && ["IN_PROGRESS"].includes(booking.bookingStatus));

  const canCancel = ![
    "COMPLETED",
    "CANCELLED",
    "REJECTED",
    "NO_SHOW",
  ].includes(booking.bookingStatus);

  return (
    <main className="booking-details-page" style={styles.page}>
      <header className="booking-details-header" style={styles.header}>
        <div>
          <Link href="/bookings" style={styles.backLink}>
            ← All bookings
          </Link>
          <div style={styles.eyebrow}>BOOKING DETAILS</div>
          <h1 style={styles.title}>{booking.bookingReference}</h1>
          <p style={styles.subtitle}>
            {isStay
              ? "Stay booking – confirm after advance, record check-in and remaining payment, then complete."
              : "Home Services – accept, start the job, then mark complete."}
          </p>
        </div>

        <span
          style={{
            ...styles.badge,
            ...getStatusStyle(booking.bookingStatus),
          }}
        >
          {booking.bookingStatus.replaceAll("_", " ")}
        </span>
      </header>

      {error && <div style={styles.error}>{error}</div>}
      {actionError && <div style={styles.error}>{actionError}</div>}
      {actionSuccess && <div style={styles.success}>{actionSuccess}</div>}

      {/* Summary cards */}
      <section className="booking-summary-grid" style={styles.summaryGrid}>
        <article style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Total amount</div>
          <div style={styles.summaryValue}>
            {formatAmount(booking.totalAmountPaise, booking.currency)}
          </div>
          <span
            style={{
              ...styles.badge,
              ...getStatusStyle(booking.paymentStatus),
            }}
          >
            {booking.paymentStatus.replaceAll("_", " ")}
          </span>
        </article>

        <article style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Advance paid</div>
          <div style={styles.summaryValue}>
            {formatAmount(booking.advancePaidPaise, booking.currency)}
          </div>
          {booking.balanceDuePaise > 0 && (
            <div style={styles.summaryHint}>
              Balance due:{" "}
              {formatAmount(booking.balanceDuePaise, booking.currency)}
            </div>
          )}
        </article>

        <article style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Date</div>
          <div style={styles.summaryValue}>
            {formatDate(booking.bookingDate)}
          </div>
          <div style={styles.summaryHint}>
            {booking.startTime || "Time not set"}
            {booking.endTime ? ` – ${booking.endTime}` : ""}
          </div>
        </article>

        <article style={styles.summaryCard}>
          <div style={styles.summaryLabel}>Customer</div>
          <div style={styles.summaryValue}>{booking.customerName}</div>
          <div style={styles.summaryHint}>
            {booking.customerPhone || "Phone not provided"}
          </div>
        </article>
      </section>

      <div className="booking-content-grid" style={styles.contentGrid}>
        {/* Main column */}
        <div className="booking-main-column" style={styles.mainColumn}>
          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>Booking information</h2>
            <div className="booking-details-grid" style={styles.detailsGrid}>
              <Detail label="Reference" value={booking.bookingReference} />
              <Detail label="Module" value={booking.moduleId} />
              <Detail label="Service / property" value={booking.serviceName} />
              <Detail label="Service ID" value={booking.serviceId || "—"} />
              <Detail
                label="Status"
                value={booking.bookingStatus.replaceAll("_", " ")}
              />
              <Detail
                label="Created"
                value={formatDateTime(booking.createdAt)}
              />
              <Detail
                label="Guests"
                value={
                  booking.guestCount > 0 ? String(booking.guestCount) : "—"
                }
              />
              {booking.checkInDate && (
                <Detail
                  label="Check-in date"
                  value={formatDate(booking.checkInDate)}
                />
              )}
              {booking.checkOutDate && (
                <Detail
                  label="Check-out date"
                  value={formatDate(booking.checkOutDate)}
                />
              )}
              {booking.remainingPaymentMode && (
                <Detail
                  label="Remaining paid via"
                  value={booking.remainingPaymentMode.replaceAll("_", " ")}
                />
              )}
            </div>
          </section>

          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>Customer information</h2>
            <div className="booking-details-grid" style={styles.detailsGrid}>
              <Detail label="Name" value={booking.customerName} />
              <Detail label="Phone" value={booking.customerPhone || "—"} />
              <Detail label="Email" value={booking.customerEmail || "—"} />
              <Detail label="City" value={booking.city || "—"} />
              <Detail label="Address" value={booking.address || "—"} />
              <Detail
                label="Notes"
                value={booking.notes || "No notes provided."}
              />
            </div>
          </section>

          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>Payment snapshot</h2>
            <div className="booking-details-grid" style={styles.detailsGrid}>
              <Detail
                label="Total"
                value={formatAmount(
                  booking.totalAmountPaise,
                  booking.currency
                )}
              />
              <Detail
                label="Advance paid"
                value={formatAmount(
                  booking.advancePaidPaise,
                  booking.currency
                )}
              />
              <Detail
                label="Balance due"
                value={formatAmount(
                  booking.balanceDuePaise,
                  booking.currency
                )}
              />
              <Detail
                label="Payment status"
                value={booking.paymentStatus.replaceAll("_", " ")}
              />
              <Detail
                label="Method"
                value={booking.paymentMethod || "—"}
              />
              <Detail
                label="Reference"
                value={booking.paymentReference || "—"}
              />
            </div>
            <p style={styles.helperText}>
              All amounts are stored snapshots. Commission and platform fees are
              controlled by JuERP and cannot be edited here.
            </p>
          </section>

          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>Booked items</h2>
            {booking.items.length === 0 ? (
              <div style={styles.emptyInline}>
                No item breakdown available.
              </div>
            ) : (
              <div style={styles.itemList}>
                {booking.items.map((item, index) => (
                  <div key={`${item.id}-${index}`} style={styles.itemRow}>
                    <div style={styles.itemInfo}>
                      <strong>{item.name}</strong>
                      <small style={styles.itemMeta}>
                        Qty {item.quantity} ×{" "}
                        {formatAmount(item.unitPricePaise, booking.currency)}
                      </small>
                    </div>
                    <strong>
                      {formatAmount(item.totalPricePaise, booking.currency)}
                    </strong>
                  </div>
                ))}
              </div>
            )}
            <div style={styles.totalRow}>
              <span>Total recorded amount</span>
              <strong>
                {formatAmount(booking.totalAmountPaise, booking.currency)}
              </strong>
            </div>
          </section>
        </div>

        {/* Side column – actions + timeline */}
        <aside className="booking-side-column" style={styles.sideColumn}>
          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>Actions</h2>
            <p style={styles.helperText}>
              Actions are validated by the server against the current status and
              your permissions.
            </p>

            {/* Confirm (after advance) */}
            {canConfirm && (
              <button
                type="button"
                style={styles.primaryButton}
                disabled={actionLoading}
                onClick={() => void submitStatusChange("CONFIRMED")}
              >
                {actionLoading ? "Processing..." : "Confirm booking"}
              </button>
            )}

            {/* Reject */}
            {canReject && (
              <button
                type="button"
                style={styles.dangerButton}
                disabled={actionLoading}
                onClick={() => void submitStatusChange("REJECTED")}
              >
                {actionLoading ? "Processing..." : "Reject booking"}
              </button>
            )}

            {/* Stay – Check-in + remaining payment */}
            {canCheckIn && (
              <div style={styles.checkInBox}>
                <p style={styles.helperText}>
                  Record check-in and how the remaining balance was collected.
                </p>
                {booking.balanceDuePaise > 0 && (
                  <div style={styles.radioGroup}>
                    <label style={styles.radioLabel}>
                      <input
                        type="radio"
                        name="remainingPayment"
                        checked={remainingPaymentMode === "IN_APP"}
                        onChange={() => setRemainingPaymentMode("IN_APP")}
                      />
                      Remaining paid in-app
                    </label>
                    <label style={styles.radioLabel}>
                      <input
                        type="radio"
                        name="remainingPayment"
                        checked={remainingPaymentMode === "AT_PROPERTY"}
                        onChange={() => setRemainingPaymentMode("AT_PROPERTY")}
                      />
                      Remaining paid at property
                    </label>
                  </div>
                )}
                <button
                  type="button"
                  style={styles.primaryButton}
                  disabled={
                    actionLoading ||
                    (booking.balanceDuePaise > 0 && !remainingPaymentMode)
                  }
                  onClick={() =>
                    void submitStatusChange("CHECKED_IN", {
                      remainingPaymentMode: remainingPaymentMode || undefined,
                    })
                  }
                >
                  {actionLoading ? "Processing..." : "Record check-in"}
                </button>
              </div>
            )}

            {/* Home Services – Start job */}
            {canStartJob && (
              <StartJobWithOtp
                busy={actionLoading}
                onStart={(otp) => void submitStatusChange("IN_PROGRESS", { otp })}
              />
            )}

            {(canStartJob || (isStay && booking.bookingStatus === "CONFIRMED")) && (
              <button
                type="button"
                style={styles.dangerButton}
                disabled={actionLoading}
                onClick={() => void submitStatusChange("NO_SHOW")}
              >
                {actionLoading ? "Processing..." : "Customer did not show up"}
              </button>
            )}

            {/* Complete */}
            {canComplete && (
              <button
                type="button"
                style={styles.primaryButton}
                disabled={actionLoading}
                onClick={() => void submitStatusChange("COMPLETED")}
              >
                {actionLoading ? "Processing..." : "Mark completed"}
              </button>
            )}

            {/* Cancel */}
            {canCancel && (
              <div style={styles.cancelBox}>
                <label style={styles.label}>
                  Cancellation reason
                  <textarea
                    value={cancellationReason}
                    onChange={(e) => setCancellationReason(e.target.value)}
                    maxLength={500}
                    rows={3}
                    placeholder="Explain why you need to cancel."
                    style={styles.textarea}
                  />
                </label>
                <button
                  type="button"
                  style={styles.dangerButton}
                  disabled={actionLoading || !cancellationReason.trim()}
                  onClick={() => void submitStatusChange("CANCELLED")}
                >
                  {actionLoading ? "Processing..." : "Cancel booking"}
                </button>
              </div>
            )}

            {!canConfirm &&
              !canReject &&
              !canCheckIn &&
              !canStartJob &&
              !canComplete &&
              !canCancel && (
                <div style={styles.notice}>
                  No actions available for the current status.
                </div>
              )}
          </section>

          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>Status timeline</h2>
            {timeline.length === 0 ? (
              <div style={styles.emptyInline}>
                No status history recorded.
              </div>
            ) : (
              <div style={styles.timeline}>
                {timeline.map((entry, index) => (
                  <div
                    key={`${entry.status}-${index}`}
                    style={styles.timelineEntry}
                  >
                    <div style={styles.timelineMarker} />
                    <div style={styles.timelineContent}>
                      <strong>
                        {entry.status.replaceAll("_", " ")}
                      </strong>
                      <small style={styles.timelineDate}>
                        {formatDateTime(entry.changedAt)}
                      </small>
                      {entry.note && (
                        <p style={styles.timelineNote}>{entry.note}</p>
                      )}
                      {entry.changedByRole && (
                        <small style={styles.timelineActor}>
                          By: {entry.changedByRole}
                        </small>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {booking.cancellationReason && (
            <section style={styles.card}>
              <h2 style={styles.sectionTitle}>Cancellation</h2>
              <p style={styles.cancellationText}>
                {booking.cancellationReason}
              </p>
              <div style={styles.summaryHint}>
                Cancelled at: {formatDateTime(booking.cancelledAt)}
              </div>
            </section>
          )}
        </aside>
      </div>
      <style jsx global>{`
        .booking-details-page {
          min-height: 100%;
          padding: 28px;
          background: #f5f7fb;
          color: #10213d;
        }
        .booking-details-page * { box-sizing: border-box; }
        .booking-details-page .booking-details-header {
          padding: 22px 24px;
          margin-bottom: 22px;
          border: 1px solid #e5eaf2;
          border-left: 4px solid #f47719;
          border-radius: 16px;
          background: #fff;
          box-shadow: 0 5px 18px rgba(7, 21, 45, .045);
        }
        .booking-details-page h1,
        .booking-details-page h2,
        .booking-details-page h3 { color: #07152d; }
        .booking-details-page .booking-summary-grid {
          grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
          gap: 14px !important;
        }
        .booking-details-page .booking-summary-grid > article {
          position: relative;
          overflow: hidden;
          border: 1px solid #e5eaf2 !important;
          border-radius: 15px !important;
          padding: 19px !important;
          box-shadow: 0 4px 14px rgba(7, 21, 45, .035);
        }
        .booking-details-page .booking-summary-grid > article::before {
          position: absolute;
          inset: 0 auto 0 0;
          width: 3px;
          background: #f47719;
          content: "";
        }
        .booking-details-page .booking-summary-grid > article:nth-child(2)::before { background: #21834b; }
        .booking-details-page .booking-summary-grid > article:nth-child(3)::before { background: #315b91; }
        .booking-details-page .booking-summary-grid > article:nth-child(4)::before { background: #e2a02d; }
        .booking-details-page .booking-content-grid {
          grid-template-columns: minmax(0, 1.55fr) minmax(290px, .9fr) !important;
          gap: 18px !important;
        }
        .booking-details-page .booking-main-column,
        .booking-details-page .booking-side-column { min-width: 0; }
        .booking-details-page section[style*="border"] {
          border-color: #e5eaf2 !important;
          box-shadow: 0 4px 16px rgba(7, 21, 45, .035);
        }
        .booking-details-page .booking-details-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          gap: 10px !important;
        }
        .booking-details-page button {
          transition: transform .16s ease, box-shadow .16s ease, background .16s ease;
        }
        .booking-details-page button:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 5px 12px rgba(7, 21, 45, .10);
        }
        .booking-details-page button:disabled { cursor: not-allowed; opacity: .6; }
        .booking-details-page a:focus-visible,
        .booking-details-page button:focus-visible,
        .booking-details-page textarea:focus-visible,
        .booking-details-page input:focus-visible {
          outline: 3px solid rgba(244, 119, 25, .25);
          outline-offset: 2px;
        }
        @media (max-width: 1100px) {
          .booking-details-page { padding: 22px; }
          .booking-details-page .booking-summary-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
          .booking-details-page .booking-content-grid {
            grid-template-columns: minmax(0, 1fr) !important;
          }
          .booking-details-page .booking-side-column {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            align-items: start;
          }
        }
        @media (max-width: 640px) {
          .booking-details-page { padding: 14px !important; }
          .booking-details-page .booking-details-header {
            align-items: flex-start !important;
            flex-direction: column;
            padding: 17px !important;
          }
          .booking-details-page .booking-details-header h1 { font-size: 23px !important; }
          .booking-details-page .booking-summary-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 9px !important;
          }
          .booking-details-page .booking-summary-grid > article {
            padding: 13px !important;
            min-width: 0;
          }
          .booking-details-page .booking-summary-grid > article > div:nth-child(2) {
            font-size: 17px !important;
            overflow-wrap: anywhere;
          }
          .booking-details-page .booking-side-column {
            display: flex !important;
            flex-direction: column;
          }
          .booking-details-page .booking-details-grid {
            grid-template-columns: minmax(0, 1fr) !important;
          }
          .booking-details-page section[style*="padding: 20px"] {
            padding: 15px !important;
          }
        }
        @media (max-width: 380px) {
          .booking-details-page .booking-summary-grid {
            grid-template-columns: minmax(0, 1fr) !important;
          }
        }
      `}</style>
    </main>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div style={styles.detailItem}>
      <div style={styles.detailLabel}>{label}</div>
      <div style={styles.detailValue}>{value || "—"}</div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    padding: 28,
    minHeight: "100%",
    background: "#F5F7FB",
    color: "#10213D",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    flexWrap: "wrap",
    marginBottom: 24,
  },
  backLink: {
    display: "inline-block",
    color: "#F47719",
    textDecoration: "none",
    fontSize: 12,
    fontWeight: 700,
    marginBottom: 14,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 1.3,
    color: "#F47719",
  },
  title: {
    margin: "7px 0",
    fontSize: 28,
    fontWeight: 800,
    overflowWrap: "anywhere",
  },
  subtitle: {
    color: "#68768C",
    fontSize: 13,
    lineHeight: 1.6,
    margin: 0,
    maxWidth: 700,
  },
  badge: {
    display: "inline-block",
    fontSize: 10,
    fontWeight: 800,
    padding: "7px 10px",
    borderRadius: 20,
    whiteSpace: "nowrap",
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
    gap: 14,
    marginBottom: 20,
  },
  summaryCard: {
    background: "#fff",
    border: "1px solid #F0E5DA",
    borderRadius: 13,
    padding: 17,
    minWidth: 0,
  },
  summaryLabel: { fontSize: 12, color: "#68768C", marginBottom: 9 },
  summaryValue: {
    fontSize: 20,
    fontWeight: 800,
    overflowWrap: "anywhere",
    marginBottom: 8,
  },
  summaryHint: { fontSize: 11, color: "#8290A4", lineHeight: 1.5, marginTop: 5 },
  contentGrid: {
    display: "grid",
    gridTemplateColumns: "minmax(0,1.65fr) minmax(270px,1fr)",
    gap: 18,
    alignItems: "start",
  },
  mainColumn: {
    display: "flex",
    flexDirection: "column",
    gap: 17,
    minWidth: 0,
  },
  sideColumn: {
    display: "flex",
    flexDirection: "column",
    gap: 17,
    minWidth: 0,
  },
  card: {
    background: "#fff",
    border: "1px solid #F0E5DA",
    borderRadius: 14,
    padding: 20,
    minWidth: 0,
  },
  sectionTitle: { fontSize: 16, fontWeight: 800, margin: "0 0 17px" },
  detailsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))",
    gap: 12,
  },
  detailItem: {
    padding: 12,
    border: "1px solid #F0E8E0",
    borderRadius: 9,
    minWidth: 0,
  },
  detailLabel: { fontSize: 10, color: "#8290A4", marginBottom: 6 },
  detailValue: {
    fontSize: 12,
    fontWeight: 700,
    lineHeight: 1.6,
    overflowWrap: "anywhere",
    whiteSpace: "pre-wrap",
  },
  helperText: {
    color: "#68768C",
    fontSize: 11,
    lineHeight: 1.7,
    margin: "0 0 15px",
  },
  primaryButton: {
    width: "100%",
    border: 0,
    borderRadius: 9,
    background: "#F47719",
    color: "#fff",
    padding: "12px 14px",
    fontWeight: 800,
    fontSize: 12,
    cursor: "pointer",
    marginBottom: 10,
  },
  dangerButton: {
    width: "100%",
    border: "1px solid #F2C8C4",
    borderRadius: 9,
    background: "#FFF5F4",
    color: "#B42318",
    padding: "11px 14px",
    fontWeight: 800,
    fontSize: 12,
    cursor: "pointer",
    marginBottom: 10,
  },
  checkInBox: {
    marginBottom: 12,
    padding: 14,
    border: "1px solid #F0E8E0",
    borderRadius: 10,
    background: "#F8FAFD",
  },
  radioGroup: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    marginBottom: 12,
  },
  radioLabel: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
  },
  cancelBox: {
    marginTop: 10,
    paddingTop: 15,
    borderTop: "1px solid #F0E8E0",
  },
  label: {
    display: "flex",
    flexDirection: "column",
    gap: 7,
    fontSize: 12,
    fontWeight: 700,
    color: "#35445D",
    marginBottom: 12,
  },
  textarea: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #E5DCD3",
    borderRadius: 8,
    padding: 11,
    resize: "vertical",
    font: "inherit",
    fontSize: 12,
    outlineColor: "#F47719",
  },
  notice: {
    background: "#FFF4E8",
    border: "1px solid #F9D8B6",
    color: "#8D4A0B",
    padding: 12,
    borderRadius: 9,
    fontSize: 12,
    lineHeight: 1.6,
  },
  error: {
    padding: 12,
    borderRadius: 9,
    color: "#B42318",
    background: "#FFF0F0",
    marginBottom: 14,
    fontSize: 13,
  },
  success: {
    padding: 12,
    borderRadius: 9,
    color: "#237A43",
    background: "#EDFFF3",
    marginBottom: 14,
    fontSize: 13,
  },
  itemList: {
    border: "1px solid #F0E8E0",
    borderRadius: 10,
    overflow: "hidden",
  },
  itemRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    padding: 13,
    borderBottom: "1px solid #F3ECE5",
    fontSize: 12,
  },
  itemInfo: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    minWidth: 0,
  },
  itemMeta: { fontSize: 10, color: "#8290A4" },
  totalRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    padding: "16px 0 0",
    fontSize: 13,
  },
  emptyInline: {
    padding: 18,
    borderRadius: 9,
    background: "#F8FAFD",
    color: "#8290A4",
    fontSize: 12,
    textAlign: "center",
  },
  timeline: { display: "flex", flexDirection: "column" },
  timelineEntry: {
    display: "flex",
    gap: 12,
    position: "relative",
    paddingBottom: 20,
  },
  timelineMarker: {
    flexShrink: 0,
    width: 11,
    height: 11,
    marginTop: 4,
    borderRadius: "50%",
    background: "#F47719",
    boxShadow: "0 0 0 4px #FFF0E2",
  },
  timelineContent: {
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    gap: 5,
    fontSize: 12,
  },
  timelineDate: { fontSize: 10, color: "#8290A4" },
  timelineNote: {
    margin: 0,
    fontSize: 11,
    color: "#68768C",
    lineHeight: 1.6,
    overflowWrap: "anywhere",
  },
  timelineActor: { color: "#8290A4", fontSize: 10 },
  cancellationText: {
    fontSize: 12,
    color: "#68768C",
    lineHeight: 1.7,
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
  },
  empty: {
    textAlign: "center",
    padding: 45,
    border: "1px dashed #E5D7CA",
    borderRadius: 14,
    background: "#fff",
    color: "#68768C",
  },
  primaryLink: {
    display: "inline-block",
    textDecoration: "none",
    borderRadius: 9,
    background: "#F47719",
    color: "#fff",
    padding: "11px 16px",
    fontWeight: 700,
    fontSize: 12,
  },
};