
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

// type LedgerEntry = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   entryReference: string;
//   entryType: string;
//   description: string;
//   direction: string;
//   amountPaise: number;
//   balanceAfterPaise: number | null;
//   currency: string;
//   referenceId: string;
//   entryStatus: string;
//   createdAt: unknown;
// };

// function numberValue(value: unknown): number {
//   const parsed = Number(value ?? 0);
//   return Number.isFinite(parsed) ? parsed : 0;
// }

// function money(paise: number, currency = "INR"): string {
//   return new Intl.NumberFormat("en-IN", {
//     style: "currency",
//     currency: currency || "INR",
//     maximumFractionDigits: 2,
//   }).format(paise / 100);
// }

// function toMillis(value: unknown): number {
//   if (
//     typeof value === "object" &&
//     value !== null &&
//     "toMillis" in value &&
//     typeof value.toMillis === "function"
//   ) {
//     return value.toMillis();
//   }

//   if (typeof value === "string" || typeof value === "number") {
//     const result = new Date(value).getTime();
//     return Number.isFinite(result) ? result : 0;
//   }

//   return 0;
// }

// function formatDate(value: unknown): string {
//   const timestamp = toMillis(value);
//   if (!timestamp) return "—";

//   return new Date(timestamp).toLocaleString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//     hour: "2-digit",
//     minute: "2-digit",
//   });
// }

// function normalise(value: unknown): string {
//   return String(value ?? "POSTED").trim().toUpperCase();
// }

// function directionOf(entry: LedgerEntry): "CREDIT" | "DEBIT" {
//   const direction = entry.direction.toUpperCase();

//   if (direction === "CREDIT" || direction === "DEBIT") {
//     return direction;
//   }

//   const type = entry.entryType.toUpperCase();

//   if (
//     type.includes("REFUND") ||
//     type.includes("COMMISSION") ||
//     type.includes("TAX") ||
//     type.includes("SETTLEMENT_DEBIT") ||
//     type.includes("ADJUSTMENT_DEBIT")
//   ) {
//     return "DEBIT";
//   }

//   return "CREDIT";
// }

// function statusColor(status: string): React.CSSProperties {
//   if (["POSTED", "COMPLETED", "SUCCESS"].includes(status)) {
//     return { color: "#237A43", background: "#E9F9EE" };
//   }

//   if (["FAILED", "REVERSED", "CANCELLED"].includes(status)) {
//     return { color: "#B42318", background: "#FFF0F0" };
//   }

//   return { color: "#A9510C", background: "#FFF1E4" };
// }

// export default function SettlementLedgerPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [entries, setEntries] = useState<LedgerEntry[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [search, setSearch] = useState("");
//   const [typeFilter, setTypeFilter] = useState("ALL");
//   const [directionFilter, setDirectionFilter] = useState("ALL");
//   const [statusFilter, setStatusFilter] = useState("ALL");
//   const [dateFilter, setDateFilter] = useState("ALL");

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");

//     const entriesQuery = query(
//       collection(db, "ledger_entries"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     return onSnapshot(
//       entriesQuery,
//       (snapshot) => {
//         const result: LedgerEntry[] = snapshot.docs.map((document) => {
//           const data = document.data();

//           return {
//             id: document.id,
//             applicationId: String(data.applicationId ?? ""),
//             ownerUid: String(data.ownerUid ?? ""),
//             entryReference: String(
//               data.entryReference ?? data.reference ?? document.id
//             ),
//             entryType: normalise(data.entryType ?? data.type),
//             description: String(
//               data.description ?? data.narration ?? data.reason ?? ""
//             ),
//             direction: normalise(data.direction),
//             amountPaise: numberValue(data.amountPaise),
//             balanceAfterPaise:
//               data.balanceAfterPaise == null
//                 ? null
//                 : numberValue(data.balanceAfterPaise),
//             currency: String(data.currency ?? "INR"),
//             referenceId: String(data.referenceId ?? data.orderId ?? ""),
//             entryStatus: normalise(data.entryStatus ?? data.status),
//             createdAt: data.createdAt ?? null,
//           };
//         });

//         result.sort(
//           (a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)
//         );

//         setEntries(result);
//         setLoading(false);
//       },
//       () => {
//         setError(
//           "Unable to load ledger entries. Verify Firestore permissions and the ledger_entries schema."
//         );
//         setLoading(false);
//       }
//     );
//   }, [user?.uid, applicationId]);

//   const types = useMemo(
//     () => Array.from(new Set(entries.map((entry) => entry.entryType))).sort(),
//     [entries]
//   );

//   const filteredEntries = useMemo(() => {
//     const term = search.trim().toLowerCase();
//     const now = new Date();
//     const today = new Date(
//       now.getFullYear(),
//       now.getMonth(),
//       now.getDate()
//     ).getTime();

//     const week = today - 6 * 24 * 60 * 60 * 1000;
//     const month = today - 29 * 24 * 60 * 60 * 1000;

//     return entries.filter((entry) => {
//       const direction = directionOf(entry);
//       const timestamp = toMillis(entry.createdAt);

//       const matchesSearch =
//         !term ||
//         entry.entryReference.toLowerCase().includes(term) ||
//         entry.entryType.toLowerCase().includes(term) ||
//         entry.description.toLowerCase().includes(term) ||
//         entry.referenceId.toLowerCase().includes(term);

//       const matchesType =
//         typeFilter === "ALL" || entry.entryType === typeFilter;

//       const matchesDirection =
//         directionFilter === "ALL" || direction === directionFilter;

//       const matchesStatus =
//         statusFilter === "ALL" || entry.entryStatus === statusFilter;

//       let matchesDate = true;

//       if (dateFilter === "TODAY") {
//         matchesDate =
//           timestamp >= today &&
//           timestamp < today + 24 * 60 * 60 * 1000;
//       } else if (dateFilter === "7_DAYS") {
//         matchesDate = timestamp >= week;
//       } else if (dateFilter === "30_DAYS") {
//         matchesDate = timestamp >= month;
//       }

//       return (
//         matchesSearch &&
//         matchesType &&
//         matchesDirection &&
//         matchesStatus &&
//         matchesDate
//       );
//     });
//   }, [
//     entries,
//     search,
//     typeFilter,
//     directionFilter,
//     statusFilter,
//     dateFilter,
//   ]);

//   const totals = useMemo(() => {
//     return filteredEntries.reduce(
//       (result, entry) => {
//         if (entry.entryStatus !== "POSTED") return result;

//         if (directionOf(entry) === "CREDIT") {
//           result.credits += entry.amountPaise;
//         } else {
//           result.debits += entry.amountPaise;
//         }

//         return result;
//       },
//       { credits: 0, debits: 0 }
//     );
//   }, [filteredEntries]);

//   return (
//     <main style={styles.page}>
//       <header style={styles.header}>
//         <div>
//           <Link href="/settlements" style={styles.backLink}>
//             ← Settlements
//           </Link>
//           <div style={styles.eyebrow}>FINANCIAL RECORDS</div>
//           <h1 style={styles.title}>Transaction ledger</h1>
//           <p style={styles.subtitle}>
//             Review recorded credits, deductions, adjustments, and their
//             associated references.
//           </p>
//         </div>
//       </header>

//       {error && <div style={styles.error}>{error}</div>}

//       <section style={styles.statsGrid}>
//         <StatCard
//           label="Posted credits"
//           value={loading ? "—" : money(totals.credits)}
//           positive
//         />
//         <StatCard
//           label="Posted debits"
//           value={loading ? "—" : money(totals.debits)}
//         />
//         <StatCard
//           label="Matching entries"
//           value={loading ? "—" : filteredEntries.length}
//         />
//       </section>

//       <section style={styles.notice}>
//         Ledger entries are historical financial records. This page cannot
//         create, edit, delete, or reverse a financial transaction.
//       </section>

//       <section style={styles.filters}>
//         <input
//           value={search}
//           onChange={(event) => setSearch(event.target.value)}
//           placeholder="Search reference, type, description..."
//           style={styles.input}
//         />

//         <select
//           value={typeFilter}
//           onChange={(event) => setTypeFilter(event.target.value)}
//           style={styles.select}
//           aria-label="Filter by entry type"
//         >
//           <option value="ALL">All entry types</option>
//           {types.map((type) => (
//             <option value={type} key={type}>
//               {type.replaceAll("_", " ")}
//             </option>
//           ))}
//         </select>

//         <select
//           value={directionFilter}
//           onChange={(event) => setDirectionFilter(event.target.value)}
//           style={styles.select}
//           aria-label="Filter by direction"
//         >
//           <option value="ALL">All directions</option>
//           <option value="CREDIT">Credits</option>
//           <option value="DEBIT">Debits</option>
//         </select>

//         <select
//           value={statusFilter}
//           onChange={(event) => setStatusFilter(event.target.value)}
//           style={styles.select}
//           aria-label="Filter by entry status"
//         >
//           <option value="ALL">All statuses</option>
//           <option value="POSTED">Posted</option>
//           <option value="PENDING">Pending</option>
//           <option value="PROCESSING">Processing</option>
//           <option value="FAILED">Failed</option>
//           <option value="REVERSED">Reversed</option>
//           <option value="CANCELLED">Cancelled</option>
//         </select>

//         <select
//           value={dateFilter}
//           onChange={(event) => setDateFilter(event.target.value)}
//           style={styles.select}
//           aria-label="Filter by date"
//         >
//           <option value="ALL">Any date</option>
//           <option value="TODAY">Today</option>
//           <option value="7_DAYS">Last 7 days</option>
//           <option value="30_DAYS">Last 30 days</option>
//         </select>
//       </section>

//       <section style={styles.tableCard}>
//         <div style={styles.tableHeader}>
//           <h2 style={styles.sectionTitle}>Ledger entries</h2>
//           <span style={styles.muted}>
//             {loading ? "Loading..." : `${filteredEntries.length} entry(s)`}
//           </span>
//         </div>

//         {loading ? (
//           <div style={styles.empty}>Loading transaction history...</div>
//         ) : filteredEntries.length === 0 ? (
//           <div style={styles.empty}>
//             <div style={styles.emptyIcon}>₹</div>
//             <strong>No ledger entries found</strong>
//             <p>Try changing your filters or check again later.</p>
//           </div>
//         ) : (
//           <div style={styles.tableWrap}>
//             <table style={styles.table}>
//               <thead>
//                 <tr>
//                   <th style={styles.th}>Date</th>
//                   <th style={styles.th}>Reference</th>
//                   <th style={styles.th}>Description</th>
//                   <th style={styles.th}>Type</th>
//                   <th style={styles.th}>Direction</th>
//                   <th style={styles.th}>Amount</th>
//                   <th style={styles.th}>Balance after entry</th>
//                   <th style={styles.th}>Status</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredEntries.map((entry) => {
//                   const direction = directionOf(entry);

//                   return (
//                     <tr key={entry.id}>
//                       <td style={styles.td}>{formatDate(entry.createdAt)}</td>
//                       <td style={styles.td}>
//                         <strong>{entry.entryReference}</strong>
//                         {entry.referenceId && (
//                           <div style={styles.small}>
//                             Related: {entry.referenceId}
//                           </div>
//                         )}
//                       </td>
//                       <td style={styles.td}>
//                         {entry.description || "Financial entry"}
//                       </td>
//                       <td style={styles.td}>
//                         {entry.entryType.replaceAll("_", " ")}
//                       </td>
//                       <td style={styles.td}>
//                         <span
//                           style={{
//                             ...styles.direction,
//                             color:
//                               direction === "CREDIT" ? "#237A43" : "#B42318",
//                           }}
//                         >
//                           {direction}
//                         </span>
//                       </td>
//                       <td style={styles.td}>
//                         <strong
//                           style={{
//                             color:
//                               direction === "CREDIT" ? "#237A43" : "#B42318",
//                           }}
//                         >
//                           {direction === "CREDIT" ? "+" : "−"}
//                           {money(entry.amountPaise, entry.currency)}
//                         </strong>
//                       </td>
//                       <td style={styles.td}>
//                         {entry.balanceAfterPaise === null
//                           ? "—"
//                           : money(entry.balanceAfterPaise, entry.currency)}
//                       </td>
//                       <td style={styles.td}>
//                         <span
//                           style={{
//                             ...styles.badge,
//                             ...statusColor(entry.entryStatus),
//                           }}
//                         >
//                           {entry.entryStatus.replaceAll("_", " ")}
//                         </span>
//                       </td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </section>

//       <p style={styles.footerNote}>
//         Amounts are displayed from server-generated ledger records. A missing
//         balance is shown as a dash rather than being calculated in the browser.
//       </p>
//     </main>
//   );
// }

// function StatCard({
//   label,
//   value,
//   positive = false,
// }: {
//   label: string;
//   value: string | number;
//   positive?: boolean;
// }) {
//   return (
//     <article style={styles.statCard}>
//       <div style={styles.statLabel}>{label}</div>
//       <div
//         style={{
//           ...styles.statValue,
//           color: positive ? "#237A43" : "#292929",
//         }}
//       >
//         {value}
//       </div>
//     </article>
//   );
// }

// const styles: Record<string, React.CSSProperties> = {
//   page: { padding: 28, minHeight: "100%", background: "#FFFDFC", color: "#292929" },
//   header: { marginBottom: 24 },
//   backLink: { display: "inline-block", color: "#E96C12", textDecoration: "none", fontSize: 12, fontWeight: 700, marginBottom: 12 },
//   eyebrow: { color: "#E96C12", fontSize: 11, fontWeight: 800, letterSpacing: 1.3 },
//   title: { fontSize: 28, fontWeight: 800, margin: "7px 0" },
//   subtitle: { color: "#777", fontSize: 13, lineHeight: 1.7, maxWidth: 720, margin: 0 },
//   statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 14, marginBottom: 18 },
//   statCard: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 13, padding: 18 },
//   statLabel: { color: "#777", fontSize: 12 },
//   statValue: { fontSize: 23, fontWeight: 800, marginTop: 10, overflowWrap: "anywhere" },
//   notice: { padding: 14, borderRadius: 10, background: "#FFF4E8", border: "1px solid #F9D8B6", color: "#8D4A0B", fontSize: 12, marginBottom: 20, lineHeight: 1.7 },
//   filters: { display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 18 },
//   input: { flex: "1 1 260px", minWidth: 0, padding: "11px 13px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 12, background: "#fff" },
//   select: { padding: "11px 12px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 12, background: "#fff" },
//   tableCard: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 13, overflow: "hidden" },
//   tableHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "17px 19px", borderBottom: "1px solid #F3ECE5" },
//   sectionTitle: { fontSize: 15, fontWeight: 800, margin: 0 },
//   muted: { fontSize: 11, color: "#888" },
//   tableWrap: { width: "100%", overflowX: "auto" },
//   table: { width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 12, whiteSpace: "nowrap" },
//   th: { padding: "13px 15px", background: "#FFFAF5", color: "#776B60", fontSize: 10, borderBottom: "1px solid #F0E5DA" },
//   td: { padding: "14px 15px", borderBottom: "1px solid #F4EEE8", verticalAlign: "top" },
//   small: { fontSize: 10, color: "#888", marginTop: 5 },
//   direction: { fontSize: 10, fontWeight: 800 },
//   badge: { display: "inline-block", padding: "5px 8px", borderRadius: 20, fontSize: 10, fontWeight: 800 },
//   empty: { padding: 40, textAlign: "center", color: "#777", fontSize: 12 },
//   emptyIcon: { fontSize: 32, color: "#F07818", marginBottom: 10 },
//   error: { background: "#FFF0F0", color: "#B42318", borderRadius: 9, padding: 12, marginBottom: 14, fontSize: 12 },
//   footerNote: { marginTop: 16, color: "#888", fontSize: 11, lineHeight: 1.7 },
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

type LedgerEntry = {
  id: string;
  applicationId: string;
  ownerUid: string;
  entryReference: string;
  entryType: string;
  description: string;
  direction: string;
  amountPaise: number;
  balanceAfterPaise: number | null;
  currency: string;
  referenceId: string;
  entryStatus: string;
  createdAt: unknown;
};

function numberValue(value: unknown): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function money(paise: number, currency = "INR"): string {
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

function toMillis(value: unknown): number {
  if (
    typeof value === "object" &&
    value !== null &&
    "toMillis" in value &&
    typeof (value as { toMillis: () => number }).toMillis === "function"
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }

  if (typeof value === "string" || typeof value === "number") {
    const result = new Date(value).getTime();
    return Number.isFinite(result) ? result : 0;
  }

  return 0;
}

function formatDate(value: unknown): string {
  const timestamp = toMillis(value);
  if (!timestamp) return "—";

  return new Date(timestamp).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function normalise(value: unknown): string {
  return String(value ?? "POSTED").trim().toUpperCase();
}

function directionOf(entry: LedgerEntry): "CREDIT" | "DEBIT" {
  const direction = entry.direction.toUpperCase();

  if (direction === "CREDIT" || direction === "DEBIT") {
    return direction;
  }

  const type = entry.entryType.toUpperCase();

  if (
    type.includes("REFUND") ||
    type.includes("COMMISSION") ||
    type.includes("TAX") ||
    type.includes("PLATFORM_FEE") ||
    type.includes("SETTLEMENT_DEBIT") ||
    type.includes("ADJUSTMENT_DEBIT")
  ) {
    return "DEBIT";
  }

  return "CREDIT";
}

function statusColor(status: string): React.CSSProperties {
  if (["POSTED", "COMPLETED", "SUCCESS"].includes(status)) {
    return { color: "#198443", background: "#E9F9EE" };
  }

  if (["FAILED", "REVERSED", "CANCELLED"].includes(status)) {
    return { color: "#B42318", background: "#FFF0F0" };
  }

  return { color: "#A9510C", background: "#FFF1E4" };
}

export default function SettlementLedgerPage() {
  const { user, applicationId } = useVendorDashboard();

  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [directionFilter, setDirectionFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("ALL");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const entriesQuery = query(
      collection(db, "ledger_entries"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    return onSnapshot(
      entriesQuery,
      (snapshot) => {
        const result: LedgerEntry[] = snapshot.docs.map((document) => {
          const data = document.data();

          return {
            id: document.id,
            applicationId: String(data.applicationId ?? ""),
            ownerUid: String(data.ownerUid ?? ""),
            entryReference: String(
              data.entryReference ?? data.reference ?? document.id
            ),
            entryType: normalise(data.entryType ?? data.type),
            description: String(
              data.description ?? data.narration ?? data.reason ?? ""
            ),
            direction: normalise(data.direction),
            amountPaise: numberValue(data.amountPaise),
            balanceAfterPaise:
              data.balanceAfterPaise == null
                ? null
                : numberValue(data.balanceAfterPaise),
            currency: String(data.currency ?? "INR"),
            referenceId: String(
              data.referenceId ?? data.orderId ?? data.bookingId ?? ""
            ),
            entryStatus: normalise(data.entryStatus ?? data.status),
            createdAt: data.createdAt ?? null,
          };
        });

        result.sort(
          (a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)
        );

        setEntries(result);
        setLoading(false);
      },
      () => {
        setError(
          "Unable to load ledger entries. Verify Firestore permissions and the ledger_entries schema."
        );
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  const types = useMemo(
    () =>
      Array.from(new Set(entries.map((entry) => entry.entryType))).sort(),
    [entries]
  );

  const filteredEntries = useMemo(() => {
    const term = search.trim().toLowerCase();
    const now = new Date();
    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();

    const week = today - 6 * 24 * 60 * 60 * 1000;
    const month = today - 29 * 24 * 60 * 60 * 1000;

    return entries.filter((entry) => {
      const direction = directionOf(entry);
      const timestamp = toMillis(entry.createdAt);

      const matchesSearch =
        !term ||
        entry.entryReference.toLowerCase().includes(term) ||
        entry.entryType.toLowerCase().includes(term) ||
        entry.description.toLowerCase().includes(term) ||
        entry.referenceId.toLowerCase().includes(term);

      const matchesType =
        typeFilter === "ALL" || entry.entryType === typeFilter;

      const matchesDirection =
        directionFilter === "ALL" || direction === directionFilter;

      const matchesStatus =
        statusFilter === "ALL" || entry.entryStatus === statusFilter;

      let matchesDate = true;

      if (dateFilter === "TODAY") {
        matchesDate =
          timestamp >= today && timestamp < today + 24 * 60 * 60 * 1000;
      } else if (dateFilter === "7_DAYS") {
        matchesDate = timestamp >= week;
      } else if (dateFilter === "30_DAYS") {
        matchesDate = timestamp >= month;
      }

      return (
        matchesSearch &&
        matchesType &&
        matchesDirection &&
        matchesStatus &&
        matchesDate
      );
    });
  }, [
    entries,
    search,
    typeFilter,
    directionFilter,
    statusFilter,
    dateFilter,
  ]);

  const totals = useMemo(() => {
    return filteredEntries.reduce(
      (result, entry) => {
        if (entry.entryStatus !== "POSTED") return result;

        if (directionOf(entry) === "CREDIT") {
          result.credits += entry.amountPaise;
        } else {
          result.debits += entry.amountPaise;
        }

        return result;
      },
      { credits: 0, debits: 0 }
    );
  }, [filteredEntries]);

  return (
    <main className="juone-ledger-page" style={styles.page}>
      <header style={styles.header}>
        <div>
          <Link href="/settlements" style={styles.backLink}>
            ← Settlements
          </Link>
          <div style={styles.eyebrow}>FINANCIAL RECORDS</div>
          <h1 style={styles.title}>Transaction ledger</h1>
          <p style={styles.subtitle}>
            Review recorded credits, deductions and adjustments. All entries
            are generated by JuERP — this page cannot create, edit or reverse
            any financial transaction.
          </p>
        </div>
      </header>

      {error && <div style={styles.error}>{error}</div>}

      <section style={styles.statsGrid}>
        <StatCard
          label="Posted credits"
          value={loading ? "—" : money(totals.credits)}
          positive
        />
        <StatCard
          label="Posted debits"
          value={loading ? "—" : money(totals.debits)}
        />
        <StatCard
          label="Matching entries"
          value={loading ? "—" : filteredEntries.length}
        />
      </section>

      <section style={styles.notice}>
        Ledger entries are historical financial records written by the
        platform. Commission, platform fee, JUONE extra and GST appear as
        debits when applied. Contact JuERP support with the entry reference
        if something looks wrong.
      </section>

      <section style={styles.filters}>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search reference, type, description..."
          style={styles.input}
        />

        <select
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.target.value)}
          style={styles.select}
          aria-label="Filter by entry type"
        >
          <option value="ALL">All entry types</option>
          {types.map((type) => (
            <option value={type} key={type}>
              {type.replaceAll("_", " ")}
            </option>
          ))}
        </select>

        <select
          value={directionFilter}
          onChange={(event) => setDirectionFilter(event.target.value)}
          style={styles.select}
          aria-label="Filter by direction"
        >
          <option value="ALL">All directions</option>
          <option value="CREDIT">Credits</option>
          <option value="DEBIT">Debits</option>
        </select>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          style={styles.select}
          aria-label="Filter by entry status"
        >
          <option value="ALL">All statuses</option>
          <option value="POSTED">Posted</option>
          <option value="PENDING">Pending</option>
          <option value="PROCESSING">Processing</option>
          <option value="FAILED">Failed</option>
          <option value="REVERSED">Reversed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>

        <select
          value={dateFilter}
          onChange={(event) => setDateFilter(event.target.value)}
          style={styles.select}
          aria-label="Filter by date"
        >
          <option value="ALL">Any date</option>
          <option value="TODAY">Today</option>
          <option value="7_DAYS">Last 7 days</option>
          <option value="30_DAYS">Last 30 days</option>
        </select>
      </section>

      <section style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <h2 style={styles.sectionTitle}>Ledger entries</h2>
          <span style={styles.muted}>
            {loading
              ? "Loading..."
              : `${filteredEntries.length} entry(s)`}
          </span>
        </div>

        {loading ? (
          <div style={styles.empty}>Loading transaction history...</div>
        ) : filteredEntries.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>₹</div>
            <strong>No ledger entries found</strong>
            <p>Try changing your filters or check again later.</p>
          </div>
        ) : (
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Reference</th>
                  <th style={styles.th}>Description</th>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>Direction</th>
                  <th style={styles.th}>Amount</th>
                  <th style={styles.th}>Balance after</th>
                  <th style={styles.th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredEntries.map((entry) => {
                  const direction = directionOf(entry);

                  return (
                    <tr key={entry.id}>
                      <td style={styles.td}>
                        {formatDate(entry.createdAt)}
                      </td>
                      <td style={styles.td}>
                        <strong>{entry.entryReference}</strong>
                        {entry.referenceId && (
                          <div style={styles.small}>
                            Related: {entry.referenceId}
                          </div>
                        )}
                      </td>
                      <td style={styles.td}>
                        {entry.description || "Financial entry"}
                      </td>
                      <td style={styles.td}>
                        {entry.entryType.replaceAll("_", " ")}
                      </td>
                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.direction,
                            color:
                              direction === "CREDIT"
                                ? "#198443"
                                : "#B42318",
                          }}
                        >
                          {direction}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <strong
                          style={{
                            color:
                              direction === "CREDIT"
                                ? "#198443"
                                : "#B42318",
                          }}
                        >
                          {direction === "CREDIT" ? "+" : "−"}
                          {money(entry.amountPaise, entry.currency)}
                        </strong>
                      </td>
                      <td style={styles.td}>
                        {entry.balanceAfterPaise === null
                          ? "—"
                          : money(
                              entry.balanceAfterPaise,
                              entry.currency
                            )}
                      </td>
                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.badge,
                            ...statusColor(entry.entryStatus),
                          }}
                        >
                          {entry.entryStatus.replaceAll("_", " ")}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p style={styles.footerNote}>
        Amounts come from server-generated ledger records. A missing balance
        is shown as a dash and is never calculated in the browser.
      </p>
      <style jsx global>{`
        .juone-ledger-page {
          min-height: 100%;
          padding: 28px !important;
          color: #10213d !important;
          background: #f5f7fb !important;
        }
        .juone-ledger-page * { box-sizing: border-box; }
        .juone-ledger-page h1,
        .juone-ledger-page h2,
        .juone-ledger-page h3 { color: #07152d; }
        .juone-ledger-page > header {
          padding: 21px 23px;
          margin-bottom: 22px;
          border: 1px solid #e5eaf2;
          border-left: 4px solid #f47719;
          border-radius: 15px;
          background: #fff;
          box-shadow: 0 5px 18px rgba(7, 21, 45, .04);
        }
        .juone-ledger-page > header h1 {
          margin-top: 7px;
          font-size: clamp(25px, 3vw, 32px);
          letter-spacing: -.7px;
        }
        .juone-ledger-page .juone-ledger-stats,
        .juone-ledger-page section[style*="grid-template-columns"] {
          gap: 14px !important;
        }
        .juone-ledger-page section[style*="grid-template-columns"] > article {
          position: relative;
          overflow: hidden;
          min-width: 0;
          border: 1px solid #e5eaf2 !important;
          border-radius: 15px !important;
          box-shadow: 0 4px 14px rgba(7, 21, 45, .035);
        }
        .juone-ledger-page section[style*="grid-template-columns"] > article::before {
          position: absolute;
          inset: 0 auto 0 0;
          width: 3px;
          background: #f47719;
          content: "";
        }
        .juone-ledger-page section[style*="grid-template-columns"] > article:nth-child(2)::before {
          background: #d65c46;
        }
        .juone-ledger-page section[style*="grid-template-columns"] > article:nth-child(3)::before {
          background: #315b91;
        }
        .juone-ledger-page input,
        .juone-ledger-page select {
          min-height: 43px;
          color: #24334b !important;
          border-color: #dce3ed !important;
          border-radius: 9px !important;
          background: #fff !important;
        }
        .juone-ledger-page input:focus,
        .juone-ledger-page select:focus {
          outline: none;
          border-color: #f47719 !important;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, .12);
        }
        .juone-ledger-page section[style*="overflow: hidden"] {
          border-color: #e5eaf2 !important;
          border-radius: 15px !important;
          box-shadow: 0 4px 16px rgba(7, 21, 45, .035);
        }
        .juone-ledger-page table th {
          color: #66748a !important;
          background: #f7f9fc !important;
          border-color: #e8edf3 !important;
          font-size: 10px !important;
          letter-spacing: .35px;
        }
        .juone-ledger-page table td {
          color: #26354c;
          border-color: #edf0f5 !important;
          line-height: 1.55;
        }
        .juone-ledger-page tbody tr:hover { background: #fffaf6; }
        .juone-ledger-page a:focus-visible,
        .juone-ledger-page button:focus-visible,
        .juone-ledger-page input:focus-visible,
        .juone-ledger-page select:focus-visible {
          outline: 3px solid rgba(244, 119, 25, .24);
          outline-offset: 2px;
        }
        @media (max-width: 760px) {
          .juone-ledger-page { padding: 17px !important; }
          .juone-ledger-page > header { padding: 17px !important; }
          .juone-ledger-page > header h1 { font-size: 25px; }
          .juone-ledger-page section[style*="grid-template-columns"] {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
          .juone-ledger-page section[style*="flex-wrap"] {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .juone-ledger-page section[style*="flex-wrap"] input {
            grid-column: 1 / -1;
            width: 100%;
          }
          .juone-ledger-page section[style*="overflow: hidden"] {
            min-width: 0;
          }
          .juone-ledger-page table { min-width: 900px; }
        }
        @media (max-width: 420px) {
          .juone-ledger-page { padding: 12px !important; }
          .juone-ledger-page section[style*="grid-template-columns"] {
            grid-template-columns: minmax(0, 1fr) !important;
          }
          .juone-ledger-page section[style*="flex-wrap"] {
            grid-template-columns: minmax(0, 1fr);
          }
          .juone-ledger-page section[style*="flex-wrap"] input {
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
  positive = false,
}: {
  label: string;
  value: string | number;
  positive?: boolean;
}) {
  return (
    <article style={styles.statCard}>
      <div style={styles.statLabel}>{label}</div>
      <div
        style={{
          ...styles.statValue,
          color: positive ? "#198443" : "#10213D",
        }}
      >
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
    color: "#10213D",
  },
  header: { marginBottom: 24 },
  backLink: {
    display: "inline-block",
    color: "#F47719",
    textDecoration: "none",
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
  },
  statLabel: { color: "#68768C", fontSize: 12 },
  statValue: {
    fontSize: 23,
    fontWeight: 800,
    marginTop: 10,
    overflowWrap: "anywhere",
  },
  notice: {
    padding: 14,
    borderRadius: 10,
    background: "#FFF4E9",
    border: "1px solid #F4D8BC",
    color: "#9A520F",
    fontSize: 12,
    marginBottom: 20,
    lineHeight: 1.7,
  },
  filters: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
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
    padding: "11px 12px",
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
  muted: { fontSize: 11, color: "#8290A4" },
  tableWrap: { width: "100%", overflowX: "auto" },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
    fontSize: 12,
    whiteSpace: "nowrap",
  },
  th: {
    padding: "13px 15px",
    background: "#F7F9FC",
    color: "#66748A",
    fontSize: 10,
    borderBottom: "1px solid #E5EAF2",
  },
  td: {
    padding: "14px 15px",
    borderBottom: "1px solid #EDF1F6",
    verticalAlign: "top",
  },
  small: { fontSize: 10, color: "#8290A4", marginTop: 5 },
  direction: { fontSize: 10, fontWeight: 800 },
  badge: {
    display: "inline-block",
    padding: "5px 8px",
    borderRadius: 20,
    fontSize: 10,
    fontWeight: 800,
  },
  empty: {
    padding: 40,
    textAlign: "center",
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
    marginTop: 16,
    color: "#8290A4",
    fontSize: 11,
    lineHeight: 1.7,
  },
};