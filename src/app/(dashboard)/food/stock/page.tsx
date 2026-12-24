// "use client";

// import {
//   useEffect,
//   useMemo,
//   useState,
//   type FormEvent,
// } from "react";
// import Link from "next/link";
// import {
//   addDoc,
//   collection,
//   deleteDoc,
//   doc,
//   query,
//   serverTimestamp,
//   updateDoc,
//   where,
//   onSnapshot,
// } from "firebase/firestore";
// import { db } from "@/lib/firebase/config";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
// import { useVendorCollection } from "@/hooks/useVendorCollection";
// type StockItem = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   name: string;
//   unit: string;
//   quantity: number;
//   lowStockThreshold: number;
//   isAvailable: boolean;
//   notes: string;
//   linkedMenuItemIds: string[];
// };

// type StockForm = {
//   name: string;
//   unit: string;
//   quantity: string;
//   lowStockThreshold: string;
//   notes: string;
//   isAvailable: boolean;
//   linkedMenuItemIds: string[];
// };

// const emptyForm: StockForm = {
//   name: "",
//   unit: "pieces",
//   quantity: "0",
//   lowStockThreshold: "5",
//   notes: "",
//   isAvailable: true,
//   linkedMenuItemIds: [],
// };

// const units = [
//   "pieces",
//   "kg",
//   "g",
//   "litres",
//   "ml",
//   "packets",
//   "boxes",
//   "bottles",
// ];

// function StockIcon({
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
//       return (
//         <svg {...common}>
//           <path d="M12 5v14M5 12h14" />
//         </svg>
//       );
//     case "edit":
//       return (
//         <svg {...common}>
//           <path d="m15 5 4 4M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" />
//         </svg>
//       );
//     case "delete":
//       return (
//         <svg {...common}>
//           <path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7M14 10v7" />
//         </svg>
//       );
//     case "stock":
//       return (
//         <svg {...common}>
//           <path d="m12 3 9 5-9 5-9-5 9-5Z" />
//           <path d="M3 8v8l9 5 9-5V8M12 13v8" />
//         </svg>
//       );
//     case "warning":
//       return (
//         <svg {...common}>
//           <path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z" />
//           <path d="M12 9v4M12 17h.01" />
//         </svg>
//       );
//     case "check":
//       return (
//         <svg {...common}>
//           <path d="m5 12 4 4L19 6" />
//         </svg>
//       );
//     case "close":
//       return (
//         <svg {...common}>
//           <path d="m6 6 12 12M18 6 6 18" />
//         </svg>
//       );
//     case "arrow":
//       return (
//         <svg {...common}>
//           <path d="M5 12h14M13 6l6 6-6 6" />
//         </svg>
//       );
//     default:
//       return (
//         <svg {...common}>
//           <circle cx="12" cy="12" r="9" />
//         </svg>
//       );
//   }
// }

// function getStockState(item: StockItem) {
//   if (item.quantity <= 0 || !item.isAvailable) {
//     return { label: "Out of stock", className: "stock-state-out" };
//   }
//   if (item.quantity <= item.lowStockThreshold) {
//     return { label: "Low stock", className: "stock-state-low" };
//   }
//   return { label: "In stock", className: "stock-state-available" };
// }

// export default function FoodStockPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [items, setItems] = useState<StockItem[]>([]);
//   const [loading, setLoading] = useState(true);

//   const { items: menuOptions } = useVendorCollection({
//     collectionName: "food_menu_items",
//     ownerUid: user?.uid,
//     applicationId,
//     map: (snap) => ({ id: snap.id, name: String(snap.data().name ?? "") }),
//   });
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [search, setSearch] = useState("");
//   const [statusFilter, setStatusFilter] = useState("ALL");
//   const [modalOpen, setModalOpen] = useState(false);
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [form, setForm] = useState<StockForm>(emptyForm);

//   const loadStock = (async () => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");

//     try {
//       const stockQuery = query(
//         collection(db, "food_stock"),
//         where("applicationId", "==", applicationId),
//         where("ownerUid", "==", user.uid)
//       );

//       const snapshot = await getDocs(stockQuery);

//       setItems(
//         snapshot.docs.map((stockDoc) => {
//           const data = stockDoc.data();
//           return {
//             id: stockDoc.id,
//             applicationId: String(data.applicationId ?? ""),
//             ownerUid: String(data.ownerUid ?? ""),
//             name: String(data.name ?? ""),
//             unit: String(data.unit ?? "pieces"),
//             quantity: Number(data.quantity ?? 0),
//             lowStockThreshold: Number(data.lowStockThreshold ?? 5),
//             isAvailable: data.isAvailable !== false,
//             notes: String(data.notes ?? ""),
//             linkedMenuItemIds: Array.isArray(data.linkedMenuItemIds) ? data.linkedMenuItemIds.map(String) : [],
//           };
//         })
//       );
//     } catch (caughtError) {
//       console.error("Unable to load stock:", caughtError);
//       setError(
//         "Unable to load stock records. Check Firestore configuration and security rules."
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, [applicationId, user?.uid]);

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setItems([]);
//       setLoading(false);
//       return;
//     }

//     setLoading(true);

//     return onSnapshot(
//       query(
//         collection(db, "food_stock"),
//         where("applicationId", "==", applicationId),
//         where("ownerUid", "==", user.uid)
//       ),
//       (snapshot) => {
//         setItems(
//           snapshot.docs.map((stockDoc) => {
//             const data = stockDoc.data();
//             return {
//               id: stockDoc.id,
//               applicationId: String(data.applicationId ?? ""),
//               ownerUid: String(data.ownerUid ?? ""),
//               name: String(data.name ?? ""),
//               unit: String(data.unit ?? "pieces"),
//               quantity: Number(data.quantity ?? 0),
//               lowStockThreshold: Number(data.lowStockThreshold ?? 5),
//               isAvailable: data.isAvailable !== false,
//               notes: String(data.notes ?? ""),
//               linkedMenuItemIds: Array.isArray(data.linkedMenuItemIds)
//                 ? data.linkedMenuItemIds.filter((v): v is string => typeof v === "string")
//                 : [],
//             };
//           })
//         );
//         setError("");
//         setLoading(false);
//       },
//       (caught) => {
//         console.error("Unable to load stock:", caught);
//         setError("Unable to load stock records. Check your connection and access rules.");
//         setLoading(false);
//       }
//     );
//   }, [applicationId, user?.uid]);

//   const lowStockItems = useMemo(
//     () =>
//       items.filter(
//         (item) =>
//           item.isAvailable &&
//           item.quantity > 0 &&
//           item.quantity <= item.lowStockThreshold
//       ),
//     [items]
//   );

//   const outOfStockItems = useMemo(
//     () => items.filter((item) => item.quantity <= 0 || !item.isAvailable),
//     [items]
//   );

//   const filteredItems = items.filter((item) => {
//     const term = search.trim().toLowerCase();

//     const matchesSearch =
//       !term ||
//       item.name.toLowerCase().includes(term) ||
//       item.notes.toLowerCase().includes(term) ||
//       item.unit.toLowerCase().includes(term);

//     const state = getStockState(item);

//     const matchesStatus =
//       statusFilter === "ALL" ||
//       (statusFilter === "IN_STOCK" && state.label === "In stock") ||
//       (statusFilter === "LOW_STOCK" && state.label === "Low stock") ||
//       (statusFilter === "OUT_OF_STOCK" && state.label === "Out of stock");

//     return matchesSearch && matchesStatus;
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

//   const openEdit = (item: StockItem) => {
//     setError("");
//     setSuccess("");
//     setEditingId(item.id);
//     setForm({
//       name: item.name,
//       unit: item.unit,
//       quantity: String(item.quantity),
//       lowStockThreshold: String(item.lowStockThreshold),
//       notes: item.notes,
//       isAvailable: item.isAvailable,
//       linkedMenuItemIds: item.linkedMenuItemIds,
//     });
//     setModalOpen(true);
//   };

//   const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
//     event.preventDefault();
//     if (!user?.uid || !applicationId) return;

//     setError("");
//     setSuccess("");

//     const name = form.name.trim();
//     const quantity = Number(form.quantity);
//     const lowStockThreshold = Number(form.lowStockThreshold);

//     if (name.length < 2) {
//       setError("Stock item name must contain at least two characters.");
//       return;
//     }

//     if (!Number.isFinite(quantity) || quantity < 0 || quantity > 100_000_000) {
//       setError("Enter a valid non-negative stock quantity.");
//       return;
//     }

//     if (
//       !Number.isFinite(lowStockThreshold) ||
//       lowStockThreshold < 0 ||
//       lowStockThreshold > 100_000_000
//     ) {
//       setError("Enter a valid non-negative low-stock threshold.");
//       return;
//     }

//     setSaving(true);

//     try {
//       const payload = {
//         applicationId,
//         ownerUid: user.uid,
//         name,
//         unit: form.unit,
//         quantity,
//         lowStockThreshold,
//         notes: form.notes.trim(),
//         isAvailable: form.isAvailable,
//         linkedMenuItemIds: form.linkedMenuItemIds,
//         updatedAt: serverTimestamp(),
//       };

//       if (editingId) {
//         const current = items.find((item) => item.id === editingId);

//         if (
//           !current ||
//           current.ownerUid !== user.uid ||
//           current.applicationId !== applicationId
//         ) {
//           throw new Error("You cannot edit this stock record.");
//         }

//         await updateDoc(doc(db, "food_stock", editingId), payload);
//         setSuccess("Stock record updated successfully.");
//       } else {
//         await addDoc(collection(db, "food_stock"), {
//           ...payload,
//           createdAt: serverTimestamp(),
//         });
//         setSuccess("Stock record created successfully.");
//       }
//       resetForm();

//     } catch (caughtError) {
//       console.error("Unable to save stock record:", caughtError);
//       setError(
//         caughtError instanceof Error
//           ? caughtError.message
//           : "Unable to save this stock record."
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   const adjustQuantity = async (item: StockItem, adjustment: number) => {
//     if (!user?.uid || !applicationId) return;

//     const nextQuantity = Math.max(0, Number(item.quantity) + adjustment);

//     setError("");
//     setSuccess("");

//     try {
//       if (
//         item.ownerUid !== user.uid ||
//         item.applicationId !== applicationId
//       ) {
//         throw new Error("You cannot update this stock record.");
//       }

//       await updateDoc(doc(db, "food_stock", item.id), {
//         quantity: nextQuantity,
//         isAvailable: nextQuantity > 0 ? item.isAvailable : false,
//         updatedAt: serverTimestamp(),
//       });

//       setItems((previous) =>
//         previous.map((current) =>
//           current.id === item.id
//             ? {
//                 ...current,
//                 quantity: nextQuantity,
//                 isAvailable:
//                   nextQuantity > 0 ? current.isAvailable : false,
//               }
//             : current
//         )
//       );

//       setSuccess(`Stock quantity updated for ${item.name}.`);
//     } catch (caughtError) {
//       console.error("Unable to adjust stock:", caughtError);
//       setError("Unable to adjust stock quantity.");
//     }
//   };

//   const toggleAvailability = async (item: StockItem) => {
//     if (!user?.uid || !applicationId) return;

//     setError("");
//     setSuccess("");

//     if (!item.isAvailable && item.quantity <= 0) {
//       setError("Add stock before marking this item available.");
//       return;
//     }

//     try {
//       if (
//         item.ownerUid !== user.uid ||
//         item.applicationId !== applicationId
//       ) {
//         throw new Error("You cannot update this stock record.");
//       }

//       await updateDoc(doc(db, "food_stock", item.id), {
//         isAvailable: !item.isAvailable,
//         updatedAt: serverTimestamp(),
//       });

//       setItems((previous) =>
//         previous.map((current) =>
//           current.id === item.id
//             ? { ...current, isAvailable: !current.isAvailable }
//             : current
//         )
//       );

//       setSuccess(
//         item.isAvailable
//           ? `${item.name} marked unavailable.`
//           : `${item.name} marked available.`
//       );
//     } catch (caughtError) {
//       console.error("Unable to change stock availability:", caughtError);
//       setError("Unable to change item availability.");
//     }
//   };

//   const removeStockItem = async (item: StockItem) => {
//     if (!user?.uid || !applicationId) return;

//     if (!window.confirm(`Delete the stock record for "${item.name}"?`)) {
//       return;
//     }

//     setError("");
//     setSuccess("");

//     try {
//       if (
//         item.ownerUid !== user.uid ||
//         item.applicationId !== applicationId
//       ) {
//         throw new Error("You cannot delete this stock record.");
//       }

//       await deleteDoc(doc(db, "food_stock", item.id));

//       setItems((previous) =>
//         previous.filter((current) => current.id !== item.id)
//       );

//       setSuccess("Stock record deleted.");
//     } catch (caughtError) {
//       console.error("Unable to delete stock record:", caughtError);
//       setError("Unable to delete this stock record.");
//     }
//   };

//   return (
//     <div className="stock-page">
//       <header className="stock-header">
//         <div>
//           <div className="stock-breadcrumb">
//             <Link href="/food">Food</Link>
//             <span>/</span>
//             <strong>Stock Control</strong>
//           </div>
//           <h1>Stock Control</h1>
//           <p>
//             Track ingredient quantities, set low-stock alerts and mark items
//             available or out of stock.
//           </p>
//         </div>

//         <button
//           type="button"
//           className="stock-primary-button"
//           onClick={openCreate}
//         >
//           <StockIcon name="plus" />
//           Add stock item
//         </button>
//       </header>

//       {error && (
//         <div className="stock-alert stock-alert-error" role="alert">
//           <span>{error}</span>
//           <button type="button" onClick={() => setError("")}>
//             ×
//           </button>
//         </div>
//       )}

//       {success && (
//         <div className="stock-alert stock-alert-success" role="status">
//           <span>{success}</span>
//           <button type="button" onClick={() => setSuccess("")}>
//             ×
//           </button>
//         </div>
//       )}

//       <section className="stock-summary-grid">
//         <article className="stock-summary-card">
//           <span className="stock-summary-icon stock-icon-orange">
//             <StockIcon name="stock" size={22} />
//           </span>
//           <div>
//             <small>Total stock records</small>
//             <strong>{loading ? "—" : items.length}</strong>
//             <span>Tracked items</span>
//           </div>
//         </article>

//         <article className="stock-summary-card">
//           <span className="stock-summary-icon stock-icon-yellow">
//             <StockIcon name="warning" size={22} />
//           </span>
//           <div>
//             <small>Low stock</small>
//             <strong>{loading ? "—" : lowStockItems.length}</strong>
//             <span>Review replenishment</span>
//           </div>
//         </article>

//         <article className="stock-summary-card">
//           <span className="stock-summary-icon stock-icon-red">
//             <StockIcon name="warning" size={22} />
//           </span>
//           <div>
//             <small>Out of stock</small>
//             <strong>{loading ? "—" : outOfStockItems.length}</strong>
//             <span>Unavailable or zero quantity</span>
//           </div>
//         </article>
//       </section>

//       {lowStockItems.length > 0 && !loading && (
//         <section className="stock-warning-banner">
//           <span className="stock-warning-icon">
//             <StockIcon name="warning" size={21} />
//           </span>
//           <div>
//             <strong>Some items need restocking</strong>
//             <p>
//               {lowStockItems.length} item
//               {lowStockItems.length === 1 ? "" : "s"} are at or below their
//               configured low-stock threshold.
//             </p>
//           </div>
//         </section>
//       )}

//       <section className="stock-panel">
//         <div className="stock-panel-heading">
//           <div>
//             <h2>Inventory records</h2>
//             <p>Adjust quantities and review current stock status.</p>
//           </div>
//           <Link href="/food/menu">
//             View menu
//             <StockIcon name="arrow" size={15} />
//           </Link>
//         </div>

//         <div className="stock-filters">
//           <input
//             value={search}
//             onChange={(event) => setSearch(event.target.value)}
//             placeholder="Search stock items..."
//             aria-label="Search stock items"
//           />

//           <select
//             value={statusFilter}
//             onChange={(event) => setStatusFilter(event.target.value)}
//             aria-label="Filter stock status"
//           >
//             <option value="ALL">All stock statuses</option>
//             <option value="IN_STOCK">In stock</option>
//             <option value="LOW_STOCK">Low stock</option>
//             <option value="OUT_OF_STOCK">Out of stock</option>
//           </select>
//         </div>

//         {loading ? (
//           <div className="stock-empty">
//             <div className="stock-spinner" />
//             <p>Loading stock records...</p>
//           </div>
//         ) : filteredItems.length === 0 ? (
//           <div className="stock-empty">
//             <span className="stock-empty-icon">
//               <StockIcon name="stock" size={28} />
//             </span>
//             <h3>
//               {items.length === 0
//                 ? "No stock records yet"
//                 : "No matching stock items"}
//             </h3>
//             <p>
//               {items.length === 0
//                 ? "Add your first ingredient or inventory item to start tracking quantities."
//                 : "Try a different search or stock status filter."}
//             </p>

//             {items.length === 0 && (
//               <button
//                 type="button"
//                 className="stock-primary-button"
//                 onClick={openCreate}
//               >
//                 <StockIcon name="plus" />
//                 Add first stock item
//               </button>
//             )}
//           </div>
//         ) : (
//           <div className="stock-table-wrap">
//             <table className="stock-table">
//               <thead>
//                 <tr>
//                   <th>Stock item</th>
//                   <th>Quantity</th>
//                   <th>Low-stock threshold</th>
//                   <th>Status</th>
//                   <th>Quick adjustment</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredItems.map((item) => {
//                   const state = getStockState(item);

//                   return (
//                     <tr key={item.id}>
//                       <td>
//                         <div className="stock-item-cell">
//                           <span className="stock-item-icon">
//                             <StockIcon name="stock" size={18} />
//                           </span>
//                           <div>
//                             <strong>{item.name}</strong>
//                             <small>{item.notes || item.unit}</small>
//                           </div>
//                         </div>
//                       </td>

//                       <td className="stock-quantity">
//                         {Number(item.quantity)} <span>{item.unit}</span>
//                       </td>

//                       <td>
//                         {Number(item.lowStockThreshold)}{" "}
//                         <span className="stock-unit-muted">{item.unit}</span>
//                       </td>

//                       <td>
//                         <span className={`stock-state ${state.className}`}>
//                           <span />
//                           {state.label}
//                         </span>
//                       </td>

//                       <td>
//                         <div className="stock-adjustment">
//                           <button
//                             type="button"
//                             onClick={() => void adjustQuantity(item, -1)}
//                             disabled={item.quantity <= 0}
//                             aria-label={`Decrease ${item.name} stock by one ${item.unit}`}
//                           >
//                             −
//                           </button>
//                           <button
//                             type="button"
//                             onClick={() => void adjustQuantity(item, 1)}
//                             aria-label={`Increase ${item.name} stock by one ${item.unit}`}
//                           >
//                             +
//                           </button>
//                         </div>
//                       </td>

//                       <td>
//                         <div className="stock-actions">
//                           <button
//                             type="button"
//                             onClick={() => openEdit(item)}
//                             aria-label={`Edit ${item.name}`}
//                             title="Edit stock"
//                           >
//                             <StockIcon name="edit" size={15} />
//                           </button>

//                           <button
//                             type="button"
//                             onClick={() => void toggleAvailability(item)}
//                             title={
//                               item.isAvailable
//                                 ? "Mark unavailable"
//                                 : "Mark available"
//                             }
//                           >
//                             {item.isAvailable ? "Disable" : "Enable"}
//                           </button>

//                           <button
//                             type="button"
//                             className="stock-delete-button"
//                             onClick={() => void removeStockItem(item)}
//                             aria-label={`Delete ${item.name}`}
//                             title="Delete stock record"
//                           >
//                             <StockIcon name="delete" size={15} />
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

//       {modalOpen && (
//         <div
//           className="stock-modal-backdrop"
//           role="presentation"
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget && !saving) {
//               resetForm();
//             }
//           }}
//         >
//           <section
//             className="stock-modal"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="stock-modal-title"
//           >
//             <div className="stock-modal-header">
//               <div>
//                 <h2 id="stock-modal-title">
//                   {editingId ? "Edit stock item" : "Add stock item"}
//                 </h2>
//                 <p>Enter the inventory details below.</p>
//               </div>

//               <button
//                 type="button"
//                 onClick={resetForm}
//                 disabled={saving}
//                 aria-label="Close dialog"
//               >
//                 <StockIcon name="close" />
//               </button>
//             </div>

//             <form onSubmit={handleSubmit}>
//               <div className="stock-modal-body">
//                 <label>
//                   Item name <span>*</span>
//                   <input
//                     value={form.name}
//                     onChange={(event) =>
//                       setForm((previous) => ({
//                         ...previous,
//                         name: event.target.value,
//                       }))
//                     }
//                     placeholder="e.g. Basmati Rice"
//                     maxLength={120}
//                     required
//                     autoFocus
//                   />
//                 </label>

//                 <div className="stock-form-grid">
//                   <label>
//                     Unit <span>*</span>
//                     <select
//                       value={form.unit}
//                       onChange={(event) =>
//                         setForm((previous) => ({
//                           ...previous,
//                           unit: event.target.value,
//                         }))
//                       }
//                       required
//                     >
//                       {units.map((unit) => (
//                         <option value={unit} key={unit}>
//                           {unit}
//                         </option>
//                       ))}
//                     </select>
//                   </label>

//                   <label>
//                     Quantity <span>*</span>
//                     <input
//                       type="number"
//                       min="0"
//                       max="100000000"
//                       step="any"
//                       value={form.quantity}
//                       onChange={(event) =>
//                         setForm((previous) => ({
//                           ...previous,
//                           quantity: event.target.value,
//                         }))
//                       }
//                       required
//                     />
//                   </label>

//                   <label className="stock-form-full">
//                     Low-stock threshold <span>*</span>
//                     <input
//                       type="number"
//                       min="0"
//                       max="100000000"
//                       step="any"
//                       value={form.lowStockThreshold}
//                       onChange={(event) =>
//                         setForm((previous) => ({
//                           ...previous,
//                           lowStockThreshold: event.target.value,
//                         }))
//                       }
//                       required
//                     />
//                     <small>
//                       A low-stock warning appears when available stock is at or
//                       below this quantity.
//                     </small>
//                   </label>
//                 </div>

//                 <label>
//                   Notes
//                   <textarea
//                     value={form.notes}
//                     onChange={(event) =>
//                       setForm((previous) => ({
//                         ...previous,
//                         notes: event.target.value,
//                       }))
//                     }
//                     placeholder="Optional notes about this stock item..."
//                     rows={3}
//                     maxLength={500}
//                   />
//                 </label>

//                 <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
//                   <span style={{ fontSize: 11, fontWeight: 700, color: "#444444" }}>
//                     Used in these menu items
//                     <span style={{ fontWeight: 400, color: "#777777" }}>
//                       {" "}
//                       — they switch off automatically when this runs out
//                     </span>
//                   </span>
//                   <div style={{ maxHeight: 150, overflowY: "auto", border: "1px solid #E8DDD4", borderRadius: 9, padding: 8 }}>
//                     {menuOptions.length === 0 && <small>No menu items yet.</small>}
//                     {menuOptions.map((option) => (
//                       <label key={option.id} style={{ display: "flex", gap: 8, fontSize: 11, padding: "3px 0" }}>
//                         <input
//                           type="checkbox"
//                           checked={form.linkedMenuItemIds.includes(option.id)}
//                           onChange={(event) =>
//                             setForm((previous) => ({
//                               ...previous,
//                               linkedMenuItemIds: event.target.checked
//                                 ? [...previous.linkedMenuItemIds, option.id]
//                                 : previous.linkedMenuItemIds.filter((id) => id !== option.id),
//                             }))
//                           }
//                         />
//                         {option.name}
//                       </label>
//                     ))}
//                   </div>
//                 </div>

//                 <label className="stock-checkbox-row">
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
//                     <strong>Item is available</strong>
//                     <small>
//                       Items with zero quantity are treated as out of stock.
//                     </small>
//                   </span>
//                 </label>
//               </div>

//               <div className="stock-modal-footer">
//                 <button
//                   type="button"
//                   className="stock-cancel-button"
//                   onClick={resetForm}
//                   disabled={saving}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   className="stock-primary-button"
//                   disabled={saving}
//                 >
//                   {saving
//                     ? "Saving..."
//                     : editingId
//                       ? "Save changes"
//                       : "Add stock item"}
//                 </button>
//               </div>
//             </form>
//           </section>
//         </div>
//       )}

//       <style jsx>{`
//         .stock-page {
//           max-width: 1500px;
//           margin: 0 auto;
//           color: #242424;
//         }
//         .stock-header {
//           display: flex;
//           align-items: flex-end;
//           justify-content: space-between;
//           gap: 18px;
//           margin-bottom: 24px;
//         }
//         .stock-breadcrumb {
//           display: flex;
//           gap: 9px;
//           margin-bottom: 12px;
//           color: #777777;
//           font-size: 11px;
//         }
//         .stock-breadcrumb a {
//           color: inherit;
//           text-decoration: none;
//         }
//         .stock-breadcrumb strong {
//           color: #444444;
//         }
//         .stock-header h1 {
//           margin: 0 0 8px;
//           font-size: 28px;
//           font-weight: 800;
//           letter-spacing: -0.7px;
//         }
//         .stock-header p {
//           margin: 0;
//           color: #777777;
//           font-size: 12px;
//           line-height: 1.7;
//           max-width: 620px;
//         }
//         .stock-primary-button {
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           gap: 8px;
//           min-height: 41px;
//           padding: 11px 15px;
//           border: 0;
//           border-radius: 10px;
//           background: #F47B20;
//           color: #fff;
//           cursor: pointer;
//           font: inherit;
//           font-size: 11px;
//           font-weight: 800;
//           white-space: nowrap;
//         }
//         .stock-primary-button:hover {
//           background: #D96510;
//         }
//         .stock-primary-button:disabled {
//           opacity: 0.6;
//           cursor: not-allowed;
//         }
//         .stock-alert {
//           display: flex;
//           justify-content: space-between;
//           gap: 12px;
//           padding: 12px 14px;
//           margin-bottom: 15px;
//           border: 1px solid;
//           border-radius: 10px;
//           font-size: 11px;
//           line-height: 1.7;
//         }
//         .stock-alert button {
//           border: 0;
//           background: transparent;
//           cursor: pointer;
//           font-size: 19px;
//         }
//         .stock-alert-error {
//           border-color: #fecaca;
//           background: #fef2f2;
//           color: #991b1b;
//         }
//         .stock-alert-success {
//           border-color: #bbf7d0;
//           background: #f0fdf4;
//           color: #166534;
//         }
//         .stock-summary-grid {
//           display: grid;
//           grid-template-columns: repeat(3, minmax(0, 1fr));
//           gap: 14px;
//           margin-bottom: 18px;
//         }
//         .stock-summary-card {
//           display: flex;
//           align-items: center;
//           gap: 13px;
//           padding: 17px;
//           border: 1px solid #F0E5DC;
//           border-radius: 14px;
//           background: #fff;
//         }
//         .stock-summary-icon {
//           display: grid;
//           width: 45px;
//           height: 45px;
//           flex-shrink: 0;
//           place-items: center;
//           border-radius: 13px;
//         }
//         .stock-icon-orange {
//           background: #FFF1E4;
//           color: #D96510;
//         }
//         .stock-icon-yellow {
//           background: #fef3c7;
//           color: #92400e;
//         }
//         .stock-icon-red {
//           background: #fee2e2;
//           color: #b91c1c;
//         }
//         .stock-summary-card > div {
//           display: flex;
//           flex-direction: column;
//           gap: 5px;
//           min-width: 0;
//         }
//         .stock-summary-card small {
//           color: #777777;
//           font-size: 10px;
//         }
//         .stock-summary-card strong {
//           color: #242424;
//           font-size: 21px;
//           font-weight: 800;
//         }
//         .stock-summary-card > div > span {
//           color: #777777;
//           font-size: 9px;
//         }
//         .stock-warning-banner {
//           display: flex;
//           align-items: flex-start;
//           gap: 12px;
//           margin-bottom: 18px;
//           padding: 14px;
//           border: 1px solid #fde68a;
//           border-radius: 12px;
//           background: #fffbeb;
//         }
//         .stock-warning-icon {
//           display: grid;
//           width: 36px;
//           height: 36px;
//           flex-shrink: 0;
//           place-items: center;
//           border-radius: 10px;
//           background: #fff;
//           color: #b45309;
//         }
//         .stock-warning-banner strong {
//           display: block;
//           margin: 2px 0 5px;
//           color: #92400e;
//           font-size: 11px;
//         }
//         .stock-warning-banner p {
//           margin: 0;
//           color: #92400e;
//           font-size: 10px;
//           line-height: 1.7;
//         }
//         .stock-panel {
//           overflow: hidden;
//           border: 1px solid #F0E5DC;
//           border-radius: 16px;
//           background: #fff;
//         }
//         .stock-panel-heading {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 15px;
//           padding: 21px;
//         }
//         .stock-panel-heading h2 {
//           margin: 0 0 6px;
//           font-size: 15px;
//           font-weight: 800;
//         }
//         .stock-panel-heading p {
//           margin: 0;
//           color: #777777;
//           font-size: 11px;
//         }
//         .stock-panel-heading a {
//           display: inline-flex;
//           align-items: center;
//           gap: 6px;
//           color: #D96510;
//           text-decoration: none;
//           font-size: 10px;
//           font-weight: 800;
//           white-space: nowrap;
//         }
//         .stock-filters {
//           display: flex;
//           gap: 10px;
//           padding: 0 21px 18px;
//         }
//         .stock-filters input {
//           flex: 1;
//           min-width: 0;
//           height: 41px;
//           padding: 10px 12px;
//           border: 1px solid #E8DDD4;
//           border-radius: 9px;
//           outline: none;
//           font: inherit;
//           font-size: 11px;
//         }
//         .stock-filters select {
//           min-width: 175px;
//           padding: 10px;
//           border: 1px solid #E8DDD4;
//           border-radius: 9px;
//           background: #fff;
//           color: #444444;
//           font: inherit;
//           font-size: 10px;
//         }
//         .stock-filters input:focus,
//         .stock-filters select:focus {
//           border-color: #F47B20;
//           box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.08);
//         }
//         .stock-table-wrap {
//           overflow-x: auto;
//         }
//         .stock-table {
//           width: 100%;
//           border-collapse: collapse;
//           text-align: left;
//         }
//         .stock-table th {
//           padding: 13px 15px;
//           border-top: 1px solid #FFF8F2;
//           border-bottom: 1px solid #F0E5DC;
//           background: #FFFAF6;
//           color: #777777;
//           font-size: 9px;
//           font-weight: 800;
//           white-space: nowrap;
//         }
//         .stock-table td {
//           padding: 14px 15px;
//           border-bottom: 1px solid #FFF8F2;
//           color: #444444;
//           font-size: 10px;
//           vertical-align: middle;
//         }
//         .stock-table tbody tr:last-child td {
//           border-bottom: 0;
//         }
//         .stock-item-cell {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           min-width: 185px;
//         }
//         .stock-item-icon {
//           display: grid;
//           width: 37px;
//           height: 37px;
//           flex-shrink: 0;
//           place-items: center;
//           border-radius: 11px;
//           background: #FFF1E4;
//           color: #D96510;
//         }
//         .stock-item-cell > div {
//           display: flex;
//           flex-direction: column;
//           gap: 5px;
//           min-width: 0;
//         }
//         .stock-item-cell strong {
//           color: #242424;
//           font-size: 11px;
//         }
//         .stock-item-cell small {
//           max-width: 200px;
//           overflow: hidden;
//           color: #777777;
//           font-size: 9px;
//           text-overflow: ellipsis;
//           white-space: nowrap;
//         }
//         .stock-quantity {
//           color: #242424 !important;
//           font-size: 12px !important;
//           font-weight: 800;
//           white-space: nowrap;
//         }
//         .stock-quantity span,
//         .stock-unit-muted {
//           color: #777777;
//           font-size: 9px;
//           font-weight: 400;
//         }
//         .stock-state {
//           display: inline-flex;
//           align-items: center;
//           gap: 6px;
//           padding: 7px 8px;
//           border-radius: 999px;
//           font-size: 9px;
//           font-weight: 800;
//           white-space: nowrap;
//         }
//         .stock-state > span {
//           width: 6px;
//           height: 6px;
//           border-radius: 50%;
//           background: currentColor;
//         }
//         .stock-state-available {
//           background: #dcfce7;
//           color: #166534;
//         }
//         .stock-state-low {
//           background: #fef3c7;
//           color: #92400e;
//         }
//         .stock-state-out {
//           background: #fee2e2;
//           color: #991b1b;
//         }
//         .stock-adjustment {
//           display: flex;
//           align-items: center;
//           gap: 5px;
//         }
//         .stock-adjustment button {
//           display: grid;
//           width: 29px;
//           height: 29px;
//           place-items: center;
//           border: 1px solid #F0E5DC;
//           border-radius: 8px;
//           background: #fff;
//           color: #444444;
//           cursor: pointer;
//           font-size: 17px;
//         }
//         .stock-adjustment button:hover {
//           border-color: #fed7aa;
//           background: #FFFAF6;
//           color: #D96510;
//         }
//         .stock-adjustment button:disabled {
//           cursor: not-allowed;
//           opacity: 0.4;
//         }
//         .stock-actions {
//           display: flex;
//           align-items: center;
//           gap: 5px;
//         }
//         .stock-actions button {
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           gap: 4px;
//           min-height: 29px;
//           padding: 6px 7px;
//           border: 1px solid #F0E5DC;
//           border-radius: 7px;
//           background: #fff;
//           color: #666666;
//           cursor: pointer;
//           font: inherit;
//           font-size: 9px;
//           font-weight: 700;
//           white-space: nowrap;
//         }
//         .stock-actions button:hover {
//           border-color: #fed7aa;
//           background: #FFFAF6;
//           color: #D96510;
//         }
//         .stock-actions .stock-delete-button:hover {
//           border-color: #fecaca;
//           background: #fef2f2;
//           color: #b91c1c;
//         }
//         .stock-empty {
//           display: flex;
//           min-height: 220px;
//           flex-direction: column;
//           align-items: center;
//           justify-content: center;
//           padding: 25px;
//           text-align: center;
//         }
//         .stock-empty-icon {
//           display: grid;
//           width: 55px;
//           height: 55px;
//           place-items: center;
//           border-radius: 16px;
//           background: #FFF1E4;
//           color: #D96510;
//         }
//         .stock-empty h3 {
//           margin: 15px 0 7px;
//           font-size: 14px;
//         }
//         .stock-empty p {
//           margin: 0 0 16px;
//           color: #777777;
//           font-size: 11px;
//           line-height: 1.7;
//         }
//         .stock-spinner {
//           width: 25px;
//           height: 25px;
//           border: 3px solid #ffedd5;
//           border-top-color: #F47B20;
//           border-radius: 50%;
//           animation: stock-spin 0.8s linear infinite;
//         }
//         .stock-modal-backdrop {
//           position: fixed;
//           inset: 0;
//           z-index: 100;
//           display: grid;
//           place-items: center;
//           overflow-y: auto;
//           padding: 20px;
//           background: rgba(41, 37, 36, 0.45);
//         }
//         .stock-modal {
//           width: 100%;
//           max-width: 520px;
//           max-height: calc(100vh - 40px);
//           overflow-y: auto;
//           border: 1px solid #F0E5DC;
//           border-radius: 17px;
//           background: #fff;
//           box-shadow: 0 25px 70px rgba(41, 37, 36, 0.18);
//         }
//         .stock-modal-header {
//           display: flex;
//           align-items: flex-start;
//           justify-content: space-between;
//           gap: 15px;
//           padding: 21px;
//           border-bottom: 1px solid #FFF8F2;
//         }
//         .stock-modal-header h2 {
//           margin: 0 0 7px;
//           font-size: 16px;
//           font-weight: 800;
//         }
//         .stock-modal-header p {
//           margin: 0;
//           color: #777777;
//           font-size: 11px;
//         }
//         .stock-modal-header button {
//           display: grid;
//           width: 33px;
//           height: 33px;
//           flex-shrink: 0;
//           place-items: center;
//           border: 1px solid #F0E5DC;
//           border-radius: 9px;
//           background: #fff;
//           color: #666666;
//           cursor: pointer;
//         }
//         .stock-modal-body {
//           display: flex;
//           flex-direction: column;
//           gap: 17px;
//           padding: 21px;
//         }
//         .stock-modal-body > label:not(.stock-checkbox-row),
//         .stock-form-grid label {
//           display: flex;
//           flex-direction: column;
//           gap: 8px;
//           color: #444444;
//           font-size: 11px;
//           font-weight: 700;
//         }
//         .stock-modal-body label > span,
//         .stock-form-grid label > span {
//           color: #D96510;
//         }
//         .stock-modal-body input:not([type="checkbox"]),
//         .stock-modal-body select,
//         .stock-modal-body textarea {
//           width: 100%;
//           min-height: 42px;
//           padding: 11px 12px;
//           border: 1px solid #E8DDD4;
//           border-radius: 9px;
//           outline: none;
//           color: #242424;
//           font: inherit;
//           font-size: 11px;
//         }
//         .stock-modal-body textarea {
//           resize: vertical;
//           line-height: 1.7;
//         }
//         .stock-modal-body input:focus,
//         .stock-modal-body select:focus,
//         .stock-modal-body textarea:focus {
//           border-color: #F47B20;
//           box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.08);
//         }
//         .stock-modal-body small {
//           color: #777777;
//           font-size: 10px;
//           font-weight: 400;
//           line-height: 1.6;
//         }
//         .stock-form-grid {
//           display: grid;
//           grid-template-columns: repeat(2, minmax(0, 1fr));
//           gap: 15px;
//         }
//         .stock-form-full {
//           grid-column: 1 / -1;
//         }
//         .stock-checkbox-row {
//           display: flex;
//           align-items: flex-start;
//           gap: 10px;
//           padding: 13px;
//           border: 1px solid #F0E5DC;
//           border-radius: 10px;
//           cursor: pointer;
//         }
//         .stock-checkbox-row input {
//           width: 16px;
//           height: 16px;
//           margin-top: 2px;
//           accent-color: #F47B20;
//         }
//         .stock-checkbox-row > span {
//           display: flex;
//           flex-direction: column;
//           gap: 5px;
//         }
//         .stock-checkbox-row strong {
//           color: #444444;
//           font-size: 11px;
//         }
//         .stock-checkbox-row small {
//           color: #777777;
//           font-size: 10px;
//           line-height: 1.6;
//         }
//         .stock-modal-footer {
//           display: flex;
//           justify-content: flex-end;
//           gap: 10px;
//           padding: 16px 21px;
//           border-top: 1px solid #FFF8F2;
//         }
//         .stock-cancel-button {
//           min-height: 41px;
//           padding: 10px 15px;
//           border: 1px solid #E8DDD4;
//           border-radius: 9px;
//           background: #fff;
//           color: #666666;
//           cursor: pointer;
//           font: inherit;
//           font-size: 11px;
//           font-weight: 700;
//         }
//         @keyframes stock-spin {
//           to {
//             transform: rotate(360deg);
//           }
//         }
//         @media (max-width: 850px) {
//           .stock-table {
//             min-width: 950px;
//           }
//         }
//         @media (max-width: 650px) {
//           .stock-header {
//             align-items: flex-start;
//             flex-direction: column;
//           }
//           .stock-header h1 {
//             font-size: 25px;
//           }
//           .stock-primary-button {
//             width: 100%;
//           }
//           .stock-summary-grid {
//             gap: 8px;
//           }
//           .stock-summary-card {
//             align-items: flex-start;
//             flex-direction: column;
//             gap: 9px;
//             padding: 12px;
//           }
//           .stock-summary-card strong {
//             font-size: 18px;
//           }
//           .stock-filters {
//             flex-wrap: wrap;
//           }
//           .stock-filters input {
//             flex-basis: 100%;
//           }
//           .stock-filters select {
//             flex: 1;
//             min-width: 0;
//           }
//           .stock-panel-heading {
//             align-items: flex-start;
//             flex-direction: column;
//             padding: 17px;
//           }
//           .stock-filters {
//             padding: 0 17px 16px;
//           }
//           .stock-modal-footer {
//             flex-direction: column-reverse;
//           }
//           .stock-modal-footer button {
//             width: 100%;
//           }
//         }
//         @media (prefers-reduced-motion: reduce) {
//           *,
//           *::before,
//           *::after {
//             animation-duration: 0.01ms !important;
//             transition-duration: 0.01ms !important;
//           }
//         }
//       `}</style>
//     </div>
//   );
// }





















"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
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
import { useVendorCollection } from "@/hooks/useVendorCollection";

type StockItem = {
  id: string;
  applicationId: string;
  ownerUid: string;
  name: string;
  unit: string;
  quantity: number;
  lowStockThreshold: number;
  isAvailable: boolean;
  notes: string;
  linkedMenuItemIds: string[];
};

type StockForm = {
  name: string;
  unit: string;
  quantity: string;
  lowStockThreshold: string;
  notes: string;
  isAvailable: boolean;
  linkedMenuItemIds: string[];
};

const emptyForm: StockForm = {
  name: "",
  unit: "pieces",
  quantity: "0",
  lowStockThreshold: "5",
  notes: "",
  isAvailable: true,
  linkedMenuItemIds: [],
};

const units = [
  "pieces",
  "kg",
  "g",
  "litres",
  "ml",
  "packets",
  "boxes",
  "bottles",
];

function StockIcon({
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
    case "stock":
      return (
        <svg {...common}>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="M3 8v8l9 5 9-5V8M12 13v8" />
        </svg>
      );
    case "warning":
      return (
        <svg {...common}>
          <path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z" />
          <path d="M12 9v4M12 17h.01" />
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

function getStockState(item: StockItem) {
  if (item.quantity <= 0 || !item.isAvailable) {
    return {
      label: "Out of stock",
      className: "stock-state-out",
    };
  }

  if (item.quantity <= item.lowStockThreshold) {
    return {
      label: "Low stock",
      className: "stock-state-low",
    };
  }

  return {
    label: "In stock",
    className: "stock-state-available",
  };
}

export default function FoodStockPage() {
  const { user, applicationId } = useVendorDashboard();

  const [items, setItems] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<StockForm>(emptyForm);

  const { items: menuOptions } = useVendorCollection({
    collectionName: "food_menu_items",
    ownerUid: user?.uid,
    applicationId,
    map: (snap) => ({
      id: snap.id,
      name: String(snap.data().name ?? ""),
    }),
  });

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    return onSnapshot(
      query(
        collection(db, "food_stock"),
        where("applicationId", "==", applicationId),
        where("ownerUid", "==", user.uid)
      ),
      (snapshot) => {
        setItems(
          snapshot.docs.map((stockDoc) => {
            const data = stockDoc.data();

            return {
              id: stockDoc.id,
              applicationId: String(data.applicationId ?? ""),
              ownerUid: String(data.ownerUid ?? ""),
              name: String(data.name ?? ""),
              unit: String(data.unit ?? "pieces"),
              quantity: Number(data.quantity ?? 0),
              lowStockThreshold: Number(data.lowStockThreshold ?? 5),
              isAvailable: data.isAvailable !== false,
              notes: String(data.notes ?? ""),
              linkedMenuItemIds: Array.isArray(data.linkedMenuItemIds)
                ? data.linkedMenuItemIds.filter(
                    (value): value is string =>
                      typeof value === "string"
                  )
                : [],
            };
          })
        );

        setError("");
        setLoading(false);
      },
      (caught) => {
        console.error("Unable to load stock:", caught);
        setError(
          "Unable to load stock records. Check your connection and access rules."
        );
        setLoading(false);
      }
    );
  }, [applicationId, user?.uid]);

  const lowStockItems = useMemo(
    () =>
      items.filter(
        (item) =>
          item.isAvailable &&
          item.quantity > 0 &&
          item.quantity <= item.lowStockThreshold
      ),
    [items]
  );

  const outOfStockItems = useMemo(
    () =>
      items.filter(
        (item) => item.quantity <= 0 || !item.isAvailable
      ),
    [items]
  );

  const filteredItems = items.filter((item) => {
    const term = search.trim().toLowerCase();

    const matchesSearch =
      !term ||
      item.name.toLowerCase().includes(term) ||
      item.notes.toLowerCase().includes(term) ||
      item.unit.toLowerCase().includes(term);

    const state = getStockState(item);

    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "IN_STOCK" &&
        state.label === "In stock") ||
      (statusFilter === "LOW_STOCK" &&
        state.label === "Low stock") ||
      (statusFilter === "OUT_OF_STOCK" &&
        state.label === "Out of stock");

    return matchesSearch && matchesStatus;
  });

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

  const openEdit = (item: StockItem) => {
    setError("");
    setSuccess("");
    setEditingId(item.id);

    setForm({
      name: item.name,
      unit: item.unit,
      quantity: String(item.quantity),
      lowStockThreshold: String(item.lowStockThreshold),
      notes: item.notes,
      isAvailable: item.isAvailable,
      linkedMenuItemIds: item.linkedMenuItemIds,
    });

    setModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!user?.uid || !applicationId) return;

    setError("");
    setSuccess("");

    const name = form.name.trim();
    const quantity = Number(form.quantity);
    const lowStockThreshold = Number(form.lowStockThreshold);

    if (name.length < 2) {
      setError("Stock item name must contain at least two characters.");
      return;
    }

    if (
      !Number.isFinite(quantity) ||
      quantity < 0 ||
      quantity > 100000000
    ) {
      setError("Enter a valid non-negative stock quantity.");
      return;
    }

    if (
      !Number.isFinite(lowStockThreshold) ||
      lowStockThreshold < 0 ||
      lowStockThreshold > 100000000
    ) {
      setError("Enter a valid non-negative low-stock threshold.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        applicationId,
        ownerUid: user.uid,
        name,
        unit: form.unit,
        quantity,
        lowStockThreshold,
        notes: form.notes.trim(),
        isAvailable: form.isAvailable,
        linkedMenuItemIds: form.linkedMenuItemIds,
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        const current = items.find((item) => item.id === editingId);

        if (
          !current ||
          current.ownerUid !== user.uid ||
          current.applicationId !== applicationId
        ) {
          throw new Error("You cannot edit this stock record.");
        }

        await updateDoc(
          doc(db, "food_stock", editingId),
          payload
        );

        setSuccess("Stock record updated successfully.");
      } else {
        await addDoc(collection(db, "food_stock"), {
          ...payload,
          createdAt: serverTimestamp(),
        });

        setSuccess("Stock record created successfully.");
      }

      resetForm();
    } catch (caughtError) {
      console.error("Unable to save stock record:", caughtError);

      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to save this stock record."
      );
    } finally {
      setSaving(false);
    }
  };

  const adjustQuantity = async (
    item: StockItem,
    adjustment: number
  ) => {
    if (!user?.uid || !applicationId) return;

    const nextQuantity = Math.max(
      0,
      Number(item.quantity) + adjustment
    );

    setError("");
    setSuccess("");

    try {
      if (
        item.ownerUid !== user.uid ||
        item.applicationId !== applicationId
      ) {
        throw new Error("You cannot update this stock record.");
      }

      await updateDoc(doc(db, "food_stock", item.id), {
        quantity: nextQuantity,
        isAvailable: nextQuantity > 0 ? item.isAvailable : false,
        updatedAt: serverTimestamp(),
      });

      setItems((previous) =>
        previous.map((current) =>
          current.id === item.id
            ? {
                ...current,
                quantity: nextQuantity,
                isAvailable:
                  nextQuantity > 0 ? current.isAvailable : false,
              }
            : current
        )
      );

      setSuccess(`Stock quantity updated for ${item.name}.`);
    } catch (caughtError) {
      console.error("Unable to adjust stock:", caughtError);
      setError("Unable to adjust stock quantity.");
    }
  };

  const toggleAvailability = async (item: StockItem) => {
    if (!user?.uid || !applicationId) return;

    setError("");
    setSuccess("");

    if (!item.isAvailable && item.quantity <= 0) {
      setError("Add stock before marking this item available.");
      return;
    }

    try {
      if (
        item.ownerUid !== user.uid ||
        item.applicationId !== applicationId
      ) {
        throw new Error("You cannot update this stock record.");
      }

      await updateDoc(doc(db, "food_stock", item.id), {
        isAvailable: !item.isAvailable,
        updatedAt: serverTimestamp(),
      });

      setItems((previous) =>
        previous.map((current) =>
          current.id === item.id
            ? { ...current, isAvailable: !current.isAvailable }
            : current
        )
      );

      setSuccess(
        item.isAvailable
          ? `${item.name} marked unavailable.`
          : `${item.name} marked available.`
      );
    } catch (caughtError) {
      console.error("Unable to change stock availability:", caughtError);
      setError("Unable to change item availability.");
    }
  };

  const removeStockItem = async (item: StockItem) => {
    if (!user?.uid || !applicationId) return;

    if (
      !window.confirm(
        `Delete the stock record for "${item.name}"?`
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
        throw new Error("You cannot delete this stock record.");
      }

      await deleteDoc(doc(db, "food_stock", item.id));

      setItems((previous) =>
        previous.filter((current) => current.id !== item.id)
      );

      setSuccess("Stock record deleted.");
    } catch (caughtError) {
      console.error("Unable to delete stock record:", caughtError);
      setError("Unable to delete this stock record.");
    }
  };

  return (
    <div className="stock-page">
      <header className="stock-header">
        <div>
          <div className="stock-breadcrumb">
            <Link href="/food">Food</Link>
            <span>/</span>
            <strong>Stock Control</strong>
          </div>

          <span className="stock-eyebrow">JUONE VENDOR PORTAL</span>
          <h1>Stock Control</h1>

          <p>
            Track ingredient quantities, set low-stock alerts and manage
            the availability of your food inventory.
          </p>
        </div>

        <button
          type="button"
          className="stock-primary-button"
          onClick={openCreate}
        >
          <StockIcon name="plus" />
          Add stock item
        </button>
      </header>

      {error && (
        <div className="stock-alert stock-alert-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")}>
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="stock-alert stock-alert-success" role="status">
          <span>{success}</span>
          <button type="button" onClick={() => setSuccess("")}>
            ×
          </button>
        </div>
      )}

      <section className="stock-info-banner">
        <span className="stock-info-icon">
          <StockIcon name="stock" size={25} />
        </span>
        <div>
          <h2>Keep your kitchen inventory under control</h2>
          <p>
            Monitor ingredient levels, identify items that need
            replenishment and connect stock records with your food menu
            items.
          </p>
        </div>
      </section>

      <section className="stock-summary-grid">
        <article className="stock-summary-card">
          <span className="stock-summary-icon stock-icon-orange">
            <StockIcon name="stock" size={22} />
          </span>
          <div>
            <small>Total stock records</small>
            <strong>{loading ? "—" : items.length}</strong>
            <span>Tracked inventory items</span>
          </div>
        </article>

        <article className="stock-summary-card">
          <span className="stock-summary-icon stock-icon-yellow">
            <StockIcon name="warning" size={22} />
          </span>
          <div>
            <small>Low stock</small>
            <strong>{loading ? "—" : lowStockItems.length}</strong>
            <span>Review replenishment</span>
          </div>
        </article>

        <article className="stock-summary-card">
          <span className="stock-summary-icon stock-icon-red">
            <StockIcon name="warning" size={22} />
          </span>
          <div>
            <small>Out of stock</small>
            <strong>{loading ? "—" : outOfStockItems.length}</strong>
            <span>Unavailable or zero quantity</span>
          </div>
        </article>
      </section>

      {!loading && lowStockItems.length > 0 && (
        <section className="stock-warning-banner">
          <span className="stock-warning-icon">
            <StockIcon name="warning" size={21} />
          </span>
          <div>
            <strong>Some items need restocking</strong>
            <p>
              {lowStockItems.length} item
              {lowStockItems.length === 1 ? "" : "s"} are at or below
              their configured low-stock threshold.
            </p>
          </div>
        </section>
      )}

      <section className="stock-panel">
        <div className="stock-panel-heading">
          <div>
            <h2>Inventory records</h2>
            <p>Adjust quantities and review current stock status.</p>
          </div>

          <Link href="/food/menu">
            View menu
            <StockIcon name="arrow" size={15} />
          </Link>
        </div>

        <div className="stock-filters">
          <div className="stock-search">
            <StockIcon name="search" size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search stock items..."
              aria-label="Search stock items"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter stock status"
          >
            <option value="ALL">All stock statuses</option>
            <option value="IN_STOCK">In stock</option>
            <option value="LOW_STOCK">Low stock</option>
            <option value="OUT_OF_STOCK">Out of stock</option>
          </select>
        </div>

        {loading ? (
          <div className="stock-empty">
            <div className="stock-spinner" />
            <p>Loading stock records...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="stock-empty">
            <span className="stock-empty-icon">
              <StockIcon name="stock" size={28} />
            </span>

            <h3>
              {items.length === 0
                ? "No stock records yet"
                : "No matching stock items"}
            </h3>

            <p>
              {items.length === 0
                ? "Add your first ingredient or inventory item to start tracking quantities."
                : "Try a different search or stock status filter."}
            </p>

            {items.length === 0 && (
              <button
                type="button"
                className="stock-primary-button"
                onClick={openCreate}
              >
                <StockIcon name="plus" />
                Add first stock item
              </button>
            )}
          </div>
        ) : (
          <div className="stock-table-wrap">
            <table className="stock-table">
              <thead>
                <tr>
                  <th>Stock item</th>
                  <th>Quantity</th>
                  <th>Low-stock threshold</th>
                  <th>Status</th>
                  <th>Quick adjustment</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredItems.map((item) => {
                  const state = getStockState(item);

                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="stock-item-cell">
                          <span className="stock-item-icon">
                            <StockIcon name="stock" size={18} />
                          </span>
                          <div>
                            <strong>{item.name}</strong>
                            <small>{item.notes || item.unit}</small>
                          </div>
                        </div>
                      </td>

                      <td className="stock-quantity">
                        {Number(item.quantity)} <span>{item.unit}</span>
                      </td>

                      <td>
                        {Number(item.lowStockThreshold)}{" "}
                        <span className="stock-unit-muted">{item.unit}</span>
                      </td>

                      <td>
                        <span className={`stock-state ${state.className}`}>
                          <span />
                          {state.label}
                        </span>
                      </td>

                      <td>
                        <div className="stock-adjustment">
                          <button
                            type="button"
                            onClick={() => void adjustQuantity(item, -1)}
                            disabled={item.quantity <= 0}
                            aria-label={`Decrease ${item.name} stock by one ${item.unit}`}
                          >
                            −
                          </button>
                          <button
                            type="button"
                            onClick={() => void adjustQuantity(item, 1)}
                            aria-label={`Increase ${item.name} stock by one ${item.unit}`}
                          >
                            +
                          </button>
                        </div>
                      </td>

                      <td>
                        <div className="stock-actions">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            aria-label={`Edit ${item.name}`}
                            title="Edit stock"
                          >
                            <StockIcon name="edit" size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => void toggleAvailability(item)}
                            title={
                              item.isAvailable
                                ? "Mark unavailable"
                                : "Mark available"
                            }
                          >
                            {item.isAvailable ? "Disable" : "Enable"}
                          </button>

                          <button
                            type="button"
                            className="stock-delete-button"
                            onClick={() => void removeStockItem(item)}
                            aria-label={`Delete ${item.name}`}
                            title="Delete stock record"
                          >
                            <StockIcon name="delete" size={15} />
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

        {!loading && items.length > 0 && (
          <div className="stock-panel-footer">
            Showing {filteredItems.length} of {items.length} stock records
          </div>
        )}
      </section>

      {modalOpen && (
        <div
          className="stock-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              resetForm();
            }
          }}
        >
          <section
            className="stock-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="stock-modal-title"
          >
            <div className="stock-modal-header">
              <div>
                <span className="stock-modal-eyebrow">
                  FOOD INVENTORY
                </span>
                <h2 id="stock-modal-title">
                  {editingId ? "Edit stock item" : "Add stock item"}
                </h2>
                <p>Enter the inventory details below.</p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                aria-label="Close dialog"
              >
                <StockIcon name="close" />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="stock-modal-body">
                <label>
                  Item name <span>*</span>
                  <input
                    value={form.name}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        name: event.target.value,
                      }))
                    }
                    placeholder="e.g. Basmati Rice"
                    maxLength={120}
                    required
                    autoFocus
                  />
                </label>

                <div className="stock-form-grid">
                  <label>
                    Unit <span>*</span>
                    <select
                      value={form.unit}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          unit: event.target.value,
                        }))
                      }
                      required
                    >
                      {units.map((unit) => (
                        <option value={unit} key={unit}>
                          {unit}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Quantity <span>*</span>
                    <input
                      type="number"
                      min="0"
                      max="100000000"
                      step="any"
                      value={form.quantity}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          quantity: event.target.value,
                        }))
                      }
                      required
                    />
                  </label>

                  <label className="stock-form-full">
                    Low-stock threshold <span>*</span>
                    <input
                      type="number"
                      min="0"
                      max="100000000"
                      step="any"
                      value={form.lowStockThreshold}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          lowStockThreshold: event.target.value,
                        }))
                      }
                      required
                    />
                    <small>
                      A low-stock warning appears when available stock
                      is at or below this quantity.
                    </small>
                  </label>
                </div>

                <label>
                  Notes
                  <textarea
                    value={form.notes}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        notes: event.target.value,
                      }))
                    }
                    placeholder="Optional notes about this stock item..."
                    rows={3}
                    maxLength={500}
                  />
                </label>

                <div className="stock-menu-linking">
                  <div>
                    <strong>Used in these menu items</strong>
                    <small>
                      Select the menu items linked to this stock record.
                    </small>
                  </div>

                  <div className="stock-menu-options">
                    {menuOptions.length === 0 && (
                      <small>No menu items yet.</small>
                    )}

                    {menuOptions.map((option) => (
                      <label key={option.id}>
                        <input
                          type="checkbox"
                          checked={form.linkedMenuItemIds.includes(option.id)}
                          onChange={(event) =>
                            setForm((previous) => ({
                              ...previous,
                              linkedMenuItemIds: event.target.checked
                                ? [
                                    ...previous.linkedMenuItemIds,
                                    option.id,
                                  ]
                                : previous.linkedMenuItemIds.filter(
                                    (id) => id !== option.id
                                  ),
                            }))
                          }
                        />
                        {option.name}
                      </label>
                    ))}
                  </div>
                </div>

                <label className="stock-checkbox-row">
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
                    <strong>Item is available</strong>
                    <small>
                      Items with zero quantity are treated as out of stock.
                    </small>
                  </span>
                </label>
              </div>

              <div className="stock-modal-footer">
                <button
                  type="button"
                  className="stock-cancel-button"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="stock-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save changes"
                      : "Add stock item"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <style jsx>{`
        .stock-page {
          max-width: 1500px;
          margin: 0 auto;
          padding-bottom: 30px;
          color: #07152d;
        }

        .stock-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 18px;
          margin-bottom: 22px;
        }

        .stock-breadcrumb {
          display: flex;
          gap: 9px;
          margin-bottom: 12px;
          color: #78869a;
          font-size: 11px;
        }

        .stock-breadcrumb a {
          color: #f47719;
          font-weight: 700;
          text-decoration: none;
        }

        .stock-breadcrumb strong {
          color: #07152d;
        }

        .stock-eyebrow {
          display: block;
          margin-bottom: 6px;
          color: #f47719;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .stock-header h1 {
          margin: 0 0 8px;
          color: #07152d;
          font-size: 28px;
          font-weight: 800;
          letter-spacing: -0.7px;
        }

        .stock-header p {
          max-width: 620px;
          margin: 0;
          color: #78869a;
          font-size: 12px;
          line-height: 1.7;
        }

        .stock-primary-button {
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
          white-space: nowrap;
          transition: background 0.2s;
        }

        .stock-primary-button:hover {
          background: #db620b;
        }

        .stock-primary-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .stock-alert {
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

        .stock-alert button {
          border: 0;
          background: transparent;
          cursor: pointer;
          font-size: 19px;
          color: inherit;
        }

        .stock-alert-error {
          border-color: #fecaca;
          background: #fef2f2;
          color: #991b1b;
        }

        .stock-alert-success {
          border-color: #bbf7d0;
          background: #f0fdf4;
          color: #166534;
        }

        .stock-info-banner {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          padding: 18px;
          border: 1px solid #dce5f0;
          border-radius: 13px;
          background: #f5f8fc;
        }

        .stock-info-icon {
          display: grid;
          width: 44px;
          height: 44px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 12px;
          background: #fff0e4;
          color: #f47719;
        }

        .stock-info-banner h2 {
          margin: 2px 0 7px;
          color: #07152d;
          font-size: 13px;
          font-weight: 800;
        }

        .stock-info-banner p {
          margin: 0;
          color: #65748a;
          font-size: 10px;
          line-height: 1.8;
        }

        .stock-summary-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          margin: 18px 0;
        }

        .stock-summary-card {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 18px;
          border: 1px solid #e5eaf1;
          border-radius: 13px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.04);
        }

        .stock-summary-icon {
          display: grid;
          width: 44px;
          height: 44px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 12px;
        }

        .stock-icon-orange {
          background: #fff0e4;
          color: #f47719;
        }

        .stock-icon-yellow {
          background: #fff5dc;
          color: #a16207;
        }

        .stock-icon-red {
          background: #feecec;
          color: #c24141;
        }

        .stock-summary-card > div {
          display: flex;
          flex-direction: column;
          gap: 5px;
          min-width: 0;
        }

        .stock-summary-card small {
          color: #78869a;
          font-size: 10px;
          font-weight: 600;
        }

        .stock-summary-card strong {
          color: #07152d;
          font-size: 22px;
          font-weight: 800;
        }

        .stock-summary-card > div > span {
          color: #78869a;
          font-size: 9px;
        }

        .stock-warning-banner {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 18px;
          padding: 14px;
          border: 1px solid #fde68a;
          border-radius: 12px;
          background: #fffbeb;
        }

        .stock-warning-icon {
          display: grid;
          width: 36px;
          height: 36px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 10px;
          background: #fff;
          color: #b45309;
        }

        .stock-warning-banner strong {
          display: block;
          margin: 2px 0 5px;
          color: #92400e;
          font-size: 11px;
        }

        .stock-warning-banner p {
          margin: 0;
          color: #92400e;
          font-size: 10px;
          line-height: 1.7;
        }

        .stock-panel {
          overflow: hidden;
          border: 1px solid #e5eaf1;
          border-radius: 15px;
          background: #fff;
          box-shadow: 0 4px 16px rgba(7, 21, 45, 0.04);
        }

        .stock-panel-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 21px;
        }

        .stock-panel-heading h2 {
          margin: 0 0 6px;
          color: #07152d;
          font-size: 16px;
          font-weight: 800;
        }

        .stock-panel-heading p {
          margin: 0;
          color: #78869a;
          font-size: 11px;
        }

        .stock-panel-heading a {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #f47719;
          text-decoration: none;
          font-size: 10px;
          font-weight: 800;
          white-space: nowrap;
        }

        .stock-filters {
          display: flex;
          gap: 10px;
          padding: 0 21px 18px;
        }

        .stock-search {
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

        .stock-search:focus-within {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.09);
        }

        .stock-search input {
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

        .stock-filters select {
          min-width: 175px;
          padding: 10px 12px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          background: #fff;
          color: #34445a;
          font: inherit;
          font-size: 10px;
          outline: none;
        }

        .stock-filters select:focus {
          border-color: #f47719;
        }

        .stock-table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .stock-table {
          width: 100%;
          min-width: 950px;
          border-collapse: collapse;
          text-align: left;
        }

        .stock-table th {
          padding: 13px 15px;
          border-top: 1px solid #e9edf3;
          border-bottom: 1px solid #e5eaf1;
          background: #f1f5fa;
          color: #65748a;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          white-space: nowrap;
        }

        .stock-table td {
          padding: 14px 15px;
          border-bottom: 1px solid #edf0f4;
          color: #34445a;
          font-size: 10px;
          vertical-align: middle;
        }

        .stock-table tbody tr:last-child td {
          border-bottom: 0;
        }

        .stock-item-cell {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 185px;
        }

        .stock-item-icon {
          display: grid;
          width: 37px;
          height: 37px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 11px;
          background: #fff0e4;
          color: #f47719;
        }

        .stock-item-cell > div {
          display: flex;
          flex-direction: column;
          gap: 5px;
          min-width: 0;
        }

        .stock-item-cell strong {
          color: #07152d;
          font-size: 11px;
        }

        .stock-item-cell small {
          max-width: 200px;
          overflow: hidden;
          color: #78869a;
          font-size: 9px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .stock-quantity {
          color: #07152d !important;
          font-size: 12px !important;
          font-weight: 800;
          white-space: nowrap;
        }

        .stock-quantity span,
        .stock-unit-muted {
          color: #78869a;
          font-size: 9px;
          font-weight: 400;
        }

        .stock-state {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 9px;
          border-radius: 999px;
          font-size: 9px;
          font-weight: 800;
          white-space: nowrap;
        }

        .stock-state > span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }

        .stock-state-available {
          background: #e7f8ef;
          color: #16834a;
        }

        .stock-state-low {
          background: #fff5dc;
          color: #a16207;
        }

        .stock-state-out {
          background: #feecec;
          color: #c24141;
        }

        .stock-adjustment {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .stock-adjustment button {
          display: grid;
          width: 29px;
          height: 29px;
          place-items: center;
          border: 1px solid #dce3ed;
          border-radius: 8px;
          background: #fff;
          color: #34445a;
          cursor: pointer;
          font-size: 17px;
        }

        .stock-adjustment button:hover {
          border-color: #f47719;
          background: #fff5ed;
          color: #f47719;
        }

        .stock-adjustment button:disabled {
          cursor: not-allowed;
          opacity: 0.4;
        }

        .stock-actions {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .stock-actions button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          min-height: 29px;
          padding: 6px 8px;
          border: 1px solid #dce3ed;
          border-radius: 7px;
          background: #fff;
          color: #34445a;
          cursor: pointer;
          font: inherit;
          font-size: 9px;
          font-weight: 700;
          white-space: nowrap;
        }

        .stock-actions button:hover {
          border-color: #f47719;
          background: #fff5ed;
          color: #f47719;
        }

        .stock-actions .stock-delete-button:hover {
          border-color: #fecaca;
          background: #fef2f2;
          color: #b91c1c;
        }

        .stock-panel-footer {
          padding: 14px 21px;
          border-top: 1px solid #e9edf3;
          background: #f8fafc;
          color: #78869a;
          font-size: 10px;
        }

        .stock-empty {
          display: flex;
          min-height: 220px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 25px;
          text-align: center;
        }

        .stock-empty-icon {
          display: grid;
          width: 55px;
          height: 55px;
          place-items: center;
          border-radius: 15px;
          background: #fff0e4;
          color: #f47719;
        }

        .stock-empty h3 {
          margin: 15px 0 7px;
          color: #07152d;
          font-size: 14px;
        }

        .stock-empty p {
          margin: 0 0 16px;
          color: #78869a;
          font-size: 11px;
          line-height: 1.7;
        }

        .stock-spinner {
          width: 25px;
          height: 25px;
          margin-bottom: 14px;
          border: 3px solid #ffe3d0;
          border-top-color: #f47719;
          border-radius: 50%;
          animation: stock-spin 0.8s linear infinite;
        }

        .stock-modal-backdrop {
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

        .stock-modal {
          width: 100%;
          max-width: 540px;
          max-height: calc(100vh - 40px);
          overflow-y: auto;
          border: 1px solid #e5eaf1;
          border-radius: 16px;
          background: #fff;
          box-shadow: 0 25px 70px rgba(7, 21, 45, 0.25);
        }

        .stock-modal-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
          padding: 21px;
          border-bottom: 1px solid #e9edf3;
          background: #f8fafc;
        }

        .stock-modal-eyebrow {
          display: block;
          margin-bottom: 7px;
          color: #f47719;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.8px;
        }

        .stock-modal-header h2 {
          margin: 0 0 7px;
          color: #07152d;
          font-size: 17px;
          font-weight: 800;
        }

        .stock-modal-header p {
          margin: 0;
          color: #78869a;
          font-size: 11px;
        }

        .stock-modal-header button {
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

        .stock-modal-body {
          display: flex;
          flex-direction: column;
          gap: 17px;
          padding: 21px;
        }

        .stock-modal-body > label:not(.stock-checkbox-row),
        .stock-form-grid label {
          display: flex;
          flex-direction: column;
          gap: 8px;
          color: #34445a;
          font-size: 11px;
          font-weight: 700;
        }

        .stock-modal-body label > span,
        .stock-form-grid label > span {
          color: #f47719;
        }

        .stock-modal-body input:not([type="checkbox"]),
        .stock-modal-body select,
        .stock-modal-body textarea {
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

        .stock-modal-body textarea {
          resize: vertical;
          line-height: 1.7;
        }

        .stock-modal-body input:focus,
        .stock-modal-body select:focus,
        .stock-modal-body textarea:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.1);
        }

        .stock-modal-body small {
          color: #78869a;
          font-size: 10px;
          font-weight: 400;
          line-height: 1.6;
        }

        .stock-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
        }

        .stock-form-full {
          grid-column: 1 / -1;
        }

        .stock-menu-linking {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .stock-menu-linking > div:first-child {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .stock-menu-linking strong {
          color: #07152d;
          font-size: 11px;
        }

        .stock-menu-options {
          display: flex;
          max-height: 150px;
          flex-direction: column;
          gap: 9px;
          overflow-y: auto;
          padding: 12px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          background: #f8fafc;
        }

        .stock-menu-options label {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #34445a;
          font-size: 11px;
        }

        .stock-menu-options input,
        .stock-checkbox-row input {
          width: 16px;
          height: 16px;
          accent-color: #f47719;
        }

        .stock-checkbox-row {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 13px;
          border: 1px solid #e5eaf1;
          border-radius: 10px;
          cursor: pointer;
        }

        .stock-checkbox-row input {
          margin-top: 2px;
        }

        .stock-checkbox-row > span {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .stock-checkbox-row strong {
          color: #07152d;
          font-size: 11px;
        }

        .stock-checkbox-row small {
          color: #78869a;
          font-size: 10px;
          line-height: 1.6;
        }

        .stock-modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          padding: 16px 21px;
          border-top: 1px solid #e9edf3;
          background: #f8fafc;
        }

        .stock-cancel-button {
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

        .stock-cancel-button:hover {
          background: #f0f3f8;
        }

        .stock-cancel-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @keyframes stock-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 850px) {
          .stock-table {
            min-width: 950px;
          }
        }

        @media (max-width: 650px) {
          .stock-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .stock-header h1 {
            font-size: 25px;
          }

          .stock-header .stock-primary-button {
            width: 100%;
          }

          .stock-summary-grid {
            gap: 8px;
          }

          .stock-summary-card {
            align-items: flex-start;
            flex-direction: column;
            gap: 9px;
            padding: 12px;
          }

          .stock-summary-card strong {
            font-size: 18px;
          }

          .stock-filters {
            flex-wrap: wrap;
            padding: 0 15px 16px;
          }

          .stock-search {
            flex-basis: 100%;
          }

          .stock-filters select {
            width: 100%;
          }

          .stock-panel-heading {
            align-items: flex-start;
            flex-direction: column;
            padding: 17px;
          }

          .stock-modal-backdrop {
            padding: 10px;
          }

          .stock-modal {
            max-height: calc(100vh - 20px);
          }

          .stock-modal-header,
          .stock-modal-body {
            padding: 17px;
          }

          .stock-form-grid {
            grid-template-columns: 1fr;
          }

          .stock-form-full {
            grid-column: auto;
          }

          .stock-modal-footer {
            flex-direction: column-reverse;
            padding: 15px 17px;
          }

          .stock-modal-footer button {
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
