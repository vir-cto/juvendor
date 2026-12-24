// "use client";

// import { FormEvent, useEffect, useMemo, useState } from "react";
// import {
//   addDoc,
//   collection,
//   deleteDoc,
//   doc,
//   onSnapshot,
//   query,
//   serverTimestamp,
//   setDoc,
//   updateDoc,
//   where,
// } from "firebase/firestore";
// import { db } from "@/lib/firebase/config";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

// type Medicine = {
//   id: string;
//   name: string;
//   strength: string;
//   dosageForm: string;
//   manufacturer: string;
//   sku: string;
//   categoryId: string;
//   categoryName: string;
//   description: string;
//   price: number;
//   stockQuantity: number;
//   prescriptionRequired: boolean;
//   isAvailable: boolean;
// };

// type Category = {
//   id: string;
//   name: string;
//   isActive: boolean;
// };

// const emptyForm = {
//   name: "",
//   strength: "",
//   dosageForm: "Tablet",
//   manufacturer: "",
//   sku: "",
//   categoryId: "",
//   description: "",
//   price: "",
//   stockQuantity: "0",
//   prescriptionRequired: false,
//   isAvailable: true,
// };

// const formatPrice = (value: number) =>
//   new Intl.NumberFormat("en-IN", {
//     style: "currency",
//     currency: "INR",
//     maximumFractionDigits: 2,
//   }).format(value);

// export default function PharmacyMedicinesPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [medicines, setMedicines] = useState<Medicine[]>([]);
//   const [categories, setCategories] = useState<Category[]>([]);
//   const [form, setForm] = useState(emptyForm);
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [search, setSearch] = useState("");
//   const [categoryFilter, setCategoryFilter] = useState("ALL");
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setMedicines([]);
//       setCategories([]);
//       setLoading(false);
//       return;
//     }

//     setLoading(true);

//     const medicinesQuery = query(
//       collection(db, "pharmacy_medicines"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     const categoriesQuery = query(
//       collection(db, "pharmacy_categories"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     const unsubscribeMedicines = onSnapshot(
//       medicinesQuery,
//       (snapshot) => {
//         setMedicines(
//           snapshot.docs.map((item) => {
//             const data = item.data();

//             return {
//               id: item.id,
//               name: typeof data.name === "string" ? data.name : "",
//               strength:
//                 typeof data.strength === "string" ? data.strength : "",
//               dosageForm:
//                 typeof data.dosageForm === "string" ? data.dosageForm : "Other",
//               manufacturer:
//                 typeof data.manufacturer === "string"
//                   ? data.manufacturer
//                   : "",
//               sku: typeof data.sku === "string" ? data.sku : "",
//               categoryId:
//                 typeof data.categoryId === "string" ? data.categoryId : "",
//               categoryName:
//                 typeof data.categoryName === "string"
//                   ? data.categoryName
//                   : "",
//               description:
//                 typeof data.description === "string" ? data.description : "",
//               price: Number(data.price) || 0,
//               stockQuantity: Number(data.stockQuantity) || 0,
//               prescriptionRequired: data.prescriptionRequired === true,
//               isAvailable: data.isAvailable !== false,
//             };
//           })
//         );

//         setLoading(false);
//       },
//       () => {
//         setError("Unable to load medicines. Check your Firebase permissions.");
//         setLoading(false);
//       }
//     );

//     const unsubscribeCategories = onSnapshot(
//       categoriesQuery,
//       (snapshot) => {
//         setCategories(
//           snapshot.docs.map((item) => {
//             const data = item.data();

//             return {
//               id: item.id,
//               name: typeof data.name === "string" ? data.name : "",
//               isActive: data.isActive !== false,
//             };
//           })
//         );
//       },
//       () => setError("Unable to load medicine categories.")
//     );

//     return () => {
//       unsubscribeMedicines();
//       unsubscribeCategories();
//     };
//   }, [user?.uid, applicationId]);

//   const filteredMedicines = useMemo(() => {
//     const searchText = search.trim().toLowerCase();

//     return medicines.filter((medicine) => {
//       const matchesSearch =
//         !searchText ||
//         medicine.name.toLowerCase().includes(searchText) ||
//         medicine.strength.toLowerCase().includes(searchText) ||
//         medicine.manufacturer.toLowerCase().includes(searchText) ||
//         medicine.sku.toLowerCase().includes(searchText);

//       const matchesCategory =
//         categoryFilter === "ALL" || medicine.categoryId === categoryFilter;

//       return matchesSearch && matchesCategory;
//     });
//   }, [medicines, search, categoryFilter]);

//   const resetForm = () => {
//     setForm(emptyForm);
//     setEditingId(null);
//   };

//   const startEditing = (medicine: Medicine) => {
//     setEditingId(medicine.id);
//     setForm({
//       name: medicine.name,
//       strength: medicine.strength,
//       dosageForm: medicine.dosageForm,
//       manufacturer: medicine.manufacturer,
//       sku: medicine.sku,
//       categoryId: medicine.categoryId,
//       description: medicine.description,
//       price: String(medicine.price),
//       stockQuantity: String(medicine.stockQuantity),
//       prescriptionRequired: medicine.prescriptionRequired,
//       isAvailable: medicine.isAvailable,
//     });

//     setError("");
//     setSuccess("");
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   };

//   const handleSave = async (event: FormEvent<HTMLFormElement>) => {
//     event.preventDefault();
//     setError("");
//     setSuccess("");

//     if (!user?.uid || !applicationId) {
//       setError("Your vendor session is unavailable. Please sign in again.");
//       return;
//     }

//     const name = form.name.trim();
//     const strength = form.strength.trim();
//     const manufacturer = form.manufacturer.trim();
//     const sku = form.sku.trim();
//     const description = form.description.trim();
//     const price = Number(form.price);
//     const stockQuantity = Number(form.stockQuantity);
//     const category = categories.find((item) => item.id === form.categoryId);

//     if (!name) {
//       setError("Enter the medicine name.");
//       return;
//     }

//     if (!strength) {
//       setError("Enter the medicine strength, such as 500 mg or 5 mg/5 ml.");
//       return;
//     }

//     if (!manufacturer) {
//       setError("Enter the manufacturer name.");
//       return;
//     }

//     if (!sku) {
//       setError("Enter a unique medicine code or SKU.");
//       return;
//     }

//     if (!category) {
//       setError("Choose a valid medicine category.");
//       return;
//     }

//     if (!Number.isFinite(price) || price < 0) {
//       setError("Enter a valid price greater than or equal to zero.");
//       return;
//     }

//     if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
//       setError("Stock quantity must be a non-negative whole number.");
//       return;
//     }

//     const duplicateSku = medicines.some(
//       (medicine) =>
//         medicine.sku.toLowerCase() === sku.toLowerCase() &&
//         medicine.id !== editingId
//     );

//     if (duplicateSku) {
//       setError("This medicine SKU is already in use.");
//       return;
//     }

//     setSaving(true);

//     try {
//       const medicineData = {
//         applicationId,
//         ownerUid: user.uid,
//         name,
//         strength,
//         dosageForm: form.dosageForm,
//         manufacturer,
//         sku,
//         categoryId: category.id,
//         categoryName: category.name,
//         description,
//         price,
//         stockQuantity,
//         prescriptionRequired: form.prescriptionRequired,
//         isAvailable: form.isAvailable,
//         updatedAt: serverTimestamp(),
//       };

//       let medicineId = editingId;

//       if (editingId) {
//         await updateDoc(
//           doc(db, "pharmacy_medicines", editingId),
//           medicineData
//         );
//       } else {
//         const created = await addDoc(
//           collection(db, "pharmacy_medicines"),
//           {
//             ...medicineData,
//             createdAt: serverTimestamp(),
//           }
//         );

//         medicineId = created.id;
//       }

//       if (medicineId) {
//         await setDoc(
//           doc(db, "pharmacy_inventory", medicineId),
//           {
//             applicationId,
//             ownerUid: user.uid,
//             medicineId,
//             medicineName: name,
//             strength,
//             sku,
//             quantity: stockQuantity,
//             lowStockThreshold: 5,
//             isAvailable: form.isAvailable,
//             updatedAt: serverTimestamp(),
//             ...(editingId ? {} : { createdAt: serverTimestamp() }),
//           },
//           { merge: true }
//         );
//       }

//       setSuccess(
//         editingId
//           ? "Medicine updated successfully."
//           : "Medicine added successfully."
//       );
//       resetForm();
//     } catch {
//       setError(
//         "Could not save the medicine. Check your Firebase configuration and security rules, then try again."
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   const toggleAvailability = async (medicine: Medicine) => {
//     if (!user?.uid || !applicationId) return;

//     setError("");
//     setSuccess("");

//     try {
//       await updateDoc(doc(db, "pharmacy_medicines", medicine.id), {
//         isAvailable: !medicine.isAvailable,
//         updatedAt: serverTimestamp(),
//       });

//       await setDoc(
//         doc(db, "pharmacy_inventory", medicine.id),
//         {
//           applicationId,
//           ownerUid: user.uid,
//           medicineId: medicine.id,
//           medicineName: medicine.name,
//           strength: medicine.strength,
//           sku: medicine.sku,
//           isAvailable: !medicine.isAvailable,
//           updatedAt: serverTimestamp(),
//         },
//         { merge: true }
//       );

//       setSuccess(
//         `${medicine.name} is now ${
//           medicine.isAvailable ? "unavailable" : "available"
//         }.`
//       );
//     } catch {
//       setError("Unable to update medicine availability.");
//     }
//   };

//   const removeMedicine = async (medicine: Medicine) => {
//     if (!user?.uid || !applicationId) return;

//     const confirmed = window.confirm(
//       `Delete "${medicine.name} ${medicine.strength}"? This will also remove its inventory record.`
//     );

//     if (!confirmed) return;

//     setError("");
//     setSuccess("");

//     try {
//       await deleteDoc(doc(db, "pharmacy_medicines", medicine.id));
//       await deleteDoc(doc(db, "pharmacy_inventory", medicine.id));

//       if (editingId === medicine.id) resetForm();

//       setSuccess("Medicine and its inventory record deleted.");
//     } catch {
//       setError("Unable to delete this medicine. Please try again.");
//     }
//   };

//   return (
//     <main className="medicines-page">
//       <style jsx>{`
//         .medicines-page {
//           min-height: 100%;
//           padding: 28px;
//           color: #242424;
//           background: #fffaf6;
//         }

//         .header {
//           margin-bottom: 24px;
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
//         }

//         .notice {
//           margin-bottom: 20px;
//           padding: 13px 15px;
//           border: 1px solid #f3d2aa;
//           border-radius: 10px;
//           color: #825016;
//           background: #fff6e9;
//           font-size: 12px;
//           line-height: 1.7;
//         }

//         .panel {
//           margin-bottom: 24px;
//           padding: 24px;
//           border: 1px solid #f0e5dc;
//           border-radius: 16px;
//           background: #fff;
//           box-shadow: 0 4px 18px rgba(50, 30, 10, 0.035);
//         }

//         .panel-title {
//           margin: 0 0 5px;
//           font-size: 19px;
//           font-weight: 800;
//         }

//         .panel-description {
//           margin: 0 0 22px;
//           color: #777;
//           font-size: 13px;
//           line-height: 1.6;
//         }

//         .form-grid {
//           display: grid;
//           grid-template-columns: repeat(2, minmax(0, 1fr));
//           gap: 17px;
//         }

//         .field {
//           display: flex;
//           flex-direction: column;
//           gap: 8px;
//           min-width: 0;
//         }

//         .full {
//           grid-column: 1 / -1;
//         }

//         label {
//           color: #444;
//           font-size: 13px;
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
//           min-height: 88px;
//           resize: vertical;
//         }

//         input:focus,
//         select:focus,
//         textarea:focus {
//           border-color: #f47b20;
//           box-shadow: 0 0 0 3px rgba(244, 123, 32, 0.12);
//         }

//         .checkbox-row {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           min-height: 44px;
//         }

//         .checkbox-row input {
//           width: 17px;
//           min-height: auto;
//           height: 17px;
//           accent-color: #f47b20;
//         }

//         .checkbox-row label {
//           font-weight: 600;
//         }

//         .actions {
//           display: flex;
//           align-items: center;
//           flex-wrap: wrap;
//           gap: 10px;
//           margin-top: 20px;
//         }

//         .button {
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           min-height: 40px;
//           padding: 10px 15px;
//           border: 0;
//           border-radius: 9px;
//           cursor: pointer;
//           font-size: 13px;
//           font-weight: 800;
//         }

//         .button:disabled {
//           cursor: not-allowed;
//           opacity: 0.6;
//         }

//         .primary {
//           color: #fff;
//           background: #f47b20;
//         }

//         .primary:hover {
//           background: #d96510;
//         }

//         .secondary {
//           border: 1px solid #e7d9cd;
//           color: #444;
//           background: #fff;
//         }

//         .filters {
//           display: grid;
//           grid-template-columns: minmax(0, 1.5fr) minmax(190px, 0.8fr);
//           gap: 12px;
//           margin-bottom: 18px;
//         }

//         .table-wrap {
//           overflow-x: auto;
//           border: 1px solid #f0e5dc;
//           border-radius: 12px;
//         }

//         table {
//           width: 100%;
//           border-collapse: collapse;
//           text-align: left;
//           background: white;
//         }

//         th,
//         td {
//           padding: 14px 13px;
//           border-bottom: 1px solid #f3ebe4;
//           font-size: 13px;
//           vertical-align: middle;
//         }

//         th {
//           color: #777;
//           background: #fff8f2;
//           font-size: 11px;
//           font-weight: 800;
//           letter-spacing: 0.5px;
//           text-transform: uppercase;
//           white-space: nowrap;
//         }

//         tbody tr:last-child td {
//           border-bottom: 0;
//         }

//         .medicine-name {
//           color: #252525;
//           font-weight: 800;
//         }

//         .muted {
//           display: block;
//           margin-top: 4px;
//           color: #888;
//           font-size: 12px;
//           line-height: 1.5;
//         }

//         .pill {
//           display: inline-flex;
//           padding: 5px 9px;
//           border-radius: 999px;
//           font-size: 11px;
//           font-weight: 800;
//           white-space: nowrap;
//         }

//         .active {
//           color: #217247;
//           background: #e9f8ef;
//         }

//         .inactive {
//           color: #9c5b19;
//           background: #fff0df;
//         }

//         .prescription {
//           color: #805317;
//           background: #fff5d9;
//         }

//         .row-actions {
//           display: flex;
//           flex-wrap: wrap;
//           gap: 6px;
//         }

//         .small-button {
//           padding: 7px 9px;
//           border: 1px solid #eadfd6;
//           border-radius: 7px;
//           color: #444;
//           background: #fff;
//           cursor: pointer;
//           font-size: 11px;
//           font-weight: 800;
//         }

//         .small-button:hover {
//           border-color: #f0a16a;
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

//         .empty {
//           padding: 35px 18px;
//           color: #777;
//           text-align: center;
//           font-size: 13px;
//           line-height: 1.7;
//         }

//         @media (max-width: 700px) {
//           .medicines-page {
//             padding: 18px;
//           }

//           .panel {
//             padding: 17px;
//           }

//           .form-grid,
//           .filters {
//             grid-template-columns: 1fr;
//           }

//           .full {
//             grid-column: auto;
//           }
//         }
//       `}</style>

//       <header className="header">
//         <p className="eyebrow">Pharmacy / Catalog</p>
//         <h1>Medicines</h1>
//         <p className="subtitle">
//           Maintain medicine details and manage your pharmacy catalog.
//         </p>
//       </header>

//       <div className="notice">
//         Enter accurate medicine information. This page records catalog data;
//         it does not verify prescriptions, licences, or regulatory compliance.
//         Follow the applicable rules and your pharmacy's approval process before
//         making medicines available for sale.
//       </div>

//       {error && <div className="message error">{error}</div>}
//       {success && <div className="message success">{success}</div>}

//       <section className="panel">
//         <h2 className="panel-title">
//           {editingId ? "Edit Medicine" : "Add Medicine"}
//         </h2>
//         <p className="panel-description">
//           Complete the medicine information and initial stock details.
//         </p>

//         <form onSubmit={handleSave}>
//           <div className="form-grid">
//             <div className="field">
//               <label htmlFor="medicine-name">Medicine Name *</label>
//               <input
//                 id="medicine-name"
//                 value={form.name}
//                 onChange={(event) =>
//                   setForm({ ...form, name: event.target.value })
//                 }
//                 placeholder="Enter medicine name"
//                 required
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="medicine-strength">Strength *</label>
//               <input
//                 id="medicine-strength"
//                 value={form.strength}
//                 onChange={(event) =>
//                   setForm({ ...form, strength: event.target.value })
//                 }
//                 placeholder="e.g. 500 mg"
//                 required
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="medicine-form">Dosage Form *</label>
//               <select
//                 id="medicine-form"
//                 value={form.dosageForm}
//                 onChange={(event) =>
//                   setForm({ ...form, dosageForm: event.target.value })
//                 }
//                 required
//               >
//                 <option value="Tablet">Tablet</option>
//                 <option value="Capsule">Capsule</option>
//                 <option value="Syrup">Syrup</option>
//                 <option value="Suspension">Suspension</option>
//                 <option value="Injection">Injection</option>
//                 <option value="Cream">Cream</option>
//                 <option value="Ointment">Ointment</option>
//                 <option value="Drops">Drops</option>
//                 <option value="Inhaler">Inhaler</option>
//                 <option value="Powder">Powder</option>
//                 <option value="Device">Medical Device</option>
//                 <option value="Other">Other</option>
//               </select>
//             </div>

//             <div className="field">
//               <label htmlFor="medicine-manufacturer">Manufacturer *</label>
//               <input
//                 id="medicine-manufacturer"
//                 value={form.manufacturer}
//                 onChange={(event) =>
//                   setForm({ ...form, manufacturer: event.target.value })
//                 }
//                 placeholder="Manufacturer name"
//                 required
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="medicine-sku">Medicine Code / SKU *</label>
//               <input
//                 id="medicine-sku"
//                 value={form.sku}
//                 onChange={(event) =>
//                   setForm({ ...form, sku: event.target.value })
//                 }
//                 placeholder="e.g. MED-001"
//                 required
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="medicine-category">Category *</label>
//               <select
//                 id="medicine-category"
//                 value={form.categoryId}
//                 onChange={(event) =>
//                   setForm({ ...form, categoryId: event.target.value })
//                 }
//                 required
//               >
//                 <option value="">Select category</option>
//                 {categories
//                   .filter(
//                     (category) =>
//                       category.isActive || category.id === form.categoryId
//                   )
//                   .map((category) => (
//                     <option key={category.id} value={category.id}>
//                       {category.name}
//                     </option>
//                   ))}
//               </select>
//               {categories.length === 0 && (
//                 <span className="muted">
//                   Create a category before adding medicines.
//                 </span>
//               )}
//             </div>

//             <div className="field">
//               <label htmlFor="medicine-price">Selling Price (₹) *</label>
//               <input
//                 id="medicine-price"
//                 type="number"
//                 min="0"
//                 step="0.01"
//                 value={form.price}
//                 onChange={(event) =>
//                   setForm({ ...form, price: event.target.value })
//                 }
//                 placeholder="0.00"
//                 required
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="medicine-stock">Initial Stock Quantity *</label>
//               <input
//                 id="medicine-stock"
//                 type="number"
//                 min="0"
//                 step="1"
//                 value={form.stockQuantity}
//                 onChange={(event) =>
//                   setForm({ ...form, stockQuantity: event.target.value })
//                 }
//                 required
//               />
//             </div>

//             <div className="field full">
//               <label htmlFor="medicine-description">Description</label>
//               <textarea
//                 id="medicine-description"
//                 value={form.description}
//                 onChange={(event) =>
//                   setForm({ ...form, description: event.target.value })
//                 }
//                 placeholder="Additional product information"
//               />
//             </div>

//             <div className="field">
//               <label>Prescription Status</label>
//               <div className="checkbox-row">
//                 <input
//                   id="prescription-required"
//                   type="checkbox"
//                   checked={form.prescriptionRequired}
//                   onChange={(event) =>
//                     setForm({
//                       ...form,
//                       prescriptionRequired: event.target.checked,
//                     })
//                   }
//                 />
//                 <label htmlFor="prescription-required">
//                   Prescription required
//                 </label>
//               </div>
//             </div>

//             <div className="field">
//               <label>Availability</label>
//               <div className="checkbox-row">
//                 <input
//                   id="medicine-available"
//                   type="checkbox"
//                   checked={form.isAvailable}
//                   onChange={(event) =>
//                     setForm({ ...form, isAvailable: event.target.checked })
//                   }
//                 />
//                 <label htmlFor="medicine-available">
//                   Mark as available in the catalog
//                 </label>
//               </div>
//             </div>
//           </div>

//           <div className="actions">
//             <button
//               type="submit"
//               className="button primary"
//               disabled={saving || categories.length === 0}
//             >
//               {saving
//                 ? "Saving..."
//                 : editingId
//                   ? "Update Medicine"
//                   : "Save Medicine"}
//             </button>

//             {editingId && (
//               <button
//                 type="button"
//                 className="button secondary"
//                 onClick={resetForm}
//                 disabled={saving}
//               >
//                 Cancel Edit
//               </button>
//             )}
//           </div>
//         </form>
//       </section>

//       <section className="panel">
//         <h2 className="panel-title">Medicine Catalog</h2>
//         <p className="panel-description">
//           {loading
//             ? "Loading medicines..."
//             : `${filteredMedicines.length} medicine(s) found.`}
//         </p>

//         <div className="filters">
//           <input
//             aria-label="Search medicines"
//             value={search}
//             onChange={(event) => setSearch(event.target.value)}
//             placeholder="Search name, strength, manufacturer, or SKU..."
//           />

//           <select
//             aria-label="Filter medicines by category"
//             value={categoryFilter}
//             onChange={(event) => setCategoryFilter(event.target.value)}
//           >
//             <option value="ALL">All Categories</option>
//             {categories.map((category) => (
//               <option key={category.id} value={category.id}>
//                 {category.name}
//               </option>
//             ))}
//           </select>
//         </div>

//         {loading ? (
//           <div className="empty">Loading medicines...</div>
//         ) : filteredMedicines.length === 0 ? (
//           <div className="empty">
//             No medicines found. Add a medicine above or change the filters.
//           </div>
//         ) : (
//           <div className="table-wrap">
//             <table>
//               <thead>
//                 <tr>
//                   <th>Medicine</th>
//                   <th>Category</th>
//                   <th>Price</th>
//                   <th>Stock</th>
//                   <th>Prescription</th>
//                   <th>Status</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredMedicines.map((medicine) => (
//                   <tr key={medicine.id}>
//                     <td>
//                       <span className="medicine-name">{medicine.name}</span>
//                       <span className="muted">
//                         {medicine.strength} · {medicine.dosageForm}
//                       </span>
//                       <span className="muted">
//                         {medicine.manufacturer} · SKU: {medicine.sku}
//                       </span>
//                     </td>
//                     <td>{medicine.categoryName || "Uncategorized"}</td>
//                     <td>{formatPrice(medicine.price)}</td>
//                     <td>{medicine.stockQuantity}</td>
//                     <td>
//                       <span
//                         className={`pill ${
//                           medicine.prescriptionRequired
//                             ? "prescription"
//                             : "active"
//                         }`}
//                       >
//                         {medicine.prescriptionRequired
//                           ? "Required"
//                           : "Not marked"}
//                       </span>
//                     </td>
//                     <td>
//                       <span
//                         className={`pill ${
//                           medicine.isAvailable ? "active" : "inactive"
//                         }`}
//                       >
//                         {medicine.isAvailable ? "Available" : "Unavailable"}
//                       </span>
//                     </td>
//                     <td>
//                       <div className="row-actions">
//                         <button
//                           type="button"
//                           className="small-button"
//                           onClick={() => startEditing(medicine)}
//                         >
//                           Edit
//                         </button>
//                         <button
//                           type="button"
//                           className="small-button"
//                           onClick={() => void toggleAvailability(medicine)}
//                         >
//                           {medicine.isAvailable ? "Disable" : "Enable"}
//                         </button>
//                         <button
//                           type="button"
//                           className="small-button"
//                           onClick={() => void removeMedicine(medicine)}
//                         >
//                           Delete
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </section>
//     </main>
//   );
// }























// "use client";

// import { FormEvent, useEffect, useMemo, useState } from "react";
// import {
//   addDoc,
//   collection,
//   deleteDoc,
//   doc,
//   onSnapshot,
//   query,
//   serverTimestamp,
//   setDoc,
//   updateDoc,
//   where,
// } from "firebase/firestore";
// import { db } from "@/lib/firebase/config";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
// import { useModuleCategories } from "@/hooks/useModuleCategories";
// type Medicine = {
//   id: string;
//   name: string;
//   strength: string;
//   dosageForm: string;
//   manufacturer: string;
//   sku: string;
//   packSize: string;
//   categoryId: string;
//   categoryName: string;
//   description: string;
//   mrp: number;
//   sellingPrice: number;
//   discount: number;
//   stockQuantity: number;
//   prescriptionRequired: boolean;
//   isAvailable: boolean;
// };



// const emptyForm = {
//   name: "",
//   strength: "",
//   dosageForm: "Tablet",
//   manufacturer: "",
//   sku: "",
//   packSize: "",
//   categoryId: "",
//   description: "",
//   mrp: "",
//   sellingPrice: "",
//   discount: "0",
//   stockQuantity: "0",
//   prescriptionRequired: false,
//   isAvailable: true,
// };

// const formatPrice = (value: number) =>
//   new Intl.NumberFormat("en-IN", {
//     style: "currency",
//     currency: "INR",
//     maximumFractionDigits: 2,
//   }).format(value);

// export default function PharmacyMedicinesPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [medicines, setMedicines] = useState<Medicine[]>([]);
//   const [form, setForm] = useState(emptyForm);

//   const {
//     categories,
//     loading: categoriesLoading,
//     error: categoriesError,
//   } = useModuleCategories("PHARMACY", user?.uid);

//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [search, setSearch] = useState("");
//   const [categoryFilter, setCategoryFilter] = useState("ALL");
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//     useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setMedicines([]);
//       setLoading(false);
//       return;
//     }

//     setLoading(true);

//     const medicinesQuery = query(
//       collection(db, "pharmacy_medicines"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     const unsubscribeMedicines = onSnapshot(
//       medicinesQuery,
//       (snapshot) => {
//         setMedicines(
//           snapshot.docs.map((item) => {
//             const data = item.data();

//             return {
//               id: item.id,
//               name: typeof data.name === "string" ? data.name : "",
//               strength:
//                 typeof data.strength === "string" ? data.strength : "",
//               dosageForm:
//                 typeof data.dosageForm === "string"
//                   ? data.dosageForm
//                   : "Other",
//               manufacturer:
//                 typeof data.manufacturer === "string"
//                   ? data.manufacturer
//                   : "",
//               sku: typeof data.sku === "string" ? data.sku : "",
//               packSize:
//                 typeof data.packSize === "string" ? data.packSize : "",
//               categoryId:
//                 typeof data.categoryId === "string" ? data.categoryId : "",
//               categoryName:
//                 typeof data.categoryName === "string"
//                   ? data.categoryName
//                   : "",
//               description:
//                 typeof data.description === "string"
//                   ? data.description
//                   : "",
//               mrp: Number(data.mrp) || 0,
//               sellingPrice: Number(data.sellingPrice ?? data.price) || 0,
//               discount: Number(data.discount) || 0,
//               stockQuantity: Number(data.stockQuantity) || 0,
//               prescriptionRequired: data.prescriptionRequired === true,
//               isAvailable: data.isAvailable !== false,
//             };
//           })
//         );

//         setLoading(false);
//       },
//       () => {
//         setError(
//           "Unable to load medicines. Check your Firebase permissions."
//         );
//         setLoading(false);
//       }
//     );

//     return () => {
//       unsubscribeMedicines();
//     };
//   }, [user?.uid, applicationId]);
//   const filteredMedicines = useMemo(() => {
//     const searchText = search.trim().toLowerCase();

//     return medicines.filter((medicine) => {
//       const matchesSearch =
//         !searchText ||
//         medicine.name.toLowerCase().includes(searchText) ||
//         medicine.strength.toLowerCase().includes(searchText) ||
//         medicine.manufacturer.toLowerCase().includes(searchText) ||
//         medicine.sku.toLowerCase().includes(searchText);

//       const matchesCategory =
//         categoryFilter === "ALL" ||
//         medicine.categoryId === categoryFilter;

//       return matchesSearch && matchesCategory;
//     });
//   }, [medicines, search, categoryFilter]);

//   const resetForm = () => {
//     setForm(emptyForm);
//     setEditingId(null);
//   };

//   const startEditing = (medicine: Medicine) => {
//     setEditingId(medicine.id);
//     setForm({
//       name: medicine.name,
//       strength: medicine.strength,
//       dosageForm: medicine.dosageForm,
//       manufacturer: medicine.manufacturer,
//       sku: medicine.sku,
//       packSize: medicine.packSize,
//       categoryId: medicine.categoryId,
//       description: medicine.description,
//       mrp: String(medicine.mrp),
//       sellingPrice: String(medicine.sellingPrice),
//       discount: String(medicine.discount),
//       stockQuantity: String(medicine.stockQuantity),
//       prescriptionRequired: medicine.prescriptionRequired,
//       isAvailable: medicine.isAvailable,
//     });

//     setError("");
//     setSuccess("");
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   };

//   const handleSave = async (event: FormEvent<HTMLFormElement>) => {
//     event.preventDefault();
//     setError("");
//     setSuccess("");

//     if (!user?.uid || !applicationId) {
//       setError("Your vendor session is unavailable. Please sign in again.");
//       return;
//     }

//     const name = form.name.trim();
//     const strength = form.strength.trim();
//     const manufacturer = form.manufacturer.trim();
//     const sku = form.sku.trim();
//     const packSize = form.packSize.trim();
//     const description = form.description.trim();
//     const mrp = Number(form.mrp);
//     const sellingPrice = Number(form.sellingPrice);
//     const discount = Number(form.discount);
//     const stockQuantity = Number(form.stockQuantity);
//     const category = categories.find((item) => item.id === form.categoryId);

//     if (!name) {
//       setError("Enter the medicine name.");
//       return;
//     }

//     if (!strength) {
//       setError("Enter the medicine strength, such as 500 mg or 5 mg/5 ml.");
//       return;
//     }

//     if (!manufacturer) {
//       setError("Enter the manufacturer name.");
//       return;
//     }

//     if (!sku) {
//       setError("Enter a unique medicine code or SKU.");
//       return;
//     }

//     if (!category) {
//       setError("Choose a valid medicine category.");
//       return;
//     }

//     if (!Number.isFinite(mrp) || mrp < 0) {
//       setError("Enter a valid MRP greater than or equal to zero.");
//       return;
//     }

//     if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
//       setError("Enter a valid selling price greater than or equal to zero.");
//       return;
//     }

//     if (sellingPrice > mrp) {
//       setError("Selling price cannot be higher than MRP.");
//       return;
//     }

//     if (!Number.isFinite(discount) || discount < 0) {
//       setError("Discount must be zero or a positive number.");
//       return;
//     }

//     if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
//       setError("Stock quantity must be a non-negative whole number.");
//       return;
//     }

//     const duplicateSku = medicines.some(
//       (medicine) =>
//         medicine.sku.toLowerCase() === sku.toLowerCase() &&
//         medicine.id !== editingId
//     );

//     if (duplicateSku) {
//       setError("This medicine SKU is already in use.");
//       return;
//     }

//     setSaving(true);

//     try {
//       const medicineData = {
//         applicationId,
//         ownerUid: user.uid,
//         name,
//         strength,
//         dosageForm: form.dosageForm,
//         manufacturer,
//         sku,
//         packSize,
//         categoryId: category.id,
//         categoryName: category.name,
//         description,
//         mrp,
//         sellingPrice,
//         discount,
//         price: sellingPrice, // backward compatibility
//         stockQuantity,
//         prescriptionRequired: form.prescriptionRequired,
//         isAvailable: form.isAvailable,
//         updatedAt: serverTimestamp(),
//       };

//       let medicineId = editingId;

//       if (editingId) {
//         await updateDoc(
//           doc(db, "pharmacy_medicines", editingId),
//           medicineData
//         );
//       } else {
//         const created = await addDoc(collection(db, "pharmacy_medicines"), {
//           ...medicineData,
//           createdAt: serverTimestamp(),
//         });
//         medicineId = created.id;
//       }

//       if (medicineId) {
//         await setDoc(
//           doc(db, "pharmacy_inventory", medicineId),
//           {
//             applicationId,
//             ownerUid: user.uid,
//             medicineId,
//             medicineName: name,
//             strength,
//             sku,
//             quantity: stockQuantity,
//             lowStockThreshold: 5,
//             isAvailable: form.isAvailable,
//             updatedAt: serverTimestamp(),
//             ...(editingId ? {} : { createdAt: serverTimestamp() }),
//           },
//           { merge: true }
//         );
//       }

//       setSuccess(
//         editingId
//           ? "Medicine updated successfully."
//           : "Medicine added successfully."
//       );
//       resetForm();
//     } catch {
//       setError(
//         "Could not save the medicine. Check your Firebase configuration and security rules, then try again."
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   const toggleAvailability = async (medicine: Medicine) => {
//     if (!user?.uid || !applicationId) return;

//     setError("");
//     setSuccess("");

//     try {
//       await updateDoc(doc(db, "pharmacy_medicines", medicine.id), {
//         isAvailable: !medicine.isAvailable,
//         updatedAt: serverTimestamp(),
//       });

//       await setDoc(
//         doc(db, "pharmacy_inventory", medicine.id),
//         {
//           applicationId,
//           ownerUid: user.uid,
//           medicineId: medicine.id,
//           medicineName: medicine.name,
//           strength: medicine.strength,
//           sku: medicine.sku,
//           isAvailable: !medicine.isAvailable,
//           updatedAt: serverTimestamp(),
//         },
//         { merge: true }
//       );

//       setSuccess(
//         `${medicine.name} is now ${
//           medicine.isAvailable ? "unavailable" : "available"
//         }.`
//       );
//     } catch {
//       setError("Unable to update medicine availability.");
//     }
//   };

//   const removeMedicine = async (medicine: Medicine) => {
//     if (!user?.uid || !applicationId) return;

//     const confirmed = window.confirm(
//       `Delete "${medicine.name} ${medicine.strength}"? This will also remove its inventory record.`
//     );

//     if (!confirmed) return;

//     setError("");
//     setSuccess("");

//     try {
//       await deleteDoc(doc(db, "pharmacy_medicines", medicine.id));
//       await deleteDoc(doc(db, "pharmacy_inventory", medicine.id));

//       if (editingId === medicine.id) resetForm();

//       setSuccess("Medicine and its inventory record deleted.");
//     } catch {
//       setError("Unable to delete this medicine. Please try again.");
//     }
//   };

//   return (
//     <main className="medicines-page">
//       <style jsx>{`
//         .medicines-page {
//           min-height: 100%;
//           padding: 28px;
//           color: #242424;
//           background: #fffaf6;
//         }

//         .header {
//           margin-bottom: 24px;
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
//         }

//         .notice {
//           margin-bottom: 20px;
//           padding: 13px 15px;
//           border: 1px solid #f3d2aa;
//           border-radius: 10px;
//           color: #825016;
//           background: #fff6e9;
//           font-size: 12px;
//           line-height: 1.7;
//         }

//         .panel {
//           margin-bottom: 24px;
//           padding: 24px;
//           border: 1px solid #f0e5dc;
//           border-radius: 16px;
//           background: #fff;
//           box-shadow: 0 4px 18px rgba(50, 30, 10, 0.035);
//         }

//         .panel-title {
//           margin: 0 0 5px;
//           font-size: 19px;
//           font-weight: 800;
//         }

//         .panel-description {
//           margin: 0 0 22px;
//           color: #777;
//           font-size: 13px;
//           line-height: 1.6;
//         }

//         .form-grid {
//           display: grid;
//           grid-template-columns: repeat(2, minmax(0, 1fr));
//           gap: 17px;
//         }

//         .field {
//           display: flex;
//           flex-direction: column;
//           gap: 8px;
//           min-width: 0;
//         }

//         .full {
//           grid-column: 1 / -1;
//         }

//         label {
//           color: #444;
//           font-size: 13px;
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
//           min-height: 88px;
//           resize: vertical;
//         }

//         input:focus,
//         select:focus,
//         textarea:focus {
//           border-color: #f47b20;
//           box-shadow: 0 0 0 3px rgba(244, 123, 32, 0.12);
//         }

//         .checkbox-row {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           min-height: 44px;
//         }

//         .checkbox-row input {
//           width: 17px;
//           min-height: auto;
//           height: 17px;
//           accent-color: #f47b20;
//         }

//         .checkbox-row label {
//           font-weight: 600;
//         }

//         .actions {
//           display: flex;
//           align-items: center;
//           flex-wrap: wrap;
//           gap: 10px;
//           margin-top: 20px;
//         }

//         .button {
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           min-height: 40px;
//           padding: 10px 15px;
//           border: 0;
//           border-radius: 9px;
//           cursor: pointer;
//           font-size: 13px;
//           font-weight: 800;
//         }

//         .button:disabled {
//           cursor: not-allowed;
//           opacity: 0.6;
//         }

//         .primary {
//           color: #fff;
//           background: #f47b20;
//         }

//         .primary:hover {
//           background: #d96510;
//         }

//         .secondary {
//           border: 1px solid #e7d9cd;
//           color: #444;
//           background: #fff;
//         }

//         .filters {
//           display: grid;
//           grid-template-columns: minmax(0, 1.5fr) minmax(190px, 0.8fr);
//           gap: 12px;
//           margin-bottom: 18px;
//         }

//         .table-wrap {
//           overflow-x: auto;
//           border: 1px solid #f0e5dc;
//           border-radius: 12px;
//         }

//         table {
//           width: 100%;
//           border-collapse: collapse;
//           text-align: left;
//           background: white;
//         }

//         th,
//         td {
//           padding: 14px 13px;
//           border-bottom: 1px solid #f3ebe4;
//           font-size: 13px;
//           vertical-align: middle;
//         }

//         th {
//           color: #777;
//           background: #fff8f2;
//           font-size: 11px;
//           font-weight: 800;
//           letter-spacing: 0.5px;
//           text-transform: uppercase;
//           white-space: nowrap;
//         }

//         tbody tr:last-child td {
//           border-bottom: 0;
//         }

//         .medicine-name {
//           color: #252525;
//           font-weight: 800;
//         }

//         .muted {
//           display: block;
//           margin-top: 4px;
//           color: #888;
//           font-size: 12px;
//           line-height: 1.5;
//         }

//         .pill {
//           display: inline-flex;
//           padding: 5px 9px;
//           border-radius: 999px;
//           font-size: 11px;
//           font-weight: 800;
//           white-space: nowrap;
//         }

//         .active {
//           color: #217247;
//           background: #e9f8ef;
//         }

//         .inactive {
//           color: #9c5b19;
//           background: #fff0df;
//         }

//         .prescription {
//           color: #805317;
//           background: #fff5d9;
//         }

//         .row-actions {
//           display: flex;
//           flex-wrap: wrap;
//           gap: 6px;
//         }

//         .small-button {
//           padding: 7px 9px;
//           border: 1px solid #eadfd6;
//           border-radius: 7px;
//           color: #444;
//           background: #fff;
//           cursor: pointer;
//           font-size: 11px;
//           font-weight: 800;
//         }

//         .small-button:hover {
//           border-color: #f0a16a;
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

//         .empty {
//           padding: 35px 18px;
//           color: #777;
//           text-align: center;
//           font-size: 13px;
//           line-height: 1.7;
//         }

//         @media (max-width: 700px) {
//           .medicines-page {
//             padding: 18px;
//           }

//           .panel {
//             padding: 17px;
//           }

//           .form-grid,
//           .filters {
//             grid-template-columns: 1fr;
//           }

//           .full {
//             grid-column: auto;
//           }
//         }
//       `}</style>

//       <header className="header">
//         <p className="eyebrow">Pharmacy / Catalog</p>
//         <h1>Medicines</h1>
//         <p className="subtitle">
//           Maintain medicine details with MRP, selling price, strength and pack
//           size.
//         </p>
//       </header>

//       <div className="notice">
//         Enter accurate medicine information. This page records catalog data; it
//         does not verify prescriptions, licences, or regulatory compliance.
//         Follow the applicable rules and your pharmacy’s approval process before
//         making medicines available for sale.
//       </div>

// {(error || categoriesError) && (
//   <div className="message error">{error || categoriesError}</div>
// )}      {success && <div className="message success">{success}</div>}

//       <section className="panel">
//         <h2 className="panel-title">
//           {editingId ? "Edit Medicine" : "Add Medicine"}
//         </h2>
//         <p className="panel-description">
//           MRP is required. Selling price cannot be higher than MRP.
//         </p>

//         <form onSubmit={handleSave}>
//           <div className="form-grid">
//             <div className="field">
//               <label htmlFor="medicine-name">Medicine Name *</label>
//               <input
//                 id="medicine-name"
//                 value={form.name}
//                 onChange={(e) => setForm({ ...form, name: e.target.value })}
//                 placeholder="Enter medicine name"
//                 required
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="medicine-strength">Strength *</label>
//               <input
//                 id="medicine-strength"
//                 value={form.strength}
//                 onChange={(e) =>
//                   setForm({ ...form, strength: e.target.value })
//                 }
//                 placeholder="e.g. 500 mg"
//                 required
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="medicine-form">Dosage Form *</label>
//               <select
//                 id="medicine-form"
//                 value={form.dosageForm}
//                 onChange={(e) =>
//                   setForm({ ...form, dosageForm: e.target.value })
//                 }
//                 required
//               >
//                 <option value="Tablet">Tablet</option>
//                 <option value="Capsule">Capsule</option>
//                 <option value="Syrup">Syrup</option>
//                 <option value="Suspension">Suspension</option>
//                 <option value="Injection">Injection</option>
//                 <option value="Cream">Cream</option>
//                 <option value="Ointment">Ointment</option>
//                 <option value="Drops">Drops</option>
//                 <option value="Inhaler">Inhaler</option>
//                 <option value="Powder">Powder</option>
//                 <option value="Device">Medical Device</option>
//                 <option value="Other">Other</option>
//               </select>
//             </div>

//             <div className="field">
//               <label htmlFor="medicine-manufacturer">Manufacturer *</label>
//               <input
//                 id="medicine-manufacturer"
//                 value={form.manufacturer}
//                 onChange={(e) =>
//                   setForm({ ...form, manufacturer: e.target.value })
//                 }
//                 placeholder="Manufacturer name"
//                 required
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="medicine-sku">Medicine Code / SKU *</label>
//               <input
//                 id="medicine-sku"
//                 value={form.sku}
//                 onChange={(e) => setForm({ ...form, sku: e.target.value })}
//                 placeholder="e.g. MED-001"
//                 required
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="medicine-pack">Pack Size</label>
//               <input
//                 id="medicine-pack"
//                 value={form.packSize}
//                 onChange={(e) =>
//                   setForm({ ...form, packSize: e.target.value })
//                 }
//                 placeholder="e.g. 10 tablets / 100 ml"
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="medicine-category">Category *</label>
//               <select
//                 id="medicine-category"
//                 value={form.categoryId}
//                 onChange={(e) =>
//                   setForm({ ...form, categoryId: e.target.value })
//                 }
//                 required
//               >
//                 <option value="">Select category</option>
//                 {categories
//                   .filter(
//                     (c) => c.isActive || c.id === form.categoryId
//                   )
//                   .map((category) => (
//                     <option key={category.id} value={category.id}>
//                       {category.name}
//                     </option>
//                   ))}
//               </select>
//               {!categoriesLoading && categories.length === 0 && (
//   <span className="muted">
//     No categories available. Categories are managed by JuERP. Contact
//     support if yours are missing.
//   </span>
// )}
//             </div>

//             <div className="field">
//               <label htmlFor="medicine-mrp">MRP (₹) *</label>
//               <input
//                 id="medicine-mrp"
//                 type="number"
//                 min="0"
//                 step="0.01"
//                 value={form.mrp}
//                 onChange={(e) => setForm({ ...form, mrp: e.target.value })}
//                 placeholder="0.00"
//                 required
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="medicine-selling">Selling Price (₹) *</label>
//               <input
//                 id="medicine-selling"
//                 type="number"
//                 min="0"
//                 step="0.01"
//                 value={form.sellingPrice}
//                 onChange={(e) =>
//                   setForm({ ...form, sellingPrice: e.target.value })
//                 }
//                 placeholder="0.00"
//                 required
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="medicine-discount">Discount (₹)</label>
//               <input
//                 id="medicine-discount"
//                 type="number"
//                 min="0"
//                 step="0.01"
//                 value={form.discount}
//                 onChange={(e) =>
//                   setForm({ ...form, discount: e.target.value })
//                 }
//                 placeholder="0.00"
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="medicine-stock">Initial Stock Quantity *</label>
//               <input
//                 id="medicine-stock"
//                 type="number"
//                 min="0"
//                 step="1"
//                 value={form.stockQuantity}
//                 onChange={(e) =>
//                   setForm({ ...form, stockQuantity: e.target.value })
//                 }
//                 required
//               />
//             </div>

//             <div className="field full">
//               <label htmlFor="medicine-description">Description</label>
//               <textarea
//                 id="medicine-description"
//                 value={form.description}
//                 onChange={(e) =>
//                   setForm({ ...form, description: e.target.value })
//                 }
//                 placeholder="Additional product information"
//               />
//             </div>

//             <div className="field">
//               <label>Prescription Status</label>
//               <div className="checkbox-row">
//                 <input
//                   id="prescription-required"
//                   type="checkbox"
//                   checked={form.prescriptionRequired}
//                   onChange={(e) =>
//                     setForm({
//                       ...form,
//                       prescriptionRequired: e.target.checked,
//                     })
//                   }
//                 />
//                 <label htmlFor="prescription-required">
//                   Prescription required
//                 </label>
//               </div>
//             </div>

//             <div className="field">
//               <label>Availability</label>
//               <div className="checkbox-row">
//                 <input
//                   id="medicine-available"
//                   type="checkbox"
//                   checked={form.isAvailable}
//                   onChange={(e) =>
//                     setForm({ ...form, isAvailable: e.target.checked })
//                   }
//                 />
//                 <label htmlFor="medicine-available">
//                   Mark as available in the catalog
//                 </label>
//               </div>
//             </div>
//           </div>

//           <div className="actions">
//             <button
//               type="submit"
//               className="button primary"
//               disabled={saving || categories.length === 0}
//             >
//               {saving
//                 ? "Saving..."
//                 : editingId
//                   ? "Update Medicine"
//                   : "Save Medicine"}
//             </button>

//             {editingId && (
//               <button
//                 type="button"
//                 className="button secondary"
//                 onClick={resetForm}
//                 disabled={saving}
//               >
//                 Cancel Edit
//               </button>
//             )}
//           </div>
//         </form>
//       </section>

//       <section className="panel">
//         <h2 className="panel-title">Medicine Catalog</h2>
//         <p className="panel-description">
//           {loading
//             ? "Loading medicines..."
//             : `${filteredMedicines.length} medicine(s) found.`}
//         </p>

//         <div className="filters">
//           <input
//             aria-label="Search medicines"
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             placeholder="Search name, strength, manufacturer, or SKU..."
//           />

//           <select
//             aria-label="Filter medicines by category"
//             value={categoryFilter}
//             onChange={(e) => setCategoryFilter(e.target.value)}
//           >
//             <option value="ALL">All Categories</option>
//             {categories.map((category) => (
//               <option key={category.id} value={category.id}>
//                 {category.name}
//               </option>
//             ))}
//           </select>
//         </div>

//         {loading ? (
//           <div className="empty">Loading medicines...</div>
//         ) : filteredMedicines.length === 0 ? (
//           <div className="empty">
//             No medicines found. Add a medicine above or change the filters.
//           </div>
//         ) : (
//           <div className="table-wrap">
//             <table>
//               <thead>
//                 <tr>
//                   <th>Medicine</th>
//                   <th>Category</th>
//                   <th>MRP</th>
//                   <th>Selling</th>
//                   <th>Stock</th>
//                   <th>Rx</th>
//                   <th>Status</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredMedicines.map((medicine) => (
//                   <tr key={medicine.id}>
//                     <td>
//                       <span className="medicine-name">{medicine.name}</span>
//                       <span className="muted">
//                         {medicine.strength} · {medicine.dosageForm}
//                         {medicine.packSize ? ` · ${medicine.packSize}` : ""}
//                       </span>
//                       <span className="muted">
//                         {medicine.manufacturer} · SKU: {medicine.sku}
//                       </span>
//                     </td>
//                     <td>{medicine.categoryName || "Uncategorized"}</td>
//                     <td>{formatPrice(medicine.mrp)}</td>
//                     <td>{formatPrice(medicine.sellingPrice)}</td>
//                     <td>{medicine.stockQuantity}</td>
//                     <td>
//                       <span
//                         className={`pill ${
//                           medicine.prescriptionRequired
//                             ? "prescription"
//                             : "active"
//                         }`}
//                       >
//                         {medicine.prescriptionRequired
//                           ? "Required"
//                           : "Not marked"}
//                       </span>
//                     </td>
//                     <td>
//                       <span
//                         className={`pill ${
//                           medicine.isAvailable ? "active" : "inactive"
//                         }`}
//                       >
//                         {medicine.isAvailable ? "Available" : "Unavailable"}
//                       </span>
//                     </td>
//                     <td>
//                       <div className="row-actions">
//                         <button
//                           type="button"
//                           className="small-button"
//                           onClick={() => startEditing(medicine)}
//                         >
//                           Edit
//                         </button>
//                         <button
//                           type="button"
//                           className="small-button"
//                           onClick={() => void toggleAvailability(medicine)}
//                         >
//                           {medicine.isAvailable ? "Disable" : "Enable"}
//                         </button>
//                         <button
//                           type="button"
//                           className="small-button"
//                           onClick={() => void removeMedicine(medicine)}
//                         >
//                           Delete
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </section>
//     </main>
//   );
// }





















"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
import { useModuleCategories } from "@/hooks/useModuleCategories";

type ScheduleType = "OTC" | "SCHEDULE_H" | "SCHEDULE_H1";

const SCHEDULE_OPTIONS: {
  value: ScheduleType;
  label: string;
  prescription: boolean;
}[] = [
  { value: "OTC", label: "OTC (no prescription needed)", prescription: false },
  {
    value: "SCHEDULE_H",
    label: "Schedule H (prescription required)",
    prescription: true,
  },
  {
    value: "SCHEDULE_H1",
    label: "Schedule H1 (prescription required, register maintained)",
    prescription: true,
  },
];

function parseSchedule(
  value: unknown,
  legacyPrescription: unknown
): ScheduleType {
  if (
    value === "OTC" ||
    value === "SCHEDULE_H" ||
    value === "SCHEDULE_H1"
  ) {
    return value;
  }
  return legacyPrescription === true ? "SCHEDULE_H" : "OTC";
}

type Medicine = {
  id: string;
  name: string;
  strength: string;
  dosageForm: string;
  manufacturer: string;
  sku: string;
  packSize: string;
  categoryId: string;
  categoryName: string;
  description: string;
  mrp: number;
  sellingPrice: number;
  discount: number;
  stockQuantity: number;
  prescriptionRequired: boolean;
  composition: string;
  scheduleType: ScheduleType;
  batchNumber: string;
  expiryDate: string;
  isAvailable: boolean;
};

const emptyForm = {
  name: "",
  strength: "",
  dosageForm: "Tablet",
  manufacturer: "",
  sku: "",
  packSize: "",
  categoryId: "",
  description: "",
  mrp: "",
  sellingPrice: "",
  discount: "0",
  stockQuantity: "0",
  composition: "",
  scheduleType: "OTC" as ScheduleType,
  batchNumber: "",
  expiryDate: "",
  isAvailable: true,
};

const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);

export default function PharmacyMedicinesPage() {
  const { user, applicationId } = useVendorDashboard();

  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useModuleCategories("PHARMACY", user?.uid);

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setMedicines([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const medicinesQuery = query(
      collection(db, "pharmacy_medicines"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      medicinesQuery,
      (snapshot) => {
        setMedicines(
          snapshot.docs.map((item) => {
            const data = item.data();

            return {
              id: item.id,
              name: typeof data.name === "string" ? data.name : "",
              strength:
                typeof data.strength === "string" ? data.strength : "",
              dosageForm:
                typeof data.dosageForm === "string"
                  ? data.dosageForm
                  : "Other",
              manufacturer:
                typeof data.manufacturer === "string"
                  ? data.manufacturer
                  : "",
              sku: typeof data.sku === "string" ? data.sku : "",
              packSize:
                typeof data.packSize === "string" ? data.packSize : "",
              categoryId:
                typeof data.categoryId === "string" ? data.categoryId : "",
              categoryName:
                typeof data.categoryName === "string"
                  ? data.categoryName
                  : "",
              description:
                typeof data.description === "string"
                  ? data.description
                  : "",
              mrp: Number(data.mrpPaise != null ? Number(data.mrpPaise) / 100 : data.mrp) || 0,
              sellingPrice: Number(data.sellingPricePaise != null ? Number(data.sellingPricePaise) / 100 : data.sellingPrice ?? data.price) || 0,
              discount: Number(data.discount) || 0,
              stockQuantity: Number(data.stockQuantity) || 0,
              prescriptionRequired: data.prescriptionRequired === true,
              composition:
                typeof data.composition === "string"
                  ? data.composition
                  : "",
              scheduleType: parseSchedule(
                data.scheduleType,
                data.prescriptionRequired
              ),
              batchNumber:
                typeof data.batchNumber === "string"
                  ? data.batchNumber
                  : "",
              expiryDate:
                typeof data.expiryDate === "string" ? data.expiryDate : "",
              isAvailable: data.isAvailable !== false,
            };
          })
        );
        setLoading(false);
      },
      () => {
        setError("Unable to load medicines. Check your Firebase permissions.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid, applicationId]);

  const filteredMedicines = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return medicines.filter((medicine) => {
      const matchesSearch =
        !searchText ||
        medicine.name.toLowerCase().includes(searchText) ||
        medicine.strength.toLowerCase().includes(searchText) ||
        medicine.manufacturer.toLowerCase().includes(searchText) ||
        medicine.sku.toLowerCase().includes(searchText);

      const matchesCategory =
        categoryFilter === "ALL" ||
        medicine.categoryId === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [medicines, search, categoryFilter]);

  const availableCount = medicines.filter((item) => item.isAvailable).length;
  const prescriptionCount = medicines.filter(
    (item) => item.prescriptionRequired
  ).length;
  const lowStockCount = medicines.filter(
    (item) => item.stockQuantity <= 5
  ).length;

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const startEditing = (medicine: Medicine) => {
    setEditingId(medicine.id);
    setForm({
      name: medicine.name,
      strength: medicine.strength,
      dosageForm: medicine.dosageForm,
      manufacturer: medicine.manufacturer,
      sku: medicine.sku,
      packSize: medicine.packSize,
      categoryId: medicine.categoryId,
      description: medicine.description,
      mrp: String(medicine.mrp),
      sellingPrice: String(medicine.sellingPrice),
      discount: String(medicine.discount),
      stockQuantity: String(medicine.stockQuantity),
      composition: medicine.composition,
      scheduleType: medicine.scheduleType,
      batchNumber: medicine.batchNumber,
      expiryDate: medicine.expiryDate,
      isAvailable: medicine.isAvailable,
    });

    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!user?.uid || !applicationId) {
      setError("Your vendor session is unavailable. Please sign in again.");
      return;
    }

    const name = form.name.trim();
    const strength = form.strength.trim();
    const manufacturer = form.manufacturer.trim();
    const sku = form.sku.trim();
    const packSize = form.packSize.trim();
    const description = form.description.trim();
    const composition = form.composition.trim();
    const batchNumber = form.batchNumber.trim();
    const expiryDate = form.expiryDate.trim();

    const mrp = Number(form.mrp);
    const sellingPrice = Number(form.sellingPrice);
    const discount = Number(form.discount);
    const stockQuantity = Number(form.stockQuantity);

    const category = categories.find(
      (item) => item.id === form.categoryId
    );

    if (!name) {
      setError("Enter the medicine name.");
      return;
    }

    if (!strength) {
      setError("Enter the medicine strength, such as 500 mg or 5 mg/5 ml.");
      return;
    }

    if (!manufacturer) {
      setError("Enter the manufacturer name.");
      return;
    }

    if (composition.length < 2) {
      setError("Enter the salt composition, for example Paracetamol 500 mg.");
      return;
    }

    const schedule = SCHEDULE_OPTIONS.find(
      (option) => option.value === form.scheduleType
    );

    if (batchNumber.length < 2) {
      setError("Enter the batch number printed on the pack.");
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(expiryDate)) {
      setError("Enter the expiry date.");
      return;
    }

    if (expiryDate <= new Date().toISOString().slice(0, 10)) {
      setError(
        "This medicine has expired or expires today. Do not list it for sale."
      );
      return;
    }

    if (!sku) {
      setError("Enter a unique medicine code or SKU.");
      return;
    }

    if (!category) {
      setError("Choose a valid medicine category.");
      return;
    }

    if (!Number.isFinite(mrp) || mrp < 0) {
      setError("Enter a valid MRP greater than or equal to zero.");
      return;
    }

    if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
      setError("Enter a valid selling price greater than or equal to zero.");
      return;
    }

    if (sellingPrice > mrp) {
      setError("Selling price cannot be higher than MRP.");
      return;
    }

    if (!Number.isFinite(discount) || discount < 0) {
      setError("Discount must be zero or a positive number.");
      return;
    }

    if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
      setError("Stock quantity must be a non-negative whole number.");
      return;
    }

    const duplicateSku = medicines.some(
      (medicine) =>
        medicine.sku.toLowerCase() === sku.toLowerCase() &&
        medicine.id !== editingId
    );

    if (duplicateSku) {
      setError("This medicine SKU is already in use.");
      return;
    }

    setSaving(true);

    try {
      const medicineData = {
        applicationId,
        ownerUid: user.uid,
        name,
        strength,
        dosageForm: form.dosageForm,
        manufacturer,
        sku,
        packSize,
        categoryId: category.id,
        categoryName: category.name,
        description,
        mrp,
        sellingPrice,
        discount,
        price: sellingPrice,
        mrpPaise: Math.round(mrp * 100),
        sellingPricePaise: Math.round(sellingPrice * 100),
        pricePaise: Math.round(sellingPrice * 100),
        stockQuantity,
        composition,
        scheduleType: form.scheduleType,
        batchNumber,
        expiryDate,
        prescriptionRequired: schedule?.prescription ?? false,
        isAvailable: form.isAvailable,
        updatedAt: serverTimestamp(),
      };

      let medicineId = editingId;

      if (editingId) {
        await updateDoc(
          doc(db, "pharmacy_medicines", editingId),
          medicineData
        );
      } else {
        const created = await addDoc(
          collection(db, "pharmacy_medicines"),
          {
            ...medicineData,
            createdAt: serverTimestamp(),
          }
        );
        medicineId = created.id;
      }

      if (medicineId) {
        await setDoc(
          doc(db, "pharmacy_inventory", medicineId),
          {
            applicationId,
            ownerUid: user.uid,
            medicineId,
            medicineName: name,
            strength,
            sku,
            quantity: stockQuantity,
            lowStockThreshold: 5,
            isAvailable: form.isAvailable,
            updatedAt: serverTimestamp(),
            ...(editingId ? {} : { createdAt: serverTimestamp() }),
          },
          { merge: true }
        );
      }

      setSuccess(
        editingId
          ? "Medicine updated successfully."
          : "Medicine added successfully."
      );
      resetForm();
    } catch {
      setError(
        "Could not save the medicine. Check your Firebase configuration and security rules, then try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async (medicine: Medicine) => {
    if (!user?.uid || !applicationId) return;

    setError("");
    setSuccess("");

    try {
      const nextAvailability = !medicine.isAvailable;

      await updateDoc(doc(db, "pharmacy_medicines", medicine.id), {
        isAvailable: nextAvailability,
        updatedAt: serverTimestamp(),
      });

      await setDoc(
        doc(db, "pharmacy_inventory", medicine.id),
        {
          applicationId,
          ownerUid: user.uid,
          medicineId: medicine.id,
          medicineName: medicine.name,
          strength: medicine.strength,
          sku: medicine.sku,
          isAvailable: nextAvailability,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setSuccess(
        `${medicine.name} is now ${
          nextAvailability ? "available" : "unavailable"
        }.`
      );
    } catch {
      setError("Unable to update medicine availability.");
    }
  };

  const removeMedicine = async (medicine: Medicine) => {
    if (!user?.uid || !applicationId) return;

    const confirmed = window.confirm(
      `Delete "${medicine.name} ${medicine.strength}"? This will also remove its inventory record.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteDoc(doc(db, "pharmacy_medicines", medicine.id));
      await deleteDoc(doc(db, "pharmacy_inventory", medicine.id));

      if (editingId === medicine.id) resetForm();

      setSuccess("Medicine and its inventory record deleted.");
    } catch {
      setError("Unable to delete this medicine. Please try again.");
    }
  };

  return (
    <main className="medicines-page">
      <style jsx>{`
        .medicines-page {
          min-height: 100%;
          padding: 28px;
          color: #07152d;
          background: #f5f7fb;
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

        h1 {
          margin: 8px 0;
          font-size: clamp(25px, 4vw, 32px);
          font-weight: 800;
        }

        .subtitle {
          max-width: 700px;
          margin: 0;
          color: #d5deeb;
          font-size: 14px;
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
          font-size: 28px;
        }

        .notice {
          padding: 13px 15px;
          margin-bottom: 20px;
          border: 1px solid #f2d5ae;
          border-radius: 10px;
          color: #825016;
          background: #fff8e9;
          font-size: 12px;
          line-height: 1.7;
        }

        .message {
          padding: 12px 14px;
          margin-bottom: 16px;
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

        .panel {
          padding: 22px;
          margin-bottom: 22px;
          border: 1px solid #e4eaf2;
          border-radius: 15px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.035);
        }

        .panel-title {
          margin: 0 0 6px;
          color: #07152d;
          font-size: 18px;
          font-weight: 800;
        }

        .panel-description {
          margin: 0 0 20px;
          color: #7b8798;
          font-size: 12px;
          line-height: 1.6;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 17px;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 0;
        }

        .full {
          grid-column: 1 / -1;
        }

        .field label {
          color: #34445c;
          font-size: 12px;
          font-weight: 700;
        }

        .field input,
        .field select,
        .field textarea,
        .filter-input,
        .filter-select {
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
          min-height: 86px;
          resize: vertical;
        }

        .field input:focus,
        .field select:focus,
        .field textarea:focus,
        .filter-input:focus,
        .filter-select:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.12);
        }

        .checkbox-row {
          display: flex;
          align-items: center;
          gap: 10px;
          min-height: 43px;
        }

        .checkbox-row input {
          width: 17px;
          height: 17px;
          min-height: auto;
          accent-color: #f47719;
        }

        .checkbox-row label {
          font-weight: 600;
        }

        .hint {
          color: #8792a3;
          font-size: 11px;
          line-height: 1.5;
        }

        .actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 20px;
          padding-top: 18px;
          border-top: 1px solid #edf0f5;
        }

        .button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 40px;
          padding: 10px 15px;
          border: 0;
          border-radius: 9px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 750;
        }

        .button:disabled {
          cursor: not-allowed;
          opacity: 0.6;
        }

        .primary {
          color: #fff;
          background: #f47719;
        }

        .primary:hover {
          background: #df650d;
        }

        .secondary {
          border: 1px solid #dce3ed;
          color: #34445c;
          background: #fff;
        }

        .filters {
          display: grid;
          grid-template-columns: minmax(0, 1.5fr) minmax(190px, 0.8fr);
          gap: 12px;
          margin-bottom: 18px;
        }

        .table-wrap {
          width: 100%;
          overflow-x: auto;
          border: 1px solid #e4eaf2;
          border-radius: 12px;
        }

        table {
          width: 100%;
          min-width: 1050px;
          border-collapse: collapse;
          text-align: left;
          background: #fff;
        }

        th,
        td {
          padding: 14px 13px;
          border-bottom: 1px solid #edf0f5;
          font-size: 12px;
          vertical-align: middle;
        }

        th {
          color: #718096;
          background: #f8fafd;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          white-space: nowrap;
        }

        tbody tr:last-child td {
          border-bottom: 0;
        }

        tbody tr:hover {
          background: #fbfcfe;
        }

        .medicine-name {
          color: #07152d;
          font-size: 13px;
          font-weight: 800;
        }

        .muted {
          display: block;
          margin-top: 4px;
          color: #8792a3;
          font-size: 11px;
          line-height: 1.5;
        }

        .pill {
          display: inline-flex;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 800;
          white-space: nowrap;
        }

        .active {
          color: #237a43;
          background: #e9f9ee;
        }

        .inactive {
          color: #8b5a12;
          background: #fff4d9;
        }

        .prescription {
          color: #805317;
          background: #fff5d9;
        }

        .row-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .small-button {
          padding: 7px 9px;
          border: 1px solid #dce3ed;
          border-radius: 7px;
          color: #34445c;
          background: #fff;
          cursor: pointer;
          font-size: 11px;
          font-weight: 750;
        }

        .small-button:hover {
          border-color: #f47719;
          color: #d96510;
        }

        .empty {
          padding: 40px 18px;
          border: 1px dashed #dce3ed;
          border-radius: 12px;
          color: #718096;
          background: #fbfcfe;
          text-align: center;
          font-size: 13px;
          line-height: 1.7;
        }

        .records-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 18px;
        }

        .record-count {
          color: #718096;
          font-size: 12px;
          font-weight: 700;
        }

        @media (max-width: 1050px) {
          .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 700px) {
          .medicines-page {
            padding: 16px;
          }

          .hero {
            padding: 20px;
          }

          .hero-icon {
            display: none;
          }

          .panel {
            padding: 17px;
          }

          .form-grid,
          .filters {
            grid-template-columns: 1fr;
          }

          .full {
            grid-column: auto;
          }
        }

        @media (max-width: 450px) {
          .stats {
            grid-template-columns: 1fr;
          }

          .actions .button {
            width: 100%;
          }

          .records-heading {
            flex-direction: column;
          }
        }
      `}</style>

      <a href="/pharmacy" className="back-link">
        ← Pharmacy Dashboard
      </a>

      <section className="hero">
        <div>
          <div className="eyebrow">JUONE · PHARMACY / CATALOG</div>
          <h1>Medicine Management</h1>
          <p className="subtitle">
            Manage your medicine catalog, pricing, stock details and
            prescription classifications in one place.
          </p>
        </div>
        <div className="hero-icon">✚</div>
      </section>

      <div className="notice">
        Enter accurate medicine information. This catalog does not verify
        prescriptions, licences or regulatory compliance. Follow applicable
        rules and your pharmacy's approval process before making medicines
        available for sale.
      </div>

      {error && (
        <div className="message error" role="alert">
          {error}
        </div>
      )}

      {categoriesError && (
        <div className="message error" role="alert">
          {categoriesError}
        </div>
      )}

      {success && (
        <div className="message success" role="status">
          {success}
        </div>
      )}

      <section className="stats" aria-label="Medicine summary">
        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Total medicines</span>
            <span className="stat-icon">✚</span>
          </div>
          <p className="stat-value">
            {loading ? "—" : medicines.length.toLocaleString("en-IN")}
          </p>
          <div className="stat-note">Medicine catalog records</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Available</span>
            <span className="stat-icon">✓</span>
          </div>
          <p className="stat-value">
            {loading ? "—" : availableCount.toLocaleString("en-IN")}
          </p>
          <div className="stat-note">Marked available in the catalog</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Prescription medicines</span>
            <span className="stat-icon">Rx</span>
          </div>
          <p className="stat-value">
            {loading ? "—" : prescriptionCount.toLocaleString("en-IN")}
          </p>
          <div className="stat-note">Marked as prescription required</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Low stock</span>
            <span className="stat-icon">!</span>
          </div>
          <p className="stat-value">
            {loading ? "—" : lowStockCount.toLocaleString("en-IN")}
          </p>
          <div className="stat-note">Five or fewer units in stock</div>
        </article>
      </section>

      <section className="panel">
        <h2 className="panel-title">
          {editingId ? "Edit medicine" : "Add a medicine"}
        </h2>
        <p className="panel-description">
          Enter medicine details carefully. Fields marked with * are required.
        </p>

        <form onSubmit={handleSave}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="medicine-name">Medicine name *</label>
              <input
                id="medicine-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Enter medicine name"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="medicine-strength">Strength *</label>
              <input
                id="medicine-strength"
                value={form.strength}
                onChange={(e) =>
                  setForm({ ...form, strength: e.target.value })
                }
                placeholder="e.g. 500 mg"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="medicine-form">Dosage form *</label>
              <select
                id="medicine-form"
                value={form.dosageForm}
                onChange={(e) =>
                  setForm({ ...form, dosageForm: e.target.value })
                }
                required
              >
                <option value="Tablet">Tablet</option>
                <option value="Capsule">Capsule</option>
                <option value="Syrup">Syrup</option>
                <option value="Suspension">Suspension</option>
                <option value="Injection">Injection</option>
                <option value="Cream">Cream</option>
                <option value="Ointment">Ointment</option>
                <option value="Drops">Drops</option>
                <option value="Inhaler">Inhaler</option>
                <option value="Powder">Powder</option>
                <option value="Device">Medical Device</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="medicine-manufacturer">Manufacturer *</label>
              <input
                id="medicine-manufacturer"
                value={form.manufacturer}
                onChange={(e) =>
                  setForm({ ...form, manufacturer: e.target.value })
                }
                placeholder="Manufacturer name"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="medicine-sku">Medicine code / SKU *</label>
              <input
                id="medicine-sku"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="e.g. MED-001"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="medicine-pack">Pack size</label>
              <input
                id="medicine-pack"
                value={form.packSize}
                onChange={(e) =>
                  setForm({ ...form, packSize: e.target.value })
                }
                placeholder="e.g. 10 tablets / 100 ml"
              />
            </div>

            <div className="field">
              <label htmlFor="medicine-category">Category *</label>
              <select
                id="medicine-category"
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
                required
                disabled={categoriesLoading}
              >
                <option value="">
                  {categoriesLoading ? "Loading categories..." : "Select category"}
                </option>
                {categories
                  .filter((category) => category.isActive || category.id === form.categoryId)
                  .map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
              </select>
              {!categoriesLoading && categories.length === 0 && (
                <span className="hint">
                  No categories available. Categories are managed by JuERP.
                  Contact support if yours are missing.
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="medicine-mrp">MRP (₹) *</label>
              <input
                id="medicine-mrp"
                type="number"
                min="0"
                step="0.01"
                value={form.mrp}
                onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                placeholder="0.00"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="medicine-selling">Selling price (₹) *</label>
              <input
                id="medicine-selling"
                type="number"
                min="0"
                step="0.01"
                value={form.sellingPrice}
                onChange={(e) =>
                  setForm({ ...form, sellingPrice: e.target.value })
                }
                placeholder="0.00"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="medicine-discount">Discount (₹)</label>
              <input
                id="medicine-discount"
                type="number"
                min="0"
                step="0.01"
                value={form.discount}
                onChange={(e) =>
                  setForm({ ...form, discount: e.target.value })
                }
                placeholder="0.00"
              />
            </div>

            <div className="field">
              <label htmlFor="medicine-stock">Initial stock quantity *</label>
              <input
                id="medicine-stock"
                type="number"
                min="0"
                step="1"
                value={form.stockQuantity}
                onChange={(e) =>
                  setForm({ ...form, stockQuantity: e.target.value })
                }
                required
              />
            </div>

            <div className="field full">
              <label htmlFor="medicine-description">Description</label>
              <textarea
                id="medicine-description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Additional product information"
              />
            </div>

            <div className="field full">
              <label htmlFor="medicine-composition">
                Salt composition *
              </label>
              <input
                id="medicine-composition"
                value={form.composition}
                required
                onChange={(e) =>
                  setForm({ ...form, composition: e.target.value })
                }
                placeholder="e.g. Paracetamol 500 mg + Caffeine 30 mg"
              />
            </div>

            <div className="field">
              <label htmlFor="medicine-schedule">Drug schedule *</label>
              <select
                id="medicine-schedule"
                value={form.scheduleType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    scheduleType: e.target.value as ScheduleType,
                  })
                }
              >
                {SCHEDULE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <span className="hint">
                {SCHEDULE_OPTIONS.find(
                  (option) => option.value === form.scheduleType
                )?.prescription
                  ? "Customers must upload a valid prescription."
                  : "No prescription will be requested."}
              </span>
            </div>

            <div className="field">
              <label>Availability</label>
              <div className="checkbox-row">
                <input
                  id="medicine-available"
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(e) =>
                    setForm({ ...form, isAvailable: e.target.checked })
                  }
                />
                <label htmlFor="medicine-available">
                  Mark as available in the catalog
                </label>
              </div>
            </div>

            <div className="field">
              <label htmlFor="medicine-batch">Batch number *</label>
              <input
                id="medicine-batch"
                value={form.batchNumber}
                onChange={(e) =>
                  setForm({ ...form, batchNumber: e.target.value })
                }
                placeholder="Enter batch number"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="medicine-expiry">Expiry date *</label>
              <input
                id="medicine-expiry"
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={form.expiryDate}
                onChange={(e) =>
                  setForm({ ...form, expiryDate: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="actions">
            <button
              type="submit"
              className="button primary"
              disabled={saving || categoriesLoading || categories.length === 0}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update medicine"
                  : "Save medicine"}
            </button>

            {editingId && (
              <button
                type="button"
                className="button secondary"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel">
        <div className="records-heading">
          <div>
            <h2 className="panel-title">Medicine catalog</h2>
            <p className="panel-description" style={{ marginBottom: 0 }}>
              Search, filter and manage your medicine records.
            </p>
          </div>
          <span className="record-count">
            {loading
              ? "Loading..."
              : `${filteredMedicines.length} medicine(s)`}
          </span>
        </div>

        <div className="filters">
          <input
            className="filter-input"
            aria-label="Search medicines"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, strength, manufacturer or SKU..."
          />

          <select
            className="filter-select"
            aria-label="Filter medicines by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="ALL">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="empty">Loading medicines...</div>
        ) : filteredMedicines.length === 0 ? (
          <div className="empty">
            No medicines found. Add a medicine above or change your filters.
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Category</th>
                  <th>MRP</th>
                  <th>Selling price</th>
                  <th>Stock</th>
                  <th>Prescription</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedicines.map((medicine) => (
                  <tr key={medicine.id}>
                    <td>
                      <span className="medicine-name">{medicine.name}</span>
                      <span className="muted">
                        {medicine.strength} · {medicine.dosageForm}
                        {medicine.packSize ? ` · ${medicine.packSize}` : ""}
                      </span>
                      <span className="muted">
                        {medicine.manufacturer} · SKU: {medicine.sku}
                      </span>
                      {medicine.expiryDate && (
                        <span className="muted">
                          Batch {medicine.batchNumber || "—"} · Exp{" "}
                          {medicine.expiryDate}
                        </span>
                      )}
                    </td>
                    <td>{medicine.categoryName || "Uncategorized"}</td>
                    <td>{formatPrice(medicine.mrp)}</td>
                    <td>{formatPrice(medicine.sellingPrice)}</td>
                    <td>{medicine.stockQuantity}</td>
                    <td>
                      <span
                        className={`pill ${
                          medicine.prescriptionRequired
                            ? "prescription"
                            : "active"
                        }`}
                      >
                        {medicine.prescriptionRequired
                          ? "Required"
                          : "Not marked"}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`pill ${
                          medicine.isAvailable ? "active" : "inactive"
                        }`}
                      >
                        {medicine.isAvailable ? "Available" : "Unavailable"}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="small-button"
                          onClick={() => startEditing(medicine)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="small-button"
                          onClick={() => void toggleAvailability(medicine)}
                        >
                          {medicine.isAvailable ? "Disable" : "Enable"}
                        </button>
                        <button
                          type="button"
                          className="small-button"
                          onClick={() => void removeMedicine(medicine)}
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
