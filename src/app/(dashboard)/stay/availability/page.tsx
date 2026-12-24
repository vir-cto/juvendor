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

// type PropertyOption = {
//   id: string;
//   name: string;
//   roomCount: number;
//   isActive: boolean;
// };

// type AvailabilityRecord = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   inventoryType: string;
//   propertyId: string;
//   propertyName: string;
//   date: string;
//   totalRooms: number;
//   availableRooms: number;
//   pricePerNight: number;
//   minimumStay: number;
//   isAvailable: boolean;
//   notes: string;
// };

// const today = new Date().toISOString().slice(0, 10);

// const initialForm = {
//   propertyId: "",
//   date: today,
//   totalRooms: "1",
//   availableRooms: "1",
//   pricePerNight: "",
//   minimumStay: "1",
//   isAvailable: true,
//   notes: "",
// };

// export default function StayAvailabilityPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [properties, setProperties] = useState<PropertyOption[]>([]);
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

//     const propertyQuery = query(
//       collection(db, "vendor_catalogs"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid),
//       where("catalogType", "==", "STAY_PROPERTY")
//     );

//     const inventoryQuery = query(
//       collection(db, "vendor_inventory"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid),
//       where("inventoryType", "==", "STAY_AVAILABILITY")
//     );

//     const unsubscribeProperties = onSnapshot(
//       propertyQuery,
//       (snapshot) => {
//         setProperties(
//           snapshot.docs.map((item) => {
//             const data = item.data();
//             return {
//               id: item.id,
//               name: String(data.name ?? "Unnamed property"),
//               roomCount: Number(data.roomCount ?? 0),
//               isActive: data.isActive === true,
//             };
//           })
//         );
//       },
//       () => setError("Unable to load your properties.")
//     );

//     const unsubscribeInventory = onSnapshot(
//       inventoryQuery,
//       (snapshot) => {
//         setRecords(
//           snapshot.docs.map((item) => {
//             const data = item.data();
//             return {
//               id: item.id,
//               applicationId: String(data.applicationId ?? ""),
//               ownerUid: String(data.ownerUid ?? ""),
//               inventoryType: String(data.inventoryType ?? ""),
//               propertyId: String(data.propertyId ?? ""),
//               propertyName: String(data.propertyName ?? ""),
//               date: String(data.date ?? ""),
//               totalRooms: Number(data.totalRooms ?? 0),
//               availableRooms: Number(data.availableRooms ?? 0),
//               pricePerNight: Number(data.pricePerNight ?? 0),
//               minimumStay: Number(data.minimumStay ?? 1),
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
//       unsubscribeProperties();
//       unsubscribeInventory();
//     };
//   }, [user?.uid, applicationId]);

//   const filteredRecords = useMemo(() => {
//     const term = search.trim().toLowerCase();

//     return [...records]
//       .filter((record) => {
//         const matchesSearch =
//           !term ||
//           record.propertyName.toLowerCase().includes(term) ||
//           record.notes.toLowerCase().includes(term);

//         const matchesDate = !dateFilter || record.date === dateFilter;
//         return matchesSearch && matchesDate;
//       })
//       .sort((a, b) => a.date.localeCompare(b.date));
//   }, [records, search, dateFilter]);

//   function resetForm() {
//     setForm(initialForm);
//     setEditingId(null);
//     setFormOpen(false);
//   }

//   function editRecord(record: AvailabilityRecord) {
//     setForm({
//       propertyId: record.propertyId,
//       date: record.date,
//       totalRooms: String(record.totalRooms),
//       availableRooms: String(record.availableRooms),
//       pricePerNight: String(record.pricePerNight),
//       minimumStay: String(record.minimumStay),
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

//     const property = properties.find((item) => item.id === form.propertyId);
//     const totalRooms = Number(form.totalRooms);
//     const availableRooms = Number(form.availableRooms);
//     const pricePerNight = Number(form.pricePerNight);
//     const minimumStay = Number(form.minimumStay);

//     if (!property) {
//       setError("Select a property belonging to your application.");
//       return;
//     }

//     if (
//       !form.date ||
//       !Number.isInteger(totalRooms) ||
//       totalRooms < 1 ||
//       !Number.isInteger(availableRooms) ||
//       availableRooms < 0 ||
//       availableRooms > totalRooms ||
//       !Number.isFinite(pricePerNight) ||
//       pricePerNight <= 0 ||
//       !Number.isInteger(minimumStay) ||
//       minimumStay < 1
//     ) {
//       setError(
//         "Check the date, room counts, nightly price, and minimum stay."
//       );
//       return;
//     }

//     if (totalRooms > property.roomCount) {
//       setError(
//         `Total rooms cannot exceed the property's configured capacity (${property.roomCount}).`
//       );
//       return;
//     }

//     const duplicate = records.find(
//       (record) =>
//         record.id !== editingId &&
//         record.propertyId === form.propertyId &&
//         record.date === form.date
//     );

//     if (duplicate) {
//       setError(
//         "An availability record already exists for this property and date. Edit that record instead."
//       );
//       return;
//     }

//     setSaving(true);

//     const payload = {
//       applicationId,
//       ownerUid: user.uid,
//       inventoryType: "STAY_AVAILABILITY",
//       propertyId: property.id,
//       propertyName: property.name,
//       date: form.date,
//       totalRooms,
//       availableRooms,
//       pricePerNight,
//       currency: "INR",
//       minimumStay,
//       isAvailable: form.isAvailable && availableRooms > 0,
//       notes: form.notes.trim(),
//       updatedAt: serverTimestamp(),
//     };

//     try {
//       if (editingId) {
//         const existing = records.find((record) => record.id === editingId);

//         if (
//           !existing ||
//           existing.ownerUid !== user.uid ||
//           existing.applicationId !== applicationId
//         ) {
//           throw new Error("You do not have permission to edit this record.");
//         }

//         await updateDoc(doc(db, "vendor_inventory", editingId), payload);
//         setSuccess("Availability updated.");
//       } else {
//         await addDoc(collection(db, "vendor_inventory"), {
//           ...payload,
//           createdAt: serverTimestamp(),
//           createdBy: user.uid,
//         });
//         setSuccess("Availability saved.");
//       }

//       resetForm();
//     } catch (err) {
//       setError(
//         err instanceof Error
//           ? err.message
//           : "Unable to save availability."
//       );
//     } finally {
//       setSaving(false);
//     }
//   }

//   async function deleteRecord(record: AvailabilityRecord) {
//     if (!window.confirm(`Delete availability for ${record.date}?`)) return;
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
//         throw new Error("Availability record not found.");
//       }

//       await deleteDoc(doc(db, "vendor_inventory", record.id));
//       setSuccess("Availability record deleted.");
//     } catch (err) {
//       setError(
//         err instanceof Error
//           ? err.message
//           : "Unable to delete availability."
//       );
//     }
//   }

//   return (
//     <main style={styles.page}>
//       <header style={styles.header}>
//         <div>
//           <Link href="/stay" style={styles.backLink}>← Stay dashboard</Link>
//           <div style={styles.eyebrow}>STAY MANAGEMENT</div>
//           <h1 style={styles.title}>Availability</h1>
//           <p style={styles.subtitle}>
//             Maintain daily room availability, nightly pricing, and minimum-stay rules.
//           </p>
//         </div>

//         <button
//           type="button"
//           style={styles.primaryButton}
//           onClick={() => {
//             resetForm();
//             setForm({
//               ...initialForm,
//               propertyId: properties[0]?.id ?? "",
//               totalRooms: String(properties[0]?.roomCount || 1),
//               availableRooms: String(properties[0]?.roomCount || 1),
//               pricePerNight: "",
//             });
//             setFormOpen(true);
//           }}
//         >
//           + Add availability
//         </button>
//       </header>

//       {error && <div style={styles.error}>{error}</div>}
//       {success && <div style={styles.success}>{success}</div>}

//       {properties.length === 0 && !loading && (
//         <div style={styles.notice}>
//           You need to create a property before adding availability.{" "}
//           <Link href="/stay/properties" style={styles.inlineLink}>
//             Add a property
//           </Link>
//         </div>
//       )}

//       {formOpen && (
//         <form onSubmit={handleSubmit} style={styles.formCard}>
//           <div style={styles.formHeader}>
//             <div>
//               <h2 style={styles.formTitle}>
//                 {editingId ? "Edit availability" : "Add availability"}
//               </h2>
//               <p style={styles.formSubtitle}>
//                 Use one record per property and date.
//               </p>
//             </div>
//             <button type="button" style={styles.secondaryButton} onClick={resetForm}>
//               Close
//             </button>
//           </div>

//           <div style={styles.formGrid}>
//             <label style={styles.label}>
//               Property *
//               <select
//                 required
//                 value={form.propertyId}
//                 onChange={(event) => {
//                   const selected = properties.find(
//                     (item) => item.id === event.target.value
//                   );
//                   setForm({
//                     ...form,
//                     propertyId: event.target.value,
//                     totalRooms: String(selected?.roomCount || 1),
//                     availableRooms: String(selected?.roomCount || 1),
//                   });
//                 }}
//                 style={styles.input}
//               >
//                 <option value="">Select property</option>
//                 {properties.map((property) => (
//                   <option key={property.id} value={property.id}>
//                     {property.name} ({property.roomCount} rooms)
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
//                 onChange={(event) => setForm({ ...form, date: event.target.value })}
//                 style={styles.input}
//               />
//             </label>

//             <label style={styles.label}>
//               Total rooms *
//               <input
//                 required
//                 type="number"
//                 min="1"
//                 step="1"
//                 value={form.totalRooms}
//                 onChange={(event) => setForm({ ...form, totalRooms: event.target.value })}
//                 style={styles.input}
//               />
//             </label>

//             <label style={styles.label}>
//               Available rooms *
//               <input
//                 required
//                 type="number"
//                 min="0"
//                 step="1"
//                 value={form.availableRooms}
//                 onChange={(event) =>
//                   setForm({ ...form, availableRooms: event.target.value })
//                 }
//                 style={styles.input}
//               />
//             </label>

//             <label style={styles.label}>
//               Price per night (₹) *
//               <input
//                 required
//                 type="number"
//                 min="1"
//                 step="0.01"
//                 value={form.pricePerNight}
//                 onChange={(event) =>
//                   setForm({ ...form, pricePerNight: event.target.value })
//                 }
//                 style={styles.input}
//               />
//             </label>

//             <label style={styles.label}>
//               Minimum stay (nights) *
//               <input
//                 required
//                 type="number"
//                 min="1"
//                 step="1"
//                 value={form.minimumStay}
//                 onChange={(event) =>
//                   setForm({ ...form, minimumStay: event.target.value })
//                 }
//                 style={styles.input}
//               />
//             </label>

//             <label style={styles.label}>
//               Notes
//               <input
//                 value={form.notes}
//                 onChange={(event) => setForm({ ...form, notes: event.target.value })}
//                 placeholder="Optional note"
//                 maxLength={300}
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
//               Available for booking
//             </label>
//           </div>

//           <div style={styles.formActions}>
//             <button type="button" style={styles.secondaryButton} onClick={resetForm}>
//               Cancel
//             </button>
//             <button type="submit" disabled={saving} style={styles.primaryButton}>
//               {saving ? "Saving..." : editingId ? "Save changes" : "Save availability"}
//             </button>
//           </div>
//         </form>
//       )}

//       <section style={styles.toolbar}>
//         <input
//           value={search}
//           onChange={(event) => setSearch(event.target.value)}
//           placeholder="Search property or notes..."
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
//           <h3 style={{ margin: "0 0 7px" }}>No availability records</h3>
//           <p style={{ margin: 0 }}>
//             Add a daily availability record for one of your properties.
//           </p>
//         </div>
//       ) : (
//         <div style={styles.tableWrap}>
//           <table style={styles.table}>
//             <thead>
//               <tr>
//                 <th style={styles.th}>Property</th>
//                 <th style={styles.th}>Date</th>
//                 <th style={styles.th}>Rooms</th>
//                 <th style={styles.th}>Price / night</th>
//                 <th style={styles.th}>Min. stay</th>
//                 <th style={styles.th}>Availability</th>
//                 <th style={styles.th}>Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {filteredRecords.map((record) => (
//                 <tr key={record.id}>
//                   <td style={styles.td}>
//                     <strong>{record.propertyName}</strong>
//                     {record.notes && <small style={styles.note}>{record.notes}</small>}
//                   </td>
//                   <td style={styles.td}>{record.date}</td>
//                   <td style={styles.td}>
//                     {record.availableRooms} / {record.totalRooms}
//                   </td>
//                   <td style={styles.td}>
//                     ₹{record.pricePerNight.toLocaleString("en-IN")}
//                   </td>
//                   <td style={styles.td}>{record.minimumStay} night(s)</td>
//                   <td style={styles.td}>
//                     <span
//                       style={{
//                         ...styles.badge,
//                         ...(record.isAvailable && record.availableRooms > 0
//                           ? styles.availableBadge
//                           : styles.unavailableBadge),
//                       }}
//                     >
//                       {record.isAvailable && record.availableRooms > 0
//                         ? "AVAILABLE"
//                         : "UNAVAILABLE"}
//                     </span>
//                   </td>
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
//   table: { width: "100%", borderCollapse: "collapse", minWidth: 900 },
//   th: { background: "#FFF7F0", color: "#6F6258", padding: 13, textAlign: "left", fontSize: 12, whiteSpace: "nowrap" },
//   td: { borderTop: "1px solid #F3ECE5", padding: 13, fontSize: 12, verticalAlign: "top" },
//   note: { display: "block", marginTop: 4, color: "#888", maxWidth: 180 },
//   badge: { fontSize: 10, fontWeight: 800, padding: "6px 9px", borderRadius: 20, whiteSpace: "nowrap" },
//   availableBadge: { background: "#E9F9EE", color: "#237A43" },
//   unavailableBadge: { background: "#FFF0F0", color: "#B42318" },
//   rowActions: { display: "flex", gap: 7 },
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

type PropertyOption = {
  id: string;
  name: string;
  roomCount: number;
  isActive: boolean;
};

type AvailabilityRecord = {
  id: string;
  applicationId: string;
  ownerUid: string;
  inventoryType: string;
  propertyId: string;
  propertyName: string;
  date: string;
  totalRooms: number;
  availableRooms: number;
  pricePerNight: number;
  minimumStay: number;
  isAvailable: boolean;
  notes: string;
};

const today = new Date().toISOString().slice(0, 10);

const initialForm = {
  propertyId: "",
  date: today,
  totalRooms: "1",
  availableRooms: "1",
  pricePerNight: "",
  minimumStay: "1",
  isAvailable: true,
  notes: "",
};

export default function StayAvailabilityPage() {
  const { user, applicationId } = useVendorDashboard();

  const [properties, setProperties] = useState<PropertyOption[]>([]);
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

    const propertyQuery = query(
      collection(db, "stay_properties"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    const inventoryQuery = query(
      collection(db, "stay_inventory"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    const unsubscribeProperties = onSnapshot(
      propertyQuery,
      (snapshot) => {
        setProperties(
          snapshot.docs.map((item) => {
            const data = item.data();
            return {
              id: item.id,
              name: String(data.name ?? "Unnamed property"),
              roomCount: Number(data.roomCount ?? 0),
              isActive: data.isActive === true,
            };
          })
        );
      },
      () => setError("Unable to load your properties.")
    );

    const unsubscribeInventory = onSnapshot(
      inventoryQuery,
      (snapshot) => {
        setRecords(
          snapshot.docs.map((item) => {
            const data = item.data();
            return {
              id: item.id,
              applicationId: String(data.applicationId ?? ""),
              ownerUid: String(data.ownerUid ?? ""),
              inventoryType: String(data.inventoryType ?? ""),
              propertyId: String(data.propertyId ?? ""),
              propertyName: String(data.propertyName ?? ""),
              date: String(data.date ?? ""),
              totalRooms: Number(data.totalRooms ?? 0),
              availableRooms: Number(data.availableRooms ?? 0),
              pricePerNight: Number(data.pricePerNight ?? 0),
              minimumStay: Number(data.minimumStay ?? 1),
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
      unsubscribeProperties();
      unsubscribeInventory();
    };
  }, [user?.uid, applicationId]);

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();

    return [...records]
      .filter((record) => {
        const matchesSearch =
          !term ||
          record.propertyName.toLowerCase().includes(term) ||
          record.notes.toLowerCase().includes(term);

        const matchesDate = !dateFilter || record.date === dateFilter;
        return matchesSearch && matchesDate;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [records, search, dateFilter]);

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
    setFormOpen(false);
  }

  function editRecord(record: AvailabilityRecord) {
    setForm({
      propertyId: record.propertyId,
      date: record.date,
      totalRooms: String(record.totalRooms),
      availableRooms: String(record.availableRooms),
      pricePerNight: String(record.pricePerNight),
      minimumStay: String(record.minimumStay),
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

    const property = properties.find((item) => item.id === form.propertyId);
    const totalRooms = Number(form.totalRooms);
    const availableRooms = Number(form.availableRooms);
    const pricePerNight = Number(form.pricePerNight);
    const minimumStay = Number(form.minimumStay);

    if (!property) {
      setError("Select a property belonging to your application.");
      return;
    }

    if (
      !form.date ||
      !Number.isInteger(totalRooms) ||
      totalRooms < 1 ||
      !Number.isInteger(availableRooms) ||
      availableRooms < 0 ||
      availableRooms > totalRooms ||
      !Number.isFinite(pricePerNight) ||
      pricePerNight <= 0 ||
      !Number.isInteger(minimumStay) ||
      minimumStay < 1
    ) {
      setError(
        "Check the date, room counts, nightly price, and minimum stay."
      );
      return;
    }

    if (totalRooms > property.roomCount) {
      setError(
        `Total rooms cannot exceed the property's configured capacity (${property.roomCount}).`
      );
      return;
    }

    const duplicate = records.find(
      (record) =>
        record.id !== editingId &&
        record.propertyId === form.propertyId &&
        record.date === form.date
    );

    if (duplicate) {
      setError(
        "An availability record already exists for this property and date. Edit that record instead."
      );
      return;
    }

    setSaving(true);

    const payload = {
      applicationId,
      ownerUid: user.uid,
      propertyId: property.id,
      propertyName: property.name,
      date: form.date,
      totalRooms,
      availableRooms,
      pricePerNight,
      currency: "INR",
      minimumStay,
      isAvailable: form.isAvailable && availableRooms > 0,
      notes: form.notes.trim(),
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingId) {
        const existing = records.find((record) => record.id === editingId);

        if (
          !existing ||
          existing.ownerUid !== user.uid ||
          existing.applicationId !== applicationId
        ) {
          throw new Error("You do not have permission to edit this record.");
        }

        await updateDoc(doc(db, "stay_inventory", editingId), payload);
        setSuccess("Availability updated.");
      } else {
        await addDoc(collection(db, "stay_inventory"), {          ...payload,
          createdAt: serverTimestamp(),
          createdBy: user.uid,
        });
        setSuccess("Availability saved.");
      }

      resetForm();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save availability."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteRecord(record: AvailabilityRecord) {
    if (!window.confirm(`Delete availability for ${record.date}?`)) return;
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
        throw new Error("Availability record not found.");
      }

      await deleteDoc(doc(db, "stay_inventory", record.id));
      setSuccess("Availability record deleted.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete availability."
      );
    }
  }

  return (
    <main className="availability-page">
      
<style jsx>{`
  .availability-page {
    min-height: 100%;
    padding: 28px;
    color: #07152d;
    background: #f5f7fb;
  }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 24px;
  }

  .back-link {
    display: inline-block;
    margin-bottom: 10px;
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

  .primary-button,
  .secondary-button,
  .delete-button {
    display: inline-flex;
    justify-content: center;
    align-items: center;
    min-height: 40px;
    padding: 10px 15px;
    border-radius: 9px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 750;
    transition: background .2s, transform .2s;
  }

  .primary-button {
    border: 0;
    color: #fff;
    background: #f47719;
  }

  .primary-button:hover {
    background: #df650d;
    transform: translateY(-1px);
  }

  .primary-button:disabled {
    cursor: not-allowed;
    opacity: .6;
  }

  .secondary-button {
    border: 1px solid #dce3ed;
    color: #34445c;
    background: #fff;
  }

  .secondary-button:hover {
    background: #f0f4f9;
  }

  .delete-button {
    border: 1px solid #f0c7c7;
    color: #a52c2c;
    background: #fff5f5;
  }

  .delete-button:hover {
    background: #ffe9e9;
  }

  .message {
    padding: 13px 15px;
    margin-bottom: 16px;
    border-radius: 10px;
    font-size: 13px;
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
    padding: 15px;
    margin-bottom: 18px;
    border: 1px solid #f9d8b6;
    border-radius: 11px;
    color: #8d4a0b;
    background: #fff4e8;
    font-size: 13px;
  }

  .inline-link {
    color: #b9580b;
    font-weight: 800;
  }

  .form-card {
    padding: 23px;
    margin-bottom: 24px;
    border: 1px solid #e4eaf2;
    border-radius: 16px;
    background: #fff;
    box-shadow: 0 4px 18px rgba(7,21,45,.04);
  }

  .form-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 22px;
  }

  .form-title {
    margin: 0;
    color: #07152d;
    font-size: 19px;
    font-weight: 800;
  }

  .form-subtitle {
    margin: 6px 0 0;
    color: #8792a3;
    font-size: 12px;
  }

  .form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 17px;
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
    color: #34445c;
    font-size: 12px;
    font-weight: 700;
  }

  input,
  select {
    box-sizing: border-box;
    width: 100%;
    min-height: 44px;
    padding: 11px 12px;
    border: 1px solid #dce3ed;
    border-radius: 9px;
    outline: none;
    color: #07152d;
    background: #fff;
    font: inherit;
    font-size: 13px;
  }

  input:focus,
  select:focus {
    border-color: #f47719;
    box-shadow: 0 0 0 3px rgba(244,119,25,.12);
  }

  .checkbox-label {
    display: flex;
    flex-direction: row;
    align-items: center;
    align-self: end;
    gap: 9px;
    min-height: 44px;
    color: #34445c;
  }

  .checkbox-label input {
    width: 17px;
    min-height: 17px;
    accent-color: #f47719;
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 24px;
    padding-top: 18px;
    border-top: 1px solid #edf0f5;
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    margin-bottom: 18px;
  }

  .search {
    flex: 1 1 250px;
    min-width: 0;
    padding: 11px 13px;
    border: 1px solid #dce3ed;
    border-radius: 9px;
    background: #fff;
    font-size: 13px;
  }

  .filter {
    min-width: 180px;
    padding: 11px 13px;
    border: 1px solid #dce3ed;
    border-radius: 9px;
    background: #fff;
    font-size: 13px;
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
    min-width: 900px;
    border-collapse: collapse;
    text-align: left;
  }

  th,
  td {
    padding: 15px 14px;
    border-bottom: 1px solid #edf0f5;
    font-size: 13px;
    vertical-align: middle;
  }

  th {
    color: #718096;
    background: #f8fafd;
    font-size: 11px;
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

  .note {
    display: block;
    max-width: 180px;
    margin-top: 5px;
    color: #8792a3;
    font-size: 11px;
    line-height: 1.5;
  }

  .badge {
    display: inline-flex;
    padding: 6px 10px;
    border-radius: 999px;
    font-size: 10px;
    font-weight: 800;
    white-space: nowrap;
  }

  .available {
    color: #237a43;
    background: #e9f9ee;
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

  @media (max-width: 700px) {
    .availability-page {
      padding: 17px;
    }

    .form-card {
      padding: 16px;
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
      min-width: 0;
    }
  }
`}</style>

      <header className="header">
        <div>
          <Link href="/stay" className="back-link">
            ← Stay dashboard
          </Link>
          <p className="eyebrow">Stay / Stock Control</p>
          <h1>Availability</h1>
          <p className="subtitle">
            Maintain daily room availability, nightly pricing and minimum-stay
            rules for each property.
          </p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={() => {
            resetForm();
            setForm({
              ...initialForm,
              propertyId: properties[0]?.id ?? "",
              totalRooms: String(properties[0]?.roomCount || 1),
              availableRooms: String(properties[0]?.roomCount || 1),
              pricePerNight: "",
            });
            setFormOpen(true);
          }}
        >
          + Add availability
        </button>
      </header>

      {error && <div className="message error">{error}</div>}
      {success && <div className="message success">{success}</div>}

      {properties.length === 0 && !loading && (
        <div className="notice">
          You need to create a property before adding availability.{" "}
          <Link href="/stay/properties" className="inline-link">
            Add a property
          </Link>
        </div>
      )}

      {formOpen && (
        <form onSubmit={handleSubmit} className="form-card">
          <div className="form-header">
            <div>
              <h2 className="form-title">
                {editingId ? "Edit availability" : "Add availability"}
              </h2>
              <p className="form-subtitle">
                Use one record per property and date.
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
              Property *
              <select
                required
                value={form.propertyId}
                onChange={(e) => {
                  const selected = properties.find(
                    (item) => item.id === e.target.value
                  );
                  setForm({
                    ...form,
                    propertyId: e.target.value,
                    totalRooms: String(selected?.roomCount || 1),
                    availableRooms: String(selected?.roomCount || 1),
                  });
                }}
              >
                <option value="">Select property</option>
                {properties.map((property) => (
                  <option key={property.id} value={property.id}>
                    {property.name} ({property.roomCount} rooms)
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
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </label>

            <label>
              Total rooms *
              <input
                required
                type="number"
                min="1"
                step="1"
                value={form.totalRooms}
                onChange={(e) =>
                  setForm({ ...form, totalRooms: e.target.value })
                }
              />
            </label>

            <label>
              Available rooms *
              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.availableRooms}
                onChange={(e) =>
                  setForm({ ...form, availableRooms: e.target.value })
                }
              />
            </label>

            <label>
              Price per night (₹) *
              <input
                required
                type="number"
                min="1"
                step="0.01"
                value={form.pricePerNight}
                onChange={(e) =>
                  setForm({ ...form, pricePerNight: e.target.value })
                }
              />
            </label>

            <label>
              Minimum stay (nights) *
              <input
                required
                type="number"
                min="1"
                step="1"
                value={form.minimumStay}
                onChange={(e) =>
                  setForm({ ...form, minimumStay: e.target.value })
                }
              />
            </label>

            <label>
              Notes
              <input
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Optional note"
                maxLength={300}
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
              Available for booking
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
                  : "Save availability"}
            </button>
          </div>
        </form>
      )}

      <section className="toolbar">
        <input
          className="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search property or notes..."
        />
        <input
          className="filter"
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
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
      </section>

      {loading ? (
        <div className="empty">Loading availability...</div>
      ) : filteredRecords.length === 0 ? (
        <div className="empty">
          <h3 style={{ margin: "0 0 7px" }}>No availability records</h3>
          <p style={{ margin: 0 }}>
            Add a daily availability record for one of your properties.
          </p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Date</th>
                <th>Rooms</th>
                <th>Price / night</th>
                <th>Min. stay</th>
                <th>Availability</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record.id}>
                  <td>
                    <strong>{record.propertyName}</strong>
                    {record.notes && (
                      <span className="note">{record.notes}</span>
                    )}
                  </td>
                  <td>{record.date}</td>
                  <td>
                    {record.availableRooms} / {record.totalRooms}
                  </td>
                  <td>
                    ₹{record.pricePerNight.toLocaleString("en-IN")}
                  </td>
                  <td>{record.minimumStay} night(s)</td>
                  <td>
                    <span
                      className={`badge ${
                        record.isAvailable && record.availableRooms > 0
                          ? "available"
                          : "unavailable"
                      }`}
                    >
                      {record.isAvailable && record.availableRooms > 0
                        ? "AVAILABLE"
                        : "UNAVAILABLE"}
                    </span>
                  </td>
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
    </main>
  );
}