// "use client";

// import Link from "next/link";
// import { FormEvent, useEffect, useMemo, useState } from "react";
// import {
//   addDoc,
//   collection,
//   deleteDoc,
//   doc,
//   onSnapshot,
//   query,
//   serverTimestamp,
//   updateDoc,
//   where,
// } from "firebase/firestore";
// import { db } from "@/lib/firebase/config";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

// type ServiceOption = {
//   id: string;
//   name: string;
//   durationMinutes: number;
// };

// type AvailabilityRecord = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   inventoryType: string;
//   serviceId: string;
//   serviceName: string;
//   date: string;
//   startTime: string;
//   endTime: string;
//   capacity: number;
//   bookedCount: number;
//   isAvailable: boolean;
//   notes: string;
// };

// const today = new Date().toISOString().slice(0, 10);

// const initialForm = {
//   serviceId: "",
//   date: today,
//   startTime: "09:00",
//   endTime: "10:00",
//   capacity: "1",
//   isAvailable: true,
//   notes: "",
// };

// export default function HomeServicesAvailabilityPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [services, setServices] = useState<ServiceOption[]>([]);
//   const [records, setRecords] = useState<AvailabilityRecord[]>([]);
//   const [form, setForm] = useState(initialForm);
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [formOpen, setFormOpen] = useState(false);
//   const [search, setSearch] = useState("");
//   const [dateFilter, setDateFilter] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     const servicesQuery = query(
//       collection(db, "vendor_catalogs"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid),
//       where("catalogType", "==", "HOME_SERVICE")
//     );

//     const availabilityQuery = query(
//       collection(db, "vendor_inventory"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid),
//       where("inventoryType", "==", "HOME_SERVICE_AVAILABILITY")
//     );

//     const unsubscribeServices = onSnapshot(
//       servicesQuery,
//       (snapshot) => {
//         setServices(
//           snapshot.docs.map((item) => ({
//             id: item.id,
//             name: String(item.data().name ?? "Unnamed service"),
//             durationMinutes: Number(item.data().durationMinutes ?? 60),
//           }))
//         );
//       },
//       () => setError("Unable to load services.")
//     );

//     const unsubscribeAvailability = onSnapshot(
//       availabilityQuery,
//       (snapshot) => {
//         setRecords(
//           snapshot.docs.map((item) => {
//             const data = item.data();

//             return {
//               id: item.id,
//               applicationId: String(data.applicationId ?? ""),
//               ownerUid: String(data.ownerUid ?? ""),
//               inventoryType: String(data.inventoryType ?? ""),
//               serviceId: String(data.serviceId ?? ""),
//               serviceName: String(data.serviceName ?? ""),
//               date: String(data.date ?? ""),
//               startTime: String(data.startTime ?? ""),
//               endTime: String(data.endTime ?? ""),
//               capacity: Number(data.capacity ?? 1),
//               bookedCount: Number(data.bookedCount ?? 0),
//               isAvailable: data.isAvailable === true,
//               notes: String(data.notes ?? ""),
//             };
//           })
//         );
//         setLoading(false);
//       },
//       () => {
//         setError("Unable to load availability records.");
//         setLoading(false);
//       }
//     );

//     return () => {
//       unsubscribeServices();
//       unsubscribeAvailability();
//     };
//   }, [user?.uid, applicationId]);

//   const filteredRecords = useMemo(() => {
//     const term = search.trim().toLowerCase();

//     return [...records]
//       .filter((record) => {
//         const matchesSearch =
//           !term ||
//           record.serviceName.toLowerCase().includes(term) ||
//           record.notes.toLowerCase().includes(term);

//         const matchesDate = !dateFilter || record.date === dateFilter;

//         return matchesSearch && matchesDate;
//       })
//       .sort((a, b) =>
//         `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)
//       );
//   }, [records, search, dateFilter]);

//   function resetForm() {
//     setForm(initialForm);
//     setEditingId(null);
//     setFormOpen(false);
//   }

//   function editRecord(record: AvailabilityRecord) {
//     setForm({
//       serviceId: record.serviceId,
//       date: record.date,
//       startTime: record.startTime,
//       endTime: record.endTime,
//       capacity: String(record.capacity),
//       isAvailable: record.isAvailable,
//       notes: record.notes,
//     });
//     setEditingId(record.id);
//     setFormOpen(true);
//     setError("");
//     setSuccess("");
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   }

//   async function handleSubmit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     setError("");
//     setSuccess("");

//     if (!user?.uid || !applicationId) {
//       setError("Your vendor application could not be identified.");
//       return;
//     }

//     const service = services.find((item) => item.id === form.serviceId);
//     const capacity = Number(form.capacity);

//     if (!service) {
//       setError("Select a service belonging to your application.");
//       return;
//     }

//     if (!form.date || !form.startTime || !form.endTime) {
//       setError("Select a date, start time, and end time.");
//       return;
//     }

//     if (form.endTime <= form.startTime) {
//       setError("End time must be later than start time.");
//       return;
//     }

//     if (!Number.isInteger(capacity) || capacity < 1) {
//       setError("Capacity must be a positive whole number.");
//       return;
//     }

//     const duplicate = records.find(
//       (record) =>
//         record.id !== editingId &&
//         record.serviceId === form.serviceId &&
//         record.date === form.date &&
//         record.startTime === form.startTime
//     );

//     if (duplicate) {
//       setError(
//         "A slot already exists for this service, date, and start time. Edit the existing slot instead."
//       );
//       return;
//     }

//     const overlapping = records.find((record) => {
//       if (
//         record.id === editingId ||
//         record.serviceId !== form.serviceId ||
//         record.date !== form.date
//       ) {
//         return false;
//       }

//       return (
//         form.startTime < record.endTime &&
//         form.endTime > record.startTime
//       );
//     });

//     if (overlapping) {
//       setError(
//         `This time overlaps with an existing slot (${overlapping.startTime}–${overlapping.endTime}).`
//       );
//       return;
//     }

//     if (editingId) {
//       const existing = records.find((item) => item.id === editingId);

//       if (
//         !existing ||
//         existing.ownerUid !== user.uid ||
//         existing.applicationId !== applicationId
//       ) {
//         setError("You do not have permission to edit this record.");
//         return;
//       }

//       if (existing.bookedCount > capacity) {
//         setError(
//           `Capacity cannot be lower than the existing booked count (${existing.bookedCount}).`
//         );
//         return;
//       }
//     }

//     setSaving(true);

//     const payload = {
//       applicationId,
//       ownerUid: user.uid,
//       inventoryType: "HOME_SERVICE_AVAILABILITY",
//       serviceId: service.id,
//       serviceName: service.name,
//       date: form.date,
//       startTime: form.startTime,
//       endTime: form.endTime,
//       capacity,
//       isAvailable: form.isAvailable,
//       notes: form.notes.trim(),
//       updatedAt: serverTimestamp(),
//     };

//     try {
//       if (editingId) {
//         await updateDoc(doc(db, "vendor_inventory", editingId), payload);
//         setSuccess("Availability slot updated.");
//       } else {
//         await addDoc(collection(db, "vendor_inventory"), {
//           ...payload,
//           bookedCount: 0,
//           createdAt: serverTimestamp(),
//           createdBy: user.uid,
//         });
//         setSuccess("Availability slot created.");
//       }

//       resetForm();
//     } catch (err) {
//       setError(
//         err instanceof Error
//           ? err.message
//           : "Unable to save the availability slot."
//       );
//     } finally {
//       setSaving(false);
//     }
//   }

//   async function toggleAvailability(record: AvailabilityRecord) {
//     if (!user?.uid || !applicationId) return;

//     if (
//       record.ownerUid !== user.uid ||
//       record.applicationId !== applicationId
//     ) {
//       setError("You do not have permission to update this slot.");
//       return;
//     }

//     setError("");
//     setSuccess("");

//     try {
//       await updateDoc(doc(db, "vendor_inventory", record.id), {
//         isAvailable: !record.isAvailable,
//         updatedAt: serverTimestamp(),
//       });

//       setSuccess(
//         record.isAvailable ? "Slot marked unavailable." : "Slot marked available."
//       );
//     } catch {
//       setError("Unable to update the slot.");
//     }
//   }

//   async function deleteRecord(record: AvailabilityRecord) {
//     if (!window.confirm("Delete this availability slot?")) return;
//     if (!user?.uid || !applicationId) return;

//     setError("");
//     setSuccess("");

//     try {
//       const existing = records.find(
//         (item) =>
//           item.id === record.id &&
//           item.ownerUid === user.uid &&
//           item.applicationId === applicationId
//       );

//       if (!existing) {
//         throw new Error("Availability slot not found.");
//       }

//       if (existing.bookedCount > 0) {
//         throw new Error(
//           "This slot has recorded bookings. Mark it unavailable instead of deleting it."
//         );
//       }

//       await deleteDoc(doc(db, "vendor_inventory", record.id));
//       setSuccess("Availability slot deleted.");
//     } catch (err) {
//       setError(
//         err instanceof Error ? err.message : "Unable to delete the slot."
//       );
//     }
//   }

//   return (
//     <main style={styles.page}>
//       <header style={styles.header}>
//         <div>
//           <Link href="/home-services" style={styles.backLink}>
//             ← Home Services dashboard
//           </Link>
//           <div style={styles.eyebrow}>HOME SERVICES</div>
//           <h1 style={styles.title}>Availability</h1>
//           <p style={styles.subtitle}>
//             Set service dates, working hours, and the number of appointments
//             you can accommodate.
//           </p>
//         </div>

//         <button
//           type="button"
//           style={styles.primaryButton}
//           disabled={services.length === 0}
//           onClick={() => {
//             resetForm();
//             setForm({
//               ...initialForm,
//               serviceId: services[0]?.id ?? "",
//             });
//             setFormOpen(true);
//           }}
//         >
//           + Add time slot
//         </button>
//       </header>

//       {error && <div style={styles.error}>{error}</div>}
//       {success && <div style={styles.success}>{success}</div>}

//       {services.length === 0 && !loading && (
//         <div style={styles.notice}>
//           Create a service before adding availability.{" "}
//           <Link href="/home-services/services" style={styles.inlineLink}>
//             Manage services
//           </Link>
//         </div>
//       )}

//       {formOpen && (
//         <form onSubmit={handleSubmit} style={styles.formCard}>
//           <div style={styles.formHeader}>
//             <div>
//               <h2 style={styles.formTitle}>
//                 {editingId ? "Edit time slot" : "Create time slot"}
//               </h2>
//               <p style={styles.formSubtitle}>
//                 Use a separate slot for each working period.
//               </p>
//             </div>
//             <button
//               type="button"
//               style={styles.secondaryButton}
//               onClick={resetForm}
//             >
//               Close
//             </button>
//           </div>

//           <div style={styles.formGrid}>
//             <label style={styles.label}>
//               Service *
//               <select
//                 required
//                 value={form.serviceId}
//                 onChange={(event) =>
//                   setForm({ ...form, serviceId: event.target.value })
//                 }
//                 style={styles.input}
//               >
//                 <option value="">Select service</option>
//                 {services.map((service) => (
//                   <option key={service.id} value={service.id}>
//                     {service.name}
//                   </option>
//                 ))}
//               </select>
//             </label>

//             <label style={styles.label}>
//               Date *
//               <input
//                 required
//                 type="date"
//                 min={today}
//                 value={form.date}
//                 onChange={(event) =>
//                   setForm({ ...form, date: event.target.value })
//                 }
//                 style={styles.input}
//               />
//             </label>

//             <label style={styles.label}>
//               Start time *
//               <input
//                 required
//                 type="time"
//                 value={form.startTime}
//                 onChange={(event) =>
//                   setForm({ ...form, startTime: event.target.value })
//                 }
//                 style={styles.input}
//               />
//             </label>

//             <label style={styles.label}>
//               End time *
//               <input
//                 required
//                 type="time"
//                 value={form.endTime}
//                 onChange={(event) =>
//                   setForm({ ...form, endTime: event.target.value })
//                 }
//                 style={styles.input}
//               />
//             </label>

//             <label style={styles.label}>
//               Appointment capacity *
//               <input
//                 required
//                 type="number"
//                 min="1"
//                 step="1"
//                 value={form.capacity}
//                 onChange={(event) =>
//                   setForm({ ...form, capacity: event.target.value })
//                 }
//                 style={styles.input}
//               />
//             </label>

//             <label style={styles.label}>
//               Notes
//               <input
//                 maxLength={300}
//                 value={form.notes}
//                 onChange={(event) =>
//                   setForm({ ...form, notes: event.target.value })
//                 }
//                 placeholder="Optional instructions"
//                 style={styles.input}
//               />
//             </label>

//             <label style={styles.checkboxLabel}>
//               <input
//                 type="checkbox"
//                 checked={form.isAvailable}
//                 onChange={(event) =>
//                   setForm({ ...form, isAvailable: event.target.checked })
//                 }
//               />
//               Accept appointments for this slot
//             </label>
//           </div>

//           <div style={styles.formActions}>
//             <button
//               type="button"
//               style={styles.secondaryButton}
//               onClick={resetForm}
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               disabled={saving}
//               style={styles.primaryButton}
//             >
//               {saving ? "Saving..." : editingId ? "Save changes" : "Save slot"}
//             </button>
//           </div>
//         </form>
//       )}

//       <section style={styles.toolbar}>
//         <input
//           value={search}
//           onChange={(event) => setSearch(event.target.value)}
//           placeholder="Search services or notes..."
//           style={styles.search}
//         />

//         <input
//           type="date"
//           value={dateFilter}
//           onChange={(event) => setDateFilter(event.target.value)}
//           style={styles.filter}
//         />

//         <button
//           type="button"
//           style={styles.secondaryButton}
//           onClick={() => {
//             setSearch("");
//             setDateFilter("");
//           }}
//         >
//           Clear filters
//         </button>
//       </section>

//       {loading ? (
//         <div style={styles.empty}>Loading availability...</div>
//       ) : filteredRecords.length === 0 ? (
//         <div style={styles.empty}>
//           <div style={styles.emptyIcon}>▦</div>
//           <h3 style={{ margin: "0 0 7px" }}>No availability slots</h3>
//           <p style={{ margin: 0 }}>
//             Add working dates and time slots for your services.
//           </p>
//         </div>
//       ) : (
//         <div style={styles.tableWrap}>
//           <table style={styles.table}>
//             <thead>
//               <tr>
//                 <th style={styles.th}>Service</th>
//                 <th style={styles.th}>Date</th>
//                 <th style={styles.th}>Time</th>
//                 <th style={styles.th}>Capacity</th>
//                 <th style={styles.th}>Status</th>
//                 <th style={styles.th}>Notes</th>
//                 <th style={styles.th}>Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {filteredRecords.map((record) => (
//                 <tr key={record.id}>
//                   <td style={styles.td}>
//                     <strong>{record.serviceName}</strong>
//                   </td>
//                   <td style={styles.td}>{record.date}</td>
//                   <td style={styles.td}>
//                     {record.startTime}–{record.endTime}
//                   </td>
//                   <td style={styles.td}>
//                     {record.bookedCount} / {record.capacity} booked
//                   </td>
//                   <td style={styles.td}>
//                     <span
//                       style={{
//                         ...styles.badge,
//                         ...(record.isAvailable
//                           ? styles.availableBadge
//                           : styles.unavailableBadge),
//                       }}
//                     >
//                       {record.isAvailable ? "AVAILABLE" : "UNAVAILABLE"}
//                     </span>
//                   </td>
//                   <td style={styles.td}>{record.notes || "—"}</td>
//                   <td style={styles.td}>
//                     <div style={styles.rowActions}>
//                       <button
//                         type="button"
//                         style={styles.secondaryButton}
//                         onClick={() => editRecord(record)}
//                       >
//                         Edit
//                       </button>
//                       <button
//                         type="button"
//                         style={styles.secondaryButton}
//                         onClick={() => void toggleAvailability(record)}
//                       >
//                         {record.isAvailable ? "Close slot" : "Open slot"}
//                       </button>
//                       <button
//                         type="button"
//                         style={styles.deleteButton}
//                         onClick={() => void deleteRecord(record)}
//                       >
//                         Delete
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </main>
//   );
// }

// const styles: Record<string, React.CSSProperties> = {
//   page: { padding: 28, minHeight: "100%", background: "#FFFDFC", color: "#292929" },
//   header: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 24 },
//   backLink: { display: "inline-block", color: "#E96C12", textDecoration: "none", fontSize: 12, fontWeight: 700, marginBottom: 14 },
//   eyebrow: { fontSize: 11, fontWeight: 800, letterSpacing: 1.3, color: "#E96C12" },
//   title: { margin: "7px 0", fontSize: 28, fontWeight: 800 },
//   subtitle: { color: "#777", fontSize: 13, lineHeight: 1.6, margin: 0, maxWidth: 650 },
//   primaryButton: { border: 0, borderRadius: 9, background: "#F07818", color: "#fff", padding: "11px 16px", fontWeight: 700, fontSize: 13, cursor: "pointer" },
//   secondaryButton: { border: "1px solid #E8DCD0", borderRadius: 8, background: "#fff", color: "#51473F", padding: "9px 12px", fontWeight: 700, fontSize: 12, cursor: "pointer" },
//   deleteButton: { border: "1px solid #F2C8C4", borderRadius: 8, background: "#FFF5F4", color: "#B42318", padding: "9px 12px", fontWeight: 700, fontSize: 12, cursor: "pointer" },
//   error: { padding: 12, borderRadius: 9, color: "#B42318", background: "#FFF0F0", marginBottom: 14, fontSize: 13 },
//   success: { padding: 12, borderRadius: 9, color: "#237A43", background: "#EDFFF3", marginBottom: 14, fontSize: 13 },
//   notice: { background: "#FFF4E8", border: "1px solid #F9D8B6", color: "#8D4A0B", padding: 14, borderRadius: 10, marginBottom: 16, fontSize: 13 },
//   inlineLink: { color: "#B9580B", fontWeight: 800 },
//   formCard: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 15, padding: 22, marginBottom: 24 },
//   formHeader: { display: "flex", justifyContent: "space-between", gap: 12, alignItems: "start", marginBottom: 20 },
//   formTitle: { margin: 0, fontSize: 19, fontWeight: 800 },
//   formSubtitle: { color: "#888", margin: "6px 0 0", fontSize: 12 },
//   formGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 16 },
//   label: { display: "flex", flexDirection: "column", gap: 7, fontSize: 12, fontWeight: 700, color: "#51473F" },
//   input: { width: "100%", boxSizing: "border-box", padding: "11px 12px", border: "1px solid #E5DCD3", borderRadius: 8, outlineColor: "#F07818", color: "#292929", background: "#fff", fontSize: 13 },
//   checkboxLabel: { display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#51473F" },
//   formActions: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24 },
//   toolbar: { display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 18 },
//   search: { flex: "1 1 250px", padding: "11px 13px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 13, minWidth: 0, background: "#fff" },
//   filter: { padding: "11px 13px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 13, background: "#fff" },
//   empty: { textAlign: "center", padding: 45, border: "1px dashed #E5D7CA", borderRadius: 14, background: "#fff", color: "#777" },
//   emptyIcon: { fontSize: 36, color: "#F07818", marginBottom: 10 },
//   tableWrap: { overflowX: "auto", border: "1px solid #F0E8E0", borderRadius: 13, background: "#fff" },
//   table: { width: "100%", borderCollapse: "collapse", minWidth: 1050 },
//   th: { background: "#FFF7F0", color: "#6F6258", padding: 13, textAlign: "left", fontSize: 12, whiteSpace: "nowrap" },
//   td: { borderTop: "1px solid #F3ECE5", padding: 13, fontSize: 12, verticalAlign: "top" },
//   badge: { fontSize: 10, fontWeight: 800, padding: "6px 9px", borderRadius: 20, whiteSpace: "nowrap" },
//   availableBadge: { background: "#E9F9EE", color: "#237A43" },
//   unavailableBadge: { background: "#FFF0F0", color: "#B42318" },
//   rowActions: { display: "flex", gap: 7, flexWrap: "wrap" },
// };



















"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type ServiceOption = {
  id: string;
  name: string;
  durationMinutes: number;
};

type AvailabilityRecord = {
  id: string;
  applicationId: string;
  ownerUid: string;
  inventoryType: string;
  serviceId: string;
  serviceName: string;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  isAvailable: boolean;
  notes: string;
};

const today = new Date().toISOString().slice(0, 10);

const initialForm = {
  serviceId: "",
  date: today,
  startTime: "09:00",
  endTime: "10:00",
  capacity: "1",
  isAvailable: true,
  notes: "",
};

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

export default function HomeServicesAvailabilityPage() {
  const { user, applicationId } = useVendorDashboard();

  const [services, setServices] = useState<ServiceOption[]>([]);
  const [records, setRecords] = useState<AvailabilityRecord[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    const servicesQuery = query(
      collection(db, "home_service_items"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    const availabilityQuery = query(
      collection(db, "home_service_inventory"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    const unsubscribeServices = onSnapshot(
      servicesQuery,
      (snapshot) => {
        setServices(
          snapshot.docs.map((item) => ({
            id: item.id,
            name: String(item.data().name ?? "Unnamed service"),
            durationMinutes: Number(item.data().durationMinutes ?? 60),
          }))
        );
      },
      () => setError("Unable to load services.")
    );

    const unsubscribeAvailability = onSnapshot(
      availabilityQuery,
      (snapshot) => {
        setRecords(
          snapshot.docs.map((item) => {
            const data = item.data();

            return {
              id: item.id,
              applicationId: String(data.applicationId ?? ""),
              ownerUid: String(data.ownerUid ?? ""),
              inventoryType: String(data.inventoryType ?? ""),
              serviceId: String(data.serviceId ?? ""),
              serviceName: String(data.serviceName ?? ""),
              date: String(data.date ?? ""),
              startTime: String(data.startTime ?? ""),
              endTime: String(data.endTime ?? ""),
              capacity: Number(data.capacity ?? 1),
              bookedCount: Number(data.bookedCount ?? 0),
              isAvailable: data.isAvailable === true,
              notes: String(data.notes ?? ""),
            };
          })
        );
        setLoading(false);
      },
      () => {
        setError("Unable to load availability records.");
        setLoading(false);
      }
    );

    return () => {
      unsubscribeServices();
      unsubscribeAvailability();
    };
  }, [user?.uid, applicationId]);

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();

    return [...records]
      .filter((record) => {
        const matchesSearch =
          !term ||
          record.serviceName.toLowerCase().includes(term) ||
          record.notes.toLowerCase().includes(term);

        const matchesDate = !dateFilter || record.date === dateFilter;

        return matchesSearch && matchesDate;
      })
      .sort((a, b) =>
        `${a.date} ${a.startTime}`.localeCompare(
          `${b.date} ${b.startTime}`
        )
      );
  }, [records, search, dateFilter]);

  const availableCount = records.filter(
    (record) => record.isAvailable
  ).length;

  const unavailableCount = records.filter(
    (record) => !record.isAvailable
  ).length;

  const totalCapacity = records.reduce(
    (sum, record) => sum + record.capacity,
    0
  );

  const totalBooked = records.reduce(
    (sum, record) => sum + record.bookedCount,
    0
  );

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
    setFormOpen(false);
  }

  function editRecord(record: AvailabilityRecord) {
    setForm({
      serviceId: record.serviceId,
      date: record.date,
      startTime: record.startTime,
      endTime: record.endTime,
      capacity: String(record.capacity),
      isAvailable: record.isAvailable,
      notes: record.notes,
    });

    setEditingId(record.id);
    setFormOpen(true);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!user?.uid || !applicationId) {
      setError("Your vendor application could not be identified.");
      return;
    }

    const service = services.find((item) => item.id === form.serviceId);
    const capacity = Number(form.capacity);

    if (!service) {
      setError("Select a service belonging to your application.");
      return;
    }

    if (!form.date || !form.startTime || !form.endTime) {
      setError("Select a date, start time, and end time.");
      return;
    }

    if (form.endTime <= form.startTime) {
      setError("End time must be later than start time.");
      return;
    }

    if (!Number.isInteger(capacity) || capacity < 1) {
      setError("Capacity must be a positive whole number.");
      return;
    }

    const duplicate = records.find(
      (record) =>
        record.id !== editingId &&
        record.serviceId === form.serviceId &&
        record.date === form.date &&
        record.startTime === form.startTime
    );

    if (duplicate) {
      setError(
        "A slot already exists for this service, date, and start time. Edit the existing slot instead."
      );
      return;
    }

    const overlapping = records.find((record) => {
      if (
        record.id === editingId ||
        record.serviceId !== form.serviceId ||
        record.date !== form.date
      ) {
        return false;
      }

      return (
        form.startTime < record.endTime &&
        form.endTime > record.startTime
      );
    });

    if (overlapping) {
      setError(
        `This time overlaps with an existing slot (${overlapping.startTime}–${overlapping.endTime}).`
      );
      return;
    }

    if (editingId) {
      const existing = records.find((item) => item.id === editingId);

      if (
        !existing ||
        existing.ownerUid !== user.uid ||
        existing.applicationId !== applicationId
      ) {
        setError("You do not have permission to edit this record.");
        return;
      }

      if (existing.bookedCount > capacity) {
        setError(
          `Capacity cannot be lower than the existing booked count (${existing.bookedCount}).`
        );
        return;
      }
    }

    setSaving(true);

    const payload = {
      applicationId,
      ownerUid: user.uid,
      serviceId: service.id,
      serviceName: service.name,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      capacity,
      isAvailable: form.isAvailable,
      notes: form.notes.trim(),
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingId) {
        await updateDoc(
          doc(db, "home_service_inventory", editingId),
          payload
        );
        setSuccess("Availability slot updated.");
      } else {
        await addDoc(collection(db, "home_service_inventory"), {
          ...payload,
          bookedCount: 0,
          createdAt: serverTimestamp(),
          createdBy: user.uid,
        });
        setSuccess("Availability slot created.");
      }

      resetForm();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save the availability slot."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailability(record: AvailabilityRecord) {
    if (!user?.uid || !applicationId) return;

    if (
      record.ownerUid !== user.uid ||
      record.applicationId !== applicationId
    ) {
      setError("You do not have permission to update this slot.");
      return;
    }

    setError("");
    setSuccess("");

    try {
      await updateDoc(doc(db, "home_service_inventory", record.id), {
        isAvailable: !record.isAvailable,
        updatedAt: serverTimestamp(),
      });

      setSuccess(
        record.isAvailable
          ? "Slot marked unavailable."
          : "Slot marked available."
      );
    } catch {
      setError("Unable to update the slot.");
    }
  }

  async function deleteRecord(record: AvailabilityRecord) {
    if (!window.confirm("Delete this availability slot?")) return;
    if (!user?.uid || !applicationId) return;

    setError("");
    setSuccess("");

    try {
      const existing = records.find(
        (item) =>
          item.id === record.id &&
          item.ownerUid === user.uid &&
          item.applicationId === applicationId
      );

      if (!existing) {
        throw new Error("Availability slot not found.");
      }

      if (existing.bookedCount > 0) {
        throw new Error(
          "This slot has recorded bookings. Mark it unavailable instead of deleting it."
        );
      }

      await deleteDoc(doc(db, "home_service_inventory", record.id));
      setSuccess("Availability slot deleted.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete the slot."
      );
    }
  }

  return (
    <main className="availability-page">
      <style jsx>{`
        .availability-page {
          min-height: 100%;
          padding: 28px;
          color: #17243b;
          background: #f5f7fb;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 18px;
          margin-bottom: 22px;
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
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        h1 {
          margin: 0;
          color: #07152d;
          font-size: clamp(25px, 4vw, 32px);
          font-weight: 850;
        }

        .subtitle {
          margin: 8px 0 0;
          max-width: 650px;
          color: #738096;
          font-size: 13px;
          line-height: 1.6;
        }

        .primary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 42px;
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

        .primary-button:disabled {
          cursor: not-allowed;
          opacity: 0.55;
        }

        .secondary-button,
        .delete-button {
          padding: 9px 12px;
          border: 1px solid #dfe5ee;
          border-radius: 8px;
          color: #42516a;
          background: #fff;
          font-size: 11px;
          font-weight: 750;
          cursor: pointer;
        }

        .secondary-button:hover {
          border-color: #f47719;
          color: #d96512;
        }

        .delete-button {
          border-color: #f2c8c4;
          color: #b42318;
          background: #fff5f4;
        }

        .message {
          margin-bottom: 15px;
          padding: 12px 14px;
          border-radius: 9px;
          font-size: 12px;
          line-height: 1.6;
        }

        .error {
          border: 1px solid #f0c3c3;
          color: #992525;
          background: #fff0f0;
        }

        .success {
          border: 1px solid #bfe5cd;
          color: #216c3f;
          background: #edfbf2;
        }

        .notice {
          margin-bottom: 18px;
          padding: 14px;
          border: 1px solid #f5d5b7;
          border-radius: 10px;
          color: #8d4a0b;
          background: #fff6ec;
          font-size: 12px;
        }

        .inline-link {
          color: #c35d10;
          font-weight: 800;
        }

        .hero {
          position: relative;
          overflow: hidden;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 18px;
          margin-bottom: 22px;
          padding: 24px 27px;
          border-radius: 15px;
          color: #fff;
          background: linear-gradient(115deg, #07152d, #12335c);
        }

        .hero-content {
          position: relative;
          z-index: 1;
        }

        .hero-label {
          margin: 0 0 8px;
          color: #ffb16f;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .hero h2 {
          margin: 0;
          font-size: clamp(19px, 3vw, 24px);
          font-weight: 850;
        }

        .hero p:last-child {
          margin: 8px 0 0;
          color: #c7d4e5;
          font-size: 12px;
          line-height: 1.6;
        }

        .hero-icon {
          display: grid;
          width: 58px;
          height: 58px;
          flex-shrink: 0;
          place-items: center;
          border: 1px solid rgba(255,255,255,.2);
          border-radius: 15px;
          color: #ff9b4c;
          background: rgba(255,255,255,.09);
          font-size: 27px;
        }

        .stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 22px;
        }

        .stat-card {
          min-width: 0;
          padding: 17px;
          border: 1px solid #e6ebf2;
          border-radius: 12px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(7,21,45,.025);
        }

        .stat-label {
          color: #778398;
          font-size: 11px;
          font-weight: 650;
        }

        .stat-value {
          margin-top: 10px;
          color: #07152d;
          font-size: 26px;
          font-weight: 850;
        }

        .stat-hint {
          margin-top: 5px;
          color: #929cad;
          font-size: 10px;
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
          font-size: 10px;
        }

        .form-card {
          margin-bottom: 22px;
          padding: 21px;
          border: 1px solid #e6ebf2;
          border-radius: 13px;
          background: #fff;
          box-shadow: 0 3px 14px rgba(7,21,45,.025);
        }

        .form-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 20px;
        }

        .form-title {
          margin: 0;
          color: #07152d;
          font-size: 17px;
          font-weight: 850;
        }

        .form-subtitle {
          margin: 6px 0 0;
          color: #8792a4;
          font-size: 11px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }

        label {
          display: flex;
          flex-direction: column;
          gap: 7px;
          color: #42516a;
          font-size: 11px;
          font-weight: 750;
        }

        input,
        select {
          box-sizing: border-box;
          width: 100%;
          min-height: 42px;
          padding: 10px 11px;
          border: 1px solid #dfe5ee;
          border-radius: 8px;
          outline: none;
          color: #26364f;
          background: #fff;
          font-family: inherit;
          font-size: 12px;
        }

        input:focus,
        select:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244,119,25,.1);
        }

        .checkbox-label {
          display: flex;
          flex-direction: row;
          align-items: center;
          align-self: end;
          gap: 9px;
          min-height: 42px;
          color: #42516a;
          font-size: 11px;
          font-weight: 650;
        }

        .checkbox-label input {
          width: 16px;
          min-height: 16px;
          height: 16px;
          accent-color: #f47719;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 22px;
        }

        .toolbar-card {
          margin-bottom: 16px;
          padding: 17px;
          border: 1px solid #e6ebf2;
          border-radius: 12px;
          background: #fff;
        }

        .toolbar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
        }

        .search {
          flex: 1 1 250px;
          min-width: 0;
        }

        .filter {
          flex: 0 1 190px;
        }

        .table-card {
          overflow: hidden;
          border: 1px solid #e6ebf2;
          border-radius: 12px;
          background: #fff;
        }

        .table-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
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
          color: #8994a6;
          font-size: 10px;
        }

        .table-wrap {
          overflow-x: auto;
        }

        table {
          width: 100%;
          min-width: 1000px;
          border-collapse: collapse;
          text-align: left;
        }

        th,
        td {
          padding: 14px 13px;
          border-bottom: 1px solid #edf0f5;
          font-size: 12px;
          vertical-align: middle;
        }

        th {
          color: #748096;
          background: #f8fafd;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: .5px;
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

        .badge {
          display: inline-flex;
          padding: 5px 9px;
          border-radius: 999px;
          font-size: 10px;
          font-weight: 800;
          white-space: nowrap;
        }

        .available {
          color: #197447;
          background: #e8f7ef;
        }

        .unavailable {
          color: #b42318;
          background: #fff0f0;
        }

        .row-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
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
          font-size: 11px;
        }

        @media (max-width: 1050px) {
          .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .form-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .availability-page {
            padding: 17px;
          }

          .header {
            flex-direction: column;
          }

          .hero {
            padding: 20px;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .toolbar {
            align-items: stretch;
          }

          .search,
          .filter {
            flex: 1 1 100%;
          }

          .form-actions {
            flex-wrap: wrap;
          }
        }

        @media (max-width: 420px) {
          .availability-page {
            padding: 13px;
          }

          .stats {
            gap: 9px;
          }

          .stat-card {
            padding: 13px;
          }

          .stat-value {
            font-size: 22px;
          }

          .hero-icon {
            width: 45px;
            height: 45px;
            font-size: 21px;
          }

          .form-card {
            padding: 15px;
          }
        }
      `}</style>

      <header className="header">
        <div>
          <Link href="/home-services" className="back-link">
            ← Home Services Dashboard
          </Link>
          <p className="eyebrow">Home Services / Schedule</p>
          <h1>Availability</h1>
          <p className="subtitle">
            Manage service dates, working hours and appointment capacity.
            Keep your availability schedule organised in one place.
          </p>
        </div>

        <button
          type="button"
          className="primary-button"
          disabled={services.length === 0}
          onClick={() => {
            resetForm();
            setForm({
              ...initialForm,
              serviceId: services[0]?.id ?? "",
            });
            setFormOpen(true);
          }}
        >
          + Add time slot
        </button>
      </header>

      <section className="hero">
        <div className="hero-content">
          <p className="hero-label">Schedule Management</p>
          <h2>Manage your service hours.</h2>
          <p>
            Create time slots, control appointment capacity and manage
            availability for each service.
          </p>
        </div>
        <div className="hero-icon">◷</div>
      </section>

      {error && <div className="message error">{error}</div>}
      {success && <div className="message success">{success}</div>}

      {user && !applicationId && (
        <div className="notice">
          Your vendor application could not be identified.
        </div>
      )}

      {!user && (
        <div className="notice">
          Please sign in to manage availability.
        </div>
      )}

      {services.length === 0 && !loading && (
        <div className="notice">
          Create a service before adding availability.{" "}
          <Link href="/home-services/services" className="inline-link">
            Manage services
          </Link>
        </div>
      )}

      <div className="section-heading">
        <h2>Availability Overview</h2>
        <span>Summary of your time slots</span>
      </div>

      <section className="stats">
        <article className="stat-card">
          <div className="stat-label">Total time slots</div>
          <div className="stat-value">
            {loading ? "—" : records.length.toLocaleString("en-IN")}
          </div>
          <div className="stat-hint">All recorded slots</div>
        </article>

        <article className="stat-card">
          <div className="stat-label">Available slots</div>
          <div className="stat-value">
            {loading ? "—" : availableCount.toLocaleString("en-IN")}
          </div>
          <div className="stat-hint">Currently accepting appointments</div>
        </article>

        <article className="stat-card">
          <div className="stat-label">Unavailable slots</div>
          <div className="stat-value">
            {loading ? "—" : unavailableCount.toLocaleString("en-IN")}
          </div>
          <div className="stat-hint">Currently closed slots</div>
        </article>

        <article className="stat-card">
          <div className="stat-label">Bookings recorded</div>
          <div className="stat-value">
            {loading ? "—" : `${totalBooked} / ${totalCapacity}`}
          </div>
          <div className="stat-hint">Booked count against total capacity</div>
        </article>
      </section>

      {formOpen && (
        <form onSubmit={handleSubmit} className="form-card">
          <div className="form-header">
            <div>
              <h2 className="form-title">
                {editingId ? "Edit time slot" : "Create time slot"}
              </h2>
              <p className="form-subtitle">
                Add a working period for one of your services.
              </p>
            </div>

            <button
              type="button"
              className="secondary-button"
              onClick={resetForm}
            >
              Close
            </button>
          </div>

          <div className="form-grid">
            <label>
              Service *
              <select
                required
                value={form.serviceId}
                onChange={(e) =>
                  setForm({ ...form, serviceId: e.target.value })
                }
              >
                <option value="">Select service</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Date *
              <input
                required
                type="date"
                min={today}
                value={form.date}
                onChange={(e) =>
                  setForm({ ...form, date: e.target.value })
                }
              />
            </label>

            <label>
              Start time *
              <input
                required
                type="time"
                value={form.startTime}
                onChange={(e) =>
                  setForm({ ...form, startTime: e.target.value })
                }
              />
            </label>

            <label>
              End time *
              <input
                required
                type="time"
                value={form.endTime}
                onChange={(e) =>
                  setForm({ ...form, endTime: e.target.value })
                }
              />
            </label>

            <label>
              Appointment capacity *
              <input
                required
                type="number"
                min="1"
                step="1"
                value={form.capacity}
                onChange={(e) =>
                  setForm({ ...form, capacity: e.target.value })
                }
              />
            </label>

            <label>
              Notes
              <input
                maxLength={300}
                value={form.notes}
                onChange={(e) =>
                  setForm({ ...form, notes: e.target.value })
                }
                placeholder="Optional instructions"
              />
            </label>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) =>
                  setForm({ ...form, isAvailable: e.target.checked })
                }
              />
              Accept appointments for this slot
            </label>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={resetForm}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="primary-button"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save changes"
                  : "Save slot"}
            </button>
          </div>
        </form>
      )}

      <section className="toolbar-card">
        <div className="section-heading">
          <h2>Find Time Slots</h2>
          <span>Search by service or date</span>
        </div>

        <div className="toolbar">
          <input
            className="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services or notes..."
            aria-label="Search services or notes"
          />

          <input
            className="filter"
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by date"
          />

          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setSearch("");
              setDateFilter("");
            }}
          >
            Clear filters
          </button>
        </div>
      </section>

      <section className="table-card">
        <div className="table-header">
          <h2>Availability Records</h2>
          <span className="result-count">
            {loading ? "Loading..." : `${filteredRecords.length} results`}
          </span>
        </div>

        {loading ? (
          <div className="empty">
            <div className="empty-icon">◷</div>
            <h3>Loading availability</h3>
            <p>Please wait while your records are fetched.</p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">▦</div>
            <h3>No availability slots found</h3>
            <p>Add working dates and time slots for your services.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th>Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <strong>{record.serviceName}</strong>
                    </td>

                    <td>{formatDate(record.date)}</td>

                    <td>
                      {record.startTime} – {record.endTime}
                    </td>

                    <td>
                      {record.bookedCount} / {record.capacity} booked
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          record.isAvailable ? "available" : "unavailable"
                        }`}
                      >
                        {record.isAvailable ? "AVAILABLE" : "UNAVAILABLE"}
                      </span>
                    </td>

                    <td>{record.notes || "—"}</td>

                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => editRecord(record)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => void toggleAvailability(record)}
                        >
                          {record.isAvailable ? "Close slot" : "Open slot"}
                        </button>

                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => void deleteRecord(record)}
                        >
                          Delete
                        </button>
                      </div>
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
