// // "use client";

// // import Link from "next/link";
// // import { FormEvent, useEffect, useMemo, useState } from "react";
// // import {
// //   addDoc,
// //   collection,
// //   deleteDoc,
// //   doc,
// //   onSnapshot,
// //   query,
// //   serverTimestamp,
// //   updateDoc,
// //   where,
// // } from "firebase/firestore";
// // import { db } from "@/lib/firebase/config";
// // import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

// // type ServiceRecord = {
// //   id: string;
// //   applicationId: string;
// //   ownerUid: string;
// //   name: string;
// //   category: string;
// //   description: string;
// //   pricingType: "FIXED" | "HOURLY" | "STARTING_FROM";
// //   pricePaise: number;
// //   durationMinutes: number;
// //   serviceArea: string;
// //   preparationNotes: string;
// //   isActive: boolean;
// //   status: string;
// // };

// // const SERVICE_CATEGORIES = [
// //   "Plumbing",
// //   "Electrical",
// //   "Cleaning",
// //   "Appliance Repair",
// //   "AC Service",
// //   "Carpentry",
// //   "Painting",
// //   "Pest Control",
// //   "Beauty and Wellness",
// //   "Laundry",
// //   "Moving and Shifting",
// //   "Home Maintenance",
// //   "Other",
// // ];

// // const PRICING_TYPES = [
// //   { value: "FIXED", label: "Fixed price" },
// //   { value: "HOURLY", label: "Hourly rate" },
// //   { value: "STARTING_FROM", label: "Starting from" },
// // ] as const;

// // const initialForm = {
// //   name: "",
// //   category: "Plumbing",
// //   description: "",
// //   pricingType: "FIXED" as "FIXED" | "HOURLY" | "STARTING_FROM",
// //   priceRupees: "",
// //   durationMinutes: "60",
// //   serviceArea: "",
// //   preparationNotes: "",
// // };

// // export default function HomeServicesListingsPage() {
// //   const { user, applicationId } = useVendorDashboard();

// //   const [services, setServices] = useState<ServiceRecord[]>([]);
// //   const [form, setForm] = useState(initialForm);
// //   const [editingId, setEditingId] = useState<string | null>(null);
// //   const [formOpen, setFormOpen] = useState(false);
// //   const [search, setSearch] = useState("");
// //   const [categoryFilter, setCategoryFilter] = useState("ALL");
// //   const [loading, setLoading] = useState(true);
// //   const [saving, setSaving] = useState(false);
// //   const [error, setError] = useState("");
// //   const [success, setSuccess] = useState("");

// //   useEffect(() => {
// //     if (!user?.uid || !applicationId) {
// //       setLoading(false);
// //       return;
// //     }

// //     const servicesQuery = query(
// //       collection(db, "vendor_catalogs"),
// //       where("applicationId", "==", applicationId),
// //       where("ownerUid", "==", user.uid),
// //       where("catalogType", "==", "HOME_SERVICE")
// //     );

// //     return onSnapshot(
// //       servicesQuery,
// //       (snapshot) => {
// //         setServices(
// //           snapshot.docs.map((item) => {
// //             const data = item.data();

// //             return {
// //               id: item.id,
// //               applicationId: String(data.applicationId ?? ""),
// //               ownerUid: String(data.ownerUid ?? ""),
// //               name: String(data.name ?? ""),
// //               category: String(data.category ?? "Other"),
// //               description: String(data.description ?? ""),
// //               pricingType:
// //                 data.pricingType === "HOURLY" ||
// //                 data.pricingType === "STARTING_FROM"
// //                   ? data.pricingType
// //                   : "FIXED",
// //               pricePaise: Number(data.pricePaise ?? 0),
// //               durationMinutes: Number(data.durationMinutes ?? 60),
// //               serviceArea: String(data.serviceArea ?? ""),
// //               preparationNotes: String(data.preparationNotes ?? ""),
// //               isActive: data.isActive === true,
// //               status: String(data.status ?? "DRAFT"),
// //             };
// //           })
// //         );
// //         setLoading(false);
// //       },
// //       () => {
// //         setError("Unable to load services. Check your connection and access rules.");
// //         setLoading(false);
// //       }
// //     );
// //   }, [user?.uid, applicationId]);

// //   const filteredServices = useMemo(() => {
// //     const term = search.trim().toLowerCase();

// //     return services.filter((service) => {
// //       const matchesSearch =
// //         !term ||
// //         service.name.toLowerCase().includes(term) ||
// //         service.category.toLowerCase().includes(term) ||
// //         service.description.toLowerCase().includes(term) ||
// //         service.serviceArea.toLowerCase().includes(term);

// //       const matchesCategory =
// //         categoryFilter === "ALL" || service.category === categoryFilter;

// //       return matchesSearch && matchesCategory;
// //     });
// //   }, [services, search, categoryFilter]);

// //   function resetForm() {
// //     setForm(initialForm);
// //     setEditingId(null);
// //     setFormOpen(false);
// //   }

// //   function editService(service: ServiceRecord) {
// //     setForm({
// //       name: service.name,
// //       category: service.category,
// //       description: service.description,
// //       pricingType: service.pricingType,
// //       priceRupees: (service.pricePaise / 100).toFixed(2),
// //       durationMinutes: String(service.durationMinutes),
// //       serviceArea: service.serviceArea,
// //       preparationNotes: service.preparationNotes,
// //     });

// //     setEditingId(service.id);
// //     setFormOpen(true);
// //     setError("");
// //     setSuccess("");
// //     window.scrollTo({ top: 0, behavior: "smooth" });
// //   }

// //   async function handleSubmit(event: FormEvent<HTMLFormElement>) {
// //     event.preventDefault();
// //     setError("");
// //     setSuccess("");

// //     if (!user?.uid || !applicationId) {
// //       setError("Your vendor application could not be identified.");
// //       return;
// //     }

// //     const pricePaise = Math.round(Number(form.priceRupees) * 100);
// //     const durationMinutes = Number(form.durationMinutes);

// //     if (!form.name.trim()) {
// //       setError("Enter a service name.");
// //       return;
// //     }

// //     if (
// //       !Number.isSafeInteger(pricePaise) ||
// //       pricePaise <= 0 ||
// //       !Number.isInteger(durationMinutes) ||
// //       durationMinutes < 1
// //     ) {
// //       setError("Enter a valid price and duration.");
// //       return;
// //     }

// //     if (!form.serviceArea.trim()) {
// //       setError("Enter the area or locations where you provide this service.");
// //       return;
// //     }

// //     setSaving(true);

// //     const payload = {
// //       applicationId,
// //       ownerUid: user.uid,
// //       catalogType: "HOME_SERVICE",
// //       name: form.name.trim(),
// //       category: form.category,
// //       description: form.description.trim(),
// //       pricingType: form.pricingType,
// //       pricePaise,
// //       currency: "INR",
// //       durationMinutes,
// //       serviceArea: form.serviceArea.trim(),
// //       preparationNotes: form.preparationNotes.trim(),
// //       isActive: false,
// //       status: "DRAFT",
// //       updatedAt: serverTimestamp(),
// //     };

// //     try {
// //       if (editingId) {
// //         const existing = services.find((item) => item.id === editingId);

// //         if (
// //           !existing ||
// //           existing.ownerUid !== user.uid ||
// //           existing.applicationId !== applicationId
// //         ) {
// //           throw new Error("You do not have permission to edit this service.");
// //         }

// //         await updateDoc(doc(db, "vendor_catalogs", editingId), payload);
// //         setSuccess("Service updated and saved as a draft.");
// //       } else {
// //         await addDoc(collection(db, "vendor_catalogs"), {
// //           ...payload,
// //           createdAt: serverTimestamp(),
// //           createdBy: user.uid,
// //         });
// //         setSuccess(
// //           "Service created as a draft. It is not published or bookable until authorised activation."
// //         );
// //       }

// //       resetForm();
// //     } catch (err) {
// //       setError(
// //         err instanceof Error ? err.message : "Unable to save service."
// //       );
// //     } finally {
// //       setSaving(false);
// //     }
// //   }

// //   async function keepAsDraft(service: ServiceRecord) {
// //     if (!user?.uid || !applicationId) return;

// //     if (
// //       service.ownerUid !== user.uid ||
// //       service.applicationId !== applicationId
// //     ) {
// //       setError("You do not have permission to update this service.");
// //       return;
// //     }

// //     setError("");
// //     setSuccess("");

// //     try {
// //       await updateDoc(doc(db, "vendor_catalogs", service.id), {
// //         isActive: false,
// //         status: "DRAFT",
// //         updatedAt: serverTimestamp(),
// //       });
// //       setSuccess("Service saved as a draft.");
// //     } catch {
// //       setError("Unable to update the service.");
// //     }
// //   }

// //   async function deleteService(service: ServiceRecord) {
// //     if (!window.confirm(`Delete "${service.name}"?`)) return;
// //     if (!user?.uid || !applicationId) return;

// //     setError("");
// //     setSuccess("");

// //     try {
// //       const existing = services.find(
// //         (item) =>
// //           item.id === service.id &&
// //           item.ownerUid === user.uid &&
// //           item.applicationId === applicationId
// //       );

// //       if (!existing) {
// //         throw new Error("Service not found in your application.");
// //       }

// //       await deleteDoc(doc(db, "vendor_catalogs", service.id));
// //       setSuccess("Service deleted.");
// //     } catch (err) {
// //       setError(
// //         err instanceof Error ? err.message : "Unable to delete service."
// //       );
// //     }
// //   }

// //   return (
// //     <main style={styles.page}>
// //       <header style={styles.header}>
// //         <div>
// //           <Link href="/home-services" style={styles.backLink}>
// //             ← Home Services dashboard
// //           </Link>
// //           <div style={styles.eyebrow}>HOME SERVICES</div>
// //           <h1 style={styles.title}>Service listings</h1>
// //           <p style={styles.subtitle}>
// //             Add your services, define pricing and duration, and specify your
// //             service area.
// //           </p>
// //         </div>

// //         <button
// //           type="button"
// //           style={styles.primaryButton}
// //           onClick={() => {
// //             resetForm();
// //             setFormOpen(true);
// //           }}
// //         >
// //           + Add service
// //         </button>
// //       </header>

// //       {error && <div style={styles.error}>{error}</div>}
// //       {success && <div style={styles.success}>{success}</div>}

// //       {formOpen && (
// //         <form onSubmit={handleSubmit} style={styles.formCard}>
// //           <div style={styles.formHeader}>
// //             <div>
// //               <h2 style={styles.formTitle}>
// //                 {editingId ? "Edit service" : "Create a service"}
// //               </h2>
// //               <p style={styles.formSubtitle}>
// //                 Service listings are saved as drafts.
// //               </p>
// //             </div>
// //             <button
// //               type="button"
// //               style={styles.secondaryButton}
// //               onClick={resetForm}
// //             >
// //               Close
// //             </button>
// //           </div>

// //           <div style={styles.formGrid}>
// //             <label style={styles.label}>
// //               Service name *
// //               <input
// //                 required
// //                 maxLength={120}
// //                 value={form.name}
// //                 onChange={(event) =>
// //                   setForm({ ...form, name: event.target.value })
// //                 }
// //                 placeholder="e.g. Bathroom plumbing repair"
// //                 style={styles.input}
// //               />
// //             </label>

// //             <label style={styles.label}>
// //               Category *
// //               <select
// //                 value={form.category}
// //                 onChange={(event) =>
// //                   setForm({ ...form, category: event.target.value })
// //                 }
// //                 style={styles.input}
// //               >
// //                 {SERVICE_CATEGORIES.map((category) => (
// //                   <option key={category} value={category}>
// //                     {category}
// //                   </option>
// //                 ))}
// //               </select>
// //             </label>

// //             <label style={styles.label}>
// //               Pricing model *
// //               <select
// //                 value={form.pricingType}
// //                 onChange={(event) =>
// //                   setForm({
// //                     ...form,
// //                     pricingType: event.target.value as ServiceRecord["pricingType"],
// //                   })
// //                 }
// //                 style={styles.input}
// //               >
// //                 {PRICING_TYPES.map((type) => (
// //                   <option key={type.value} value={type.value}>
// //                     {type.label}
// //                   </option>
// //                 ))}
// //               </select>
// //             </label>

// //             <label style={styles.label}>
// //               Price (₹) *
// //               <input
// //                 required
// //                 type="number"
// //                 min="0.01"
// //                 step="0.01"
// //                 value={form.priceRupees}
// //                 onChange={(event) =>
// //                   setForm({ ...form, priceRupees: event.target.value })
// //                 }
// //                 placeholder="e.g. 499"
// //                 style={styles.input}
// //               />
// //             </label>

// //             <label style={styles.label}>
// //               Estimated duration (minutes) *
// //               <input
// //                 required
// //                 type="number"
// //                 min="1"
// //                 step="1"
// //                 value={form.durationMinutes}
// //                 onChange={(event) =>
// //                   setForm({ ...form, durationMinutes: event.target.value })
// //                 }
// //                 style={styles.input}
// //               />
// //             </label>

// //             <label style={styles.label}>
// //               Service area *
// //               <input
// //                 required
// //                 maxLength={300}
// //                 value={form.serviceArea}
// //                 onChange={(event) =>
// //                   setForm({ ...form, serviceArea: event.target.value })
// //                 }
// //                 placeholder="e.g. Vijayawada and nearby areas"
// //                 style={styles.input}
// //               />
// //             </label>

// //             <label style={{ ...styles.label, gridColumn: "1 / -1" }}>
// //               Description
// //               <textarea
// //                 maxLength={2000}
// //                 value={form.description}
// //                 onChange={(event) =>
// //                   setForm({ ...form, description: event.target.value })
// //                 }
// //                 placeholder="Describe the service and what the customer receives."
// //                 style={{ ...styles.input, minHeight: 90, resize: "vertical" }}
// //               />
// //             </label>

// //             <label style={{ ...styles.label, gridColumn: "1 / -1" }}>
// //               Preparation notes
// //               <textarea
// //                 maxLength={1000}
// //                 value={form.preparationNotes}
// //                 onChange={(event) =>
// //                   setForm({ ...form, preparationNotes: event.target.value })
// //                 }
// //                 placeholder="Optional instructions for the customer."
// //                 style={{ ...styles.input, minHeight: 70, resize: "vertical" }}
// //               />
// //             </label>
// //           </div>

// //           <div style={styles.formActions}>
// //             <button
// //               type="button"
// //               style={styles.secondaryButton}
// //               onClick={resetForm}
// //             >
// //               Cancel
// //             </button>
// //             <button
// //               type="submit"
// //               disabled={saving}
// //               style={styles.primaryButton}
// //             >
// //               {saving ? "Saving..." : editingId ? "Save changes" : "Save service"}
// //             </button>
// //           </div>
// //         </form>
// //       )}

// //       <section style={styles.toolbar}>
// //         <input
// //           value={search}
// //           onChange={(event) => setSearch(event.target.value)}
// //           placeholder="Search service, category, or service area..."
// //           style={styles.search}
// //         />

// //         <select
// //           value={categoryFilter}
// //           onChange={(event) => setCategoryFilter(event.target.value)}
// //           style={styles.filter}
// //         >
// //           <option value="ALL">All categories</option>
// //           {SERVICE_CATEGORIES.map((category) => (
// //             <option key={category} value={category}>
// //               {category}
// //             </option>
// //           ))}
// //         </select>

// //         <span style={styles.count}>{filteredServices.length} services</span>
// //       </section>

// //       {loading ? (
// //         <div style={styles.empty}>Loading services...</div>
// //       ) : filteredServices.length === 0 ? (
// //         <div style={styles.empty}>
// //           <div style={styles.emptyIcon}>✦</div>
// //           <h3 style={{ margin: "0 0 7px" }}>No services found</h3>
// //           <p style={{ margin: 0 }}>
// //             Add your first service or change the search filters.
// //           </p>
// //         </div>
// //       ) : (
// //         <section style={styles.grid}>
// //           {filteredServices.map((service) => (
// //             <article key={service.id} style={styles.card}>
// //               <div style={styles.cardTop}>
// //                 <div style={styles.serviceIcon}>✦</div>
// //                 <span
// //                   style={{
// //                     ...styles.badge,
// //                     ...(service.isActive && service.status === "ACTIVE"
// //                       ? styles.activeBadge
// //                       : styles.draftBadge),
// //                   }}
// //                 >
// //                   {service.isActive && service.status === "ACTIVE"
// //                     ? "ACTIVE"
// //                     : service.status || "DRAFT"}
// //                 </span>
// //               </div>

// //               <div style={styles.category}>{service.category}</div>
// //               <h3 style={styles.serviceName}>{service.name}</h3>
// //               <p style={styles.descriptionText}>
// //                 {service.description || "No description provided."}
// //               </p>

// //               <div style={styles.priceRow}>
// //                 <div>
// //                   <strong style={styles.price}>
// //                     ₹{(service.pricePaise / 100).toLocaleString("en-IN", {
// //                       minimumFractionDigits: 2,
// //                       maximumFractionDigits: 2,
// //                     })}
// //                   </strong>
// //                   <small style={styles.priceType}>
// //                     {service.pricingType.replaceAll("_", " ").toLowerCase()}
// //                   </small>
// //                 </div>
// //                 <div style={styles.duration}>
// //                   <strong>{service.durationMinutes} min</strong>
// //                   <small>Estimated duration</small>
// //                 </div>
// //               </div>

// //               <div style={styles.area}>
// //                 <span style={styles.areaLabel}>Service area</span>
// //                 <span>{service.serviceArea || "Not specified"}</span>
// //               </div>

// //               {service.preparationNotes && (
// //                 <p style={styles.notes}>
// //                   <strong>Customer notes:</strong> {service.preparationNotes}
// //                 </p>
// //               )}

// //               <div style={styles.actions}>
// //                 <button
// //                   type="button"
// //                   style={styles.secondaryButton}
// //                   onClick={() => editService(service)}
// //                 >
// //                   Edit
// //                 </button>
// //                 <button
// //                   type="button"
// //                   style={styles.secondaryButton}
// //                   onClick={() => void keepAsDraft(service)}
// //                 >
// //                   Keep as draft
// //                 </button>
// //                 <button
// //                   type="button"
// //                   style={styles.deleteButton}
// //                   onClick={() => void deleteService(service)}
// //                 >
// //                   Delete
// //                 </button>
// //               </div>
// //             </article>
// //           ))}
// //         </section>
// //       )}
// //     </main>
// //   );
// // }

// // const styles: Record<string, React.CSSProperties> = {
// //   page: { padding: 28, minHeight: "100%", background: "#FFFDFC", color: "#292929" },
// //   header: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 24 },
// //   backLink: { display: "inline-block", color: "#E96C12", textDecoration: "none", fontSize: 12, fontWeight: 700, marginBottom: 14 },
// //   eyebrow: { fontSize: 11, fontWeight: 800, letterSpacing: 1.3, color: "#E96C12" },
// //   title: { margin: "7px 0", fontSize: 28, fontWeight: 800 },
// //   subtitle: { color: "#777", fontSize: 13, lineHeight: 1.6, margin: 0, maxWidth: 650 },
// //   primaryButton: { border: 0, borderRadius: 9, background: "#F07818", color: "#fff", padding: "11px 16px", fontWeight: 700, fontSize: 13, cursor: "pointer" },
// //   secondaryButton: { border: "1px solid #E8DCD0", borderRadius: 8, background: "#fff", color: "#51473F", padding: "9px 12px", fontWeight: 700, fontSize: 12, cursor: "pointer" },
// //   deleteButton: { border: "1px solid #F2C8C4", borderRadius: 8, background: "#FFF5F4", color: "#B42318", padding: "9px 12px", fontWeight: 700, fontSize: 12, cursor: "pointer" },
// //   error: { padding: 12, borderRadius: 9, color: "#B42318", background: "#FFF0F0", marginBottom: 14, fontSize: 13 },
// //   success: { padding: 12, borderRadius: 9, color: "#237A43", background: "#EDFFF3", marginBottom: 14, fontSize: 13 },
// //   formCard: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 15, padding: 22, marginBottom: 24 },
// //   formHeader: { display: "flex", justifyContent: "space-between", gap: 12, alignItems: "start", marginBottom: 20 },
// //   formTitle: { margin: 0, fontSize: 19, fontWeight: 800 },
// //   formSubtitle: { color: "#888", margin: "6px 0 0", fontSize: 12 },
// //   formGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 16 },
// //   label: { display: "flex", flexDirection: "column", gap: 7, fontSize: 12, fontWeight: 700, color: "#51473F" },
// //   input: { width: "100%", boxSizing: "border-box", padding: "11px 12px", border: "1px solid #E5DCD3", borderRadius: 8, outlineColor: "#F07818", color: "#292929", background: "#fff", fontSize: 13 },
// //   formActions: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24 },
// //   toolbar: { display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 18 },
// //   search: { flex: "1 1 250px", padding: "11px 13px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 13, minWidth: 0, background: "#fff" },
// //   filter: { padding: "11px 13px", border: "1px solid #E5DCD3", borderRadius: 9, fontSize: 13, background: "#fff" },
// //   count: { fontSize: 12, color: "#777", fontWeight: 700 },
// //   empty: { textAlign: "center", padding: 45, border: "1px dashed #E5D7CA", borderRadius: 14, background: "#fff", color: "#777" },
// //   emptyIcon: { fontSize: 36, color: "#F07818", marginBottom: 10 },
// //   grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(285px,1fr))", gap: 17 },
// //   card: { background: "#fff", border: "1px solid #F0E5DA", borderRadius: 15, padding: 19, minWidth: 0 },
// //   cardTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
// //   serviceIcon: { width: 42, height: 42, display: "grid", placeItems: "center", borderRadius: 12, background: "#FFF0E2", color: "#E96C12", fontSize: 23 },
// //   badge: { fontSize: 10, fontWeight: 800, padding: "6px 9px", borderRadius: 20 },
// //   activeBadge: { background: "#E9F9EE", color: "#237A43" },
// //   draftBadge: { background: "#FFF1E4", color: "#A9510C" },
// //   category: { color: "#E96C12", fontSize: 11, fontWeight: 800, marginTop: 15 },
// //   serviceName: { fontSize: 17, fontWeight: 800, margin: "5px 0" },
// //   descriptionText: { color: "#777", fontSize: 12, lineHeight: 1.6, minHeight: 38 },
// //   priceRow: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, borderTop: "1px solid #F1E9E2", borderBottom: "1px solid #F1E9E2", padding: "13px 0" },
// //   price: { fontSize: 20, display: "block" },
// //   priceType: { display: "block", color: "#888", fontSize: 10, marginTop: 4, textTransform: "capitalize" },
// //   duration: { display: "flex", flexDirection: "column", gap: 4, textAlign: "right", fontSize: 12 },
// //   area: { display: "flex", flexDirection: "column", gap: 5, marginTop: 12, fontSize: 12 },
// //   areaLabel: { color: "#888", fontSize: 10 },
// //   notes: { color: "#777", fontSize: 11, lineHeight: 1.6, marginTop: 12 },
// //   actions: { display: "flex", gap: 7, flexWrap: "wrap", marginTop: 16 },
// // };




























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

// type ServiceRecord = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   name: string;
//   category: string;
//   description: string;
//   pricingType: "FIXED" | "HOURLY" | "STARTING_FROM";
//   pricePaise: number;
//   durationMinutes: number;
//   serviceArea: string;
//   preparationNotes: string;
//   isActive: boolean;
//   status: string;
// };

// const SERVICE_CATEGORIES = [
//   "Plumbing",
//   "Electrical",
//   "Cleaning",
//   "Appliance Repair",
//   "AC Service",
//   "Carpentry",
//   "Painting",
//   "Pest Control",
//   "Beauty and Wellness",
//   "Laundry",
//   "Moving and Shifting",
//   "Home Maintenance",
//   "Other",
// ];

// const PRICING_TYPES = [
//   { value: "FIXED", label: "Fixed price" },
//   { value: "HOURLY", label: "Hourly rate" },
//   { value: "STARTING_FROM", label: "Starting from" },
// ] as const;

// const initialForm = {
//   name: "",
//   category: "Plumbing",
//   description: "",
//   pricingType: "FIXED" as "FIXED" | "HOURLY" | "STARTING_FROM",
//   priceRupees: "",
//   durationMinutes: "60",
//   serviceArea: "",
//   preparationNotes: "",
// };

// export default function HomeServicesListingsPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [services, setServices] = useState<ServiceRecord[]>([]);
//   const [form, setForm] = useState(initialForm);
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [formOpen, setFormOpen] = useState(false);
//   const [search, setSearch] = useState("");
//   const [categoryFilter, setCategoryFilter] = useState("ALL");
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
//       collection(db, "home_service_items"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     return onSnapshot(
//       servicesQuery,
//       (snapshot) => {
//         setServices(
//           snapshot.docs.map((item) => {
//             const data = item.data();

//             return {
//               id: item.id,
//               applicationId: String(data.applicationId ?? ""),
//               ownerUid: String(data.ownerUid ?? ""),
//               name: String(data.name ?? ""),
//               category: String(data.category ?? "Other"),
//               description: String(data.description ?? ""),
//               pricingType:
//                 data.pricingType === "HOURLY" ||
//                 data.pricingType === "STARTING_FROM"
//                   ? data.pricingType
//                   : "FIXED",
//               pricePaise: Number(data.pricePaise ?? 0),
//               durationMinutes: Number(data.durationMinutes ?? 60),
//               serviceArea: String(data.serviceArea ?? ""),
//               preparationNotes: String(data.preparationNotes ?? ""),
//               isActive: data.isActive === true,
//               status: String(data.status ?? "DRAFT"),
//             };
//           })
//         );
//         setLoading(false);
//       },
//       () => {
//         setError(
//           "Unable to load services. Check your connection and access rules."
//         );
//         setLoading(false);
//       }
//     );
//   }, [user?.uid, applicationId]);

//   const filteredServices = useMemo(() => {
//     const term = search.trim().toLowerCase();

//     return services.filter((service) => {
//       const matchesSearch =
//         !term ||
//         service.name.toLowerCase().includes(term) ||
//         service.category.toLowerCase().includes(term) ||
//         service.description.toLowerCase().includes(term) ||
//         service.serviceArea.toLowerCase().includes(term);

//       const matchesCategory =
//         categoryFilter === "ALL" || service.category === categoryFilter;

//       return matchesSearch && matchesCategory;
//     });
//   }, [services, search, categoryFilter]);

//   function resetForm() {
//     setForm(initialForm);
//     setEditingId(null);
//     setFormOpen(false);
//   }

//   function editService(service: ServiceRecord) {
//     setForm({
//       name: service.name,
//       category: service.category,
//       description: service.description,
//       pricingType: service.pricingType,
//       priceRupees: (service.pricePaise / 100).toFixed(2),
//       durationMinutes: String(service.durationMinutes),
//       serviceArea: service.serviceArea,
//       preparationNotes: service.preparationNotes,
//     });

//     setEditingId(service.id);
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

//     const pricePaise = Math.round(Number(form.priceRupees) * 100);
//     const durationMinutes = Number(form.durationMinutes);

//     if (!form.name.trim()) {
//       setError("Enter a service name.");
//       return;
//     }

//     if (
//       !Number.isSafeInteger(pricePaise) ||
//       pricePaise <= 0 ||
//       !Number.isInteger(durationMinutes) ||
//       durationMinutes < 1
//     ) {
//       setError("Enter a valid price and duration.");
//       return;
//     }

//     if (!form.serviceArea.trim()) {
//       setError("Enter the area or locations where you provide this service.");
//       return;
//     }

//     setSaving(true);

//     const payload = {
//       applicationId,
//       ownerUid: user.uid,
//       name: form.name.trim(),
//       category: form.category,
//       description: form.description.trim(),
//       pricingType: form.pricingType,
//       pricePaise,
//       currency: "INR",
//       durationMinutes,
//       serviceArea: form.serviceArea.trim(),
//       preparationNotes: form.preparationNotes.trim(),
//       isActive: false,
//       status: "DRAFT",
//       updatedAt: serverTimestamp(),
//     };

//     try {
//       if (editingId) {
//         const existing = services.find((item) => item.id === editingId);

//         if (
//           !existing ||
//           existing.ownerUid !== user.uid ||
//           existing.applicationId !== applicationId
//         ) {
//           throw new Error("You do not have permission to edit this service.");
//         }

//         await updateDoc(doc(db, "home_service_items", editingId), payload);
//         setSuccess("Service updated and saved as a draft.");
//       } else {
//         await addDoc(collection(db, "home_service_items"), {          ...payload,
//           createdAt: serverTimestamp(),
//           createdBy: user.uid,
//         });
//         setSuccess(
//           "Service created as a draft. It is not published or bookable until authorised activation."
//         );
//       }

//       resetForm();
//     } catch (err) {
//       setError(
//         err instanceof Error ? err.message : "Unable to save service."
//       );
//     } finally {
//       setSaving(false);
//     }
//   }

//   async function keepAsDraft(service: ServiceRecord) {
//     if (!user?.uid || !applicationId) return;

//     if (
//       service.ownerUid !== user.uid ||
//       service.applicationId !== applicationId
//     ) {
//       setError("You do not have permission to update this service.");
//       return;
//     }

//     setError("");
//     setSuccess("");

//     try {
//       await updateDoc(doc(db, "home_service_items", service.id), {
//         isActive: false,
//         status: "DRAFT",
//         updatedAt: serverTimestamp(),
//       });
//       setSuccess("Service saved as a draft.");
//     } catch {
//       setError("Unable to update the service.");
//     }
//   }

//   async function deleteService(service: ServiceRecord) {
//     if (!window.confirm(`Delete "${service.name}"?`)) return;
//     if (!user?.uid || !applicationId) return;

//     setError("");
//     setSuccess("");

//     try {
//       const existing = services.find(
//         (item) =>
//           item.id === service.id &&
//           item.ownerUid === user.uid &&
//           item.applicationId === applicationId
//       );

//       if (!existing) {
//         throw new Error("Service not found in your application.");
//       }

//       await deleteDoc(doc(db, "home_service_items", service.id));
//       setSuccess("Service deleted.");
//     } catch (err) {
//       setError(
//         err instanceof Error ? err.message : "Unable to delete service."
//       );
//     }
//   }

//   return (
//     <main className="services-page">
//       <style jsx>{`
//         .services-page {
//           min-height: 100%;
//           padding: 28px;
//           color: #242424;
//           background: #fffaf6;
//         }

//         .header {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           flex-wrap: wrap;
//           gap: 16px;
//           margin-bottom: 24px;
//         }

//         .back-link {
//           display: inline-block;
//           margin-bottom: 10px;
//           color: #e87519;
//           font-size: 12px;
//           font-weight: 700;
//           text-decoration: none;
//         }

//         .eyebrow {
//           margin: 0 0 8px;
//           color: #e87519;
//           font-size: 12px;
//           font-weight: 800;
//           letter-spacing: 1.4px;
//           text-transform: uppercase;
//         }

//         h1 {
//           margin: 0;
//           font-size: clamp(25px, 4vw, 32px);
//           font-weight: 800;
//         }

//         .subtitle {
//           margin: 8px 0 0;
//           color: #777;
//           font-size: 14px;
//           line-height: 1.6;
//           max-width: 650px;
//         }

//         .primary-button {
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           min-height: 40px;
//           padding: 10px 16px;
//           border: 0;
//           border-radius: 9px;
//           color: #fff;
//           background: #f47b20;
//           font-size: 13px;
//           font-weight: 800;
//           cursor: pointer;
//         }

//         .primary-button:hover {
//           background: #d96510;
//         }

//         .primary-button:disabled {
//           cursor: not-allowed;
//           opacity: 0.6;
//         }

//         .secondary-button {
//           padding: 9px 12px;
//           border: 1px solid #e8dcd0;
//           border-radius: 8px;
//           color: #51473f;
//           background: #fff;
//           font-size: 12px;
//           font-weight: 700;
//           cursor: pointer;
//         }

//         .delete-button {
//           padding: 9px 12px;
//           border: 1px solid #f2c8c4;
//           border-radius: 8px;
//           color: #b42318;
//           background: #fff5f4;
//           font-size: 12px;
//           font-weight: 700;
//           cursor: pointer;
//         }

//         .message {
//           margin-bottom: 16px;
//           padding: 12px 14px;
//           border-radius: 9px;
//           font-size: 13px;
//           line-height: 1.6;
//         }

//         .error {
//           border: 1px solid #f0c3c3;
//           color: #992525;
//           background: #fff0f0;
//         }

//         .success {
//           border: 1px solid #bfe5cd;
//           color: #216c3f;
//           background: #edfbf2;
//         }

//         .form-card {
//           margin-bottom: 24px;
//           padding: 22px;
//           border: 1px solid #f0e5dc;
//           border-radius: 16px;
//           background: #fff;
//           box-shadow: 0 4px 18px rgba(50, 30, 10, 0.035);
//         }

//         .form-header {
//           display: flex;
//           justify-content: space-between;
//           align-items: flex-start;
//           gap: 12px;
//           margin-bottom: 20px;
//         }

//         .form-title {
//           margin: 0;
//           font-size: 19px;
//           font-weight: 800;
//         }

//         .form-subtitle {
//           margin: 6px 0 0;
//           color: #888;
//           font-size: 12px;
//         }

//         .form-grid {
//           display: grid;
//           grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
//           gap: 16px;
//         }

//         label {
//           display: flex;
//           flex-direction: column;
//           gap: 7px;
//           color: #444;
//           font-size: 12px;
//           font-weight: 700;
//         }

//         input,
//         select,
//         textarea {
//           box-sizing: border-box;
//           width: 100%;
//           min-height: 44px;
//           padding: 11px 12px;
//           border: 1px solid #e8ddd4;
//           border-radius: 9px;
//           outline: none;
//           color: #282828;
//           background: #fff;
//           font: inherit;
//           font-size: 13px;
//         }

//         textarea {
//           min-height: 90px;
//           resize: vertical;
//         }

//         input:focus,
//         select:focus,
//         textarea:focus {
//           border-color: #f47b20;
//           box-shadow: 0 0 0 3px rgba(244, 123, 32, 0.12);
//         }

//         .form-actions {
//           display: flex;
//           justify-content: flex-end;
//           gap: 10px;
//           margin-top: 24px;
//         }

//         .toolbar {
//           display: flex;
//           flex-wrap: wrap;
//           align-items: center;
//           gap: 12px;
//           margin-bottom: 18px;
//         }

//         .search {
//           flex: 1 1 250px;
//           min-width: 0;
//           padding: 11px 13px;
//           border: 1px solid #e5dcd3;
//           border-radius: 9px;
//           background: #fff;
//           font-size: 13px;
//         }

//         .filter {
//           padding: 11px 13px;
//           border: 1px solid #e5dcd3;
//           border-radius: 9px;
//           background: #fff;
//           font-size: 13px;
//         }

//         .count {
//           color: #777;
//           font-size: 12px;
//           font-weight: 700;
//         }

//         .empty {
//           padding: 45px 18px;
//           border: 1px dashed #e5d7ca;
//           border-radius: 14px;
//           color: #777;
//           background: #fff;
//           text-align: center;
//         }

//         .grid {
//           display: grid;
//           grid-template-columns: repeat(auto-fit, minmax(285px, 1fr));
//           gap: 17px;
//         }

//         .card {
//           padding: 19px;
//           border: 1px solid #f0e5da;
//           border-radius: 15px;
//           background: #fff;
//           min-width: 0;
//         }

//         .card-top {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//         }

//         .service-icon {
//           display: grid;
//           place-items: center;
//           width: 42px;
//           height: 42px;
//           border-radius: 12px;
//           background: #fff0e2;
//           color: #e96c12;
//           font-size: 22px;
//         }

//         .badge {
//           padding: 6px 9px;
//           border-radius: 20px;
//           font-size: 10px;
//           font-weight: 800;
//         }

//         .active-badge {
//           color: #237a43;
//           background: #e9f9ee;
//         }

//         .draft-badge {
//           color: #a9510c;
//           background: #fff1e4;
//         }

//         .category {
//           margin-top: 15px;
//           color: #e96c12;
//           font-size: 11px;
//           font-weight: 800;
//         }

//         .service-name {
//           margin: 5px 0;
//           font-size: 17px;
//           font-weight: 800;
//         }

//         .description-text {
//           min-height: 38px;
//           color: #777;
//           font-size: 12px;
//           line-height: 1.6;
//         }

//         .price-row {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           gap: 12px;
//           padding: 13px 0;
//           border-top: 1px solid #f1e9e2;
//           border-bottom: 1px solid #f1e9e2;
//         }

//         .price {
//           display: block;
//           font-size: 20px;
//           font-weight: 800;
//         }

//         .price-type {
//           display: block;
//           margin-top: 4px;
//           color: #888;
//           font-size: 10px;
//           text-transform: capitalize;
//         }

//         .duration {
//           display: flex;
//           flex-direction: column;
//           gap: 4px;
//           text-align: right;
//           font-size: 12px;
//         }

//         .area {
//           display: flex;
//           flex-direction: column;
//           gap: 5px;
//           margin-top: 12px;
//           font-size: 12px;
//         }

//         .area-label {
//           color: #888;
//           font-size: 10px;
//         }

//         .notes {
//           margin-top: 12px;
//           color: #777;
//           font-size: 11px;
//           line-height: 1.6;
//         }

//         .actions {
//           display: flex;
//           flex-wrap: wrap;
//           gap: 7px;
//           margin-top: 16px;
//         }

//         @media (max-width: 700px) {
//           .services-page {
//             padding: 18px;
//           }
//         }
//       `}</style>

//       <header className="header">
//         <div>
//           <Link href="/home-services" className="back-link">
//             ← Home Services dashboard
//           </Link>
//           <p className="eyebrow">Home Services / Catalog</p>
//           <h1>Service listings</h1>
//           <p className="subtitle">
//             Add your services, define pricing and duration, and specify your
//             service area.
//           </p>
//         </div>

//         <button
//           type="button"
//           className="primary-button"
//           onClick={() => {
//             resetForm();
//             setFormOpen(true);
//           }}
//         >
//           + Add service
//         </button>
//       </header>

//       {error && <div className="message error">{error}</div>}
//       {success && <div className="message success">{success}</div>}

//       {formOpen && (
//         <form onSubmit={handleSubmit} className="form-card">
//           <div className="form-header">
//             <div>
//               <h2 className="form-title">
//                 {editingId ? "Edit service" : "Create a service"}
//               </h2>
//               <p className="form-subtitle">
//                 Service listings are saved as drafts.
//               </p>
//             </div>
//             <button
//               type="button"
//               className="secondary-button"
//               onClick={resetForm}
//             >
//               Close
//             </button>
//           </div>

//           <div className="form-grid">
//             <label>
//               Service name *
//               <input
//                 required
//                 maxLength={120}
//                 value={form.name}
//                 onChange={(e) => setForm({ ...form, name: e.target.value })}
//                 placeholder="e.g. Bathroom plumbing repair"
//               />
//             </label>

//             <label>
//               Category *
//               <select
//                 value={form.category}
//                 onChange={(e) =>
//                   setForm({ ...form, category: e.target.value })
//                 }
//               >
//                 {SERVICE_CATEGORIES.map((category) => (
//                   <option key={category} value={category}>
//                     {category}
//                   </option>
//                 ))}
//               </select>
//             </label>

//             <label>
//               Pricing model *
//               <select
//                 value={form.pricingType}
//                 onChange={(e) =>
//                   setForm({
//                     ...form,
//                     pricingType: e.target
//                       .value as ServiceRecord["pricingType"],
//                   })
//                 }
//               >
//                 {PRICING_TYPES.map((type) => (
//                   <option key={type.value} value={type.value}>
//                     {type.label}
//                   </option>
//                 ))}
//               </select>
//             </label>

//             <label>
//               Price (₹) *
//               <input
//                 required
//                 type="number"
//                 min="0.01"
//                 step="0.01"
//                 value={form.priceRupees}
//                 onChange={(e) =>
//                   setForm({ ...form, priceRupees: e.target.value })
//                 }
//                 placeholder="e.g. 499"
//               />
//             </label>

//             <label>
//               Estimated duration (minutes) *
//               <input
//                 required
//                 type="number"
//                 min="1"
//                 step="1"
//                 value={form.durationMinutes}
//                 onChange={(e) =>
//                   setForm({ ...form, durationMinutes: e.target.value })
//                 }
//               />
//             </label>

//             <label>
//               Service area *
//               <input
//                 required
//                 maxLength={300}
//                 value={form.serviceArea}
//                 onChange={(e) =>
//                   setForm({ ...form, serviceArea: e.target.value })
//                 }
//                 placeholder="e.g. Vijayawada and nearby areas"
//               />
//             </label>

//             <label style={{ gridColumn: "1 / -1" }}>
//               Description
//               <textarea
//                 maxLength={2000}
//                 value={form.description}
//                 onChange={(e) =>
//                   setForm({ ...form, description: e.target.value })
//                 }
//                 placeholder="Describe the service and what the customer receives."
//               />
//             </label>

//             <label style={{ gridColumn: "1 / -1" }}>
//               Preparation notes
//               <textarea
//                 maxLength={1000}
//                 value={form.preparationNotes}
//                 onChange={(e) =>
//                   setForm({ ...form, preparationNotes: e.target.value })
//                 }
//                 placeholder="Optional instructions for the customer."
//               />
//             </label>
//           </div>

//           <div className="form-actions">
//             <button
//               type="button"
//               className="secondary-button"
//               onClick={resetForm}
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               disabled={saving}
//               className="primary-button"
//             >
//               {saving
//                 ? "Saving..."
//                 : editingId
//                   ? "Save changes"
//                   : "Save service"}
//             </button>
//           </div>
//         </form>
//       )}

//       <section className="toolbar">
//         <input
//           className="search"
//           value={search}
//           onChange={(e) => setSearch(e.target.value)}
//           placeholder="Search service, category, or service area..."
//         />

//         <select
//           className="filter"
//           value={categoryFilter}
//           onChange={(e) => setCategoryFilter(e.target.value)}
//         >
//           <option value="ALL">All categories</option>
//           {SERVICE_CATEGORIES.map((category) => (
//             <option key={category} value={category}>
//               {category}
//             </option>
//           ))}
//         </select>

//         <span className="count">{filteredServices.length} services</span>
//       </section>

//       {loading ? (
//         <div className="empty">Loading services...</div>
//       ) : filteredServices.length === 0 ? (
//         <div className="empty">
//           <h3 style={{ margin: "0 0 7px" }}>No services found</h3>
//           <p style={{ margin: 0 }}>
//             Add your first service or change the search filters.
//           </p>
//         </div>
//       ) : (
//         <section className="grid">
//           {filteredServices.map((service) => (
//             <article key={service.id} className="card">
//               <div className="card-top">
//                 <div className="service-icon">🔧</div>
//                 <span
//                   className={`badge ${
//                     service.isActive && service.status === "ACTIVE"
//                       ? "active-badge"
//                       : "draft-badge"
//                   }`}
//                 >
//                   {service.isActive && service.status === "ACTIVE"
//                     ? "ACTIVE"
//                     : service.status || "DRAFT"}
//                 </span>
//               </div>

//               <div className="category">{service.category}</div>
//               <h3 className="service-name">{service.name}</h3>
//               <p className="description-text">
//                 {service.description || "No description provided."}
//               </p>

//               <div className="price-row">
//                 <div>
//                   <strong className="price">
//                     ₹
//                     {(service.pricePaise / 100).toLocaleString("en-IN", {
//                       minimumFractionDigits: 2,
//                       maximumFractionDigits: 2,
//                     })}
//                   </strong>
//                   <small className="price-type">
//                     {service.pricingType.replaceAll("_", " ").toLowerCase()}
//                   </small>
//                 </div>
//                 <div className="duration">
//                   <strong>{service.durationMinutes} min</strong>
//                   <small>Estimated duration</small>
//                 </div>
//               </div>

//               <div className="area">
//                 <span className="area-label">Service area</span>
//                 <span>{service.serviceArea || "Not specified"}</span>
//               </div>

//               {service.preparationNotes && (
//                 <p className="notes">
//                   <strong>Customer notes:</strong> {service.preparationNotes}
//                 </p>
//               )}

//               <div className="actions">
//                 <button
//                   type="button"
//                   className="secondary-button"
//                   onClick={() => editService(service)}
//                 >
//                   Edit
//                 </button>
//                 <button
//                   type="button"
//                   className="secondary-button"
//                   onClick={() => void keepAsDraft(service)}
//                 >
//                   Keep as draft
//                 </button>
//                 <button
//                   type="button"
//                   className="delete-button"
//                   onClick={() => void deleteService(service)}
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
import { useModuleCategories } from "@/hooks/useModuleCategories";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type ServiceRecord = {
  id: string;
  applicationId: string;
  ownerUid: string;
  name: string;
  category: string;
  description: string;
  pricingType: "FIXED" | "HOURLY" | "STARTING_FROM";
  pricePaise: number;
  durationMinutes: number;
  serviceArea: string;
  servicePincodes: string[];
  preparationNotes: string;
  isActive: boolean;
  status: string;
};

const PRICING_TYPES = [
  { value: "FIXED", label: "Fixed price" },
  { value: "HOURLY", label: "Hourly rate" },
  { value: "STARTING_FROM", label: "Starting from" },
] as const;

const initialForm = {
  name: "",
  category: "",
  description: "",
  pricingType: "FIXED" as "FIXED" | "HOURLY" | "STARTING_FROM",
  priceRupees: "",
  durationMinutes: "60",
  serviceArea: "",
  servicePincodes: "",
  preparationNotes: "",
};

export default function HomeServicesListingsPage() {
  const { user, applicationId } = useVendorDashboard();

  const {
    categories: serviceCategories,
    loading: serviceCategoriesLoading,
    error: serviceCategoriesError,
  } = useModuleCategories("HOME_SERVICES", user?.uid);

  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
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

    return onSnapshot(
      servicesQuery,
      (snapshot) => {
        setServices(
          snapshot.docs.map((item) => {
            const data = item.data();

            return {
              id: item.id,
              applicationId: String(data.applicationId ?? ""),
              ownerUid: String(data.ownerUid ?? ""),
              name: String(data.name ?? ""),
              category: String(data.category ?? "Other"),
              description: String(data.description ?? ""),
              pricingType:
                data.pricingType === "HOURLY" ||
                data.pricingType === "STARTING_FROM"
                  ? data.pricingType
                  : "FIXED",
              pricePaise: Number(data.pricePaise ?? 0),
              durationMinutes: Number(data.durationMinutes ?? 60),
              serviceArea: String(data.serviceArea ?? ""),
              servicePincodes: Array.isArray(data.servicePincodes)
                ? data.servicePincodes.filter(
                    (p: unknown): p is string => typeof p === "string"
                  )
                : [],
              preparationNotes: String(data.preparationNotes ?? ""),
              isActive: data.isActive === true,
              status: String(data.status ?? "DRAFT"),
            };
          })
        );
        setLoading(false);
      },
      () => {
        setError(
          "Unable to load services. Check your connection and access rules."
        );
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  const categoryFilterOptions = useMemo(() => {
    const names = new Set<string>(
      serviceCategories.map((category) => category.name)
    );

    services.forEach((service) => {
      if (service.category) names.add(service.category);
    });

    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [serviceCategories, services]);

  const filteredServices = useMemo(() => {
    const term = search.trim().toLowerCase();

    return services.filter((service) => {
      const matchesSearch =
        !term ||
        service.name.toLowerCase().includes(term) ||
        service.category.toLowerCase().includes(term) ||
        service.description.toLowerCase().includes(term) ||
        service.serviceArea.toLowerCase().includes(term);

      const matchesCategory =
        categoryFilter === "ALL" || service.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [services, search, categoryFilter]);

  const stats = useMemo(
    () => ({
      total: services.length,
      active: services.filter(
        (service) => service.isActive && service.status === "ACTIVE"
      ).length,
      drafts: services.filter(
        (service) => !service.isActive || service.status !== "ACTIVE"
      ).length,
      categories: new Set(services.map((service) => service.category)).size,
    }),
    [services]
  );

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
    setFormOpen(false);
  }

  function editService(service: ServiceRecord) {
    setForm({
      name: service.name,
      category: service.category,
      description: service.description,
      pricingType: service.pricingType,
      priceRupees: (service.pricePaise / 100).toFixed(2),
      durationMinutes: String(service.durationMinutes),
      serviceArea: service.serviceArea,
      servicePincodes: service.servicePincodes.join(", "),
      preparationNotes: service.preparationNotes,
    });

    setEditingId(service.id);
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

    const pricePaise = Math.round(Number(form.priceRupees) * 100);
    const durationMinutes = Number(form.durationMinutes);

    if (!form.name.trim()) {
      setError("Enter a service name.");
      return;
    }

    const currentService = editingId
      ? services.find((item) => item.id === editingId)
      : undefined;

    const isActiveErpCategory = serviceCategories.some(
      (category) => category.isActive && category.name === form.category
    );

    const isUnchangedLegacyCategory =
      Boolean(currentService) && currentService?.category === form.category;

    if (
      !form.category ||
      (!isActiveErpCategory && !isUnchangedLegacyCategory)
    ) {
      setError("Select a category from the list provided by JuERP.");
      return;
    }

    if (
      !Number.isSafeInteger(pricePaise) ||
      pricePaise <= 0 ||
      !Number.isInteger(durationMinutes) ||
      durationMinutes < 1
    ) {
      setError("Enter a valid price and duration.");
      return;
    }

    if (!form.serviceArea.trim()) {
      setError("Enter the area or locations where you provide this service.");
      return;
    }

    const servicePincodes = Array.from(
      new Set(
        form.servicePincodes
          .split(/[\s,]+/)
          .map((pin) => pin.trim())
          .filter(Boolean)
      )
    );

    if (servicePincodes.length === 0) {
      setError("Add at least one PIN code where you provide this service.");
      return;
    }

    if (servicePincodes.some((pin) => !/^\d{6}$/.test(pin))) {
      setError("Every PIN code must be exactly 6 digits.");
      return;
    }

    if (servicePincodes.length > 100) {
      setError("You can add up to 100 PIN codes.");
      return;
    }

    setSaving(true);

    const payload = {
      applicationId,
      ownerUid: user.uid,
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim(),
      pricingType: form.pricingType,
      pricePaise,
      currency: "INR",
      durationMinutes,
      serviceArea: form.serviceArea.trim(),
      servicePincodes,
      preparationNotes: form.preparationNotes.trim(),
      isActive: false,
      status: "DRAFT",
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingId) {
        const existing = services.find((item) => item.id === editingId);

        if (
          !existing ||
          existing.ownerUid !== user.uid ||
          existing.applicationId !== applicationId
        ) {
          throw new Error("You do not have permission to edit this service.");
        }

        await updateDoc(doc(db, "home_service_items", editingId), payload);
        setSuccess("Service updated and saved as a draft.");
      } else {
        await addDoc(collection(db, "home_service_items"), {
          ...payload,
          createdAt: serverTimestamp(),
          createdBy: user.uid,
        });

        setSuccess(
          "Service created as a draft. It is not published or bookable until authorised activation."
        );
      }

      resetForm();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save service."
      );
    } finally {
      setSaving(false);
    }
  }

  async function keepAsDraft(service: ServiceRecord) {
    if (!user?.uid || !applicationId) return;

    if (
      service.ownerUid !== user.uid ||
      service.applicationId !== applicationId
    ) {
      setError("You do not have permission to update this service.");
      return;
    }

    setError("");
    setSuccess("");

    try {
      await updateDoc(doc(db, "home_service_items", service.id), {
        isActive: false,
        status: "DRAFT",
        updatedAt: serverTimestamp(),
      });
      setSuccess("Service saved as a draft.");
    } catch {
      setError("Unable to update the service.");
    }
  }

  async function deleteService(service: ServiceRecord) {
    if (!window.confirm(`Delete "${service.name}"?`)) return;
    if (!user?.uid || !applicationId) return;

    setError("");
    setSuccess("");

    try {
      const existing = services.find(
        (item) =>
          item.id === service.id &&
          item.ownerUid === user.uid &&
          item.applicationId === applicationId
      );

      if (!existing) {
        throw new Error("Service not found in your application.");
      }

      await deleteDoc(doc(db, "home_service_items", service.id));
      setSuccess("Service deleted.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete service."
      );
    }
  }

  return (
    <main className="services-page">
      <style jsx>{`
        .services-page {
          min-height: 100%;
          padding: 28px;
          background: #f5f7fb;
          color: #07152d;
        }

        .hero {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 26px;
          margin-bottom: 22px;
          color: #fff;
          border-radius: 17px;
          background: linear-gradient(115deg, #07152d, #17365f);
        }

        .hero-label {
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
          max-width: 650px;
          margin: 0;
          color: #d5deeb;
          font-size: 14px;
          line-height: 1.6;
        }

        .hero-icon {
          display: grid;
          place-items: center;
          width: 62px;
          height: 62px;
          flex-shrink: 0;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.12);
          color: #ff9b50;
          font-size: 28px;
        }

        .back-link {
          display: inline-block;
          margin-bottom: 13px;
          color: #f47719;
          font-size: 12px;
          font-weight: 750;
          text-decoration: none;
        }

        .back-link:hover {
          text-decoration: underline;
        }

        .primary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 41px;
          padding: 10px 16px;
          border: 0;
          border-radius: 9px;
          color: white;
          background: #f47719;
          font-size: 13px;
          font-weight: 750;
          cursor: pointer;
        }

        .primary-button:hover {
          background: #df650d;
        }

        .primary-button:disabled {
          cursor: not-allowed;
          opacity: 0.6;
        }

        .secondary-button,
        .delete-button {
          padding: 9px 12px;
          border: 1px solid #dce3ed;
          border-radius: 8px;
          color: #34445c;
          background: #fff;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .delete-button {
          border-color: #f2caca;
          color: #b42318;
          background: #fffafa;
        }

        .messages {
          margin-bottom: 16px;
        }

        .message {
          padding: 12px 14px;
          margin-bottom: 10px;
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
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 22px;
        }

        .stat-card {
          padding: 18px;
          border: 1px solid #e4eaf2;
          border-radius: 13px;
          background: white;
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
          margin-top: 10px;
          color: #07152d;
          font-size: 26px;
          font-weight: 800;
        }

        .stat-note {
          margin-top: 3px;
          color: #8792a3;
          font-size: 11px;
        }

        .form-card,
        .list-card {
          padding: 22px;
          margin-bottom: 22px;
          border: 1px solid #e4eaf2;
          border-radius: 15px;
          background: white;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.035);
        }

        .form-header,
        .section-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 20px;
        }

        .form-title,
        .section-title {
          margin: 0;
          color: #07152d;
          font-size: 18px;
          font-weight: 800;
        }

        .form-subtitle,
        .section-subtitle {
          margin: 6px 0 0;
          color: #7b8798;
          font-size: 12px;
          line-height: 1.5;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 17px;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 7px;
          min-width: 0;
          color: #34445c;
          font-size: 12px;
          font-weight: 700;
        }

        .field.full {
          grid-column: 1 / -1;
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
          font-weight: 400;
        }

        .field textarea {
          min-height: 85px;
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
          font-weight: 400;
          line-height: 1.5;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 22px;
          padding-top: 18px;
          border-top: 1px solid #edf0f5;
        }

        .toolbar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 11px;
          margin-bottom: 18px;
        }

        .search {
          flex: 1 1 250px;
          min-width: 0;
          min-height: 42px;
          padding: 10px 13px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          outline: none;
          color: #07152d;
          background: #fff;
          font-size: 13px;
        }

        .search:focus {
          border-color: #f47719;
        }

        .filter {
          min-height: 42px;
          padding: 10px 13px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          color: #34445c;
          background: #fff;
          font-size: 13px;
        }

        .count {
          color: #718096;
          font-size: 12px;
          font-weight: 700;
        }

        .service-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 15px;
        }

        .service-card {
          min-width: 0;
          padding: 18px;
          border: 1px solid #e4eaf2;
          border-radius: 13px;
          background: #fff;
          transition: box-shadow 0.2s, transform 0.2s;
        }

        .service-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 7px 20px rgba(7, 21, 45, 0.07);
        }

        .card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .service-icon {
          display: grid;
          place-items: center;
          width: 42px;
          height: 42px;
          border-radius: 12px;
          color: #f47719;
          background: #fff0e5;
          font-size: 21px;
        }

        .badge {
          padding: 6px 9px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 800;
        }

        .active-badge {
          color: #237a43;
          background: #e9f9ee;
        }

        .draft-badge {
          color: #a9510c;
          background: #fff1e4;
        }

        .category {
          margin-top: 15px;
          color: #f47719;
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
        }

        .service-name {
          margin: 5px 0;
          color: #07152d;
          font-size: 17px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .description {
          min-height: 39px;
          margin: 7px 0 14px;
          color: #718096;
          font-size: 12px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .price-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 13px 0;
          border-top: 1px solid #edf0f5;
          border-bottom: 1px solid #edf0f5;
        }

        .price {
          display: block;
          color: #07152d;
          font-size: 20px;
          font-weight: 800;
        }

        .price-type,
        .duration small {
          display: block;
          margin-top: 4px;
          color: #8792a3;
          font-size: 10px;
        }

        .duration {
          text-align: right;
          color: #34445c;
          font-size: 12px;
        }

        .area {
          display: flex;
          flex-direction: column;
          gap: 5px;
          margin-top: 13px;
          color: #34445c;
          font-size: 12px;
          overflow-wrap: anywhere;
        }

        .area-label {
          color: #8792a3;
          font-size: 10px;
        }

        .notes {
          margin-top: 12px;
          color: #718096;
          font-size: 11px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .actions {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 16px;
          padding-top: 13px;
          border-top: 1px solid #edf0f5;
        }

        .empty {
          padding: 44px 18px;
          border: 1px dashed #dce3ed;
          border-radius: 13px;
          color: #718096;
          background: #fff;
          text-align: center;
        }

        .empty-icon {
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          margin: 0 auto 13px;
          border-radius: 13px;
          color: #f47719;
          background: #fff0e5;
          font-size: 22px;
        }

        @media (max-width: 1100px) {
          .service-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 850px) {
          .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .services-page {
            padding: 16px;
          }

          .hero {
            padding: 20px;
          }

          .hero-icon {
            display: none;
          }

          .form-card,
          .list-card {
            padding: 16px;
          }

          .form-grid,
          .service-grid {
            grid-template-columns: 1fr;
          }

          .stats {
            gap: 10px;
          }

          .stat-card {
            padding: 14px;
          }

          .stat-value {
            font-size: 23px;
          }

          .form-actions {
            flex-direction: column-reverse;
          }

          .form-actions button {
            width: 100%;
          }

          .section-header {
            flex-direction: column;
          }
        }
      `}</style>

      <Link href="/home-services" className="back-link">
        ← Home Services dashboard
      </Link>

      <section className="hero">
        <div>
          <div className="hero-label">JUONE · HOME SERVICES</div>
          <h1>Manage your services</h1>
          <p>
            Create your service catalogue, set pricing and duration, and
            define the locations where customers can book your services.
          </p>
        </div>
        <div className="hero-icon">🔧</div>
      </section>

      <div className="messages">
        {error && <div className="message error">{error}</div>}
        {success && <div className="message success">{success}</div>}
      </div>

      <section className="stats">
        {[
          {
            label: "Total services",
            value: stats.total,
            icon: "▦",
            note: "Services in your catalogue",
          },
          {
            label: "Active services",
            value: stats.active,
            icon: "✓",
            note: "Currently marked active",
          },
          {
            label: "Draft services",
            value: stats.drafts,
            icon: "✎",
            note: "Not currently active",
          },
          {
            label: "Categories",
            value: stats.categories,
            icon: "◇",
            note: "Categories represented",
          },
        ].map((item) => (
          <article className="stat-card" key={item.label}>
            <div className="stat-top">
              <span className="stat-label">{item.label}</span>
              <span className="stat-icon">{item.icon}</span>
            </div>
            <div className="stat-value">{item.value}</div>
            <div className="stat-note">{item.note}</div>
          </article>
        ))}
      </section>

      {formOpen && (
        <form onSubmit={handleSubmit} className="form-card">
          <div className="form-header">
            <div>
              <h2 className="form-title">
                {editingId ? "Edit service" : "Create a service"}
              </h2>
              <p className="form-subtitle">
                Complete the details below. Your service will be saved as a
                draft.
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
            <label className="field">
              Service name *
              <input
                required
                maxLength={120}
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="e.g. Bathroom plumbing repair"
              />
            </label>

            <label className="field">
              Category *
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
                required
              >
                <option value="">Select a category</option>
                {serviceCategories
                  .filter((category) => category.isActive)
                  .map((category) => (
                    <option key={category.id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                {form.category &&
                  !serviceCategories.some(
                    (category) => category.name === form.category
                  ) && (
                    <option value={form.category}>
                      {form.category} (legacy)
                    </option>
                  )}
              </select>
              {!serviceCategoriesLoading &&
                (serviceCategoriesError ||
                  serviceCategories.length === 0) && (
                  <small className="field-hint">
                    {serviceCategoriesError ||
                      "No categories available. They are managed by JuERP. Contact support if yours are missing."}
                  </small>
                )}
            </label>

            <label className="field">
              Pricing model *
              <select
                value={form.pricingType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    pricingType: e.target.value as ServiceRecord["pricingType"],
                  })
                }
              >
                {PRICING_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              Price (₹) *
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={form.priceRupees}
                onChange={(e) =>
                  setForm({ ...form, priceRupees: e.target.value })
                }
                placeholder="e.g. 499"
              />
            </label>

            <label className="field">
              Estimated duration (minutes) *
              <input
                required
                type="number"
                min="1"
                step="1"
                value={form.durationMinutes}
                onChange={(e) =>
                  setForm({ ...form, durationMinutes: e.target.value })
                }
              />
            </label>

            <label className="field">
              Service area *
              <input
                required
                maxLength={300}
                value={form.serviceArea}
                onChange={(e) =>
                  setForm({ ...form, serviceArea: e.target.value })
                }
                placeholder="e.g. Vijayawada and nearby areas"
              />
            </label>

            <label className="field full">
              Service PIN codes *
              <textarea
                value={form.servicePincodes}
                onChange={(e) =>
                  setForm({ ...form, servicePincodes: e.target.value })
                }
                placeholder="520001, 520002, 520010"
                rows={2}
              />
              <small className="field-hint">
                Customers in these 6-digit PIN codes can book this service.
                Separate PIN codes with commas.
              </small>
            </label>

            <label className="field full">
              Description
              <textarea
                maxLength={2000}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe the service and what the customer receives."
              />
            </label>

            <label className="field full">
              Preparation notes
              <textarea
                maxLength={1000}
                value={form.preparationNotes}
                onChange={(e) =>
                  setForm({ ...form, preparationNotes: e.target.value })
                }
                placeholder="Optional instructions for the customer."
              />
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
                  : "Save service"}
            </button>
          </div>
        </form>
      )}

      <section className="list-card">
        <div className="section-header">
          <div>
            <h2 className="section-title">Your service catalogue</h2>
            <p className="section-subtitle">
              View, search, edit, and manage your listed services.
            </p>
          </div>

          <button
            type="button"
            className="primary-button"
            onClick={() => {
              resetForm();
              setFormOpen(true);
              setError("");
              setSuccess("");
            }}
          >
            + Add service
          </button>
        </div>

        <div className="toolbar">
          <input
            className="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search service, category, or service area..."
          />

          <select
            className="filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="ALL">All categories</option>
            {categoryFilterOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <span className="count">
            {filteredServices.length} services
          </span>
        </div>

        {loading ? (
          <div className="empty">Loading services...</div>
        ) : filteredServices.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">🔧</div>
            <h3 style={{ margin: "0 0 7px", color: "#07152d" }}>
              No services found
            </h3>
            <p style={{ margin: 0 }}>
              Add your first service or change the search filters.
            </p>
          </div>
        ) : (
          <section className="service-grid">
            {filteredServices.map((service) => (
              <article key={service.id} className="service-card">
                <div className="card-top">
                  <div className="service-icon">🔧</div>
                  <span
                    className={`badge ${
                      service.isActive && service.status === "ACTIVE"
                        ? "active-badge"
                        : "draft-badge"
                    }`}
                  >
                    {service.isActive && service.status === "ACTIVE"
                      ? "ACTIVE"
                      : service.status || "DRAFT"}
                  </span>
                </div>

                <div className="category">{service.category}</div>
                <h3 className="service-name">{service.name}</h3>
                <p className="description">
                  {service.description || "No description provided."}
                </p>

                <div className="price-row">
                  <div>
                    <strong className="price">
                      ₹
                      {(service.pricePaise / 100).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </strong>
                    <small className="price-type">
                      {service.pricingType
                        .replaceAll("_", " ")
                        .toLowerCase()}
                    </small>
                  </div>

                  <div className="duration">
                    <strong>{service.durationMinutes} min</strong>
                    <small>Estimated duration</small>
                  </div>
                </div>

                <div className="area">
                  <span className="area-label">Service area</span>
                  <span>{service.serviceArea || "Not specified"}</span>
                </div>

                {service.servicePincodes.length > 0 && (
                  <div className="area">
                    <span className="area-label">Service PIN codes</span>
                    <span>{service.servicePincodes.join(", ")}</span>
                  </div>
                )}

                {service.preparationNotes && (
                  <p className="notes">
                    <strong>Customer notes:</strong>{" "}
                    {service.preparationNotes}
                  </p>
                )}

                <div className="actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => editService(service)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => void keepAsDraft(service)}
                  >
                    Keep as draft
                  </button>
                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => void deleteService(service)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
      </section>
    </main>
  );
}
