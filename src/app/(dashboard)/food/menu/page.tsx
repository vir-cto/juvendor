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
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
// import { db } from "@/lib/firebase/config";
// import { CategoryService } from "@/lib/services/CategoryService";

// type FoodType = "VEG" | "NON_VEG" | "EGG";

// type MenuItem = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   name: string;
//   description: string;
//   categoryId: string;
//   categoryName: string;
//   mrp: number;
//   sellingPrice: number;
//   discountPercent: number;
//   packingCharge: number;
//   foodType: FoodType;
//   isAvailable: boolean;
//   createdAt?: unknown;
// };

// // Local shape used by this page (mapped from the ERP categories)
// type MenuCategory = {
//   id: string;
//   name: string;
//   isActive?: boolean;
// };

// type MenuForm = {
//   name: string;
//   description: string;
//   categoryId: string;
//   mrp: string;
//   sellingPrice: string;
//   discountPercent: string;
//   packingCharge: string;
//   foodType: FoodType;
//   isAvailable: boolean;
// };

// const emptyForm: MenuForm = {
//   name: "",
//   description: "",
//   categoryId: "",
//   mrp: "",
//   sellingPrice: "",
//   discountPercent: "0",
//   packingCharge: "0",
//   foodType: "VEG",
//   isAvailable: true,
// };

// function MenuIcon({
//   name,
//   size = 18,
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
//     case "search":
//       return (
//         <svg {...common}>
//           <circle cx="10.5" cy="10.5" r="6.5" />
//           <path d="m16 16 5 5" />
//         </svg>
//       );
//     case "close":
//       return (
//         <svg {...common}>
//           <path d="m6 6 12 12M18 6 6 18" />
//         </svg>
//       );
//     case "food":
//       return (
//         <svg {...common}>
//           <path d="M3 11h18M5 11a7 7 0 0 1 14 0M5 11v2a7 7 0 0 0 14 0v-2" />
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

// function formatRupee(value: number) {
//   return `₹${Number(value || 0).toFixed(2)}`;
// }

// export default function FoodMenuPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [items, setItems] = useState<MenuItem[]>([]);
//   const [categories, setCategories] = useState<MenuCategory[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [search, setSearch] = useState("");
//   const [categoryFilter, setCategoryFilter] = useState("ALL");
//   const [availabilityFilter, setAvailabilityFilter] = useState("ALL");
//   const [modalOpen, setModalOpen] = useState(false);
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [form, setForm] = useState<MenuForm>(emptyForm);

//   const loadData = useCallback(async () => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");

//     try {
//       const menuQuery = query(
//         collection(db, "food_menu_items"),
//         where("applicationId", "==", applicationId),
//         where("ownerUid", "==", user.uid)
//       );

//       const [menuSnapshot, adminCategories] = await Promise.all([
//         getDocs(menuQuery),
//         CategoryService.getMainCategories("FOOD"),
//       ]);

//       setItems(
//         menuSnapshot.docs.map((itemDoc) => {
//           const data = itemDoc.data();
//           return {
//             id: itemDoc.id,
//             applicationId: String(data.applicationId ?? ""),
//             ownerUid: String(data.ownerUid ?? ""),
//             name: String(data.name ?? ""),
//             description: String(data.description ?? ""),
//             categoryId: String(data.categoryId ?? ""),
//             categoryName: String(data.categoryName ?? ""),
//             mrp: Number(data.mrp ?? data.price ?? 0),
//             sellingPrice: Number(data.sellingPrice ?? data.price ?? 0),
//             discountPercent: Number(data.discountPercent ?? 0),
//             packingCharge: Number(data.packingCharge ?? 0),
//             foodType: (data.foodType as FoodType) || "VEG",
//             isAvailable: data.isAvailable !== false,
//             createdAt: data.createdAt,
//           };
//         })
//       );

//       setCategories(
//         adminCategories.map((cat) => ({
//           id: cat.categoryId,
//           name: cat.name,
//           isActive: cat.status === "ACTIVE",
//         }))
//       );
//     } catch (caughtError) {
//       console.error("Unable to load food menu:", caughtError);
//       setError(
//         "Unable to load menu data. Check Firestore configuration and security rules."
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, [applicationId, user?.uid]);

//   useEffect(() => {
//     void loadData();
//   }, [loadData]);

//   const filteredItems = items.filter((item) => {
//     const searchValue = search.trim().toLowerCase();

//     const matchesSearch =
//       !searchValue ||
//       item.name.toLowerCase().includes(searchValue) ||
//       item.description.toLowerCase().includes(searchValue) ||
//       item.categoryName.toLowerCase().includes(searchValue);

//     const matchesCategory =
//       categoryFilter === "ALL" || item.categoryId === categoryFilter;

//     const matchesAvailability =
//       availabilityFilter === "ALL" ||
//       (availabilityFilter === "AVAILABLE" && item.isAvailable) ||
//       (availabilityFilter === "UNAVAILABLE" && !item.isAvailable);

//     return matchesSearch && matchesCategory && matchesAvailability;
//   });

//   const resetForm = () => {
//     setForm(emptyForm);
//     setEditingId(null);
//     setModalOpen(false);
//   };

//   const openCreateForm = () => {
//     setError("");
//     setSuccess("");
//     setForm(emptyForm);
//     setEditingId(null);
//     setModalOpen(true);
//   };

//   const openEditForm = (item: MenuItem) => {
//     setError("");
//     setSuccess("");
//     setEditingId(item.id);
//     setForm({
//       name: item.name,
//       description: item.description,
//       categoryId: item.categoryId,
//       mrp: String(item.mrp),
//       sellingPrice: String(item.sellingPrice),
//       discountPercent: String(item.discountPercent),
//       packingCharge: String(item.packingCharge),
//       foodType: item.foodType,
//       isAvailable: item.isAvailable,
//     });
//     setModalOpen(true);
//   };

//   const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
//     event.preventDefault();
//     if (!user?.uid || !applicationId) return;

//     setError("");
//     setSuccess("");

//     const name = form.name.trim();
//     const description = form.description.trim();
//     const mrp = Number(form.mrp);
//     const sellingPrice = Number(form.sellingPrice);
//     const discountPercent = Number(form.discountPercent || 0);
//     const packingCharge = Number(form.packingCharge || 0);

//     const selectedCategory = categories.find(
//       (category) => category.id === form.categoryId
//     );

//     if (name.length < 2) {
//       setError("Enter a menu item name with at least two characters.");
//       return;
//     }

//     if (!Number.isFinite(mrp) || mrp <= 0) {
//       setError("Enter a valid MRP greater than zero.");
//       return;
//     }

//     if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) {
//       setError("Enter a valid selling price greater than zero.");
//       return;
//     }

//     if (sellingPrice > mrp) {
//       setError("Selling price cannot be higher than MRP.");
//       return;
//     }

//     if (
//       !Number.isFinite(discountPercent) ||
//       discountPercent < 0 ||
//       discountPercent > 100
//     ) {
//       setError("Discount must be between 0 and 100.");
//       return;
//     }

//     if (!Number.isFinite(packingCharge) || packingCharge < 0) {
//       setError("Packing charge cannot be negative.");
//       return;
//     }

//     if (!selectedCategory) {
//       setError("Select a category before saving this item.");
//       return;
//     }

//     if (selectedCategory.isActive === false) {
//       setError("Select an active category.");
//       return;
//     }

//     setSaving(true);

//     try {
//       const payload = {
//         applicationId,
//         ownerUid: user.uid,
//         name,
//         description,
//         categoryId: selectedCategory.id,
//         categoryName: selectedCategory.name,
//         mrp: Math.round(mrp * 100) / 100,
//         sellingPrice: Math.round(sellingPrice * 100) / 100,
//         discountPercent: Math.round(discountPercent * 100) / 100,
//         packingCharge: Math.round(packingCharge * 100) / 100,
//         foodType: form.foodType,
//         isAvailable: form.isAvailable,
//         // Keep legacy price field for older reads
//         price: Math.round(sellingPrice * 100) / 100,
//         updatedAt: serverTimestamp(),
//       };

//       if (editingId) {
//         const existingItem = items.find((item) => item.id === editingId);

//         if (
//           !existingItem ||
//           existingItem.ownerUid !== user.uid ||
//           existingItem.applicationId !== applicationId
//         ) {
//           throw new Error("You cannot edit this menu item.");
//         }

//         await updateDoc(doc(db, "food_menu_items", editingId), payload);
//         setSuccess("Menu item updated successfully.");
//       } else {
//         await addDoc(collection(db, "food_menu_items"), {
//           ...payload,
//           createdAt: serverTimestamp(),
//         });
//         setSuccess("Menu item added successfully.");
//       }

//       resetForm();
//       await loadData();
//     } catch (caughtError) {
//       console.error("Unable to save menu item:", caughtError);
//       setError(
//         caughtError instanceof Error
//           ? caughtError.message
//           : "Unable to save this menu item."
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   const toggleAvailability = async (item: MenuItem) => {
//     if (!user?.uid || !applicationId) return;

//     setError("");
//     setSuccess("");

//     try {
//       if (
//         item.ownerUid !== user.uid ||
//         item.applicationId !== applicationId
//       ) {
//         throw new Error("You cannot update this menu item.");
//       }

//       await updateDoc(doc(db, "food_menu_items", item.id), {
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
//           ? "Menu item marked unavailable."
//           : "Menu item marked available."
//       );
//     } catch (caughtError) {
//       console.error("Unable to update availability:", caughtError);
//       setError("Unable to update item availability.");
//     }
//   };

//   const deleteItem = async (item: MenuItem) => {
//     if (!user?.uid || !applicationId) return;

//     const confirmed = window.confirm(
//       `Delete "${item.name}" from your menu? This action cannot be undone.`
//     );
//     if (!confirmed) return;

//     setError("");
//     setSuccess("");

//     try {
//       if (
//         item.ownerUid !== user.uid ||
//         item.applicationId !== applicationId
//       ) {
//         throw new Error("You cannot delete this menu item.");
//       }

//       await deleteDoc(doc(db, "food_menu_items", item.id));
//       setItems((previous) =>
//         previous.filter((current) => current.id !== item.id)
//       );
//       setSuccess("Menu item deleted.");
//     } catch (caughtError) {
//       console.error("Unable to delete menu item:", caughtError);
//       setError("Unable to delete this menu item.");
//     }
//   };

//   const availableCount = items.filter((item) => item.isAvailable).length;

//   const foodTypeLabel = (type: FoodType) => {
//     if (type === "NON_VEG") return "Non-veg";
//     if (type === "EGG") return "Egg";
//     return "Veg";
//   };

//   return (
//     <div className="menu-page">
//       <header className="menu-header">
//         <div>
//           <div className="menu-breadcrumb">
//             <Link href="/food">Food</Link>
//             <span>/</span>
//             <strong>Menu Management</strong>
//           </div>
//           <h1>Menu Management</h1>
//           <p>
//             Create and manage food items with MRP, selling price, veg flag and
//             packing charge. Customers only see available items.
//           </p>
//         </div>

//         <button
//           type="button"
//           className="menu-primary-button"
//           onClick={openCreateForm}
//         >
//           <MenuIcon name="plus" size={17} />
//           Add menu item
//         </button>
//       </header>

//       {error && (
//         <div className="menu-alert menu-alert-error" role="alert">
//           <span>{error}</span>
//           <button type="button" onClick={() => setError("")}>
//             ×
//           </button>
//         </div>
//       )}

//       {success && (
//         <div className="menu-alert menu-alert-success" role="status">
//           <span>{success}</span>
//           <button type="button" onClick={() => setSuccess("")}>
//             ×
//           </button>
//         </div>
//       )}

//       <section className="menu-stat-grid">
//         <article className="menu-stat-card">
//           <span className="menu-stat-icon menu-orange">
//             <MenuIcon name="food" size={21} />
//           </span>
//           <div>
//             <small>Total menu items</small>
//             <strong>{loading ? "—" : items.length}</strong>
//           </div>
//         </article>

//         <article className="menu-stat-card">
//           <span className="menu-stat-icon menu-green">
//             <MenuIcon name="food" size={21} />
//           </span>
//           <div>
//             <small>Available items</small>
//             <strong>{loading ? "—" : availableCount}</strong>
//           </div>
//         </article>

//         <article className="menu-stat-card">
//           <span className="menu-stat-icon menu-purple">
//             <MenuIcon name="food" size={21} />
//           </span>
//           <div>
//             <small>Categories</small>
//             <strong>{loading ? "—" : categories.length}</strong>
//           </div>
//         </article>
//       </section>

//       <section className="menu-panel">
//         <div className="menu-panel-heading">
//           <div>
//             <h2>Your menu items</h2>
//             <p>Search and filter the items saved to your menu.</p>
//           </div>

//           <Link href="/food/categories" className="menu-manage-link">
//             View categories
//             <MenuIcon name="arrow" size={15} />
//           </Link>
//         </div>

//         <div className="menu-filters">
//           <label className="menu-search">
//             <MenuIcon name="search" size={18} />
//             <input
//               value={search}
//               onChange={(event) => setSearch(event.target.value)}
//               placeholder="Search menu items..."
//               aria-label="Search menu items"
//             />
//           </label>

//           <select
//             value={categoryFilter}
//             onChange={(event) => setCategoryFilter(event.target.value)}
//             aria-label="Filter by category"
//           >
//             <option value="ALL">All categories</option>
//             {categories.map((category) => (
//               <option value={category.id} key={category.id}>
//                 {category.name}
//               </option>
//             ))}
//           </select>

//           <select
//             value={availabilityFilter}
//             onChange={(event) => setAvailabilityFilter(event.target.value)}
//             aria-label="Filter by availability"
//           >
//             <option value="ALL">All availability</option>
//             <option value="AVAILABLE">Available</option>
//             <option value="UNAVAILABLE">Unavailable</option>
//           </select>
//         </div>

//         {loading ? (
//           <div className="menu-empty">
//             <div className="menu-spinner" />
//             <p>Loading menu items...</p>
//           </div>
//         ) : filteredItems.length === 0 ? (
//           <div className="menu-empty">
//             <span className="menu-empty-icon">
//               <MenuIcon name="food" size={29} />
//             </span>
//             <h3>
//               {items.length === 0
//                 ? "Your menu is empty"
//                 : "No matching menu items"}
//             </h3>
//             <p>
//               {items.length === 0
//                 ? "Add your first food item to start building your menu."
//                 : "Try changing your search or filter selections."}
//             </p>

//             {items.length === 0 && (
//               <button
//                 type="button"
//                 className="menu-primary-button"
//                 onClick={openCreateForm}
//               >
//                 <MenuIcon name="plus" size={16} />
//                 Add your first item
//               </button>
//             )}
//           </div>
//         ) : (
//           <div className="menu-table-wrap">
//             <table className="menu-table">
//               <thead>
//                 <tr>
//                   <th>Menu item</th>
//                   <th>Category</th>
//                   <th>Type</th>
//                   <th>MRP</th>
//                   <th>Selling</th>
//                   <th>Packing</th>
//                   <th>Availability</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredItems.map((item) => (
//                   <tr key={item.id}>
//                     <td>
//                       <div className="menu-item-name">
//                         <span className="menu-item-thumbnail">
//                           <MenuIcon name="food" size={19} />
//                         </span>
//                         <div>
//                           <strong>{item.name}</strong>
//                           <small>
//                             {item.description || "No description added"}
//                           </small>
//                         </div>
//                       </div>
//                     </td>
//                     <td>
//                       <span className="menu-category-chip">
//                         {item.categoryName || "Uncategorized"}
//                       </span>
//                     </td>
//                     <td>
//                       <span className="menu-category-chip">
//                         {foodTypeLabel(item.foodType)}
//                       </span>
//                     </td>
//                     <td className="menu-price">{formatRupee(item.mrp)}</td>
//                     <td className="menu-price">
//                       {formatRupee(item.sellingPrice)}
//                       {item.discountPercent > 0 && (
//                         <small className="menu-discount">
//                           {item.discountPercent}% off
//                         </small>
//                       )}
//                     </td>
//                     <td className="menu-price">
//                       {item.packingCharge > 0
//                         ? formatRupee(item.packingCharge)
//                         : "—"}
//                     </td>
//                     <td>
//                       <button
//                         type="button"
//                         className={`menu-availability ${
//                           item.isAvailable
//                             ? "menu-available"
//                             : "menu-unavailable"
//                         }`}
//                         onClick={() => void toggleAvailability(item)}
//                         aria-label={`Mark ${item.name} ${
//                           item.isAvailable ? "unavailable" : "available"
//                         }`}
//                       >
//                         <span />
//                         {item.isAvailable ? "Available" : "Unavailable"}
//                       </button>
//                     </td>
//                     <td>
//                       <div className="menu-actions">
//                         <button
//                           type="button"
//                           className="menu-action-button"
//                           onClick={() => openEditForm(item)}
//                           aria-label={`Edit ${item.name}`}
//                         >
//                           <MenuIcon name="edit" size={16} />
//                         </button>
//                         <button
//                           type="button"
//                           className="menu-action-button menu-action-delete"
//                           onClick={() => void deleteItem(item)}
//                           aria-label={`Delete ${item.name}`}
//                         >
//                           <MenuIcon name="delete" size={16} />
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

//       {modalOpen && (
//         <div
//           className="menu-modal-backdrop"
//           role="presentation"
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget && !saving) {
//               resetForm();
//             }
//           }}
//         >
//           <section
//             className="menu-modal"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="menu-modal-title"
//           >
//             <div className="menu-modal-header">
//               <div>
//                 <h2 id="menu-modal-title">
//                   {editingId ? "Edit menu item" : "Add menu item"}
//                 </h2>
//                 <p>
//                   MRP, selling price and veg/non-veg flag are required. Packing
//                   charge is optional.
//                 </p>
//               </div>

//               <button
//                 type="button"
//                 className="menu-modal-close"
//                 onClick={resetForm}
//                 disabled={saving}
//                 aria-label="Close dialog"
//               >
//                 <MenuIcon name="close" size={19} />
//               </button>
//             </div>

//             <form onSubmit={handleSubmit}>
//               <div className="menu-modal-body">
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
//                     placeholder="e.g. Vegetable Biryani"
//                     maxLength={120}
//                     required
//                     autoFocus
//                   />
//                 </label>

//                 <label>
//                   Category <span>*</span>
//                   <select
//                     value={form.categoryId}
//                     onChange={(event) =>
//                       setForm((previous) => ({
//                         ...previous,
//                         categoryId: event.target.value,
//                       }))
//                     }
//                     required
//                   >
//                     <option value="">Select a category</option>
//                     {categories
//                       .filter((category) => category.isActive !== false)
//                       .map((category) => (
//                         <option value={category.id} key={category.id}>
//                           {category.name}
//                         </option>
//                       ))}
//                   </select>
//                 </label>

//                 {categories.length === 0 && (
//                   <div className="menu-form-notice">
//                     No categories available. Categories are managed by JuERP.
//                     Please contact support if categories are missing.
//                   </div>
//                 )}

//                 <div className="menu-form-row">
//                   <label>
//                     MRP (₹) <span>*</span>
//                     <input
//                       type="number"
//                       min="0.01"
//                       step="0.01"
//                       value={form.mrp}
//                       onChange={(event) =>
//                         setForm((previous) => ({
//                           ...previous,
//                           mrp: event.target.value,
//                         }))
//                       }
//                       placeholder="e.g. 199.00"
//                       required
//                     />
//                   </label>

//                   <label>
//                     Selling price (₹) <span>*</span>
//                     <input
//                       type="number"
//                       min="0.01"
//                       step="0.01"
//                       value={form.sellingPrice}
//                       onChange={(event) =>
//                         setForm((previous) => ({
//                           ...previous,
//                           sellingPrice: event.target.value,
//                         }))
//                       }
//                       placeholder="e.g. 149.00"
//                       required
//                     />
//                   </label>
//                 </div>

//                 <div className="menu-form-row">
//                   <label>
//                     Discount (%)
//                     <input
//                       type="number"
//                       min="0"
//                       max="100"
//                       step="0.01"
//                       value={form.discountPercent}
//                       onChange={(event) =>
//                         setForm((previous) => ({
//                           ...previous,
//                           discountPercent: event.target.value,
//                         }))
//                       }
//                       placeholder="0"
//                     />
//                   </label>

//                   <label>
//                     Packing charge (₹)
//                     <input
//                       type="number"
//                       min="0"
//                       step="0.01"
//                       value={form.packingCharge}
//                       onChange={(event) =>
//                         setForm((previous) => ({
//                           ...previous,
//                           packingCharge: event.target.value,
//                         }))
//                       }
//                       placeholder="0"
//                     />
//                   </label>
//                 </div>

//                 <label>
//                   Food type <span>*</span>
//                   <select
//                     value={form.foodType}
//                     onChange={(event) =>
//                       setForm((previous) => ({
//                         ...previous,
//                         foodType: event.target.value as FoodType,
//                       }))
//                     }
//                     required
//                   >
//                     <option value="VEG">Veg</option>
//                     <option value="NON_VEG">Non-veg</option>
//                     <option value="EGG">Egg</option>
//                   </select>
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
//                     placeholder="Describe the food item and its ingredients..."
//                     rows={4}
//                     maxLength={1000}
//                   />
//                   <small>{form.description.length}/1000 characters</small>
//                 </label>

//                 <label className="menu-checkbox-row">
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
//                       Customers can order this item when the store is open.
//                     </small>
//                   </span>
//                 </label>
//               </div>

//               <div className="menu-modal-footer">
//                 <button
//                   type="button"
//                   className="menu-cancel-button"
//                   onClick={resetForm}
//                   disabled={saving}
//                 >
//                   Cancel
//                 </button>

//                 <button
//                   type="submit"
//                   className="menu-primary-button"
//                   disabled={saving || categories.length === 0}
//                 >
//                   {saving
//                     ? "Saving..."
//                     : editingId
//                       ? "Save changes"
//                       : "Add menu item"}
//                 </button>
//               </div>
//             </form>
//           </section>
//         </div>
//       )}

//       <style jsx>{`
//         .menu-page {
//           max-width: 1500px;
//           margin: 0 auto;
//           color: #242424;
//         }
//         .menu-header {
//           display: flex;
//           align-items: flex-end;
//           justify-content: space-between;
//           gap: 18px;
//           margin-bottom: 24px;
//         }
//         .menu-breadcrumb {
//           display: flex;
//           gap: 9px;
//           margin-bottom: 12px;
//           color: #777777;
//           font-size: 11px;
//         }
//         .menu-breadcrumb a {
//           color: inherit;
//           text-decoration: none;
//         }
//         .menu-breadcrumb strong {
//           color: #444444;
//         }
//         .menu-header h1 {
//           margin: 0 0 8px;
//           font-size: 28px;
//           font-weight: 800;
//           letter-spacing: -0.7px;
//         }
//         .menu-header p {
//           margin: 0;
//           color: #777777;
//           font-size: 12px;
//           line-height: 1.7;
//           max-width: 620px;
//         }
//         .menu-primary-button {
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
//           text-decoration: none;
//           font: inherit;
//           font-size: 11px;
//           font-weight: 800;
//           white-space: nowrap;
//         }
//         .menu-primary-button:hover {
//           background: #D96510;
//         }
//         .menu-primary-button:disabled {
//           cursor: not-allowed;
//           opacity: 0.55;
//         }
//         .menu-alert {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 12px;
//           padding: 12px 14px;
//           margin-bottom: 16px;
//           border: 1px solid;
//           border-radius: 10px;
//           font-size: 11px;
//           line-height: 1.7;
//         }
//         .menu-alert button {
//           border: 0;
//           background: transparent;
//           cursor: pointer;
//           font-size: 19px;
//         }
//         .menu-alert-error {
//           border-color: #fecaca;
//           background: #fef2f2;
//           color: #991b1b;
//         }
//         .menu-alert-success {
//           border-color: #bbf7d0;
//           background: #f0fdf4;
//           color: #166534;
//         }
//         .menu-stat-grid {
//           display: grid;
//           grid-template-columns: repeat(3, minmax(0, 1fr));
//           gap: 14px;
//           margin-bottom: 20px;
//         }
//         .menu-stat-card {
//           display: flex;
//           align-items: center;
//           gap: 13px;
//           padding: 18px;
//           border: 1px solid #F0E5DC;
//           border-radius: 14px;
//           background: #fff;
//         }
//         .menu-stat-icon {
//           display: grid;
//           width: 43px;
//           height: 43px;
//           flex-shrink: 0;
//           place-items: center;
//           border-radius: 13px;
//         }
//         .menu-orange {
//           background: #FFF1E4;
//           color: #D96510;
//         }
//         .menu-green {
//           background: #dcfce7;
//           color: #15803d;
//         }
//         .menu-purple {
//           background: #f3e8ff;
//           color: #7c3aed;
//         }
//         .menu-stat-card > div {
//           display: flex;
//           flex-direction: column;
//           gap: 6px;
//           min-width: 0;
//         }
//         .menu-stat-card small {
//           color: #777777;
//           font-size: 10px;
//         }
//         .menu-stat-card strong {
//           font-size: 21px;
//           font-weight: 800;
//         }
//         .menu-panel {
//           overflow: hidden;
//           border: 1px solid #F0E5DC;
//           border-radius: 16px;
//           background: #fff;
//         }
//         .menu-panel-heading {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 15px;
//           padding: 21px;
//         }
//         .menu-panel-heading h2 {
//           margin: 0 0 6px;
//           font-size: 15px;
//           font-weight: 800;
//         }
//         .menu-panel-heading p {
//           margin: 0;
//           color: #777777;
//           font-size: 11px;
//         }
//         .menu-manage-link {
//           display: inline-flex;
//           align-items: center;
//           gap: 6px;
//           color: #D96510;
//           text-decoration: none;
//           font-size: 10px;
//           font-weight: 800;
//           white-space: nowrap;
//         }
//         .menu-filters {
//           display: flex;
//           gap: 10px;
//           padding: 0 21px 18px;
//         }
//         .menu-search {
//           display: flex;
//           align-items: center;
//           gap: 9px;
//           flex: 1;
//           min-width: 150px;
//           padding: 0 12px;
//           border: 1px solid #E8DDD4;
//           border-radius: 9px;
//           color: #777777;
//         }
//         .menu-search input {
//           width: 100%;
//           min-width: 0;
//           height: 40px;
//           border: 0;
//           outline: none;
//           background: transparent;
//           color: #242424;
//           font: inherit;
//           font-size: 11px;
//         }
//         .menu-filters select {
//           min-width: 140px;
//           padding: 10px;
//           border: 1px solid #E8DDD4;
//           border-radius: 9px;
//           background: #fff;
//           color: #444444;
//           font: inherit;
//           font-size: 10px;
//         }
//         .menu-table-wrap {
//           width: 100%;
//           overflow-x: auto;
//         }
//         .menu-table {
//           width: 100%;
//           border-collapse: collapse;
//           text-align: left;
//           min-width: 980px;
//         }
//         .menu-table th {
//           padding: 13px 16px;
//           border-top: 1px solid #FFF8F2;
//           border-bottom: 1px solid #F0E5DC;
//           background: #FFFAF6;
//           color: #777777;
//           font-size: 9px;
//           font-weight: 800;
//           letter-spacing: 0.6px;
//           white-space: nowrap;
//         }
//         .menu-table td {
//           padding: 15px 16px;
//           border-bottom: 1px solid #FFF8F2;
//           color: #444444;
//           font-size: 11px;
//           vertical-align: middle;
//         }
//         .menu-table tbody tr:last-child td {
//           border-bottom: 0;
//         }
//         .menu-item-name {
//           display: flex;
//           align-items: center;
//           gap: 11px;
//           min-width: 200px;
//         }
//         .menu-item-thumbnail {
//           display: grid;
//           width: 39px;
//           height: 39px;
//           flex-shrink: 0;
//           place-items: center;
//           border-radius: 11px;
//           background: #FFF1E4;
//           color: #D96510;
//         }
//         .menu-item-name > div {
//           display: flex;
//           flex-direction: column;
//           gap: 5px;
//           min-width: 0;
//         }
//         .menu-item-name strong {
//           color: #242424;
//           font-size: 11px;
//         }
//         .menu-item-name small {
//           max-width: 260px;
//           overflow: hidden;
//           color: #777777;
//           font-size: 10px;
//           text-overflow: ellipsis;
//           white-space: nowrap;
//         }
//         .menu-category-chip {
//           display: inline-block;
//           padding: 6px 8px;
//           border-radius: 7px;
//           background: #FFF8F2;
//           color: #444444;
//           font-size: 10px;
//           white-space: nowrap;
//         }
//         .menu-price {
//           font-weight: 800;
//           white-space: nowrap;
//         }
//         .menu-discount {
//           display: block;
//           margin-top: 3px;
//           color: #16a34a;
//           font-size: 9px;
//           font-weight: 700;
//         }
//         .menu-availability {
//           display: inline-flex;
//           align-items: center;
//           gap: 6px;
//           padding: 7px 9px;
//           border: 0;
//           border-radius: 999px;
//           cursor: pointer;
//           font: inherit;
//           font-size: 9px;
//           font-weight: 800;
//           white-space: nowrap;
//         }
//         .menu-availability span {
//           width: 6px;
//           height: 6px;
//           border-radius: 50%;
//           background: currentColor;
//         }
//         .menu-available {
//           background: #dcfce7;
//           color: #166534;
//         }
//         .menu-unavailable {
//           background: #FFF8F2;
//           color: #666666;
//         }
//         .menu-actions {
//           display: flex;
//           gap: 6px;
//         }
//         .menu-action-button {
//           display: grid;
//           width: 31px;
//           height: 31px;
//           place-items: center;
//           border: 1px solid #F0E5DC;
//           border-radius: 8px;
//           background: #fff;
//           color: #666666;
//           cursor: pointer;
//         }
//         .menu-action-button:hover {
//           border-color: #fed7aa;
//           background: #FFFAF6;
//           color: #D96510;
//         }
//         .menu-action-delete:hover {
//           border-color: #fecaca;
//           background: #fef2f2;
//           color: #b91c1c;
//         }
//         .menu-empty {
//           display: flex;
//           min-height: 230px;
//           flex-direction: column;
//           align-items: center;
//           justify-content: center;
//           padding: 25px;
//           text-align: center;
//         }
//         .menu-empty-icon {
//           display: grid;
//           width: 56px;
//           height: 56px;
//           place-items: center;
//           border-radius: 17px;
//           background: #FFF1E4;
//           color: #D96510;
//         }
//         .menu-empty h3 {
//           margin: 15px 0 7px;
//           font-size: 14px;
//         }
//         .menu-empty p {
//           margin: 0 0 16px;
//           color: #777777;
//           font-size: 11px;
//           line-height: 1.7;
//         }
//         .menu-spinner {
//           width: 25px;
//           height: 25px;
//           border: 3px solid #ffedd5;
//           border-top-color: #F47B20;
//           border-radius: 50%;
//           animation: menu-spin 0.8s linear infinite;
//         }
//         .menu-modal-backdrop {
//           position: fixed;
//           inset: 0;
//           z-index: 100;
//           display: grid;
//           place-items: center;
//           overflow-y: auto;
//           padding: 20px;
//           background: rgba(41, 37, 36, 0.45);
//         }
//         .menu-modal {
//           width: 100%;
//           max-width: 560px;
//           max-height: calc(100vh - 40px);
//           overflow-y: auto;
//           border: 1px solid #F0E5DC;
//           border-radius: 18px;
//           background: #fff;
//           box-shadow: 0 25px 70px rgba(41, 37, 36, 0.18);
//         }
//         .menu-modal-header {
//           display: flex;
//           align-items: flex-start;
//           justify-content: space-between;
//           gap: 15px;
//           padding: 22px;
//           border-bottom: 1px solid #FFF8F2;
//         }
//         .menu-modal-header h2 {
//           margin: 0 0 7px;
//           font-size: 17px;
//           font-weight: 800;
//         }
//         .menu-modal-header p {
//           margin: 0;
//           color: #777777;
//           font-size: 11px;
//         }
//         .menu-modal-close {
//           display: grid;
//           width: 34px;
//           height: 34px;
//           flex-shrink: 0;
//           place-items: center;
//           border: 1px solid #F0E5DC;
//           border-radius: 9px;
//           background: #fff;
//           color: #666666;
//           cursor: pointer;
//         }
//         .menu-modal-body {
//           display: flex;
//           flex-direction: column;
//           gap: 17px;
//           padding: 22px;
//         }
//         .menu-modal-body > label:not(.menu-checkbox-row) {
//           display: flex;
//           flex-direction: column;
//           gap: 8px;
//           color: #444444;
//           font-size: 11px;
//           font-weight: 700;
//         }
//         .menu-modal-body label > span {
//           color: #D96510;
//         }
//         .menu-modal-body input:not([type="checkbox"]),
//         .menu-modal-body select,
//         .menu-modal-body textarea {
//           width: 100%;
//           min-height: 42px;
//           padding: 11px 12px;
//           border: 1px solid #E8DDD4;
//           border-radius: 9px;
//           outline: none;
//           background: #fff;
//           color: #242424;
//           font: inherit;
//           font-size: 11px;
//         }
//         .menu-modal-body textarea {
//           resize: vertical;
//           line-height: 1.7;
//         }
//         .menu-modal-body input:focus,
//         .menu-modal-body select:focus,
//         .menu-modal-body textarea:focus {
//           border-color: #F47B20;
//           box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
//         }
//         .menu-modal-body small {
//           color: #777777;
//           font-size: 10px;
//           font-weight: 400;
//         }
//         .menu-form-row {
//           display: grid;
//           grid-template-columns: 1fr 1fr;
//           gap: 12px;
//         }
//         .menu-form-row label {
//           display: flex;
//           flex-direction: column;
//           gap: 8px;
//           color: #444444;
//           font-size: 11px;
//           font-weight: 700;
//         }
//         .menu-form-notice {
//           padding: 11px;
//           border-radius: 9px;
//           background: #FFFAF6;
//           color: #9a3412;
//           font-size: 10px;
//           line-height: 1.7;
//         }
//         .menu-form-notice a {
//           color: #D96510;
//           font-weight: 800;
//         }
//         .menu-checkbox-row {
//           display: flex;
//           align-items: flex-start;
//           gap: 10px;
//           padding: 13px;
//           border: 1px solid #F0E5DC;
//           border-radius: 10px;
//           cursor: pointer;
//         }
//         .menu-checkbox-row input {
//           width: 16px;
//           height: 16px;
//           margin-top: 2px;
//           accent-color: #F47B20;
//         }
//         .menu-checkbox-row > span {
//           display: flex;
//           flex-direction: column;
//           gap: 5px;
//         }
//         .menu-checkbox-row strong {
//           color: #444444;
//           font-size: 11px;
//         }
//         .menu-checkbox-row small {
//           color: #777777;
//           font-size: 10px;
//           line-height: 1.6;
//         }
//         .menu-modal-footer {
//           display: flex;
//           justify-content: flex-end;
//           gap: 10px;
//           padding: 17px 22px;
//           border-top: 1px solid #FFF8F2;
//         }
//         .menu-cancel-button {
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
//         .menu-cancel-button:disabled {
//           opacity: 0.5;
//           cursor: not-allowed;
//         }
//         @keyframes menu-spin {
//           to {
//             transform: rotate(360deg);
//           }
//         }
//         @media (max-width: 800px) {
//           .menu-filters {
//             flex-wrap: wrap;
//           }
//           .menu-search {
//             flex-basis: 100%;
//           }
//           .menu-filters select {
//             flex: 1;
//             min-width: 130px;
//           }
//           .menu-form-row {
//             grid-template-columns: 1fr;
//           }
//         }
//         @media (max-width: 600px) {
//           .menu-header {
//             align-items: flex-start;
//             flex-direction: column;
//           }
//           .menu-header h1 {
//             font-size: 25px;
//           }
//           .menu-primary-button {
//             width: 100%;
//           }
//           .menu-stat-grid {
//             gap: 8px;
//           }
//           .menu-stat-card {
//             align-items: flex-start;
//             flex-direction: column;
//             gap: 10px;
//             padding: 12px;
//           }
//           .menu-stat-card strong {
//             font-size: 18px;
//           }
//           .menu-panel-heading {
//             align-items: flex-start;
//             flex-direction: column;
//             padding: 17px;
//           }
//           .menu-filters {
//             padding: 0 17px 16px;
//           }
//           .menu-modal-footer {
//             flex-direction: column-reverse;
//           }
//           .menu-modal-footer button {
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

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  Timestamp,
  updateDoc,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
import { db } from "@/lib/firebase/config";
import { useVendorCollection } from "@/hooks/useVendorCollection";
import {
  useCategoryNames,
  useModuleCategories,
} from "@/hooks/useModuleCategories";
import { usePricingConfig } from "@/hooks/usePricingConfig";
import ImageUploader from "@/components/catalog/ImageUploader";
import FoodItemExtras, {
  basePriceFromVariants,
  emptyFoodExtras,
  parseFoodExtras,
  serializeFoodExtras,
  validateFoodExtras,
  type FoodExtras,
} from "@/components/catalog/FoodItemExtras";
import PriceBreakdown from "@/components/catalog/PriceBreakdown";

type FoodType = "VEG" | "NON_VEG" | "EGG";

type MenuItem = {
  imageURLs: string[];
  preparationTimeMinutes: number;
  isBestseller: boolean;
  raw: Record<string, unknown>;
  id: string;
  applicationId: string;
  ownerUid: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName: string;
  mrp: number;
  sellingPrice: number;
  discountPercent: number;
  packingCharge: number;
  foodType: FoodType;
  isAvailable: boolean;
  createdAt?: unknown;
};

type MenuForm = {
  imageURLs: string[];
  extras: FoodExtras;
  availableDays: number[];
  availableFrom: string;
  availableTo: string;
  name: string;
  description: string;
  categoryId: string;
  mrp: string;
  sellingPrice: string;
  discountPercent: string;
  packingCharge: string;
  foodType: FoodType;
  isAvailable: boolean;
};

const emptyForm: MenuForm = {
  imageURLs: [],
  extras: emptyFoodExtras,
  availableDays: [] as number[],
  availableFrom: "",
  availableTo: "",
  name: "",
  description: "",
  categoryId: "",
  mrp: "",
  sellingPrice: "",
  discountPercent: "0",
  packingCharge: "0",
  foodType: "VEG",
  isAvailable: true,
};

function MenuIcon({
  name,
  size = 18,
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
    case "search":
      return (
        <svg {...common}>
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 5 5" />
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
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
  }
}

function formatRupee(value: number) {
  return `₹${Number(value || 0).toFixed(2)}`;
}

function mapMenuItem(itemDoc: QueryDocumentSnapshot<DocumentData>): MenuItem {
  const data = itemDoc.data();
  return {
    id: itemDoc.id,
    applicationId: String(data.applicationId ?? ""),
    ownerUid: String(data.ownerUid ?? ""),
    name: String(data.name ?? ""),
    description: String(data.description ?? ""),
    categoryId: String(data.categoryId ?? ""),
    categoryName: String(data.categoryName ?? ""),
    mrp: Number(data.mrpPaise != null ? Number(data.mrpPaise) / 100 : data.mrp ?? 0),
    sellingPrice: Number(
      data.sellingPricePaise != null
        ? Number(data.sellingPricePaise) / 100
        : data.pricePaise != null
          ? Number(data.pricePaise) / 100
          : data.sellingPrice ?? data.price ?? 0,
    ),
    discountPercent: Number(data.discountPercent ?? 0),
    packingCharge: Number(
      data.packingChargePaise != null ? Number(data.packingChargePaise) / 100 : data.packingCharge ?? 0,
    ),
    foodType: (data.foodType as FoodType) || "VEG",
    isAvailable: data.isAvailable !== false,
    imageURLs: Array.isArray(data.imageURLs)
      ? data.imageURLs.filter((url): url is string => typeof url === "string")
      : [],
    preparationTimeMinutes: Number(data.preparationTimeMinutes ?? 0),
    isBestseller: data.isBestseller === true,
    raw: data as Record<string, unknown>,
    createdAt: data.createdAt,
  };
}

export default function FoodMenuPage() {
  const { user, applicationId } = useVendorDashboard();

  const {
    items,
    loading,
    error: listError,
  } = useVendorCollection<MenuItem>({
    collectionName: "food_menu_items",
    ownerUid: user?.uid,
    applicationId,
    map: mapMenuItem,
  });

  const {
    categories,
    loading: categoriesLoading,
    error: categoryError,
  } = useModuleCategories("FOOD", user?.uid);

  const categoryNameOf = useCategoryNames(categories);

  const { config: pricingConfig, loading: pricingLoading } = usePricingConfig(
    applicationId,
    user?.uid,
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [availabilityFilter, setAvailabilityFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<MenuForm>(emptyForm);

  const pageError = error || listError || categoryError;

  const filteredItems = items.filter((item) => {
    const searchValue = search.trim().toLowerCase();

    const matchesSearch =
      !searchValue ||
      item.name.toLowerCase().includes(searchValue) ||
      item.description.toLowerCase().includes(searchValue) ||
      categoryNameOf(item.categoryId, item.categoryName).toLowerCase().includes(searchValue);

    const matchesCategory =
      categoryFilter === "ALL" || item.categoryId === categoryFilter;

    const matchesAvailability =
      availabilityFilter === "ALL" ||
      (availabilityFilter === "AVAILABLE" && item.isAvailable) ||
      (availabilityFilter === "UNAVAILABLE" && !item.isAvailable);

    return matchesSearch && matchesCategory && matchesAvailability;
  });

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setModalOpen(false);
  };

  const openCreateForm = () => {
    setError("");
    setSuccess("");
    setForm(emptyForm);
    setEditingId(null);
    setModalOpen(true);
  };

  const openEditForm = (item: MenuItem) => {
    setError("");
    setSuccess("");
    setEditingId(item.id);
    setForm({
      name: item.name,
      description: item.description,
      categoryId: item.categoryId,
      mrp: String(item.mrp),
      sellingPrice: String(item.sellingPrice),
      discountPercent: String(item.discountPercent),
      packingCharge: String(item.packingCharge),
      foodType: item.foodType,
      isAvailable: item.isAvailable,
      imageURLs: item.imageURLs,
      extras: parseFoodExtras(item.raw),
      availableDays: Array.isArray(item.raw.availableDays)
        ? (item.raw.availableDays as unknown[]).map(Number)
        : [],
      availableFrom: String(item.raw.availableFrom ?? ""),
      availableTo: String(item.raw.availableTo ?? ""),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user?.uid || !applicationId) return;

    setError("");
    setSuccess("");

    const name = form.name.trim();
    const description = form.description.trim();
    const mrp = Number(form.mrp);
    const sellingPrice = Number(form.sellingPrice);
    const discountPercent = Number(form.discountPercent || 0);
    const packingCharge = Number(form.packingCharge || 0);

    const selectedCategory = categories.find(
      (category) => category.id === form.categoryId
    );

    if (name.length < 2) {
      setError("Enter a menu item name with at least two characters.");
      return;
    }

    if (!Number.isFinite(mrp) || mrp <= 0) {
      setError("Enter a valid MRP greater than zero.");
      return;
    }

    if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) {
      setError("Enter a valid selling price greater than zero.");
      return;
    }

    if (
      !Number.isFinite(discountPercent) ||
      discountPercent < 0 ||
      discountPercent > 100
    ) {
      setError("Discount must be between 0 and 100.");
      return;
    }

    if (!Number.isFinite(packingCharge) || packingCharge < 0) {
      setError("Packing charge cannot be negative.");
      return;
    }

    if (Boolean(form.availableFrom) !== Boolean(form.availableTo)) {
      setError("Set both 'from' and 'until' times, or leave both blank.");
      return;
    }

    const extrasError = validateFoodExtras(form.extras);
    if (extrasError) {
      setError(extrasError);
      return;
    }

    const variantPrice = basePriceFromVariants(form.extras.variants);
    const finalMrp = variantPrice?.mrp ?? mrp;
    const finalSelling = variantPrice?.sellingPrice ?? sellingPrice;

    if (finalSelling > finalMrp) {
      setError("Selling price cannot be higher than MRP.");
      return;
    }

    if (!selectedCategory) {
      setError("Select a category before saving this item.");
      return;
    }

    if (selectedCategory.isActive === false) {
      setError("Select an active category.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        applicationId,
        ownerUid: user.uid,
        name,
        description,
        categoryId: selectedCategory.id,
        categoryName: selectedCategory.name,
        mrpPaise: Math.round(finalMrp * 100),
        sellingPricePaise: Math.round(finalSelling * 100),
        pricePaise: Math.round(finalSelling * 100),
        discountPercent: Math.round(discountPercent * 100) / 100,
        packingChargePaise: Math.round(packingCharge * 100),
        foodType: form.foodType,
        isAvailable: form.isAvailable,
        imageURLs: form.imageURLs,
        availableDays: form.availableDays,
        availableFrom: form.availableFrom,
        availableTo: form.availableTo,
        ...serializeFoodExtras(form.extras),
        // Keep legacy price field for older reads
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        const existingItem = items.find((item) => item.id === editingId);

        if (
          !existingItem ||
          existingItem.ownerUid !== user.uid ||
          existingItem.applicationId !== applicationId
        ) {
          throw new Error("You cannot edit this menu item.");
        }

        await updateDoc(doc(db, "food_menu_items", editingId), payload);
        setSuccess("Menu item updated successfully.");
      } else {
        await addDoc(collection(db, "food_menu_items"), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        setSuccess("Menu item added successfully.");
      }

      resetForm();
    } catch (caughtError) {
      console.error("Unable to save menu item:", caughtError);
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to save this menu item."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async (item: MenuItem) => {
    if (!user?.uid || !applicationId) return;

    setError("");
    setSuccess("");

    try {
      if (
        item.ownerUid !== user.uid ||
        item.applicationId !== applicationId
      ) {
        throw new Error("You cannot update this menu item.");
      }

      await updateDoc(doc(db, "food_menu_items", item.id), {
        isAvailable: !item.isAvailable,
        autoDisabled: false,
        unavailableUntil: null,
        updatedAt: serverTimestamp(),
      });

      setSuccess(
        item.isAvailable
          ? "Menu item marked unavailable."
          : "Menu item marked available."
      );
    } catch (caughtError) {
      console.error("Unable to update availability:", caughtError);
      setError("Unable to update item availability.");
    }
  };

    const snoozeUntilTomorrow = async (item: MenuItem) => {
    if (!user?.uid || !applicationId) return;

    setError("");
    setSuccess("");

    try {
      if (item.ownerUid !== user.uid || item.applicationId !== applicationId) {
        throw new Error("You cannot update this menu item.");
      }

      // Back on at 6 AM Indian time tomorrow.
      const ist = new Date(Date.now() + 5.5 * 3_600_000);
      const until =
        Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + 1, 6, 0, 0) - 5.5 * 3_600_000;

      await updateDoc(doc(db, "food_menu_items", item.id), {
        isAvailable: false,
        autoDisabled: false,
        unavailableUntil: Timestamp.fromMillis(until),
        updatedAt: serverTimestamp(),
      });
      setSuccess(`"${item.name}" is off until tomorrow morning.`);
    } catch {
      setError("Unable to update item availability.");
    }
  };

  const deleteItem = async (item: MenuItem) => {
    if (!user?.uid || !applicationId) return;

    const confirmed = window.confirm(
      `Delete "${item.name}" from your menu? This action cannot be undone.`
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      if (
        item.ownerUid !== user.uid ||
        item.applicationId !== applicationId
      ) {
        throw new Error("You cannot delete this menu item.");
      }

      await deleteDoc(doc(db, "food_menu_items", item.id));
      setSuccess("Menu item deleted.");
    } catch (caughtError) {
      console.error("Unable to delete menu item:", caughtError);
      setError("Unable to delete this menu item.");
    }
  };

  const availableCount = items.filter((item) => item.isAvailable).length;

  const foodTypeLabel = (type: FoodType) => {
    if (type === "NON_VEG") return "Non-veg";
    if (type === "EGG") return "Egg";
    return "Veg";
  };

  return (
    <div className="menu-page">
      <header className="menu-header">
        <div>
          <div className="menu-breadcrumb">
            <Link href="/food">Food</Link>
            <span>/</span>
            <strong>Menu Management</strong>
          </div>
          <h1>Menu Management</h1>
          <p>
            Create and manage food items with MRP, selling price, veg flag and
            packing charge. Customers only see available items.
          </p>
        </div>

        <button
          type="button"
          className="menu-primary-button"
          onClick={openCreateForm}
        >
          <MenuIcon name="plus" size={17} />
          Add menu item
        </button>
      </header>

      {pageError && (
        <div className="menu-alert menu-alert-error" role="alert">
          <span>{pageError}</span>
          <button type="button" onClick={() => setError("")}>
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="menu-alert menu-alert-success" role="status">
          <span>{success}</span>
          <button type="button" onClick={() => setSuccess("")}>
            ×
          </button>
        </div>
      )}

      <section className="menu-stat-grid">
        <article className="menu-stat-card">
          <span className="menu-stat-icon menu-orange">
            <MenuIcon name="food" size={21} />
          </span>
          <div>
            <small>Total menu items</small>
            <strong>{loading ? "—" : items.length}</strong>
          </div>
        </article>

        <article className="menu-stat-card">
          <span className="menu-stat-icon menu-green">
            <MenuIcon name="food" size={21} />
          </span>
          <div>
            <small>Available items</small>
            <strong>{loading ? "—" : availableCount}</strong>
          </div>
        </article>

        <article className="menu-stat-card">
          <span className="menu-stat-icon menu-purple">
            <MenuIcon name="food" size={21} />
          </span>
          <div>
            <small>Categories</small>
            <strong>{loading ? "—" : categories.length}</strong>
          </div>
        </article>
      </section>

      <section className="menu-panel">
        <div className="menu-panel-heading">
          <div>
            <h2>Your menu items</h2>
            <p>Search and filter the items saved to your menu.</p>
          </div>

          <Link href="/food/categories" className="menu-manage-link">
            View categories
            <MenuIcon name="arrow" size={15} />
          </Link>
        </div>

        <div className="menu-filters">
          <label className="menu-search">
            <MenuIcon name="search" size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search menu items..."
              aria-label="Search menu items"
            />
          </label>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter by category"
          >
            <option value="ALL">All categories</option>
            {categories.map((category) => (
              <option value={category.id} key={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            value={availabilityFilter}
            onChange={(event) => setAvailabilityFilter(event.target.value)}
            aria-label="Filter by availability"
          >
            <option value="ALL">All availability</option>
            <option value="AVAILABLE">Available</option>
            <option value="UNAVAILABLE">Unavailable</option>
          </select>
        </div>

        {loading ? (
          <div className="menu-empty">
            <div className="menu-spinner" />
            <p>Loading menu items...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="menu-empty">
            <span className="menu-empty-icon">
              <MenuIcon name="food" size={29} />
            </span>
            <h3>
              {items.length === 0
                ? "Your menu is empty"
                : "No matching menu items"}
            </h3>
            <p>
              {items.length === 0
                ? "Add your first food item to start building your menu."
                : "Try changing your search or filter selections."}
            </p>

            {items.length === 0 && (
              <button
                type="button"
                className="menu-primary-button"
                onClick={openCreateForm}
              >
                <MenuIcon name="plus" size={16} />
                Add your first item
              </button>
            )}
          </div>
        ) : (
          <div className="menu-table-wrap">
            <table className="menu-table">
              <thead>
                <tr>
                  <th>Menu item</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>MRP</th>
                  <th>Selling</th>
                  <th>Packing</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="menu-item-name">
                        <span className="menu-item-thumbnail">
                          {item.imageURLs[0] ? (
                            <img
                              src={item.imageURLs[0]}
                              alt=""
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                borderRadius: "inherit",
                              }}
                            />
                          ) : (
                            <MenuIcon name="food" size={19} />
                          )}
                        </span>
                        <div>
                          <strong>{item.name}</strong>
                          <small>
                            {item.description || "No description added"}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="menu-category-chip">
                        {categoryNameOf(item.categoryId, item.categoryName) || "Uncategorized"}
                      </span>
                    </td>
                    <td>
                      <span className="menu-category-chip">
                        {foodTypeLabel(item.foodType)}
                      </span>
                    </td>
                    <td className="menu-price">{formatRupee(item.mrp)}</td>
                    <td className="menu-price">
                      {formatRupee(item.sellingPrice)}
                      {item.discountPercent > 0 && (
                        <small className="menu-discount">
                          {item.discountPercent}% off
                        </small>
                      )}
                    </td>
                    <td className="menu-price">
                      {item.packingCharge > 0
                        ? formatRupee(item.packingCharge)
                        : "—"}
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`menu-availability ${
                          item.isAvailable
                            ? "menu-available"
                            : "menu-unavailable"
                        }`}
                        onClick={() => void toggleAvailability(item)}
                        aria-label={`Mark ${item.name} ${
                          item.isAvailable ? "unavailable" : "available"
                        }`}
                      >
                        <span />
                        {item.isAvailable ? "Available" : "Unavailable"}
                      </button>
                    </td>
                    <td>
                      <div className="menu-actions">
                        <button
                          type="button"
                          className="menu-action-button"
                          onClick={() => openEditForm(item)}
                          aria-label={`Edit ${item.name}`}
                        >
                          <MenuIcon name="edit" size={16} />
                        </button>
                        {item.isAvailable && (
                          <button
                            type="button"
                            className="menu-action-button"
                            style={{ width: "auto", padding: "0 8px", fontSize: 10 }}
                            onClick={() => void snoozeUntilTomorrow(item)}
                            title="Mark unavailable until tomorrow morning"
                          >
                            Out today
                          </button>
                        )}
                        <button
                          type="button"
                          className="menu-action-button menu-action-delete"
                          onClick={() => void deleteItem(item)}
                          aria-label={`Delete ${item.name}`}
                        >
                          <MenuIcon name="delete" size={16} />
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

      {modalOpen && (
        <div
          className="menu-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              resetForm();
            }
          }}
        >
          <section
            className="menu-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="menu-modal-title"
          >
            <div className="menu-modal-header">
              <div>
                <h2 id="menu-modal-title">
                  {editingId ? "Edit menu item" : "Add menu item"}
                </h2>
                <p>
                  MRP, selling price and veg/non-veg flag are required. Packing
                  charge is optional.
                </p>
              </div>

              <button
                type="button"
                className="menu-modal-close"
                onClick={resetForm}
                disabled={saving}
                aria-label="Close dialog"
              >
                <MenuIcon name="close" size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="menu-modal-body">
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
                    placeholder="e.g. Vegetable Biryani"
                    maxLength={120}
                    required
                    autoFocus
                  />
                </label>

                <label>
                  Category <span>*</span>
                  <select
                    value={form.categoryId}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        categoryId: event.target.value,
                      }))
                    }
                    required
                  >
                    <option value="">Select a category</option>
                    {categories
                      .filter((category) => category.isActive !== false)
                      .map((category) => (
                        <option value={category.id} key={category.id}>
                          {category.name}
                        </option>
                      ))}
                  </select>
                </label>

                {categories.length === 0 && (
                  <div className="menu-form-notice">
                    No categories available. Categories are managed by JuERP.
                    Please contact support if categories are missing.
                  </div>
                )}

                {user?.uid && (
                  <ImageUploader
                    value={form.imageURLs}
                    onChange={(imageURLs) =>
                      setForm((previous) => ({ ...previous, imageURLs }))
                    }
                    ownerUid={user.uid}
                    moduleId="FOOD"
                    disabled={saving}
                  />
                )}

                <FoodItemExtras
                  value={form.extras}
                  disabled={saving}
                  onChange={(extras) =>
                    setForm((previous) => ({ ...previous, extras }))
                  }
                />

                <div style={{ border: "1px solid #E8DDD4", borderRadius: 9, padding: 12 }}>
                  <strong style={{ fontSize: 11 }}>Show only at certain times (optional)</strong>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "8px 0" }}>
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((label, day) => (
                      <label key={label} style={{ display: "flex", gap: 4, fontSize: 11 }}>
                        <input
                          type="checkbox"
                          checked={form.availableDays.includes(day)}
                          onChange={(event) =>
                            setForm((previous) => ({
                              ...previous,
                              availableDays: event.target.checked
                                ? [...previous.availableDays, day]
                                : previous.availableDays.filter((d) => d !== day),
                            }))
                          }
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <label style={{ flex: 1, fontSize: 11 }}>
                      From
                      <input
                        type="time"
                        value={form.availableFrom}
                        onChange={(event) => setForm((previous) => ({ ...previous, availableFrom: event.target.value }))}
                      />
                    </label>
                    <label style={{ flex: 1, fontSize: 11 }}>
                      Until
                      <input
                        type="time"
                        value={form.availableTo}
                        onChange={(event) => setForm((previous) => ({ ...previous, availableTo: event.target.value }))}
                      />
                    </label>
                  </div>
                  <small>
                    Leave everything blank to show this item all day, every day. Overnight windows such as 22:00 to
                    02:00 are allowed.
                  </small>
                </div>

                <PriceBreakdown
                  sellingPrice={
                    basePriceFromVariants(form.extras.variants)?.sellingPrice ??
                    Number(form.sellingPrice)
                  }
                  packingCharge={Number(form.packingCharge) || 0}
                  config={pricingConfig}
                  loading={pricingLoading}
                />

                <div className="menu-form-row">
                  <label>
                    MRP (₹) <span>*</span>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.mrp}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          mrp: event.target.value,
                        }))
                      }
                      placeholder="e.g. 199.00"
                      required
                    />
                  </label>

                  <label>
                    Selling price (₹) <span>*</span>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.sellingPrice}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          sellingPrice: event.target.value,
                        }))
                      }
                      placeholder="e.g. 149.00"
                      required
                    />
                  </label>
                </div>

                <div className="menu-form-row">
                  <label>
                    Discount (%)
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={form.discountPercent}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          discountPercent: event.target.value,
                        }))
                      }
                      placeholder="0"
                    />
                  </label>

                  <label>
                    Packing charge (₹)
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.packingCharge}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          packingCharge: event.target.value,
                        }))
                      }
                      placeholder="0"
                    />
                  </label>
                </div>

                <label>
                  Food type <span>*</span>
                  <select
                    value={form.foodType}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        foodType: event.target.value as FoodType,
                      }))
                    }
                    required
                  >
                    <option value="VEG">Veg</option>
                    <option value="NON_VEG">Non-veg</option>
                    <option value="EGG">Egg</option>
                  </select>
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
                    placeholder="Describe the food item and its ingredients..."
                    rows={4}
                    maxLength={1000}
                  />
                  <small>{form.description.length}/1000 characters</small>
                </label>

                <label className="menu-checkbox-row">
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
                      Customers can order this item when the store is open.
                    </small>
                  </span>
                </label>
              </div>

              <div className="menu-modal-footer">
                <button
                  type="button"
                  className="menu-cancel-button"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="menu-primary-button"
                  disabled={
                    saving || categoriesLoading || categories.length === 0
                  }
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save changes"
                      : "Add menu item"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <style jsx>{`
        
.menu-page {
  max-width: 1500px;
  margin: 0 auto;
  color: #17243A;
  padding-bottom: 30px;
}

.menu-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 24px;
}

.menu-breadcrumb {
  display: flex;
  gap: 9px;
  margin-bottom: 12px;
  color: #78869A;
  font-size: 11px;
}

.menu-breadcrumb a {
  color: #F47719;
  text-decoration: none;
  font-weight: 700;
}

.menu-breadcrumb strong {
  color: #07152D;
}

.menu-header h1 {
  margin: 0 0 8px;
  color: #07152D;
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.7px;
}

.menu-header p {
  margin: 0;
  color: #78869A;
  font-size: 12px;
  line-height: 1.7;
  max-width: 620px;
}

.menu-primary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 42px;
  padding: 11px 17px;
  border: 0;
  border-radius: 9px;
  background: #F47719;
  color: #fff;
  cursor: pointer;
  text-decoration: none;
  font: inherit;
  font-size: 11px;
  font-weight: 800;
  white-space: nowrap;
  transition: background 0.2s, transform 0.2s;
}

.menu-primary-button:hover {
  background: #DB620B;
  transform: translateY(-1px);
}

.menu-primary-button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
  transform: none;
}

.menu-alert {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  margin-bottom: 16px;
  border: 1px solid;
  border-radius: 10px;
  font-size: 11px;
  line-height: 1.7;
}

.menu-alert button {
  border: 0;
  background: transparent;
  cursor: pointer;
  font-size: 19px;
}

.menu-alert-error {
  border-color: #FECACA;
  background: #FEF2F2;
  color: #991B1B;
}

.menu-alert-success {
  border-color: #BBF7D0;
  background: #F0FDF4;
  color: #166534;
}

.menu-stat-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 22px;
}

.menu-stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 19px;
  border: 1px solid #E5EAF1;
  border-radius: 13px;
  background: #FFFFFF;
  box-shadow: 0 3px 12px rgba(7, 21, 45, 0.04);
  transition: transform 0.2s, box-shadow 0.2s;
}

.menu-stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 7px 18px rgba(7, 21, 45, 0.08);
}

.menu-stat-icon {
  display: grid;
  width: 45px;
  height: 45px;
  flex-shrink: 0;
  place-items: center;
  border-radius: 12px;
}

.menu-orange {
  background: #FFF0E4;
  color: #F47719;
}

.menu-green {
  background: #E7F8EF;
  color: #16834A;
}

.menu-purple {
  background: #EEF0FF;
  color: #6254C7;
}

.menu-stat-card > div {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.menu-stat-card small {
  color: #78869A;
  font-size: 10px;
  font-weight: 600;
}

.menu-stat-card strong {
  color: #07152D;
  font-size: 23px;
  font-weight: 800;
}

.menu-panel {
  overflow: hidden;
  border: 1px solid #E5EAF1;
  border-radius: 15px;
  background: #FFFFFF;
  box-shadow: 0 4px 16px rgba(7, 21, 45, 0.04);
}

.menu-panel-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 22px;
}

.menu-panel-heading h2 {
  margin: 0 0 6px;
  color: #07152D;
  font-size: 16px;
  font-weight: 800;
}

.menu-panel-heading p {
  margin: 0;
  color: #78869A;
  font-size: 11px;
}

.menu-manage-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #F47719;
  text-decoration: none;
  font-size: 10px;
  font-weight: 800;
  white-space: nowrap;
}

.menu-manage-link:hover {
  color: #DB620B;
}

.menu-filters {
  display: flex;
  gap: 10px;
  padding: 0 22px 18px;
}

.menu-search {
  display: flex;
  align-items: center;
  gap: 9px;
  flex: 1;
  min-width: 150px;
  padding: 0 12px;
  border: 1px solid #DDE4ED;
  border-radius: 9px;
  color: #78869A;
  background: #FFFFFF;
}

.menu-search:focus-within {
  border-color: #F47719;
  box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.09);
}

.menu-search input {
  width: 100%;
  min-width: 0;
  height: 41px;
  border: 0;
  outline: none;
  background: transparent;
  color: #07152D;
  font: inherit;
  font-size: 11px;
}

.menu-filters select {
  min-width: 145px;
  padding: 10px 12px;
  border: 1px solid #DDE4ED;
  border-radius: 9px;
  background: #FFFFFF;
  color: #34445A;
  font: inherit;
  font-size: 10px;
  outline: none;
}

.menu-filters select:focus {
  border-color: #F47719;
}

.menu-table-wrap {
  width: 100%;
  overflow-x: auto;
}

.menu-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  min-width: 980px;
}

.menu-table th {
  padding: 14px 16px;
  border-top: 1px solid #E9EDF3;
  border-bottom: 1px solid #E5EAF1;
  background: #F5F7FA;
  color: #65748A;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.5px;
  white-space: nowrap;
  text-transform: uppercase;
}

.menu-table td {
  padding: 15px 16px;
  border-bottom: 1px solid #EDF0F4;
  color: #34445A;
  font-size: 11px;
  vertical-align: middle;
}

.menu-table tbody tr:hover {
  background: #FAFBFD;
}

.menu-table tbody tr:last-child td {
  border-bottom: 0;
}

.menu-item-name {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 200px;
}

.menu-item-thumbnail {
  display: grid;
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  place-items: center;
  border-radius: 10px;
  background: #FFF0E4;
  color: #F47719;
  overflow: hidden;
}

.menu-item-name > div {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.menu-item-name strong {
  color: #07152D;
  font-size: 11px;
  font-weight: 750;
}

.menu-item-name small {
  max-width: 260px;
  overflow: hidden;
  color: #8290A3;
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.menu-category-chip {
  display: inline-block;
  padding: 6px 9px;
  border-radius: 7px;
  background: #F0F3F8;
  color: #34445A;
  font-size: 10px;
  font-weight: 650;
  white-space: nowrap;
}

.menu-price {
  color: #07152D !important;
  font-weight: 800;
  white-space: nowrap;
}

.menu-discount {
  display: block;
  margin-top: 3px;
  color: #16834A;
  font-size: 9px;
  font-weight: 700;
}

.menu-availability {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px;
  border: 0;
  border-radius: 999px;
  cursor: pointer;
  font: inherit;
  font-size: 9px;
  font-weight: 800;
  white-space: nowrap;
}

.menu-availability span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.menu-available {
  background: #E7F8EF;
  color: #16834A;
}

.menu-unavailable {
  background: #EEF1F5;
  color: #64748B;
}

.menu-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.menu-action-button {
  display: grid;
  min-width: 32px;
  height: 32px;
  place-items: center;
  padding: 0 8px;
  border: 1px solid #E1E7EF;
  border-radius: 8px;
  background: #FFFFFF;
  color: #64748B;
  cursor: pointer;
  font: inherit;
  transition: all 0.2s;
}

.menu-action-button:hover {
  border-color: #F47719;
  background: #FFF5ED;
  color: #F47719;
}

.menu-action-delete:hover {
  border-color: #FECACA;
  background: #FEF2F2;
  color: #B91C1C;
}

.menu-empty {
  display: flex;
  min-height: 250px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 25px;
  text-align: center;
}

.menu-empty-icon {
  display: grid;
  width: 58px;
  height: 58px;
  place-items: center;
  border-radius: 16px;
  background: #FFF0E4;
  color: #F47719;
}

.menu-empty h3 {
  margin: 15px 0 7px;
  color: #07152D;
  font-size: 15px;
}

.menu-empty p {
  margin: 0 0 17px;
  color: #78869A;
  font-size: 11px;
  line-height: 1.7;
}

.menu-spinner {
  width: 27px;
  height: 27px;
  border: 3px solid #FFE3D0;
  border-top-color: #F47719;
  border-radius: 50%;
  animation: menu-spin 0.8s linear infinite;
}

.menu-modal-backdrop {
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

.menu-modal {
  width: 100%;
  max-width: 580px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  border: 1px solid #E5EAF1;
  border-radius: 16px;
  background: #FFFFFF;
  box-shadow: 0 25px 70px rgba(7, 21, 45, 0.25);
}

.menu-modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 15px;
  padding: 22px;
  border-bottom: 1px solid #E9EDF3;
  background: #F8FAFC;
}

.menu-modal-header h2 {
  margin: 0 0 7px;
  color: #07152D;
  font-size: 18px;
  font-weight: 800;
}

.menu-modal-header p {
  margin: 0;
  color: #78869A;
  font-size: 11px;
  line-height: 1.6;
}

.menu-modal-close {
  display: grid;
  width: 35px;
  height: 35px;
  flex-shrink: 0;
  place-items: center;
  border: 1px solid #E1E7EF;
  border-radius: 9px;
  background: #FFFFFF;
  color: #64748B;
  cursor: pointer;
}

.menu-modal-close:hover {
  background: #FFF0E4;
  color: #F47719;
}

.menu-modal-body {
  display: flex;
  flex-direction: column;
  gap: 17px;
  padding: 22px;
}

.menu-modal-body > label:not(.menu-checkbox-row) {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: #34445A;
  font-size: 11px;
  font-weight: 700;
}

.menu-modal-body label > span {
  color: #F47719;
}

.menu-modal-body input:not([type="checkbox"]),
.menu-modal-body select,
.menu-modal-body textarea {
  width: 100%;
  min-height: 42px;
  padding: 11px 12px;
  border: 1px solid #DDE4ED;
  border-radius: 9px;
  outline: none;
  background: #FFFFFF;
  color: #07152D;
  font: inherit;
  font-size: 11px;
  box-sizing: border-box;
}

.menu-modal-body textarea {
  resize: vertical;
  line-height: 1.7;
}

.menu-modal-body input:focus,
.menu-modal-body select:focus,
.menu-modal-body textarea:focus {
  border-color: #F47719;
  box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.10);
}

.menu-modal-body small {
  color: #78869A;
  font-size: 10px;
  font-weight: 400;
}

.menu-form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.menu-form-row label {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: #34445A;
  font-size: 11px;
  font-weight: 700;
}

.menu-form-notice {
  padding: 12px;
  border: 1px solid #FED7AA;
  border-radius: 9px;
  background: #FFF7ED;
  color: #9A3412;
  font-size: 10px;
  line-height: 1.7;
}

.menu-form-notice a {
  color: #F47719;
  font-weight: 800;
}

.menu-checkbox-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 14px;
  border: 1px solid #E5EAF1;
  border-radius: 10px;
  cursor: pointer;
}

.menu-checkbox-row input {
  width: 16px;
  height: 16px;
  margin-top: 2px;
  accent-color: #F47719;
}

.menu-checkbox-row > span {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.menu-checkbox-row strong {
  color: #07152D;
  font-size: 11px;
}

.menu-checkbox-row small {
  color: #78869A;
  font-size: 10px;
  line-height: 1.6;
}

.menu-modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 17px 22px;
  border-top: 1px solid #E9EDF3;
  background: #F8FAFC;
}

.menu-cancel-button {
  min-height: 41px;
  padding: 10px 16px;
  border: 1px solid #DDE4ED;
  border-radius: 9px;
  background: #FFFFFF;
  color: #34445A;
  cursor: pointer;
  font: inherit;
  font-size: 11px;
  font-weight: 700;
}

.menu-cancel-button:hover {
  background: #F0F3F8;
}

.menu-cancel-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@keyframes menu-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 900px) {
  .menu-filters {
    flex-wrap: wrap;
  }

  .menu-search {
    flex-basis: 100%;
  }

  .menu-filters select {
    flex: 1;
    min-width: 130px;
  }
}

@media (max-width: 600px) {
  .menu-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .menu-header h1 {
    font-size: 24px;
  }

  .menu-primary-button {
    width: 100%;
  }

  .menu-stat-grid {
    gap: 9px;
  }

  .menu-stat-card {
    align-items: flex-start;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
  }

  .menu-stat-icon {
    width: 38px;
    height: 38px;
  }

  .menu-stat-card strong {
    font-size: 18px;
  }

  .menu-panel-heading {
    align-items: flex-start;
    flex-direction: column;
    padding: 17px;
  }

  .menu-filters {
    padding: 0 17px 16px;
  }

  .menu-form-row {
    grid-template-columns: 1fr;
  }

  .menu-modal-backdrop {
    padding: 10px;
  }

  .menu-modal {
    max-height: calc(100vh - 20px);
  }

  .menu-modal-header,
  .menu-modal-body {
    padding: 17px;
  }

  .menu-modal-footer {
    flex-direction: column-reverse;
    padding: 15px 17px;
  }

  .menu-modal-footer button {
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