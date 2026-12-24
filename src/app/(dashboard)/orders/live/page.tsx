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

// type OrderItem = {
//   id?: string;
//   productId?: string;
//   name: string;
//   quantity: number;
//   unitPricePaise: number;
//   totalPricePaise: number;
//   variant?: string;
// };

// type OrderRecord = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   orderNumber: string;
//   customerName: string;
//   customerPhone: string;
//   orderType: string;
//   items: OrderItem[];
//   orderStatus: string;
//   paymentStatus: string;
//   totalAmountPaise: number;
//   currency: string;
//   createdAt: unknown;
//   deliveryAddress: string;
//   notes: string;
// };

// const LIVE_STATUSES = [
//   "ALL",
//   "PLACED",
//   "PENDING",
//   "CONFIRMED",
//   "ACCEPTED",
//   "PREPARING",
//   "READY",
//   "READY_FOR_PICKUP",
//   "OUT_FOR_DELIVERY",
//   "IN_PROGRESS",
// ];

// const NEXT_STATUS: Record<string, { label: string; next: string }[]> = {
//   PLACED: [
//     { label: "Confirm order", next: "CONFIRMED" },
//   ],
//   PENDING: [
//     { label: "Confirm order", next: "CONFIRMED" },
//   ],
//   CONFIRMED: [
//     { label: "Start preparation", next: "PREPARING" },
//     { label: "Mark in progress", next: "IN_PROGRESS" },
//   ],
//   ACCEPTED: [
//     { label: "Start preparation", next: "PREPARING" },
//     { label: "Mark in progress", next: "IN_PROGRESS" },
//   ],
//   PREPARING: [
//     { label: "Mark ready", next: "READY" },
//   ],
//   READY: [
//     { label: "Ready for pickup", next: "READY_FOR_PICKUP" },
//     { label: "Out for delivery", next: "OUT_FOR_DELIVERY" },
//   ],
//   READY_FOR_PICKUP: [
//     { label: "Complete order", next: "COMPLETED" },
//   ],
//   OUT_FOR_DELIVERY: [
//     { label: "Complete order", next: "COMPLETED" },
//   ],
//   IN_PROGRESS: [
//     { label: "Complete order", next: "COMPLETED" },
//   ],
// };

// const TERMINAL_STATUSES = [
//   "COMPLETED",
//   "CANCELLED",
//   "REJECTED",
//   "REFUNDED",
//   "FAILED",
// ];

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

// function formatDate(value: unknown) {
//   if (!value) return "—";

//   let date: Date | null = null;

//   if (
//     typeof value === "object" &&
//     value !== null &&
//     "toDate" in value &&
//     typeof value.toDate === "function"
//   ) {
//     date = value.toDate();
//   } else if (typeof value === "string" || typeof value === "number") {
//     const parsed = new Date(value);
//     if (!Number.isNaN(parsed.getTime())) date = parsed;
//   }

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
//   if (["COMPLETED", "READY", "READY_FOR_PICKUP", "PAID"].includes(status)) {
//     return { background: "#E9F9EE", color: "#237A43" };
//   }

//   if (["CANCELLED", "REJECTED", "FAILED"].includes(status)) {
//     return { background: "#FFF0F0", color: "#B42318" };
//   }

//   if (["PLACED", "PENDING", "CONFIRMED", "ACCEPTED"].includes(status)) {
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
//     };
//   });
// }

// export default function LiveOrdersPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [orders, setOrders] = useState<OrderRecord[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [search, setSearch] = useState("");
//   const [statusFilter, setStatusFilter] = useState("ALL");
//   const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
//   const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");

//     const ordersQuery = query(
//       collection(db, "orders"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     return onSnapshot(
//       ordersQuery,
//       (snapshot) => {
//         const parsed: OrderRecord[] = snapshot.docs.map((item) => {
//           const data = item.data();

//           return {
//             id: item.id,
//             applicationId: String(data.applicationId ?? ""),
//             ownerUid: String(data.ownerUid ?? ""),
//             orderNumber: String(
//               data.orderNumber ?? data.orderReference ?? item.id
//             ),
//             customerName: String(
//               data.customerName ?? data.customer?.name ?? "Customer"
//             ),
//             customerPhone: String(
//               data.customerPhone ?? data.customer?.phone ?? ""
//             ),
//             orderType: String(data.orderType ?? data.moduleId ?? "ORDER"),
//             items: parseItems(data.items ?? data.orderItems),
//             orderStatus: normaliseStatus(
//               data.orderStatus ?? data.status
//             ),
//             paymentStatus: normaliseStatus(data.paymentStatus),
//             totalAmountPaise: Number(
//               data.totalAmountPaise ?? data.totalPaise ?? data.amountPaise ?? 0
//             ),
//             currency: String(data.currency ?? "INR"),
//             createdAt: data.createdAt ?? data.placedAt ?? null,
//             deliveryAddress: String(
//               data.deliveryAddress ??
//                 data.address?.formattedAddress ??
//                 data.address ??
//                 ""
//             ),
//             notes: String(data.notes ?? data.customerNotes ?? ""),
//           };
//         });

//         setOrders(
//           parsed
//             .filter((order) => !TERMINAL_STATUSES.includes(order.orderStatus))
//             .sort((a, b) => {
//               const aDate =
//                 a.createdAt &&
//                 typeof a.createdAt === "object" &&
//                 "toMillis" in a.createdAt &&
//                 typeof a.createdAt.toMillis === "function"
//                   ? a.createdAt.toMillis()
//                   : 0;

//               const bDate =
//                 b.createdAt &&
//                 typeof b.createdAt === "object" &&
//                 "toMillis" in b.createdAt &&
//                 typeof b.createdAt.toMillis === "function"
//                   ? b.createdAt.toMillis()
//                   : 0;

//               return bDate - aDate;
//             })
//         );
//         setLoading(false);
//       },
//       () => {
//         setError(
//           "Unable to load live orders. Check your Firestore permissions and order schema."
//         );
//         setLoading(false);
//       }
//     );
//   }, [user?.uid, applicationId]);

//   const filteredOrders = useMemo(() => {
//     const term = search.trim().toLowerCase();

//     return orders.filter((order) => {
//       const matchesSearch =
//         !term ||
//         order.orderNumber.toLowerCase().includes(term) ||
//         order.customerName.toLowerCase().includes(term) ||
//         order.customerPhone.toLowerCase().includes(term) ||
//         order.items.some((item) => item.name.toLowerCase().includes(term));

//       const matchesStatus =
//         statusFilter === "ALL" || order.orderStatus === statusFilter;

//       return matchesSearch && matchesStatus;
//     });
//   }, [orders, search, statusFilter]);

//   async function updateOrderStatus(order: OrderRecord, nextStatus: string) {
//     if (!user || !applicationId) {
//       setError("Your vendor session could not be identified.");
//       return;
//     }

//     if (
//       order.ownerUid !== user.uid ||
//       order.applicationId !== applicationId
//     ) {
//       setError("You do not have permission to update this order.");
//       return;
//     }

//     const confirmation = window.confirm(
//       `Change order ${order.orderNumber} from ${order.orderStatus} to ${nextStatus}?`
//     );

//     if (!confirmation) return;

//     setUpdatingOrderId(order.id);
//     setError("");
//     setSuccess("");

//     try {
//       const idToken = await user.getIdToken();

//       const response = await fetch("/api/vendor/orders/update-status", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${idToken}`,
//         },
//         body: JSON.stringify({
//           applicationId,
//           orderId: order.id,
//           nextStatus,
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
//             "The order status could not be updated."
//         );
//       }

//       setSuccess(`Order ${order.orderNumber} updated successfully.`);
//     } catch (err) {
//       setError(
//         err instanceof Error
//           ? err.message
//           : "Unable to update order status."
//       );
//     } finally {
//       setUpdatingOrderId(null);
//     }
//   }

//   const pendingCount = orders.filter((order) =>
//     ["PLACED", "PENDING"].includes(order.orderStatus)
//   ).length;

//   const preparingCount = orders.filter((order) =>
//     ["CONFIRMED", "ACCEPTED", "PREPARING", "IN_PROGRESS"].includes(
//       order.orderStatus
//     )
//   ).length;

//   const readyCount = orders.filter((order) =>
//     ["READY", "READY_FOR_PICKUP", "OUT_FOR_DELIVERY"].includes(
//       order.orderStatus
//     )
//   ).length;

//   return (
//     <main style={styles.page}>
//       <header style={styles.header}>
//         <div>
//           <Link href="/dashboard" style={styles.backLink}>
//             ← Dashboard
//           </Link>
//           <div style={styles.eyebrow}>ORDER MANAGEMENT</div>
//           <h1 style={styles.title}>Live orders</h1>
//           <p style={styles.subtitle}>
//             Monitor open orders and send permitted status updates through the
//             server-authorised workflow.
//           </p>
//         </div>

//         <Link href="/orders/history" style={styles.secondaryLink}>
//           Order history →
//         </Link>
//       </header>

//       {error && <div style={styles.error}>{error}</div>}
//       {success && <div style={styles.success}>{success}</div>}

//       {!user && (
//         <div style={styles.notice}>Sign in to view your orders.</div>
//       )}

//       {user && !applicationId && (
//         <div style={styles.notice}>
//           Your vendor application could not be identified.
//         </div>
//       )}

//       <section style={styles.statsGrid}>
//         <StatCard label="Live orders" value={loading ? "—" : orders.length} />
//         <StatCard label="Awaiting confirmation" value={loading ? "—" : pendingCount} />
//         <StatCard label="In progress" value={loading ? "—" : preparingCount} />
//         <StatCard label="Ready / delivery" value={loading ? "—" : readyCount} />
//       </section>

//       <section style={styles.filters}>
//         <input
//           value={search}
//           onChange={(event) => setSearch(event.target.value)}
//           placeholder="Search order number, customer, phone, or item..."
//           style={styles.search}
//         />

//         <select
//           value={statusFilter}
//           onChange={(event) => setStatusFilter(event.target.value)}
//           style={styles.filter}
//           aria-label="Filter live orders by status"
//         >
//           {LIVE_STATUSES.map((status) => (
//             <option key={status} value={status}>
//               {status === "ALL" ? "All live statuses" : status.replaceAll("_", " ")}
//             </option>
//           ))}
//         </select>

//         <button
//           type="button"
//           style={styles.secondaryButton}
//           onClick={() => {
//             setSearch("");
//             setStatusFilter("ALL");
//           }}
//         >
//           Reset filters
//         </button>
//       </section>

//       {loading ? (
//         <div style={styles.empty}>Loading live orders...</div>
//       ) : filteredOrders.length === 0 ? (
//         <div style={styles.empty}>
//           <div style={styles.emptyIcon}>▣</div>
//           <h3 style={{ margin: "0 0 7px" }}>No live orders found</h3>
//           <p style={{ margin: 0 }}>
//             New orders for your application will appear here.
//           </p>
//         </div>
//       ) : (
//         <div style={styles.tableWrap}>
//           <table style={styles.table}>
//             <thead>
//               <tr>
//                 <th style={styles.th}>Order</th>
//                 <th style={styles.th}>Customer</th>
//                 <th style={styles.th}>Items</th>
//                 <th style={styles.th}>Amount</th>
//                 <th style={styles.th}>Payment</th>
//                 <th style={styles.th}>Order status</th>
//                 <th style={styles.th}>Placed</th>
//                 <th style={styles.th}>Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {filteredOrders.map((order) => {
//                 const actions = NEXT_STATUS[order.orderStatus] ?? [];

//                 return (
//                   <tr key={order.id}>
//                     <td style={styles.td}>
//                       <strong>{order.orderNumber}</strong>
//                       <small style={styles.subText}>{order.orderType}</small>
//                     </td>

//                     <td style={styles.td}>
//                       <strong>{order.customerName}</strong>
//                       <small style={styles.subText}>
//                         {order.customerPhone || "Phone not provided"}
//                       </small>
//                     </td>

//                     <td style={styles.td}>
//                       <strong>{order.items.length} item type(s)</strong>
//                       <small style={styles.subText}>
//                         {order.items
//                           .slice(0, 2)
//                           .map((item) => `${item.name} × ${item.quantity}`)
//                           .join(", ") || "Item details unavailable"}
//                       </small>
//                     </td>

//                     <td style={styles.td}>
//                       {formatAmount(order.totalAmountPaise, order.currency)}
//                     </td>

//                     <td style={styles.td}>
//                       <span
//                         style={{
//                           ...styles.badge,
//                           ...statusStyle(order.paymentStatus),
//                         }}
//                       >
//                         {order.paymentStatus.replaceAll("_", " ")}
//                       </span>
//                     </td>

//                     <td style={styles.td}>
//                       <span
//                         style={{
//                           ...styles.badge,
//                           ...statusStyle(order.orderStatus),
//                         }}
//                       >
//                         {order.orderStatus.replaceAll("_", " ")}
//                       </span>
//                     </td>

//                     <td style={styles.td}>{formatDate(order.createdAt)}</td>

//                     <td style={styles.td}>
//                       <div style={styles.actions}>
//                         <button
//                           type="button"
//                           style={styles.secondaryButton}
//                           onClick={() => setSelectedOrder(order)}
//                         >
//                           Details
//                         </button>

//                         <Link
//                           href={`/orders/${encodeURIComponent(order.id)}`}
//                           style={styles.detailsLink}
//                         >
//                           Open
//                         </Link>

//                         {actions.map((action) => (
//                           <button
//                             key={action.next}
//                             type="button"
//                             style={styles.actionButton}
//                             disabled={updatingOrderId === order.id}
//                             onClick={() =>
//                               void updateOrderStatus(order, action.next)
//                             }
//                           >
//                             {updatingOrderId === order.id
//                               ? "Updating..."
//                               : action.label}
//                           </button>
//                         ))}
//                       </div>
//                     </td>
//                   </tr>
//                 );
//               })}
//             </tbody>
//           </table>
//         </div>
//       )}

//       {selectedOrder && (
//         <div
//           style={styles.modalBackdrop}
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget) setSelectedOrder(null);
//           }}
//         >
//           <section
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="live-order-dialog-title"
//             style={styles.modal}
//           >
//             <div style={styles.modalHeader}>
//               <div>
//                 <div style={styles.eyebrow}>ORDER DETAILS</div>
//                 <h2 id="live-order-dialog-title" style={styles.modalTitle}>
//                   {selectedOrder.orderNumber}
//                 </h2>
//               </div>
//               <button
//                 type="button"
//                 style={styles.closeButton}
//                 onClick={() => setSelectedOrder(null)}
//                 aria-label="Close order details"
//               >
//                 ✕
//               </button>
//             </div>

//             <div style={styles.detailGrid}>
//               <Detail label="Customer" value={selectedOrder.customerName} />
//               <Detail label="Phone" value={selectedOrder.customerPhone || "—"} />
//               <Detail label="Order type" value={selectedOrder.orderType} />
//               <Detail label="Placed" value={formatDate(selectedOrder.createdAt)} />
//               <Detail label="Payment status" value={selectedOrder.paymentStatus} />
//               <Detail label="Order status" value={selectedOrder.orderStatus} />
//               <Detail
//                 label="Delivery address"
//                 value={selectedOrder.deliveryAddress || "—"}
//               />
//               <Detail label="Customer notes" value={selectedOrder.notes || "—"} />
//             </div>

//             <h3 style={styles.itemsTitle}>Order items</h3>

//             {selectedOrder.items.length === 0 ? (
//               <p style={styles.subText}>No item details available.</p>
//             ) : (
//               <div style={styles.itemList}>
//                 {selectedOrder.items.map((item, index) => (
//                   <div key={`${item.id}-${index}`} style={styles.itemRow}>
//                     <div>
//                       <strong>{item.name}</strong>
//                       {item.variant && (
//                         <small style={styles.subText}>{item.variant}</small>
//                       )}
//                       <small style={styles.subText}>
//                         Qty: {item.quantity} ×{" "}
//                         {formatAmount(item.unitPricePaise, selectedOrder.currency)}
//                       </small>
//                     </div>
//                     <strong>
//                       {formatAmount(item.totalPricePaise, selectedOrder.currency)}
//                     </strong>
//                   </div>
//                 ))}
//               </div>
//             )}

//             <div style={styles.totalRow}>
//               <span>Total recorded amount</span>
//               <strong>
//                 {formatAmount(
//                   selectedOrder.totalAmountPaise,
//                   selectedOrder.currency
//                 )}
//               </strong>
//             </div>

//             <div style={styles.modalActions}>
//               <Link
//                 href={`/orders/${encodeURIComponent(selectedOrder.id)}`}
//                 style={styles.primaryLink}
//               >
//                 Open full order
//               </Link>
//               <button
//                 type="button"
//                 style={styles.secondaryButton}
//                 onClick={() => setSelectedOrder(null)}
//               >
//                 Close
//               </button>
//             </div>
//           </section>
//         </div>
//       )}
//     </main>
//   );
// }

// function StatCard({ label, value }: { label: string; value: number | string }) {
//   return (
//     <article style={styles.statCard}>
//       <div style={styles.statLabel}>{label}</div>
//       <div style={styles.statValue}>{value}</div>
//     </article>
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
//   secondaryLink: { textDecoration: "none", border: "1px solid #F0D4BD", color: "#B9580B", borderRadius: 9, padding: "11px 14px", fontWeight: 700, fontSize: 12, background: "#fff" },
//   error: { padding: 12, borderRadius: 9, color: "#B42318", background: "#FFF0F0", marginBottom: 14, fontSize: 13 },
//   success: { padding: 12, borderRadius: 9, color: "#237A43", background: "#EDFFF3", marginBottom: 14, fontSize: 13 },
//   notice: { background: "#FFF4E8", border: "1px solid #F9D8B6", color: "#8D4A0B", padding: 14, borderRadius: 10, marginBottom: 16, fontSize: 13 },
//   statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 14, marginBottom: 22 },
//   statCard: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 13, padding: 17 },
//   statLabel: { color: "#777", fontSize: 12 },
//   statValue: { fontSize: 27, fontWeight: 800, marginTop: 9 },
//   filters: { display: "flex", gap: 11, flexWrap: "wrap", marginBottom: 18, alignItems: "center" },
//   search: { flex: "1 1 260px", minWidth: 0, padding: "11px 13px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 13, background: "#fff" },
//   filter: { padding: "11px 12px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 12, background: "#fff" },
//   secondaryButton: { border: "1px solid #E8DCD0", borderRadius: 8, background: "#fff", color: "#51473F", padding: "8px 10px", fontWeight: 700, fontSize: 11, cursor: "pointer" },
//   actionButton: { border: 0, borderRadius: 8, background: "#F07818", color: "#fff", padding: "8px 10px", fontWeight: 700, fontSize: 11, cursor: "pointer", whiteSpace: "nowrap" },
//   detailsLink: { color: "#B9580B", fontSize: 11, fontWeight: 800, textDecoration: "none", padding: "8px 5px" },
//   empty: { textAlign: "center", padding: 45, border: "1px dashed #E5D7CA", borderRadius: 14, background: "#fff", color: "#777" },
//   emptyIcon: { fontSize: 36, color: "#F07818", marginBottom: 10 },
//   tableWrap: { overflowX: "auto", border: "1px solid #F0E8E0", borderRadius: 13, background: "#fff" },
//   table: { width: "100%", borderCollapse: "collapse", minWidth: 1250 },
//   th: { background: "#FFF7F0", color: "#6F6258", padding: 13, textAlign: "left", fontSize: 11, whiteSpace: "nowrap" },
//   td: { borderTop: "1px solid #F3ECE5", padding: 13, fontSize: 12, verticalAlign: "top" },
//   subText: { display: "block", marginTop: 4, color: "#888", fontSize: 10, lineHeight: 1.5 },
//   badge: { display: "inline-block", padding: "6px 8px", borderRadius: 20, fontSize: 10, fontWeight: 800, whiteSpace: "nowrap" },
//   actions: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, minWidth: 140 },
//   modalBackdrop: { position: "fixed", inset: 0, zIndex: 1000, background: "rgba(28,20,12,.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: 18 },
//   modal: { width: "100%", maxWidth: 760, maxHeight: "90vh", overflowY: "auto", background: "#fff", borderRadius: 16, padding: 23, boxShadow: "0 20px 70px rgba(0,0,0,.2)" },
//   modalHeader: { display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 20 },
//   modalTitle: { margin: "7px 0 0", fontSize: 21, fontWeight: 800 },
//   closeButton: { width: 34, height: 34, border: "1px solid #E8DCD0", borderRadius: 8, background: "#fff", cursor: "pointer" },
//   detailGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 12 },
//   detailItem: { padding: 12, border: "1px solid #F0E8E0", borderRadius: 9, minWidth: 0 },
//   detailLabel: { fontSize: 10, color: "#888", marginBottom: 6 },
//   detailValue: { fontSize: 13, fontWeight: 700, overflowWrap: "anywhere", whiteSpace: "pre-wrap" },
//   itemsTitle: { margin: "22px 0 10px", fontSize: 15 },
//   itemList: { border: "1px solid #F0E8E0", borderRadius: 10, overflow: "hidden" },
//   itemRow: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: 13, borderBottom: "1px solid #F3ECE5", fontSize: 12 },
//   totalRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "17px 0", fontSize: 14, borderBottom: "1px solid #F0E8E0" },
//   modalActions: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 },
//   primaryLink: { textDecoration: "none", borderRadius: 9, background: "#F07818", color: "#fff", padding: "11px 16px", fontWeight: 700, fontSize: 12 },
// };
















"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
import AcceptTimer from "@/components/orders/AcceptTimer";
import { useAudio } from "@/components/providers/AudioProvider";
import OrderDecisionDialog from "@/components/orders/OrderDecisionDialog";
import PackageDetailsDialog from "@/components/orders/PackageDetailsDialog";

type OrderItem = {
  id?: string;
  productId?: string;
  name: string;
  quantity: number;
  unitPricePaise: number;
  totalPricePaise: number;
  variant?: string;
};

type OrderRecord = {
  id: string;
  applicationId: string;
  ownerUid: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  moduleId: string;
  items: OrderItem[];
  orderStatus: string;
  paymentStatus: string;
  totalAmountPaise: number;
  currency: string;
  createdAt: unknown;
  deliveryAddress: string;
  notes: string;
  offerTitle: string;
  offerDiscountPaise: number;
  offerVendorFundedPaise: number;
};

const LIVE_STATUSES = [
  "ALL",
  "PLACED",
  "PAID",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "PACKED",
  "ASSIGNED",
  "PICKED_UP",
] as const;
const TERMINAL_STATUSES = [
  "DELIVERED",
  "RETURNED",
  "AUTO_REJECTED",
  "EXPIRED",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
  "REFUNDED",
  "FAILED",
];

const AWAITING = ["PLACED", "PAID"];

/**
 * Allowed next actions for the vendor.
 * Food / Mart / Pharmacy stop at READY (JuCaptain takes over).
 * Shopping stops at READY (handover to Shadowfax).
 */
function getNextActions(
  currentStatus: string,
  moduleId: string
): { label: string; next: string }[] {
  const status = normaliseStatus(currentStatus);
  const isShopping = moduleId === "SHOPPING";

  switch (status) {
    case "PLACED":
    case "PAID":
      return [
        { label: "Accept order", next: "ACCEPTED" },
        { label: "Reject", next: "REJECTED" },
      ];

    case "ACCEPTED":
      return [
        {
          label: isShopping ? "Start packing" : "Start preparing",
          next: "PREPARING",
        },
      ];

    case "PREPARING":
      return [
        {
          label: isShopping ? "Ready for handover" : "Mark ready",
          next: isShopping ? "PACKED" : "READY",
        },
      ];

    // Vendor stops here. No further buttons.
    default:
      return [];
  }
}

function normaliseStatus(value: unknown): string {
  return String(value ?? "PLACED").trim().toUpperCase();
}

function humanise(value: string) {
  const text = value.replaceAll("_", " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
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

function formatDate(value: unknown) {
  if (!value) return "—";

  let date: Date | null = null;

  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    date = (value as { toDate: () => Date }).toDate();
  } else if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) date = parsed;
  }

  return date
    ? date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
}

/** Order progress badge. New orders waiting on the vendor read as urgent (orange). */
function orderBadgeClass(status: string) {
  const s = normaliseStatus(status);
  if (AWAITING.includes(s)) return "badge badge-orange";
  if (["ACCEPTED", "PREPARING"].includes(s)) return "badge badge-purple";
  if (["READY", "ASSIGNED", "COMPLETED"].includes(s)) return "badge badge-green";
  if (["CANCELLED", "REJECTED", "FAILED"].includes(s)) return "badge badge-red";
  return "badge badge-grey";
}

/** Payment badge. PAID is good news here, so it is green. */
function paymentBadgeClass(status: string) {
  const s = normaliseStatus(status);
  if (["PAID", "COMPLETED", "SUCCESS"].includes(s)) return "badge badge-green";
  if (["FAILED", "REFUNDED", "CANCELLED"].includes(s)) return "badge badge-red";
  if (["PENDING", "PLACED"].includes(s)) return "badge badge-orange";
  return "badge badge-grey";
}

function moduleClass(moduleId: string) {
  switch (moduleId) {
    case "FOOD":
      return "pill pill-orange";
    case "MART":
      return "pill pill-green";
    case "PHARMACY":
      return "pill pill-purple";
    case "SHOPPING":
      return "pill pill-blue";
    default:
      return "pill pill-grey";
  }
}

function itemCountLabel(items: OrderItem[]) {
  const count = items.length;
  return `${count} ${count === 1 ? "item" : "items"}`;
}

function itemSummary(items: OrderItem[]) {
  if (items.length === 0) return "Item details unavailable";
  const shown = items
    .slice(0, 2)
    .map((item) => `${item.name} × ${item.quantity}`)
    .join(", ");
  return items.length > 2 ? `${shown} +${items.length - 2} more` : shown;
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
    };
  });
}

function toMillis(value: unknown): number {
  if (
    value &&
    typeof value === "object" &&
    "toMillis" in value &&
    typeof (value as { toMillis: () => number }).toMillis === "function"
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }
  return 0;
}

export default function LiveOrdersPage() {
  const { user, applicationId } = useVendorDashboard();

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [decision, setDecision] = useState<{
    order: OrderRecord;
    mode: "accept" | "reject";
  } | null>(null);
  const [confirmStep, setConfirmStep] = useState<{
    order: OrderRecord;
    next: string;
    label: string;
  } | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [packaging, setPackaging] = useState<OrderRecord | null>(null);
  const { playNotificationSound } = useAudio();

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const ordersQuery = query(
      collection(db, "vendor_orders"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    return onSnapshot(
      ordersQuery,
      (snapshot) => {
        const parsed: OrderRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();

          return {
            id: docSnap.id,
            applicationId: String(data.applicationId ?? ""),
            ownerUid: String(data.ownerUid ?? ""),
            orderNumber: String(
              data.orderNumber ?? data.orderReference ?? docSnap.id
            ),
            customerName: String(
              data.customerName ?? data.customer?.name ?? "Customer"
            ),
            customerPhone: String(
              data.customerPhone ?? data.customer?.phone ?? ""
            ),
            moduleId: String(data.moduleId ?? "FOOD"),
            items: parseItems(data.items ?? data.orderItems),
            orderStatus: normaliseStatus(data.orderStatus ?? data.status),
            paymentStatus: normaliseStatus(data.paymentStatus),
            totalAmountPaise: Number(
              data.totalAmountPaise ??
                data.totalPaise ??
                data.amountPaise ??
                0
            ),
            currency: String(data.currency ?? "INR"),
            createdAt: data.createdAt ?? data.placedAt ?? null,
            deliveryAddress: String(
              data.deliveryAddress ??
                data.address?.formattedAddress ??
                data.address ??
                ""
            ),
            notes: String(data.notes ?? data.customerNotes ?? ""),
            offerTitle: String(data.offer?.title ?? ""),
            offerDiscountPaise: Number(data.offer?.discountPaise ?? 0),
            offerVendorFundedPaise: Number(data.offer?.vendorFundedPaise ?? 0),
          };
        });

        setOrders(
          parsed
            .filter((order) => !TERMINAL_STATUSES.includes(order.orderStatus))
            .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
        );
        setLoading(false);
      },
      () => {
        setError("We couldn't load your orders. Refresh the page to try again.");
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !term ||
        order.orderNumber.toLowerCase().includes(term) ||
        order.customerName.toLowerCase().includes(term) ||
        order.customerPhone.toLowerCase().includes(term) ||
        order.items.some((item) => item.name.toLowerCase().includes(term));

      const matchesStatus =
        statusFilter === "ALL" || order.orderStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  async function updateOrderStatus(
    order: OrderRecord,
    nextStatus: string,
    extra: {
      prepTimeMinutes?: number;
      reason?: string;
      package?: { weightGrams: number; lengthCm: number; widthCm: number; heightCm: number };
    } = {},
  ) {
    if (!user || !applicationId) {
      setError("Your vendor session could not be identified.");
      return;
    }

    if (
      order.ownerUid !== user.uid ||
      order.applicationId !== applicationId
    ) {
      setError("You do not have permission to update this order.");
      return;
    }

    // Hard stop – vendor must never push past READY
    if (["PICKED_UP", "DELIVERED", "RETURNED", "OUT_FOR_DELIVERY", "COMPLETED"].includes(nextStatus)) {
      setError("This status can only be set by the delivery partner.");
      return;
    }

    setUpdatingOrderId(order.id);
    setError("");
    setSuccess("");

    try {
      const idToken = await user.getIdToken();

      const response = await fetch("/api/vendors/orders/update-status", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          applicationId,
          orderId: order.id,
          nextStatus,
          ...extra,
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
            "The order status could not be updated."
        );
      }

      setSuccess(`Order ${order.orderNumber} is now ${humanise(nextStatus)}.`);
      setDecision(null);
      setPackaging(null);
      setConfirmStep(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update order status."
      );
    } finally {
      setUpdatingOrderId(null);
    }
  }

  function handleAction(order: OrderRecord, next: string, label: string) {
    if (next === "ACCEPTED" || next === "REJECTED") {
      setDecision({ order, mode: next === "ACCEPTED" ? "accept" : "reject" });
      return;
    }
    if (next === "READY" && order.moduleId === "SHOPPING") {
      setPackaging(order);
      return;
    }
    setConfirmStep({ order, next, label });
  }

  const pendingCount = orders.filter((o) =>
    AWAITING.includes(o.orderStatus)
  ).length;
  const preparingCount = orders.filter((o) =>
    ["ACCEPTED", "PREPARING"].includes(o.orderStatus)
  ).length;
  const readyCount = orders.filter((o) =>
    ["READY", "ASSIGNED"].includes(o.orderStatus)
  ).length;

  const knownPendingRef = useRef<Set<string> | null>(null);

  useEffect(() => {
    if (loading) return;

    const pendingIds = new Set(
      orders.filter((o) => AWAITING.includes(o.orderStatus)).map((o) => o.id)
    );
    const known = knownPendingRef.current;

    if (known && [...pendingIds].some((id) => !known.has(id))) {
      void playNotificationSound();
    }

    knownPendingRef.current = pendingIds;
  }, [orders, loading, playNotificationSound]);

  function renderActions(order: OrderRecord) {
    const actions = getNextActions(order.orderStatus, order.moduleId);
    const busy = updatingOrderId === order.id;
    const isHandover = ["READY", "ASSIGNED"].includes(order.orderStatus);

    return (
      <div className="actions">
        <button
          type="button"
          className="btn btn-link"
          onClick={() => setSelectedOrder(order)}
        >
          View details
        </button>

        {isHandover && (
          <Link
            href={`/orders/${encodeURIComponent(order.id)}`}
            className="btn btn-primary"
          >
            Hand over
          </Link>
        )}

        {actions.map((action) => (
          <button
            key={action.next}
            type="button"
            className={
              action.next === "REJECTED" ? "btn btn-danger" : "btn btn-primary"
            }
            disabled={busy}
            onClick={() => handleAction(order, action.next, action.label)}
          >
            {busy ? "Updating..." : action.label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <main className="lo">
      <header className="head">
        <div>
          <Link href="/dashboard" className="back">
            ← Dashboard
          </Link>
          <h1>Live orders</h1>
          <p className="sub">
            Accept, prepare, and mark orders ready. JuCaptain delivers Food,
            Mart, and Pharmacy orders. Shadowfax delivers Shopping orders.
          </p>
        </div>

        <Link href="/orders/history" className="btn btn-outline">
          Order history
        </Link>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      {!user && <div className="alert alert-warn">Sign in to view your orders.</div>}
      {user && !applicationId && (
        <div className="alert alert-warn">
          We couldn&apos;t find your vendor application. Contact support if this
          keeps happening.
        </div>
      )}

      <section className="stats">
        <StatCard
          tone="orange"
          label="Awaiting acceptance"
          value={loading ? "—" : pendingCount}
          hot={!loading && pendingCount > 0}
          icon={<BellIcon />}
        />
        <StatCard
          tone="purple"
          label="In preparation"
          value={loading ? "—" : preparingCount}
          icon={<PanIcon />}
        />
        <StatCard
          tone="green"
          label="Ready for pickup"
          value={loading ? "—" : readyCount}
          icon={<CheckIcon />}
        />
        <StatCard
          tone="yellow"
          label="Total live orders"
          value={loading ? "—" : orders.length}
          icon={<BagIcon />}
        />
      </section>

      <section className="filters">
        <div className="searchWrap">
          <SearchIcon />
          <input
            className="field search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order, customer, phone, or item"
            aria-label="Search live orders"
          />
        </div>

        <select
          className="field select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter live orders by status"
        >
          {LIVE_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status === "ALL" ? "All live statuses" : humanise(status)}
            </option>
          ))}
        </select>

        {(search || statusFilter !== "ALL") && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setSearch("");
              setStatusFilter("ALL");
            }}
          >
            Clear filters
          </button>
        )}
      </section>

      {loading ? (
        <div className="panelBox">
          {[0, 1, 2].map((n) => (
            <div key={n} className="skeleton" />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="empty">
          <div className="emptyIcon">
            <BagIcon />
          </div>
          <h3>{orders.length === 0 ? "No live orders right now" : "No orders match your filters"}</h3>
          <p>
            {orders.length === 0
              ? "New paid orders will appear here as soon as customers place them."
              : "Try a different search or clear the filters."}
          </p>
        </div>
      ) : (
        <>
          {/* ---------- Desktop table ---------- */}
          <div className="tableWrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Placed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className={AWAITING.includes(order.orderStatus) ? "rowNew" : undefined}
                  >
                    <td>
                      <strong>{order.orderNumber}</strong>
                      <span className={moduleClass(order.moduleId)}>
                        {humanise(order.moduleId)}
                      </span>
                    </td>
                    <td>
                      <strong>{order.customerName}</strong>
                      <small>{order.customerPhone || "Phone not provided"}</small>
                    </td>
                    <td>
                      <strong>{itemCountLabel(order.items)}</strong>
                      <small>{itemSummary(order.items)}</small>
                    </td>
                    <td className="amount">
                      {formatAmount(order.totalAmountPaise, order.currency)}
                    </td>
                    <td>
                      <span className={paymentBadgeClass(order.paymentStatus)}>
                        {humanise(order.paymentStatus)}
                      </span>
                    </td>
                    <td>
                      <span className={orderBadgeClass(order.orderStatus)}>
                        {humanise(order.orderStatus)}
                      </span>
                      <AcceptTimer
                        createdAt={order.createdAt}
                        status={order.orderStatus}
                      />
                    </td>
                    <td className="nowrap">{formatDate(order.createdAt)}</td>
                    <td>{renderActions(order)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ---------- Mobile cards ---------- */}
          <div className="cards">
            {filteredOrders.map((order) => (
              <article
                key={order.id}
                className={
                  AWAITING.includes(order.orderStatus) ? "ocard ocardNew" : "ocard"
                }
              >
                <div className="ocardTop">
                  <div>
                    <strong className="onum">{order.orderNumber}</strong>
                    <span className={moduleClass(order.moduleId)}>
                      {humanise(order.moduleId)}
                    </span>
                    <small className="muted">
                      {order.customerName}
                      {order.customerPhone ? ` · ${order.customerPhone}` : ""}
                    </small>
                  </div>
                  <div className="ocardStatus">
                    <span className={orderBadgeClass(order.orderStatus)}>
                      {humanise(order.orderStatus)}
                    </span>
                    <AcceptTimer
                      createdAt={order.createdAt}
                      status={order.orderStatus}
                    />
                  </div>
                </div>

                <div className="ocardItems">
                  <div>
                    <strong>{itemCountLabel(order.items)}</strong>
                    <small className="muted">{itemSummary(order.items)}</small>
                  </div>
                  <div className="ocardAmount">
                    <strong>
                      {formatAmount(order.totalAmountPaise, order.currency)}
                    </strong>
                    <span className={paymentBadgeClass(order.paymentStatus)}>
                      {humanise(order.paymentStatus)}
                    </span>
                  </div>
                </div>

                {renderActions(order)}
              </article>
            ))}
          </div>
        </>
      )}

      {/* ---------- Order details dialog ---------- */}
      {selectedOrder && (
        <div
          className="backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedOrder(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="live-order-dialog-title"
            className="modal"
          >
            <div className="modalHead">
              <div>
                <span className={moduleClass(selectedOrder.moduleId)}>
                  {humanise(selectedOrder.moduleId)}
                </span>
                <h2 id="live-order-dialog-title">{selectedOrder.orderNumber}</h2>
              </div>
              <button
                type="button"
                className="close"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                ✕
              </button>
            </div>

            <div className="detailGrid">
              <Detail label="Customer" value={selectedOrder.customerName} />
              <Detail label="Phone" value={selectedOrder.customerPhone || "—"} />
              <Detail label="Placed" value={formatDate(selectedOrder.createdAt)} />
              <Detail
                label="Payment"
                value={humanise(selectedOrder.paymentStatus)}
              />
              <Detail
                label="Order status"
                value={humanise(selectedOrder.orderStatus)}
              />
              <Detail
                label="Delivery address"
                value={selectedOrder.deliveryAddress || "—"}
              />
              <Detail
                label="Customer notes"
                value={selectedOrder.notes || "—"}
              />
            </div>

            <h3 className="itemsTitle">Order items</h3>

            {selectedOrder.items.length === 0 ? (
              <p className="muted">No item details available.</p>
            ) : (
              <div className="itemList">
                {selectedOrder.items.map((item, index) => (
                  <div key={`${item.id}-${index}`} className="itemRow">
                    <div>
                      <strong>{item.name}</strong>
                      {item.variant && <small className="muted">{item.variant}</small>}
                      <small className="muted">
                        Qty {item.quantity} ×{" "}
                        {formatAmount(item.unitPricePaise, selectedOrder.currency)}
                      </small>
                    </div>
                    <strong>
                      {formatAmount(item.totalPricePaise, selectedOrder.currency)}
                    </strong>
                  </div>
                ))}
              </div>
            )}

            {selectedOrder.offerDiscountPaise > 0 && (
              <div className="totalRow">
                <span>
                  Offer: {selectedOrder.offerTitle || "Discount"} (you fund{" "}
                  {formatAmount(
                    selectedOrder.offerVendorFundedPaise,
                    selectedOrder.currency
                  )}
                  )
                </span>
                <strong>
                  − {formatAmount(selectedOrder.offerDiscountPaise, selectedOrder.currency)}
                </strong>
              </div>
            )}

            <div className="totalRow">
              <span>Total amount</span>
              <strong className="grand">
                {formatAmount(selectedOrder.totalAmountPaise, selectedOrder.currency)}
              </strong>
            </div>

            <div className="modalActions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setSelectedOrder(null)}
              >
                Close
              </button>
              <Link
                href={`/orders/${encodeURIComponent(selectedOrder.id)}`}
                className="btn btn-primary"
              >
                Open full order
              </Link>
            </div>
          </section>
        </div>
      )}

      {/* ---------- Status change confirmation (replaces window.confirm) ---------- */}
      {confirmStep && (
        <div
          className="backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !updatingOrderId) setConfirmStep(null);
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            className="modal confirm"
          >
            <h2 id="confirm-title">{confirmStep.label}?</h2>
            <p className="sub">
              Order {confirmStep.order.orderNumber} will change from{" "}
              <strong>{humanise(confirmStep.order.orderStatus)}</strong> to{" "}
              <strong>{humanise(confirmStep.next)}</strong>. The customer will
              see the update.
            </p>
            <div className="modalActions">
              <button
                type="button"
                className="btn btn-outline"
                disabled={updatingOrderId === confirmStep.order.id}
                onClick={() => setConfirmStep(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={updatingOrderId === confirmStep.order.id}
                onClick={() =>
                  void updateOrderStatus(confirmStep.order, confirmStep.next)
                }
              >
                {updatingOrderId === confirmStep.order.id ? "Updating..." : "Confirm"}
              </button>
            </div>
          </section>
        </div>
      )}

      {packaging && (
        <PackageDetailsDialog
          orderNumber={packaging.orderNumber}
          busy={updatingOrderId === packaging.id}
          onCancel={() => setPackaging(null)}
          onConfirm={(details) =>
            void updateOrderStatus(packaging, "READY", { package: details })
          }
        />
      )}

      {decision && (
        <OrderDecisionDialog
          mode={decision.mode}
          orderNumber={decision.order.orderNumber}
          requirePrepTime={decision.order.moduleId === "FOOD"}
          busy={updatingOrderId === decision.order.id}
          onCancel={() => setDecision(null)}
          onConfirm={(value) =>
            void updateOrderStatus(
              decision.order,
              decision.mode === "accept" ? "ACCEPTED" : "REJECTED",
              value
            )
          }
        />
      )}

      <style jsx global>{`
        .lo {
          min-height: 100%;
          color: #172033;
          font-family: Inter, Poppins, Arial, Helvetica, sans-serif;
        }
        .lo * {
          box-sizing: border-box;
        }
        .lo small {
          display: block;
          margin-top: 3px;
          color: #8491a3;
          font-size: 11px;
          line-height: 1.5;
        }
        .lo .muted {
          color: #8491a3;
        }

        /* ---------- header ---------- */
        .lo .head {
          display: flex;
          flex-wrap: wrap;
          align-items: flex-end;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 22px;
        }
        .lo .back {
          display: inline-block;
          margin-bottom: 12px;
          color: #f47719;
          font-size: 12px;
          font-weight: 700;
          text-decoration: none;
        }
        .lo .back:hover {
          text-decoration: underline;
        }
        .lo h1 {
          margin: 0 0 6px;
          color: #07152d;
          font-size: 28px;
          font-weight: 800;
          letter-spacing: -0.02em;
        }
        .lo .sub {
          max-width: 640px;
          margin: 0;
          color: #64748b;
          font-size: 13px;
          line-height: 1.7;
        }

        /* ---------- alerts ---------- */
        .lo .alert {
          margin-bottom: 14px;
          padding: 12px 14px;
          border: 1px solid;
          border-radius: 12px;
          font-size: 13px;
        }
        .lo .alert-error {
          border-color: #fecaca;
          background: #fef2f2;
          color: #b91c1c;
        }
        .lo .alert-success {
          border-color: #bbf7d0;
          background: #f0fdf4;
          color: #166534;
        }
        .lo .alert-warn {
          border-color: #fcd9b8;
          background: #fff9f3;
          color: #9a3412;
        }

        /* ---------- stat cards ---------- */
        .lo .stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
          gap: 16px;
          margin-bottom: 22px;
        }
        .lo .stat {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 18px;
          border: 1px solid transparent;
          border-radius: 16px;
          box-shadow: 0 4px 14px rgba(7, 21, 45, 0.04);
        }
        .lo .stat-orange {
          background: #fff3e8;
          border-color: #fde3cc;
        }
        .lo .stat-purple {
          background: #f1ecff;
          border-color: #e3d9ff;
        }
        .lo .stat-green {
          background: #e9f8ef;
          border-color: #cdeedb;
        }
        .lo .stat-yellow {
          background: #fff8e6;
          border-color: #fbe9b5;
        }
        .lo .stat.hot {
          border-color: #f47719;
          box-shadow: 0 6px 18px rgba(244, 119, 25, 0.22);
        }
        .lo .statIcon {
          display: grid;
          flex: 0 0 48px;
          width: 48px;
          height: 48px;
          place-items: center;
          border-radius: 14px;
          background: #ffffff;
        }
        .lo .statIcon svg {
          width: 24px;
          height: 24px;
        }
        .lo .stat-orange .statIcon {
          color: #f47719;
        }
        .lo .stat-purple .statIcon {
          color: #6d4ae0;
        }
        .lo .stat-green .statIcon {
          color: #16a34a;
        }
        .lo .stat-yellow .statIcon {
          color: #d99a0b;
        }
        .lo .statValue {
          color: #07152d;
          font-size: 28px;
          font-weight: 800;
          line-height: 1.1;
          letter-spacing: -0.02em;
        }
        .lo .statLabel {
          margin-top: 4px;
          color: #64748b;
          font-size: 12px;
          font-weight: 600;
        }

        /* ---------- filters ---------- */
        .lo .filters {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
          margin-bottom: 18px;
        }
        .lo .searchWrap {
          position: relative;
          flex: 1 1 280px;
          min-width: 0;
        }
        .lo .searchWrap svg {
          position: absolute;
          top: 50%;
          left: 13px;
          width: 16px;
          height: 16px;
          color: #94a3b8;
          transform: translateY(-50%);
          pointer-events: none;
        }
        .lo .field {
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: #ffffff;
          color: #07152d;
          font: inherit;
          font-size: 13px;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .lo .search {
          width: 100%;
          padding: 12px 14px 12px 38px;
        }
        .lo .select {
          padding: 12px 14px;
        }
        .lo .field:focus {
          outline: none;
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.16);
        }

        /* ---------- buttons ---------- */
        .lo .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid transparent;
          border-radius: 10px;
          font: inherit;
          font-size: 12px;
          font-weight: 700;
          line-height: 1;
          text-decoration: none;
          white-space: nowrap;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s, box-shadow 0.15s;
        }
        .lo .btn:focus-visible {
          outline: none;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.3);
        }
        .lo .btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
        .lo .btn-primary {
          padding: 10px 14px;
          background: linear-gradient(135deg, #ff8a00, #f4601a);
          color: #ffffff;
          box-shadow: 0 4px 10px rgba(244, 119, 25, 0.25);
        }
        .lo .btn-primary:hover:not(:disabled) {
          box-shadow: 0 6px 14px rgba(244, 119, 25, 0.35);
        }
        .lo .btn-outline {
          padding: 11px 15px;
          border-color: #e2e8f0;
          background: #ffffff;
          color: #07152d;
        }
        .lo .btn-outline:hover:not(:disabled) {
          border-color: #cbd5e1;
          background: #f8fafc;
        }
        .lo .btn-danger {
          padding: 10px 14px;
          border-color: #fecaca;
          background: #fef2f2;
          color: #b91c1c;
        }
        .lo .btn-danger:hover:not(:disabled) {
          background: #fee2e2;
        }
        .lo .btn-link {
          padding: 10px 4px;
          background: transparent;
          color: #d96510;
        }
        .lo .btn-link:hover {
          text-decoration: underline;
        }

        /* ---------- badges and pills ---------- */
        .lo .badge,
        .lo .pill {
          display: inline-block;
          border-radius: 999px;
          font-weight: 700;
          white-space: nowrap;
        }
        .lo .badge {
          padding: 5px 11px;
          font-size: 11px;
        }
        .lo .pill {
          margin-left: 8px;
          padding: 3px 9px;
          font-size: 10px;
        }
        .lo .badge-orange,
        .lo .pill-orange {
          background: #fff1e4;
          color: #c2570c;
        }
        .lo .badge-purple,
        .lo .pill-purple {
          background: #efe9ff;
          color: #5b3fc4;
        }
        .lo .badge-green,
        .lo .pill-green {
          background: #dcfce7;
          color: #166534;
        }
        .lo .badge-red {
          background: #fee2e2;
          color: #b91c1c;
        }
        .lo .pill-blue {
          background: #e0edff;
          color: #1d4ed8;
        }
        .lo .badge-grey,
        .lo .pill-grey {
          background: #f1f5f9;
          color: #475569;
        }

        /* ---------- table (desktop) ---------- */
        .lo .tableWrap {
          overflow-x: auto;
          border: 1px solid #e8ecf2;
          border-radius: 16px;
          background: #ffffff;
          box-shadow: 0 4px 16px rgba(7, 21, 45, 0.04);
        }
        .lo .table {
          width: 100%;
          min-width: 980px;
          border-collapse: collapse;
        }
        .lo .table th {
          padding: 13px 14px;
          background: #f8fafc;
          color: #64748b;
          font-size: 11px;
          font-weight: 700;
          text-align: left;
          white-space: nowrap;
        }
        .lo .table td {
          padding: 14px;
          border-top: 1px solid #f1f3f6;
          color: #334155;
          font-size: 12px;
          vertical-align: top;
        }
        .lo .table td strong {
          color: #07152d;
          font-weight: 700;
        }
        .lo .table tbody tr:hover {
          background: #fcfcfd;
        }
        .lo .rowNew,
        .lo .table tbody tr.rowNew:hover {
          background: #fffaf6;
        }
        .lo .amount {
          color: #07152d;
          font-weight: 800;
          white-space: nowrap;
        }
        .lo .nowrap {
          white-space: nowrap;
        }
        .lo .actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
        }

        /* ---------- cards (mobile) ---------- */
        .lo .cards {
          display: none;
        }
        .lo .ocard {
          margin-bottom: 12px;
          padding: 16px;
          border: 1px solid #e8ecf2;
          border-radius: 16px;
          background: #ffffff;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.04);
        }
        .lo .ocardNew {
          border-color: #f47719;
          background: #fffaf6;
        }
        .lo .ocardTop {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 10px;
        }
        .lo .onum {
          color: #07152d;
          font-size: 14px;
          font-weight: 800;
        }
        .lo .ocardStatus {
          text-align: right;
        }
        .lo .ocardItems {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 10px;
          margin: 12px 0;
          padding: 12px 0;
          border-top: 1px solid #f1f3f6;
          border-bottom: 1px solid #f1f3f6;
          font-size: 13px;
        }
        .lo .ocardAmount {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 6px;
          color: #07152d;
        }

        /* ---------- empty + loading ---------- */
        .lo .empty {
          padding: 56px 20px;
          border: 1px dashed #d7dfea;
          border-radius: 16px;
          background: #ffffff;
          color: #64748b;
          font-size: 13px;
          text-align: center;
        }
        .lo .empty h3 {
          margin: 0 0 6px;
          color: #07152d;
          font-size: 16px;
        }
        .lo .empty p {
          margin: 0;
        }
        .lo .emptyIcon {
          display: grid;
          width: 56px;
          height: 56px;
          margin: 0 auto 14px;
          place-items: center;
          border-radius: 16px;
          background: #fff3e8;
          color: #f47719;
        }
        .lo .emptyIcon svg {
          width: 28px;
          height: 28px;
        }
        .lo .panelBox {
          padding: 16px;
          border: 1px solid #e8ecf2;
          border-radius: 16px;
          background: #ffffff;
        }
        .lo .skeleton {
          height: 58px;
          margin-bottom: 10px;
          border-radius: 12px;
          background: linear-gradient(90deg, #f1f5f9, #f8fafc, #f1f5f9);
          background-size: 200% 100%;
          animation: lo-shimmer 1.4s ease-in-out infinite;
        }
        .lo .skeleton:last-child {
          margin-bottom: 0;
        }
        @keyframes lo-shimmer {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }

        /* ---------- dialogs ---------- */
        .lo .backdrop {
          position: fixed;
          inset: 0;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
          background: rgba(7, 21, 45, 0.55);
        }
        .lo .modal {
          width: 100%;
          max-width: 720px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 24px;
          border-radius: 20px;
          background: #ffffff;
          box-shadow: 0 20px 70px rgba(7, 21, 45, 0.3);
        }
        .lo .modal.confirm {
          max-width: 440px;
        }
        .lo .modal.confirm h2 {
          margin: 0 0 8px;
        }
        .lo .modalHead {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 18px;
        }
        .lo .modalHead .pill {
          margin-left: 0;
        }
        .lo .modal h2 {
          margin: 8px 0 0;
          color: #07152d;
          font-size: 21px;
          font-weight: 800;
        }
        .lo .close {
          width: 34px;
          height: 34px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          background: #ffffff;
          color: #475569;
          cursor: pointer;
        }
        .lo .close:hover {
          background: #f8fafc;
        }
        .lo .detailGrid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
          gap: 12px;
        }
        .lo .detailItem {
          min-width: 0;
          padding: 12px;
          border: 1px solid #e8ecf2;
          border-radius: 12px;
          background: #f8fafc;
        }
        .lo .detailLabel {
          margin-bottom: 6px;
          color: #8491a3;
          font-size: 11px;
        }
        .lo .detailValue {
          overflow-wrap: anywhere;
          white-space: pre-wrap;
          color: #07152d;
          font-size: 13px;
          font-weight: 700;
        }
        .lo .itemsTitle {
          margin: 22px 0 10px;
          color: #07152d;
          font-size: 15px;
        }
        .lo .itemList {
          overflow: hidden;
          border: 1px solid #e8ecf2;
          border-radius: 12px;
        }
        .lo .itemRow {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 13px;
          border-bottom: 1px solid #f1f3f6;
          font-size: 12px;
        }
        .lo .itemRow:last-child {
          border-bottom: 0;
        }
        .lo .totalRow {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 16px 0;
          border-bottom: 1px solid #e8ecf2;
          color: #334155;
          font-size: 14px;
        }
        .lo .grand {
          color: #d96510;
          font-size: 18px;
          font-weight: 800;
        }
        .lo .modalActions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 20px;
        }

        /* ---------- responsive ---------- */
        @media (max-width: 900px) {
          .lo .tableWrap {
            display: none;
          }
          .lo .cards {
            display: block;
          }
          .lo h1 {
            font-size: 24px;
          }
          .lo .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }
          .lo .stat {
            padding: 14px;
          }
          .lo .statIcon {
            flex-basis: 40px;
            width: 40px;
            height: 40px;
          }
        }
        @media (max-width: 480px) {
          .lo .modalActions {
            flex-direction: column-reverse;
          }
          .lo .modalActions .btn {
            width: 100%;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .lo .skeleton {
            animation: none;
          }
        }
      `}</style>
    </main>
  );
}

function StatCard({
  label,
  value,
  tone,
  icon,
  hot = false,
}: {
  label: string;
  value: number | string;
  tone: "orange" | "purple" | "green" | "yellow";
  icon: React.ReactNode;
  hot?: boolean;
}) {
  return (
    <article className={`stat stat-${tone}${hot ? " hot" : ""}`}>
      <div className="statIcon" aria-hidden="true">
        {icon}
      </div>
      <div>
        <div className="statValue">{value}</div>
        <div className="statLabel">{label}</div>
      </div>
    </article>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="detailItem">
      <div className="detailLabel">{label}</div>
      <div className="detailValue">{value || "—"}</div>
    </div>
  );
}

/* ---------- inline icons (no extra dependency) ---------- */

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function BellIcon() {
  return (
    <svg {...iconProps}>
      <path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </svg>
  );
}

function PanIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 11h13v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-3Z" />
      <path d="M17 12h3" />
      <path d="M8 4c0 1.5 1 1.5 1 3M12 4c0 1.5 1 1.5 1 3" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.5 2.8 2.8L16 10" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg {...iconProps}>
      <path d="M5 8h14l-1 11H6L5 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg {...iconProps} aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  );
}