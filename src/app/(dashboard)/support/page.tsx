
// "use client";

// import Link from "next/link";
// import { FormEvent, useEffect, useMemo, useState } from "react";
// import {
//   addDoc,
//   collection,
//   onSnapshot,
//   orderBy,
//   query,
//   serverTimestamp,
//   where,
// } from "firebase/firestore";
// import { db } from "@/lib/firebase/config";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

// type SupportTicket = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   ticketNumber: string;
//   subject: string;
//   category: string;
//   description: string;
//   priority: string;
//   status: string;
//   lastMessage: string;
//   createdAt: unknown;
//   updatedAt: unknown;
//   lastReplyAt: unknown;
// };

// const categories = [
//   { value: "ACCOUNT", label: "Account and profile" },
//   { value: "ONBOARDING", label: "Registration and onboarding" },
//   { value: "DOCUMENTS", label: "Documents and verification" },
//   { value: "PAYMENTS", label: "Joining fee and payments" },
//   { value: "SETTLEMENTS", label: "Settlements and payouts" },
//   { value: "ORDERS", label: "Orders and bookings" },
//   { value: "PRODUCTS", label: "Products, menu, and inventory" },
//   { value: "TECHNICAL", label: "Technical issue" },
//   { value: "OTHER", label: "Other" },
// ];

// const ticketStatuses = [
//   "OPEN",
//   "IN_PROGRESS",
//   "WAITING_FOR_VENDOR",
//   "WAITING_FOR_SUPPORT",
//   "RESOLVED",
//   "CLOSED",
// ];

// function normalise(value: unknown, fallback = "OPEN"): string {
//   return String(value ?? fallback).trim().toUpperCase();
// }

// function timeOf(value: unknown): number {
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

// function dateLabel(value: unknown): string {
//   const timestamp = timeOf(value);

//   if (!timestamp) return "Just now";

//   return new Date(timestamp).toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// }

// function dateTimeLabel(value: unknown): string {
//   const timestamp = timeOf(value);

//   if (!timestamp) return "—";

//   return new Date(timestamp).toLocaleString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//     hour: "2-digit",
//     minute: "2-digit",
//   });
// }

// function pretty(value: string): string {
//   return value
//     .replaceAll("_", " ")
//     .toLowerCase()
//     .replace(/\b\w/g, (character) => character.toUpperCase());
// }

// function statusStyle(status: string): React.CSSProperties {
//   switch (status) {
//     case "RESOLVED":
//     case "CLOSED":
//       return { background: "#E9F9EE", color: "#237A43" };

//     case "IN_PROGRESS":
//       return { background: "#EAF2FF", color: "#2459A9" };

//     case "WAITING_FOR_VENDOR":
//       return { background: "#FFF1E4", color: "#A9510C" };

//     case "WAITING_FOR_SUPPORT":
//     case "OPEN":
//     default:
//       return { background: "#F1F1F1", color: "#5F5F5F" };
//   }
// }

// function priorityStyle(priority: string): React.CSSProperties {
//   switch (priority) {
//     case "URGENT":
//       return { background: "#FFF0F0", color: "#B42318" };

//     case "HIGH":
//       return { background: "#FFF1E4", color: "#A9510C" };

//     case "MEDIUM":
//       return { background: "#EAF2FF", color: "#2459A9" };

//     default:
//       return { background: "#F1F1F1", color: "#666" };
//   }
// }

// export default function SupportPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [tickets, setTickets] = useState<SupportTicket[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [search, setSearch] = useState("");
//   const [statusFilter, setStatusFilter] = useState("ALL");
//   const [categoryFilter, setCategoryFilter] = useState("ALL");
//   const [showCreateForm, setShowCreateForm] = useState(false);
//   const [creating, setCreating] = useState(false);

//   const [subject, setSubject] = useState("");
//   const [category, setCategory] = useState("TECHNICAL");
//   const [description, setDescription] = useState("");

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");

//     const ticketsQuery = query(
//       collection(db, "support_tickets"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid),
//       orderBy("updatedAt", "desc")
//     );

//     return onSnapshot(
//       ticketsQuery,
//       (snapshot) => {
//         const records: SupportTicket[] = snapshot.docs.map((document) => {
//           const data = document.data();

//           return {
//             id: document.id,
//             applicationId: String(data.applicationId ?? ""),
//             ownerUid: String(data.ownerUid ?? ""),
//             ticketNumber: String(
//               data.ticketNumber ?? document.id.slice(0, 8).toUpperCase()
//             ),
//             subject: String(data.subject ?? "Support request"),
//             category: normalise(data.category, "OTHER"),
//             description: String(data.description ?? ""),
//             priority: normalise(data.priority, "MEDIUM"),
//             status: normalise(data.status, "OPEN"),
//             lastMessage: String(data.lastMessage ?? ""),
//             createdAt: data.createdAt ?? null,
//             updatedAt: data.updatedAt ?? data.createdAt ?? null,
//             lastReplyAt: data.lastReplyAt ?? null,
//           };
//         });

//         records.sort(
//           (a, b) => timeOf(b.updatedAt) - timeOf(a.updatedAt)
//         );

//         setTickets(records);
//         setLoading(false);
//       },
//       () => {
//         setError(
//           "Unable to load support tickets. Check Firestore permissions and the support_tickets index."
//         );
//         setLoading(false);
//       }
//     );
//   }, [user?.uid, applicationId]);

//   const counts = useMemo(() => {
//     return tickets.reduce(
//       (result, ticket) => {
//         result.total += 1;

//         if (
//           ["OPEN", "IN_PROGRESS", "WAITING_FOR_SUPPORT"].includes(
//             ticket.status
//           )
//         ) {
//           result.active += 1;
//         }

//         if (ticket.status === "WAITING_FOR_VENDOR") {
//           result.waitingForYou += 1;
//         }

//         if (["RESOLVED", "CLOSED"].includes(ticket.status)) {
//           result.resolved += 1;
//         }

//         return result;
//       },
//       { total: 0, active: 0, waitingForYou: 0, resolved: 0 }
//     );
//   }, [tickets]);

//   const filteredTickets = useMemo(() => {
//     const term = search.trim().toLowerCase();

//     return tickets.filter((ticket) => {
//       const matchesSearch =
//         !term ||
//         ticket.ticketNumber.toLowerCase().includes(term) ||
//         ticket.subject.toLowerCase().includes(term) ||
//         ticket.description.toLowerCase().includes(term) ||
//         ticket.lastMessage.toLowerCase().includes(term);

//       const matchesStatus =
//         statusFilter === "ALL" || ticket.status === statusFilter;

//       const matchesCategory =
//         categoryFilter === "ALL" || ticket.category === categoryFilter;

//       return matchesSearch && matchesStatus && matchesCategory;
//     });
//   }, [tickets, search, statusFilter, categoryFilter]);

//   async function createTicket(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();

//     if (!user?.uid || !applicationId) {
//       setError("Your session or vendor application is unavailable.");
//       return;
//     }

//     const cleanSubject = subject.trim();
//     const cleanDescription = description.trim();

//     if (cleanSubject.length < 5 || cleanSubject.length > 150) {
//       setError("The subject must contain between 5 and 150 characters.");
//       return;
//     }

//     if (
//       cleanDescription.length < 15 ||
//       cleanDescription.length > 5000
//     ) {
//       setError("The description must contain between 15 and 5,000 characters.");
//       return;
//     }

//     setCreating(true);
//     setError("");
//     setSuccess("");

//     try {
//       const ticketRef = await addDoc(collection(db, "support_tickets"), {
//         applicationId,
//         ownerUid: user.uid,
//         subject: cleanSubject,
//         category,
//         description: cleanDescription,
//         priority: "MEDIUM",
//         status: "OPEN",
//         lastMessage: cleanDescription.slice(0, 250),
//         createdBy: user.uid,
//         createdAt: serverTimestamp(),
//         updatedAt: serverTimestamp(),
//         lastReplyAt: serverTimestamp(),
//         assignedSupportUid: null,
//         resolution: null,
//       });

//       // The server should generate an official ticket number and audit entry.
//       // Do not allow the client to assign priority or mark a ticket resolved.
//       setSubject("");
//       setDescription("");
//       setCategory("TECHNICAL");
//       setShowCreateForm(false);
//       setSuccess(`Support ticket ${ticketRef.id.slice(0, 8).toUpperCase()} created.`);

//       window.location.assign(`/support/${ticketRef.id}`);
//     } catch {
//       setError(
//         "Could not create your support ticket. Check your connection and Firestore rules."
//       );
//     } finally {
//       setCreating(false);
//     }
//   }

//   return (
//     <main style={styles.page}>
//       <header style={styles.header}>
//         <div>
//           <div style={styles.eyebrow}>JUONE VENDOR CARE</div>
//           <h1 style={styles.title}>Help & Support</h1>
//           <p style={styles.subtitle}>
//             Create a support request, follow its progress, and communicate
//             with the JuERP support team.
//           </p>
//         </div>

//         <button
//           type="button"
//           style={styles.primaryButton}
//           onClick={() => {
//             setShowCreateForm((current) => !current);
//             setError("");
//             setSuccess("");
//           }}
//         >
//           {showCreateForm ? "Cancel request" : "+ Create ticket"}
//         </button>
//       </header>

//       {error && <div style={styles.error}>{error}</div>}
//       {success && <div style={styles.success}>{success}</div>}

//       <section style={styles.statsGrid}>
//         <StatCard label="Total tickets" value={loading ? "—" : counts.total} />
//         <StatCard label="Active tickets" value={loading ? "—" : counts.active} accent />
//         <StatCard
//           label="Waiting for your reply"
//           value={loading ? "—" : counts.waitingForYou}
//         />
//         <StatCard
//           label="Resolved / closed"
//           value={loading ? "—" : counts.resolved}
//         />
//       </section>

//       {showCreateForm && (
//         <form onSubmit={createTicket} style={styles.createCard}>
//           <h2 style={styles.sectionTitle}>Create a support ticket</h2>
//           <p style={styles.cardDescription}>
//             Describe the problem clearly so the support team can help you.
//           </p>

//           <div style={styles.formGrid}>
//             <label style={styles.field}>
//               <span style={styles.label}>Subject *</span>
//               <input
//                 value={subject}
//                 onChange={(event) => setSubject(event.target.value)}
//                 required
//                 minLength={5}
//                 maxLength={150}
//                 placeholder="Briefly describe your issue"
//                 style={styles.input}
//               />
//             </label>

//             <label style={styles.field}>
//               <span style={styles.label}>Category *</span>
//               <select
//                 value={category}
//                 onChange={(event) => setCategory(event.target.value)}
//                 style={styles.input}
//               >
//                 {categories.map((item) => (
//                   <option key={item.value} value={item.value}>
//                     {item.label}
//                   </option>
//                 ))}
//               </select>
//             </label>

//             <label style={{ ...styles.field, gridColumn: "1 / -1" }}>
//               <span style={styles.label}>Description *</span>
//               <textarea
//                 value={description}
//                 onChange={(event) => setDescription(event.target.value)}
//                 required
//                 minLength={15}
//                 maxLength={5000}
//                 rows={5}
//                 placeholder="Include the steps you followed and the issue you encountered."
//                 style={{ ...styles.input, resize: "vertical" }}
//               />
//             </label>
//           </div>

//           <div style={styles.formActions}>
//             <button
//               type="button"
//               style={styles.secondaryButton}
//               onClick={() => setShowCreateForm(false)}
//               disabled={creating}
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               style={styles.primaryButton}
//               disabled={creating}
//             >
//               {creating ? "Creating..." : "Submit ticket"}
//             </button>
//           </div>
//         </form>
//       )}

//       <section style={styles.filters}>
//         <input
//           value={search}
//           onChange={(event) => setSearch(event.target.value)}
//           placeholder="Search ticket number, subject, or description..."
//           style={styles.searchInput}
//         />

//         <select
//           value={statusFilter}
//           onChange={(event) => setStatusFilter(event.target.value)}
//           style={styles.filterSelect}
//           aria-label="Filter tickets by status"
//         >
//           <option value="ALL">All statuses</option>
//           {ticketStatuses.map((status) => (
//             <option value={status} key={status}>
//               {pretty(status)}
//             </option>
//           ))}
//         </select>

//         <select
//           value={categoryFilter}
//           onChange={(event) => setCategoryFilter(event.target.value)}
//           style={styles.filterSelect}
//           aria-label="Filter tickets by category"
//         >
//           <option value="ALL">All categories</option>
//           {categories.map((item) => (
//             <option value={item.value} key={item.value}>
//               {item.label}
//             </option>
//           ))}
//         </select>
//       </section>

//       <section style={styles.tableCard}>
//         <div style={styles.tableHeader}>
//           <h2 style={styles.sectionTitle}>Your support tickets</h2>
//           <span style={styles.muted}>
//             {loading ? "Loading..." : `${filteredTickets.length} ticket(s)`}
//           </span>
//         </div>

//         {loading ? (
//           <div style={styles.empty}>Loading your tickets...</div>
//         ) : filteredTickets.length === 0 ? (
//           <div style={styles.empty}>
//             <div style={styles.emptyIcon}>?</div>
//             <strong>No support tickets found</strong>
//             <p>Create a ticket if you need assistance from JuERP.</p>
//             {!showCreateForm && (
//               <button
//                 type="button"
//                 style={styles.primaryButton}
//                 onClick={() => setShowCreateForm(true)}
//               >
//                 Create your first ticket
//               </button>
//             )}
//           </div>
//         ) : (
//           <div style={styles.tableWrap}>
//             <table style={styles.table}>
//               <thead>
//                 <tr>
//                   <th style={styles.th}>Ticket</th>
//                   <th style={styles.th}>Category</th>
//                   <th style={styles.th}>Priority</th>
//                   <th style={styles.th}>Status</th>
//                   <th style={styles.th}>Last updated</th>
//                   <th style={styles.th}>Action</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredTickets.map((ticket) => (
//                   <tr key={ticket.id}>
//                     <td style={styles.td}>
//                       <strong>{ticket.subject}</strong>
//                       <div style={styles.small}>
//                         #{ticket.ticketNumber}
//                       </div>
//                       {ticket.lastMessage && (
//                         <div style={styles.lastMessage}>
//                           {ticket.lastMessage}
//                         </div>
//                       )}
//                     </td>
//                     <td style={styles.td}>{pretty(ticket.category)}</td>
//                     <td style={styles.td}>
//                       <span
//                         style={{
//                           ...styles.badge,
//                           ...priorityStyle(ticket.priority),
//                         }}
//                       >
//                         {pretty(ticket.priority)}
//                       </span>
//                     </td>
//                     <td style={styles.td}>
//                       <span
//                         style={{
//                           ...styles.badge,
//                           ...statusStyle(ticket.status),
//                         }}
//                       >
//                         {pretty(ticket.status)}
//                       </span>
//                     </td>
//                     <td style={styles.td}>
//                       {dateTimeLabel(ticket.updatedAt)}
//                     </td>
//                     <td style={styles.td}>
//                       <Link
//                         href={`/support/${ticket.id}`}
//                         style={styles.viewLink}
//                       >
//                         View ticket →
//                       </Link>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </section>

//       <p style={styles.footerNote}>
//         Never share passwords, OTPs, Cashfree secrets, or complete bank account
//         details in a support ticket.
//       </p>
//     </main>
//   );
// }

// function StatCard({
//   label,
//   value,
//   accent = false,
// }: {
//   label: string;
//   value: number | string;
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
//   header: { display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 24 },
//   eyebrow: { color: "#E96C12", fontSize: 11, fontWeight: 800, letterSpacing: 1.3 },
//   title: { fontSize: 28, fontWeight: 800, margin: "7px 0" },
//   subtitle: { color: "#777", fontSize: 13, lineHeight: 1.7, maxWidth: 720, margin: 0 },
//   statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 13, marginBottom: 20 },
//   statCard: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 12, padding: 18 },
//   accentCard: { background: "#FFF6ED", borderColor: "#F8C89E" },
//   statLabel: { fontSize: 11, color: "#777" },
//   statValue: { fontSize: 25, fontWeight: 800, marginTop: 9 },
//   primaryButton: { display: "inline-block", padding: "11px 16px", border: 0, borderRadius: 9, background: "#F07818", color: "#fff", fontSize: 12, fontWeight: 800, cursor: "pointer", textDecoration: "none" },
//   secondaryButton: { padding: "11px 16px", border: "1px solid #E5DCD3", borderRadius: 9, background: "#fff", color: "#51473F", fontSize: 12, fontWeight: 800, cursor: "pointer" },
//   createCard: { padding: 22, border: "1px solid #F0E5DA", borderRadius: 13, background: "#fff", marginBottom: 20 },
//   sectionTitle: { fontSize: 15, fontWeight: 800, margin: 0 },
//   cardDescription: { fontSize: 11, color: "#888", margin: "7px 0 18px", lineHeight: 1.7 },
//   formGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,270px),1fr))", gap: 16 },
//   field: { display: "flex", flexDirection: "column", gap: 7, minWidth: 0 },
//   label: { fontSize: 11, color: "#51473F", fontWeight: 800 },
//   input: { width: "100%", boxSizing: "border-box", padding: "12px 13px", border: "1px solid #E5DCD3", borderRadius: 9, background: "#fff", color: "#292929", fontSize: 12, outlineColor: "#F07818" },
//   formActions: { display: "flex", justifyContent: "flex-end", gap: 10, flexWrap: "wrap", marginTop: 18 },
//   filters: { display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 18 },
//   searchInput: { flex: "1 1 280px", minWidth: 0, padding: "11px 13px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 12, background: "#fff" },
//   filterSelect: { padding: "11px 12px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 12, background: "#fff" },
//   tableCard: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 13, overflow: "hidden" },
//   tableHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "17px 19px", borderBottom: "1px solid #F3ECE5" },
//   muted: { fontSize: 11, color: "#888" },
//   tableWrap: { width: "100%", overflowX: "auto" },
//   table: { width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 12, whiteSpace: "nowrap" },
//   th: { padding: "13px 15px", background: "#FFFAF5", color: "#776B60", fontSize: 10, borderBottom: "1px solid #F0E5DA" },
//   td: { padding: "14px 15px", borderBottom: "1px solid #F4EEE8", verticalAlign: "top" },
//   small: { fontSize: 10, color: "#999", marginTop: 5 },
//   lastMessage: { fontSize: 10, color: "#888", marginTop: 7, maxWidth: 260, whiteSpace: "normal", lineHeight: 1.6 },
//   badge: { display: "inline-block", padding: "5px 8px", borderRadius: 20, fontSize: 10, fontWeight: 800 },
//   viewLink: { color: "#E96C12", fontWeight: 800, textDecoration: "none", fontSize: 11 },
//   empty: { padding: 40, textAlign: "center", color: "#777", fontSize: 12 },
//   emptyIcon: { display: "grid", placeItems: "center", width: 44, height: 44, borderRadius: 14, background: "#FFF0E2", color: "#E96C12", fontSize: 24, fontWeight: 800, margin: "0 auto 13px" },
//   error: { padding: 12, background: "#FFF0F0", color: "#B42318", borderRadius: 9, fontSize: 12, marginBottom: 14 },
//   success: { padding: 12, background: "#E9F9EE", color: "#237A43", borderRadius: 9, fontSize: 12, marginBottom: 14 },
//   footerNote: { color: "#888", fontSize: 11, lineHeight: 1.7, marginTop: 16 },
// };




























"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type SupportTicket = {
  id: string;
  applicationId: string;
  ownerUid: string;
  ticketNumber: string;
  subject: string;
  category: string;
  description: string;
  priority: string;
  status: string;
  lastMessage: string;
  createdAt: unknown;
  updatedAt: unknown;
  lastReplyAt: unknown;
};

const categories = [
  { value: "ACCOUNT", label: "Account and profile" },
  { value: "ONBOARDING", label: "Registration and onboarding" },
  { value: "DOCUMENTS", label: "Documents and verification" },
  { value: "PAYMENTS", label: "Joining fee and payments" },
  { value: "SETTLEMENTS", label: "Settlements and payouts" },
  { value: "ORDERS", label: "Orders and bookings" },
  { value: "PRODUCTS", label: "Products, menu, and inventory" },
  { value: "TECHNICAL", label: "Technical issue" },
  { value: "OTHER", label: "Other" },
];

const ticketStatuses = [
  "OPEN",
  "IN_PROGRESS",
  "WAITING_FOR_VENDOR",
  "WAITING_FOR_SUPPORT",
  "RESOLVED",
  "CLOSED",
];

function normalise(value: unknown, fallback = "OPEN"): string {
  return String(value ?? fallback).trim().toUpperCase();
}

function timeOf(value: unknown): number {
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

function dateTimeLabel(value: unknown): string {
  const timestamp = timeOf(value);

  if (!timestamp) return "—";

  return new Date(timestamp).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function pretty(value: string): string {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function statusStyle(status: string): React.CSSProperties {
  switch (status) {
    case "RESOLVED":
    case "CLOSED":
      return { background: "#E9F9EE", color: "#237A43" };

    case "IN_PROGRESS":
      return { background: "#EAF2FF", color: "#2459A9" };

    case "WAITING_FOR_VENDOR":
      return { background: "#FFF1E4", color: "#A9510C" };

    case "WAITING_FOR_SUPPORT":
    case "OPEN":
    default:
      return { background: "#F1F1F1", color: "#5F5F5F" };
  }
}

function priorityStyle(priority: string): React.CSSProperties {
  switch (priority) {
    case "URGENT":
      return { background: "#FFF0F0", color: "#B42318" };

    case "HIGH":
      return { background: "#FFF1E4", color: "#A9510C" };

    case "MEDIUM":
      return { background: "#EAF2FF", color: "#2459A9" };

    default:
      return { background: "#F1F1F1", color: "#666" };
  }
}

export default function SupportPage() {
  const { user, applicationId } = useVendorDashboard();

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);

  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("OTHER");
  const [description, setDescription] = useState("");
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const ticketsQuery = query(
      collection(db, "support_tickets"),
      where("ownerUid", "==", user.uid)
    );

    return onSnapshot(
      ticketsQuery,
      (snapshot) => {
        const records: SupportTicket[] = snapshot.docs.filter((document) => document.data().applicationId === applicationId).map((document) => {
          const data = document.data();

          return {
            id: document.id,
            applicationId: String(data.applicationId ?? ""),
            ownerUid: String(data.ownerUid ?? ""),
            ticketNumber: String(
              data.ticketNumber ?? document.id.slice(0, 8).toUpperCase()
            ),
            subject: String(data.subject ?? "Support request"),
            category: normalise(data.category, "OTHER"),
            description: String(data.description ?? ""),
            priority: normalise(data.priority, "MEDIUM"),
            status: normalise(data.status, "OPEN"),
            lastMessage: String(data.lastMessage ?? ""),
            createdAt: data.createdAt ?? null,
            updatedAt: data.updatedAt ?? data.createdAt ?? null,
            lastReplyAt: data.lastReplyAt ?? null,
          };
        });

        records.sort(
          (a, b) => timeOf(b.updatedAt) - timeOf(a.updatedAt)
        );

        setTickets(records);
        setLoading(false);
      },
      () => {
        setError(
          "Unable to load support tickets. Check Firestore permissions and the support_tickets index."
        );
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  const counts = useMemo(() => {
    return tickets.reduce(
      (result, ticket) => {
        result.total += 1;

        if (
          ["OPEN", "IN_PROGRESS", "WAITING_FOR_SUPPORT"].includes(
            ticket.status
          )
        ) {
          result.active += 1;
        }

        if (ticket.status === "WAITING_FOR_VENDOR") {
          result.waitingForYou += 1;
        }

        if (["RESOLVED", "CLOSED"].includes(ticket.status)) {
          result.resolved += 1;
        }

        return result;
      },
      { total: 0, active: 0, waitingForYou: 0, resolved: 0 }
    );
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const term = search.trim().toLowerCase();

    return tickets.filter((ticket) => {
      const matchesSearch =
        !term ||
        ticket.ticketNumber.toLowerCase().includes(term) ||
        ticket.subject.toLowerCase().includes(term) ||
        ticket.description.toLowerCase().includes(term) ||
        ticket.lastMessage.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "ALL" || ticket.status === statusFilter;

      const matchesCategory =
        categoryFilter === "ALL" || ticket.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [tickets, search, statusFilter, categoryFilter]);

  async function createTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user || !applicationId) {
      setError("Your session or vendor application is unavailable.");
      return;
    }

    const cleanSubject = subject.trim();
    const cleanDescription = description.trim();

    if (cleanSubject.length < 5 || cleanSubject.length > 150) {
      setError("The subject must contain between 5 and 150 characters.");
      return;
    }

    if (
      cleanDescription.length < 15 ||
      cleanDescription.length > 5000
    ) {
      setError("The description must contain between 15 and 5,000 characters.");
      return;
    }

    setCreating(true);
    setError("");
    setSuccess("");

    try {
      const number = await runTransaction(db, async (tx) => {
        const counter = doc(db, "counters", "ticket");
        const snap = await tx.get(counter);
        const next = Number(snap.data()?.value ?? 10000) + 1;
        tx.set(counter, { value: next }, { merge: true });
        return next;
      });
      const ticketId = `TKT-${number}`;
      await setDoc(doc(db, "support_tickets", ticketId), {
        ticketId,
        ticketNumber: ticketId,
        publicCode: ticketId,
        applicationId,
        vendorId: applicationId,
        ownerUid: user.uid,
        subject: cleanSubject,
        category,
        description: cleanDescription,
        ...(orderId.trim() ? { orderId: orderId.trim() } : {}),
        priority: "MEDIUM",
        status: "OPEN",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setSubject("");
      setDescription("");
      setOrderId("");
      setCategory("OTHER");
      setShowCreateForm(false);

      window.location.assign(`/support/${ticketId}`);
    } catch (err: any) {
      setError(
        err?.message ||
          "Could not create your support ticket. Check your connection and Firestore rules."
      );
    } finally {
      setCreating(false);
    }
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <div style={styles.eyebrow}>JUONE VENDOR CARE</div>
          <h1 style={styles.title}>Help & Support</h1>
          <p style={styles.subtitle}>
            Create a support request, follow its progress, and communicate
            with the JuERP support team.
          </p>
        </div>

        <button
          type="button"
          style={styles.primaryButton}
          onClick={() => {
            setShowCreateForm((current) => !current);
            setError("");
            setSuccess("");
          }}
        >
          {showCreateForm ? "Cancel request" : "+ Create ticket"}
        </button>
      </header>

      {error && <div style={styles.error}>{error}</div>}
      {success && <div style={styles.success}>{success}</div>}

      <section style={styles.statsGrid}>
        <StatCard label="Total tickets" value={loading ? "—" : counts.total} />
        <StatCard label="Active tickets" value={loading ? "—" : counts.active} accent />
        <StatCard
          label="Waiting for your reply"
          value={loading ? "—" : counts.waitingForYou}
        />
        <StatCard
          label="Resolved / closed"
          value={loading ? "—" : counts.resolved}
        />
      </section>

      {showCreateForm && (
        <form onSubmit={createTicket} style={styles.createCard}>
          <h2 style={styles.sectionTitle}>Create a support ticket</h2>
          <p style={styles.cardDescription}>
            Describe the problem clearly so the support team can help you.
          </p>

          <div style={styles.formGrid}>
            <label style={styles.field}>
              <span style={styles.label}>Subject *</span>
              <input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                required
                minLength={5}
                maxLength={150}
                placeholder="Briefly describe your issue"
                style={styles.input}
              />
            </label>

            <label style={styles.field}>
              <span style={styles.label}>Category *</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                style={styles.input}
              >
                {categories.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <label style={styles.field}>
              <span style={styles.label}>Order ID (Optional)</span>
              <input
                value={orderId}
                onChange={(event) => setOrderId(event.target.value)}
                placeholder="e.g. ORD-12345"
                style={styles.input}
              />
            </label>

            <label style={{ ...styles.field, gridColumn: "1 / -1" }}>
              <span style={styles.label}>Description *</span>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                required
                minLength={15}
                maxLength={5000}
                rows={5}
                placeholder="Include the steps you followed and the issue you encountered."
                style={{ ...styles.input, resize: "vertical" }}
              />
            </label>
          </div>

          <div style={styles.formActions}>
            <button
              type="button"
              style={styles.secondaryButton}
              onClick={() => setShowCreateForm(false)}
              disabled={creating}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={styles.primaryButton}
              disabled={creating}
            >
              {creating ? "Creating..." : "Submit ticket"}
            </button>
          </div>
        </form>
      )}

      <section style={styles.filters}>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search ticket number, subject, or description..."
          style={styles.searchInput}
        />

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          style={styles.filterSelect}
          aria-label="Filter tickets by status"
        >
          <option value="ALL">All statuses</option>
          {ticketStatuses.map((status) => (
            <option value={status} key={status}>
              {pretty(status)}
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
          style={styles.filterSelect}
          aria-label="Filter tickets by category"
        >
          <option value="ALL">All categories</option>
          {categories.map((item) => (
            <option value={item.value} key={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </section>

      <section style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <h2 style={styles.sectionTitle}>Your support tickets</h2>
          <span style={styles.muted}>
            {loading ? "Loading..." : `${filteredTickets.length} ticket(s)`}
          </span>
        </div>

        {loading ? (
          <div style={styles.empty}>Loading your tickets...</div>
        ) : filteredTickets.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>?</div>
            <strong>No support tickets found</strong>
            <p>Create a ticket if you need assistance from JuERP.</p>
            {!showCreateForm && (
              <button
                type="button"
                style={styles.primaryButton}
                onClick={() => setShowCreateForm(true)}
              >
                Create your first ticket
              </button>
            )}
          </div>
        ) : (
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Ticket</th>
                  <th style={styles.th}>Category</th>
                  <th style={styles.th}>Priority</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Last updated</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td style={styles.td}>
                      <strong>{ticket.subject}</strong>
                      <div style={styles.small}>
                        #{ticket.ticketNumber}
                      </div>
                      {ticket.lastMessage && (
                        <div style={styles.lastMessage}>
                          {ticket.lastMessage}
                        </div>
                      )}
                    </td>
                    <td style={styles.td}>{pretty(ticket.category)}</td>
                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.badge,
                          ...priorityStyle(ticket.priority),
                        }}
                      >
                        {pretty(ticket.priority)}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.badge,
                          ...statusStyle(ticket.status),
                        }}
                      >
                        {pretty(ticket.status)}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {dateTimeLabel(ticket.updatedAt)}
                    </td>
                    <td style={styles.td}>
                      <Link
                        href={`/support/${ticket.id}`}
                        style={styles.viewLink}
                      >
                        View ticket →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p style={styles.footerNote}>
        Never share passwords, OTPs, Cashfree secrets, or complete bank account
        details in a support ticket.
      </p>
    </main>
  );
}

function StatCard({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: number | string;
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
    color: "#07152D",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 18,
    marginBottom: 25,
    padding: 24,
    borderRadius: 16,
    background: "#07152D",
    color: "#FFFFFF",
  },
  eyebrow: {
    color: "#F47719",
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 1.5,
    marginBottom: 9,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 29,
    fontWeight: 850,
    margin: "0 0 8px",
  },
  subtitle: {
    color: "#CBD5E1",
    fontSize: 13,
    lineHeight: 1.7,
    maxWidth: 650,
    margin: 0,
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: 15,
    marginBottom: 22,
  },
  statCard: {
    background: "#FFFFFF",
    border: "1px solid #E4EAF2",
    borderRadius: 13,
    padding: 20,
    boxShadow: "0 3px 12px rgba(7,21,45,0.035)",
  },
  accentCard: {
    background: "#FFF4E9",
    border: "1px solid #F8C89E",
  },
  statLabel: {
    fontSize: 12,
    color: "#718096",
    fontWeight: 650,
  },
  statValue: {
    color: "#07152D",
    fontSize: 28,
    fontWeight: 850,
    marginTop: 11,
  },
  primaryButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "12px 17px",
    minHeight: 42,
    border: 0,
    borderRadius: 9,
    background: "#F47719",
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: 800,
    cursor: "pointer",
    textDecoration: "none",
  },
  secondaryButton: {
    padding: "11px 16px",
    border: "1px solid #DCE3ED",
    borderRadius: 9,
    background: "#FFFFFF",
    color: "#34445C",
    fontSize: 12,
    fontWeight: 750,
    cursor: "pointer",
  },
  createCard: {
    padding: 23,
    border: "1px solid #E4EAF2",
    borderRadius: 14,
    background: "#FFFFFF",
    marginBottom: 22,
    boxShadow: "0 3px 12px rgba(7,21,45,0.035)",
  },
  sectionTitle: {
    color: "#07152D",
    fontSize: 16,
    fontWeight: 850,
    margin: 0,
  },
  cardDescription: {
    fontSize: 12,
    color: "#718096",
    margin: "8px 0 19px",
    lineHeight: 1.7,
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 270px), 1fr))",
    gap: 17,
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    minWidth: 0,
  },
  label: {
    fontSize: 12,
    color: "#34445C",
    fontWeight: 750,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 13px",
    minHeight: 44,
    border: "1px solid #DCE3ED",
    borderRadius: 9,
    background: "#FFFFFF",
    color: "#07152D",
    fontSize: 13,
    outlineColor: "#F47719",
  },
  formActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 10,
    flexWrap: "wrap",
    marginTop: 22,
    paddingTop: 17,
    borderTop: "1px solid #EDF0F5",
  },
  filters: {
    display: "flex",
    flexWrap: "wrap",
    gap: 11,
    marginBottom: 18,
    padding: 15,
    border: "1px solid #E4EAF2",
    borderRadius: 12,
    background: "#FFFFFF",
  },
  searchInput: {
    flex: "1 1 280px",
    minWidth: 0,
    padding: "12px 13px",
    border: "1px solid #DCE3ED",
    borderRadius: 9,
    fontSize: 12,
    color: "#07152D",
    background: "#FFFFFF",
    outlineColor: "#F47719",
  },
  filterSelect: {
    minWidth: 170,
    padding: "11px 12px",
    border: "1px solid #DCE3ED",
    borderRadius: 9,
    fontSize: 12,
    color: "#07152D",
    background: "#FFFFFF",
    outlineColor: "#F47719",
  },
  tableCard: {
    background: "#FFFFFF",
    border: "1px solid #E4EAF2",
    borderRadius: 14,
    overflow: "hidden",
    boxShadow: "0 3px 12px rgba(7,21,45,0.035)",
  },
  tableHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
    padding: "18px 20px",
    borderBottom: "1px solid #EDF0F5",
  },
  muted: {
    fontSize: 11,
    color: "#8792A3",
  },
  tableWrap: {
    width: "100%",
    overflowX: "auto",
  },
  table: {
    width: "100%",
    minWidth: 850,
    borderCollapse: "collapse",
    textAlign: "left",
    fontSize: 12,
  },
  th: {
    padding: "14px 15px",
    background: "#F8FAFD",
    color: "#718096",
    fontSize: 10,
    fontWeight: 850,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    borderBottom: "1px solid #E4EAF2",
    whiteSpace: "nowrap",
  },
  td: {
    padding: "15px",
    borderBottom: "1px solid #EDF0F5",
    color: "#34445C",
    verticalAlign: "top",
  },
  small: {
    fontSize: 10,
    color: "#8792A3",
    marginTop: 5,
  },
  lastMessage: {
    fontSize: 11,
    color: "#718096",
    marginTop: 7,
    maxWidth: 260,
    whiteSpace: "normal",
    lineHeight: 1.6,
  },
  badge: {
    display: "inline-block",
    padding: "6px 9px",
    borderRadius: 20,
    fontSize: 10,
    fontWeight: 800,
    whiteSpace: "nowrap",
  },
  viewLink: {
    display: "inline-block",
    padding: "7px 10px",
    borderRadius: 7,
    color: "#B9580B",
    background: "#FFF2E5",
    fontWeight: 800,
    textDecoration: "none",
    fontSize: 11,
  },
  empty: {
    padding: 42,
    textAlign: "center",
    color: "#718096",
    fontSize: 12,
    lineHeight: 1.7,
  },
  emptyIcon: {
    display: "grid",
    placeItems: "center",
    width: 46,
    height: 46,
    borderRadius: 14,
    background: "#FFF0E2",
    color: "#F47719",
    fontSize: 24,
    fontWeight: 800,
    margin: "0 auto 14px",
  },
  error: {
    padding: 13,
    border: "1px solid #F0C3C3",
    background: "#FFF0F0",
    color: "#B42318",
    borderRadius: 9,
    fontSize: 12,
    marginBottom: 15,
  },
  success: {
    padding: 13,
    border: "1px solid #BFE5CD",
    background: "#EDFBF2",
    color: "#237A43",
    borderRadius: 9,
    fontSize: 12,
    marginBottom: 15,
  },
  footerNote: {
    color: "#8792A3",
    fontSize: 11,
    lineHeight: 1.7,
    marginTop: 18,
  },
};
