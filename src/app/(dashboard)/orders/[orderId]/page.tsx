// "use client";

// import Link from "next/link";
// import { useParams } from "next/navigation";
// import { useEffect, useMemo, useState } from "react";
// import {
//   doc,
//   onSnapshot,
// } from "firebase/firestore";
// import { db } from "@/lib/firebase/config";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

// type OrderItem = {
//   id: string;
//   productId: string;
//   name: string;
//   quantity: number;
//   unitPricePaise: number;
//   totalPricePaise: number;
//   variant: string;
//   notes: string;
// };

// type TimelineEntry = {
//   status: string;
//   message: string;
//   timestamp: string;
//   actor: string;
// };

// type OrderRecord = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   orderNumber: string;
//   orderType: string;
//   customerName: string;
//   customerPhone: string;
//   customerEmail: string;
//   deliveryAddress: string;
//   addressLine2: string;
//   city: string;
//   stateName: string;
//   pincode: string;
//   notes: string;
//   items: OrderItem[];
//   subtotalPaise: number;
//   deliveryFeePaise: number;
//   discountPaise: number;
//   taxPaise: number;
//   totalAmountPaise: number;
//   currency: string;
//   orderStatus: string;
//   paymentStatus: string;
//   paymentMethod: string;
//   paymentReference: string;
//   createdAt: unknown;
//   updatedAt: unknown;
//   completedAt: unknown;
//   cancellationReason: string;
//   statusHistory: TimelineEntry[];
// };

// function normaliseStatus(value: unknown): string {
//   return String(value ?? "PENDING").trim().toUpperCase();
// }

// function formatAmount(amountPaise: number, currency = "INR") {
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

// function timestampToDate(value: unknown): Date | null {
//   if (
//     typeof value === "object" &&
//     value !== null &&
//     "toDate" in value &&
//     typeof value.toDate === "function"
//   ) {
//     const date = value.toDate();
//     return date instanceof Date && !Number.isNaN(date.getTime())
//       ? date
//       : null;
//   }

//   if (typeof value === "string" || typeof value === "number") {
//     const date = new Date(value);

//     return Number.isNaN(date.getTime()) ? null : date;
//   }

//   return null;
// }

// function formatDate(value: unknown) {
//   const date = timestampToDate(value);

//   return date
//     ? date.toLocaleString("en-IN", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//         hour: "2-digit",
//         minute: "2-digit",
//       })
//     : "—";
// }

// function statusStyle(status: string): React.CSSProperties {
//   if (
//     ["COMPLETED", "READY", "READY_FOR_PICKUP", "PAID"].includes(status)
//   ) {
//     return { background: "#E9F9EE", color: "#237A43" };
//   }

//   if (
//     ["CANCELLED", "REJECTED", "FAILED", "REFUNDED"].includes(status)
//   ) {
//     return { background: "#FFF0F0", color: "#B42318" };
//   }

//   if (
//     ["PENDING", "PLACED", "CONFIRMED", "ACCEPTED", "PREPARING"].includes(
//       status
//     )
//   ) {
//     return { background: "#FFF1E4", color: "#A9510C" };
//   }

//   return { background: "#F1F2F4", color: "#555" };
// }

// function parseItems(value: unknown): OrderItem[] {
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
//       productId: String(item.productId ?? ""),
//       name: String(item.name ?? item.productName ?? "Item"),
//       quantity,
//       unitPricePaise,
//       totalPricePaise: Number(
//         item.totalPricePaise ?? quantity * unitPricePaise
//       ),
//       variant: String(item.variant ?? ""),
//       notes: String(item.notes ?? item.customerNotes ?? ""),
//     };
//   });
// }

// function parseTimeline(value: unknown): TimelineEntry[] {
//   if (!Array.isArray(value)) return [];

//   return value.map((raw) => {
//     const item =
//       typeof raw === "object" && raw !== null
//         ? (raw as Record<string, unknown>)
//         : {};

//     return {
//       status: normaliseStatus(item.status),
//       message: String(item.message ?? item.description ?? ""),
//       timestamp: formatDate(item.timestamp ?? item.createdAt),
//       actor: String(item.actor ?? item.updatedByRole ?? "System"),
//     };
//   });
// }

// export default function OrderDetailsPage() {
//   const params = useParams<{ orderId: string }>();
//   const orderId = decodeURIComponent(String(params.orderId ?? ""));
//   const { user, applicationId } = useVendorDashboard();

//   const [order, setOrder] = useState<OrderRecord | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     if (!user?.uid || !applicationId || !orderId) {
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");
//     setOrder(null);

//     const orderRef = doc(db, "orders", orderId);

//     return onSnapshot(
//       orderRef,
//       (snapshot) => {
//         if (!snapshot.exists()) {
//           setOrder(null);
//           setError("This order could not be found.");
//           setLoading(false);
//           return;
//         }

//         const data = snapshot.data();

//         if (
//           data.ownerUid !== user.uid ||
//           data.applicationId !== applicationId
//         ) {
//           setOrder(null);
//           setError("You do not have access to this order.");
//           setLoading(false);
//           return;
//         }

//         setOrder({
//           id: snapshot.id,
//           applicationId: String(data.applicationId ?? ""),
//           ownerUid: String(data.ownerUid ?? ""),
//           orderNumber: String(
//             data.orderNumber ?? data.orderReference ?? snapshot.id
//           ),
//           orderType: String(data.orderType ?? data.moduleId ?? "ORDER"),
//           customerName: String(
//             data.customerName ?? data.customer?.name ?? "Customer"
//           ),
//           customerPhone: String(
//             data.customerPhone ?? data.customer?.phone ?? ""
//           ),
//           customerEmail: String(
//             data.customerEmail ?? data.customer?.email ?? ""
//           ),
//           deliveryAddress: String(
//             data.deliveryAddress ??
//               data.address?.formattedAddress ??
//               data.address ??
//               ""
//           ),
//           addressLine2: String(
//             data.addressLine2 ?? data.address?.addressLine2 ?? ""
//           ),
//           city: String(data.city ?? data.address?.city ?? ""),
//           stateName: String(data.stateName ?? data.address?.state ?? ""),
//           pincode: String(data.pincode ?? data.address?.pincode ?? ""),
//           notes: String(data.notes ?? data.customerNotes ?? ""),
//           items: parseItems(data.items ?? data.orderItems),
//           subtotalPaise: Number(data.subtotalPaise ?? 0),
//           deliveryFeePaise: Number(data.deliveryFeePaise ?? 0),
//           discountPaise: Number(data.discountPaise ?? 0),
//           taxPaise: Number(data.taxPaise ?? 0),
//           totalAmountPaise: Number(
//             data.totalAmountPaise ?? data.totalPaise ?? data.amountPaise ?? 0
//           ),
//           currency: String(data.currency ?? "INR"),
//           orderStatus: normaliseStatus(data.orderStatus ?? data.status),
//           paymentStatus: normaliseStatus(data.paymentStatus),
//           paymentMethod: String(data.paymentMethod ?? "—"),
//           paymentReference: String(
//             data.paymentReference ?? data.paymentId ?? ""
//           ),
//           createdAt: data.createdAt ?? data.placedAt ?? null,
//           updatedAt: data.updatedAt ?? null,
//           completedAt: data.completedAt ?? null,
//           cancellationReason: String(data.cancellationReason ?? ""),
//           statusHistory: parseTimeline(data.statusHistory),
//         });

//         setLoading(false);
//       },
//       () => {
//         setError("Unable to load this order. Check your access permissions.");
//         setLoading(false);
//       }
//     );
//   }, [user?.uid, applicationId, orderId]);

//   const itemSubtotal = useMemo(
//     () =>
//       order?.items.reduce(
//         (sum, item) => sum + item.totalPricePaise,
//         0
//       ) ?? 0,
//     [order]
//   );

//   if (loading) {
//     return (
//       <main style={styles.page}>
//         <div style={styles.empty}>Loading order details...</div>
//       </main>
//     );
//   }

//   if (!user || !applicationId) {
//     return (
//       <main style={styles.page}>
//         <Link href="/orders/live" style={styles.backLink}>
//           ← Live orders
//         </Link>
//         <div style={styles.notice}>
//           Sign in and select a valid vendor application to view this order.
//         </div>
//       </main>
//     );
//   }

//   if (!order) {
//     return (
//       <main style={styles.page}>
//         <Link href="/orders/live" style={styles.backLink}>
//           ← Live orders
//         </Link>
//         <div style={styles.error}>
//           {error || "Order details are unavailable."}
//         </div>
//         <Link href="/orders/history" style={styles.secondaryLink}>
//           Open order history
//         </Link>
//       </main>
//     );
//   }

//   const addressParts = [
//     order.deliveryAddress,
//     order.addressLine2,
//     order.city,
//     order.stateName,
//     order.pincode,
//   ].filter(Boolean);

//   return (
//     <main style={styles.page}>
//       <header style={styles.header}>
//         <div>
//           <Link href="/orders/live" style={styles.backLink}>
//             ← Live orders
//           </Link>
//           <div style={styles.eyebrow}>ORDER DETAILS</div>
//           <h1 style={styles.title}>{order.orderNumber}</h1>
//           <p style={styles.subtitle}>
//             Review the order, customer details, item breakdown, and recorded
//             status history.
//           </p>
//         </div>

//         <div style={styles.headerActions}>
//           <Link href="/orders/live" style={styles.secondaryLink}>
//             Live orders
//           </Link>
//           <Link href="/orders/history" style={styles.secondaryLink}>
//             Order history
//           </Link>
//         </div>
//       </header>

//       {error && <div style={styles.error}>{error}</div>}

//       <section style={styles.statusBanner}>
//         <div>
//           <div style={styles.statusLabel}>CURRENT ORDER STATUS</div>
//           <span
//             style={{
//               ...styles.badge,
//               ...statusStyle(order.orderStatus),
//             }}
//           >
//             {order.orderStatus.replaceAll("_", " ")}
//           </span>
//         </div>

//         <div>
//           <div style={styles.statusLabel}>PAYMENT STATUS</div>
//           <span
//             style={{
//               ...styles.badge,
//               ...statusStyle(order.paymentStatus),
//             }}
//           >
//             {order.paymentStatus.replaceAll("_", " ")}
//           </span>
//         </div>

//         <div style={styles.totalBox}>
//           <div style={styles.statusLabel}>ORDER TOTAL</div>
//           <div style={styles.grandTotal}>
//             {formatAmount(order.totalAmountPaise, order.currency)}
//           </div>
//         </div>
//       </section>

//       <div style={styles.contentGrid}>
//         <div style={styles.mainColumn}>
//           <section style={styles.card}>
//             <div style={styles.sectionHeader}>
//               <div>
//                 <h2 style={styles.sectionTitle}>Order items</h2>
//                 <p style={styles.sectionSubtitle}>
//                   {order.items.length} item type(s) in this order
//                 </p>
//               </div>
//               <span style={styles.typeBadge}>{order.orderType}</span>
//             </div>

//             {order.items.length === 0 ? (
//               <div style={styles.emptyInline}>
//                 Item details are not available in this order record.
//               </div>
//             ) : (
//               <div style={styles.itemList}>
//                 {order.items.map((item, index) => (
//                   <article key={`${item.id}-${index}`} style={styles.itemRow}>
//                     <div style={styles.itemIcon}>▤</div>

//                     <div style={styles.itemInfo}>
//                       <strong style={styles.itemName}>{item.name}</strong>

//                       {item.variant && (
//                         <small style={styles.itemMeta}>
//                           Variant: {item.variant}
//                         </small>
//                       )}

//                       {item.notes && (
//                         <small style={styles.itemMeta}>
//                           Note: {item.notes}
//                         </small>
//                       )}

//                       <small style={styles.itemMeta}>
//                         {formatAmount(item.unitPricePaise, order.currency)} ×{" "}
//                         {item.quantity}
//                       </small>
//                     </div>

//                     <strong style={styles.itemTotal}>
//                       {formatAmount(item.totalPricePaise, order.currency)}
//                     </strong>
//                   </article>
//                 ))}
//               </div>
//             )}

//             <div style={styles.priceBreakdown}>
//               <PriceLine
//                 label="Items subtotal"
//                 value={formatAmount(
//                   order.subtotalPaise || itemSubtotal,
//                   order.currency
//                 )}
//               />

//               <PriceLine
//                 label="Delivery fee"
//                 value={formatAmount(order.deliveryFeePaise, order.currency)}
//               />

//               <PriceLine
//                 label="Discount"
//                 value={`−${formatAmount(order.discountPaise, order.currency)}`}
//               />

//               <PriceLine
//                 label="Tax"
//                 value={formatAmount(order.taxPaise, order.currency)}
//               />

//               <div style={styles.grandTotalRow}>
//                 <span>Total amount</span>
//                 <strong>
//                   {formatAmount(order.totalAmountPaise, order.currency)}
//                 </strong>
//               </div>
//             </div>
//           </section>

//           <section style={styles.card}>
//             <div style={styles.sectionHeader}>
//               <div>
//                 <h2 style={styles.sectionTitle}>Order timeline</h2>
//                 <p style={styles.sectionSubtitle}>
//                   Recorded order status changes
//                 </p>
//               </div>
//             </div>

//             {order.statusHistory.length === 0 ? (
//               <div style={styles.emptyInline}>
//                 <div style={styles.timelineEntry}>
//                   <span style={styles.timelineDot} />
//                   <div>
//                     <strong>Current status: {order.orderStatus}</strong>
//                     <p style={styles.timelineText}>
//                       No detailed status history has been recorded.
//                     </p>
//                     <small style={styles.itemMeta}>
//                       Last updated: {formatDate(order.updatedAt)}
//                     </small>
//                   </div>
//                 </div>
//               </div>
//             ) : (
//               <div style={styles.timeline}>
//                 {order.statusHistory.map((entry, index) => (
//                   <div
//                     key={`${entry.status}-${entry.timestamp}-${index}`}
//                     style={styles.timelineEntry}
//                   >
//                     <span style={styles.timelineDot} />
//                     <div style={styles.timelineContent}>
//                       <div style={styles.timelineHeading}>
//                         <strong>{entry.status.replaceAll("_", " ")}</strong>
//                         <small style={styles.itemMeta}>
//                           {entry.timestamp}
//                         </small>
//                       </div>

//                       {entry.message && (
//                         <p style={styles.timelineText}>{entry.message}</p>
//                       )}

//                       <small style={styles.itemMeta}>
//                         Updated by: {entry.actor}
//                       </small>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </section>

//           {order.cancellationReason && (
//             <section style={styles.card}>
//               <h2 style={styles.sectionTitle}>Cancellation information</h2>
//               <p style={styles.cancellationText}>
//                 {order.cancellationReason}
//               </p>
//             </section>
//           )}
//         </div>

//         <aside style={styles.sideColumn}>
//           <section style={styles.card}>
//             <h2 style={styles.sectionTitle}>Customer information</h2>

//             <InfoRow label="Customer name" value={order.customerName} />
//             <InfoRow label="Phone" value={order.customerPhone || "—"} />
//             <InfoRow label="Email" value={order.customerEmail || "—"} />
//           </section>

//           <section style={styles.card}>
//             <h2 style={styles.sectionTitle}>Delivery information</h2>

//             <InfoRow
//               label="Delivery address"
//               value={addressParts.join(", ") || "No address provided"}
//             />

//             <InfoRow label="Order type" value={order.orderType} />
//             <InfoRow label="Customer instructions" value={order.notes || "—"} />
//           </section>

//           <section style={styles.card}>
//             <h2 style={styles.sectionTitle}>Payment information</h2>

//             <InfoRow
//               label="Payment status"
//               value={order.paymentStatus.replaceAll("_", " ")}
//             />

//             <InfoRow label="Payment method" value={order.paymentMethod} />

//             <InfoRow
//               label="Payment reference"
//               value={order.paymentReference || "Not provided"}
//             />

//             <InfoRow
//               label="Recorded order amount"
//               value={formatAmount(order.totalAmountPaise, order.currency)}
//             />

//             <p style={styles.paymentNote}>
//               Payment status and references are displayed from the order record.
//               Verify payment and refund details through the trusted payment
//               backend before making financial decisions.
//             </p>
//           </section>

//           <section style={styles.card}>
//             <h2 style={styles.sectionTitle}>Order information</h2>

//             <InfoRow label="Order ID" value={order.id} />
//             <InfoRow label="Order number" value={order.orderNumber} />
//             <InfoRow label="Created at" value={formatDate(order.createdAt)} />
//             <InfoRow label="Last updated" value={formatDate(order.updatedAt)} />
//             <InfoRow label="Completed at" value={formatDate(order.completedAt)} />
//           </section>
//         </aside>
//       </div>

//       <div style={styles.bottomNote}>
//         Order details are read-only on this page. Use the Live Orders page for
//         permitted status transitions. The server must validate vendor ownership,
//         allowed transitions, payment conditions, and any inventory effects.
//       </div>
//     </main>
//   );
// }

// function PriceLine({ label, value }: { label: string; value: string }) {
//   return (
//     <div style={styles.priceLine}>
//       <span>{label}</span>
//       <span>{value}</span>
//     </div>
//   );
// }

// function InfoRow({ label, value }: { label: string; value: string }) {
//   return (
//     <div style={styles.infoRow}>
//       <div style={styles.infoLabel}>{label}</div>
//       <div style={styles.infoValue}>{value || "—"}</div>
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
//   headerActions: { display: "flex", gap: 9, flexWrap: "wrap" },
//   secondaryLink: { textDecoration: "none", border: "1px solid #F0D4BD", color: "#B9580B", borderRadius: 9, padding: "10px 13px", fontWeight: 700, fontSize: 12, background: "#fff" },
//   error: { padding: 12, borderRadius: 9, color: "#B42318", background: "#FFF0F0", marginBottom: 14, fontSize: 13 },
//   notice: { background: "#FFF4E8", border: "1px solid #F9D8B6", color: "#8D4A0B", padding: 14, borderRadius: 10, marginBottom: 16, fontSize: 13 },
//   statusBanner: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 18, flexWrap: "wrap", padding: 22, background: "#fff", border: "1px solid #F0E5DA", borderRadius: 15, marginBottom: 20 },
//   statusLabel: { color: "#888", fontSize: 10, fontWeight: 800, letterSpacing: 0.7, marginBottom: 9 },
//   badge: { display: "inline-block", padding: "7px 10px", borderRadius: 20, fontSize: 10, fontWeight: 800, whiteSpace: "nowrap" },
//   totalBox: { textAlign: "right" },
//   grandTotal: { fontSize: 24, fontWeight: 800 },
//   contentGrid: { display: "grid", gridTemplateColumns: "minmax(0,1.7fr) minmax(270px,1fr)", alignItems: "start", gap: 18 },
//   mainColumn: { display: "flex", flexDirection: "column", gap: 18, minWidth: 0 },
//   sideColumn: { display: "flex", flexDirection: "column", gap: 18, minWidth: 0 },
//   card: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 15, padding: 20, minWidth: 0, boxShadow: "0 4px 18px rgba(48,31,15,.025)" },
//   sectionHeader: { display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12, marginBottom: 16 },
//   sectionTitle: { fontSize: 16, fontWeight: 800, margin: "0 0 6px" },
//   sectionSubtitle: { fontSize: 11, color: "#888", margin: 0 },
//   typeBadge: { background: "#FFF0E2", color: "#A9510C", padding: "6px 9px", borderRadius: 20, fontSize: 10, fontWeight: 800 },
//   empty: { padding: 35, textAlign: "center", background: "#fff", border: "1px dashed #E5D7CA", borderRadius: 14, color: "#777" },
//   emptyInline: { padding: 14, borderRadius: 9, background: "#FFF9F4", color: "#777", fontSize: 12 },
//   itemList: { borderTop: "1px solid #F0E8E0" },
//   itemRow: { display: "flex", alignItems: "center", gap: 12, padding: "15px 0", borderBottom: "1px solid #F3ECE5" },
//   itemIcon: { width: 43, height: 43, borderRadius: 10, display: "grid", placeItems: "center", background: "#FFF0E2", color: "#E96C12", fontSize: 20, flexShrink: 0 },
//   itemInfo: { display: "flex", flexDirection: "column", gap: 4, flex: 1, minWidth: 0 },
//   itemName: { fontSize: 13, overflowWrap: "anywhere" },
//   itemMeta: { color: "#888", fontSize: 10, lineHeight: 1.5, overflowWrap: "anywhere" },
//   itemTotal: { fontSize: 13, whiteSpace: "nowrap" },
//   priceBreakdown: { paddingTop: 13 },
//   priceLine: { display: "flex", justifyContent: "space-between", gap: 14, padding: "8px 0", fontSize: 12, color: "#777" },
//   grandTotalRow: { display: "flex", justifyContent: "space-between", gap: 14, borderTop: "1px solid #F0E5DA", paddingTop: 15, marginTop: 7, fontSize: 14, fontWeight: 800 },
//   timeline: { display: "flex", flexDirection: "column", gap: 0 },
//   timelineEntry: { display: "flex", gap: 12, position: "relative", paddingBottom: 19 },
//   timelineDot: { width: 11, height: 11, borderRadius: "50%", background: "#F07818", marginTop: 4, flexShrink: 0, boxShadow: "0 0 0 4px #FFF0E2" },
//   timelineContent: { flex: 1, minWidth: 0 },
//   timelineHeading: { display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12, flexWrap: "wrap", fontSize: 12 },
//   timelineText: { color: "#777", fontSize: 12, lineHeight: 1.6, margin: "7px 0" },
//   cancellationText: { color: "#8D3333", background: "#FFF4F4", borderRadius: 8, padding: 12, fontSize: 12, lineHeight: 1.6, whiteSpace: "pre-wrap" },
//   infoRow: { padding: "11px 0", borderBottom: "1px solid #F3ECE5" },
//   infoLabel: { fontSize: 10, color: "#888", marginBottom: 5 },
//   infoValue: { fontSize: 12, lineHeight: 1.6, fontWeight: 600, overflowWrap: "anywhere", whiteSpace: "pre-wrap" },
//   paymentNote: { color: "#8A6B4C", background: "#FFF8F0", borderRadius: 8, padding: 11, fontSize: 10, lineHeight: 1.6, margin: "14px 0 0" },
//   bottomNote: { marginTop: 20, fontSize: 11, lineHeight: 1.7, color: "#888", padding: 14, background: "#FFF9F4", borderRadius: 10 },
// };















"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
import OrderCancelButton from "@/components/orders/OrderCancelButton";
import OrderHandover from "@/components/orders/OrderHandover";
import OrderEditPanel from "@/components/orders/OrderEditPanel";
import { printOrderSlip } from "@/lib/print/orderSlip";

type OrderItem = {
  id: string;
  productId: string;
  name: string;
  quantity: number;
  unitPricePaise: number;
  totalPricePaise: number;
  variant: string;
  notes: string;
};

type TimelineEntry = {
  status: string;
  message: string;
  timestamp: string;
  actor: string;
};

/** Stored financial snapshot (authoritative – never recalculated in UI) */
type FinancialSnapshot = {
  grossOrderValuePaise: number;
  vendorCommissionPaise: number;
  captainDeliveryEarningPaise: number;
  platformFeePaise: number;
  juoneExtraAmountPaise: number;
  taxPaise: number;
  discountPaise: number;
  packagingChargePaise: number;
  deliveryFeePaise: number;
  vendorPayoutPaise: number;
  calculationVersion?: string;
};

type OrderRecord = {
  id: string;
  applicationId: string;
  ownerUid: string;
  orderNumber: string;
  moduleId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  addressLine2: string;
  city: string;
  stateName: string;
  pincode: string;
  notes: string;
  items: OrderItem[];
  subtotalPaise: number;
  deliveryFeePaise: number;
  discountPaise: number;
  taxPaise: number;
  packagingChargePaise: number;
  totalAmountPaise: number;
  currency: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  paymentReference: string;
  createdAt: unknown;
  updatedAt: unknown;
  completedAt: unknown;
  cancellationReason: string;
  statusHistory: TimelineEntry[];
  financialSnapshot: FinancialSnapshot | null;
  offerTitle: string;
  refundStatus: string;
};

function normaliseStatus(value: unknown): string {
  return String(value ?? "PLACED").trim().toUpperCase();
}

function formatAmount(amountPaise: number, currency = "INR") {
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

function timestampToDate(value: unknown): Date | null {
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    const date = (value as { toDate: () => Date }).toDate();
    return date instanceof Date && !Number.isNaN(date.getTime()) ? date : null;
  }
  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}

function formatDate(value: unknown) {
  const date = timestampToDate(value);
  return date
    ? date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
}

function statusStyle(status: string): React.CSSProperties {
  const s = normaliseStatus(status);
  if (["COMPLETED", "READY", "PAID", "DELIVERED"].includes(s)) {
    return { background: "#E9F9EE", color: "#237A43" };
  }
  if (["CANCELLED", "REJECTED", "FAILED", "REFUNDED"].includes(s)) {
    return { background: "#FFF0F0", color: "#B42318" };
  }
  if (["PLACED", "PAID", "ACCEPTED", "PREPARING"].includes(s)) {
    return { background: "#FFF1E4", color: "#A9510C" };
  }
  return { background: "#F1F2F4", color: "#555" };
}

function parseItems(value: unknown): OrderItem[] {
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
      productId: String(item.productId ?? ""),
      name: String(item.name ?? item.productName ?? "Item"),
      quantity,
      unitPricePaise,
      totalPricePaise: Number(
        item.totalPricePaise ?? quantity * unitPricePaise
      ),
      variant: String(item.variant ?? ""),
      notes: String(item.notes ?? item.customerNotes ?? ""),
    };
  });
}

function parseTimeline(value: unknown): TimelineEntry[] {
  if (!Array.isArray(value)) return [];
  return value.map((raw) => {
    const item =
      typeof raw === "object" && raw !== null
        ? (raw as Record<string, unknown>)
        : {};
    return {
      status: normaliseStatus(item.status),
      message: String(item.message ?? item.description ?? ""),
      timestamp: formatDate(item.timestamp ?? item.createdAt),
      actor: String(item.actor ?? item.updatedByRole ?? "System"),
    };
  });
}

function parseFinancialSnapshot(value: unknown): FinancialSnapshot | null {
  if (typeof value !== "object" || value === null) return null;
  const s = value as Record<string, unknown>;
  return {
    grossOrderValuePaise: Number(s.grossOrderValuePaise ?? 0),
    vendorCommissionPaise: Number(s.vendorCommissionPaise ?? 0),
    captainDeliveryEarningPaise: Number(s.captainDeliveryEarningPaise ?? 0),
    platformFeePaise: Number(s.platformFeePaise ?? 0),
    juoneExtraAmountPaise: Number(s.juoneExtraAmountPaise ?? 0),
    taxPaise: Number(s.taxPaise ?? 0),
    discountPaise: Number(s.discountPaise ?? 0),
    packagingChargePaise: Number(s.packagingChargePaise ?? 0),
    deliveryFeePaise: Number(s.deliveryFeePaise ?? 0),
    vendorPayoutPaise: Number(s.vendorPayoutPaise ?? 0),
    calculationVersion: s.calculationVersion
      ? String(s.calculationVersion)
      : undefined,
  };
}

export default function OrderDetailsPage() {
  const params = useParams<{ orderId: string }>();
  const orderId = decodeURIComponent(String(params.orderId ?? ""));
  const { user, applicationId } = useVendorDashboard();

  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId || !orderId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    setOrder(null);

const orderRef = doc(db, "vendor_orders", orderId);

    return onSnapshot(
      orderRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          setOrder(null);
          setError("This order could not be found.");
          setLoading(false);
          return;
        }

        const data = snapshot.data();

        if (
          data.ownerUid !== user.uid ||
          data.applicationId !== applicationId
        ) {
          setOrder(null);
          setError("You do not have access to this order.");
          setLoading(false);
          return;
        }

        setOrder({
          id: snapshot.id,
          applicationId: String(data.applicationId ?? ""),
          ownerUid: String(data.ownerUid ?? ""),
          orderNumber: String(
            data.orderNumber ?? data.orderReference ?? snapshot.id
          ),
          moduleId: String(data.moduleId ?? data.orderType ?? "FOOD"),
          customerName: String(
            data.customerName ?? data.customer?.name ?? "Customer"
          ),
          customerPhone: String(
            data.customerPhone ?? data.customer?.phone ?? ""
          ),
          customerEmail: String(
            data.customerEmail ?? data.customer?.email ?? ""
          ),
          deliveryAddress: String(
            data.deliveryAddress ??
              data.address?.formattedAddress ??
              data.address ??
              ""
          ),
          addressLine2: String(
            data.addressLine2 ?? data.address?.addressLine2 ?? ""
          ),
          city: String(data.city ?? data.address?.city ?? ""),
          stateName: String(data.stateName ?? data.address?.state ?? ""),
          pincode: String(data.pincode ?? data.address?.pincode ?? ""),
          notes: String(data.notes ?? data.customerNotes ?? ""),
          items: parseItems(data.items ?? data.orderItems),
          subtotalPaise: Number(data.subtotalPaise ?? 0),
          deliveryFeePaise: Number(data.deliveryFeePaise ?? 0),
          discountPaise: Number(data.discountPaise ?? 0),
          taxPaise: Number(data.taxPaise ?? 0),
          packagingChargePaise: Number(data.packagingChargePaise ?? 0),
          totalAmountPaise: Number(
            data.totalAmountPaise ?? data.totalPaise ?? data.amountPaise ?? 0
          ),
          currency: String(data.currency ?? "INR"),
          orderStatus: normaliseStatus(data.orderStatus ?? data.status),
          paymentStatus: normaliseStatus(data.paymentStatus),
          paymentMethod: String(data.paymentMethod ?? "—"),
          paymentReference: String(
            data.paymentReference ?? data.paymentId ?? ""
          ),
          createdAt: data.createdAt ?? data.placedAt ?? null,
          updatedAt: data.updatedAt ?? null,
          completedAt: data.completedAt ?? null,
          cancellationReason: String(data.cancellationReason ?? ""),
          statusHistory: parseTimeline(data.statusHistory),
          financialSnapshot: parseFinancialSnapshot(data.financialSnapshot),
          offerTitle: String(data.offer?.title ?? ""),
          refundStatus: String(data.refundStatus ?? ""),
        });
        setLoading(false);
      },
      () => {
        setError("Unable to load this order. Check your access permissions.");
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId, orderId]);

  const itemSubtotal = useMemo(
    () => order?.items.reduce((sum, item) => sum + item.totalPricePaise, 0) ?? 0,
    [order]
  );

  if (loading) {
    return (
      <main className="order-details-page" style={styles.page}>
        <div style={styles.empty}>Loading order details...</div>
      </main>
    );
  }

  if (!user || !applicationId) {
    return (
      <main className="order-details-page" style={styles.page}>
        <Link href="/orders/live" style={styles.backLink}>
          ← Live orders
        </Link>
        <div style={styles.notice}>
          Sign in and select a valid vendor application to view this order.
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="order-details-page" style={styles.page}>
        <Link href="/orders/live" style={styles.backLink}>
          ← Live orders
        </Link>
        <div style={styles.error}>
          {error || "Order details are unavailable."}
        </div>
        <Link href="/orders/history" style={styles.secondaryLink}>
          Open order history
        </Link>
      </main>
    );
  }

  const addressParts = [
    order.deliveryAddress,
    order.addressLine2,
    order.city,
    order.stateName,
    order.pincode,
  ].filter(Boolean);

  const snapshot = order.financialSnapshot;
  const isShopping = order.moduleId === "SHOPPING";

  return (
    <main className="order-details-page" style={styles.page}>
      <header className="order-details-header" style={styles.header}>
        <div>
          <Link href="/orders/live" style={styles.backLink}>
            ← Live orders
          </Link>
          <div style={styles.eyebrow}>ORDER DETAILS</div>
          <h1 style={styles.title}>{order.orderNumber}</h1>
          <p style={styles.subtitle}>
            Read-only view of items, customer details, and the stored financial
            snapshot. Commission and fees are set by JuERP and cannot be changed
            here.
          </p>
        </div>

        <div style={styles.headerActions}>
          <button
            type="button"
            style={{ ...styles.secondaryLink, cursor: "pointer" }}
            onClick={() => void printOrderSlip(order.id)}
          >
            Print slip
          </button>
          <OrderCancelButton
            user={user}
            applicationId={applicationId}
            orderId={order.id}
            orderNumber={order.orderNumber}
            status={order.orderStatus}
            moduleId={order.moduleId}
          />
          <Link href="/orders/live" style={styles.secondaryLink}>
            Live orders
          </Link>
          <Link href="/orders/history" style={styles.secondaryLink}>
            Order history
          </Link>
        </div>
      </header>

      {error && <div style={styles.error}>{error}</div>}

      {order.refundStatus && (
        <div style={styles.notice}>
          Refund status: {order.refundStatus.replaceAll("_", " ")}. Our support team processes refunds manually.
        </div>
      )}

      <OrderHandover user={user} applicationId={applicationId} orderId={order.id} moduleId={order.moduleId} />
      <OrderEditPanel user={user} applicationId={applicationId} orderId={order.id} moduleId={order.moduleId} />

      {/* Status banner */}
      <section className="order-details-status" style={styles.statusBanner}>
        <div>
          <div style={styles.statusLabel}>ORDER STATUS</div>
          <span style={{ ...styles.badge, ...statusStyle(order.orderStatus) }}>
            {order.orderStatus.replaceAll("_", " ")}
          </span>
        </div>
        <div>
          <div style={styles.statusLabel}>PAYMENT STATUS</div>
          <span
            style={{ ...styles.badge, ...statusStyle(order.paymentStatus) }}
          >
            {order.paymentStatus.replaceAll("_", " ")}
          </span>
        </div>
        <div style={styles.totalBox}>
          <div style={styles.statusLabel}>CUSTOMER PAID</div>
          <div style={styles.grandTotal}>
            {formatAmount(order.totalAmountPaise, order.currency)}
          </div>
        </div>
      </section>

      <div className="order-details-grid" style={styles.contentGrid}>
        {/* Main column */}
        <div style={styles.mainColumn}>
          {/* Items */}
          <section style={styles.card}>
            <div style={styles.sectionHeader}>
              <div>
                <h2 style={styles.sectionTitle}>Order items</h2>
                <p style={styles.sectionSubtitle}>
                  {order.items.length} item type(s) in this order
                </p>
              </div>
              <span style={styles.typeBadge}>{order.moduleId}</span>
            </div>

            {order.items.length === 0 ? (
              <div style={styles.emptyInline}>
                Item details are not available in this order record.
              </div>
            ) : (
              <div style={styles.itemList}>
                {order.items.map((item, index) => (
                  <article key={`${item.id}-${index}`} style={styles.itemRow}>
                    <div style={styles.itemIcon}>▤</div>
                    <div style={styles.itemInfo}>
                      <strong style={styles.itemName}>{item.name}</strong>
                      {item.variant && (
                        <small style={styles.itemMeta}>
                          Variant: {item.variant}
                        </small>
                      )}
                      {item.notes && (
                        <small style={styles.itemMeta}>
                          Note: {item.notes}
                        </small>
                      )}
                      <small style={styles.itemMeta}>
                        {formatAmount(item.unitPricePaise, order.currency)} ×{" "}
                        {item.quantity}
                      </small>
                    </div>
                    <strong style={styles.itemTotal}>
                      {formatAmount(item.totalPricePaise, order.currency)}
                    </strong>
                  </article>
                ))}
              </div>
            )}

            {/* Simple customer-facing breakdown */}
            <div style={styles.priceBreakdown}>
              <PriceLine
                label="Items subtotal"
                value={formatAmount(
                  order.subtotalPaise || itemSubtotal,
                  order.currency
                )}
              />
              {order.packagingChargePaise > 0 && (
                <PriceLine
                  label="Packaging"
                  value={formatAmount(
                    order.packagingChargePaise,
                    order.currency
                  )}
                />
              )}
              <PriceLine
                label="Delivery fee"
                value={formatAmount(order.deliveryFeePaise, order.currency)}
              />
              {order.discountPaise > 0 && (
                <PriceLine
                  label={order.offerTitle ? `Offer: ${order.offerTitle}` : "Discount"}
                  value={`−${formatAmount(order.discountPaise, order.currency)}`}
                />
              )}
              <PriceLine
                label="Tax"
                value={formatAmount(order.taxPaise, order.currency)}
              />
              <div style={styles.grandTotalRow}>
                <span>Customer total</span>
                <strong>
                  {formatAmount(order.totalAmountPaise, order.currency)}
                </strong>
              </div>
            </div>
          </section>

          {/* Stored financial snapshot (read-only) */}
          <section style={styles.card}>
            <div style={styles.sectionHeader}>
              <div>
                <h2 style={styles.sectionTitle}>Settlement breakup</h2>
                <p style={styles.sectionSubtitle}>
                  Values stored by the server at order time. You cannot edit
                  these numbers.
                </p>
              </div>
            </div>

            {snapshot ? (
              <div style={styles.priceBreakdown}>
                <PriceLine
                  label="Gross order value"
                  value={formatAmount(
                    snapshot.grossOrderValuePaise || order.totalAmountPaise,
                    order.currency
                  )}
                />
                <PriceLine
                  label="JUONE commission"
                  value={`−${formatAmount(
                    snapshot.vendorCommissionPaise,
                    order.currency
                  )}`}
                />
                {!isShopping && (
                  <PriceLine
                    label="Captain delivery charge"
                    value={`−${formatAmount(
                      snapshot.captainDeliveryEarningPaise,
                      order.currency
                    )}`}
                  />
                )}
                <PriceLine
                  label="Platform fee"
                  value={`−${formatAmount(
                    snapshot.platformFeePaise,
                    order.currency
                  )}`}
                />
                <PriceLine
                  label="JUONE extra amount"
                  value={`−${formatAmount(
                    snapshot.juoneExtraAmountPaise,
                    order.currency
                  )}`}
                />
                <div style={styles.grandTotalRow}>
                  <span>Your payout (this order)</span>
                  <strong style={{ color: "#237A43" }}>
                    {formatAmount(snapshot.vendorPayoutPaise, order.currency)}
                  </strong>
                </div>
                {snapshot.calculationVersion && (
                  <p style={styles.calcVersion}>
                    Calculation version: {snapshot.calculationVersion}
                  </p>
                )}
              </div>
            ) : (
              <div style={styles.emptyInline}>
                Financial snapshot has not been written for this order yet. The
                payout amount will appear after the order is settled by JuERP.
              </div>
            )}
          </section>

          {/* Timeline */}
          <section style={styles.card}>
            <div style={styles.sectionHeader}>
              <div>
                <h2 style={styles.sectionTitle}>Order timeline</h2>
                <p style={styles.sectionSubtitle}>
                  Recorded status changes
                </p>
              </div>
            </div>

            {order.statusHistory.length === 0 ? (
              <div style={styles.emptyInline}>
                <div style={styles.timelineEntry}>
                  <span style={styles.timelineDot} />
                  <div>
                    <strong>
                      Current status: {order.orderStatus.replaceAll("_", " ")}
                    </strong>
                    <p style={styles.timelineText}>
                      No detailed status history has been recorded.
                    </p>
                    <small style={styles.itemMeta}>
                      Last updated: {formatDate(order.updatedAt)}
                    </small>
                  </div>
                </div>
              </div>
            ) : (
              <div style={styles.timeline}>
                {order.statusHistory.map((entry, index) => (
                  <div
                    key={`${entry.status}-${entry.timestamp}-${index}`}
                    style={styles.timelineEntry}
                  >
                    <span style={styles.timelineDot} />
                    <div style={styles.timelineContent}>
                      <div style={styles.timelineHeading}>
                        <strong>{entry.status.replaceAll("_", " ")}</strong>
                        <small style={styles.itemMeta}>
                          {entry.timestamp}
                        </small>
                      </div>
                      {entry.message && (
                        <p style={styles.timelineText}>{entry.message}</p>
                      )}
                      <small style={styles.itemMeta}>
                        Updated by: {entry.actor}
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {order.cancellationReason && (
            <section style={styles.card}>
              <h2 style={styles.sectionTitle}>Cancellation information</h2>
              <p style={styles.cancellationText}>{order.cancellationReason}</p>
            </section>
          )}
        </div>

        {/* Side column */}
        <aside style={styles.sideColumn}>
          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>Customer information</h2>
            <InfoRow label="Customer name" value={order.customerName} />
            <InfoRow label="Phone" value={order.customerPhone || "—"} />
            <InfoRow label="Email" value={order.customerEmail || "—"} />
          </section>

          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>Delivery information</h2>
            <InfoRow
              label="Delivery address"
              value={addressParts.join(", ") || "No address provided"}
            />
            <InfoRow label="Module" value={order.moduleId} />
            <InfoRow
              label="Customer instructions"
              value={order.notes || "—"}
            />
          </section>

          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>Payment information</h2>
            <InfoRow
              label="Payment status"
              value={order.paymentStatus.replaceAll("_", " ")}
            />
            <InfoRow label="Payment method" value={order.paymentMethod} />
            <InfoRow
              label="Payment reference"
              value={order.paymentReference || "Not provided"}
            />
            <InfoRow
              label="Customer paid"
              value={formatAmount(order.totalAmountPaise, order.currency)}
            />
            <p style={styles.paymentNote}>
              All amounts are taken from the stored order record. Commission,
              platform fee and JUONE extra are controlled by JuERP and cannot be
              changed in the vendor app.
            </p>
          </section>

          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>Order information</h2>
            <InfoRow label="Order ID" value={order.id} />
            <InfoRow label="Order number" value={order.orderNumber} />
            <InfoRow label="Created at" value={formatDate(order.createdAt)} />
            <InfoRow
              label="Last updated"
              value={formatDate(order.updatedAt)}
            />
            <InfoRow
              label="Completed at"
              value={formatDate(order.completedAt)}
            />
          </section>
        </aside>
      </div>

      <div style={styles.bottomNote}>
        This page is read-only. Use the Live Orders page for permitted status
        transitions (Accept → Preparing → Ready). Delivery after Ready is handled
        by JuCaptain (Food / Mart / Pharmacy) or Shadowfax (Shopping). The
        server validates ownership, allowed transitions and inventory effects.
      </div>

      <style jsx global>{`
        @media (max-width: 1050px) {
          .order-details-grid {
            grid-template-columns: minmax(0, 1fr) minmax(250px, .8fr) !important;
          }
        }
        @media (max-width: 800px) {
          .order-details-page { padding: 20px 15px !important; }
          .order-details-header { align-items: flex-start !important; flex-direction: column; }
          .order-details-grid { grid-template-columns: minmax(0, 1fr) !important; }
          .order-details-status { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
          .order-details-status > div:last-child { grid-column: 1 / -1; text-align: left !important; }
        }
        @media (max-width: 480px) {
          .order-details-page { padding: 16px 12px !important; }
          .order-details-status { grid-template-columns: minmax(0, 1fr) !important; padding: 16px !important; }
          .order-details-status > div:last-child { grid-column: auto; }
          .order-details-page [style*="padding: 20px"] { padding: 15px !important; }
          .order-details-page [style*="font-size: 30px"] { font-size: 25px !important; }
        }
      `}</style>
    </main>
  );
}

function PriceLine({ label, value }: { label: string; value: string }) {
  return (
    <div style={styles.priceLine}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={styles.infoRow}>
      <div style={styles.infoLabel}>{label}</div>
      <div style={styles.infoValue}>{value || "—"}</div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100%",
    padding: 28,
    background: "#F5F7FB",
    color: "#14213A",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 20,
    flexWrap: "wrap",
    marginBottom: 24,
  },
  backLink: {
    display: "inline-flex",
    alignItems: "center",
    color: "#F47719",
    textDecoration: "none",
    fontSize: 12,
    fontWeight: 800,
    marginBottom: 14,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: 850,
    letterSpacing: 1.4,
    color: "#E96C12",
  },
  title: {
    margin: "7px 0",
    color: "#07152D",
    fontSize: 30,
    lineHeight: 1.2,
    fontWeight: 850,
    overflowWrap: "anywhere",
    letterSpacing: "-.6px",
  },
  subtitle: {
    color: "#718096",
    fontSize: 12,
    lineHeight: 1.7,
    margin: 0,
    maxWidth: 720,
  },
  headerActions: {
    display: "flex",
    gap: 9,
    flexWrap: "wrap",
    alignItems: "center",
  },
  secondaryLink: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    textDecoration: "none",
    border: "1px solid #E0E6EF",
    color: "#18365F",
    borderRadius: 9,
    padding: "10px 13px",
    fontWeight: 750,
    fontSize: 11,
    background: "#fff",
    boxShadow: "0 2px 6px rgba(7,21,45,.03)",
  },
  error: {
    padding: 13,
    borderRadius: 11,
    color: "#A92C2C",
    background: "#FFF0F0",
    border: "1px solid #F6D4D4",
    marginBottom: 15,
    fontSize: 12,
  },
  notice: {
    background: "#FFF6EC",
    border: "1px solid #F6D9BC",
    color: "#95500F",
    padding: 14,
    borderRadius: 11,
    marginBottom: 16,
    fontSize: 12,
  },
  statusBanner: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr auto",
    alignItems: "center",
    gap: 18,
    padding: "19px 21px",
    background: "#fff",
    border: "1px solid #E6EBF3",
    borderRadius: 15,
    marginBottom: 20,
    boxShadow: "0 4px 16px rgba(7,21,45,.035)",
  },
  statusLabel: {
    color: "#8994A5",
    fontSize: 9,
    fontWeight: 850,
    letterSpacing: 1,
    marginBottom: 9,
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "7px 10px",
    borderRadius: 20,
    fontSize: 10,
    fontWeight: 850,
    whiteSpace: "nowrap",
  },
  totalBox: { textAlign: "right" },
  grandTotal: { color: "#07152D", fontSize: 23, fontWeight: 850 },
  contentGrid: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1.65fr) minmax(275px, .9fr)",
    alignItems: "start",
    gap: 18,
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
    border: "1px solid #E6EBF3",
    borderRadius: 15,
    padding: 20,
    minWidth: 0,
    boxShadow: "0 4px 16px rgba(7,21,45,.035)",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    color: "#10213C",
    fontSize: 15,
    fontWeight: 850,
    margin: "0 0 6px",
  },
  sectionSubtitle: { fontSize: 10, color: "#8994A5", margin: 0 },
  typeBadge: {
    background: "#FFF0E4",
    color: "#B9580B",
    padding: "6px 9px",
    borderRadius: 20,
    fontSize: 9,
    fontWeight: 850,
  },
  empty: {
    padding: 35,
    textAlign: "center",
    background: "#fff",
    border: "1px dashed #D9E1EC",
    borderRadius: 14,
    color: "#718096",
  },
  emptyInline: {
    padding: 14,
    borderRadius: 10,
    background: "#F8FAFD",
    border: "1px solid #E9EEF5",
    color: "#718096",
    fontSize: 11,
    lineHeight: 1.6,
  },
  itemList: { borderTop: "1px solid #EDF0F5" },
  itemRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "14px 0",
    borderBottom: "1px solid #EDF0F5",
  },
  itemIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    display: "grid",
    placeItems: "center",
    background: "#FFF1E6",
    color: "#E96C12",
    fontSize: 19,
    flexShrink: 0,
  },
  itemInfo: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    flex: 1,
    minWidth: 0,
  },
  itemName: { color: "#172740", fontSize: 12, overflowWrap: "anywhere" },
  itemMeta: {
    color: "#8994A5",
    fontSize: 10,
    lineHeight: 1.5,
    overflowWrap: "anywhere",
  },
  itemTotal: { color: "#10213C", fontSize: 12, whiteSpace: "nowrap" },
  priceBreakdown: { paddingTop: 13 },
  priceLine: {
    display: "flex",
    justifyContent: "space-between",
    gap: 14,
    padding: "8px 0",
    fontSize: 11,
    color: "#718096",
  },
  grandTotalRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: 14,
    borderTop: "1px solid #E8EDF4",
    paddingTop: 15,
    marginTop: 7,
    fontSize: 13,
    fontWeight: 850,
    color: "#10213C",
  },
  calcVersion: {
    marginTop: 10,
    fontSize: 9,
    color: "#9AA4B2",
  },
  timeline: { display: "flex", flexDirection: "column", gap: 0 },
  timelineEntry: {
    display: "flex",
    gap: 12,
    position: "relative",
    paddingBottom: 19,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: "50%",
    background: "#F47719",
    marginTop: 4,
    flexShrink: 0,
    boxShadow: "0 0 0 4px #FFF0E4",
  },
  timelineContent: { flex: 1, minWidth: 0 },
  timelineHeading: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    flexWrap: "wrap",
    fontSize: 11,
    color: "#172740",
  },
  timelineText: {
    color: "#718096",
    fontSize: 11,
    lineHeight: 1.6,
    margin: "7px 0",
  },
  cancellationText: {
    color: "#A33333",
    background: "#FFF3F3",
    border: "1px solid #F7DEDE",
    borderRadius: 9,
    padding: 12,
    fontSize: 11,
    lineHeight: 1.6,
    whiteSpace: "pre-wrap",
  },
  infoRow: { padding: "11px 0", borderBottom: "1px solid #EDF0F5" },
  infoLabel: {
    fontSize: 9,
    color: "#8994A5",
    marginBottom: 5,
    fontWeight: 750,
    letterSpacing: ".3px",
    textTransform: "uppercase",
  },
  infoValue: {
    color: "#24344D",
    fontSize: 11,
    lineHeight: 1.6,
    fontWeight: 650,
    overflowWrap: "anywhere",
    whiteSpace: "pre-wrap",
  },
  paymentNote: {
    color: "#8B622F",
    background: "#FFF8EF",
    border: "1px solid #F5E5D1",
    borderRadius: 9,
    padding: 11,
    fontSize: 10,
    lineHeight: 1.6,
    margin: "14px 0 0",
  },
  bottomNote: {
    marginTop: 19,
    fontSize: 10,
    lineHeight: 1.7,
    color: "#78869A",
    padding: 14,
    background: "#EDF3FA",
    border: "1px solid #E1E9F3",
    borderRadius: 10,
  },
};
