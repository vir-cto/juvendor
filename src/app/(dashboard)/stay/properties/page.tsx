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

// type PropertyRecord = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   catalogType: string;
//   name: string;
//   propertyType: string;
//   description: string;
//   address: string;
//   city: string;
//   stateName: string;
//   pincode: string;
//   roomCount: number;
//   guestCapacity: number;
//   pricePerNight: number;
//   amenities: string[];
//   status: string;
//   isActive: boolean;
// };

// const PROPERTY_TYPES = [
//   "Hotel",
//   "Resort",
//   "Guest House",
//   "Homestay",
//   "Service Apartment",
//   "Hostel",
//   "Villa",
//   "Lodge",
//   "Other",
// ];

// const AMENITIES = [
//   "Wi-Fi",
//   "Air Conditioning",
//   "Parking",
//   "Restaurant",
//   "Room Service",
//   "Swimming Pool",
//   "Power Backup",
//   "Laundry",
//   "TV",
//   "Hot Water",
// ];

// const emptyForm = {
//   name: "",
//   propertyType: "Hotel",
//   description: "",
//   address: "",
//   city: "",
//   stateName: "",
//   pincode: "",
//   roomCount: "1",
//   guestCapacity: "2",
//   pricePerNight: "",
//   amenities: [] as string[],
// };

// export default function StayPropertiesPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [properties, setProperties] = useState<PropertyRecord[]>([]);
//   const [form, setForm] = useState(emptyForm);
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [search, setSearch] = useState("");
//   const [typeFilter, setTypeFilter] = useState("ALL");
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [formOpen, setFormOpen] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     const q = query(
//       collection(db, "vendor_catalogs"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid),
//       where("catalogType", "==", "STAY_PROPERTY")
//     );

//     return onSnapshot(
//       q,
//       (snapshot) => {
//         setProperties(
//           snapshot.docs.map((item) => {
//             const data = item.data();
//             return {
//               id: item.id,
//               applicationId: String(data.applicationId ?? ""),
//               ownerUid: String(data.ownerUid ?? ""),
//               catalogType: String(data.catalogType ?? ""),
//               name: String(data.name ?? ""),
//               propertyType: String(data.propertyType ?? "Hotel"),
//               description: String(data.description ?? ""),
//               address: String(data.address ?? ""),
//               city: String(data.city ?? ""),
//               stateName: String(data.stateName ?? ""),
//               pincode: String(data.pincode ?? ""),
//               roomCount: Number(data.roomCount ?? 0),
//               guestCapacity: Number(data.guestCapacity ?? 0),
//               pricePerNight: Number(data.pricePerNight ?? 0),
//               amenities: Array.isArray(data.amenities)
//                 ? data.amenities.filter(
//                     (value): value is string => typeof value === "string"
//                   )
//                 : [],
//               status: String(data.status ?? "DRAFT"),
//               isActive: data.isActive === true,
//             };
//           })
//         );
//         setLoading(false);
//       },
//       () => {
//         setError("Could not load properties. Check your connection and access rules.");
//         setLoading(false);
//       }
//     );
//   }, [user?.uid, applicationId]);

//   const filteredProperties = useMemo(() => {
//     const term = search.trim().toLowerCase();

//     return properties.filter((property) => {
//       const matchesSearch =
//         !term ||
//         property.name.toLowerCase().includes(term) ||
//         property.city.toLowerCase().includes(term) ||
//         property.address.toLowerCase().includes(term) ||
//         property.propertyType.toLowerCase().includes(term);

//       const matchesType =
//         typeFilter === "ALL" || property.propertyType === typeFilter;

//       return matchesSearch && matchesType;
//     });
//   }, [properties, search, typeFilter]);

//   function resetForm() {
//     setForm(emptyForm);
//     setEditingId(null);
//     setFormOpen(false);
//     setError("");
//   }

//   function beginEdit(property: PropertyRecord) {
//     setForm({
//       name: property.name,
//       propertyType: property.propertyType,
//       description: property.description,
//       address: property.address,
//       city: property.city,
//       stateName: property.stateName,
//       pincode: property.pincode,
//       roomCount: String(property.roomCount),
//       guestCapacity: String(property.guestCapacity),
//       pricePerNight: String(property.pricePerNight),
//       amenities: property.amenities,
//     });
//     setEditingId(property.id);
//     setFormOpen(true);
//     setError("");
//     setSuccess("");
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   }

//   function toggleAmenity(amenity: string) {
//     setForm((current) => ({
//       ...current,
//       amenities: current.amenities.includes(amenity)
//         ? current.amenities.filter((item) => item !== amenity)
//         : [...current.amenities, amenity],
//     }));
//   }

//   async function handleSubmit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     setError("");
//     setSuccess("");

//     if (!user?.uid || !applicationId) {
//       setError("Your vendor application could not be identified.");
//       return;
//     }

//     const roomCount = Number(form.roomCount);
//     const guestCapacity = Number(form.guestCapacity);
//     const pricePerNight = Number(form.pricePerNight);

//     if (
//       !form.name.trim() ||
//       !form.address.trim() ||
//       !form.city.trim() ||
//       !form.stateName.trim() ||
//       !/^\d{6}$/.test(form.pincode.trim())
//     ) {
//       setError("Enter the property name, complete address, and valid 6-digit PIN code.");
//       return;
//     }

//     if (
//       !Number.isInteger(roomCount) ||
//       roomCount < 1 ||
//       !Number.isInteger(guestCapacity) ||
//       guestCapacity < 1 ||
//       !Number.isFinite(pricePerNight) ||
//       pricePerNight <= 0
//     ) {
//       setError("Rooms, guest capacity, and nightly price must be valid positive values.");
//       return;
//     }

//     setSaving(true);

//     const payload = {
//       applicationId,
//       ownerUid: user.uid,
//       catalogType: "STAY_PROPERTY",
//       name: form.name.trim(),
//       propertyType: form.propertyType,
//       description: form.description.trim(),
//       address: form.address.trim(),
//       city: form.city.trim(),
//       stateName: form.stateName.trim(),
//       pincode: form.pincode.trim(),
//       roomCount,
//       guestCapacity,
//       pricePerNight,
//       amenities: form.amenities,
//       currency: "INR",
//       status: "DRAFT",
//       updatedAt: serverTimestamp(),
//     };

//     try {
//       if (editingId) {
//         const current = properties.find((item) => item.id === editingId);

//         if (
//           !current ||
//           current.ownerUid !== user.uid ||
//           current.applicationId !== applicationId
//         ) {
//           throw new Error("You do not have permission to edit this property.");
//         }

//         await updateDoc(doc(db, "vendor_catalogs", editingId), payload);
//         setSuccess("Property updated successfully.");
//       } else {
//         await addDoc(collection(db, "vendor_catalogs"), {
//           ...payload,
//           isActive: false,
//           createdAt: serverTimestamp(),
//           createdBy: user.uid,
//         });
//         setSuccess("Property saved as a draft. Complete any required review before publishing.");
//       }

//       setForm(emptyForm);
//       setEditingId(null);
//       setFormOpen(false);
//     } catch (err) {
//       setError(
//         err instanceof Error
//           ? err.message
//           : "Unable to save property. Please try again."
//       );
//     } finally {
//       setSaving(false);
//     }
//   }

//   async function toggleActive(property: PropertyRecord) {
//     setError("");
//     setSuccess("");

//     if (!user?.uid || !applicationId) return;

//     try {
//       await updateDoc(doc(db, "vendor_catalogs", property.id), {
//         isActive: !property.isActive,
//         updatedAt: serverTimestamp(),
//       });
//       setSuccess(
//         property.isActive
//           ? "Property marked inactive."
//           : "Property activation requested in your listing settings."
//       );
//     } catch {
//       setError("Unable to update property status.");
//     }
//   }

//   async function deleteProperty(property: PropertyRecord) {
//     const confirmed = window.confirm(
//       `Delete "${property.name}"? This action cannot be undone.`
//     );

//     if (!confirmed || !user?.uid || !applicationId) return;

//     setError("");
//     setSuccess("");

//     try {
//       const ownedProperty = properties.find(
//         (item) =>
//           item.id === property.id &&
//           item.ownerUid === user.uid &&
//           item.applicationId === applicationId
//       );

//       if (!ownedProperty) {
//         throw new Error("Property not found in your application.");
//       }

//       await deleteDoc(doc(db, "vendor_catalogs", property.id));
//       setSuccess("Property deleted.");
//     } catch (err) {
//       setError(
//         err instanceof Error ? err.message : "Unable to delete property."
//       );
//     }
//   }

//   return (
//     <main style={styles.page}>
//       <header style={styles.header}>
//         <div>
//           <Link href="/stay" style={styles.backLink}>← Stay dashboard</Link>
//           <div style={styles.eyebrow}>STAY MANAGEMENT</div>
//           <h1 style={styles.title}>Properties</h1>
//           <p style={styles.subtitle}>
//             Maintain the details, facilities, room capacity, and nightly price
//             of your property listings.
//           </p>
//         </div>

//         <button
//           type="button"
//           style={styles.primaryButton}
//           onClick={() => {
//             resetForm();
//             setFormOpen(true);
//           }}
//         >
//           + Add property
//         </button>
//       </header>

//       {error && <div style={styles.error}>{error}</div>}
//       {success && <div style={styles.success}>{success}</div>}

//       {formOpen && (
//         <form onSubmit={handleSubmit} style={styles.formCard}>
//           <div style={styles.formHeader}>
//             <div>
//               <h2 style={styles.formTitle}>
//                 {editingId ? "Edit property" : "Add a property"}
//               </h2>
//               <p style={styles.formSubtitle}>
//                 All fields marked with * are required.
//               </p>
//             </div>
//             <button type="button" onClick={resetForm} style={styles.closeButton}>
//               Close
//             </button>
//           </div>

//           <div style={styles.formGrid}>
//             <label style={styles.label}>
//               Property name *
//               <input
//                 required
//                 value={form.name}
//                 onChange={(event) =>
//                   setForm({ ...form, name: event.target.value })
//                 }
//                 placeholder="e.g. Sunrise Residency"
//                 style={styles.input}
//                 maxLength={120}
//               />
//             </label>

//             <label style={styles.label}>
//               Property type *
//               <select
//                 value={form.propertyType}
//                 onChange={(event) =>
//                   setForm({ ...form, propertyType: event.target.value })
//                 }
//                 style={styles.input}
//               >
//                 {PROPERTY_TYPES.map((type) => (
//                   <option key={type} value={type}>{type}</option>
//                 ))}
//               </select>
//             </label>

//             <label style={styles.label}>
//               Address *
//               <input
//                 required
//                 value={form.address}
//                 onChange={(event) =>
//                   setForm({ ...form, address: event.target.value })
//                 }
//                 placeholder="Street, locality, landmark"
//                 style={styles.input}
//                 maxLength={300}
//               />
//             </label>

//             <label style={styles.label}>
//               City *
//               <input
//                 required
//                 value={form.city}
//                 onChange={(event) =>
//                   setForm({ ...form, city: event.target.value })
//                 }
//                 placeholder="City"
//                 style={styles.input}
//                 maxLength={100}
//               />
//             </label>

//             <label style={styles.label}>
//               State *
//               <input
//                 required
//                 value={form.stateName}
//                 onChange={(event) =>
//                   setForm({ ...form, stateName: event.target.value })
//                 }
//                 placeholder="State"
//                 style={styles.input}
//                 maxLength={100}
//               />
//             </label>

//             <label style={styles.label}>
//               PIN code *
//               <input
//                 required
//                 inputMode="numeric"
//                 pattern="[0-9]{6}"
//                 value={form.pincode}
//                 onChange={(event) =>
//                   setForm({
//                     ...form,
//                     pincode: event.target.value.replace(/\D/g, "").slice(0, 6),
//                   })
//                 }
//                 placeholder="6-digit PIN"
//                 style={styles.input}
//               />
//             </label>

//             <label style={styles.label}>
//               Number of rooms *
//               <input
//                 required
//                 type="number"
//                 min="1"
//                 step="1"
//                 value={form.roomCount}
//                 onChange={(event) =>
//                   setForm({ ...form, roomCount: event.target.value })
//                 }
//                 style={styles.input}
//               />
//             </label>

//             <label style={styles.label}>
//               Guest capacity per room *
//               <input
//                 required
//                 type="number"
//                 min="1"
//                 step="1"
//                 value={form.guestCapacity}
//                 onChange={(event) =>
//                   setForm({ ...form, guestCapacity: event.target.value })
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
//                 placeholder="e.g. 2500"
//                 style={styles.input}
//               />
//             </label>

//             <label style={{ ...styles.label, gridColumn: "1 / -1" }}>
//               Description
//               <textarea
//                 value={form.description}
//                 onChange={(event) =>
//                   setForm({ ...form, description: event.target.value })
//                 }
//                 placeholder="Describe the property and its main features."
//                 style={{ ...styles.input, minHeight: 90, resize: "vertical" }}
//                 maxLength={2000}
//               />
//             </label>
//           </div>

//           <div style={styles.amenitiesBlock}>
//             <div style={styles.labelHeading}>Amenities</div>
//             <div style={styles.amenitiesGrid}>
//               {AMENITIES.map((amenity) => (
//                 <label key={amenity} style={styles.checkboxLabel}>
//                   <input
//                     type="checkbox"
//                     checked={form.amenities.includes(amenity)}
//                     onChange={() => toggleAmenity(amenity)}
//                   />
//                   {amenity}
//                 </label>
//               ))}
//             </div>
//           </div>

//           <div style={styles.formActions}>
//             <button type="button" style={styles.secondaryButton} onClick={resetForm}>
//               Cancel
//             </button>
//             <button type="submit" disabled={saving} style={styles.primaryButton}>
//               {saving ? "Saving..." : editingId ? "Save changes" : "Save property"}
//             </button>
//           </div>
//         </form>
//       )}

//       <section style={styles.toolbar}>
//         <input
//           value={search}
//           onChange={(event) => setSearch(event.target.value)}
//           placeholder="Search property, city, address..."
//           style={styles.search}
//         />

//         <select
//           value={typeFilter}
//           onChange={(event) => setTypeFilter(event.target.value)}
//           style={styles.filter}
//         >
//           <option value="ALL">All property types</option>
//           {PROPERTY_TYPES.map((type) => (
//             <option key={type} value={type}>{type}</option>
//           ))}
//         </select>

//         <div style={styles.count}>{filteredProperties.length} properties</div>
//       </section>

//       {loading ? (
//         <div style={styles.empty}>Loading properties...</div>
//       ) : filteredProperties.length === 0 ? (
//         <div style={styles.empty}>
//           <div style={styles.emptyIcon}>⌂</div>
//           <h3 style={{ margin: "0 0 7px" }}>No properties found</h3>
//           <p style={{ margin: 0 }}>
//             Add your first property or adjust your search.
//           </p>
//         </div>
//       ) : (
//         <section style={styles.propertyGrid}>
//           {filteredProperties.map((property) => (
//             <article key={property.id} style={styles.propertyCard}>
//               <div style={styles.propertyCardTop}>
//                 <div style={styles.propertyIcon}>⌂</div>
//                 <span
//                   style={{
//                     ...styles.badge,
//                     ...(property.isActive ? styles.activeBadge : styles.draftBadge),
//                   }}
//                 >
//                   {property.isActive ? "ACTIVE" : property.status || "DRAFT"}
//                 </span>
//               </div>

//               <h3 style={styles.propertyName}>{property.name}</h3>
//               <div style={styles.propertyType}>{property.propertyType}</div>
//               <p style={styles.propertyAddress}>
//                 {property.address}, {property.city}, {property.stateName} - {property.pincode}
//               </p>

//               <div style={styles.propertyMetrics}>
//                 <div>
//                   <strong>{property.roomCount}</strong>
//                   <small>Rooms</small>
//                 </div>
//                 <div>
//                   <strong>{property.guestCapacity}</strong>
//                   <small>Guests / room</small>
//                 </div>
//                 <div>
//                   <strong>₹{property.pricePerNight.toLocaleString("en-IN")}</strong>
//                   <small>Per night</small>
//                 </div>
//               </div>

//               {property.amenities.length > 0 && (
//                 <div style={styles.chips}>
//                   {property.amenities.slice(0, 4).map((amenity) => (
//                     <span key={amenity} style={styles.chip}>{amenity}</span>
//                   ))}
//                   {property.amenities.length > 4 && (
//                     <span style={styles.chip}>+{property.amenities.length - 4}</span>
//                   )}
//                 </div>
//               )}

//               <div style={styles.cardActions}>
//                 <button
//                   type="button"
//                   style={styles.secondaryButton}
//                   onClick={() => beginEdit(property)}
//                 >
//                   Edit
//                 </button>
//                 <button
//                   type="button"
//                   style={styles.secondaryButton}
//                   onClick={() => void toggleActive(property)}
//                 >
//                   {property.isActive ? "Deactivate" : "Activate"}
//                 </button>
//                 <button
//                   type="button"
//                   style={styles.deleteButton}
//                   onClick={() => void deleteProperty(property)}
//                 >
//                   Delete
//                 </button>
//               </div>
//             </article>
//           ))}
//         </section>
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
//   primaryButton: { border: 0, borderRadius: 9, background: "#F07818", color: "#fff", padding: "11px 16px", fontWeight: 700, fontSize: 13, cursor: "pointer", textDecoration: "none" },
//   secondaryButton: { border: "1px solid #E8DCD0", borderRadius: 8, background: "#fff", color: "#51473F", padding: "9px 12px", fontWeight: 700, fontSize: 12, cursor: "pointer" },
//   deleteButton: { border: "1px solid #F2C8C4", borderRadius: 8, background: "#FFF5F4", color: "#B42318", padding: "9px 12px", fontWeight: 700, fontSize: 12, cursor: "pointer" },
//   error: { padding: 12, borderRadius: 9, color: "#B42318", background: "#FFF0F0", marginBottom: 14, fontSize: 13 },
//   success: { padding: 12, borderRadius: 9, color: "#237A43", background: "#EDFFF3", marginBottom: 14, fontSize: 13 },
//   formCard: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 15, padding: 22, marginBottom: 24, boxShadow: "0 5px 22px rgba(60,35,15,.04)" },
//   formHeader: { display: "flex", justifyContent: "space-between", gap: 12, alignItems: "start", marginBottom: 20 },
//   formTitle: { margin: 0, fontSize: 19, fontWeight: 800 },
//   formSubtitle: { color: "#888", margin: "6px 0 0", fontSize: 12 },
//   closeButton: { background: "#fff", border: "1px solid #E8DCD0", borderRadius: 8, padding: "8px 12px", cursor: "pointer" },
//   formGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 16 },
//   label: { display: "flex", flexDirection: "column", gap: 7, fontSize: 12, fontWeight: 700, color: "#51473F" },
//   input: { width: "100%", boxSizing: "border-box", padding: "11px 12px", border: "1px solid #E5DCD3", borderRadius: 8, outlineColor: "#F07818", color: "#292929", background: "#fff", fontSize: 13 },
//   amenitiesBlock: { marginTop: 20 },
//   labelHeading: { fontSize: 12, fontWeight: 800, marginBottom: 12 },
//   amenitiesGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(145px,1fr))", gap: 11 },
//   checkboxLabel: { display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#51473F" },
//   formActions: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24 },
//   toolbar: { display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 18 },
//   search: { flex: "1 1 250px", padding: "11px 13px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 13, minWidth: 0, background: "#fff" },
//   filter: { padding: "11px 13px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 13, background: "#fff" },
//   count: { fontSize: 12, color: "#777", fontWeight: 700 },
//   empty: { textAlign: "center", padding: 45, border: "1px dashed #E5D7CA", borderRadius: 14, background: "#fff", color: "#777" },
//   emptyIcon: { fontSize: 36, color: "#F07818", marginBottom: 10 },
//   propertyGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 17 },
//   propertyCard: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 15, padding: 19, minWidth: 0 },
//   propertyCardTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
//   propertyIcon: { width: 42, height: 42, display: "grid", placeItems: "center", borderRadius: 12, background: "#FFF0E2", color: "#E96C12", fontSize: 23 },
//   badge: { fontSize: 10, fontWeight: 800, padding: "6px 9px", borderRadius: 20 },
//   activeBadge: { background: "#E9F9EE", color: "#237A43" },
//   draftBadge: { background: "#FFF1E4", color: "#A9510C" },
//   propertyName: { fontSize: 17, fontWeight: 800, margin: "15px 0 5px" },
//   propertyType: { color: "#E96C12", fontSize: 12, fontWeight: 700 },
//   propertyAddress: { color: "#777", fontSize: 12, lineHeight: 1.6, minHeight: 40 },
//   propertyMetrics: { display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 8, padding: "13px 0", borderTop: "1px solid #F1E9E2", borderBottom: "1px solid #F1E9E2" },
//   chips: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 },
//   chip: { background: "#FFF6EE", color: "#8A531F", padding: "5px 8px", borderRadius: 20, fontSize: 10 },
//   cardActions: { display: "flex", gap: 7, flexWrap: "wrap", marginTop: 16 },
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
import { useModuleCategories } from "@/hooks/useModuleCategories";
import ImageUploader from "@/components/catalog/ImageUploader";

type PropertyRecord = {
  id: string;
  applicationId: string;
  ownerUid: string;
  catalogType: string;
  categoryId: string;
  categoryName: string;
  name: string;
  propertyType: string;
  description: string;
  address: string;
  city: string;
  stateName: string;
  pincode: string;
  roomCount: number;
  guestCapacity: number;
  pricePerNight: number;
  amenities: string[];
  status: string;
  isActive: boolean;
  checkInTime: string;
  checkOutTime: string;
  houseRules: string;
  imageURLs: string[];
};

const PROPERTY_TYPES = [
  "Hotel",
  "Resort",
  "Guest House",
  "Homestay",
  "Service Apartment",
  "Hostel",
  "Villa",
  "Lodge",
  "PG",
  "Hall",
  "Other",
];

const AMENITIES = [
  "Wi-Fi",
  "Air Conditioning",
  "Parking",
  "Restaurant",
  "Room Service",
  "Swimming Pool",
  "Power Backup",
  "Laundry",
  "TV",
  "Hot Water",
];

const emptyForm = {
  categoryId: "",
  name: "",
  propertyType: "Hotel",
  description: "",
  address: "",
  city: "",
  stateName: "",
  pincode: "",
  roomCount: "1",
  guestCapacity: "2",
  pricePerNight: "",
  amenities: [] as string[],
  checkInTime: "12:00",
  checkOutTime: "11:00",
  houseRules: "",
  imageURLs: [] as string[],
};

export default function StayPropertiesPage() {
  const { user, applicationId } = useVendorDashboard();

  const {
    categories,
    loading: categoriesLoading,
    error: categoryError,
  } = useModuleCategories("STAY", user?.uid);

  const [properties, setProperties] = useState<PropertyRecord[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setProperties([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const propertiesQuery = query(
      collection(db, "stay_properties"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    return onSnapshot(
      propertiesQuery,
      (snapshot) => {
        setProperties(
          snapshot.docs.map((item) => {
            const data = item.data();

            return {
              id: item.id,
              applicationId: String(data.applicationId ?? ""),
              ownerUid: String(data.ownerUid ?? ""),
              catalogType: String(data.catalogType ?? ""),
              categoryId: String(data.categoryId ?? ""),
              categoryName: String(data.categoryName ?? ""),
              name: String(data.name ?? ""),
              propertyType: String(data.propertyType ?? "Hotel"),
              description: String(data.description ?? ""),
              address: String(data.address ?? ""),
              city: String(data.city ?? ""),
              stateName: String(data.stateName ?? ""),
              pincode: String(data.pincode ?? ""),
              roomCount: Number(data.roomCount ?? 0),
              guestCapacity: Number(data.guestCapacity ?? 0),
              pricePerNight: Number(data.pricePerNight ?? 0),
              amenities: Array.isArray(data.amenities)
                ? data.amenities.filter(
                    (value): value is string =>
                      typeof value === "string"
                  )
                : [],
              status: String(data.status ?? "DRAFT"),
              isActive: data.isActive === true,
              checkInTime: String(data.checkInTime ?? "12:00"),
              checkOutTime: String(data.checkOutTime ?? "11:00"),
              houseRules: String(data.houseRules ?? ""),
              imageURLs: Array.isArray(data.imageURLs)
                ? data.imageURLs.filter(
                    (url: unknown): url is string =>
                      typeof url === "string"
                  )
                : [],
            };
          })
        );
        setLoading(false);
      },
      () => {
        setError(
          "Could not load properties. Check your connection and access rules."
        );
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  const filteredProperties = useMemo(() => {
    const term = search.trim().toLowerCase();

    return properties.filter((property) => {
      const matchesSearch =
        !term ||
        property.name.toLowerCase().includes(term) ||
        property.city.toLowerCase().includes(term) ||
        property.address.toLowerCase().includes(term) ||
        property.propertyType.toLowerCase().includes(term);

      const matchesType =
        typeFilter === "ALL" ||
        property.propertyType === typeFilter;

      return matchesSearch && matchesType;
    });
  }, [properties, search, typeFilter]);

  const activeCount = properties.filter(
    (property) => property.isActive
  ).length;

  const draftCount = properties.filter(
    (property) =>
      !property.isActive &&
      property.status.toUpperCase() === "DRAFT"
  ).length;

  const totalRooms = properties.reduce(
    (total, property) => total + property.roomCount,
    0
  );

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setFormOpen(false);
    setError("");
  }

  function beginEdit(property: PropertyRecord) {
    setForm({
      categoryId: property.categoryId,
      name: property.name,
      propertyType: property.propertyType,
      description: property.description,
      address: property.address,
      city: property.city,
      stateName: property.stateName,
      pincode: property.pincode,
      roomCount: String(property.roomCount),
      guestCapacity: String(property.guestCapacity),
      pricePerNight: String(property.pricePerNight),
      amenities: property.amenities,
      checkInTime: property.checkInTime,
      checkOutTime: property.checkOutTime,
      houseRules: property.houseRules,
      imageURLs: property.imageURLs,
    });

    setEditingId(property.id);
    setFormOpen(true);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleAmenity(amenity: string) {
    setForm((current) => ({
      ...current,
      amenities: current.amenities.includes(amenity)
        ? current.amenities.filter((item) => item !== amenity)
        : [...current.amenities, amenity],
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!user?.uid || !applicationId) {
      setError("Your vendor application could not be identified.");
      return;
    }

    const roomCount = Number(form.roomCount);
    const guestCapacity = Number(form.guestCapacity);
    const pricePerNight = Number(form.pricePerNight);

    if (
      !form.name.trim() ||
      !form.address.trim() ||
      !form.city.trim() ||
      !form.stateName.trim() ||
      !/^\d{6}$/.test(form.pincode.trim())
    ) {
      setError(
        "Enter the property name, complete address, and a valid 6-digit PIN code."
      );
      return;
    }

    if (
      !Number.isInteger(roomCount) ||
      roomCount < 1 ||
      !Number.isInteger(guestCapacity) ||
      guestCapacity < 1 ||
      !Number.isFinite(pricePerNight) ||
      pricePerNight <= 0
    ) {
      setError(
        "Rooms, guest capacity, and nightly price must be valid positive values."
      );
      return;
    }

    const category = categories.find(
      (item) => item.id === form.categoryId
    );

    if (!category || category.isActive === false) {
      setError("Select an active Stay category from JuERP.");
      return;
    }

    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (
      !timePattern.test(form.checkInTime) ||
      !timePattern.test(form.checkOutTime)
    ) {
      setError("Enter valid check-in and check-out times.");
      return;
    }

    if (form.imageURLs.length < 1) {
      setError("Add at least one photo of the property.");
      return;
    }

    setSaving(true);

    const payload = {
      applicationId,
      ownerUid: user.uid,
      categoryId: category.id,
      categoryName: category.name,
      name: form.name.trim(),
      propertyType: form.propertyType,
      description: form.description.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      stateName: form.stateName.trim(),
      pincode: form.pincode.trim(),
      roomCount,
      guestCapacity,
      pricePerNight,
      amenities: form.amenities,
      checkInTime: form.checkInTime,
      checkOutTime: form.checkOutTime,
      houseRules: form.houseRules.trim().slice(0, 1500),
      imageURLs: form.imageURLs,
      currency: "INR",
      status: "DRAFT",
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingId) {
        const current = properties.find(
          (item) => item.id === editingId
        );

        if (
          !current ||
          current.ownerUid !== user.uid ||
          current.applicationId !== applicationId
        ) {
          throw new Error(
            "You do not have permission to edit this property."
          );
        }

        await updateDoc(
          doc(db, "stay_properties", editingId),
          payload
        );

        setSuccess("Property updated successfully.");
      } else {
        await addDoc(collection(db, "stay_properties"), {
          ...payload,
          isActive: false,
          createdAt: serverTimestamp(),
          createdBy: user.uid,
        });

        setSuccess(
          "Property saved as a draft. Complete any required review before publishing."
        );
      }

      setForm(emptyForm);
      setEditingId(null);
      setFormOpen(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save property. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(property: PropertyRecord) {
    setError("");
    setSuccess("");

    if (!user?.uid || !applicationId) return;

    try {
      await updateDoc(doc(db, "stay_properties", property.id), {
        isActive: !property.isActive,
        updatedAt: serverTimestamp(),
      });

      setSuccess(
        property.isActive
          ? "Property marked inactive."
          : "Property marked active."
      );
    } catch {
      setError("Unable to update property status.");
    }
  }

  async function deleteProperty(property: PropertyRecord) {
    const confirmed = window.confirm(
      `Delete "${property.name}"? This action cannot be undone.`
    );

    if (!confirmed || !user?.uid || !applicationId) return;

    setError("");
    setSuccess("");

    try {
      const ownedProperty = properties.find(
        (item) =>
          item.id === property.id &&
          item.ownerUid === user.uid &&
          item.applicationId === applicationId
      );

      if (!ownedProperty) {
        throw new Error("Property not found in your application.");
      }

      await deleteDoc(doc(db, "stay_properties", property.id));
      setSuccess("Property deleted.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete property."
      );
    }
  }

  return (
    <main className="properties-page">
      <style jsx>{`
        .properties-page {
          min-height: 100%;
          padding: 28px;
          color: #07152d;
          background: #f5f7fb;
        }

        .back-link {
          display: inline-block;
          margin-bottom: 12px;
          color: #f47719;
          font-size: 12px;
          font-weight: 750;
          text-decoration: none;
        }

        .back-link:hover {
          text-decoration: underline;
        }

        .hero {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 26px;
          margin-bottom: 22px;
          border-radius: 17px;
          color: #fff;
          background: linear-gradient(115deg, #07152d, #17365f);
        }

        .eyebrow {
          color: #ffad70;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.4px;
          text-transform: uppercase;
        }

        .hero h1 {
          margin: 8px 0;
          font-size: clamp(25px, 4vw, 32px);
          font-weight: 800;
        }

        .hero p {
          max-width: 680px;
          margin: 0;
          color: #d5deeb;
          font-size: 13px;
          line-height: 1.7;
        }

        .hero-icon {
          display: grid;
          place-items: center;
          width: 62px;
          height: 62px;
          flex-shrink: 0;
          border-radius: 16px;
          color: #ff9b50;
          background: rgba(255, 255, 255, 0.12);
          font-size: 29px;
        }

        .primary-button,
        .secondary-button,
        .delete-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 39px;
          padding: 9px 14px;
          border-radius: 9px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 750;
          text-decoration: none;
        }

        .primary-button {
          border: 0;
          color: #fff;
          background: #f47719;
        }

        .primary-button:hover {
          background: #df650d;
        }

        .primary-button:disabled {
          cursor: not-allowed;
          opacity: 0.6;
        }

        .secondary-button {
          border: 1px solid #dce3ed;
          color: #34445c;
          background: #fff;
        }

        .delete-button {
          border: 1px solid #f0c7c7;
          color: #a52c2c;
          background: #fff5f5;
        }

        .message {
          padding: 12px 14px;
          margin-bottom: 15px;
          border-radius: 9px;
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

        .stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 22px;
        }

        .stat-card {
          padding: 18px;
          border: 1px solid #e4eaf2;
          border-radius: 13px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.035);
        }

        .stat-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .stat-label {
          color: #718096;
          font-size: 12px;
          font-weight: 600;
        }

        .stat-icon {
          display: grid;
          place-items: center;
          width: 35px;
          height: 35px;
          border-radius: 10px;
          color: #f47719;
          background: #fff0e5;
          font-size: 17px;
        }

        .stat-value {
          margin: 10px 0 0;
          color: #07152d;
          font-size: 27px;
          font-weight: 800;
        }

        .stat-note {
          margin-top: 3px;
          color: #8792a3;
          font-size: 11px;
        }

        .form-card {
          padding: 22px;
          margin-bottom: 22px;
          border: 1px solid #e4eaf2;
          border-radius: 15px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.035);
        }

        .form-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 20px;
        }

        .form-title {
          margin: 0;
          color: #07152d;
          font-size: 18px;
          font-weight: 800;
        }

        .form-subtitle {
          margin: 6px 0 0;
          color: #8792a3;
          font-size: 12px;
        }

        .section-heading {
          margin: 23px 0 14px;
          padding-bottom: 9px;
          border-bottom: 1px solid #edf0f5;
          color: #07152d;
          font-size: 13px;
          font-weight: 800;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 7px;
          min-width: 0;
        }

        .field.full {
          grid-column: 1 / -1;
        }

        .field label {
          color: #34445c;
          font-size: 12px;
          font-weight: 700;
        }

        .field input,
        .field select,
        .field textarea {
          box-sizing: border-box;
          width: 100%;
          min-height: 43px;
          padding: 10px 12px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          outline: none;
          color: #07152d;
          background: #fff;
          font: inherit;
          font-size: 13px;
        }

        .field textarea {
          min-height: 88px;
          resize: vertical;
        }

        .field input:focus,
        .field select:focus,
        .field textarea:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.12);
        }

        .field-hint {
          color: #8792a3;
          font-size: 11px;
          line-height: 1.5;
        }

        .amenities-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 11px;
        }

        .amenity-option {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px;
          border: 1px solid #e4eaf2;
          border-radius: 8px;
          color: #34445c;
          background: #fff;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .amenity-option input {
          width: 16px;
          height: 16px;
          margin: 0;
          accent-color: #f47719;
        }

        .form-actions {
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 22px;
          padding-top: 18px;
          border-top: 1px solid #edf0f5;
        }

        .toolbar {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(180px, 230px) auto;
          align-items: center;
          gap: 12px;
          margin-bottom: 18px;
        }

        .search,
        .filter {
          box-sizing: border-box;
          width: 100%;
          min-height: 43px;
          padding: 10px 12px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          outline: none;
          color: #07152d;
          background: #fff;
          font-size: 13px;
        }

        .search:focus,
        .filter:focus {
          border-color: #f47719;
        }

        .count {
          color: #718096;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
        }

        .property-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(265px, 1fr));
          gap: 17px;
        }

        .property-card {
          min-width: 0;
          overflow: hidden;
          border: 1px solid #e4eaf2;
          border-radius: 14px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.035);
        }

        .property-image {
          position: relative;
          height: 170px;
          overflow: hidden;
          background: linear-gradient(135deg, #e8edf5, #dce5f1);
        }

        .property-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .image-placeholder {
          display: grid;
          place-items: center;
          width: 100%;
          height: 100%;
          color: #60728b;
          font-size: 36px;
        }

        .status-badge {
          position: absolute;
          top: 12px;
          right: 12px;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 800;
        }

        .active-badge {
          color: #237a43;
          background: #e9f9ee;
        }

        .draft-badge {
          color: #8b5a12;
          background: #fff4d9;
        }

        .property-content {
          padding: 17px;
        }

        .property-type {
          color: #f47719;
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
        }

        .property-name {
          margin: 6px 0;
          color: #07152d;
          font-size: 17px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .category-name {
          color: #718096;
          font-size: 11px;
        }

        .property-address {
          min-height: 38px;
          margin: 9px 0 14px;
          color: #718096;
          font-size: 12px;
          line-height: 1.6;
        }

        .property-metrics {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
          padding: 13px 0;
          border-top: 1px solid #edf0f5;
          border-bottom: 1px solid #edf0f5;
        }

        .metric-value {
          display: block;
          color: #07152d;
          font-size: 14px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .metric-label {
          display: block;
          margin-top: 4px;
          color: #8792a3;
          font-size: 10px;
        }

        .amenity-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 13px;
        }

        .chip {
          padding: 5px 8px;
          border-radius: 20px;
          color: #465a75;
          background: #eef3f9;
          font-size: 10px;
          font-weight: 600;
        }

        .card-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 16px;
        }

        .empty {
          padding: 42px 18px;
          border: 1px dashed #dce3ed;
          border-radius: 12px;
          color: #718096;
          background: #fff;
          text-align: center;
          font-size: 13px;
          line-height: 1.7;
        }

        .empty-icon {
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          margin: 0 auto 12px;
          border-radius: 13px;
          color: #f47719;
          background: #fff0e5;
          font-size: 23px;
        }

        @media (max-width: 850px) {
          .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .toolbar {
            grid-template-columns: 1fr 1fr;
          }

          .count {
            grid-column: 1 / -1;
          }

          .amenities-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .properties-page {
            padding: 16px;
          }

          .hero {
            padding: 20px;
          }

          .hero-icon {
            display: none;
          }

          .form-card {
            padding: 17px;
          }

          .form-grid,
          .toolbar {
            grid-template-columns: 1fr;
          }

          .field.full {
            grid-column: auto;
          }

          .count {
            grid-column: auto;
          }
        }

        @media (max-width: 450px) {
          .stats {
            grid-template-columns: 1fr;
          }

          .amenities-grid {
            grid-template-columns: 1fr;
          }

          .form-actions .primary-button,
          .form-actions .secondary-button {
            flex: 1;
          }
        }
      `}</style>

      <Link href="/stay" className="back-link">
        ← Stay Dashboard
      </Link>

      <section className="hero">
        <div>
          <div className="eyebrow">JUONE · STAY / PROPERTY MANAGEMENT</div>
          <h1>Manage Your Properties</h1>
          <p>
            Add your hotels, resorts, homestays and other properties.
            Maintain their details, facilities, room capacity and nightly
            pricing in one place.
          </p>
        </div>
        <div className="hero-icon">⌂</div>
      </section>

      {error && (
        <div className="message error" role="alert">
          {error}
        </div>
      )}

      {categoryError && (
        <div className="message error" role="alert">
          {categoryError}
        </div>
      )}

      {success && (
        <div className="message success" role="status">
          {success}
        </div>
      )}

      <section className="stats">
        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Total properties</span>
            <span className="stat-icon">⌂</span>
          </div>
          <p className="stat-value">{properties.length}</p>
          <div className="stat-note">Properties in your catalog</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Active properties</span>
            <span className="stat-icon">✓</span>
          </div>
          <p className="stat-value">{activeCount}</p>
          <div className="stat-note">Currently marked active</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Total rooms</span>
            <span className="stat-icon">▦</span>
          </div>
          <p className="stat-value">{totalRooms}</p>
          <div className="stat-note">{draftCount} draft properties</div>
        </article>
      </section>

      <div style={{ marginBottom: 20 }}>
        <button
          type="button"
          className="primary-button"
          onClick={() => {
            if (formOpen && !editingId) {
              resetForm();
            } else {
              setForm(emptyForm);
              setEditingId(null);
              setFormOpen(true);
              setError("");
              setSuccess("");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
        >
          {formOpen && !editingId ? "Close form" : "+ Add property"}
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="form-card">
          <div className="form-header">
            <div>
              <h2 className="form-title">
                {editingId ? "Edit Property" : "Add New Property"}
              </h2>
              <p className="form-subtitle">
                Complete the property details below. Fields marked * are
                required.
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

          <h3 className="section-heading">Property information</h3>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="property-category">Category *</label>
              <select
                id="property-category"
                required
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
                disabled={categoriesLoading}
              >
                <option value="">
                  {categoriesLoading
                    ? "Loading categories..."
                    : "Select category"}
                </option>
                {categories
                  .filter(
                    (item) =>
                      item.isActive || item.id === form.categoryId
                  )
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="property-name">Property name *</label>
              <input
                id="property-name"
                required
                maxLength={120}
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="e.g. Sunrise Residency"
              />
            </div>

            <div className="field">
              <label htmlFor="property-type">Property type *</label>
              <select
                id="property-type"
                value={form.propertyType}
                onChange={(e) =>
                  setForm({ ...form, propertyType: e.target.value })
                }
              >
                {PROPERTY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="property-address">Address *</label>
              <input
                id="property-address"
                required
                maxLength={300}
                value={form.address}
                onChange={(e) =>
                  setForm({ ...form, address: e.target.value })
                }
                placeholder="Street, locality, landmark"
              />
            </div>

            <div className="field">
              <label htmlFor="property-city">City *</label>
              <input
                id="property-city"
                required
                maxLength={100}
                value={form.city}
                onChange={(e) =>
                  setForm({ ...form, city: e.target.value })
                }
                placeholder="City"
              />
            </div>

            <div className="field">
              <label htmlFor="property-state">State *</label>
              <input
                id="property-state"
                required
                maxLength={100}
                value={form.stateName}
                onChange={(e) =>
                  setForm({ ...form, stateName: e.target.value })
                }
                placeholder="State"
              />
            </div>

            <div className="field">
              <label htmlFor="property-pincode">PIN code *</label>
              <input
                id="property-pincode"
                required
                inputMode="numeric"
                maxLength={6}
                value={form.pincode}
                onChange={(e) =>
                  setForm({
                    ...form,
                    pincode: e.target.value.replace(/\D/g, "").slice(0, 6),
                  })
                }
                placeholder="6-digit PIN code"
              />
            </div>
          </div>

          <h3 className="section-heading">Capacity and pricing</h3>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="property-rooms">Number of rooms *</label>
              <input
                id="property-rooms"
                required
                type="number"
                min="1"
                step="1"
                value={form.roomCount}
                onChange={(e) =>
                  setForm({ ...form, roomCount: e.target.value })
                }
              />
            </div>

            <div className="field">
              <label htmlFor="property-capacity">
                Guest capacity per room *
              </label>
              <input
                id="property-capacity"
                required
                type="number"
                min="1"
                step="1"
                value={form.guestCapacity}
                onChange={(e) =>
                  setForm({ ...form, guestCapacity: e.target.value })
                }
              />
            </div>

            <div className="field">
              <label htmlFor="property-price">
                Price per night (₹) *
              </label>
              <input
                id="property-price"
                required
                type="number"
                min="0.01"
                step="0.01"
                value={form.pricePerNight}
                onChange={(e) =>
                  setForm({ ...form, pricePerNight: e.target.value })
                }
                placeholder="e.g. 2500"
              />
            </div>
          </div>

          <h3 className="section-heading">Check-in and check-out</h3>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="property-checkin">Check-in time *</label>
              <input
                id="property-checkin"
                type="time"
                required
                value={form.checkInTime}
                onChange={(e) =>
                  setForm({ ...form, checkInTime: e.target.value })
                }
              />
            </div>

            <div className="field">
              <label htmlFor="property-checkout">Check-out time *</label>
              <input
                id="property-checkout"
                type="time"
                required
                value={form.checkOutTime}
                onChange={(e) =>
                  setForm({ ...form, checkOutTime: e.target.value })
                }
              />
            </div>
          </div>

          <h3 className="section-heading">Property photos</h3>

          {user?.uid && (
            <ImageUploader
              value={form.imageURLs}
              onChange={(imageURLs) =>
                setForm({ ...form, imageURLs })
              }
              ownerUid={user.uid}
              moduleId="STAY"
              disabled={saving}
            />
          )}

          <h3 className="section-heading">Amenities</h3>

          <div className="amenities-grid">
            {AMENITIES.map((amenity) => (
              <label key={amenity} className="amenity-option">
                <input
                  type="checkbox"
                  checked={form.amenities.includes(amenity)}
                  onChange={() => toggleAmenity(amenity)}
                />
                {amenity}
              </label>
            ))}
          </div>

          <h3 className="section-heading">Additional information</h3>

          <div className="form-grid">
            <div className="field full">
              <label htmlFor="property-description">Description</label>
              <textarea
                id="property-description"
                maxLength={2000}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe your property and its main features..."
              />
              <span className="field-hint">
                Maximum 2000 characters.
              </span>
            </div>

            <div className="field full">
              <label htmlFor="property-rules">House rules</label>
              <textarea
                id="property-rules"
                maxLength={1500}
                value={form.houseRules}
                onChange={(e) =>
                  setForm({ ...form, houseRules: e.target.value })
                }
                placeholder="e.g. No smoking, ID required at check-in, quiet hours after 10 pm."
              />
              <span className="field-hint">
                Maximum 1500 characters.
              </span>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={resetForm}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary-button"
              disabled={
                saving ||
                categoriesLoading ||
                categories.length === 0
              }
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save changes"
                  : "Save property"}
            </button>
          </div>
        </form>
      )}

      <section className="toolbar">
        <input
          className="search"
          aria-label="Search properties"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search property, city or address..."
        />

        <select
          className="filter"
          aria-label="Filter by property type"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="ALL">All property types</option>
          {PROPERTY_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <span className="count">
          {filteredProperties.length} properties
        </span>
      </section>

      {loading ? (
        <div className="empty">Loading properties...</div>
      ) : filteredProperties.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">⌂</div>
          <strong style={{ color: "#07152d" }}>
            No properties found
          </strong>
          <p>
            Add your first property or adjust your search and filters.
          </p>
        </div>
      ) : (
        <section className="property-grid">
          {filteredProperties.map((property) => (
            <article key={property.id} className="property-card">
              <div className="property-image">
                {property.imageURLs.length > 0 ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={property.imageURLs[0]}
                    alt={property.name}
                  />
                ) : (
                  <div className="image-placeholder">⌂</div>
                )}

                <span
                  className={`status-badge ${
                    property.isActive
                      ? "active-badge"
                      : "draft-badge"
                  }`}
                >
                  {property.isActive
                    ? "ACTIVE"
                    : property.status || "DRAFT"}
                </span>
              </div>

              <div className="property-content">
                <div className="property-type">
                  {property.propertyType}
                </div>

                <h3 className="property-name">{property.name}</h3>

                {property.categoryName && (
                  <div className="category-name">
                    {property.categoryName}
                  </div>
                )}

                <p className="property-address">
                  {property.address}, {property.city},{" "}
                  {property.stateName} - {property.pincode}
                </p>

                <div className="property-metrics">
                  <div>
                    <span className="metric-value">
                      {property.roomCount}
                    </span>
                    <span className="metric-label">Rooms</span>
                  </div>

                  <div>
                    <span className="metric-value">
                      {property.guestCapacity}
                    </span>
                    <span className="metric-label">
                      Guests / room
                    </span>
                  </div>

                  <div>
                    <span className="metric-value">
                      ₹{property.pricePerNight.toLocaleString("en-IN")}
                    </span>
                    <span className="metric-label">Per night</span>
                  </div>
                </div>

                {property.amenities.length > 0 && (
                  <div className="amenity-chips">
                    {property.amenities.slice(0, 4).map((amenity) => (
                      <span key={amenity} className="chip">
                        {amenity}
                      </span>
                    ))}

                    {property.amenities.length > 4 && (
                      <span className="chip">
                        +{property.amenities.length - 4} more
                      </span>
                    )}
                  </div>
                )}

                <div className="card-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => beginEdit(property)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => void toggleActive(property)}
                  >
                    {property.isActive ? "Deactivate" : "Activate"}
                  </button>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => void deleteProperty(property)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
