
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

// type Settlement = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   settlementReference: string;
//   periodStart: unknown;
//   periodEnd: unknown;
//   grossAmountPaise: number;
//   commissionPaise: number;
//   taxPaise: number;
//   adjustmentPaise: number;
//   netAmountPaise: number;
//   currency: string;
//   settlementStatus: string;
//   payoutStatus: string;
//   payoutReference: string;
//   bankLast4: string;
//   createdAt: unknown;
//   processedAt: unknown;
//   expectedPayoutAt: unknown;
// };

// function amount(value: unknown): number {
//   const number = Number(value ?? 0);
//   return Number.isFinite(number) ? number : 0;
// }

// function rupees(paise: number, currency = "INR"): string {
//   return new Intl.NumberFormat("en-IN", {
//     style: "currency",
//     currency: currency || "INR",
//     maximumFractionDigits: 2,
//   }).format(paise / 100);
// }

// function millis(value: unknown): number {
//   if (
//     typeof value === "object" &&
//     value !== null &&
//     "toMillis" in value &&
//     typeof value.toMillis === "function"
//   ) {
//     return value.toMillis();
//   }

//   if (typeof value === "string" || typeof value === "number") {
//     const parsed = new Date(value).getTime();
//     return Number.isFinite(parsed) ? parsed : 0;
//   }

//   return 0;
// }

// function date(value: unknown): string {
//   const time = millis(value);
//   if (!time) return "—";

//   return new Date(time).toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// }

// function normalise(value: unknown): string {
//   return String(value ?? "PENDING").trim().toUpperCase();
// }

// function statusStyle(status: string): React.CSSProperties {
//   if (["PAID", "COMPLETED", "SETTLED", "SUCCESS"].includes(status)) {
//     return { background: "#E8F8ED", color: "#237A43" };
//   }

//   if (["FAILED", "REJECTED", "CANCELLED"].includes(status)) {
//     return { background: "#FFF0F0", color: "#B42318" };
//   }

//   if (["PROCESSING", "INITIATED", "IN_TRANSIT"].includes(status)) {
//     return { background: "#FFF1E4", color: "#A9510C" };
//   }

//   return { background: "#F1F1F1", color: "#5F5F5F" };
// }

// function StatusBadge({ value }: { value: string }) {
//   return (
//     <span style={{ ...styles.badge, ...statusStyle(value) }}>
//       {value.replaceAll("_", " ")}
//     </span>
//   );
// }

// export default function SettlementsPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [settlements, setSettlements] = useState<Settlement[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [statusFilter, setStatusFilter] = useState("ALL");
//   const [search, setSearch] = useState("");

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");

//     const settlementsQuery = query(
//       collection(db, "settlements"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     return onSnapshot(
//       settlementsQuery,
//       (snapshot) => {
//         const records = snapshot.docs.map((document) => {
//           const data = document.data();

//           return {
//             id: document.id,
//             applicationId: String(data.applicationId ?? ""),
//             ownerUid: String(data.ownerUid ?? ""),
//             settlementReference: String(
//               data.settlementReference ??
//                 data.settlementNumber ??
//                 document.id
//             ),
//             periodStart: data.periodStart ?? null,
//             periodEnd: data.periodEnd ?? null,
//             grossAmountPaise: amount(data.grossAmountPaise),
//             commissionPaise: amount(data.commissionPaise),
//             taxPaise: amount(data.taxPaise),
//             adjustmentPaise: amount(data.adjustmentPaise),
//             netAmountPaise: amount(data.netAmountPaise),
//             currency: String(data.currency ?? "INR"),
//             settlementStatus: normalise(
//               data.settlementStatus ?? data.status
//             ),
//             payoutStatus: normalise(
//               data.payoutStatus ?? data.transferStatus
//             ),
//             payoutReference: String(
//               data.payoutReference ?? data.transferReference ?? ""
//             ),
//             bankLast4: String(data.bankLast4 ?? ""),
//             createdAt: data.createdAt ?? null,
//             processedAt: data.processedAt ?? null,
//             expectedPayoutAt: data.expectedPayoutAt ?? null,
//           } satisfies Settlement;
//         });

//         records.sort(
//           (a, b) => millis(b.createdAt) - millis(a.createdAt)
//         );

//         setSettlements(records);
//         setLoading(false);
//       },
//       () => {
//         setError(
//           "Unable to load settlements. Check Firestore permissions and the settlement document schema."
//         );
//         setLoading(false);
//       }
//     );
//   }, [user?.uid, applicationId]);

//   const totals = useMemo(() => {
//     return settlements.reduce(
//       (result, settlement) => {
//         result.gross += settlement.grossAmountPaise;
//         result.commission += settlement.commissionPaise;
//         result.net += settlement.netAmountPaise;

//         if (
//           ["PAID", "COMPLETED", "SETTLED", "SUCCESS"].includes(
//             settlement.payoutStatus
//           )
//         ) {
//           result.paid += settlement.netAmountPaise;
//         } else if (
//           ["FAILED", "REJECTED", "CANCELLED"].includes(
//             settlement.payoutStatus
//           )
//         ) {
//           result.failed += settlement.netAmountPaise;
//         } else {
//           result.pending += settlement.netAmountPaise;
//         }

//         return result;
//       },
//       { gross: 0, commission: 0, net: 0, paid: 0, pending: 0, failed: 0 }
//     );
//   }, [settlements]);

//   const filteredSettlements = useMemo(() => {
//     const term = search.trim().toLowerCase();

//     return settlements.filter((item) => {
//       const matchesStatus =
//         statusFilter === "ALL" ||
//         item.payoutStatus === statusFilter ||
//         item.settlementStatus === statusFilter;

//       const matchesSearch =
//         !term ||
//         item.settlementReference.toLowerCase().includes(term) ||
//         item.payoutReference.toLowerCase().includes(term);

//       return matchesStatus && matchesSearch;
//     });
//   }, [settlements, statusFilter, search]);

//   return (
//     <main style={styles.page}>
//       <header style={styles.header}>
//         <div>
//           <Link href="/dashboard" style={styles.backLink}>
//             ← Dashboard
//           </Link>
//           <div style={styles.eyebrow}>FINANCIALS</div>
//           <h1 style={styles.title}>Settlements</h1>
//           <p style={styles.subtitle}>
//             Track settlement calculations, payout progress, and completed
//             transfers for your vendor application.
//           </p>
//         </div>

//         <Link href="/settlements/ledger" style={styles.secondaryButton}>
//           View transaction ledger →
//         </Link>
//       </header>

//       {error && <div style={styles.error}>{error}</div>}

//       <section style={styles.statsGrid}>
//         <StatCard
//           label="Gross settlement value"
//           value={loading ? "—" : rupees(totals.gross)}
//         />
//         <StatCard
//           label="Commission"
//           value={loading ? "—" : rupees(totals.commission)}
//         />
//         <StatCard
//           label="Paid out"
//           value={loading ? "—" : rupees(totals.paid)}
//           accent
//         />
//         <StatCard
//           label="Pending / processing"
//           value={loading ? "—" : rupees(totals.pending)}
//         />
//       </section>

//       <section style={styles.notice}>
//         <strong>Settlement information</strong>
//         <p style={{ margin: "6px 0 0", lineHeight: 1.7 }}>
//           The amounts shown are based on settlement records generated by the
//           platform. Final payout timing, deductions, and transfer outcomes
//           are controlled by JuERP and the payment provider.
//         </p>
//       </section>

//       <section style={styles.filters}>
//         <input
//           value={search}
//           onChange={(event) => setSearch(event.target.value)}
//           placeholder="Search settlement or payout reference..."
//           style={styles.input}
//         />

//         <select
//           value={statusFilter}
//           onChange={(event) => setStatusFilter(event.target.value)}
//           style={styles.select}
//           aria-label="Filter settlements"
//         >
//           <option value="ALL">All statuses</option>
//           <option value="PENDING">Pending</option>
//           <option value="PROCESSING">Processing</option>
//           <option value="INITIATED">Initiated</option>
//           <option value="IN_TRANSIT">In transit</option>
//           <option value="PAID">Paid</option>
//           <option value="COMPLETED">Completed</option>
//           <option value="FAILED">Failed</option>
//           <option value="REJECTED">Rejected</option>
//           <option value="CANCELLED">Cancelled</option>
//         </select>
//       </section>

//       <section style={styles.tableCard}>
//         <div style={styles.tableHeader}>
//           <h2 style={styles.sectionTitle}>Settlement history</h2>
//           <span style={styles.muted}>
//             {loading ? "Loading..." : `${filteredSettlements.length} record(s)`}
//           </span>
//         </div>

//         {loading ? (
//           <div style={styles.empty}>Loading settlement records...</div>
//         ) : filteredSettlements.length === 0 ? (
//           <div style={styles.empty}>
//             <div style={styles.emptyIcon}>₹</div>
//             <strong>No settlements found</strong>
//             <p>Your settlement records will appear here when available.</p>
//           </div>
//         ) : (
//           <div style={styles.tableWrap}>
//             <table style={styles.table}>
//               <thead>
//                 <tr>
//                   <th style={styles.th}>Settlement</th>
//                   <th style={styles.th}>Period</th>
//                   <th style={styles.th}>Gross</th>
//                   <th style={styles.th}>Commission</th>
//                   <th style={styles.th}>Net amount</th>
//                   <th style={styles.th}>Payout status</th>
//                   <th style={styles.th}>Expected payout</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredSettlements.map((item) => (
//                   <tr key={item.id}>
//                     <td style={styles.td}>
//                       <strong>{item.settlementReference}</strong>
//                       <div style={styles.small}>
//                         Created {date(item.createdAt)}
//                       </div>
//                     </td>
//                     <td style={styles.td}>
//                       {date(item.periodStart)} – {date(item.periodEnd)}
//                     </td>
//                     <td style={styles.td}>
//                       {rupees(item.grossAmountPaise, item.currency)}
//                     </td>
//                     <td style={styles.td}>
//                       {rupees(item.commissionPaise, item.currency)}
//                     </td>
//                     <td style={styles.td}>
//                       <strong>
//                         {rupees(item.netAmountPaise, item.currency)}
//                       </strong>
//                       {item.adjustmentPaise !== 0 && (
//                         <div style={styles.small}>
//                           Adjustment:{" "}
//                           {rupees(item.adjustmentPaise, item.currency)}
//                         </div>
//                       )}
//                     </td>
//                     <td style={styles.td}>
//                       <StatusBadge value={item.payoutStatus} />
//                       <div style={{ marginTop: 5 }}>
//                         <StatusBadge value={item.settlementStatus} />
//                       </div>
//                     </td>
//                     <td style={styles.td}>
//                       {date(item.expectedPayoutAt)}
//                       {item.bankLast4 && (
//                         <div style={styles.small}>
//                           Bank ending {item.bankLast4}
//                         </div>
//                       )}
//                       {item.payoutReference && (
//                         <div style={styles.small}>
//                           Ref: {item.payoutReference}
//                         </div>
//                       )}
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </section>

//       <div style={styles.footerNote}>
//         For a payout discrepancy, contact JuERP support with the settlement
//         reference. This screen does not initiate or retry bank transfers.
//       </div>
//     </main>
//   );
// }

// function StatCard({
//   label,
//   value,
//   accent = false,
// }: {
//   label: string;
//   value: string;
//   accent?: boolean;
// }) {
//   return (
//     <article
//       style={{
//         ...styles.statCard,
//         ...(accent ? styles.accentCard : {}),
//       }}
//     >
//       <div style={styles.statLabel}>{label}</div>
//       <div style={styles.statValue}>{value}</div>
//     </article>
//   );
// }

// const styles: Record<string, React.CSSProperties> = {
//   page: { padding: 28, minHeight: "100%", background: "#FFFDFC", color: "#292929" },
//   header: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 18, marginBottom: 24 },
//   backLink: { display: "inline-block", textDecoration: "none", color: "#E96C12", fontSize: 12, fontWeight: 700, marginBottom: 12 },
//   eyebrow: { color: "#E96C12", fontSize: 11, fontWeight: 800, letterSpacing: 1.3 },
//   title: { fontSize: 28, fontWeight: 800, margin: "7px 0" },
//   subtitle: { color: "#777", fontSize: 13, lineHeight: 1.7, maxWidth: 720, margin: 0 },
//   secondaryButton: { display: "inline-block", textDecoration: "none", padding: "11px 14px", border: "1px solid #E8DCD0", borderRadius: 9, color: "#51473F", background: "#fff", fontWeight: 700, fontSize: 12 },
//   statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 14, marginBottom: 18 },
//   statCard: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 13, padding: 18, minWidth: 0 },
//   accentCard: { borderColor: "#F8C89E", background: "#FFF6ED" },
//   statLabel: { fontSize: 12, color: "#777" },
//   statValue: { fontSize: 23, fontWeight: 800, marginTop: 10, overflowWrap: "anywhere" },
//   notice: { background: "#FFF4E8", border: "1px solid #F9D8B6", borderRadius: 11, padding: 15, color: "#8D4A0B", fontSize: 12, marginBottom: 20 },
//   filters: { display: "flex", flexWrap: "wrap", gap: 11, marginBottom: 18 },
//   input: { flex: "1 1 260px", minWidth: 0, padding: "11px 13px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 12, background: "#fff" },
//   select: { padding: "11px 13px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 12, background: "#fff" },
//   tableCard: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 13, overflow: "hidden" },
//   tableHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "17px 19px", borderBottom: "1px solid #F3ECE5" },
//   sectionTitle: { fontSize: 15, fontWeight: 800, margin: 0 },
//   muted: { color: "#888", fontSize: 11 },
//   tableWrap: { width: "100%", overflowX: "auto" },
//   table: { width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 12, whiteSpace: "nowrap" },
//   th: { background: "#FFFAF5", color: "#776B60", fontWeight: 800, fontSize: 10, padding: "13px 15px", borderBottom: "1px solid #F0E5DA" },
//   td: { padding: "15px", borderBottom: "1px solid #F4EEE8", verticalAlign: "top" },
//   small: { fontSize: 10, color: "#888", marginTop: 5 },
//   badge: { display: "inline-block", padding: "5px 8px", borderRadius: 20, fontSize: 10, fontWeight: 800 },
//   empty: { textAlign: "center", padding: 40, color: "#777", fontSize: 12 },
//   emptyIcon: { fontSize: 32, color: "#F07818", marginBottom: 10 },
//   error: { background: "#FFF0F0", color: "#B42318", borderRadius: 9, padding: 12, marginBottom: 14, fontSize: 12 },
//   footerNote: { color: "#888", fontSize: 11, lineHeight: 1.7, marginTop: 16 },
// };











// "use client";

// import Link from "next/link";
// import { useEffect, useMemo, useState } from "react";
// import PayoutStatusCard from "@/components/finance/PayoutStatusCard";
// import {
//   collection,
//   onSnapshot,
//   query,
//   where,
// } from "firebase/firestore";
// import { db } from "@/lib/firebase/config";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

// type Settlement = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   settlementReference: string;
//   periodStart: unknown;
//   periodEnd: unknown;
//   grossAmountPaise: number;
//   commissionPaise: number;
//   platformFeePaise: number;
//   juoneExtraPaise: number;
//   taxPaise: number;
//   adjustmentPaise: number;
//   netAmountPaise: number;
//   currency: string;
//   settlementStatus: string;
//   payoutStatus: string;
//   payoutReference: string;
//   bankLast4: string;
//   createdAt: unknown;
//   processedAt: unknown;
//   expectedPayoutAt: unknown;
//   notes: string;
// };

// function amount(value: unknown): number {
//   const number = Number(value ?? 0);
//   return Number.isFinite(number) ? number : 0;
// }

// function rupees(paise: number, currency = "INR"): string {
//   try {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: currency || "INR",
//       maximumFractionDigits: 2,
//     }).format(paise / 100);
//   } catch {
//     return `₹${(paise / 100).toLocaleString("en-IN")}`;
//   }
// }

// function millis(value: unknown): number {
//   if (
//     typeof value === "object" &&
//     value !== null &&
//     "toMillis" in value &&
//     typeof (value as { toMillis: () => number }).toMillis === "function"
//   ) {
//     return (value as { toMillis: () => number }).toMillis();
//   }

//   if (typeof value === "string" || typeof value === "number") {
//     const parsed = new Date(value).getTime();
//     return Number.isFinite(parsed) ? parsed : 0;
//   }

//   return 0;
// }

// function date(value: unknown): string {
//   const time = millis(value);
//   if (!time) return "—";

//   return new Date(time).toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// }

// function normalise(value: unknown): string {
//   return String(value ?? "PENDING").trim().toUpperCase();
// }

// function statusStyle(status: string): React.CSSProperties {
//   if (["PAID", "COMPLETED", "SETTLED", "SUCCESS"].includes(status)) {
//     return { background: "#E8F8ED", color: "#237A43" };
//   }

//   if (["FAILED", "REJECTED", "CANCELLED"].includes(status)) {
//     return { background: "#FFF0F0", color: "#B42318" };
//   }

//   if (["PROCESSING", "INITIATED", "IN_TRANSIT"].includes(status)) {
//     return { background: "#FFF1E4", color: "#A9510C" };
//   }

//   return { background: "#F1F1F1", color: "#5F5F5F" };
// }

// function StatusBadge({ value }: { value: string }) {
//   return (
//     <span style={{ ...styles.badge, ...statusStyle(value) }}>
//       {value.replaceAll("_", " ")}
//     </span>
//   );
// }

// export default function SettlementsPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [settlements, setSettlements] = useState<Settlement[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [statusFilter, setStatusFilter] = useState("ALL");
//   const [search, setSearch] = useState("");

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");

//     const settlementsQuery = query(
//       collection(db, "settlements"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     return onSnapshot(
//       settlementsQuery,
//       (snapshot) => {
//         const records = snapshot.docs.map((document) => {
//           const data = document.data();

//           return {
//             id: document.id,
//             applicationId: String(data.applicationId ?? ""),
//             ownerUid: String(data.ownerUid ?? ""),
//             settlementReference: String(
//               data.settlementReference ??
//                 data.settlementNumber ??
//                 document.id
//             ),
//             periodStart: data.periodStart ?? null,
//             periodEnd: data.periodEnd ?? null,
//             grossAmountPaise: amount(data.grossAmountPaise),
//             commissionPaise: amount(
//               data.commissionPaise ?? data.vendorCommissionPaise
//             ),
//             platformFeePaise: amount(data.platformFeePaise),
//             juoneExtraPaise: amount(
//               data.juoneExtraPaise ?? data.juoneExtraAmountPaise
//             ),
//             taxPaise: amount(data.taxPaise),
//             adjustmentPaise: amount(data.adjustmentPaise),
//             netAmountPaise: amount(
//               data.netAmountPaise ?? data.vendorPayoutPaise
//             ),
//             currency: String(data.currency ?? "INR"),
//             settlementStatus: normalise(
//               data.settlementStatus ?? data.status
//             ),
//             payoutStatus: normalise(
//               data.payoutStatus ?? data.transferStatus
//             ),
//             payoutReference: String(
//               data.payoutReference ?? data.transferReference ?? ""
//             ),
//             bankLast4: String(data.bankLast4 ?? ""),
//             createdAt: data.createdAt ?? null,
//             processedAt: data.processedAt ?? null,
//             expectedPayoutAt: data.expectedPayoutAt ?? null,
//             notes: String(data.notes ?? ""),
//           } satisfies Settlement;
//         });

//         records.sort(
//           (a, b) => millis(b.createdAt) - millis(a.createdAt)
//         );

//         setSettlements(records);
//         setLoading(false);
//       },
//       () => {
//         setError(
//           "Unable to load settlements. Check Firestore permissions and the settlement document schema."
//         );
//         setLoading(false);
//       }
//     );
//   }, [user?.uid, applicationId]);

//   const totals = useMemo(() => {
//     return settlements.reduce(
//       (result, settlement) => {
//         result.gross += settlement.grossAmountPaise;
//         result.commission += settlement.commissionPaise;
//         result.platformFee += settlement.platformFeePaise;
//         result.net += settlement.netAmountPaise;

//         if (
//           ["PAID", "COMPLETED", "SETTLED", "SUCCESS"].includes(
//             settlement.payoutStatus
//           )
//         ) {
//           result.paid += settlement.netAmountPaise;
//         } else if (
//           ["FAILED", "REJECTED", "CANCELLED"].includes(
//             settlement.payoutStatus
//           )
//         ) {
//           result.failed += settlement.netAmountPaise;
//         } else {
//           result.pending += settlement.netAmountPaise;
//         }

//         return result;
//       },
//       {
//         gross: 0,
//         commission: 0,
//         platformFee: 0,
//         net: 0,
//         paid: 0,
//         pending: 0,
//         failed: 0,
//       }
//     );
//   }, [settlements]);

//   const filteredSettlements = useMemo(() => {
//     const term = search.trim().toLowerCase();

//     return settlements.filter((item) => {
//       const matchesStatus =
//         statusFilter === "ALL" ||
//         item.payoutStatus === statusFilter ||
//         item.settlementStatus === statusFilter;

//       const matchesSearch =
//         !term ||
//         item.settlementReference.toLowerCase().includes(term) ||
//         item.payoutReference.toLowerCase().includes(term);

//       return matchesStatus && matchesSearch;
//     });
//   }, [settlements, statusFilter, search]);

//   return (
//     <main className="juone-settlements-page" style={styles.page}>
//       <header style={styles.header}>
//         <div>
//           <Link href="/dashboard" style={styles.backLink}>
//             ← Dashboard
//           </Link>
//           <div style={styles.eyebrow}>FINANCIALS</div>
//           <h1 style={styles.title}>Settlements</h1>
//           <p style={styles.subtitle}>
//             Track settlement calculations, payout progress and completed
//             transfers. All numbers are stored snapshots controlled by JuERP —
//             you cannot edit them here.
//           </p>
//         </div>

//         <Link href="/settlements/ledger" style={styles.secondaryButton}>
//           View transaction ledger →
//         </Link>
//       </header>

//       {error && <div style={styles.error}>{error}</div>}

//       <section style={styles.statsGrid}>
//         <StatCard
//           label="Gross settlement value"
//           value={loading ? "—" : rupees(totals.gross)}
//         />
//         <StatCard
//           label="Commission + platform fee"
//           value={
//             loading
//               ? "—"
//               : rupees(totals.commission + totals.platformFee)
//           }
//         />
//         <StatCard
//           label="Paid out"
//           value={loading ? "—" : rupees(totals.paid)}
//           accent
//         />
//         <StatCard
//           label="Pending / processing"
//           value={loading ? "—" : rupees(totals.pending)}
//         />
//       </section>

//       <section style={styles.notice}>
//         <strong>How settlements work</strong>
//         <p style={{ margin: "6px 0 0", lineHeight: 1.7 }}>
//           Weekly settlements are generated by JuERP from completed orders and
//           bookings. Commission, platform fee, JUONE extra and GST are calculated
//           server-side and stored on each settlement record. This screen is
//           display-only — it never initiates or retries bank transfers.
//         </p>
//       </section>

//       <section style={styles.filters}>
//         <input
//           value={search}
//           onChange={(event) => setSearch(event.target.value)}
//           placeholder="Search settlement or payout reference..."
//           style={styles.input}
//         />

//         <select
//           value={statusFilter}
//           onChange={(event) => setStatusFilter(event.target.value)}
//           style={styles.select}
//           aria-label="Filter settlements"
//         >
//           <option value="ALL">All statuses</option>
//           <option value="PENDING">Pending</option>
//           <option value="PROCESSING">Processing</option>
//           <option value="INITIATED">Initiated</option>
//           <option value="IN_TRANSIT">In transit</option>
//           <option value="PAID">Paid</option>
//           <option value="COMPLETED">Completed</option>
//           <option value="FAILED">Failed</option>
//           <option value="REJECTED">Rejected</option>
//           <option value="CANCELLED">Cancelled</option>
//         </select>
//       </section>

//       <section style={styles.tableCard}>
//         <div style={styles.tableHeader}>
//           <h2 style={styles.sectionTitle}>Settlement history</h2>
//           <span style={styles.muted}>
//             {loading
//               ? "Loading..."
//               : `${filteredSettlements.length} record(s)`}
//           </span>
//         </div>

//         {loading ? (
//           <div style={styles.empty}>Loading settlement records...</div>
//         ) : filteredSettlements.length === 0 ? (
//           <div style={styles.empty}>
//             <div style={styles.emptyIcon}>₹</div>
//             <strong>No settlements found</strong>
//             <p>Your settlement records will appear here when available.</p>
//           </div>
//         ) : (
//           <div style={styles.tableWrap}>
//             <table style={styles.table}>
//               <thead>
//                 <tr>
//                   <th style={styles.th}>Settlement</th>
//                   <th style={styles.th}>Period</th>
//                   <th style={styles.th}>Gross</th>
//                   <th style={styles.th}>Deductions</th>
//                   <th style={styles.th}>Net payout</th>
//                   <th style={styles.th}>Payout status</th>
//                   <th style={styles.th}>Expected / bank</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredSettlements.map((item) => (
//                   <tr key={item.id}>
//                     <td style={styles.td}>
//                       <strong>{item.settlementReference}</strong>
//                       <div style={styles.small}>
//                         Created {date(item.createdAt)}
//                       </div>
//                     </td>
//                     <td style={styles.td}>
//                       {date(item.periodStart)} – {date(item.periodEnd)}
//                     </td>
//                     <td style={styles.td}>
//                       {rupees(item.grossAmountPaise, item.currency)}
//                     </td>
//                     <td style={styles.td}>
//                       <div>
//                         Commission:{" "}
//                         {rupees(item.commissionPaise, item.currency)}
//                       </div>
//                       {item.platformFeePaise > 0 && (
//                         <div style={styles.small}>
//                           Platform fee:{" "}
//                           {rupees(item.platformFeePaise, item.currency)}
//                         </div>
//                       )}
//                       {item.juoneExtraPaise > 0 && (
//                         <div style={styles.small}>
//                           JUONE extra:{" "}
//                           {rupees(item.juoneExtraPaise, item.currency)}
//                         </div>
//                       )}
//                       {item.taxPaise > 0 && (
//                         <div style={styles.small}>
//                           Tax: {rupees(item.taxPaise, item.currency)}
//                         </div>
//                       )}
//                       {item.adjustmentPaise !== 0 && (
//                         <div style={styles.small}>
//                           Adjustment:{" "}
//                           {rupees(item.adjustmentPaise, item.currency)}
//                         </div>
//                       )}
//                     </td>
//                     <td style={styles.td}>
//                       <strong>
//                         {rupees(item.netAmountPaise, item.currency)}
//                       </strong>
//                     </td>
//                     <td style={styles.td}>
//                       <StatusBadge value={item.payoutStatus} />
//                       <div style={{ marginTop: 5 }}>
//                         <StatusBadge value={item.settlementStatus} />
//                       </div>
//                     </td>
//                     <td style={styles.td}>
//                       {date(item.expectedPayoutAt)}
//                       {item.bankLast4 && (
//                         <div style={styles.small}>
//                           Bank ending {item.bankLast4}
//                         </div>
//                       )}
//                       {item.payoutReference && (
//                         <div style={styles.small}>
//                           Ref: {item.payoutReference}
//                         </div>
//                       )}
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </section>

//       <div style={styles.footerNote}>
//         For a payout discrepancy, contact JuERP support with the settlement
//         reference. This screen does not initiate or retry bank transfers.
//       </div>
//       <style jsx global>{`
//         .juone-settlements-page {
//           min-height: 100%;
//           padding: 28px !important;
//           color: #10213d !important;
//           background: #f5f7fb !important;
//         }
//         .juone-settlements-page * { box-sizing: border-box; }
//         .juone-settlements-page h1,
//         .juone-settlements-page h2,
//         .juone-settlements-page h3 { color: #07152d; }
//         .juone-settlements-page > header {
//           align-items: flex-end !important;
//           padding: 21px 23px;
//           border: 1px solid #e5eaf2;
//           border-left: 4px solid #f47719;
//           border-radius: 15px;
//           background: #fff;
//           box-shadow: 0 5px 18px rgba(7, 21, 45, .04);
//         }
//         .juone-settlements-page > header h1 {
//           margin-top: 7px;
//           font-size: clamp(25px, 3vw, 32px);
//           letter-spacing: -.7px;
//         }
//         .juone-settlements-page > header a:last-child {
//           border-color: #f2c9ad !important;
//           color: #bd5b13 !important;
//           background: #fff !important;
//           transition: all .16s ease;
//         }
//         .juone-settlements-page > header a:last-child:hover {
//           color: #fff !important;
//           border-color: #f47719 !important;
//           background: #f47719 !important;
//         }
//         .juone-settlements-page section[style*="grid-template-columns"] {
//           gap: 14px !important;
//         }
//         .juone-settlements-page section[style*="grid-template-columns"] > article {
//           position: relative;
//           overflow: hidden;
//           border-color: #e5eaf2 !important;
//           border-radius: 15px !important;
//           box-shadow: 0 4px 14px rgba(7, 21, 45, .035);
//         }
//         .juone-settlements-page section[style*="grid-template-columns"] > article::before {
//           position: absolute;
//           inset: 0 auto 0 0;
//           width: 3px;
//           background: #f47719;
//           content: "";
//         }
//         .juone-settlements-page section[style*="grid-template-columns"] > article:nth-child(3)::before {
//           background: #21834b;
//         }
//         .juone-settlements-page section[style*="grid-template-columns"] > article:nth-child(4)::before {
//           background: #d99a27;
//         }
//         .juone-settlements-page section[style*="border-radius: 11px"] {
//           border-color: #f4d8bc !important;
//           border-radius: 12px !important;
//           background: #fff7ef !important;
//         }
//         .juone-settlements-page input,
//         .juone-settlements-page select {
//           min-height: 43px;
//           color: #24334b !important;
//           border-color: #dce3ed !important;
//           border-radius: 9px !important;
//           background: #fff !important;
//         }
//         .juone-settlements-page input:focus,
//         .juone-settlements-page select:focus {
//           outline: none;
//           border-color: #f47719 !important;
//           box-shadow: 0 0 0 3px rgba(244, 119, 25, .12);
//         }
//         .juone-settlements-page section[style*="overflow: hidden"] {
//           border-color: #e5eaf2 !important;
//           border-radius: 15px !important;
//           box-shadow: 0 4px 16px rgba(7, 21, 45, .035);
//         }
//         .juone-settlements-page table th {
//           color: #66748a !important;
//           background: #f7f9fc !important;
//           border-color: #e8edf3 !important;
//           font-size: 10px !important;
//           letter-spacing: .35px;
//         }
//         .juone-settlements-page table td {
//           color: #26354c;
//           border-color: #edf0f5 !important;
//           line-height: 1.55;
//         }
//         .juone-settlements-page tbody tr:hover { background: #fffaf6; }
//         .juone-settlements-page a:focus-visible,
//         .juone-settlements-page button:focus-visible,
//         .juone-settlements-page input:focus-visible,
//         .juone-settlements-page select:focus-visible {
//           outline: 3px solid rgba(244, 119, 25, .24);
//           outline-offset: 2px;
//         }
//         @media (max-width: 760px) {
//           .juone-settlements-page { padding: 17px !important; }
//           .juone-settlements-page > header {
//             align-items: flex-start !important;
//             flex-direction: column;
//             padding: 17px !important;
//           }
//           .juone-settlements-page > header h1 { font-size: 25px; }
//           .juone-settlements-page section[style*="grid-template-columns"] {
//             grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
//           }
//           .juone-settlements-page section[style*="grid-template-columns"] > article {
//             min-width: 0;
//             padding: 14px !important;
//           }
//           .juone-settlements-page section[style*="display: flex"][style*="flex-wrap"] {
//             display: grid !important;
//             grid-template-columns: minmax(0, 1fr) minmax(130px, .7fr);
//           }
//           .juone-settlements-page section[style*="display: flex"][style*="flex-wrap"] input {
//             grid-column: 1 / -1;
//             width: 100%;
//           }
//           .juone-settlements-page section[style*="overflow: hidden"] {
//             min-width: 0;
//           }
//           .juone-settlements-page table { min-width: 850px; }
//         }
//         @media (max-width: 420px) {
//           .juone-settlements-page { padding: 12px !important; }
//           .juone-settlements-page section[style*="grid-template-columns"] {
//             grid-template-columns: minmax(0, 1fr) !important;
//           }
//           .juone-settlements-page section[style*="display: flex"][style*="flex-wrap"] {
//             grid-template-columns: minmax(0, 1fr);
//           }
//           .juone-settlements-page section[style*="display: flex"][style*="flex-wrap"] input {
//             grid-column: auto;
//           }
//         }
//       `}</style>
//     </main>
//   );
// }

// function StatCard({
//   label,
//   value,
//   accent = false,
// }: {
//   label: string;
//   value: string;
//   accent?: boolean;
// }) {
//   return (
//     <article
//       style={{
//         ...styles.statCard,
//         ...(accent ? styles.accentCard : {}),
//       }}
//     >
//       <div style={styles.statLabel}>{label}</div>
//       <div style={styles.statValue}>{value}</div>
//     </article>
//   );
// }

// const styles: Record<string, React.CSSProperties> = {
//   page: {
//     padding: 28,
//     minHeight: "100%",
//     background: "#F5F7FB",
//     color: "#10213D",
//   },
//   header: {
//     display: "flex",
//     justifyContent: "space-between",
//     alignItems: "center",
//     flexWrap: "wrap",
//     gap: 18,
//     marginBottom: 24,
//   },
//   backLink: {
//     display: "inline-block",
//     textDecoration: "none",
//     color: "#F47719",
//     fontSize: 12,
//     fontWeight: 700,
//     marginBottom: 12,
//   },
//   eyebrow: {
//     color: "#F47719",
//     fontSize: 11,
//     fontWeight: 800,
//     letterSpacing: 1.3,
//   },
//   title: { fontSize: 28, fontWeight: 800, margin: "7px 0" },
//   subtitle: {
//     color: "#68768C",
//     fontSize: 13,
//     lineHeight: 1.7,
//     maxWidth: 720,
//     margin: 0,
//   },
//   secondaryButton: {
//     display: "inline-block",
//     textDecoration: "none",
//     padding: "11px 14px",
//     border: "1px solid #E8DCD0",
//     borderRadius: 9,
//     color: "#35445D",
//     background: "#fff",
//     fontWeight: 700,
//     fontSize: 12,
//   },
//   statsGrid: {
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
//     gap: 14,
//     marginBottom: 18,
//   },
//   statCard: {
//     background: "#fff",
//     border: "1px solid #E5EAF2",
//     borderRadius: 13,
//     padding: 18,
//     minWidth: 0,
//   },
//   accentCard: { borderColor: "#F7C59F", background: "#FFF6ED" },
//   statLabel: { fontSize: 12, color: "#68768C" },
//   statValue: {
//     fontSize: 23,
//     fontWeight: 800,
//     marginTop: 10,
//     overflowWrap: "anywhere",
//   },
//   notice: {
//     background: "#FFF4E9",
//     border: "1px solid #F4D8BC",
//     borderRadius: 11,
//     padding: 15,
//     color: "#9A520F",
//     fontSize: 12,
//     marginBottom: 20,
//   },
//   filters: {
//     display: "flex",
//     flexWrap: "wrap",
//     gap: 11,
//     marginBottom: 18,
//   },
//   input: {
//     flex: "1 1 260px",
//     minWidth: 0,
//     padding: "11px 13px",
//     border: "1px solid #DCE3ED",
//     borderRadius: 9,
//     fontSize: 12,
//     background: "#fff",
//   },
//   select: {
//     padding: "11px 13px",
//     border: "1px solid #DCE3ED",
//     borderRadius: 9,
//     fontSize: 12,
//     background: "#fff",
//   },
//   tableCard: {
//     background: "#fff",
//     border: "1px solid #E5EAF2",
//     borderRadius: 13,
//     overflow: "hidden",
//   },
//   tableHeader: {
//     display: "flex",
//     justifyContent: "space-between",
//     alignItems: "center",
//     gap: 12,
//     padding: "17px 19px",
//     borderBottom: "1px solid #E9EDF4",
//   },
//   sectionTitle: { fontSize: 15, fontWeight: 800, margin: 0 },
//   muted: { color: "#8290A4", fontSize: 11 },
//   tableWrap: { width: "100%", overflowX: "auto" },
//   table: {
//     width: "100%",
//     borderCollapse: "collapse",
//     textAlign: "left",
//     fontSize: 12,
//     whiteSpace: "nowrap",
//   },
//   th: {
//     background: "#F7F9FC",
//     color: "#66748A",
//     fontWeight: 800,
//     fontSize: 10,
//     padding: "13px 15px",
//     borderBottom: "1px solid #E5EAF2",
//   },
//   td: {
//     padding: "15px",
//     borderBottom: "1px solid #EDF1F6",
//     verticalAlign: "top",
//   },
//   small: { fontSize: 10, color: "#8290A4", marginTop: 5 },
//   badge: {
//     display: "inline-block",
//     padding: "5px 8px",
//     borderRadius: 20,
//     fontSize: 10,
//     fontWeight: 800,
//   },
//   empty: {
//     textAlign: "center",
//     padding: 40,
//     color: "#68768C",
//     fontSize: 12,
//   },
//   emptyIcon: { fontSize: 32, color: "#F47719", marginBottom: 10 },
//   error: {
//     background: "#FFF0F0",
//     color: "#B42318",
//     borderRadius: 9,
//     padding: 12,
//     marginBottom: 14,
//     fontSize: 12,
//   },
//   footerNote: {
//     color: "#8290A4",
//     fontSize: 11,
//     lineHeight: 1.7,
//     marginTop: 16,
//   },
// };











"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import PayoutStatusCard from "@/components/finance/PayoutStatusCard";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type Settlement = {
  id: string;
  applicationId: string;
  ownerUid: string;
  settlementReference: string;
  periodStart: unknown;
  periodEnd: unknown;
  grossAmountPaise: number;
  commissionPaise: number;
  platformFeePaise: number;
  juoneExtraPaise: number;
  taxPaise: number;
  adjustmentPaise: number;
  netAmountPaise: number;
  currency: string;
  settlementStatus: string;
  payoutStatus: string;
  payoutReference: string;
  bankLast4: string;
  createdAt: unknown;
  processedAt: unknown;
  expectedPayoutAt: unknown;
  notes: string;
};

function amount(value: unknown): number {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? number : 0;
}

function rupees(paise: number, currency = "INR"): string {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2,
    }).format(paise / 100);
  } catch {
    return `₹${(paise / 100).toLocaleString("en-IN")}`;
  }
}

function millis(value: unknown): number {
  if (
    typeof value === "object" &&
    value !== null &&
    "toMillis" in value &&
    typeof (value as { toMillis: () => number }).toMillis === "function"
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }

  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value).getTime();
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

function date(value: unknown): string {
  const time = millis(value);
  if (!time) return "—";

  return new Date(time).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function normalise(value: unknown): string {
  return String(value ?? "PENDING").trim().toUpperCase();
}

function statusStyle(status: string): React.CSSProperties {
  if (["PAID", "COMPLETED", "SETTLED", "SUCCESS"].includes(status)) {
    return { background: "#E8F8ED", color: "#237A43" };
  }

  if (["FAILED", "REJECTED", "CANCELLED"].includes(status)) {
    return { background: "#FFF0F0", color: "#B42318" };
  }

  if (["PROCESSING", "INITIATED", "IN_TRANSIT"].includes(status)) {
    return { background: "#FFF1E4", color: "#A9510C" };
  }

  return { background: "#F1F1F1", color: "#5F5F5F" };
}

function StatusBadge({ value }: { value: string }) {
  return (
    <span style={{ ...styles.badge, ...statusStyle(value) }}>
      {value.replaceAll("_", " ")}
    </span>
  );
}

export default function SettlementsPage() {
  const { user, applicationId } = useVendorDashboard();

  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const settlementsQuery = query(
      collection(db, "settlements"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    return onSnapshot(
      settlementsQuery,
      (snapshot) => {
        const records = snapshot.docs.map((document) => {
          const data = document.data();

          return {
            id: document.id,
            applicationId: String(data.applicationId ?? ""),
            ownerUid: String(data.ownerUid ?? ""),
            settlementReference: String(
              data.settlementReference ??
                data.settlementNumber ??
                document.id
            ),
            periodStart: data.periodStart ?? null,
            periodEnd: data.periodEnd ?? null,
            grossAmountPaise: amount(data.grossAmountPaise),
            commissionPaise: amount(
              data.commissionPaise ?? data.vendorCommissionPaise
            ),
            platformFeePaise: amount(data.platformFeePaise),
            juoneExtraPaise: amount(
              data.juoneExtraPaise ?? data.juoneExtraAmountPaise
            ),
            taxPaise: amount(data.taxPaise),
            adjustmentPaise: amount(data.adjustmentPaise),
            netAmountPaise: amount(
              data.netAmountPaise ?? data.vendorPayoutPaise
            ),
            currency: String(data.currency ?? "INR"),
            settlementStatus: normalise(
              data.settlementStatus ?? data.status
            ),
            payoutStatus: normalise(
              data.payoutStatus ?? data.transferStatus
            ),
            payoutReference: String(
              data.payoutReference ?? data.transferReference ?? ""
            ),
            bankLast4: String(data.bankLast4 ?? ""),
            createdAt: data.createdAt ?? null,
            processedAt: data.processedAt ?? null,
            expectedPayoutAt: data.expectedPayoutAt ?? null,
            notes: String(data.notes ?? ""),
          } satisfies Settlement;
        });

        records.sort(
          (a, b) => millis(b.createdAt) - millis(a.createdAt)
        );

        setSettlements(records);
        setLoading(false);
      },
      () => {
        setError(
          "Unable to load settlements. Check Firestore permissions and the settlement document schema."
        );
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  const totals = useMemo(() => {
    return settlements.reduce(
      (result, settlement) => {
        result.gross += settlement.grossAmountPaise;
        result.commission += settlement.commissionPaise;
        result.platformFee += settlement.platformFeePaise;
        result.net += settlement.netAmountPaise;

        if (
          ["PAID", "COMPLETED", "SETTLED", "SUCCESS"].includes(
            settlement.payoutStatus
          )
        ) {
          result.paid += settlement.netAmountPaise;
        } else if (
          ["FAILED", "REJECTED", "CANCELLED"].includes(
            settlement.payoutStatus
          )
        ) {
          result.failed += settlement.netAmountPaise;
        } else {
          result.pending += settlement.netAmountPaise;
        }

        return result;
      },
      {
        gross: 0,
        commission: 0,
        platformFee: 0,
        net: 0,
        paid: 0,
        pending: 0,
        failed: 0,
      }
    );
  }, [settlements]);

  const filteredSettlements = useMemo(() => {
    const term = search.trim().toLowerCase();

    return settlements.filter((item) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        item.payoutStatus === statusFilter ||
        item.settlementStatus === statusFilter;

      const matchesSearch =
        !term ||
        item.settlementReference.toLowerCase().includes(term) ||
        item.payoutReference.toLowerCase().includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [settlements, statusFilter, search]);

  return (
    <main className="juone-settlements-page" style={styles.page}>
      <PayoutStatusCard applicationId={applicationId} />

      <header style={styles.header}>
        <div>
          <Link href="/dashboard" style={styles.backLink}>
            ← Dashboard
          </Link>
          <div style={styles.eyebrow}>FINANCIALS</div>
          <h1 style={styles.title}>Settlements</h1>
          <p style={styles.subtitle}>
            Track settlement calculations, payout progress and completed
            transfers. All numbers are stored snapshots controlled by JuERP —
            you cannot edit them here.
          </p>
        </div>

        <Link href="/settlements/ledger" style={styles.secondaryButton}>
          View transaction ledger →
        </Link>
      </header>

      {error && <div style={styles.error}>{error}</div>}

      <section style={styles.statsGrid}>
        <StatCard
          label="Gross settlement value"
          value={loading ? "—" : rupees(totals.gross)}
        />
        <StatCard
          label="Commission + platform fee"
          value={
            loading
              ? "—"
              : rupees(totals.commission + totals.platformFee)
          }
        />
        <StatCard
          label="Paid out"
          value={loading ? "—" : rupees(totals.paid)}
          accent
        />
        <StatCard
          label="Pending / processing"
          value={loading ? "—" : rupees(totals.pending)}
        />
      </section>

      <section style={styles.notice}>
        <strong>How settlements work</strong>
        <p style={{ margin: "6px 0 0", lineHeight: 1.7 }}>
          Weekly settlements are generated by JuERP from completed orders and
          bookings. Commission, platform fee, JUONE extra and GST are calculated
          server-side and stored on each settlement record. This screen is
          display-only — it never initiates or retries bank transfers.
        </p>
      </section>

      <section style={styles.filters}>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search settlement or payout reference..."
          style={styles.input}
        />

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          style={styles.select}
          aria-label="Filter settlements"
        >
          <option value="ALL">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="PROCESSING">Processing</option>
          <option value="INITIATED">Initiated</option>
          <option value="IN_TRANSIT">In transit</option>
          <option value="PAID">Paid</option>
          <option value="COMPLETED">Completed</option>
          <option value="FAILED">Failed</option>
          <option value="REJECTED">Rejected</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </section>

      <section style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <h2 style={styles.sectionTitle}>Settlement history</h2>
          <span style={styles.muted}>
            {loading
              ? "Loading..."
              : `${filteredSettlements.length} record(s)`}
          </span>
        </div>

        {loading ? (
          <div style={styles.empty}>Loading settlement records...</div>
        ) : filteredSettlements.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>₹</div>
            <strong>No settlements found</strong>
            <p>Your settlement records will appear here when available.</p>
          </div>
        ) : (
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Settlement</th>
                  <th style={styles.th}>Period</th>
                  <th style={styles.th}>Gross</th>
                  <th style={styles.th}>Deductions</th>
                  <th style={styles.th}>Net payout</th>
                  <th style={styles.th}>Payout status</th>
                  <th style={styles.th}>Expected / bank</th>
                </tr>
              </thead>
              <tbody>
                {filteredSettlements.map((item) => (
                  <tr key={item.id}>
                    <td style={styles.td}>
                      <strong>{item.settlementReference}</strong>
                      <div style={styles.small}>
                        Created {date(item.createdAt)}
                      </div>
                    </td>
                    <td style={styles.td}>
                      {date(item.periodStart)} – {date(item.periodEnd)}
                    </td>
                    <td style={styles.td}>
                      {rupees(item.grossAmountPaise, item.currency)}
                    </td>
                    <td style={styles.td}>
                      <div>
                        Commission:{" "}
                        {rupees(item.commissionPaise, item.currency)}
                      </div>
                      {item.platformFeePaise > 0 && (
                        <div style={styles.small}>
                          Platform fee:{" "}
                          {rupees(item.platformFeePaise, item.currency)}
                        </div>
                      )}
                      {item.juoneExtraPaise > 0 && (
                        <div style={styles.small}>
                          JUONE extra:{" "}
                          {rupees(item.juoneExtraPaise, item.currency)}
                        </div>
                      )}
                      {item.taxPaise > 0 && (
                        <div style={styles.small}>
                          Tax: {rupees(item.taxPaise, item.currency)}
                        </div>
                      )}
                      {item.adjustmentPaise !== 0 && (
                        <div style={styles.small}>
                          Adjustment:{" "}
                          {rupees(item.adjustmentPaise, item.currency)}
                        </div>
                      )}
                    </td>
                    <td style={styles.td}>
                      <strong>
                        {rupees(item.netAmountPaise, item.currency)}
                      </strong>
                    </td>
                    <td style={styles.td}>
                      <StatusBadge value={item.payoutStatus} />
                      <div style={{ marginTop: 5 }}>
                        <StatusBadge value={item.settlementStatus} />
                      </div>
                    </td>
                    <td style={styles.td}>
                      {date(item.expectedPayoutAt)}
                      {item.bankLast4 && (
                        <div style={styles.small}>
                          Bank ending {item.bankLast4}
                        </div>
                      )}
                      {item.payoutReference && (
                        <div style={styles.small}>
                          Ref: {item.payoutReference}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div style={styles.footerNote}>
        For a payout discrepancy, contact JuERP support with the settlement
        reference. This screen does not initiate or retry bank transfers.
      </div>
      <style jsx global>{`
        .juone-settlements-page {
          min-height: 100%;
          padding: 28px !important;
          color: #10213d !important;
          background: #f5f7fb !important;
        }
        .juone-settlements-page * { box-sizing: border-box; }
        .juone-settlements-page h1,
        .juone-settlements-page h2,
        .juone-settlements-page h3 { color: #07152d; }
        .juone-settlements-page > header {
          align-items: flex-end !important;
          padding: 21px 23px;
          border: 1px solid #e5eaf2;
          border-left: 4px solid #f47719;
          border-radius: 15px;
          background: #fff;
          box-shadow: 0 5px 18px rgba(7, 21, 45, .04);
        }
        .juone-settlements-page > header h1 {
          margin-top: 7px;
          font-size: clamp(25px, 3vw, 32px);
          letter-spacing: -.7px;
        }
        .juone-settlements-page > header a:last-child {
          border-color: #f2c9ad !important;
          color: #bd5b13 !important;
          background: #fff !important;
          transition: all .16s ease;
        }
        .juone-settlements-page > header a:last-child:hover {
          color: #fff !important;
          border-color: #f47719 !important;
          background: #f47719 !important;
        }
        .juone-settlements-page section[style*="grid-template-columns"] {
          gap: 14px !important;
        }
        .juone-settlements-page section[style*="grid-template-columns"] > article {
          position: relative;
          overflow: hidden;
          border-color: #e5eaf2 !important;
          border-radius: 15px !important;
          box-shadow: 0 4px 14px rgba(7, 21, 45, .035);
        }
        .juone-settlements-page section[style*="grid-template-columns"] > article::before {
          position: absolute;
          inset: 0 auto 0 0;
          width: 3px;
          background: #f47719;
          content: "";
        }
        .juone-settlements-page section[style*="grid-template-columns"] > article:nth-child(3)::before {
          background: #21834b;
        }
        .juone-settlements-page section[style*="grid-template-columns"] > article:nth-child(4)::before {
          background: #d99a27;
        }
        .juone-settlements-page section[style*="border-radius: 11px"] {
          border-color: #f4d8bc !important;
          border-radius: 12px !important;
          background: #fff7ef !important;
        }
        .juone-settlements-page input,
        .juone-settlements-page select {
          min-height: 43px;
          color: #24334b !important;
          border-color: #dce3ed !important;
          border-radius: 9px !important;
          background: #fff !important;
        }
        .juone-settlements-page input:focus,
        .juone-settlements-page select:focus {
          outline: none;
          border-color: #f47719 !important;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, .12);
        }
        .juone-settlements-page section[style*="overflow: hidden"] {
          border-color: #e5eaf2 !important;
          border-radius: 15px !important;
          box-shadow: 0 4px 16px rgba(7, 21, 45, .035);
        }
        .juone-settlements-page table th {
          color: #66748a !important;
          background: #f7f9fc !important;
          border-color: #e8edf3 !important;
          font-size: 10px !important;
          letter-spacing: .35px;
        }
        .juone-settlements-page table td {
          color: #26354c;
          border-color: #edf0f5 !important;
          line-height: 1.55;
        }
        .juone-settlements-page tbody tr:hover { background: #fffaf6; }
        .juone-settlements-page a:focus-visible,
        .juone-settlements-page button:focus-visible,
        .juone-settlements-page input:focus-visible,
        .juone-settlements-page select:focus-visible {
          outline: 3px solid rgba(244, 119, 25, .24);
          outline-offset: 2px;
        }
        @media (max-width: 760px) {
          .juone-settlements-page { padding: 17px !important; }
          .juone-settlements-page > header {
            align-items: flex-start !important;
            flex-direction: column;
            padding: 17px !important;
          }
          .juone-settlements-page > header h1 { font-size: 25px; }
          .juone-settlements-page section[style*="grid-template-columns"] {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
          .juone-settlements-page section[style*="grid-template-columns"] > article {
            min-width: 0;
            padding: 14px !important;
          }
          .juone-settlements-page section[style*="display: flex"][style*="flex-wrap"] {
            display: grid !important;
            grid-template-columns: minmax(0, 1fr) minmax(130px, .7fr);
          }
          .juone-settlements-page section[style*="display: flex"][style*="flex-wrap"] input {
            grid-column: 1 / -1;
            width: 100%;
          }
          .juone-settlements-page section[style*="overflow: hidden"] {
            min-width: 0;
          }
          .juone-settlements-page table { min-width: 850px; }
        }
        @media (max-width: 420px) {
          .juone-settlements-page { padding: 12px !important; }
          .juone-settlements-page section[style*="grid-template-columns"] {
            grid-template-columns: minmax(0, 1fr) !important;
          }
          .juone-settlements-page section[style*="display: flex"][style*="flex-wrap"] {
            grid-template-columns: minmax(0, 1fr);
          }
          .juone-settlements-page section[style*="display: flex"][style*="flex-wrap"] input {
            grid-column: auto;
          }
        }
      `}</style>
    </main>
  );
}

function StatCard({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <article
      style={{
        ...styles.statCard,
        ...(accent ? styles.accentCard : {}),
      }}
    >
      <div style={styles.statLabel}>{label}</div>
      <div style={styles.statValue}>{value}</div>
    </article>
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
    flexWrap: "wrap",
    gap: 18,
    marginBottom: 24,
  },
  backLink: {
    display: "inline-block",
    textDecoration: "none",
    color: "#F47719",
    fontSize: 12,
    fontWeight: 700,
    marginBottom: 12,
  },
  eyebrow: {
    color: "#F47719",
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 1.3,
  },
  title: { fontSize: 28, fontWeight: 800, margin: "7px 0" },
  subtitle: {
    color: "#68768C",
    fontSize: 13,
    lineHeight: 1.7,
    maxWidth: 720,
    margin: 0,
  },
  secondaryButton: {
    display: "inline-block",
    textDecoration: "none",
    padding: "11px 14px",
    border: "1px solid #E8DCD0",
    borderRadius: 9,
    color: "#35445D",
    background: "#fff",
    fontWeight: 700,
    fontSize: 12,
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
    gap: 14,
    marginBottom: 18,
  },
  statCard: {
    background: "#fff",
    border: "1px solid #E5EAF2",
    borderRadius: 13,
    padding: 18,
    minWidth: 0,
  },
  accentCard: { borderColor: "#F7C59F", background: "#FFF6ED" },
  statLabel: { fontSize: 12, color: "#68768C" },
  statValue: {
    fontSize: 23,
    fontWeight: 800,
    marginTop: 10,
    overflowWrap: "anywhere",
  },
  notice: {
    background: "#FFF4E9",
    border: "1px solid #F4D8BC",
    borderRadius: 11,
    padding: 15,
    color: "#9A520F",
    fontSize: 12,
    marginBottom: 20,
  },
  filters: {
    display: "flex",
    flexWrap: "wrap",
    gap: 11,
    marginBottom: 18,
  },
  input: {
    flex: "1 1 260px",
    minWidth: 0,
    padding: "11px 13px",
    border: "1px solid #DCE3ED",
    borderRadius: 9,
    fontSize: 12,
    background: "#fff",
  },
  select: {
    padding: "11px 13px",
    border: "1px solid #DCE3ED",
    borderRadius: 9,
    fontSize: 12,
    background: "#fff",
  },
  tableCard: {
    background: "#fff",
    border: "1px solid #E5EAF2",
    borderRadius: 13,
    overflow: "hidden",
  },
  tableHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    padding: "17px 19px",
    borderBottom: "1px solid #E9EDF4",
  },
  sectionTitle: { fontSize: 15, fontWeight: 800, margin: 0 },
  muted: { color: "#8290A4", fontSize: 11 },
  tableWrap: { width: "100%", overflowX: "auto" },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
    fontSize: 12,
    whiteSpace: "nowrap",
  },
  th: {
    background: "#F7F9FC",
    color: "#66748A",
    fontWeight: 800,
    fontSize: 10,
    padding: "13px 15px",
    borderBottom: "1px solid #E5EAF2",
  },
  td: {
    padding: "15px",
    borderBottom: "1px solid #EDF1F6",
    verticalAlign: "top",
  },
  small: { fontSize: 10, color: "#8290A4", marginTop: 5 },
  badge: {
    display: "inline-block",
    padding: "5px 8px",
    borderRadius: 20,
    fontSize: 10,
    fontWeight: 800,
  },
  empty: {
    textAlign: "center",
    padding: 40,
    color: "#68768C",
    fontSize: 12,
  },
  emptyIcon: { fontSize: 32, color: "#F47719", marginBottom: 10 },
  error: {
    background: "#FFF0F0",
    color: "#B42318",
    borderRadius: 9,
    padding: 12,
    marginBottom: 14,
    fontSize: 12,
  },
  footerNote: {
    color: "#8290A4",
    fontSize: 11,
    lineHeight: 1.7,
    marginTop: 16,
  },
};