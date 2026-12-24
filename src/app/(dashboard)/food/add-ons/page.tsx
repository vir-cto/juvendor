
// "use client";

// import {
//   useCallback,
//   useEffect,
//   useState,
//   type FormEvent,
// } from "react";
// import Link from "next/link";
// import {
//   addDoc,
//   collection,
//   deleteDoc,
//   doc,
//   getDocs,
//   query,
//   serverTimestamp,
//   updateDoc,
//   where,
// } from "firebase/firestore";
// import { db } from "@/lib/firebase/config";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

// type AddOn = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   name: string;
//   description: string;
//   price: number;
//   isAvailable: boolean;
// };

// type AddOnForm = {
//   name: string;
//   description: string;
//   price: string;
//   isAvailable: boolean;
// };

// const emptyForm: AddOnForm = {
//   name: "",
//   description: "",
//   price: "",
//   isAvailable: true,
// };

// function AddOnIcon({
//   name,
//   size = 19,
// }: {
//   name: string;
//   size?: number;
// }) {
//   const common = {
//     width: size,
//     height: size,
//     viewBox: "0 0 24 24",
//     fill: "none",
//     stroke: "currentColor",
//     strokeWidth: 1.8,
//     strokeLinecap: "round" as const,
//     strokeLinejoin: "round" as const,
//     "aria-hidden": true as const,
//   };

//   switch (name) {
//     case "plus":
//       return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
//     case "edit":
//       return <svg {...common}><path d="m15 5 4 4M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" /></svg>;
//     case "delete":
//       return <svg {...common}><path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7M14 10v7" /></svg>;
//     case "check":
//       return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>;
//     case "close":
//       return <svg {...common}><path d="m6 6 12 12M18 6 6 18" /></svg>;
//     case "food":
//       return <svg {...common}><path d="M3 11h18M5 11a7 7 0 0 1 14 0M5 11v2a7 7 0 0 0 14 0v-2" /></svg>;
//     case "arrow":
//       return <svg {...common}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
//     default:
//       return <svg {...common}><circle cx="12" cy="12" r="9" /></svg>;
//   }
// }

// export default function FoodAddOnsPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [addOns, setAddOns] = useState<AddOn[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [search, setSearch] = useState("");
//   const [availabilityFilter, setAvailabilityFilter] = useState("ALL");
//   const [modalOpen, setModalOpen] = useState(false);
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [form, setForm] = useState<AddOnForm>(emptyForm);

//   const loadAddOns = useCallback(async () => {
//     setLoading(true);
//     setError("");

//     try {
//       const addOnQuery = query(
//         collection(db, "food_add_ons"),
//         where("applicationId", "==", applicationId),
//         where("ownerUid", "==", user.uid)
//       );

//       const snapshot = await getDocs(addOnQuery);

//       setAddOns(
//         snapshot.docs.map((addOnDoc) => ({
//           id: addOnDoc.id,
//           ...(addOnDoc.data() as Omit<AddOn, "id">),
//         }))
//       );
//     } catch (caughtError) {
//       console.error("Unable to load add-ons:", caughtError);
//       setError("Unable to load add-ons. Check your Firestore security rules.");
//     } finally {
//       setLoading(false);
//     }
//   }, [applicationId, user.uid]);

//   useEffect(() => {
//     void loadAddOns();
//   }, [loadAddOns]);

//   const filteredAddOns = addOns.filter((item) => {
//     const term = search.trim().toLowerCase();

//     const matchesSearch =
//       !term ||
//       item.name.toLowerCase().includes(term) ||
//       item.description.toLowerCase().includes(term);

//     const matchesAvailability =
//       availabilityFilter === "ALL" ||
//       (availabilityFilter === "AVAILABLE" && item.isAvailable) ||
//       (availabilityFilter === "UNAVAILABLE" && !item.isAvailable);

//     return matchesSearch && matchesAvailability;
//   });

//   const resetForm = () => {
//     setForm(emptyForm);
//     setEditingId(null);
//     setModalOpen(false);
//   };

//   const openCreate = () => {
//     setError("");
//     setSuccess("");
//     setForm(emptyForm);
//     setEditingId(null);
//     setModalOpen(true);
//   };

//   const openEdit = (item: AddOn) => {
//     setError("");
//     setSuccess("");
//     setEditingId(item.id);
//     setForm({
//       name: item.name,
//       description: item.description,
//       price: String(item.price),
//       isAvailable: item.isAvailable,
//     });
//     setModalOpen(true);
//   };

//   const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
//     event.preventDefault();
//     setError("");
//     setSuccess("");

//     const name = form.name.trim();
//     const description = form.description.trim();
//     const price = Number(form.price);

//     if (name.length < 2) {
//       setError("Add-on name must contain at least two characters.");
//       return;
//     }

//     if (!Number.isFinite(price) || price < 0 || price > 1000000) {
//       setError("Enter a valid add-on price of zero or more.");
//       return;
//     }

//     const duplicate = addOns.some(
//       (item) =>
//         item.id !== editingId &&
//         item.name.trim().toLowerCase() === name.toLowerCase()
//     );

//     if (duplicate) {
//       setError("An add-on with this name already exists.");
//       return;
//     }

//     setSaving(true);

//     try {
//       const payload = {
//         applicationId,
//         ownerUid: user.uid,
//         name,
//         description,
//         price: Math.round(price * 100) / 100,
//         isAvailable: form.isAvailable,
//         updatedAt: serverTimestamp(),
//       };

//       if (editingId) {
//         const current = addOns.find((item) => item.id === editingId);

//         if (
//           !current ||
//           current.ownerUid !== user.uid ||
//           current.applicationId !== applicationId
//         ) {
//           throw new Error("You cannot edit this add-on.");
//         }

//         await updateDoc(doc(db, "food_add_ons", editingId), payload);
//         setSuccess("Add-on updated successfully.");
//       } else {
//         await addDoc(collection(db, "food_add_ons"), {
//           ...payload,
//           createdAt: serverTimestamp(),
//         });
//         setSuccess("Add-on created successfully.");
//       }

//       resetForm();
//       await loadAddOns();
//     } catch (caughtError) {
//       console.error("Unable to save add-on:", caughtError);
//       setError(
//         caughtError instanceof Error
//           ? caughtError.message
//           : "Unable to save this add-on."
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   const toggleAvailability = async (item: AddOn) => {
//     setError("");
//     setSuccess("");

//     try {
//       if (
//         item.ownerUid !== user.uid ||
//         item.applicationId !== applicationId
//       ) {
//         throw new Error("You cannot update this add-on.");
//       }

//       await updateDoc(doc(db, "food_add_ons", item.id), {
//         isAvailable: !item.isAvailable,
//         updatedAt: serverTimestamp(),
//       });

//       setAddOns((previous) =>
//         previous.map((current) =>
//           current.id === item.id
//             ? { ...current, isAvailable: !current.isAvailable }
//             : current
//         )
//       );

//       setSuccess(
//         item.isAvailable
//           ? "Add-on marked unavailable."
//           : "Add-on marked available."
//       );
//     } catch (caughtError) {
//       console.error("Unable to update add-on:", caughtError);
//       setError("Unable to change add-on availability.");
//     }
//   };

//   const removeAddOn = async (item: AddOn) => {
//     if (
//       !window.confirm(
//         `Delete "${item.name}"? If it is used by existing orders, ensure those order records remain intact.`
//       )
//     ) {
//       return;
//     }

//     setError("");
//     setSuccess("");

//     try {
//       if (
//         item.ownerUid !== user.uid ||
//         item.applicationId !== applicationId
//       ) {
//         throw new Error("You cannot delete this add-on.");
//       }

//       await deleteDoc(doc(db, "food_add_ons", item.id));

//       setAddOns((previous) =>
//         previous.filter((current) => current.id !== item.id)
//       );

//       setSuccess("Add-on deleted.");
//     } catch (caughtError) {
//       console.error("Unable to delete add-on:", caughtError);
//       setError("Unable to delete this add-on.");
//     }
//   };

//   return (
//     <div className="addons-page">
//       <header className="addons-header">
//         <div>
//           <div className="addons-breadcrumb">
//             <Link href="/food">Food</Link>
//             <span>/</span>
//             <strong>Add-ons</strong>
//           </div>
//           <h1>Add-ons & Customizations</h1>
//           <p>Manage optional extras customers can add to their food orders.</p>
//         </div>

//         <button
//           type="button"
//           className="addons-primary-button"
//           onClick={openCreate}
//         >
//           <AddOnIcon name="plus" />
//           Add new add-on
//         </button>
//       </header>

//       {error && (
//         <div className="addons-alert addons-alert-error" role="alert">
//           <span>{error}</span>
//           <button type="button" onClick={() => setError("")}>×</button>
//         </div>
//       )}

//       {success && (
//         <div className="addons-alert addons-alert-success" role="status">
//           <span>{success}</span>
//           <button type="button" onClick={() => setSuccess("")}>×</button>
//         </div>
//       )}

//       <section className="addons-info-banner">
//         <span className="addons-info-icon">
//           <AddOnIcon name="food" size={25} />
//         </span>
//         <div>
//           <h2>Make your menu more flexible</h2>
//           <p>
//             Create extras such as cheese, sauces, toppings, or additional
//             portions. These records define add-ons; attaching them to
//             particular menu items requires a separate menu-item association.
//           </p>
//         </div>
//       </section>

//       <section className="addons-stats">
//         <article>
//           <span className="addons-stat-icon">
//             <AddOnIcon name="food" size={21} />
//           </span>
//           <div>
//             <small>Total add-ons</small>
//             <strong>{loading ? "—" : addOns.length}</strong>
//           </div>
//         </article>

//         <article>
//           <span className="addons-stat-icon addons-stat-green">
//             <AddOnIcon name="check" size={21} />
//           </span>
//           <div>
//             <small>Available</small>
//             <strong>
//               {loading
//                 ? "—"
//                 : addOns.filter((item) => item.isAvailable).length}
//             </strong>
//           </div>
//         </article>

//         <article>
//           <span className="addons-stat-icon addons-stat-purple">
//             <AddOnIcon name="food" size={21} />
//           </span>
//           <div>
//             <small>Unavailable</small>
//             <strong>
//               {loading
//                 ? "—"
//                 : addOns.filter((item) => !item.isAvailable).length}
//             </strong>
//           </div>
//         </article>
//       </section>

//       <section className="addons-panel">
//         <div className="addons-panel-heading">
//           <div>
//             <h2>Your add-ons</h2>
//             <p>Search and manage your saved extras.</p>
//           </div>
//         </div>

//         <div className="addons-filters">
//           <input
//             value={search}
//             onChange={(event) => setSearch(event.target.value)}
//             placeholder="Search add-ons..."
//             aria-label="Search add-ons"
//           />

//           <select
//             value={availabilityFilter}
//             onChange={(event) => setAvailabilityFilter(event.target.value)}
//             aria-label="Filter add-on availability"
//           >
//             <option value="ALL">All availability</option>
//             <option value="AVAILABLE">Available</option>
//             <option value="UNAVAILABLE">Unavailable</option>
//           </select>
//         </div>

//         {loading ? (
//           <div className="addons-empty">
//             <div className="addons-spinner" />
//             <p>Loading add-ons...</p>
//           </div>
//         ) : filteredAddOns.length === 0 ? (
//           <div className="addons-empty">
//             <span className="addons-empty-icon">
//               <AddOnIcon name="plus" size={27} />
//             </span>
//             <h3>
//               {addOns.length === 0
//                 ? "No add-ons created yet"
//                 : "No matching add-ons"}
//             </h3>
//             <p>
//               {addOns.length === 0
//                 ? "Add your first extra, topping, or customization."
//                 : "Try a different search or availability filter."}
//             </p>
//             {addOns.length === 0 && (
//               <button
//                 type="button"
//                 className="addons-primary-button"
//                 onClick={openCreate}
//               >
//                 <AddOnIcon name="plus" />
//                 Create your first add-on
//               </button>
//             )}
//           </div>
//         ) : (
//           <div className="addons-grid">
//             {filteredAddOns.map((item) => (
//               <article className="addons-card" key={item.id}>
//                 <div className="addons-card-top">
//                   <span className="addons-card-icon">
//                     <AddOnIcon name="food" size={23} />
//                   </span>

//                   <span
//                     className={`addons-availability ${
//                       item.isAvailable
//                         ? "addons-available"
//                         : "addons-unavailable"
//                     }`}
//                   >
//                     <span />
//                     {item.isAvailable ? "Available" : "Unavailable"}
//                   </span>
//                 </div>

//                 <h3>{item.name}</h3>
//                 <p className="addons-description">
//                   {item.description || "No description added."}
//                 </p>

//                 <div className="addons-card-price">
//                   <span>Additional price</span>
//                   <strong>₹{Number(item.price).toFixed(2)}</strong>
//                 </div>

//                 <div className="addons-card-actions">
//                   <button
//                     type="button"
//                     onClick={() => openEdit(item)}
//                   >
//                     <AddOnIcon name="edit" size={15} />
//                     Edit
//                   </button>

//                   <button
//                     type="button"
//                     onClick={() => void toggleAvailability(item)}
//                   >
//                     {item.isAvailable ? "Disable" : "Enable"}
//                   </button>

//                   <button
//                     type="button"
//                     className="addons-delete-button"
//                     onClick={() => void removeAddOn(item)}
//                     aria-label={`Delete ${item.name}`}
//                   >
//                     <AddOnIcon name="delete" size={15} />
//                   </button>
//                 </div>
//               </article>
//             ))}
//           </div>
//         )}
//       </section>

//       {modalOpen && (
//         <div
//           className="addons-modal-backdrop"
//           role="presentation"
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget && !saving) {
//               resetForm();
//             }
//           }}
//         >
//           <section
//             className="addons-modal"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="addons-modal-title"
//           >
//             <div className="addons-modal-header">
//               <div>
//                 <h2 id="addons-modal-title">
//                   {editingId ? "Edit add-on" : "Create add-on"}
//                 </h2>
//                 <p>Configure the name, price, and availability.</p>
//               </div>

//               <button
//                 type="button"
//                 onClick={resetForm}
//                 disabled={saving}
//                 aria-label="Close dialog"
//               >
//                 <AddOnIcon name="close" />
//               </button>
//             </div>

//             <form onSubmit={handleSubmit}>
//               <div className="addons-modal-body">
//                 <label>
//                   Add-on name <span>*</span>
//                   <input
//                     value={form.name}
//                     onChange={(event) =>
//                       setForm((previous) => ({
//                         ...previous,
//                         name: event.target.value,
//                       }))
//                     }
//                     placeholder="e.g. Extra Cheese"
//                     maxLength={100}
//                     required
//                     autoFocus
//                   />
//                 </label>

//                 <label>
//                   Additional price (₹) <span>*</span>
//                   <input
//                     type="number"
//                     min="0"
//                     max="1000000"
//                     step="0.01"
//                     value={form.price}
//                     onChange={(event) =>
//                       setForm((previous) => ({
//                         ...previous,
//                         price: event.target.value,
//                       }))
//                     }
//                     placeholder="e.g. 25.00"
//                     required
//                   />
//                   <small>Use 0 for an add-on with no extra charge.</small>
//                 </label>

//                 <label>
//                   Description
//                   <textarea
//                     value={form.description}
//                     onChange={(event) =>
//                       setForm((previous) => ({
//                         ...previous,
//                         description: event.target.value,
//                       }))
//                     }
//                     placeholder="Describe the extra..."
//                     rows={3}
//                     maxLength={500}
//                   />
//                 </label>

//                 <label className="addons-checkbox-row">
//                   <input
//                     type="checkbox"
//                     checked={form.isAvailable}
//                     onChange={(event) =>
//                       setForm((previous) => ({
//                         ...previous,
//                         isAvailable: event.target.checked,
//                       }))
//                     }
//                   />
//                   <span>
//                     <strong>Available for selection</strong>
//                     <small>Make this add-on available for use.</small>
//                   </span>
//                 </label>
//               </div>

//               <div className="addons-modal-footer">
//                 <button
//                   type="button"
//                   className="addons-cancel"
//                   onClick={resetForm}
//                   disabled={saving}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   className="addons-primary-button"
//                   disabled={saving}
//                 >
//                   {saving
//                     ? "Saving..."
//                     : editingId
//                       ? "Save changes"
//                       : "Create add-on"}
//                 </button>
//               </div>
//             </form>
//           </section>
//         </div>
//       )}

//       <style jsx>{`
//         .addons-page { max-width: 1500px; margin: 0 auto; color: #242424; }
//         .addons-header { display: flex; align-items: flex-end; justify-content: space-between; gap: 18px; margin-bottom: 24px; }
//         .addons-breadcrumb { display: flex; gap: 9px; margin-bottom: 12px; color: #777777; font-size: 11px; }
//         .addons-breadcrumb a { color: inherit; text-decoration: none; }
//         .addons-breadcrumb strong { color: #444444; }
//         .addons-header h1 { margin: 0 0 8px; font-size: 28px; font-weight: 800; letter-spacing: -.7px; }
//         .addons-header p { margin: 0; color: #777777; font-size: 12px; line-height: 1.7; }
//         .addons-primary-button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 41px; padding: 11px 15px; border: 0; border-radius: 10px; background: #F47B20; color: #fff; cursor: pointer; font: inherit; font-size: 11px; font-weight: 800; white-space: nowrap; }
//         .addons-primary-button:hover { background: #D96510; }
//         .addons-primary-button:disabled { opacity: .6; cursor: not-allowed; }
//         .addons-alert { display: flex; justify-content: space-between; gap: 12px; padding: 12px 14px; margin-bottom: 15px; border: 1px solid; border-radius: 10px; font-size: 11px; line-height: 1.7; }
//         .addons-alert button { border: 0; background: transparent; cursor: pointer; font-size: 19px; }
//         .addons-alert-error { border-color: #fecaca; background: #fef2f2; color: #991b1b; }
//         .addons-alert-success { border-color: #bbf7d0; background: #f0fdf4; color: #166534; }
//         .addons-info-banner { display: flex; align-items: flex-start; gap: 14px; padding: 18px; border: 1px solid #ffdfc1; border-radius: 14px; background: #FFFAF6; }
//         .addons-info-icon { display: grid; width: 43px; height: 43px; flex-shrink: 0; place-items: center; border-radius: 13px; background: #fff; color: #D96510; }
//         .addons-info-banner h2 { margin: 2px 0 7px; color: #9a3412; font-size: 13px; font-weight: 800; }
//         .addons-info-banner p { margin: 0; color: #9a3412; font-size: 10px; line-height: 1.8; }
//         .addons-stats { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 14px; margin: 18px 0 20px; }
//         .addons-stats article { display: flex; align-items: center; gap: 13px; padding: 17px; border: 1px solid #F0E5DC; border-radius: 14px; background: #fff; }
//         .addons-stat-icon { display: grid; width: 43px; height: 43px; flex-shrink: 0; place-items: center; border-radius: 13px; background: #FFF1E4; color: #D96510; }
//         .addons-stat-green { background: #dcfce7; color: #15803d; }
//         .addons-stat-purple { background: #f3e8ff; color: #7c3aed; }
//         .addons-stats article > div { display: flex; flex-direction: column; gap: 6px; }
//         .addons-stats small { color: #777777; font-size: 10px; }
//         .addons-stats strong { font-size: 21px; font-weight: 800; }
//         .addons-panel { overflow: hidden; border: 1px solid #F0E5DC; border-radius: 16px; background: #fff; }
//         .addons-panel-heading { padding: 21px 21px 0; }
//         .addons-panel-heading h2 { margin: 0 0 6px; font-size: 15px; font-weight: 800; }
//         .addons-panel-heading p { margin: 0; color: #777777; font-size: 11px; }
//         .addons-filters { display: flex; gap: 10px; padding: 17px 21px; }
//         .addons-filters input { flex: 1; min-width: 0; height: 41px; padding: 10px 12px; border: 1px solid #E8DDD4; border-radius: 9px; outline: none; font: inherit; font-size: 11px; }
//         .addons-filters select { min-width: 160px; padding: 10px; border: 1px solid #E8DDD4; border-radius: 9px; background: #fff; color: #444444; font: inherit; font-size: 10px; }
//         .addons-filters input:focus, .addons-filters select:focus { border-color: #F47B20; box-shadow: 0 0 0 3px rgba(249,115,22,.08); }
//         .addons-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 14px; padding: 0 21px 21px; }
//         .addons-card { display: flex; flex-direction: column; min-width: 0; padding: 17px; border: 1px solid #F0E5DC; border-radius: 13px; background: #fff; }
//         .addons-card-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 16px; }
//         .addons-card-icon { display: grid; width: 43px; height: 43px; flex-shrink: 0; place-items: center; border-radius: 13px; background: #FFF1E4; color: #D96510; }
//         .addons-availability { display: inline-flex; align-items: center; gap: 6px; padding: 6px 8px; border-radius: 999px; font-size: 9px; font-weight: 800; white-space: nowrap; }
//         .addons-availability > span { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
//         .addons-available { background: #dcfce7; color: #166534; }
//         .addons-unavailable { background: #FFF8F2; color: #666666; }
//         .addons-card h3 { margin: 0 0 7px; overflow-wrap: anywhere; font-size: 13px; font-weight: 800; }
//         .addons-description { min-height: 35px; margin: 0; color: #777777; font-size: 10px; line-height: 1.7; }
//         .addons-card-price { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 17px 0; padding: 12px 0; border-top: 1px solid #FFF8F2; border-bottom: 1px solid #FFF8F2; }
//         .addons-card-price span { color: #777777; font-size: 10px; }
//         .addons-card-price strong { color: #D96510; font-size: 16px; font-weight: 800; }
//         .addons-card-actions { display: flex; align-items: center; gap: 6px; margin-top: auto; }
//         .addons-card-actions button { display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-height: 32px; padding: 7px 9px; border: 1px solid #F0E5DC; border-radius: 8px; background: #fff; color: #666666; cursor: pointer; font: inherit; font-size: 9px; font-weight: 800; }
//         .addons-card-actions button:hover { border-color: #fed7aa; background: #FFFAF6; color: #D96510; }
//         .addons-card-actions .addons-delete-button { margin-left: auto; }
//         .addons-card-actions .addons-delete-button:hover { border-color: #fecaca; background: #fef2f2; color: #b91c1c; }
//         .addons-empty { display: flex; min-height: 220px; flex-direction: column; align-items: center; justify-content: center; padding: 25px; text-align: center; }
//         .addons-empty-icon { display: grid; width: 55px; height: 55px; place-items: center; border-radius: 16px; background: #FFF1E4; color: #D96510; }
//         .addons-empty h3 { margin: 15px 0 7px; font-size: 14px; }
//         .addons-empty p { margin: 0 0 16px; color: #777777; font-size: 11px; line-height: 1.7; }
//         .addons-spinner { width: 25px; height: 25px; border: 3px solid #ffedd5; border-top-color: #F47B20; border-radius: 50%; animation: addon-spin .8s linear infinite; }
//         .addons-modal-backdrop { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; overflow-y: auto; padding: 20px; background: rgba(41,37,36,.45); }
//         .addons-modal { width: 100%; max-width: 490px; max-height: calc(100vh - 40px); overflow-y: auto; border: 1px solid #F0E5DC; border-radius: 17px; background: #fff; box-shadow: 0 25px 70px rgba(41,37,36,.18); }
//         .addons-modal-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 15px; padding: 21px; border-bottom: 1px solid #FFF8F2; }
//         .addons-modal-header h2 { margin: 0 0 7px; font-size: 16px; font-weight: 800; }
//         .addons-modal-header p { margin: 0; color: #777777; font-size: 11px; }
//         .addons-modal-header button { display: grid; width: 33px; height: 33px; flex-shrink: 0; place-items: center; border: 1px solid #F0E5DC; border-radius: 9px; background: #fff; color: #666666; cursor: pointer; }
//         .addons-modal-body { display: flex; flex-direction: column; gap: 17px; padding: 21px; }
//         .addons-modal-body > label:not(.addons-checkbox-row) { display: flex; flex-direction: column; gap: 8px; color: #444444; font-size: 11px; font-weight: 700; }
//         .addons-modal-body label > span { color: #D96510; }
//         .addons-modal-body input:not([type="checkbox"]), .addons-modal-body textarea { width: 100%; min-height: 42px; padding: 11px 12px; border: 1px solid #E8DDD4; border-radius: 9px; outline: none; color: #242424; font: inherit; font-size: 11px; }
//         .addons-modal-body textarea { resize: vertical; line-height: 1.7; }
//         .addons-modal-body input:focus, .addons-modal-body textarea:focus { border-color: #F47B20; box-shadow: 0 0 0 3px rgba(249,115,22,.08); }
//         .addons-modal-body small { color: #777777; font-size: 10px; font-weight: 400; }
//         .addons-checkbox-row { display: flex; align-items: flex-start; gap: 10px; padding: 13px; border: 1px solid #F0E5DC; border-radius: 10px; cursor: pointer; }
//         .addons-checkbox-row input { width: 16px; height: 16px; margin-top: 2px; accent-color: #F47B20; }
//         .addons-checkbox-row > span { display: flex; flex-direction: column; gap: 5px; }
//         .addons-checkbox-row strong { color: #444444; font-size: 11px; }
//         .addons-checkbox-row small { color: #777777; font-size: 10px; line-height: 1.6; }
//         .addons-modal-footer { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 21px; border-top: 1px solid #FFF8F2; }
//         .addons-cancel { min-height: 41px; padding: 10px 15px; border: 1px solid #E8DDD4; border-radius: 9px; background: #fff; color: #666666; cursor: pointer; font: inherit; font-size: 11px; font-weight: 700; }
//         @keyframes addon-spin { to { transform: rotate(360deg); } }
//         @media (max-width: 1000px) { .addons-grid { grid-template-columns: repeat(2,minmax(0,1fr)); } }
//         @media (max-width: 700px) { .addons-header { align-items: flex-start; flex-direction: column; } .addons-header h1 { font-size: 25px; } .addons-primary-button { width: 100%; } .addons-stats { gap: 8px; } .addons-stats article { align-items: flex-start; flex-direction: column; gap: 9px; padding: 12px; } .addons-stats strong { font-size: 18px; } .addons-filters { flex-wrap: wrap; } .addons-filters input { flex-basis: 100%; } .addons-filters select { flex: 1; } .addons-grid { grid-template-columns: 1fr; padding: 0 15px 15px; } .addons-modal-footer { flex-direction: column-reverse; } .addons-modal-footer button { width: 100%; } }
//         @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; } }
//       `}</style>
//     </div>
//   );
// }






















































"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type AddOn = {
  id: string;
  applicationId: string;
  ownerUid: string;
  name: string;
  description: string;
  price: number;
  isAvailable: boolean;
};

type AddOnForm = {
  name: string;
  description: string;
  price: string;
  isAvailable: boolean;
};

const emptyForm: AddOnForm = {
  name: "",
  description: "",
  price: "",
  isAvailable: true,
};

function AddOnIcon({
  name,
  size = 19,
}: {
  name: string;
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "plus":
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case "edit":
      return (
        <svg {...common}>
          <path d="m15 5 4 4M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" />
        </svg>
      );
    case "delete":
      return (
        <svg {...common}>
          <path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7M14 10v7" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="m5 12 4 4L19 6" />
        </svg>
      );
    case "close":
      return (
        <svg {...common}>
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      );
    case "food":
      return (
        <svg {...common}>
          <path d="M3 11h18M5 11a7 7 0 0 1 14 0M5 11v2a7 7 0 0 0 14 0v-2" />
        </svg>
      );
    case "arrow":
      return (
        <svg {...common}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="m16 16 4 4" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
  }
}

export default function FoodAddOnsPage() {
  const { user, applicationId } = useVendorDashboard();

  const [addOns, setAddOns] = useState<AddOn[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AddOnForm>(emptyForm);

  const loadAddOns = useCallback(async () => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const addOnQuery = query(
        collection(db, "food_add_ons"),
        where("applicationId", "==", applicationId),
        where("ownerUid", "==", user.uid)
      );

      const snapshot = await getDocs(addOnQuery);

      setAddOns(
        snapshot.docs.map((addOnDoc) => {
          const data = addOnDoc.data();

          return {
            id: addOnDoc.id,
            applicationId: String(data.applicationId ?? ""),
            ownerUid: String(data.ownerUid ?? ""),
            name: String(data.name ?? ""),
            description: String(data.description ?? ""),
            price: Number(data.price ?? 0),
            isAvailable: data.isAvailable !== false,
          };
        })
      );
    } catch (caughtError) {
      console.error("Unable to load add-ons:", caughtError);
      setError(
        "Unable to load add-ons. Check your Firestore security rules."
      );
    } finally {
      setLoading(false);
    }
  }, [applicationId, user?.uid]);

  useEffect(() => {
    void loadAddOns();
  }, [loadAddOns]);

  const filteredAddOns = addOns.filter((item) => {
    const term = search.trim().toLowerCase();

    const matchesSearch =
      !term ||
      item.name.toLowerCase().includes(term) ||
      item.description.toLowerCase().includes(term);

    const matchesAvailability =
      availabilityFilter === "ALL" ||
      (availabilityFilter === "AVAILABLE" && item.isAvailable) ||
      (availabilityFilter === "UNAVAILABLE" && !item.isAvailable);

    return matchesSearch && matchesAvailability;
  });

  const availableCount = addOns.filter(
    (item) => item.isAvailable
  ).length;

  const unavailableCount = addOns.length - availableCount;

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setModalOpen(false);
  };

  const openCreate = () => {
    setError("");
    setSuccess("");
    setForm(emptyForm);
    setEditingId(null);
    setModalOpen(true);
  };

  const openEdit = (item: AddOn) => {
    setError("");
    setSuccess("");
    setEditingId(item.id);

    setForm({
      name: item.name,
      description: item.description,
      price: String(item.price),
      isAvailable: item.isAvailable,
    });

    setModalOpen(true);
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!user?.uid || !applicationId) return;

    setError("");
    setSuccess("");

    const name = form.name.trim();
    const description = form.description.trim();
    const price = Number(form.price);

    if (name.length < 2) {
      setError("Add-on name must contain at least two characters.");
      return;
    }

    if (
      !Number.isFinite(price) ||
      price < 0 ||
      price > 1_000_000
    ) {
      setError("Enter a valid add-on price of zero or more.");
      return;
    }

    const duplicate = addOns.some(
      (item) =>
        item.id !== editingId &&
        item.name.trim().toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
      setError("An add-on with this name already exists.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        applicationId,
        ownerUid: user.uid,
        name,
        description,
        price: Math.round(price * 100) / 100,
        isAvailable: form.isAvailable,
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        const current = addOns.find(
          (item) => item.id === editingId
        );

        if (
          !current ||
          current.ownerUid !== user.uid ||
          current.applicationId !== applicationId
        ) {
          throw new Error("You cannot edit this add-on.");
        }

        await updateDoc(
          doc(db, "food_add_ons", editingId),
          payload
        );

        setSuccess("Add-on updated successfully.");
      } else {
        await addDoc(collection(db, "food_add_ons"), {
          ...payload,
          createdAt: serverTimestamp(),
        });

        setSuccess("Add-on created successfully.");
      }

      resetForm();
      await loadAddOns();
    } catch (caughtError) {
      console.error("Unable to save add-on:", caughtError);

      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to save this add-on."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async (item: AddOn) => {
    if (!user?.uid || !applicationId) return;

    setError("");
    setSuccess("");

    try {
      if (
        item.ownerUid !== user.uid ||
        item.applicationId !== applicationId
      ) {
        throw new Error("You cannot update this add-on.");
      }

      await updateDoc(
        doc(db, "food_add_ons", item.id),
        {
          isAvailable: !item.isAvailable,
          updatedAt: serverTimestamp(),
        }
      );

      setAddOns((previous) =>
        previous.map((current) =>
          current.id === item.id
            ? {
                ...current,
                isAvailable: !current.isAvailable,
              }
            : current
        )
      );

      setSuccess(
        item.isAvailable
          ? "Add-on marked unavailable."
          : "Add-on marked available."
      );
    } catch (caughtError) {
      console.error("Unable to update add-on:", caughtError);
      setError("Unable to change add-on availability.");
    }
  };

  const removeAddOn = async (item: AddOn) => {
    if (!user?.uid || !applicationId) return;

    if (
      !window.confirm(
        `Delete "${item.name}"? Existing order history will keep the original add-on name and price.`
      )
    ) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      if (
        item.ownerUid !== user.uid ||
        item.applicationId !== applicationId
      ) {
        throw new Error("You cannot delete this add-on.");
      }

      await deleteDoc(
        doc(db, "food_add_ons", item.id)
      );

      setAddOns((previous) =>
        previous.filter((current) => current.id !== item.id)
      );

      setSuccess("Add-on deleted.");
    } catch (caughtError) {
      console.error("Unable to delete add-on:", caughtError);
      setError("Unable to delete this add-on.");
    }
  };

  return (
    <div className="addons-page">
      <header className="addons-header">
        <div>
          <div className="addons-breadcrumb">
            <Link href="/food">Food</Link>
            <span>/</span>
            <strong>Add-ons</strong>
          </div>

          <span className="addons-eyebrow">
            JUONE VENDOR PORTAL
          </span>

          <h1>Add-ons & Customizations</h1>

          <p>
            Manage optional extras customers can add to their food
            orders, such as cheese, sauces, toppings and extra portions.
          </p>
        </div>

        <button
          type="button"
          className="addons-primary-button"
          onClick={openCreate}
        >
          <AddOnIcon name="plus" />
          Add new add-on
        </button>
      </header>

      {error && (
        <div className="addons-alert addons-alert-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")}>
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="addons-alert addons-alert-success" role="status">
          <span>{success}</span>
          <button type="button" onClick={() => setSuccess("")}>
            ×
          </button>
        </div>
      )}

      <section className="addons-info-banner">
        <span className="addons-info-icon">
          <AddOnIcon name="food" size={25} />
        </span>

        <div>
          <h2>Make your menu more flexible</h2>
          <p>
            Create extras such as cheese, sauces, toppings or additional
            portions. These records define the add-on catalogue. Linking
            a specific add-on to a menu item can be done later from the
            menu item editor if needed.
          </p>
        </div>
      </section>

      <section className="addons-stats">
        <article className="addons-stat-card">
          <span className="addons-stat-icon addons-stat-orange">
            <AddOnIcon name="food" size={21} />
          </span>
          <div>
            <small>Total add-ons</small>
            <strong>{loading ? "—" : addOns.length}</strong>
          </div>
        </article>

        <article className="addons-stat-card">
          <span className="addons-stat-icon addons-stat-green">
            <AddOnIcon name="check" size={21} />
          </span>
          <div>
            <small>Available</small>
            <strong>{loading ? "—" : availableCount}</strong>
          </div>
        </article>

        <article className="addons-stat-card">
          <span className="addons-stat-icon addons-stat-gray">
            <AddOnIcon name="food" size={21} />
          </span>
          <div>
            <small>Unavailable</small>
            <strong>{loading ? "—" : unavailableCount}</strong>
          </div>
        </article>
      </section>

      <section className="addons-panel">
        <div className="addons-panel-heading">
          <div>
            <h2>Your add-ons</h2>
            <p>Search and manage your saved extras.</p>
          </div>
        </div>

        <div className="addons-filters">
          <div className="addons-search">
            <AddOnIcon name="search" size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search add-ons..."
              aria-label="Search add-ons"
            />
          </div>

          <select
            value={availabilityFilter}
            onChange={(event) =>
              setAvailabilityFilter(event.target.value)
            }
            aria-label="Filter add-on availability"
          >
            <option value="ALL">All availability</option>
            <option value="AVAILABLE">Available</option>
            <option value="UNAVAILABLE">Unavailable</option>
          </select>
        </div>

        {loading ? (
          <div className="addons-empty">
            <div className="addons-spinner" />
            <p>Loading add-ons...</p>
          </div>
        ) : filteredAddOns.length === 0 ? (
          <div className="addons-empty">
            <span className="addons-empty-icon">
              <AddOnIcon name="plus" size={27} />
            </span>

            <h3>
              {addOns.length === 0
                ? "No add-ons created yet"
                : "No matching add-ons"}
            </h3>

            <p>
              {addOns.length === 0
                ? "Add your first extra, topping or customization."
                : "Try a different search or availability filter."}
            </p>

            {addOns.length === 0 && (
              <button
                type="button"
                className="addons-primary-button"
                onClick={openCreate}
              >
                <AddOnIcon name="plus" />
                Create your first add-on
              </button>
            )}
          </div>
        ) : (
          <div className="addons-grid">
            {filteredAddOns.map((item) => (
              <article className="addons-card" key={item.id}>
                <div className="addons-card-top">
                  <span className="addons-card-icon">
                    <AddOnIcon name="food" size={23} />
                  </span>

                  <span
                    className={`addons-availability ${
                      item.isAvailable
                        ? "addons-available"
                        : "addons-unavailable"
                    }`}
                  >
                    <span />
                    {item.isAvailable ? "Available" : "Unavailable"}
                  </span>
                </div>

                <h3>{item.name}</h3>

                <p className="addons-description">
                  {item.description || "No description added."}
                </p>

                <div className="addons-card-price">
                  <span>Additional price</span>
                  <strong>
                    ₹{Number(item.price).toFixed(2)}
                  </strong>
                </div>

                <div className="addons-card-actions">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                  >
                    <AddOnIcon name="edit" size={15} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => void toggleAvailability(item)}
                  >
                    {item.isAvailable ? "Disable" : "Enable"}
                  </button>

                  <button
                    type="button"
                    className="addons-delete-button"
                    onClick={() => void removeAddOn(item)}
                    aria-label={`Delete ${item.name}`}
                  >
                    <AddOnIcon name="delete" size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && addOns.length > 0 && (
          <div className="addons-panel-footer">
            <span>
              Showing {filteredAddOns.length} of {addOns.length} add-ons
            </span>
          </div>
        )}
      </section>

      {modalOpen && (
        <div
          className="addons-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !saving
            ) {
              resetForm();
            }
          }}
        >
          <section
            className="addons-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="addons-modal-title"
          >
            <div className="addons-modal-header">
              <div>
                <span className="addons-modal-eyebrow">
                  FOOD MENU SETTINGS
                </span>

                <h2 id="addons-modal-title">
                  {editingId ? "Edit add-on" : "Create add-on"}
                </h2>

                <p>
                  Configure the name, price and availability.
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                aria-label="Close dialog"
              >
                <AddOnIcon name="close" />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="addons-modal-body">
                <label>
                  Add-on name <span>*</span>
                  <input
                    value={form.name}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        name: event.target.value,
                      }))
                    }
                    placeholder="e.g. Extra Cheese"
                    maxLength={100}
                    required
                    autoFocus
                  />
                </label>

                <label>
                  Additional price (₹) <span>*</span>
                  <input
                    type="number"
                    min="0"
                    max="1000000"
                    step="0.01"
                    value={form.price}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        price: event.target.value,
                      }))
                    }
                    placeholder="e.g. 25.00"
                    required
                  />
                  <small>
                    Use 0 for an add-on with no extra charge.
                  </small>
                </label>

                <label>
                  Description
                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        description: event.target.value,
                      }))
                    }
                    placeholder="Describe the extra..."
                    rows={3}
                    maxLength={500}
                  />
                </label>

                <label className="addons-checkbox-row">
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        isAvailable: event.target.checked,
                      }))
                    }
                  />

                  <span>
                    <strong>Available for selection</strong>
                    <small>
                      Make this add-on available for customers.
                    </small>
                  </span>
                </label>
              </div>

              <div className="addons-modal-footer">
                <button
                  type="button"
                  className="addons-cancel"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="addons-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save changes"
                      : "Create add-on"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <style jsx>{`
        .addons-page {
          max-width: 1500px;
          margin: 0 auto;
          padding-bottom: 30px;
          color: #07152d;
        }

        .addons-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 18px;
          margin-bottom: 24px;
        }

        .addons-breadcrumb {
          display: flex;
          gap: 9px;
          margin-bottom: 12px;
          color: #78869a;
          font-size: 11px;
        }

        .addons-breadcrumb a {
          color: #f47719;
          text-decoration: none;
          font-weight: 700;
        }

        .addons-breadcrumb strong {
          color: #07152d;
        }

        .addons-eyebrow {
          display: block;
          margin-bottom: 6px;
          color: #f47719;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .addons-header h1 {
          margin: 0 0 8px;
          color: #07152d;
          font-size: 28px;
          font-weight: 800;
          letter-spacing: -0.7px;
        }

        .addons-header p {
          max-width: 620px;
          margin: 0;
          color: #78869a;
          font-size: 12px;
          line-height: 1.7;
        }

        .addons-primary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 42px;
          padding: 11px 16px;
          border: 0;
          border-radius: 9px;
          background: #f47719;
          color: #fff;
          cursor: pointer;
          font: inherit;
          font-size: 11px;
          font-weight: 800;
          text-decoration: none;
          white-space: nowrap;
          transition: background 0.2s;
        }

        .addons-primary-button:hover {
          background: #db620b;
        }

        .addons-primary-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .addons-alert {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 14px;
          margin-bottom: 15px;
          border: 1px solid;
          border-radius: 10px;
          font-size: 11px;
          line-height: 1.7;
        }

        .addons-alert button {
          border: 0;
          background: transparent;
          cursor: pointer;
          font-size: 19px;
          color: inherit;
        }

        .addons-alert-error {
          border-color: #fecaca;
          background: #fef2f2;
          color: #991b1b;
        }

        .addons-alert-success {
          border-color: #bbf7d0;
          background: #f0fdf4;
          color: #166534;
        }

        .addons-info-banner {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          padding: 18px;
          border: 1px solid #dce5f0;
          border-radius: 13px;
          background: #f5f8fc;
        }

        .addons-info-icon {
          display: grid;
          width: 44px;
          height: 44px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 12px;
          background: #fff0e4;
          color: #f47719;
        }

        .addons-info-banner h2 {
          margin: 2px 0 7px;
          color: #07152d;
          font-size: 13px;
          font-weight: 800;
        }

        .addons-info-banner p {
          margin: 0;
          color: #65748a;
          font-size: 10px;
          line-height: 1.8;
        }

        .addons-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          margin: 18px 0 20px;
        }

        .addons-stat-card {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 18px;
          border: 1px solid #e5eaf1;
          border-radius: 13px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.04);
        }

        .addons-stat-icon {
          display: grid;
          width: 44px;
          height: 44px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 12px;
        }

        .addons-stat-orange {
          background: #fff0e4;
          color: #f47719;
        }

        .addons-stat-green {
          background: #e7f8ef;
          color: #16834a;
        }

        .addons-stat-gray {
          background: #eef1f5;
          color: #64748b;
        }

        .addons-stat-card > div {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .addons-stat-card small {
          color: #78869a;
          font-size: 10px;
          font-weight: 600;
        }

        .addons-stat-card strong {
          color: #07152d;
          font-size: 22px;
          font-weight: 800;
        }

        .addons-panel {
          overflow: hidden;
          border: 1px solid #e5eaf1;
          border-radius: 15px;
          background: #fff;
          box-shadow: 0 4px 16px rgba(7, 21, 45, 0.04);
        }

        .addons-panel-heading {
          padding: 21px 21px 0;
        }

        .addons-panel-heading h2 {
          margin: 0 0 6px;
          color: #07152d;
          font-size: 16px;
          font-weight: 800;
        }

        .addons-panel-heading p {
          margin: 0;
          color: #78869a;
          font-size: 11px;
        }

        .addons-filters {
          display: flex;
          gap: 10px;
          padding: 17px 21px;
        }

        .addons-search {
          display: flex;
          align-items: center;
          flex: 1;
          gap: 9px;
          min-width: 0;
          padding: 0 12px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          color: #78869a;
        }

        .addons-search:focus-within {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.09);
        }

        .addons-search input {
          width: 100%;
          min-width: 0;
          height: 41px;
          border: 0;
          outline: none;
          background: transparent;
          color: #07152d;
          font: inherit;
          font-size: 11px;
        }

        .addons-filters select {
          min-width: 165px;
          padding: 10px 12px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          background: #fff;
          color: #34445a;
          font: inherit;
          font-size: 10px;
          outline: none;
        }

        .addons-filters select:focus {
          border-color: #f47719;
        }

        .addons-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          padding: 0 21px 21px;
        }

        .addons-card {
          display: flex;
          flex-direction: column;
          min-width: 0;
          padding: 17px;
          border: 1px solid #e5eaf1;
          border-radius: 13px;
          background: #fff;
          transition: box-shadow 0.2s, transform 0.2s;
        }

        .addons-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 7px 18px rgba(7, 21, 45, 0.07);
        }

        .addons-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 16px;
        }

        .addons-card-icon {
          display: grid;
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 12px;
          background: #fff0e4;
          color: #f47719;
        }

        .addons-availability {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 9px;
          border-radius: 999px;
          font-size: 9px;
          font-weight: 800;
          white-space: nowrap;
        }

        .addons-availability > span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }

        .addons-available {
          background: #e7f8ef;
          color: #16834a;
        }

        .addons-unavailable {
          background: #eef1f5;
          color: #64748b;
        }

        .addons-card h3 {
          margin: 0 0 7px;
          overflow-wrap: anywhere;
          color: #07152d;
          font-size: 13px;
          font-weight: 800;
        }

        .addons-description {
          min-height: 35px;
          margin: 0;
          color: #78869a;
          font-size: 10px;
          line-height: 1.7;
        }

        .addons-card-price {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin: 17px 0;
          padding: 12px 0;
          border-top: 1px solid #edf0f4;
          border-bottom: 1px solid #edf0f4;
        }

        .addons-card-price span {
          color: #78869a;
          font-size: 10px;
        }

        .addons-card-price strong {
          color: #f47719;
          font-size: 16px;
          font-weight: 800;
        }

        .addons-card-actions {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: auto;
        }

        .addons-card-actions button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          min-height: 33px;
          padding: 7px 10px;
          border: 1px solid #dce3ed;
          border-radius: 8px;
          background: #fff;
          color: #34445a;
          cursor: pointer;
          font: inherit;
          font-size: 9px;
          font-weight: 800;
        }

        .addons-card-actions button:hover {
          border-color: #f47719;
          background: #fff5ed;
          color: #f47719;
        }

        .addons-card-actions .addons-delete-button {
          margin-left: auto;
        }

        .addons-card-actions .addons-delete-button:hover {
          border-color: #fecaca;
          background: #fef2f2;
          color: #b91c1c;
        }

        .addons-empty {
          display: flex;
          min-height: 220px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 25px;
          text-align: center;
        }

        .addons-empty-icon {
          display: grid;
          width: 55px;
          height: 55px;
          place-items: center;
          border-radius: 15px;
          background: #fff0e4;
          color: #f47719;
        }

        .addons-empty h3 {
          margin: 15px 0 7px;
          color: #07152d;
          font-size: 14px;
        }

        .addons-empty p {
          margin: 0 0 16px;
          color: #78869a;
          font-size: 11px;
          line-height: 1.7;
        }

        .addons-spinner {
          width: 26px;
          height: 26px;
          margin-bottom: 14px;
          border: 3px solid #ffe3d0;
          border-top-color: #f47719;
          border-radius: 50%;
          animation: addon-spin 0.8s linear infinite;
        }

        .addons-panel-footer {
          padding: 14px 21px;
          border-top: 1px solid #e9edf3;
          background: #f8fafc;
          color: #78869a;
          font-size: 10px;
        }

        .addons-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 100;
          display: grid;
          place-items: center;
          overflow-y: auto;
          padding: 20px;
          background: rgba(7, 21, 45, 0.65);
          backdrop-filter: blur(3px);
        }

        .addons-modal {
          width: 100%;
          max-width: 510px;
          max-height: calc(100vh - 40px);
          overflow-y: auto;
          border: 1px solid #e5eaf1;
          border-radius: 16px;
          background: #fff;
          box-shadow: 0 25px 70px rgba(7, 21, 45, 0.25);
        }

        .addons-modal-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
          padding: 21px;
          border-bottom: 1px solid #e9edf3;
          background: #f8fafc;
        }

        .addons-modal-eyebrow {
          display: block;
          margin-bottom: 7px;
          color: #f47719;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.8px;
        }

        .addons-modal-header h2 {
          margin: 0 0 7px;
          color: #07152d;
          font-size: 17px;
          font-weight: 800;
        }

        .addons-modal-header p {
          margin: 0;
          color: #78869a;
          font-size: 11px;
        }

        .addons-modal-header button {
          display: grid;
          width: 34px;
          height: 34px;
          flex-shrink: 0;
          place-items: center;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          background: #fff;
          color: #64748b;
          cursor: pointer;
        }

        .addons-modal-header button:hover {
          color: #f47719;
        }

        .addons-modal-body {
          display: flex;
          flex-direction: column;
          gap: 17px;
          padding: 21px;
        }

        .addons-modal-body > label:not(.addons-checkbox-row) {
          display: flex;
          flex-direction: column;
          gap: 8px;
          color: #34445a;
          font-size: 11px;
          font-weight: 700;
        }

        .addons-modal-body label > span {
          color: #f47719;
        }

        .addons-modal-body input:not([type="checkbox"]),
        .addons-modal-body textarea {
          width: 100%;
          min-height: 42px;
          padding: 11px 12px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          outline: none;
          background: #fff;
          color: #07152d;
          font: inherit;
          font-size: 11px;
          box-sizing: border-box;
        }

        .addons-modal-body textarea {
          resize: vertical;
          line-height: 1.7;
        }

        .addons-modal-body input:focus,
        .addons-modal-body textarea:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.1);
        }

        .addons-modal-body small {
          color: #78869a;
          font-size: 10px;
          font-weight: 400;
        }

        .addons-checkbox-row {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 13px;
          border: 1px solid #e5eaf1;
          border-radius: 10px;
          cursor: pointer;
        }

        .addons-checkbox-row input {
          width: 16px;
          height: 16px;
          margin-top: 2px;
          accent-color: #f47719;
        }

        .addons-checkbox-row > span {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .addons-checkbox-row strong {
          color: #07152d;
          font-size: 11px;
        }

        .addons-checkbox-row small {
          color: #78869a;
          font-size: 10px;
          line-height: 1.6;
        }

        .addons-modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          padding: 16px 21px;
          border-top: 1px solid #e9edf3;
          background: #f8fafc;
        }

        .addons-cancel {
          min-height: 41px;
          padding: 10px 15px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          background: #fff;
          color: #34445a;
          cursor: pointer;
          font: inherit;
          font-size: 11px;
          font-weight: 700;
        }

        .addons-cancel:hover {
          background: #f0f3f8;
        }

        .addons-cancel:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @keyframes addon-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 1000px) {
          .addons-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 700px) {
          .addons-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .addons-header h1 {
            font-size: 24px;
          }

          .addons-header .addons-primary-button {
            width: 100%;
          }

          .addons-stats {
            gap: 8px;
          }

          .addons-stat-card {
            align-items: flex-start;
            flex-direction: column;
            gap: 9px;
            padding: 12px;
          }

          .addons-stat-card strong {
            font-size: 18px;
          }

          .addons-filters {
            flex-wrap: wrap;
            padding: 15px;
          }

          .addons-search {
            flex-basis: 100%;
          }

          .addons-filters select {
            width: 100%;
          }

          .addons-grid {
            grid-template-columns: 1fr;
            padding: 0 15px 15px;
          }

          .addons-panel-heading {
            padding: 17px 15px 0;
          }

          .addons-modal-backdrop {
            padding: 10px;
          }

          .addons-modal {
            max-height: calc(100vh - 20px);
          }

          .addons-modal-header,
          .addons-modal-body {
            padding: 17px;
          }

          .addons-modal-footer {
            flex-direction: column-reverse;
            padding: 15px 17px;
          }

          .addons-modal-footer button {
            width: 100%;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}
