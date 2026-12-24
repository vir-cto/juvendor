// "use client";

// import { FormEvent, useEffect, useMemo, useState } from "react";
// import {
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
//   sku: string;
//   stockQuantity: number;
//   isAvailable: boolean;
// };

// type InventoryItem = {
//   id: string;
//   medicineId: string;
//   medicineName: string;
//   strength: string;
//   sku: string;
//   quantity: number;
//   lowStockThreshold: number;
//   isAvailable: boolean;
// };

// const emptyForm = {
//   medicineId: "",
//   quantity: "0",
//   lowStockThreshold: "5",
//   isAvailable: true,
// };

// export default function PharmacyInventoryPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [inventory, setInventory] = useState<InventoryItem[]>([]);
//   const [medicines, setMedicines] = useState<Medicine[]>([]);
//   const [form, setForm] = useState(emptyForm);
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [search, setSearch] = useState("");
//   const [stockFilter, setStockFilter] = useState("ALL");
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setInventory([]);
//       setMedicines([]);
//       setLoading(false);
//       return;
//     }

//     setLoading(true);

//     const inventoryQuery = query(
//       collection(db, "pharmacy_inventory"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     const medicinesQuery = query(
//       collection(db, "pharmacy_medicines"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     let inventoryLoaded = false;
//     let medicinesLoaded = false;

//     const finishLoading = () => {
//       if (inventoryLoaded && medicinesLoaded) {
//         setLoading(false);
//       }
//     };

//     const unsubscribeInventory = onSnapshot(
//       inventoryQuery,
//       (snapshot) => {
//         setInventory(
//           snapshot.docs.map((item) => {
//             const data = item.data();

//             return {
//               id: item.id,
//               medicineId:
//                 typeof data.medicineId === "string"
//                   ? data.medicineId
//                   : item.id,
//               medicineName:
//                 typeof data.medicineName === "string"
//                   ? data.medicineName
//                   : "Unnamed medicine",
//               strength:
//                 typeof data.strength === "string" ? data.strength : "",
//               sku: typeof data.sku === "string" ? data.sku : "",
//               quantity: Math.max(0, Number(data.quantity) || 0),
//               lowStockThreshold: Math.max(
//                 0,
//                 Number(data.lowStockThreshold) || 0
//               ),
//               isAvailable: data.isAvailable !== false,
//             };
//           })
//         );

//         inventoryLoaded = true;
//         finishLoading();
//       },
//       () => {
//         setError("Unable to load inventory. Check your Firebase permissions.");
//         setLoading(false);
//       }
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
//               sku: typeof data.sku === "string" ? data.sku : "",
//               stockQuantity: Math.max(0, Number(data.stockQuantity) || 0),
//               isAvailable: data.isAvailable !== false,
//             };
//           })
//         );

//         medicinesLoaded = true;
//         finishLoading();
//       },
//       () => {
//         setError("Unable to load medicine details.");
//         setLoading(false);
//       }
//     );

//     return () => {
//       unsubscribeInventory();
//       unsubscribeMedicines();
//     };
//   }, [user?.uid, applicationId]);

//   const inventoryMedicineIds = useMemo(
//     () => new Set(inventory.map((item) => item.medicineId)),
//     [inventory]
//   );

//   const availableMedicinesToAdd = useMemo(
//     () =>
//       medicines.filter(
//         (medicine) =>
//           !inventoryMedicineIds.has(medicine.id) ||
//           medicine.id === editingId
//       ),
//     [medicines, inventoryMedicineIds, editingId]
//   );

//   const filteredInventory = useMemo(() => {
//     const searchText = search.trim().toLowerCase();

//     return inventory.filter((item) => {
//       const matchesSearch =
//         !searchText ||
//         item.medicineName.toLowerCase().includes(searchText) ||
//         item.strength.toLowerCase().includes(searchText) ||
//         item.sku.toLowerCase().includes(searchText);

//       const isLow = item.quantity <= item.lowStockThreshold;
//       const isOut = item.quantity === 0;

//       const matchesStock =
//         stockFilter === "ALL" ||
//         (stockFilter === "LOW" && isLow && !isOut) ||
//         (stockFilter === "OUT" && isOut) ||
//         (stockFilter === "HEALTHY" && !isLow);

//       return matchesSearch && matchesStock;
//     });
//   }, [inventory, search, stockFilter]);

//   const lowStockCount = inventory.filter(
//     (item) => item.quantity > 0 && item.quantity <= item.lowStockThreshold
//   ).length;

//   const outOfStockCount = inventory.filter(
//     (item) => item.quantity === 0
//   ).length;

//   const resetForm = () => {
//     setForm(emptyForm);
//     setEditingId(null);
//   };

//   const startEditing = (item: InventoryItem) => {
//     setEditingId(item.id);
//     setForm({
//       medicineId: item.medicineId,
//       quantity: String(item.quantity),
//       lowStockThreshold: String(item.lowStockThreshold),
//       isAvailable: item.isAvailable,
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

//     const medicine = medicines.find(
//       (item) => item.id === form.medicineId
//     );
//     const quantity = Number(form.quantity);
//     const lowStockThreshold = Number(form.lowStockThreshold);

//     if (!medicine) {
//       setError("Select a valid medicine.");
//       return;
//     }

//     if (!Number.isInteger(quantity) || quantity < 0) {
//       setError("Quantity must be a non-negative whole number.");
//       return;
//     }

//     if (
//       !Number.isInteger(lowStockThreshold) ||
//       lowStockThreshold < 0
//     ) {
//       setError("The low-stock threshold must be a non-negative whole number.");
//       return;
//     }

//     const existingRecord = inventory.find(
//       (item) =>
//         item.medicineId === medicine.id &&
//         item.id !== editingId
//     );

//     if (existingRecord) {
//       setError("This medicine already has an inventory record.");
//       return;
//     }

//     setSaving(true);

//     try {
//       const inventoryData = {
//         applicationId,
//         ownerUid: user.uid,
//         medicineId: medicine.id,
//         medicineName: medicine.name,
//         strength: medicine.strength,
//         sku: medicine.sku,
//         quantity,
//         lowStockThreshold,
//         isAvailable: form.isAvailable,
//         updatedAt: serverTimestamp(),
//       };

//       await setDoc(
//         doc(db, "pharmacy_inventory", medicine.id),
//         {
//           ...inventoryData,
//           ...(editingId ? {} : { createdAt: serverTimestamp() }),
//         },
//         { merge: true }
//       );

//       await updateDoc(doc(db, "pharmacy_medicines", medicine.id), {
//         stockQuantity: quantity,
//         isAvailable: form.isAvailable,
//         updatedAt: serverTimestamp(),
//       });

//       setSuccess(
//         editingId
//           ? "Inventory updated successfully."
//           : "Inventory record saved successfully."
//       );
//       resetForm();
//     } catch {
//       setError(
//         "Could not save inventory. Check your Firebase security rules and try again."
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   const adjustQuantity = async (
//     item: InventoryItem,
//     adjustment: number
//   ) => {
//     if (!user?.uid || !applicationId) return;

//     const nextQuantity = item.quantity + adjustment;

//     if (nextQuantity < 0) {
//       setError("Stock quantity cannot be negative.");
//       return;
//     }

//     setError("");
//     setSuccess("");

//     try {
//       await updateDoc(doc(db, "pharmacy_inventory", item.id), {
//         quantity: nextQuantity,
//         updatedAt: serverTimestamp(),
//       });

//       await updateDoc(doc(db, "pharmacy_medicines", item.medicineId), {
//         stockQuantity: nextQuantity,
//         updatedAt: serverTimestamp(),
//       });

//       setSuccess(`Stock updated for "${item.medicineName}".`);
//     } catch {
//       setError("Unable to adjust stock. Please try again.");
//     }
//   };

//   const toggleAvailability = async (item: InventoryItem) => {
//     if (!user?.uid || !applicationId) return;

//     setError("");
//     setSuccess("");

//     try {
//       await updateDoc(doc(db, "pharmacy_inventory", item.id), {
//         isAvailable: !item.isAvailable,
//         updatedAt: serverTimestamp(),
//       });

//       await updateDoc(doc(db, "pharmacy_medicines", item.medicineId), {
//         isAvailable: !item.isAvailable,
//         updatedAt: serverTimestamp(),
//       });

//       setSuccess(
//         `"${item.medicineName}" is now ${
//           item.isAvailable ? "unavailable" : "available"
//         }.`
//       );
//     } catch {
//       setError("Unable to update medicine availability.");
//     }
//   };

//   const removeInventoryRecord = async (item: InventoryItem) => {
//     if (!user?.uid || !applicationId) return;

//     const confirmed = window.confirm(
//       `Delete the inventory record for "${item.medicineName}"? The medicine catalog record will remain.`
//     );

//     if (!confirmed) return;

//     setError("");
//     setSuccess("");

//     try {
//       await deleteDoc(doc(db, "pharmacy_inventory", item.id));

//       await updateDoc(doc(db, "pharmacy_medicines", item.medicineId), {
//         stockQuantity: 0,
//         updatedAt: serverTimestamp(),
//       });

//       if (editingId === item.id) resetForm();

//       setSuccess(
//         "Inventory record deleted. The medicine remains in the catalog with stock set to zero."
//       );
//     } catch {
//       setError("Unable to delete the inventory record.");
//     }
//   };

//   const getStockStatus = (item: InventoryItem) => {
//     if (item.quantity === 0) {
//       return { label: "Out of Stock", className: "out" };
//     }

//     if (item.quantity <= item.lowStockThreshold) {
//       return { label: "Low Stock", className: "low" };
//     }

//     return { label: "In Stock", className: "healthy" };
//   };

//   return (
//     <main className="inventory-page">
//       <style jsx>{`
//         .inventory-page {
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

//         .stats {
//           display: grid;
//           grid-template-columns: repeat(3, minmax(0, 1fr));
//           gap: 15px;
//           margin-bottom: 24px;
//         }

//         .stat-card {
//           padding: 19px;
//           border: 1px solid #f0e5dc;
//           border-radius: 14px;
//           background: #fff;
//         }

//         .stat-label {
//           margin: 0 0 9px;
//           color: #777;
//           font-size: 12px;
//         }

//         .stat-value {
//           margin: 0;
//           font-size: 27px;
//           font-weight: 800;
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

//         label {
//           color: #444;
//           font-size: 13px;
//           font-weight: 700;
//         }

//         input,
//         select {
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

//         input:focus,
//         select:focus {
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

//         .healthy {
//           color: #217247;
//           background: #e9f8ef;
//         }

//         .low {
//           color: #8b5a12;
//           background: #fff4d9;
//         }

//         .out {
//           color: #9c2525;
//           background: #fff0f0;
//         }

//         .disabled {
//           color: #777;
//           background: #f0f0f0;
//         }

//         .row-actions {
//           display: flex;
//           flex-wrap: wrap;
//           gap: 6px;
//         }

//         .small-button {
//           min-width: 30px;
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

//         .quantity {
//           font-size: 15px;
//           font-weight: 800;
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
//           .inventory-page {
//             padding: 18px;
//           }

//           .panel {
//             padding: 17px;
//           }

//           .stats {
//             grid-template-columns: 1fr;
//           }

//           .form-grid,
//           .filters {
//             grid-template-columns: 1fr;
//           }
//         }
//       `}</style>

//       <header className="header">
//         <p className="eyebrow">Pharmacy / Stock Control</p>
//         <h1>Medicine Inventory</h1>
//         <p className="subtitle">
//           Track quantities, adjust stock, and identify medicines that need
//           replenishment.
//         </p>
//       </header>

//       {error && <div className="message error">{error}</div>}
//       {success && <div className="message success">{success}</div>}

//       <section className="stats" aria-label="Inventory summary">
//         <article className="stat-card">
//           <p className="stat-label">Inventory Records</p>
//           <p className="stat-value">
//             {loading ? "—" : inventory.length.toLocaleString("en-IN")}
//           </p>
//         </article>
//         <article className="stat-card">
//           <p className="stat-label">Low Stock</p>
//           <p className="stat-value">
//             {loading ? "—" : lowStockCount.toLocaleString("en-IN")}
//           </p>
//         </article>
//         <article className="stat-card">
//           <p className="stat-label">Out of Stock</p>
//           <p className="stat-value">
//             {loading ? "—" : outOfStockCount.toLocaleString("en-IN")}
//           </p>
//         </article>
//       </section>

//       <section className="panel">
//         <h2 className="panel-title">
//           {editingId ? "Edit Inventory" : "Add Inventory Record"}
//         </h2>
//         <p className="panel-description">
//           Select a medicine, set its quantity, and define the low-stock
//           threshold.
//         </p>

//         <form onSubmit={handleSave}>
//           <div className="form-grid">
//             <div className="field">
//               <label htmlFor="inventory-medicine">Medicine *</label>
//               <select
//                 id="inventory-medicine"
//                 value={form.medicineId}
//                 onChange={(event) =>
//                   setForm({ ...form, medicineId: event.target.value })
//                 }
//                 required
//                 disabled={Boolean(editingId)}
//               >
//                 <option value="">Select a medicine</option>
//                 {availableMedicinesToAdd.map((medicine) => (
//                   <option value={medicine.id} key={medicine.id}>
//                     {medicine.name} {medicine.strength} ({medicine.sku})
//                   </option>
//                 ))}
//               </select>
//               {medicines.length === 0 && (
//                 <span className="muted">
//                   Add a medicine in the Medicines section first.
//                 </span>
//               )}
//             </div>

//             <div className="field">
//               <label htmlFor="inventory-quantity">Quantity *</label>
//               <input
//                 id="inventory-quantity"
//                 type="number"
//                 min="0"
//                 step="1"
//                 value={form.quantity}
//                 onChange={(event) =>
//                   setForm({ ...form, quantity: event.target.value })
//                 }
//                 required
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="inventory-threshold">Low-Stock Threshold *</label>
//               <input
//                 id="inventory-threshold"
//                 type="number"
//                 min="0"
//                 step="1"
//                 value={form.lowStockThreshold}
//                 onChange={(event) =>
//                   setForm({
//                     ...form,
//                     lowStockThreshold: event.target.value,
//                   })
//                 }
//                 required
//               />
//             </div>

//             <div className="field">
//               <label>Availability</label>
//               <div className="checkbox-row">
//                 <input
//                   id="inventory-available"
//                   type="checkbox"
//                   checked={form.isAvailable}
//                   onChange={(event) =>
//                     setForm({ ...form, isAvailable: event.target.checked })
//                   }
//                 />
//                 <label htmlFor="inventory-available">
//                   Mark medicine as available
//                 </label>
//               </div>
//             </div>
//           </div>

//           <div className="actions">
//             <button
//               type="submit"
//               className="button primary"
//               disabled={saving || medicines.length === 0}
//             >
//               {saving
//                 ? "Saving..."
//                 : editingId
//                   ? "Update Inventory"
//                   : "Save Inventory"}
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
//         <h2 className="panel-title">Inventory Records</h2>
//         <p className="panel-description">
//           {loading
//             ? "Loading inventory..."
//             : `${filteredInventory.length} inventory record(s) found.`}
//         </p>

//         <div className="filters">
//           <input
//             aria-label="Search inventory"
//             value={search}
//             onChange={(event) => setSearch(event.target.value)}
//             placeholder="Search medicine name, strength, or SKU..."
//           />

//           <select
//             aria-label="Filter inventory by stock status"
//             value={stockFilter}
//             onChange={(event) => setStockFilter(event.target.value)}
//           >
//             <option value="ALL">All Stock Statuses</option>
//             <option value="HEALTHY">In Stock</option>
//             <option value="LOW">Low Stock</option>
//             <option value="OUT">Out of Stock</option>
//           </select>
//         </div>

//         {loading ? (
//           <div className="empty">Loading inventory...</div>
//         ) : filteredInventory.length === 0 ? (
//           <div className="empty">
//             No inventory records found. Add a medicine in the Medicines section,
//             then create its inventory record here.
//           </div>
//         ) : (
//           <div className="table-wrap">
//             <table>
//               <thead>
//                 <tr>
//                   <th>Medicine</th>
//                   <th>Quantity</th>
//                   <th>Low-Stock Threshold</th>
//                   <th>Stock Status</th>
//                   <th>Availability</th>
//                   <th>Quick Adjust</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredInventory.map((item) => {
//                   const status = getStockStatus(item);

//                   return (
//                     <tr key={item.id}>
//                       <td>
//                         <span className="medicine-name">
//                           {item.medicineName}
//                         </span>
//                         <span className="muted">
//                           {item.strength || "Strength not specified"}
//                         </span>
//                         <span className="muted">SKU: {item.sku || "—"}</span>
//                       </td>
//                       <td>
//                         <span className="quantity">{item.quantity}</span>
//                       </td>
//                       <td>{item.lowStockThreshold}</td>
//                       <td>
//                         <span className={`pill ${status.className}`}>
//                           {status.label}
//                         </span>
//                       </td>
//                       <td>
//                         <span
//                           className={`pill ${
//                             item.isAvailable ? "healthy" : "disabled"
//                           }`}
//                         >
//                           {item.isAvailable ? "Available" : "Unavailable"}
//                         </span>
//                       </td>
//                       <td>
//                         <div className="row-actions">
//                           <button
//                             type="button"
//                             className="small-button"
//                             aria-label={`Decrease ${item.medicineName} stock by one`}
//                             onClick={() => void adjustQuantity(item, -1)}
//                             disabled={item.quantity === 0}
//                           >
//                             −
//                           </button>
//                           <button
//                             type="button"
//                             className="small-button"
//                             aria-label={`Increase ${item.medicineName} stock by one`}
//                             onClick={() => void adjustQuantity(item, 1)}
//                           >
//                             +
//                           </button>
//                         </div>
//                       </td>
//                       <td>
//                         <div className="row-actions">
//                           <button
//                             type="button"
//                             className="small-button"
//                             onClick={() => startEditing(item)}
//                           >
//                             Edit
//                           </button>
//                           <button
//                             type="button"
//                             className="small-button"
//                             onClick={() => void toggleAvailability(item)}
//                           >
//                             {item.isAvailable ? "Disable" : "Enable"}
//                           </button>
//                           <button
//                             type="button"
//                             className="small-button"
//                             onClick={() => void removeInventoryRecord(item)}
//                           >
//                             Delete
//                           </button>
//                         </div>
//                       </td>
//                     </tr>
//                   );
//                 })}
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
//   sku: string;
//   stockQuantity: number;
//   isAvailable: boolean;
// };

// type InventoryItem = {
//   id: string;
//   medicineId: string;
//   medicineName: string;
//   strength: string;
//   sku: string;
//   quantity: number;
//   lowStockThreshold: number;
//   isAvailable: boolean;
// };

// const emptyForm = {
//   medicineId: "",
//   quantity: "0",
//   lowStockThreshold: "5",
//   isAvailable: true,
// };

// export default function PharmacyInventoryPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [inventory, setInventory] = useState<InventoryItem[]>([]);
//   const [medicines, setMedicines] = useState<Medicine[]>([]);
//   const [form, setForm] = useState(emptyForm);
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [search, setSearch] = useState("");
//   const [stockFilter, setStockFilter] = useState("ALL");
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setInventory([]);
//       setMedicines([]);
//       setLoading(false);
//       return;
//     }

//     setLoading(true);

//     const inventoryQuery = query(
//       collection(db, "pharmacy_inventory"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     const medicinesQuery = query(
//       collection(db, "pharmacy_medicines"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     let inventoryLoaded = false;
//     let medicinesLoaded = false;

//     const finishLoading = () => {
//       if (inventoryLoaded && medicinesLoaded) {
//         setLoading(false);
//       }
//     };

//     const unsubscribeInventory = onSnapshot(
//       inventoryQuery,
//       (snapshot) => {
//         setInventory(
//           snapshot.docs.map((item) => {
//             const data = item.data();

//             return {
//               id: item.id,
//               medicineId:
//                 typeof data.medicineId === "string"
//                   ? data.medicineId
//                   : item.id,
//               medicineName:
//                 typeof data.medicineName === "string"
//                   ? data.medicineName
//                   : "Unnamed medicine",
//               strength:
//                 typeof data.strength === "string" ? data.strength : "",
//               sku: typeof data.sku === "string" ? data.sku : "",
//               quantity: Math.max(0, Number(data.quantity) || 0),
//               lowStockThreshold: Math.max(
//                 0,
//                 Number(data.lowStockThreshold ?? 5) || 0
//               ),
//               isAvailable: data.isAvailable !== false,
//             };
//           })
//         );

//         inventoryLoaded = true;
//         finishLoading();
//       },
//       () => {
//         setError(
//           "Unable to load inventory. Check your Firebase permissions."
//         );
//         setLoading(false);
//       }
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
//               sku: typeof data.sku === "string" ? data.sku : "",
//               stockQuantity: Math.max(0, Number(data.stockQuantity) || 0),
//               isAvailable: data.isAvailable !== false,
//             };
//           })
//         );

//         medicinesLoaded = true;
//         finishLoading();
//       },
//       () => {
//         setError("Unable to load medicine details.");
//         setLoading(false);
//       }
//     );

//     return () => {
//       unsubscribeInventory();
//       unsubscribeMedicines();
//     };
//   }, [user?.uid, applicationId]);

//   const inventoryMedicineIds = useMemo(
//     () => new Set(inventory.map((item) => item.medicineId)),
//     [inventory]
//   );

//   const availableMedicinesToAdd = useMemo(
//     () =>
//       medicines.filter(
//         (medicine) =>
//           !inventoryMedicineIds.has(medicine.id) ||
//           medicine.id === editingId
//       ),
//     [medicines, inventoryMedicineIds, editingId]
//   );

//   const filteredInventory = useMemo(() => {
//     const searchText = search.trim().toLowerCase();

//     return inventory.filter((item) => {
//       const matchesSearch =
//         !searchText ||
//         item.medicineName.toLowerCase().includes(searchText) ||
//         item.strength.toLowerCase().includes(searchText) ||
//         item.sku.toLowerCase().includes(searchText);

//       const isLow = item.quantity <= item.lowStockThreshold;
//       const isOut = item.quantity === 0;

//       const matchesStock =
//         stockFilter === "ALL" ||
//         (stockFilter === "LOW" && isLow && !isOut) ||
//         (stockFilter === "OUT" && isOut) ||
//         (stockFilter === "HEALTHY" && !isLow);

//       return matchesSearch && matchesStock;
//     });
//   }, [inventory, search, stockFilter]);

//   const lowStockCount = inventory.filter(
//     (item) => item.quantity > 0 && item.quantity <= item.lowStockThreshold
//   ).length;

//   const outOfStockCount = inventory.filter(
//     (item) => item.quantity === 0
//   ).length;

//   const resetForm = () => {
//     setForm(emptyForm);
//     setEditingId(null);
//   };

//   const startEditing = (item: InventoryItem) => {
//     setEditingId(item.id);
//     setForm({
//       medicineId: item.medicineId,
//       quantity: String(item.quantity),
//       lowStockThreshold: String(item.lowStockThreshold),
//       isAvailable: item.isAvailable,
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

//     const medicine = medicines.find((item) => item.id === form.medicineId);
//     const quantity = Number(form.quantity);
//     const lowStockThreshold = Number(form.lowStockThreshold);

//     if (!medicine) {
//       setError("Select a valid medicine.");
//       return;
//     }

//     if (!Number.isInteger(quantity) || quantity < 0) {
//       setError("Quantity must be a non-negative whole number.");
//       return;
//     }

//     if (!Number.isInteger(lowStockThreshold) || lowStockThreshold < 0) {
//       setError("The low-stock threshold must be a non-negative whole number.");
//       return;
//     }

//     const existingRecord = inventory.find(
//       (item) => item.medicineId === medicine.id && item.id !== editingId
//     );

//     if (existingRecord) {
//       setError("This medicine already has an inventory record.");
//       return;
//     }

//     setSaving(true);

//     try {
//       const inventoryData = {
//         applicationId,
//         ownerUid: user.uid,
//         medicineId: medicine.id,
//         medicineName: medicine.name,
//         strength: medicine.strength,
//         sku: medicine.sku,
//         quantity,
//         lowStockThreshold,
//         isAvailable: form.isAvailable,
//         updatedAt: serverTimestamp(),
//       };

//       await setDoc(
//         doc(db, "pharmacy_inventory", medicine.id),
//         {
//           ...inventoryData,
//           ...(editingId ? {} : { createdAt: serverTimestamp() }),
//         },
//         { merge: true }
//       );

//       await updateDoc(doc(db, "pharmacy_medicines", medicine.id), {
//         stockQuantity: quantity,
//         isAvailable: form.isAvailable,
//         updatedAt: serverTimestamp(),
//       });

//       setSuccess(
//         editingId
//           ? "Inventory updated successfully."
//           : "Inventory record saved successfully."
//       );
//       resetForm();
//     } catch {
//       setError(
//         "Could not save inventory. Check your Firebase security rules and try again."
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   const adjustQuantity = async (
//     item: InventoryItem,
//     adjustment: number
//   ) => {
//     if (!user?.uid || !applicationId) return;

//     const nextQuantity = item.quantity + adjustment;

//     if (nextQuantity < 0) {
//       setError("Stock quantity cannot be negative.");
//       return;
//     }

//     setError("");
//     setSuccess("");

//     try {
//       await updateDoc(doc(db, "pharmacy_inventory", item.id), {
//         quantity: nextQuantity,
//         updatedAt: serverTimestamp(),
//       });

//       await updateDoc(doc(db, "pharmacy_medicines", item.medicineId), {
//         stockQuantity: nextQuantity,
//         updatedAt: serverTimestamp(),
//       });

//       setSuccess(`Stock updated for "${item.medicineName}".`);
//     } catch {
//       setError("Unable to adjust stock. Please try again.");
//     }
//   };

//   const toggleAvailability = async (item: InventoryItem) => {
//     if (!user?.uid || !applicationId) return;

//     setError("");
//     setSuccess("");

//     try {
//       await updateDoc(doc(db, "pharmacy_inventory", item.id), {
//         isAvailable: !item.isAvailable,
//         updatedAt: serverTimestamp(),
//       });

//       await updateDoc(doc(db, "pharmacy_medicines", item.medicineId), {
//         isAvailable: !item.isAvailable,
//         updatedAt: serverTimestamp(),
//       });

//       setSuccess(
//         `"${item.medicineName}" is now ${
//           item.isAvailable ? "unavailable" : "available"
//         }.`
//       );
//     } catch {
//       setError("Unable to update medicine availability.");
//     }
//   };

//   const removeInventoryRecord = async (item: InventoryItem) => {
//     if (!user?.uid || !applicationId) return;

//     const confirmed = window.confirm(
//       `Delete the inventory record for "${item.medicineName}"? The medicine catalog record will remain.`
//     );

//     if (!confirmed) return;

//     setError("");
//     setSuccess("");

//     try {
//       await deleteDoc(doc(db, "pharmacy_inventory", item.id));

//       await updateDoc(doc(db, "pharmacy_medicines", item.medicineId), {
//         stockQuantity: 0,
//         updatedAt: serverTimestamp(),
//       });

//       if (editingId === item.id) resetForm();

//       setSuccess(
//         "Inventory record deleted. The medicine remains in the catalog with stock set to zero."
//       );
//     } catch {
//       setError("Unable to delete the inventory record.");
//     }
//   };

//   const getStockStatus = (item: InventoryItem) => {
//     if (item.quantity === 0) {
//       return { label: "Out of Stock", className: "out" };
//     }

//     if (item.quantity <= item.lowStockThreshold) {
//       return { label: "Low Stock", className: "low" };
//     }

//     return { label: "In Stock", className: "healthy" };
//   };

//   return (
//     <main className="inventory-page">
//       <style jsx>{`
//         .inventory-page {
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

//         .stats {
//           display: grid;
//           grid-template-columns: repeat(3, minmax(0, 1fr));
//           gap: 15px;
//           margin-bottom: 24px;
//         }

//         .stat-card {
//           padding: 19px;
//           border: 1px solid #f0e5dc;
//           border-radius: 14px;
//           background: #fff;
//         }

//         .stat-label {
//           margin: 0 0 9px;
//           color: #777;
//           font-size: 12px;
//         }

//         .stat-value {
//           margin: 0;
//           font-size: 27px;
//           font-weight: 800;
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

//         label {
//           color: #444;
//           font-size: 13px;
//           font-weight: 700;
//         }

//         input,
//         select {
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

//         input:focus,
//         select:focus {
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

//         .healthy {
//           color: #217247;
//           background: #e9f8ef;
//         }

//         .low {
//           color: #8b5a12;
//           background: #fff4d9;
//         }

//         .out {
//           color: #9c2525;
//           background: #fff0f0;
//         }

//         .disabled {
//           color: #777;
//           background: #f0f0f0;
//         }

//         .row-actions {
//           display: flex;
//           flex-wrap: wrap;
//           gap: 6px;
//         }

//         .small-button {
//           min-width: 30px;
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

//         .quantity {
//           font-size: 15px;
//           font-weight: 800;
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
//           .inventory-page {
//             padding: 18px;
//           }

//           .panel {
//             padding: 17px;
//           }

//           .stats {
//             grid-template-columns: 1fr;
//           }

//           .form-grid,
//           .filters {
//             grid-template-columns: 1fr;
//           }
//         }
//       `}</style>

//       <header className="header">
//         <p className="eyebrow">Pharmacy / Stock Control</p>
//         <h1>Medicine Inventory</h1>
//         <p className="subtitle">
//           Track quantities, set low-stock warnings and control availability.
//         </p>
//       </header>

//       {error && <div className="message error">{error}</div>}
//       {success && <div className="message success">{success}</div>}

//       <section className="stats" aria-label="Inventory summary">
//         <article className="stat-card">
//           <p className="stat-label">Inventory Records</p>
//           <p className="stat-value">
//             {loading ? "—" : inventory.length.toLocaleString("en-IN")}
//           </p>
//         </article>
//         <article className="stat-card">
//           <p className="stat-label">Low Stock</p>
//           <p className="stat-value">
//             {loading ? "—" : lowStockCount.toLocaleString("en-IN")}
//           </p>
//         </article>
//         <article className="stat-card">
//           <p className="stat-label">Out of Stock</p>
//           <p className="stat-value">
//             {loading ? "—" : outOfStockCount.toLocaleString("en-IN")}
//           </p>
//         </article>
//       </section>

//       <section className="panel">
//         <h2 className="panel-title">
//           {editingId ? "Edit Inventory" : "Add Inventory Record"}
//         </h2>
//         <p className="panel-description">
//           Select a medicine, set its quantity, and define the low-stock
//           threshold.
//         </p>

//         <form onSubmit={handleSave}>
//           <div className="form-grid">
//             <div className="field">
//               <label htmlFor="inventory-medicine">Medicine *</label>
//               <select
//                 id="inventory-medicine"
//                 value={form.medicineId}
//                 onChange={(event) =>
//                   setForm({ ...form, medicineId: event.target.value })
//                 }
//                 required
//                 disabled={Boolean(editingId)}
//               >
//                 <option value="">Select a medicine</option>
//                 {availableMedicinesToAdd.map((medicine) => (
//                   <option value={medicine.id} key={medicine.id}>
//                     {medicine.name} {medicine.strength} ({medicine.sku})
//                   </option>
//                 ))}
//               </select>
//               {medicines.length === 0 && (
//                 <span className="muted">
//                   Add a medicine in the Medicines section first.
//                 </span>
//               )}
//             </div>

//             <div className="field">
//               <label htmlFor="inventory-quantity">Quantity *</label>
//               <input
//                 id="inventory-quantity"
//                 type="number"
//                 min="0"
//                 step="1"
//                 value={form.quantity}
//                 onChange={(event) =>
//                   setForm({ ...form, quantity: event.target.value })
//                 }
//                 required
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="inventory-threshold">
//                 Low-Stock Threshold *
//               </label>
//               <input
//                 id="inventory-threshold"
//                 type="number"
//                 min="0"
//                 step="1"
//                 value={form.lowStockThreshold}
//                 onChange={(event) =>
//                   setForm({
//                     ...form,
//                     lowStockThreshold: event.target.value,
//                   })
//                 }
//                 required
//               />
//             </div>

//             <div className="field">
//               <label>Availability</label>
//               <div className="checkbox-row">
//                 <input
//                   id="inventory-available"
//                   type="checkbox"
//                   checked={form.isAvailable}
//                   onChange={(event) =>
//                     setForm({ ...form, isAvailable: event.target.checked })
//                   }
//                 />
//                 <label htmlFor="inventory-available">
//                   Mark medicine as available
//                 </label>
//               </div>
//             </div>
//           </div>

//           <div className="actions">
//             <button
//               type="submit"
//               className="button primary"
//               disabled={saving || medicines.length === 0}
//             >
//               {saving
//                 ? "Saving..."
//                 : editingId
//                   ? "Update Inventory"
//                   : "Save Inventory"}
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
//         <h2 className="panel-title">Inventory Records</h2>
//         <p className="panel-description">
//           {loading
//             ? "Loading inventory..."
//             : `${filteredInventory.length} inventory record(s) found.`}
//         </p>

//         <div className="filters">
//           <input
//             aria-label="Search inventory"
//             value={search}
//             onChange={(event) => setSearch(event.target.value)}
//             placeholder="Search medicine name, strength, or SKU..."
//           />

//           <select
//             aria-label="Filter inventory by stock status"
//             value={stockFilter}
//             onChange={(event) => setStockFilter(event.target.value)}
//           >
//             <option value="ALL">All Stock Statuses</option>
//             <option value="HEALTHY">In Stock</option>
//             <option value="LOW">Low Stock</option>
//             <option value="OUT">Out of Stock</option>
//           </select>
//         </div>

//         {loading ? (
//           <div className="empty">Loading inventory...</div>
//         ) : filteredInventory.length === 0 ? (
//           <div className="empty">
//             No inventory records found. Add a medicine in the Medicines
//             section, then create its inventory record here.
//           </div>
//         ) : (
//           <div className="table-wrap">
//             <table>
//               <thead>
//                 <tr>
//                   <th>Medicine</th>
//                   <th>Quantity</th>
//                   <th>Low-Stock Threshold</th>
//                   <th>Stock Status</th>
//                   <th>Availability</th>
//                   <th>Quick Adjust</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredInventory.map((item) => {
//                   const status = getStockStatus(item);

//                   return (
//                     <tr key={item.id}>
//                       <td>
//                         <span className="medicine-name">
//                           {item.medicineName}
//                         </span>
//                         <span className="muted">
//                           {item.strength || "Strength not specified"}
//                         </span>
//                         <span className="muted">
//                           SKU: {item.sku || "—"}
//                         </span>
//                       </td>
//                       <td>
//                         <span className="quantity">{item.quantity}</span>
//                       </td>
//                       <td>{item.lowStockThreshold}</td>
//                       <td>
//                         <span className={`pill ${status.className}`}>
//                           {status.label}
//                         </span>
//                       </td>
//                       <td>
//                         <span
//                           className={`pill ${
//                             item.isAvailable ? "healthy" : "disabled"
//                           }`}
//                         >
//                           {item.isAvailable ? "Available" : "Unavailable"}
//                         </span>
//                       </td>
//                       <td>
//                         <div className="row-actions">
//                           <button
//                             type="button"
//                             className="small-button"
//                             aria-label={`Decrease ${item.medicineName} stock by one`}
//                             onClick={() => void adjustQuantity(item, -1)}
//                             disabled={item.quantity === 0}
//                           >
//                             −
//                           </button>
//                           <button
//                             type="button"
//                             className="small-button"
//                             aria-label={`Increase ${item.medicineName} stock by one`}
//                             onClick={() => void adjustQuantity(item, 1)}
//                           >
//                             +
//                           </button>
//                         </div>
//                       </td>
//                       <td>
//                         <div className="row-actions">
//                           <button
//                             type="button"
//                             className="small-button"
//                             onClick={() => startEditing(item)}
//                           >
//                             Edit
//                           </button>
//                           <button
//                             type="button"
//                             className="small-button"
//                             onClick={() => void toggleAvailability(item)}
//                           >
//                             {item.isAvailable ? "Disable" : "Enable"}
//                           </button>
//                           <button
//                             type="button"
//                             className="small-button"
//                             onClick={() => void removeInventoryRecord(item)}
//                           >
//                             Delete
//                           </button>
//                         </div>
//                       </td>
//                     </tr>
//                   );
//                 })}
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
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type Medicine = {
  id: string;
  name: string;
  strength: string;
  sku: string;
  stockQuantity: number;
  isAvailable: boolean;
};

type InventoryItem = {
  id: string;
  medicineId: string;
  medicineName: string;
  strength: string;
  sku: string;
  quantity: number;
  lowStockThreshold: number;
  isAvailable: boolean;
};

const emptyForm = {
  medicineId: "",
  quantity: "0",
  lowStockThreshold: "5",
  isAvailable: true,
};

export default function PharmacyInventoryPage() {
  const { user, applicationId } = useVendorDashboard();

  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setInventory([]);
      setMedicines([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const inventoryQuery = query(
      collection(db, "pharmacy_inventory"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    const medicinesQuery = query(
      collection(db, "pharmacy_medicines"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    let inventoryLoaded = false;
    let medicinesLoaded = false;

    const finishLoading = () => {
      if (inventoryLoaded && medicinesLoaded) {
        setLoading(false);
      }
    };

    const unsubscribeInventory = onSnapshot(
      inventoryQuery,
      (snapshot) => {
        setInventory(
          snapshot.docs.map((item) => {
            const data = item.data();

            return {
              id: item.id,
              medicineId:
                typeof data.medicineId === "string"
                  ? data.medicineId
                  : item.id,
              medicineName:
                typeof data.medicineName === "string"
                  ? data.medicineName
                  : "Unnamed medicine",
              strength:
                typeof data.strength === "string" ? data.strength : "",
              sku: typeof data.sku === "string" ? data.sku : "",
              quantity: Math.max(0, Number(data.quantity) || 0),
              lowStockThreshold: Math.max(
                0,
                Number(data.lowStockThreshold ?? 5) || 0
              ),
              isAvailable: data.isAvailable !== false,
            };
          })
        );

        inventoryLoaded = true;
        finishLoading();
      },
      () => {
        setError(
          "Unable to load inventory. Check your Firebase permissions."
        );
        setLoading(false);
      }
    );

    const unsubscribeMedicines = onSnapshot(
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
              sku: typeof data.sku === "string" ? data.sku : "",
              stockQuantity: Math.max(
                0,
                Number(data.stockQuantity) || 0
              ),
              isAvailable: data.isAvailable !== false,
            };
          })
        );

        medicinesLoaded = true;
        finishLoading();
      },
      () => {
        setError("Unable to load medicine details.");
        setLoading(false);
      }
    );

    return () => {
      unsubscribeInventory();
      unsubscribeMedicines();
    };
  }, [user?.uid, applicationId]);

  const inventoryMedicineIds = useMemo(
    () => new Set(inventory.map((item) => item.medicineId)),
    [inventory]
  );

  const availableMedicinesToAdd = useMemo(
    () =>
      medicines.filter(
        (medicine) =>
          !inventoryMedicineIds.has(medicine.id) ||
          medicine.id === editingId
      ),
    [medicines, inventoryMedicineIds, editingId]
  );

  const filteredInventory = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return inventory.filter((item) => {
      const matchesSearch =
        !searchText ||
        item.medicineName.toLowerCase().includes(searchText) ||
        item.strength.toLowerCase().includes(searchText) ||
        item.sku.toLowerCase().includes(searchText);

      const isLow = item.quantity <= item.lowStockThreshold;
      const isOut = item.quantity === 0;

      const matchesStock =
        stockFilter === "ALL" ||
        (stockFilter === "LOW" && isLow && !isOut) ||
        (stockFilter === "OUT" && isOut) ||
        (stockFilter === "HEALTHY" && !isLow);

      return matchesSearch && matchesStock;
    });
  }, [inventory, search, stockFilter]);

  const lowStockCount = inventory.filter(
    (item) => item.quantity > 0 && item.quantity <= item.lowStockThreshold
  ).length;

  const outOfStockCount = inventory.filter(
    (item) => item.quantity === 0
  ).length;

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const startEditing = (item: InventoryItem) => {
    setEditingId(item.id);
    setForm({
      medicineId: item.medicineId,
      quantity: String(item.quantity),
      lowStockThreshold: String(item.lowStockThreshold),
      isAvailable: item.isAvailable,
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

    const medicine = medicines.find(
      (item) => item.id === form.medicineId
    );
    const quantity = Number(form.quantity);
    const lowStockThreshold = Number(form.lowStockThreshold);

    if (!medicine) {
      setError("Select a valid medicine.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
      setError("Quantity must be a non-negative whole number.");
      return;
    }

    if (!Number.isInteger(lowStockThreshold) || lowStockThreshold < 0) {
      setError(
        "The low-stock threshold must be a non-negative whole number."
      );
      return;
    }

    const existingRecord = inventory.find(
      (item) => item.medicineId === medicine.id && item.id !== editingId
    );

    if (existingRecord) {
      setError("This medicine already has an inventory record.");
      return;
    }

    setSaving(true);

    try {
      const batch = writeBatch(db);

      batch.set(
        doc(db, "pharmacy_inventory", medicine.id),
        {
          applicationId,
          ownerUid: user.uid,
          medicineId: medicine.id,
          medicineName: medicine.name,
          strength: medicine.strength,
          sku: medicine.sku,
          quantity,
          lowStockThreshold,
          isAvailable: form.isAvailable && quantity > 0,
          updatedAt: serverTimestamp(),
          ...(editingId ? {} : { createdAt: serverTimestamp() }),
        },
        { merge: true }
      );

      batch.update(doc(db, "pharmacy_medicines", medicine.id), {
        stockQuantity: quantity,
        isAvailable: form.isAvailable && quantity > 0,
        ...(quantity === 0 ? { unavailableReason: "OUT_OF_STOCK" } : {}),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();

      setSuccess(
        editingId
          ? "Inventory updated successfully."
          : "Inventory record saved successfully."
      );
      resetForm();
    } catch {
      setError(
        "Could not save inventory. Check your Firebase security rules and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const adjustQuantity = async (
    item: InventoryItem,
    adjustment: number
  ) => {
    if (!user?.uid || !applicationId) return;

    const nextQuantity = item.quantity + adjustment;

    if (nextQuantity < 0) {
      setError("Stock quantity cannot be negative.");
      return;
    }

    setError("");
    setSuccess("");

    try {
      const batch = writeBatch(db);

      batch.update(doc(db, "pharmacy_inventory", item.id), {
        quantity: nextQuantity,
        isAvailable: nextQuantity > 0 ? item.isAvailable : false,
        updatedAt: serverTimestamp(),
      });

      batch.update(doc(db, "pharmacy_medicines", item.medicineId), {
        stockQuantity: nextQuantity,
        isAvailable: nextQuantity > 0 ? item.isAvailable : false,
        updatedAt: serverTimestamp(),
      });

      await batch.commit();

      setSuccess(`Stock updated for "${item.medicineName}".`);
    } catch {
      setError("Unable to adjust stock. Please try again.");
    }
  };

  const toggleAvailability = async (item: InventoryItem) => {
    if (!user?.uid || !applicationId) return;

    setError("");
    setSuccess("");

    try {
      const nextAvailability = !item.isAvailable;
      const batch = writeBatch(db);

      batch.update(doc(db, "pharmacy_inventory", item.id), {
        isAvailable: nextAvailability,
        updatedAt: serverTimestamp(),
      });

      batch.update(doc(db, "pharmacy_medicines", item.medicineId), {
        isAvailable: nextAvailability,
        updatedAt: serverTimestamp(),
      });

      await batch.commit();

      setSuccess(
        `"${item.medicineName}" is now ${
          nextAvailability ? "available" : "unavailable"
        }.`
      );
    } catch {
      setError("Unable to update medicine availability.");
    }
  };

  const removeInventoryRecord = async (item: InventoryItem) => {
    if (!user?.uid || !applicationId) return;

    const confirmed = window.confirm(
      `Delete the inventory record for "${item.medicineName}"? The medicine catalog record will remain.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const batch = writeBatch(db);

      batch.delete(doc(db, "pharmacy_inventory", item.id));

      batch.update(doc(db, "pharmacy_medicines", item.medicineId), {
        stockQuantity: 0,
        isAvailable: false,
        updatedAt: serverTimestamp(),
      });

      await batch.commit();

      if (editingId === item.id) resetForm();

      setSuccess(
        "Inventory record deleted. The medicine remains in the catalog with stock set to zero."
      );
    } catch {
      setError("Unable to delete the inventory record.");
    }
  };

  const getStockStatus = (item: InventoryItem) => {
    if (item.quantity === 0) {
      return { label: "Out of Stock", className: "out" };
    }

    if (item.quantity <= item.lowStockThreshold) {
      return { label: "Low Stock", className: "low" };
    }

    return { label: "In Stock", className: "healthy" };
  };

  return (
    <main className="inventory-page">
      <style jsx>{`
        .inventory-page {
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

        .field label {
          color: #34445c;
          font-size: 12px;
          font-weight: 700;
        }

        .field input,
        .field select,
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

        .field input:focus,
        .field select:focus,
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
          min-width: 900px;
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

        .healthy {
          color: #237a43;
          background: #e9f9ee;
        }

        .low {
          color: #8b5a12;
          background: #fff4d9;
        }

        .out {
          color: #9c2525;
          background: #fff0f0;
        }

        .disabled {
          color: #68778d;
          background: #edf0f5;
        }

        .row-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .small-button {
          min-width: 30px;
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

        .small-button:disabled {
          cursor: not-allowed;
          opacity: 0.45;
        }

        .quantity {
          color: #07152d;
          font-size: 15px;
          font-weight: 800;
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

        .empty-icon {
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          margin: 0 auto 12px;
          border-radius: 13px;
          color: #f47719;
          background: #fff0e5;
          font-size: 22px;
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

        @media (max-width: 850px) {
          .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 700px) {
          .inventory-page {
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
          <div className="hero-label">JUONE · PHARMACY / STOCK CONTROL</div>
          <h1>Medicine Inventory</h1>
          <p>
            Track medicine quantities, monitor low-stock warnings, and
            manage availability from one place.
          </p>
        </div>
        <div className="hero-icon">✚</div>
      </section>

      <div className="messages">
        {error && (
          <div className="message error" role="alert">
            {error}
          </div>
        )}
        {success && (
          <div className="message success" role="status">
            {success}
          </div>
        )}
      </div>

      <section className="stats" aria-label="Inventory summary">
        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Inventory records</span>
            <span className="stat-icon">▦</span>
          </div>
          <p className="stat-value">
            {loading ? "—" : inventory.length.toLocaleString("en-IN")}
          </p>
          <div className="stat-note">Medicines with stock records</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Low stock</span>
            <span className="stat-icon">!</span>
          </div>
          <p className="stat-value">
            {loading ? "—" : lowStockCount.toLocaleString("en-IN")}
          </p>
          <div className="stat-note">Medicines needing restocking</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Out of stock</span>
            <span className="stat-icon">×</span>
          </div>
          <p className="stat-value">
            {loading ? "—" : outOfStockCount.toLocaleString("en-IN")}
          </p>
          <div className="stat-note">Medicines with zero quantity</div>
        </article>
      </section>

      <section className="panel">
        <h2 className="panel-title">
          {editingId ? "Edit inventory record" : "Add inventory record"}
        </h2>
        <p className="panel-description">
          Select a medicine, set its current quantity, and define the
          low-stock threshold.
        </p>

        <form onSubmit={handleSave}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="inventory-medicine">Medicine *</label>
              <select
                id="inventory-medicine"
                value={form.medicineId}
                onChange={(event) =>
                  setForm({ ...form, medicineId: event.target.value })
                }
                required
                disabled={Boolean(editingId)}
              >
                <option value="">Select a medicine</option>
                {availableMedicinesToAdd.map((medicine) => (
                  <option value={medicine.id} key={medicine.id}>
                    {medicine.name} {medicine.strength} ({medicine.sku})
                  </option>
                ))}
              </select>
              {medicines.length === 0 && (
                <span className="muted">
                  Add a medicine in the Medicines section first.
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="inventory-quantity">Quantity *</label>
              <input
                id="inventory-quantity"
                type="number"
                min="0"
                step="1"
                value={form.quantity}
                onChange={(event) =>
                  setForm({ ...form, quantity: event.target.value })
                }
                required
              />
            </div>

            <div className="field">
              <label htmlFor="inventory-threshold">
                Low-stock threshold *
              </label>
              <input
                id="inventory-threshold"
                type="number"
                min="0"
                step="1"
                value={form.lowStockThreshold}
                onChange={(event) =>
                  setForm({
                    ...form,
                    lowStockThreshold: event.target.value,
                  })
                }
                required
              />
            </div>

            <div className="field">
              <label>Availability</label>
              <div className="checkbox-row">
                <input
                  id="inventory-available"
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      isAvailable: event.target.checked,
                    })
                  }
                />
                <label htmlFor="inventory-available">
                  Mark medicine as available
                </label>
              </div>
            </div>
          </div>

          <div className="actions">
            <button
              type="submit"
              className="button primary"
              disabled={saving || medicines.length === 0}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update inventory"
                  : "Save inventory"}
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
            <h2 className="panel-title">Inventory records</h2>
            <p className="panel-description" style={{ marginBottom: 0 }}>
              Search medicines, adjust stock and manage availability.
            </p>
          </div>
          <span className="record-count">
            {loading
              ? "Loading..."
              : `${filteredInventory.length} record(s)`}
          </span>
        </div>

        <div className="filters">
          <input
            className="filter-input"
            aria-label="Search inventory"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search medicine name, strength or SKU..."
          />

          <select
            className="filter-select"
            aria-label="Filter inventory by stock status"
            value={stockFilter}
            onChange={(event) => setStockFilter(event.target.value)}
          >
            <option value="ALL">All stock statuses</option>
            <option value="HEALTHY">In stock</option>
            <option value="LOW">Low stock</option>
            <option value="OUT">Out of stock</option>
          </select>
        </div>

        {loading ? (
          <div className="empty">Loading inventory...</div>
        ) : filteredInventory.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">✚</div>
            <strong style={{ color: "#07152d" }}>
              No inventory records found
            </strong>
            <p>
              Add a medicine in the Medicines section, then create its
              inventory record here. You can also change your search filters.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Quantity</th>
                  <th>Low-stock threshold</th>
                  <th>Stock status</th>
                  <th>Availability</th>
                  <th>Quick adjust</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredInventory.map((item) => {
                  const status = getStockStatus(item);

                  return (
                    <tr key={item.id}>
                      <td>
                        <span className="medicine-name">
                          {item.medicineName}
                        </span>
                        <span className="muted">
                          {item.strength || "Strength not specified"}
                        </span>
                        <span className="muted">
                          SKU: {item.sku || "—"}
                        </span>
                      </td>

                      <td>
                        <span className="quantity">{item.quantity}</span>
                      </td>

                      <td>{item.lowStockThreshold}</td>

                      <td>
                        <span className={`pill ${status.className}`}>
                          {status.label}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`pill ${
                            item.isAvailable ? "healthy" : "disabled"
                          }`}
                        >
                          {item.isAvailable ? "Available" : "Unavailable"}
                        </span>
                      </td>

                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="small-button"
                            aria-label={`Decrease ${item.medicineName} stock by one`}
                            onClick={() => void adjustQuantity(item, -1)}
                            disabled={item.quantity === 0}
                          >
                            −
                          </button>

                          <button
                            type="button"
                            className="small-button"
                            aria-label={`Increase ${item.medicineName} stock by one`}
                            onClick={() => void adjustQuantity(item, 1)}
                          >
                            +
                          </button>
                        </div>
                      </td>

                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="small-button"
                            onClick={() => startEditing(item)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="small-button"
                            onClick={() => void toggleAvailability(item)}
                          >
                            {item.isAvailable ? "Disable" : "Enable"}
                          </button>

                          <button
                            type="button"
                            className="small-button"
                            onClick={() =>
                              void removeInventoryRecord(item)
                            }
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
