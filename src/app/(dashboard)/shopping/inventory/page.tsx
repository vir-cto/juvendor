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

// type Product = {
//   id: string;
//   name: string;
//   sku: string;
//   brand: string;
//   stockQuantity: number;
//   isAvailable: boolean;
// };

// type InventoryItem = {
//   id: string;
//   productId: string;
//   productName: string;
//   sku: string;
//   quantity: number;
//   lowStockThreshold: number;
//   isAvailable: boolean;
// };

// const emptyForm = {
//   productId: "",
//   quantity: "0",
//   lowStockThreshold: "5",
//   isAvailable: true,
// };

// export default function ShoppingInventoryPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [inventory, setInventory] = useState<InventoryItem[]>([]);
//   const [products, setProducts] = useState<Product[]>([]);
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
//       setProducts([]);
//       setLoading(false);
//       return;
//     }

//     setLoading(true);

//     const inventoryQuery = query(
//       collection(db, "shopping_inventory"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     const productsQuery = query(
//       collection(db, "shopping_products"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     let inventoryLoaded = false;
//     let productsLoaded = false;

//     const finishLoading = () => {
//       if (inventoryLoaded && productsLoaded) {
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
//               productId:
//                 typeof data.productId === "string" ? data.productId : item.id,
//               productName:
//                 typeof data.productName === "string"
//                   ? data.productName
//                   : "Unnamed product",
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

//     const unsubscribeProducts = onSnapshot(
//       productsQuery,
//       (snapshot) => {
//         setProducts(
//           snapshot.docs.map((item) => {
//             const data = item.data();

//             return {
//               id: item.id,
//               name: typeof data.name === "string" ? data.name : "",
//               sku: typeof data.sku === "string" ? data.sku : "",
//               brand: typeof data.brand === "string" ? data.brand : "",
//               stockQuantity: Math.max(
//                 0,
//                 Number(data.stockQuantity) || 0
//               ),
//               isAvailable: data.isAvailable !== false,
//             };
//           })
//         );

//         productsLoaded = true;
//         finishLoading();
//       },
//       () => {
//         setError("Unable to load product details.");
//         setLoading(false);
//       }
//     );

//     return () => {
//       unsubscribeInventory();
//       unsubscribeProducts();
//     };
//   }, [user?.uid, applicationId]);

//   const inventoryProductIds = useMemo(
//     () => new Set(inventory.map((item) => item.productId)),
//     [inventory]
//   );

//   const productsAvailableForInventory = useMemo(
//     () =>
//       products.filter(
//         (product) =>
//           !inventoryProductIds.has(product.id) || product.id === editingId
//       ),
//     [products, inventoryProductIds, editingId]
//   );

//   const filteredInventory = useMemo(() => {
//     const searchText = search.trim().toLowerCase();

//     return inventory.filter((item) => {
//       const matchesSearch =
//         !searchText ||
//         item.productName.toLowerCase().includes(searchText) ||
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
//       productId: item.productId,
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

//     const product = products.find((item) => item.id === form.productId);
//     const quantity = Number(form.quantity);
//     const lowStockThreshold = Number(form.lowStockThreshold);

//     if (!product) {
//       setError("Select a valid product.");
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
//         item.productId === product.id && item.id !== editingId
//     );

//     if (existingRecord) {
//       setError("This product already has an inventory record.");
//       return;
//     }

//     setSaving(true);

//     try {
//       const inventoryData = {
//         applicationId,
//         ownerUid: user.uid,
//         productId: product.id,
//         productName: product.name,
//         sku: product.sku,
//         quantity,
//         lowStockThreshold,
//         isAvailable: form.isAvailable,
//         updatedAt: serverTimestamp(),
//       };

//       await setDoc(
//         doc(db, "shopping_inventory", product.id),
//         {
//           ...inventoryData,
//           ...(editingId ? {} : { createdAt: serverTimestamp() }),
//         },
//         { merge: true }
//       );

//       await updateDoc(doc(db, "shopping_products", product.id), {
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
//       await updateDoc(doc(db, "shopping_inventory", item.id), {
//         quantity: nextQuantity,
//         updatedAt: serverTimestamp(),
//       });

//       await updateDoc(doc(db, "shopping_products", item.productId), {
//         stockQuantity: nextQuantity,
//         updatedAt: serverTimestamp(),
//       });

//       setSuccess(`Stock updated for "${item.productName}".`);
//     } catch {
//       setError("Unable to adjust stock. Please try again.");
//     }
//   };

//   const toggleAvailability = async (item: InventoryItem) => {
//     if (!user?.uid || !applicationId) return;

//     setError("");
//     setSuccess("");

//     try {
//       await updateDoc(doc(db, "shopping_inventory", item.id), {
//         isAvailable: !item.isAvailable,
//         updatedAt: serverTimestamp(),
//       });

//       await updateDoc(doc(db, "shopping_products", item.productId), {
//         isAvailable: !item.isAvailable,
//         updatedAt: serverTimestamp(),
//       });

//       setSuccess(
//         `"${item.productName}" is now ${
//           item.isAvailable ? "unavailable" : "available"
//         }.`
//       );
//     } catch {
//       setError("Unable to update product availability.");
//     }
//   };

//   const removeInventoryRecord = async (item: InventoryItem) => {
//     if (!user?.uid || !applicationId) return;

//     const confirmed = window.confirm(
//       `Delete the inventory record for "${item.productName}"? The product catalog record will remain.`
//     );

//     if (!confirmed) return;

//     setError("");
//     setSuccess("");

//     try {
//       await deleteDoc(doc(db, "shopping_inventory", item.id));

//       await updateDoc(doc(db, "shopping_products", item.productId), {
//         stockQuantity: 0,
//         updatedAt: serverTimestamp(),
//       });

//       if (editingId === item.id) resetForm();

//       setSuccess(
//         "Inventory record deleted. The product remains in the catalog with stock set to zero."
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
//           background: #fff;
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

//         .product-name {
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

//         .small-button:disabled {
//           cursor: not-allowed;
//           opacity: 0.5;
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
//         <p className="eyebrow">Shopping / Stock Control</p>
//         <h1>Product Inventory</h1>
//         <p className="subtitle">
//           Track quantities, adjust stock, and identify products that need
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
//           Select a product, set its quantity, and define the low-stock
//           threshold.
//         </p>

//         <form onSubmit={handleSave}>
//           <div className="form-grid">
//             <div className="field">
//               <label htmlFor="inventory-product">Product *</label>
//               <select
//                 id="inventory-product"
//                 value={form.productId}
//                 onChange={(event) =>
//                   setForm({ ...form, productId: event.target.value })
//                 }
//                 required
//                 disabled={Boolean(editingId)}
//               >
//                 <option value="">Select a product</option>
//                 {productsAvailableForInventory.map((product) => (
//                   <option value={product.id} key={product.id}>
//                     {product.name} ({product.sku})
//                   </option>
//                 ))}
//               </select>

//               {products.length === 0 && (
//                 <span className="muted">
//                   Add a product in the Products section first.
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
//                   Mark product as available
//                 </label>
//               </div>
//             </div>
//           </div>

//           <div className="actions">
//             <button
//               type="submit"
//               className="button primary"
//               disabled={saving || products.length === 0}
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
//             placeholder="Search product name or SKU..."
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
//             No inventory records found. Add a product in the Products section,
//             then create its inventory record here.
//           </div>
//         ) : (
//           <div className="table-wrap">
//             <table>
//               <thead>
//                 <tr>
//                   <th>Product</th>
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
//                         <span className="product-name">
//                           {item.productName}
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
//                             aria-label={`Decrease ${item.productName} stock by one`}
//                             onClick={() => void adjustQuantity(item, -1)}
//                             disabled={item.quantity === 0}
//                           >
//                             −
//                           </button>

//                           <button
//                             type="button"
//                             className="small-button"
//                             aria-label={`Increase ${item.productName} stock by one`}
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

// type Product = {
//   id: string;
//   name: string;
//   sku: string;
//   brand: string;
//   stockQuantity: number;
//   isAvailable: boolean;
// };

// type InventoryItem = {
//   id: string;
//   productId: string;
//   productName: string;
//   sku: string;
//   quantity: number;
//   lowStockThreshold: number;
//   isAvailable: boolean;
// };

// const emptyForm = {
//   productId: "",
//   quantity: "0",
//   lowStockThreshold: "5",
//   isAvailable: true,
// };

// export default function ShoppingInventoryPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [inventory, setInventory] = useState<InventoryItem[]>([]);
//   const [products, setProducts] = useState<Product[]>([]);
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
//       setProducts([]);
//       setLoading(false);
//       return;
//     }

//     setLoading(true);

//     const inventoryQuery = query(
//       collection(db, "shopping_inventory"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     const productsQuery = query(
//       collection(db, "shopping_products"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     let inventoryLoaded = false;
//     let productsLoaded = false;

//     const finishLoading = () => {
//       if (inventoryLoaded && productsLoaded) {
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
//               productId:
//                 typeof data.productId === "string" ? data.productId : item.id,
//               productName:
//                 typeof data.productName === "string"
//                   ? data.productName
//                   : "Unnamed product",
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

//     const unsubscribeProducts = onSnapshot(
//       productsQuery,
//       (snapshot) => {
//         setProducts(
//           snapshot.docs.map((item) => {
//             const data = item.data();

//             return {
//               id: item.id,
//               name: typeof data.name === "string" ? data.name : "",
//               sku: typeof data.sku === "string" ? data.sku : "",
//               brand: typeof data.brand === "string" ? data.brand : "",
//               stockQuantity: Math.max(0, Number(data.stockQuantity) || 0),
//               isAvailable: data.isAvailable !== false,
//             };
//           })
//         );

//         productsLoaded = true;
//         finishLoading();
//       },
//       () => {
//         setError("Unable to load product details.");
//         setLoading(false);
//       }
//     );

//     return () => {
//       unsubscribeInventory();
//       unsubscribeProducts();
//     };
//   }, [user?.uid, applicationId]);

//   const inventoryProductIds = useMemo(
//     () => new Set(inventory.map((item) => item.productId)),
//     [inventory]
//   );

//   const productsAvailableForInventory = useMemo(
//     () =>
//       products.filter(
//         (product) =>
//           !inventoryProductIds.has(product.id) || product.id === editingId
//       ),
//     [products, inventoryProductIds, editingId]
//   );

//   const filteredInventory = useMemo(() => {
//     const searchText = search.trim().toLowerCase();

//     return inventory.filter((item) => {
//       const matchesSearch =
//         !searchText ||
//         item.productName.toLowerCase().includes(searchText) ||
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
//       productId: item.productId,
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

//     const product = products.find((item) => item.id === form.productId);
//     const quantity = Number(form.quantity);
//     const lowStockThreshold = Number(form.lowStockThreshold);

//     if (!product) {
//       setError("Select a valid product.");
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
//       (item) => item.productId === product.id && item.id !== editingId
//     );

//     if (existingRecord) {
//       setError("This product already has an inventory record.");
//       return;
//     }

//     setSaving(true);

//     try {
//       const inventoryData = {
//         applicationId,
//         ownerUid: user.uid,
//         productId: product.id,
//         productName: product.name,
//         sku: product.sku,
//         quantity,
//         lowStockThreshold,
//         isAvailable: form.isAvailable,
//         updatedAt: serverTimestamp(),
//       };

//       await setDoc(
//         doc(db, "shopping_inventory", product.id),
//         {
//           ...inventoryData,
//           ...(editingId ? {} : { createdAt: serverTimestamp() }),
//         },
//         { merge: true }
//       );

//       await updateDoc(doc(db, "shopping_products", product.id), {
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
//       await updateDoc(doc(db, "shopping_inventory", item.id), {
//         quantity: nextQuantity,
//         updatedAt: serverTimestamp(),
//       });

//       await updateDoc(doc(db, "shopping_products", item.productId), {
//         stockQuantity: nextQuantity,
//         updatedAt: serverTimestamp(),
//       });

//       setSuccess(`Stock updated for "${item.productName}".`);
//     } catch {
//       setError("Unable to adjust stock. Please try again.");
//     }
//   };

//   const toggleAvailability = async (item: InventoryItem) => {
//     if (!user?.uid || !applicationId) return;

//     setError("");
//     setSuccess("");

//     try {
//       await updateDoc(doc(db, "shopping_inventory", item.id), {
//         isAvailable: !item.isAvailable,
//         updatedAt: serverTimestamp(),
//       });

//       await updateDoc(doc(db, "shopping_products", item.productId), {
//         isAvailable: !item.isAvailable,
//         updatedAt: serverTimestamp(),
//       });

//       setSuccess(
//         `"${item.productName}" is now ${
//           item.isAvailable ? "unavailable" : "available"
//         }.`
//       );
//     } catch {
//       setError("Unable to update product availability.");
//     }
//   };

//   const removeInventoryRecord = async (item: InventoryItem) => {
//     if (!user?.uid || !applicationId) return;

//     const confirmed = window.confirm(
//       `Delete the inventory record for "${item.productName}"? The product catalog record will remain.`
//     );

//     if (!confirmed) return;

//     setError("");
//     setSuccess("");

//     try {
//       await deleteDoc(doc(db, "shopping_inventory", item.id));

//       await updateDoc(doc(db, "shopping_products", item.productId), {
//         stockQuantity: 0,
//         updatedAt: serverTimestamp(),
//       });

//       if (editingId === item.id) resetForm();

//       setSuccess(
//         "Inventory record deleted. The product remains in the catalog with stock set to zero."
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
//           background: #fff;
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

//         .product-name {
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

//         .small-button:disabled {
//           cursor: not-allowed;
//           opacity: 0.5;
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
//         <p className="eyebrow">Shopping / Stock Control</p>
//         <h1>Product Inventory</h1>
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
//           Select a product, set its quantity, and define the low-stock
//           threshold.
//         </p>

//         <form onSubmit={handleSave}>
//           <div className="form-grid">
//             <div className="field">
//               <label htmlFor="inventory-product">Product *</label>
//               <select
//                 id="inventory-product"
//                 value={form.productId}
//                 onChange={(event) =>
//                   setForm({ ...form, productId: event.target.value })
//                 }
//                 required
//                 disabled={Boolean(editingId)}
//               >
//                 <option value="">Select a product</option>
//                 {productsAvailableForInventory.map((product) => (
//                   <option value={product.id} key={product.id}>
//                     {product.name} ({product.sku})
//                   </option>
//                 ))}
//               </select>

//               {products.length === 0 && (
//                 <span className="muted">
//                   Add a product in the Products section first.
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
//                   Mark product as available
//                 </label>
//               </div>
//             </div>
//           </div>

//           <div className="actions">
//             <button
//               type="submit"
//               className="button primary"
//               disabled={saving || products.length === 0}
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
//             placeholder="Search product name or SKU..."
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
//             No inventory records found. Add a product in the Products section,
//             then create its inventory record here.
//           </div>
//         ) : (
//           <div className="table-wrap">
//             <table>
//               <thead>
//                 <tr>
//                   <th>Product</th>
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
//                         <span className="product-name">
//                           {item.productName}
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
//                             aria-label={`Decrease ${item.productName} stock by one`}
//                             onClick={() => void adjustQuantity(item, -1)}
//                             disabled={item.quantity === 0}
//                           >
//                             −
//                           </button>

//                           <button
//                             type="button"
//                             className="small-button"
//                             aria-label={`Increase ${item.productName} stock by one`}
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
import { applyStockChange } from "@/lib/inventory/stockSync";

type Product = {
  id: string;
  name: string;
  sku: string;
  brand: string;
  stockQuantity: number;
  isAvailable: boolean;
};

type InventoryItem = {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  lowStockThreshold: number;
  isAvailable: boolean;
};

const emptyForm = {
  productId: "",
  quantity: "0",
  lowStockThreshold: "5",
  isAvailable: true,
};

export default function ShoppingInventoryPage() {
  const { user, applicationId } = useVendorDashboard();

  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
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
      setProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const inventoryQuery = query(
      collection(db, "shopping_inventory"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    const productsQuery = query(
      collection(db, "shopping_products"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    let inventoryLoaded = false;
    let productsLoaded = false;

    const finishLoading = () => {
      if (inventoryLoaded && productsLoaded) {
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
              productId:
                typeof data.productId === "string" ? data.productId : item.id,
              productName:
                typeof data.productName === "string"
                  ? data.productName
                  : "Unnamed product",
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

    const unsubscribeProducts = onSnapshot(
      productsQuery,
      (snapshot) => {
        setProducts(
          snapshot.docs.map((item) => {
            const data = item.data();

            return {
              id: item.id,
              name: typeof data.name === "string" ? data.name : "",
              sku: typeof data.sku === "string" ? data.sku : "",
              brand: typeof data.brand === "string" ? data.brand : "",
              stockQuantity: Math.max(0, Number(data.stockQuantity) || 0),
              isAvailable: data.isAvailable !== false,
            };
          })
        );

        productsLoaded = true;
        finishLoading();
      },
      () => {
        setError("Unable to load product details.");
        setLoading(false);
      }
    );

    return () => {
      unsubscribeInventory();
      unsubscribeProducts();
    };
  }, [user?.uid, applicationId]);

  const inventoryProductIds = useMemo(
    () => new Set(inventory.map((item) => item.productId)),
    [inventory]
  );

  const productsAvailableForInventory = useMemo(
    () =>
      products.filter(
        (product) =>
          !inventoryProductIds.has(product.id) || product.id === editingId
      ),
    [products, inventoryProductIds, editingId]
  );

  const filteredInventory = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return inventory.filter((item) => {
      const matchesSearch =
        !searchText ||
        item.productName.toLowerCase().includes(searchText) ||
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
      productId: item.productId,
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

    const product = products.find((item) => item.id === form.productId);
    const quantity = Number(form.quantity);
    const lowStockThreshold = Number(form.lowStockThreshold);

    if (!product) {
      setError("Select a valid product.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
      setError("Quantity must be a non-negative whole number.");
      return;
    }

    if (!Number.isInteger(lowStockThreshold) || lowStockThreshold < 0) {
      setError("The low-stock threshold must be a non-negative whole number.");
      return;
    }

    const existingRecord = inventory.find(
      (item) => item.productId === product.id && item.id !== editingId
    );

    if (existingRecord) {
      setError("This product already has an inventory record.");
      return;
    }

    setSaving(true);

    try {
      await applyStockChange({
        moduleId: "SHOPPING",
        itemId: product.id,
        applicationId,
        ownerUid: user.uid,
        quantity,
        lowStockThreshold,
        vendorWantsAvailable: form.isAvailable,
        autoDisabled: product.stockQuantity === 0 && !product.isAvailable,
        itemName: product.name,
        sku: product.sku,
      });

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
      await applyStockChange({
        moduleId: "SHOPPING",
        itemId: item.productId,
        applicationId,
        ownerUid: user.uid,
        quantity: nextQuantity,
        vendorWantsAvailable: item.isAvailable,
        autoDisabled: item.quantity === 0 && !item.isAvailable,
      });

      setSuccess(`Stock updated for "${item.productName}".`);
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
      batch.update(doc(db, "shopping_inventory", item.id), {
        isAvailable: nextAvailability,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, "shopping_products", item.productId), {
        isAvailable: nextAvailability,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();

      setSuccess(
        `"${item.productName}" is now ${
          nextAvailability ? "available" : "unavailable"
        }.`
      );
    } catch {
      setError("Unable to update product availability.");
    }
  };

  const removeInventoryRecord = async (item: InventoryItem) => {
    if (!user?.uid || !applicationId) return;

    const confirmed = window.confirm(
      `Delete the inventory record for "${item.productName}"? The product catalog record will remain.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, "shopping_inventory", item.id));
      batch.update(doc(db, "shopping_products", item.productId), {
        stockQuantity: 0,
        isAvailable: false,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();

      if (editingId === item.id) resetForm();

      setSuccess(
        "Inventory record deleted. The product remains in the catalog with stock set to zero."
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

  .header {
    padding: 25px;
    margin-bottom: 22px;
    border-radius: 16px;
    color: #fff;
    background: linear-gradient(115deg, #07152d, #17365f);
  }

  .eyebrow {
    margin: 0 0 9px;
    color: #ffad70;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 1.4px;
    text-transform: uppercase;
  }

  h1 {
    margin: 0;
    color: #fff;
    font-size: clamp(26px, 4vw, 34px);
    font-weight: 850;
  }

  .subtitle {
    max-width: 650px;
    margin: 9px 0 0;
    color: #d5deeb;
    font-size: 13px;
    line-height: 1.7;
  }

  .stats {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 15px;
    margin-bottom: 22px;
  }

  .stat-card {
    min-width: 0;
    padding: 20px;
    border: 1px solid #e4eaf2;
    border-radius: 14px;
    background: #fff;
    box-shadow: 0 3px 12px rgba(7, 21, 45, .04);
  }

  .stat-label {
    margin: 0 0 9px;
    color: #718096;
    font-size: 12px;
    font-weight: 700;
  }

  .stat-value {
    margin: 0;
    color: #07152d;
    font-size: 29px;
    font-weight: 850;
  }

  .panel {
    min-width: 0;
    padding: 23px;
    margin-bottom: 22px;
    border: 1px solid #e4eaf2;
    border-radius: 15px;
    background: #fff;
    box-shadow: 0 3px 12px rgba(7, 21, 45, .035);
  }

  .panel-title {
    margin: 0 0 7px;
    color: #07152d;
    font-size: 18px;
    font-weight: 850;
  }

  .panel-description {
    margin: 0 0 21px;
    color: #718096;
    font-size: 12px;
    line-height: 1.7;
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

  label {
    color: #34445c;
    font-size: 12px;
    font-weight: 750;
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
    box-shadow: 0 0 0 3px rgba(244, 119, 25, .12);
  }

  .checkbox-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
  }

  .checkbox-row input {
    width: 17px;
    min-height: 17px;
    height: 17px;
    accent-color: #f47719;
  }

  .checkbox-row label {
    font-weight: 650;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 21px;
    padding-top: 17px;
    border-top: 1px solid #edf0f5;
  }

  .button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 41px;
    padding: 10px 16px;
    border: 0;
    border-radius: 9px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 800;
    transition: background .2s;
  }

  .button:disabled {
    cursor: not-allowed;
    opacity: .55;
  }

  .primary {
    color: #fff;
    background: #f47719;
  }

  .primary:hover:not(:disabled) {
    background: #df650d;
  }

  .secondary {
    border: 1px solid #dce3ed;
    color: #34445c;
    background: #fff;
  }

  .secondary:hover {
    background: #f0f4f9;
  }

  .filters {
    display: grid;
    grid-template-columns: minmax(0, 1.5fr) minmax(190px, .8fr);
    gap: 12px;
    margin-bottom: 18px;
  }

  .table-wrap {
    width: 100%;
    overflow-x: auto;
    border: 1px solid #e4eaf2;
    border-radius: 11px;
  }

  table {
    width: 100%;
    min-width: 1000px;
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
    font-weight: 850;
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

  .product-name {
    color: #07152d;
    font-weight: 800;
  }

  .muted {
    display: block;
    margin-top: 5px;
    color: #8792a3;
    font-size: 11px;
    line-height: 1.5;
  }

  .pill {
    display: inline-flex;
    align-items: center;
    padding: 6px 10px;
    border-radius: 999px;
    font-size: 10px;
    font-weight: 800;
    white-space: nowrap;
  }

  .healthy {
    color: #237a43;
    background: #e9f9ee;
  }

  .low {
    color: #a05a0b;
    background: #fff3df;
  }

  .out {
    color: #b42318;
    background: #fff0f0;
  }

  .disabled {
    color: #536176;
    background: #edf1f6;
  }

  .row-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .small-button {
    min-height: 31px;
    padding: 7px 10px;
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
    color: #b9580b;
    background: #fff7ef;
  }

  .small-button:disabled {
    cursor: not-allowed;
    opacity: .5;
  }

  .quantity {
    color: #07152d;
    font-size: 15px;
    font-weight: 850;
  }

  .message {
    padding: 13px 15px;
    margin-bottom: 16px;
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

  .empty {
    padding: 40px 18px;
    border: 1px dashed #dce3ed;
    border-radius: 11px;
    color: #718096;
    background: #fbfcfe;
    text-align: center;
    font-size: 12px;
    line-height: 1.8;
  }

  @media (max-width: 800px) {
    .stats {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 600px) {
    .inventory-page {
      padding: 16px;
    }

    .header {
      padding: 20px;
    }

    .panel {
      padding: 17px;
    }

    .stats,
    .form-grid,
    .filters {
      grid-template-columns: 1fr;
    }
  }
`}</style>

      <header className="header">
        <p className="eyebrow">Shopping / Stock Control</p>
        <h1>Product Inventory</h1>
        <p className="subtitle">
          Track quantities, set low-stock warnings and control availability.
        </p>
      </header>

      {error && <div className="message error">{error}</div>}
      {success && <div className="message success">{success}</div>}

      <section className="stats" aria-label="Inventory summary">
        <article className="stat-card">
          <p className="stat-label">Inventory Records</p>
          <p className="stat-value">
            {loading ? "—" : inventory.length.toLocaleString("en-IN")}
          </p>
        </article>

        <article className="stat-card">
          <p className="stat-label">Low Stock</p>
          <p className="stat-value">
            {loading ? "—" : lowStockCount.toLocaleString("en-IN")}
          </p>
        </article>

        <article className="stat-card">
          <p className="stat-label">Out of Stock</p>
          <p className="stat-value">
            {loading ? "—" : outOfStockCount.toLocaleString("en-IN")}
          </p>
        </article>
      </section>

      <section className="panel">
        <h2 className="panel-title">
          {editingId ? "Edit Inventory" : "Add Inventory Record"}
        </h2>
        <p className="panel-description">
          Select a product, set its quantity, and define the low-stock
          threshold.
        </p>

        <form onSubmit={handleSave}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="inventory-product">Product *</label>
              <select
                id="inventory-product"
                value={form.productId}
                onChange={(event) =>
                  setForm({ ...form, productId: event.target.value })
                }
                required
                disabled={Boolean(editingId)}
              >
                <option value="">Select a product</option>
                {productsAvailableForInventory.map((product) => (
                  <option value={product.id} key={product.id}>
                    {product.name} ({product.sku})
                  </option>
                ))}
              </select>

              {products.length === 0 && (
                <span className="muted">
                  Add a product in the Products section first.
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
                Low-Stock Threshold *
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
                    setForm({ ...form, isAvailable: event.target.checked })
                  }
                />
                <label htmlFor="inventory-available">
                  Mark product as available
                </label>
              </div>
            </div>
          </div>

          <div className="actions">
            <button
              type="submit"
              className="button primary"
              disabled={saving || products.length === 0}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Inventory"
                  : "Save Inventory"}
            </button>

            {editingId && (
              <button
                type="button"
                className="button secondary"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel">
        <h2 className="panel-title">Inventory Records</h2>
        <p className="panel-description">
          {loading
            ? "Loading inventory..."
            : `${filteredInventory.length} inventory record(s) found.`}
        </p>

        <div className="filters">
          <input
            aria-label="Search inventory"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search product name or SKU..."
          />

          <select
            aria-label="Filter inventory by stock status"
            value={stockFilter}
            onChange={(event) => setStockFilter(event.target.value)}
          >
            <option value="ALL">All Stock Statuses</option>
            <option value="HEALTHY">In Stock</option>
            <option value="LOW">Low Stock</option>
            <option value="OUT">Out of Stock</option>
          </select>
        </div>

        {loading ? (
          <div className="empty">Loading inventory...</div>
        ) : filteredInventory.length === 0 ? (
          <div className="empty">
            No inventory records found. Add a product in the Products section,
            then create its inventory record here.
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Low-Stock Threshold</th>
                  <th>Stock Status</th>
                  <th>Availability</th>
                  <th>Quick Adjust</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredInventory.map((item) => {
                  const status = getStockStatus(item);

                  return (
                    <tr key={item.id}>
                      <td>
                        <span className="product-name">
                          {item.productName}
                        </span>
                        <span className="muted">SKU: {item.sku || "—"}</span>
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
                            aria-label={`Decrease ${item.productName} stock by one`}
                            onClick={() => void adjustQuantity(item, -1)}
                            disabled={item.quantity === 0}
                          >
                            −
                          </button>

                          <button
                            type="button"
                            className="small-button"
                            aria-label={`Increase ${item.productName} stock by one`}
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
                            onClick={() => void removeInventoryRecord(item)}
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