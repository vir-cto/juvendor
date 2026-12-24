// // "use client";

// // import { FormEvent, useEffect, useMemo, useState } from "react";
// // import {
// //   collection,
// //   doc,
// //   onSnapshot,
// //   query,
// //   serverTimestamp,
// //   setDoc,
// //   updateDoc,
// //   where,
// // } from "firebase/firestore";
// // import { db } from "@/lib/firebase/config";
// // import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

// // type InventoryItem = {
// //   id: string;
// //   productId: string;
// //   productName: string;
// //   sku: string;
// //   quantity: number;
// //   lowStockThreshold: number;
// //   isAvailable: boolean;
// // };

// // type ProductOption = {
// //   id: string;
// //   name: string;
// //   sku: string;
// //   stockQuantity: number;
// //   isAvailable: boolean;
// // };

// // const emptyForm = {
// //   productId: "",
// //   quantity: "0",
// //   lowStockThreshold: "5",
// // };

// // export default function MartInventoryPage() {
// //   const { user, applicationId } = useVendorDashboard();

// //   const [inventory, setInventory] = useState<InventoryItem[]>([]);
// //   const [products, setProducts] = useState<ProductOption[]>([]);
// //   const [form, setForm] = useState(emptyForm);
// //   const [search, setSearch] = useState("");
// //   const [stockFilter, setStockFilter] = useState("ALL");
// //   const [loading, setLoading] = useState(true);
// //   const [saving, setSaving] = useState(false);
// //   const [error, setError] = useState("");
// //   const [success, setSuccess] = useState("");

// //   useEffect(() => {
// //     if (!user?.uid || !applicationId) {
// //       setInventory([]);
// //       setProducts([]);
// //       setLoading(false);
// //       return;
// //     }

// //     setLoading(true);

// //     const inventoryQuery = query(
// //       collection(db, "mart_inventory"),
// //       where("applicationId", "==", applicationId),
// //       where("ownerUid", "==", user.uid)
// //     );

// //     const productsQuery = query(
// //       collection(db, "mart_products"),
// //       where("applicationId", "==", applicationId),
// //       where("ownerUid", "==", user.uid)
// //     );

// //     let inventoryLoaded = false;
// //     let productsLoaded = false;

// //     const finishLoading = () => {
// //       if (inventoryLoaded && productsLoaded) {
// //         setLoading(false);
// //       }
// //     };

// //     const unsubscribeInventory = onSnapshot(
// //       inventoryQuery,
// //       (snapshot) => {
// //         setInventory(
// //           snapshot.docs.map((item) => {
// //             const data = item.data();

// //             return {
// //               id: item.id,
// //               productId:
// //                 typeof data.productId === "string" ? data.productId : item.id,
// //               productName:
// //                 typeof data.productName === "string" ? data.productName : "",
// //               sku: typeof data.sku === "string" ? data.sku : "",
// //               quantity: Math.max(0, Number(data.quantity) || 0),
// //               lowStockThreshold: Math.max(
// //                 0,
// //                 Number(data.lowStockThreshold ?? 5) || 0
// //               ),
// //               isAvailable: data.isAvailable !== false,
// //             };
// //           })
// //         );

// //         inventoryLoaded = true;
// //         finishLoading();
// //       },
// //       () => {
// //         setError("Unable to load inventory. Check your Firebase permissions.");
// //         setLoading(false);
// //       }
// //     );

// //     const unsubscribeProducts = onSnapshot(
// //       productsQuery,
// //       (snapshot) => {
// //         setProducts(
// //           snapshot.docs.map((item) => {
// //             const data = item.data();

// //             return {
// //               id: item.id,
// //               name: typeof data.name === "string" ? data.name : "",
// //               sku: typeof data.sku === "string" ? data.sku : "",
// //               stockQuantity: Math.max(0, Number(data.stockQuantity) || 0),
// //               isAvailable: data.isAvailable !== false,
// //             };
// //           })
// //         );

// //         productsLoaded = true;
// //         finishLoading();
// //       },
// //       () => {
// //         setError("Unable to load product details.");
// //         setLoading(false);
// //       }
// //     );

// //     return () => {
// //       unsubscribeInventory();
// //       unsubscribeProducts();
// //     };
// //   }, [user?.uid, applicationId]);

// //   const filteredInventory = useMemo(() => {
// //     const searchText = search.trim().toLowerCase();

// //     return inventory.filter((item) => {
// //       const matchesSearch =
// //         !searchText ||
// //         item.productName.toLowerCase().includes(searchText) ||
// //         item.sku.toLowerCase().includes(searchText);

// //       const isLowStock = item.quantity <= item.lowStockThreshold;
// //       const isOutOfStock = item.quantity === 0;

// //       let matchesStockFilter = true;

// //       if (stockFilter === "LOW") {
// //         matchesStockFilter = isLowStock && !isOutOfStock;
// //       } else if (stockFilter === "OUT") {
// //         matchesStockFilter = isOutOfStock;
// //       } else if (stockFilter === "AVAILABLE") {
// //         matchesStockFilter = item.isAvailable && item.quantity > 0;
// //       } else if (stockFilter === "UNAVAILABLE") {
// //         matchesStockFilter = !item.isAvailable;
// //       }

// //       return matchesSearch && matchesStockFilter;
// //     });
// //   }, [inventory, search, stockFilter]);

// //   const lowStockCount = inventory.filter(
// //     (item) =>
// //       item.quantity > 0 && item.quantity <= item.lowStockThreshold
// //   ).length;

// //   const outOfStockCount = inventory.filter(
// //     (item) => item.quantity === 0
// //   ).length;

// //   const resetForm = () => {
// //     setForm(emptyForm);
// //   };

// //   const handleSave = async (event: FormEvent<HTMLFormElement>) => {
// //     event.preventDefault();
// //     setError("");
// //     setSuccess("");

// //     if (!user?.uid || !applicationId) {
// //       setError("Your vendor session is unavailable. Please sign in again.");
// //       return;
// //     }

// //     const product = products.find((item) => item.id === form.productId);
// //     const quantity = Number(form.quantity);
// //     const lowStockThreshold = Number(form.lowStockThreshold);

// //     if (!product) {
// //       setError("Choose a valid product.");
// //       return;
// //     }

// //     if (!Number.isInteger(quantity) || quantity < 0) {
// //       setError("Quantity must be a non-negative whole number.");
// //       return;
// //     }

// //     if (
// //       !Number.isInteger(lowStockThreshold) ||
// //       lowStockThreshold < 0
// //     ) {
// //       setError("The low-stock threshold must be a non-negative whole number.");
// //       return;
// //     }

// //     setSaving(true);

// //     try {
// //       const inventoryData = {
// //         applicationId,
// //         ownerUid: user.uid,
// //         productId: product.id,
// //         productName: product.name,
// //         sku: product.sku,
// //         quantity,
// //         lowStockThreshold,
// //         isAvailable: product.isAvailable && quantity > 0,
// //         updatedAt: serverTimestamp(),
// //       };

// //       await setDoc(
// //         doc(db, "mart_inventory", product.id),
// //         {
// //           ...inventoryData,
// //           createdAt: serverTimestamp(),
// //         },
// //         { merge: true }
// //       );

// //       await updateDoc(doc(db, "mart_products", product.id), {
// //         stockQuantity: quantity,
// //         updatedAt: serverTimestamp(),
// //       });

// //       setSuccess(`Inventory updated for "${product.name}".`);
// //       resetForm();
// //     } catch {
// //       setError(
// //         "Unable to save inventory. Check your Firebase configuration and security rules."
// //       );
// //     } finally {
// //       setSaving(false);
// //     }
// //   };

// //   const adjustQuantity = async (
// //     item: InventoryItem,
// //     adjustment: number
// //   ) => {
// //     if (!user?.uid || !applicationId) return;

// //     const newQuantity = item.quantity + adjustment;

// //     if (newQuantity < 0) {
// //       setError("Stock quantity cannot be less than zero.");
// //       return;
// //     }

// //     setError("");
// //     setSuccess("");

// //     try {
// //       await updateDoc(doc(db, "mart_inventory", item.id), {
// //         quantity: newQuantity,
// //         isAvailable: item.isAvailable && newQuantity > 0,
// //         updatedAt: serverTimestamp(),
// //       });

// //       await updateDoc(doc(db, "mart_products", item.productId), {
// //         stockQuantity: newQuantity,
// //         updatedAt: serverTimestamp(),
// //       });

// //       setSuccess(
// //         `Stock for "${item.productName}" updated to ${newQuantity}.`
// //       );
// //     } catch {
// //       setError("Unable to adjust stock quantity.");
// //     }
// //   };

// //   const toggleAvailability = async (item: InventoryItem) => {
// //     if (!user?.uid || !applicationId) return;

// //     if (!item.isAvailable && item.quantity === 0) {
// //       setError("Add stock before making this product available.");
// //       return;
// //     }

// //     setError("");
// //     setSuccess("");

// //     try {
// //       const nextAvailability = !item.isAvailable;

// //       await updateDoc(doc(db, "mart_inventory", item.id), {
// //         isAvailable: nextAvailability,
// //         updatedAt: serverTimestamp(),
// //       });

// //       await updateDoc(doc(db, "mart_products", item.productId), {
// //         isAvailable: nextAvailability,
// //         updatedAt: serverTimestamp(),
// //       });

// //       setSuccess(
// //         `"${item.productName}" is now ${
// //           nextAvailability ? "available" : "unavailable"
// //         }.`
// //       );
// //     } catch {
// //       setError("Unable to change product availability.");
// //     }
// //   };

// //   const stockStatus = (item: InventoryItem) => {
// //     if (item.quantity === 0) {
// //       return { label: "Out of Stock", className: "out" };
// //     }

// //     if (item.quantity <= item.lowStockThreshold) {
// //       return { label: "Low Stock", className: "low" };
// //     }

// //     return { label: "In Stock", className: "good" };
// //   };

// //   return (
// //     <main className="inventory-page">
// //       <style jsx>{`
// //         .inventory-page {
// //           min-height: 100%;
// //           padding: 28px;
// //           color: #242424;
// //           background: #fffaf6;
// //         }

// //         .header {
// //           display: flex;
// //           align-items: center;
// //           justify-content: space-between;
// //           flex-wrap: wrap;
// //           gap: 16px;
// //           margin-bottom: 24px;
// //         }

// //         .eyebrow {
// //           margin: 0 0 8px;
// //           color: #e87519;
// //           font-size: 12px;
// //           font-weight: 800;
// //           letter-spacing: 1.4px;
// //           text-transform: uppercase;
// //         }

// //         h1 {
// //           margin: 0;
// //           font-size: clamp(25px, 4vw, 32px);
// //           font-weight: 800;
// //         }

// //         .subtitle {
// //           margin: 8px 0 0;
// //           color: #777;
// //           font-size: 14px;
// //           line-height: 1.6;
// //         }

// //         .stats {
// //           display: grid;
// //           grid-template-columns: repeat(3, minmax(0, 1fr));
// //           gap: 16px;
// //           margin-bottom: 24px;
// //         }

// //         .stat-card {
// //           padding: 20px;
// //           border: 1px solid #f0e5dc;
// //           border-radius: 14px;
// //           background: #fff;
// //           box-shadow: 0 4px 18px rgba(50, 30, 10, 0.035);
// //         }

// //         .stat-label {
// //           margin: 0 0 10px;
// //           color: #777;
// //           font-size: 13px;
// //         }

// //         .stat-value {
// //           margin: 0;
// //           font-size: 28px;
// //           font-weight: 800;
// //         }

// //         .panel {
// //           margin-bottom: 24px;
// //           padding: 24px;
// //           border: 1px solid #f0e5dc;
// //           border-radius: 16px;
// //           background: #fff;
// //           box-shadow: 0 4px 18px rgba(50, 30, 10, 0.035);
// //         }

// //         .panel-title {
// //           margin: 0 0 6px;
// //           font-size: 19px;
// //           font-weight: 800;
// //         }

// //         .panel-description {
// //           margin: 0 0 22px;
// //           color: #777;
// //           font-size: 13px;
// //           line-height: 1.6;
// //         }

// //         .form-grid {
// //           display: grid;
// //           grid-template-columns: repeat(3, minmax(0, 1fr));
// //           gap: 17px;
// //         }

// //         .field {
// //           display: flex;
// //           flex-direction: column;
// //           gap: 8px;
// //           min-width: 0;
// //         }

// //         label {
// //           color: #444;
// //           font-size: 13px;
// //           font-weight: 700;
// //         }

// //         input,
// //         select {
// //           box-sizing: border-box;
// //           width: 100%;
// //           min-height: 44px;
// //           padding: 11px 12px;
// //           border: 1px solid #e8ddd4;
// //           border-radius: 9px;
// //           outline: none;
// //           color: #282828;
// //           background: #fff;
// //           font: inherit;
// //           font-size: 13px;
// //         }

// //         input:focus,
// //         select:focus {
// //           border-color: #f47b20;
// //           box-shadow: 0 0 0 3px rgba(244, 123, 32, 0.12);
// //         }

// //         .actions {
// //           display: flex;
// //           flex-wrap: wrap;
// //           gap: 10px;
// //           margin-top: 20px;
// //         }

// //         .button {
// //           display: inline-flex;
// //           align-items: center;
// //           justify-content: center;
// //           min-height: 40px;
// //           padding: 10px 15px;
// //           border: 0;
// //           border-radius: 9px;
// //           cursor: pointer;
// //           font-size: 13px;
// //           font-weight: 800;
// //         }

// //         .button:disabled {
// //           cursor: not-allowed;
// //           opacity: 0.6;
// //         }

// //         .primary {
// //           color: #fff;
// //           background: #f47b20;
// //         }

// //         .primary:hover {
// //           background: #d96510;
// //         }

// //         .filters {
// //           display: grid;
// //           grid-template-columns: minmax(0, 1.4fr) minmax(190px, 0.6fr);
// //           gap: 12px;
// //           margin-bottom: 18px;
// //         }

// //         .table-wrap {
// //           overflow-x: auto;
// //           border: 1px solid #f0e5dc;
// //           border-radius: 12px;
// //         }

// //         table {
// //           width: 100%;
// //           border-collapse: collapse;
// //           text-align: left;
// //           background: white;
// //         }

// //         th,
// //         td {
// //           padding: 14px 13px;
// //           border-bottom: 1px solid #f3ebe4;
// //           font-size: 13px;
// //           vertical-align: middle;
// //         }

// //         th {
// //           color: #777;
// //           background: #fff8f2;
// //           font-size: 11px;
// //           font-weight: 800;
// //           letter-spacing: 0.5px;
// //           text-transform: uppercase;
// //           white-space: nowrap;
// //         }

// //         tbody tr:last-child td {
// //           border-bottom: 0;
// //         }

// //         .product-name {
// //           color: #252525;
// //           font-weight: 800;
// //         }

// //         .muted {
// //           display: block;
// //           margin-top: 4px;
// //           color: #888;
// //           font-size: 12px;
// //           line-height: 1.5;
// //         }

// //         .pill {
// //           display: inline-flex;
// //           padding: 5px 9px;
// //           border-radius: 999px;
// //           font-size: 11px;
// //           font-weight: 800;
// //           white-space: nowrap;
// //         }

// //         .good {
// //           color: #217247;
// //           background: #e9f8ef;
// //         }

// //         .low {
// //           color: #9c5b19;
// //           background: #fff0df;
// //         }

// //         .out {
// //           color: #9c2525;
// //           background: #fff0f0;
// //         }

// //         .availability {
// //           color: #555;
// //           background: #f1f1f1;
// //         }

// //         .row-actions {
// //           display: flex;
// //           align-items: center;
// //           flex-wrap: wrap;
// //           gap: 6px;
// //         }

// //         .small-button {
// //           padding: 7px 10px;
// //           border: 1px solid #eadfd6;
// //           border-radius: 7px;
// //           color: #444;
// //           background: #fff;
// //           cursor: pointer;
// //           font-size: 12px;
// //           font-weight: 800;
// //         }

// //         .small-button:hover {
// //           border-color: #f0a16a;
// //         }

// //         .small-button:disabled {
// //           cursor: not-allowed;
// //           opacity: 0.45;
// //         }

// //         .message {
// //           margin-bottom: 16px;
// //           padding: 12px 14px;
// //           border-radius: 9px;
// //           font-size: 13px;
// //           line-height: 1.6;
// //         }

// //         .error {
// //           border: 1px solid #f0c3c3;
// //           color: #992525;
// //           background: #fff0f0;
// //         }

// //         .success {
// //           border: 1px solid #bfe5cd;
// //           color: #216c3f;
// //           background: #edfbf2;
// //         }

// //         .empty {
// //           padding: 35px 18px;
// //           color: #777;
// //           text-align: center;
// //           font-size: 13px;
// //           line-height: 1.7;
// //         }

// //         @media (max-width: 850px) {
// //           .stats {
// //             grid-template-columns: 1fr;
// //           }

// //           .form-grid {
// //             grid-template-columns: repeat(2, minmax(0, 1fr));
// //           }
// //         }

// //         @media (max-width: 650px) {
// //           .inventory-page {
// //             padding: 18px;
// //           }

// //           .panel {
// //             padding: 17px;
// //           }

// //           .form-grid,
// //           .filters {
// //             grid-template-columns: 1fr;
// //           }
// //         }
// //       `}</style>

// //       <header className="header">
// //         <div>
// //           <p className="eyebrow">MART / Stock Control</p>
// //           <h1>Inventory Management</h1>
// //           <p className="subtitle">
// //             Track stock, identify low-stock products, and update quantities.
// //           </p>
// //         </div>
// //       </header>

// //       {error && <div className="message error">{error}</div>}
// //       {success && <div className="message success">{success}</div>}

// //       <section className="stats" aria-label="Inventory summary">
// //         <article className="stat-card">
// //           <p className="stat-label">Inventory Records</p>
// //           <p className="stat-value">
// //             {loading ? "—" : inventory.length.toLocaleString("en-IN")}
// //           </p>
// //         </article>

// //         <article className="stat-card">
// //           <p className="stat-label">Low Stock</p>
// //           <p className="stat-value">
// //             {loading ? "—" : lowStockCount.toLocaleString("en-IN")}
// //           </p>
// //         </article>

// //         <article className="stat-card">
// //           <p className="stat-label">Out of Stock</p>
// //           <p className="stat-value">
// //             {loading ? "—" : outOfStockCount.toLocaleString("en-IN")}
// //           </p>
// //         </article>
// //       </section>

// //       <section className="panel">
// //         <h2 className="panel-title">Set Inventory Quantity</h2>
// //         <p className="panel-description">
// //           Select an existing product and enter its current quantity and low-stock threshold.
// //         </p>

// //         <form onSubmit={handleSave}>
// //           <div className="form-grid">
// //             <div className="field">
// //               <label htmlFor="inventory-product">Product *</label>
// //               <select
// //                 id="inventory-product"
// //                 value={form.productId}
// //                 onChange={(event) =>
// //                   setForm({ ...form, productId: event.target.value })
// //                 }
// //                 required
// //               >
// //                 <option value="">Select product</option>
// //                 {products.map((product) => (
// //                   <option key={product.id} value={product.id}>
// //                     {product.name} ({product.sku})
// //                   </option>
// //                 ))}
// //               </select>
// //             </div>

// //             <div className="field">
// //               <label htmlFor="inventory-quantity">Current Quantity *</label>
// //               <input
// //                 id="inventory-quantity"
// //                 type="number"
// //                 min="0"
// //                 step="1"
// //                 value={form.quantity}
// //                 onChange={(event) =>
// //                   setForm({ ...form, quantity: event.target.value })
// //                 }
// //                 required
// //               />
// //             </div>

// //             <div className="field">
// //               <label htmlFor="inventory-threshold">Low-Stock Threshold *</label>
// //               <input
// //                 id="inventory-threshold"
// //                 type="number"
// //                 min="0"
// //                 step="1"
// //                 value={form.lowStockThreshold}
// //                 onChange={(event) =>
// //                   setForm({
// //                     ...form,
// //                     lowStockThreshold: event.target.value,
// //                   })
// //                 }
// //                 required
// //               />
// //             </div>
// //           </div>

// //           <div className="actions">
// //             <button
// //               type="submit"
// //               className="button primary"
// //               disabled={saving || products.length === 0}
// //             >
// //               {saving ? "Saving..." : "Save Inventory"}
// //             </button>
// //           </div>

// //           {products.length === 0 && !loading && (
// //             <p className="muted">
// //               Add a product first from MART → Products.
// //             </p>
// //           )}
// //         </form>
// //       </section>

// //       <section className="panel">
// //         <h2 className="panel-title">Stock Overview</h2>
// //         <p className="panel-description">
// //           {loading
// //             ? "Loading inventory..."
// //             : `${filteredInventory.length} inventory record(s) found.`}
// //         </p>

// //         <div className="filters">
// //           <input
// //             aria-label="Search inventory"
// //             value={search}
// //             onChange={(event) => setSearch(event.target.value)}
// //             placeholder="Search by product name or SKU..."
// //           />

// //           <select
// //             aria-label="Filter inventory by stock status"
// //             value={stockFilter}
// //             onChange={(event) => setStockFilter(event.target.value)}
// //           >
// //             <option value="ALL">All Stock</option>
// //             <option value="AVAILABLE">Available Products</option>
// //             <option value="LOW">Low Stock</option>
// //             <option value="OUT">Out of Stock</option>
// //             <option value="UNAVAILABLE">Unavailable Products</option>
// //           </select>
// //         </div>

// //         {loading ? (
// //           <div className="empty">Loading inventory...</div>
// //         ) : filteredInventory.length === 0 ? (
// //           <div className="empty">
// //             No inventory records found. Add products or adjust your search filters.
// //           </div>
// //         ) : (
// //           <div className="table-wrap">
// //             <table>
// //               <thead>
// //                 <tr>
// //                   <th>Product</th>
// //                   <th>Quantity</th>
// //                   <th>Low-Stock At</th>
// //                   <th>Stock Status</th>
// //                   <th>Availability</th>
// //                   <th>Actions</th>
// //                 </tr>
// //               </thead>
// //               <tbody>
// //                 {filteredInventory.map((item) => {
// //                   const status = stockStatus(item);

// //                   return (
// //                     <tr key={item.id}>
// //                       <td>
// //                         <span className="product-name">
// //                           {item.productName || "Unnamed Product"}
// //                         </span>
// //                         <span className="muted">SKU: {item.sku || "—"}</span>
// //                       </td>

// //                       <td>
// //                         <strong>{item.quantity}</strong>
// //                       </td>

// //                       <td>{item.lowStockThreshold}</td>

// //                       <td>
// //                         <span className={`pill ${status.className}`}>
// //                           {status.label}
// //                         </span>
// //                       </td>

// //                       <td>
// //                         <span className="pill availability">
// //                           {item.isAvailable ? "Available" : "Unavailable"}
// //                         </span>
// //                       </td>

// //                       <td>
// //                         <div className="row-actions">
// //                           <button
// //                             type="button"
// //                             className="small-button"
// //                             onClick={() => void adjustQuantity(item, -1)}
// //                             disabled={item.quantity <= 0}
// //                             aria-label={`Decrease stock for ${item.productName}`}
// //                           >
// //                             −
// //                           </button>

// //                           <button
// //                             type="button"
// //                             className="small-button"
// //                             onClick={() => void adjustQuantity(item, 1)}
// //                             aria-label={`Increase stock for ${item.productName}`}
// //                           >
// //                             +
// //                           </button>

// //                           <button
// //                             type="button"
// //                             className="small-button"
// //                             onClick={() => void toggleAvailability(item)}
// //                           >
// //                             {item.isAvailable ? "Disable" : "Enable"}
// //                           </button>
// //                         </div>
// //                       </td>
// //                     </tr>
// //                   );
// //                 })}
// //               </tbody>
// //             </table>
// //           </div>
// //         )}
// //       </section>
// //     </main>
// //   );
// // }


























// "use client";

// import { FormEvent, useEffect, useMemo, useState } from "react";
// import {
//   collection,
//   doc,
//   onSnapshot,
//   query,
//   serverTimestamp,
//   where,
//   writeBatch,
// } from "firebase/firestore";
// import { db } from "@/lib/firebase/config";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
// import { applyStockChange } from "@/lib/inventory/stockSync";

// type InventoryItem = {
//   id: string;
//   productId: string;
//   productName: string;
//   sku: string;
//   quantity: number;
//   lowStockThreshold: number;
//   isAvailable: boolean;
// };

// type ProductOption = {
//   id: string;
//   name: string;
//   sku: string;
//   stockQuantity: number;
//   isAvailable: boolean;
// };

// const emptyForm = {
//   productId: "",
//   quantity: "0",
//   lowStockThreshold: "5",
// };

// export default function MartInventoryPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [inventory, setInventory] = useState<InventoryItem[]>([]);
//   const [products, setProducts] = useState<ProductOption[]>([]);
//   const [form, setForm] = useState(emptyForm);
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
//       collection(db, "mart_inventory"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     const productsQuery = query(
//       collection(db, "mart_products"),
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
//                 typeof data.productName === "string" ? data.productName : "",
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

//   const filteredInventory = useMemo(() => {
//     const searchText = search.trim().toLowerCase();

//     return inventory.filter((item) => {
//       const matchesSearch =
//         !searchText ||
//         item.productName.toLowerCase().includes(searchText) ||
//         item.sku.toLowerCase().includes(searchText);

//       const isLowStock = item.quantity <= item.lowStockThreshold;
//       const isOutOfStock = item.quantity === 0;

//       let matchesStockFilter = true;

//       if (stockFilter === "LOW") {
//         matchesStockFilter = isLowStock && !isOutOfStock;
//       } else if (stockFilter === "OUT") {
//         matchesStockFilter = isOutOfStock;
//       } else if (stockFilter === "AVAILABLE") {
//         matchesStockFilter = item.isAvailable && item.quantity > 0;
//       } else if (stockFilter === "UNAVAILABLE") {
//         matchesStockFilter = !item.isAvailable;
//       }

//       return matchesSearch && matchesStockFilter;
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
//       setError("Choose a valid product.");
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
//         isAvailable: product.isAvailable && quantity > 0,
//         updatedAt: serverTimestamp(),
//       };

//       await setDoc(
//         doc(db, "mart_inventory", product.id),
//         {
//           ...inventoryData,
//           createdAt: serverTimestamp(),
//         },
//         { merge: true }
//       );

//       await updateDoc(doc(db, "mart_products", product.id), {
//         stockQuantity: quantity,
//         updatedAt: serverTimestamp(),
//       });

//       setSuccess(`Inventory updated for "${product.name}".`);
//       resetForm();
//     } catch {
//       setError(
//         "Unable to save inventory. Check your Firebase configuration and security rules."
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   const adjustQuantity = async (item: InventoryItem, adjustment: number) => {
//     if (!user?.uid || !applicationId) return;

//     const newQuantity = item.quantity + adjustment;

//     if (newQuantity < 0) {
//       setError("Stock quantity cannot be less than zero.");
//       return;
//     }

//     setError("");
//     setSuccess("");

//     try {
//       await updateDoc(doc(db, "mart_inventory", item.id), {
//         quantity: newQuantity,
//         isAvailable: item.isAvailable && newQuantity > 0,
//         updatedAt: serverTimestamp(),
//       });

//       await updateDoc(doc(db, "mart_products", item.productId), {
//         stockQuantity: newQuantity,
//         updatedAt: serverTimestamp(),
//       });

//       setSuccess(
//         `Stock for "${item.productName}" updated to ${newQuantity}.`
//       );
//     } catch {
//       setError("Unable to adjust stock quantity.");
//     }
//   };

//   const toggleAvailability = async (item: InventoryItem) => {
//     if (!user?.uid || !applicationId) return;

//     if (!item.isAvailable && item.quantity === 0) {
//       setError("Add stock before making this product available.");
//       return;
//     }

//     setError("");
//     setSuccess("");

//     try {
//       const nextAvailability = !item.isAvailable;

//       await updateDoc(doc(db, "mart_inventory", item.id), {
//         isAvailable: nextAvailability,
//         updatedAt: serverTimestamp(),
//       });

//       await updateDoc(doc(db, "mart_products", item.productId), {
//         isAvailable: nextAvailability,
//         updatedAt: serverTimestamp(),
//       });

//       setSuccess(
//         `"${item.productName}" is now ${
//           nextAvailability ? "available" : "unavailable"
//         }.`
//       );
//     } catch {
//       setError("Unable to change product availability.");
//     }
//   };

//   const stockStatus = (item: InventoryItem) => {
//     if (item.quantity === 0) {
//       return { label: "Out of Stock", className: "out" };
//     }

//     if (item.quantity <= item.lowStockThreshold) {
//       return { label: "Low Stock", className: "low" };
//     }

//     return { label: "In Stock", className: "good" };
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
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           flex-wrap: wrap;
//           gap: 16px;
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
//           gap: 16px;
//           margin-bottom: 24px;
//         }

//         .stat-card {
//           padding: 20px;
//           border: 1px solid #f0e5dc;
//           border-radius: 14px;
//           background: #fff;
//           box-shadow: 0 4px 18px rgba(50, 30, 10, 0.035);
//         }

//         .stat-label {
//           margin: 0 0 10px;
//           color: #777;
//           font-size: 13px;
//         }

//         .stat-value {
//           margin: 0;
//           font-size: 28px;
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
//           margin: 0 0 6px;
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
//           grid-template-columns: repeat(3, minmax(0, 1fr));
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

//         .filters {
//           display: grid;
//           grid-template-columns: minmax(0, 1.4fr) minmax(190px, 0.6fr);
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

//         .product-name {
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

//         .good {
//           color: #217247;
//           background: #e9f8ef;
//         }

//         .low {
//           color: #9c5b19;
//           background: #fff0df;
//         }

//         .out {
//           color: #9c2525;
//           background: #fff0f0;
//         }

//         .availability {
//           color: #555;
//           background: #f1f1f1;
//         }

//         .row-actions {
//           display: flex;
//           align-items: center;
//           flex-wrap: wrap;
//           gap: 6px;
//         }

//         .small-button {
//           padding: 7px 10px;
//           border: 1px solid #eadfd6;
//           border-radius: 7px;
//           color: #444;
//           background: #fff;
//           cursor: pointer;
//           font-size: 12px;
//           font-weight: 800;
//         }

//         .small-button:hover {
//           border-color: #f0a16a;
//         }

//         .small-button:disabled {
//           cursor: not-allowed;
//           opacity: 0.45;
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

//         @media (max-width: 850px) {
//           .stats {
//             grid-template-columns: 1fr;
//           }

//           .form-grid {
//             grid-template-columns: repeat(2, minmax(0, 1fr));
//           }
//         }

//         @media (max-width: 650px) {
//           .inventory-page {
//             padding: 18px;
//           }

//           .panel {
//             padding: 17px;
//           }

//           .form-grid,
//           .filters {
//             grid-template-columns: 1fr;
//           }
//         }
//       `}</style>

//       <header className="header">
//         <div>
//           <p className="eyebrow">MART / Stock Control</p>
//           <h1>Inventory Management</h1>
//           <p className="subtitle">
//             Track live stock, set low-stock warnings and control availability.
//           </p>
//         </div>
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
//         <h2 className="panel-title">Set Inventory Quantity</h2>
//         <p className="panel-description">
//           Select an existing product and enter its current quantity and
//           low-stock threshold.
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
//               >
//                 <option value="">Select product</option>
//                 {products.map((product) => (
//                   <option key={product.id} value={product.id}>
//                     {product.name} ({product.sku})
//                   </option>
//                 ))}
//               </select>
//             </div>

//             <div className="field">
//               <label htmlFor="inventory-quantity">Current Quantity *</label>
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
//           </div>

//           <div className="actions">
//             <button
//               type="submit"
//               className="button primary"
//               disabled={saving || products.length === 0}
//             >
//               {saving ? "Saving..." : "Save Inventory"}
//             </button>
//           </div>

//           {products.length === 0 && !loading && (
//             <p className="muted">
//               Add a product first from MART → Products.
//             </p>
//           )}
//         </form>
//       </section>

//       <section className="panel">
//         <h2 className="panel-title">Stock Overview</h2>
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
//             placeholder="Search by product name or SKU..."
//           />

//           <select
//             aria-label="Filter inventory by stock status"
//             value={stockFilter}
//             onChange={(event) => setStockFilter(event.target.value)}
//           >
//             <option value="ALL">All Stock</option>
//             <option value="AVAILABLE">Available Products</option>
//             <option value="LOW">Low Stock</option>
//             <option value="OUT">Out of Stock</option>
//             <option value="UNAVAILABLE">Unavailable Products</option>
//           </select>
//         </div>

//         {loading ? (
//           <div className="empty">Loading inventory...</div>
//         ) : filteredInventory.length === 0 ? (
//           <div className="empty">
//             No inventory records found. Add products or adjust your search
//             filters.
//           </div>
//         ) : (
//           <div className="table-wrap">
//             <table>
//               <thead>
//                 <tr>
//                   <th>Product</th>
//                   <th>Quantity</th>
//                   <th>Low-Stock At</th>
//                   <th>Stock Status</th>
//                   <th>Availability</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredInventory.map((item) => {
//                   const status = stockStatus(item);

//                   return (
//                     <tr key={item.id}>
//                       <td>
//                         <span className="product-name">
//                           {item.productName || "Unnamed Product"}
//                         </span>
//                         <span className="muted">
//                           SKU: {item.sku || "—"}
//                         </span>
//                       </td>

//                       <td>
//                         <strong>{item.quantity}</strong>
//                       </td>

//                       <td>{item.lowStockThreshold}</td>

//                       <td>
//                         <span className={`pill ${status.className}`}>
//                           {status.label}
//                         </span>
//                       </td>

//                       <td>
//                         <span className="pill availability">
//                           {item.isAvailable ? "Available" : "Unavailable"}
//                         </span>
//                       </td>

//                       <td>
//                         <div className="row-actions">
//                           <button
//                             type="button"
//                             className="small-button"
//                             onClick={() => void adjustQuantity(item, -1)}
//                             disabled={item.quantity <= 0}
//                             aria-label={`Decrease stock for ${item.productName}`}
//                           >
//                             −
//                           </button>

//                           <button
//                             type="button"
//                             className="small-button"
//                             onClick={() => void adjustQuantity(item, 1)}
//                             aria-label={`Increase stock for ${item.productName}`}
//                           >
//                             +
//                           </button>

//                           <button
//                             type="button"
//                             className="small-button"
//                             onClick={() => void toggleAvailability(item)}
//                           >
//                             {item.isAvailable ? "Disable" : "Enable"}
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
import Link from "next/link";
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

type InventoryItem = {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  lowStockThreshold: number;
  isAvailable: boolean;
};

type ProductOption = {
  id: string;
  name: string;
  sku: string;
  stockQuantity: number;
  isAvailable: boolean;
};

const emptyForm = {
  productId: "",
  quantity: "0",
  lowStockThreshold: "5",
};

export default function MartInventoryPage() {
  const { user, applicationId } = useVendorDashboard();

  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [form, setForm] = useState(emptyForm);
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
      collection(db, "mart_inventory"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    const productsQuery = query(
      collection(db, "mart_products"),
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
                typeof data.productName === "string" ? data.productName : "",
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
        setError("Unable to load inventory. Check your Firebase permissions.");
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

  const filteredInventory = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return inventory.filter((item) => {
      const matchesSearch =
        !searchText ||
        item.productName.toLowerCase().includes(searchText) ||
        item.sku.toLowerCase().includes(searchText);

      const isLowStock = item.quantity <= item.lowStockThreshold;
      const isOutOfStock = item.quantity === 0;

      let matchesStockFilter = true;

      if (stockFilter === "LOW") {
        matchesStockFilter = isLowStock && !isOutOfStock;
      } else if (stockFilter === "OUT") {
        matchesStockFilter = isOutOfStock;
      } else if (stockFilter === "AVAILABLE") {
        matchesStockFilter = item.isAvailable && item.quantity > 0;
      } else if (stockFilter === "UNAVAILABLE") {
        matchesStockFilter = !item.isAvailable;
      }

      return matchesSearch && matchesStockFilter;
    });
  }, [inventory, search, stockFilter]);

  const lowStockCount = inventory.filter(
    (item) => item.quantity > 0 && item.quantity <= item.lowStockThreshold
  ).length;

  const outOfStockCount = inventory.filter(
    (item) => item.quantity === 0
  ).length;

  const availableCount = inventory.filter(
    (item) => item.isAvailable && item.quantity > 0
  ).length;

  const resetForm = () => {
    setForm(emptyForm);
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
      setError("Choose a valid product.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
      setError("Quantity must be a non-negative whole number.");
      return;
    }

    if (
      !Number.isInteger(lowStockThreshold) ||
      lowStockThreshold < 0
    ) {
      setError(
        "The low-stock threshold must be a non-negative whole number."
      );
      return;
    }

    setSaving(true);

    try {
      await applyStockChange({
        moduleId: "MART",
        itemId: product.id,
        applicationId,
        ownerUid: user.uid,
        quantity,
        lowStockThreshold,
        vendorWantsAvailable: product.isAvailable,
        autoDisabled: product.stockQuantity === 0 && !product.isAvailable,
        itemName: product.name,
        sku: product.sku,
      });

      setSuccess(`Inventory updated for "${product.name}".`);
      resetForm();
    } catch {
      setError(
        "Unable to save inventory. Check your Firebase configuration and security rules."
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

    const newQuantity = item.quantity + adjustment;

    if (newQuantity < 0) {
      setError("Stock quantity cannot be less than zero.");
      return;
    }

    setError("");
    setSuccess("");

    try {
      await applyStockChange({
        moduleId: "MART",
        itemId: item.productId,
        applicationId,
        ownerUid: user.uid,
        quantity: newQuantity,
        vendorWantsAvailable: item.isAvailable,
        autoDisabled: item.quantity === 0 && !item.isAvailable,
      });

      setSuccess(
        `Stock for "${item.productName}" updated to ${newQuantity}.`
      );
    } catch {
      setError("Unable to adjust stock quantity.");
    }
  };

  const toggleAvailability = async (item: InventoryItem) => {
    if (!user?.uid || !applicationId) return;

    if (!item.isAvailable && item.quantity === 0) {
      setError("Add stock before making this product available.");
      return;
    }

    setError("");
    setSuccess("");

    try {
      const nextAvailability = !item.isAvailable;

      const batch = writeBatch(db);

      batch.update(doc(db, "mart_inventory", item.id), {
        isAvailable: nextAvailability,
        updatedAt: serverTimestamp(),
      });

      batch.update(doc(db, "mart_products", item.productId), {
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
      setError("Unable to change product availability.");
    }
  };

  const stockStatus = (item: InventoryItem) => {
    if (item.quantity === 0) {
      return { label: "Out of Stock", className: "out" };
    }

    if (item.quantity <= item.lowStockThreshold) {
      return { label: "Low Stock", className: "low" };
    }

    return { label: "In Stock", className: "good" };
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
          color: white;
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

        .panel {
          padding: 22px;
          margin-bottom: 22px;
          border: 1px solid #e4eaf2;
          border-radius: 15px;
          background: white;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.035);
        }

        .panel-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 18px;
        }

        .panel-title {
          margin: 0;
          color: #07152d;
          font-size: 18px;
          font-weight: 800;
        }

        .panel-description {
          margin: 6px 0 0;
          color: #7b8798;
          font-size: 12px;
          line-height: 1.6;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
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

        .filters {
          display: grid;
          grid-template-columns: minmax(0, 1.4fr) minmax(190px, 0.6fr);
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
          min-width: 800px;
          border-collapse: collapse;
          text-align: left;
          background: white;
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

        .product-name {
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
          align-items: center;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 800;
          white-space: nowrap;
        }

        .good {
          color: #237a43;
          background: #e9f9ee;
        }

        .low {
          color: #a66a08;
          background: #fff4db;
        }

        .out {
          color: #b42318;
          background: #fff0f0;
        }

        .availability {
          color: #2459b5;
          background: #e8f0ff;
        }

        .row-actions {
          display: flex;
          align-items: center;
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
          font-size: 12px;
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
          margin: 0 auto 13px;
          border-radius: 13px;
          color: #f47719;
          background: #fff0e5;
          font-size: 22px;
        }

        .count {
          color: #718096;
          font-size: 12px;
          font-weight: 700;
        }

        @media (max-width: 1050px) {
          .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 750px) {
          .form-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .filters {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 600px) {
          .inventory-page {
            padding: 16px;
          }

          .hero {
            padding: 20px;
          }

          .hero-icon {
            display: none;
          }

          .stats {
            gap: 9px;
          }

          .stat-card {
            padding: 13px;
          }

          .stat-value {
            font-size: 23px;
          }

          .panel {
            padding: 16px;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .actions .button {
            width: 100%;
          }
        }
      `}</style>

      <Link href="/mart" className="back-link">
        ← Mart Dashboard
      </Link>

      <section className="hero">
        <div>
          <div className="hero-label">JUONE · MART / STOCK CONTROL</div>
          <h1>Inventory Management</h1>
          <p>
            Track live product stock, set low-stock warnings, and control
            product availability from one place.
          </p>
        </div>
        <div className="hero-icon">▦</div>
      </section>

      <div>
        {error && <div className="message error">{error}</div>}
        {success && <div className="message success">{success}</div>}
      </div>

      <section className="stats" aria-label="Inventory summary">
        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Inventory records</span>
            <span className="stat-icon">▦</span>
          </div>
          <div className="stat-value">
            {loading ? "—" : inventory.length.toLocaleString("en-IN")}
          </div>
          <div className="stat-note">Products with stock records</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Low stock</span>
            <span className="stat-icon">!</span>
          </div>
          <div className="stat-value">
            {loading ? "—" : lowStockCount.toLocaleString("en-IN")}
          </div>
          <div className="stat-note">Products needing restocking</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Out of stock</span>
            <span className="stat-icon">×</span>
          </div>
          <div className="stat-value">
            {loading ? "—" : outOfStockCount.toLocaleString("en-IN")}
          </div>
          <div className="stat-note">Products with zero quantity</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Available products</span>
            <span className="stat-icon">✓</span>
          </div>
          <div className="stat-value">
            {loading ? "—" : availableCount.toLocaleString("en-IN")}
          </div>
          <div className="stat-note">In stock and enabled for sale</div>
        </article>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Set inventory quantity</h2>
            <p className="panel-description">
              Select an existing product and enter its current quantity and
              low-stock warning threshold.
            </p>
          </div>
        </div>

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
              >
                <option value="">Select product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} ({product.sku})
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="inventory-quantity">
                Current quantity *
              </label>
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
          </div>

          <div className="actions">
            <button
              type="submit"
              className="button primary"
              disabled={saving || products.length === 0}
            >
              {saving ? "Saving..." : "Save inventory"}
            </button>

            <button
              type="button"
              className="button"
              style={{
                color: "#34445c",
                background: "#edf1f7",
              }}
              onClick={resetForm}
            >
              Reset
            </button>
          </div>

          {products.length === 0 && !loading && (
            <p className="muted">
              Add a product first from MART → Products.
            </p>
          )}
        </form>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Stock overview</h2>
            <p className="panel-description">
              Search products, review stock levels, and manage availability.
            </p>
          </div>
          <span className="count">
            {loading ? "Loading..." : `${filteredInventory.length} records`}
          </span>
        </div>

        <div className="filters">
          <input
            className="filter-input"
            aria-label="Search inventory"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by product name or SKU..."
          />

          <select
            className="filter-select"
            aria-label="Filter inventory by stock status"
            value={stockFilter}
            onChange={(event) => setStockFilter(event.target.value)}
          >
            <option value="ALL">All stock</option>
            <option value="AVAILABLE">Available products</option>
            <option value="LOW">Low stock</option>
            <option value="OUT">Out of stock</option>
            <option value="UNAVAILABLE">Unavailable products</option>
          </select>
        </div>

        {loading ? (
          <div className="empty">Loading inventory...</div>
        ) : filteredInventory.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">▦</div>
            <strong style={{ color: "#07152d" }}>
              No inventory records found
            </strong>
            <p>
              Add products or adjust your search and stock filters.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Low-stock at</th>
                  <th>Stock status</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredInventory.map((item) => {
                  const status = stockStatus(item);

                  return (
                    <tr key={item.id}>
                      <td>
                        <span className="product-name">
                          {item.productName || "Unnamed Product"}
                        </span>
                        <span className="muted">
                          SKU: {item.sku || "—"}
                        </span>
                      </td>

                      <td>
                        <strong>{item.quantity}</strong>
                      </td>

                      <td>{item.lowStockThreshold}</td>

                      <td>
                        <span className={`pill ${status.className}`}>
                          {status.label}
                        </span>
                      </td>

                      <td>
                        <span className="pill availability">
                          {item.isAvailable ? "Available" : "Unavailable"}
                        </span>
                      </td>

                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="small-button"
                            onClick={() => void adjustQuantity(item, -1)}
                            disabled={item.quantity <= 0}
                            aria-label={`Decrease stock for ${item.productName}`}
                          >
                            −
                          </button>

                          <button
                            type="button"
                            className="small-button"
                            onClick={() => void adjustQuantity(item, 1)}
                            aria-label={`Increase stock for ${item.productName}`}
                          >
                            +
                          </button>

                          <button
                            type="button"
                            className="small-button"
                            onClick={() => void toggleAvailability(item)}
                          >
                            {item.isAvailable ? "Disable" : "Enable"}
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
