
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

// type Category = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   name: string;
//   description: string;
//   sortOrder: number;
//   isActive: boolean;
// };

// type CategoryForm = {
//   name: string;
//   description: string;
//   sortOrder: string;
// };

// const initialForm: CategoryForm = {
//   name: "",
//   description: "",
//   sortOrder: "0",
// };

// function CategoryIcon({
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
//     case "grid":
//       return <svg {...common}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>;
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
//     case "arrow":
//       return <svg {...common}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
//     default:
//       return <svg {...common}><circle cx="12" cy="12" r="9" /></svg>;
//   }
// }

// export default function FoodCategoriesPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [categories, setCategories] = useState<Category[]>([]);
//   const [menuCategoryIds, setMenuCategoryIds] = useState<string[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [search, setSearch] = useState("");
//   const [statusFilter, setStatusFilter] = useState("ALL");
//   const [modalOpen, setModalOpen] = useState(false);
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [form, setForm] = useState<CategoryForm>(initialForm);

//   const loadCategories = useCallback(async () => {
//     setLoading(true);
//     setError("");

//     try {
//       const categoryQuery = query(
//         collection(db, "food_categories"),
//         where("applicationId", "==", applicationId),
//         where("ownerUid", "==", user.uid)
//       );

//       const menuQuery = query(
//         collection(db, "food_menu_items"),
//         where("applicationId", "==", applicationId),
//         where("ownerUid", "==", user.uid)
//       );

//       const [categorySnapshot, menuSnapshot] = await Promise.all([
//         getDocs(categoryQuery),
//         getDocs(menuQuery),
//       ]);

//       setCategories(
//         categorySnapshot.docs.map((categoryDoc) => ({
//           id: categoryDoc.id,
//           ...(categoryDoc.data() as Omit<Category, "id">),
//         }))
//       );

//       setMenuCategoryIds(
//         menuSnapshot.docs
//           .map((menuDoc) => String(menuDoc.data().categoryId ?? ""))
//           .filter(Boolean)
//       );
//     } catch (caughtError) {
//       console.error("Unable to load categories:", caughtError);
//       setError("Unable to load categories. Check your Firestore rules and indexes.");
//     } finally {
//       setLoading(false);
//     }
//   }, [applicationId, user.uid]);

//   useEffect(() => {
//     void loadCategories();
//   }, [loadCategories]);

//   const filteredCategories = categories
//     .filter((category) => {
//       const term = search.trim().toLowerCase();

//       const matchesSearch =
//         !term ||
//         category.name.toLowerCase().includes(term) ||
//         category.description.toLowerCase().includes(term);

//       const matchesStatus =
//         statusFilter === "ALL" ||
//         (statusFilter === "ACTIVE" && category.isActive) ||
//         (statusFilter === "INACTIVE" && !category.isActive);

//       return matchesSearch && matchesStatus;
//     })
//     .sort((a, b) => a.sortOrder - b.sortOrder);

//   const resetForm = () => {
//     setForm(initialForm);
//     setEditingId(null);
//     setModalOpen(false);
//   };

//   const openCreate = () => {
//     setError("");
//     setSuccess("");
//     setForm(initialForm);
//     setEditingId(null);
//     setModalOpen(true);
//   };

//   const openEdit = (category: Category) => {
//     setError("");
//     setSuccess("");
//     setEditingId(category.id);
//     setForm({
//       name: category.name,
//       description: category.description,
//       sortOrder: String(category.sortOrder ?? 0),
//     });
//     setModalOpen(true);
//   };

//   const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
//     event.preventDefault();
//     setError("");
//     setSuccess("");

//     const name = form.name.trim();
//     const description = form.description.trim();
//     const sortOrder = Number(form.sortOrder);

//     if (name.length < 2) {
//       setError("Category name must contain at least two characters.");
//       return;
//     }

//     if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 9999) {
//       setError("Sort order must be a whole number between 0 and 9999.");
//       return;
//     }

//     const duplicate = categories.some(
//       (category) =>
//         category.id !== editingId &&
//         category.name.trim().toLowerCase() === name.toLowerCase()
//     );

//     if (duplicate) {
//       setError("A category with this name already exists.");
//       return;
//     }

//     setSaving(true);

//     try {
//       const payload = {
//         applicationId,
//         ownerUid: user.uid,
//         name,
//         description,
//         sortOrder,
//         updatedAt: serverTimestamp(),
//       };

//       if (editingId) {
//         const current = categories.find(
//           (category) => category.id === editingId
//         );

//         if (
//           !current ||
//           current.ownerUid !== user.uid ||
//           current.applicationId !== applicationId
//         ) {
//           throw new Error("You cannot edit this category.");
//         }

//         await updateDoc(
//           doc(db, "food_categories", editingId),
//           payload
//         );

//         setSuccess("Category updated successfully.");
//       } else {
//         await addDoc(collection(db, "food_categories"), {
//           ...payload,
//           isActive: true,
//           createdAt: serverTimestamp(),
//         });

//         setSuccess("Category created successfully.");
//       }

//       resetForm();
//       await loadCategories();
//     } catch (caughtError) {
//       console.error("Unable to save category:", caughtError);
//       setError(
//         caughtError instanceof Error
//           ? caughtError.message
//           : "Unable to save this category."
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   const toggleStatus = async (category: Category) => {
//     setError("");
//     setSuccess("");

//     try {
//       if (
//         category.ownerUid !== user.uid ||
//         category.applicationId !== applicationId
//       ) {
//         throw new Error("You cannot update this category.");
//       }

//       await updateDoc(doc(db, "food_categories", category.id), {
//         isActive: !category.isActive,
//         updatedAt: serverTimestamp(),
//       });

//       setCategories((previous) =>
//         previous.map((item) =>
//           item.id === category.id
//             ? { ...item, isActive: !item.isActive }
//             : item
//         )
//       );

//       setSuccess(
//         category.isActive
//           ? "Category deactivated."
//           : "Category activated."
//       );
//     } catch (caughtError) {
//       console.error("Unable to update category status:", caughtError);
//       setError("Unable to change category status.");
//     }
//   };

//   const removeCategory = async (category: Category) => {
//     const hasMenuItems = menuCategoryIds.includes(category.id);

//     if (hasMenuItems) {
//       setError(
//         `The category "${category.name}" is assigned to menu items. Reassign or delete those items first.`
//       );
//       return;
//     }

//     if (
//       !window.confirm(
//         `Delete the category "${category.name}"? This action cannot be undone.`
//       )
//     ) {
//       return;
//     }

//     setError("");
//     setSuccess("");

//     try {
//       if (
//         category.ownerUid !== user.uid ||
//         category.applicationId !== applicationId
//       ) {
//         throw new Error("You cannot delete this category.");
//       }

//       await deleteDoc(doc(db, "food_categories", category.id));

//       setCategories((previous) =>
//         previous.filter((item) => item.id !== category.id)
//       );

//       setSuccess("Category deleted successfully.");
//     } catch (caughtError) {
//       console.error("Unable to delete category:", caughtError);
//       setError("Unable to delete this category.");
//     }
//   };

//   return (
//     <div className="categories-page">
//       <header className="categories-header">
//         <div>
//           <div className="categories-breadcrumb">
//             <Link href="/food">Food</Link>
//             <span>/</span>
//             <strong>Categories</strong>
//           </div>
//           <h1>Menu Categories</h1>
//           <p>Organize your food menu into clear categories.</p>
//         </div>

//         <button
//           type="button"
//           className="categories-primary-button"
//           onClick={openCreate}
//         >
//           <CategoryIcon name="plus" />
//           Add category
//         </button>
//       </header>

//       {error && (
//         <div className="categories-alert categories-error" role="alert">
//           <span>{error}</span>
//           <button type="button" onClick={() => setError("")}>×</button>
//         </div>
//       )}

//       {success && (
//         <div className="categories-alert categories-success" role="status">
//           <span>{success}</span>
//           <button type="button" onClick={() => setSuccess("")}>×</button>
//         </div>
//       )}

//       <section className="categories-summary-grid">
//         <article>
//           <span className="categories-summary-icon">
//             <CategoryIcon name="grid" size={21} />
//           </span>
//           <div>
//             <small>Total categories</small>
//             <strong>{loading ? "—" : categories.length}</strong>
//           </div>
//         </article>

//         <article>
//           <span className="categories-summary-icon categories-summary-green">
//             <CategoryIcon name="check" size={21} />
//           </span>
//           <div>
//             <small>Active categories</small>
//             <strong>
//               {loading
//                 ? "—"
//                 : categories.filter((item) => item.isActive).length}
//             </strong>
//           </div>
//         </article>

//         <article>
//           <span className="categories-summary-icon categories-summary-purple">
//             <CategoryIcon name="grid" size={21} />
//           </span>
//           <div>
//             <small>Menu items assigned</small>
//             <strong>{loading ? "—" : menuCategoryIds.length}</strong>
//           </div>
//         </article>
//       </section>

//       <section className="categories-panel">
//         <div className="categories-panel-heading">
//           <div>
//             <h2>Your categories</h2>
//             <p>Set the display order and manage category availability.</p>
//           </div>
//           <Link href="/food/menu">
//             Open menu
//             <CategoryIcon name="arrow" size={15} />
//           </Link>
//         </div>

//         <div className="categories-filters">
//           <input
//             value={search}
//             onChange={(event) => setSearch(event.target.value)}
//             placeholder="Search categories..."
//             aria-label="Search categories"
//           />

//           <select
//             value={statusFilter}
//             onChange={(event) => setStatusFilter(event.target.value)}
//             aria-label="Filter category status"
//           >
//             <option value="ALL">All statuses</option>
//             <option value="ACTIVE">Active</option>
//             <option value="INACTIVE">Inactive</option>
//           </select>
//         </div>

//         {loading ? (
//           <div className="categories-empty">
//             <div className="categories-spinner" />
//             <p>Loading categories...</p>
//           </div>
//         ) : filteredCategories.length === 0 ? (
//           <div className="categories-empty">
//             <span className="categories-empty-icon">
//               <CategoryIcon name="grid" size={27} />
//             </span>
//             <h3>
//               {categories.length === 0
//                 ? "No categories yet"
//                 : "No matching categories"}
//             </h3>
//             <p>
//               {categories.length === 0
//                 ? "Create your first category, such as Starters, Main Course, or Beverages."
//                 : "Try another search or status filter."}
//             </p>
//             {categories.length === 0 && (
//               <button
//                 type="button"
//                 className="categories-primary-button"
//                 onClick={openCreate}
//               >
//                 <CategoryIcon name="plus" />
//                 Create category
//               </button>
//             )}
//           </div>
//         ) : (
//           <div className="categories-table-wrap">
//             <table className="categories-table">
//               <thead>
//                 <tr>
//                   <th>Category</th>
//                   <th>Sort order</th>
//                   <th>Menu items</th>
//                   <th>Status</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredCategories.map((category) => (
//                   <tr key={category.id}>
//                     <td>
//                       <div className="categories-name-cell">
//                         <span className="categories-row-icon">
//                           <CategoryIcon name="grid" size={19} />
//                         </span>
//                         <div>
//                           <strong>{category.name}</strong>
//                           <small>
//                             {category.description || "No description"}
//                           </small>
//                         </div>
//                       </div>
//                     </td>
//                     <td>{category.sortOrder}</td>
//                     <td>
//                       {menuCategoryIds.filter(
//                         (id) => id === category.id
//                       ).length}
//                     </td>
//                     <td>
//                       <span
//                         className={`categories-status ${
//                           category.isActive
//                             ? "categories-status-active"
//                             : "categories-status-inactive"
//                         }`}
//                       >
//                         <span />
//                         {category.isActive ? "Active" : "Inactive"}
//                       </span>
//                     </td>
//                     <td>
//                       <div className="categories-actions">
//                         <button
//                           type="button"
//                           onClick={() => openEdit(category)}
//                           aria-label={`Edit ${category.name}`}
//                           title="Edit category"
//                         >
//                           <CategoryIcon name="edit" size={16} />
//                         </button>
//                         <button
//                           type="button"
//                           onClick={() => void toggleStatus(category)}
//                           title={category.isActive ? "Deactivate" : "Activate"}
//                         >
//                           {category.isActive ? "Disable" : "Enable"}
//                         </button>
//                         <button
//                           type="button"
//                           className="categories-delete"
//                           onClick={() => void removeCategory(category)}
//                           aria-label={`Delete ${category.name}`}
//                           title="Delete category"
//                         >
//                           <CategoryIcon name="delete" size={16} />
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
//           className="categories-modal-backdrop"
//           role="presentation"
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget && !saving) {
//               resetForm();
//             }
//           }}
//         >
//           <section
//             className="categories-modal"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="categories-modal-title"
//           >
//             <div className="categories-modal-header">
//               <div>
//                 <h2 id="categories-modal-title">
//                   {editingId ? "Edit category" : "Create category"}
//                 </h2>
//                 <p>Set the category details for your menu.</p>
//               </div>
//               <button
//                 type="button"
//                 onClick={resetForm}
//                 disabled={saving}
//                 aria-label="Close dialog"
//               >
//                 <CategoryIcon name="close" />
//               </button>
//             </div>

//             <form onSubmit={handleSubmit}>
//               <div className="categories-modal-body">
//                 <label>
//                   Category name <span>*</span>
//                   <input
//                     value={form.name}
//                     onChange={(event) =>
//                       setForm((previous) => ({
//                         ...previous,
//                         name: event.target.value,
//                       }))
//                     }
//                     placeholder="e.g. Main Course"
//                     maxLength={80}
//                     required
//                     autoFocus
//                   />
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
//                     placeholder="Describe the category..."
//                     rows={3}
//                     maxLength={500}
//                   />
//                 </label>

//                 <label>
//                   Display order
//                   <input
//                     type="number"
//                     min="0"
//                     max="9999"
//                     step="1"
//                     value={form.sortOrder}
//                     onChange={(event) =>
//                       setForm((previous) => ({
//                         ...previous,
//                         sortOrder: event.target.value,
//                       }))
//                     }
//                     required
//                   />
//                   <small>Lower numbers appear first.</small>
//                 </label>
//               </div>

//               <div className="categories-modal-footer">
//                 <button
//                   type="button"
//                   className="categories-cancel"
//                   onClick={resetForm}
//                   disabled={saving}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   className="categories-primary-button"
//                   disabled={saving}
//                 >
//                   {saving
//                     ? "Saving..."
//                     : editingId
//                       ? "Save changes"
//                       : "Create category"}
//                 </button>
//               </div>
//             </form>
//           </section>
//         </div>
//       )}

//       <style jsx>{`
//         .categories-page { max-width: 1500px; margin: 0 auto; color: #242424; }
//         .categories-header { display: flex; align-items: flex-end; justify-content: space-between; gap: 18px; margin-bottom: 24px; }
//         .categories-breadcrumb { display: flex; gap: 9px; margin-bottom: 12px; color: #777777; font-size: 11px; }
//         .categories-breadcrumb a { color: inherit; text-decoration: none; }
//         .categories-breadcrumb strong { color: #444444; }
//         .categories-header h1 { margin: 0 0 8px; font-size: 28px; font-weight: 800; letter-spacing: -.7px; }
//         .categories-header p { margin: 0; color: #777777; font-size: 12px; line-height: 1.7; }
//         .categories-primary-button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 41px; padding: 11px 15px; border: 0; border-radius: 10px; background: #F47B20; color: #fff; cursor: pointer; font: inherit; font-size: 11px; font-weight: 800; white-space: nowrap; }
//         .categories-primary-button:hover { background: #D96510; }
//         .categories-primary-button:disabled { opacity: .6; cursor: not-allowed; }
//         .categories-alert { display: flex; justify-content: space-between; gap: 12px; padding: 12px 14px; margin-bottom: 15px; border: 1px solid; border-radius: 10px; font-size: 11px; line-height: 1.7; }
//         .categories-alert button { border: 0; background: transparent; cursor: pointer; font-size: 19px; }
//         .categories-error { border-color: #fecaca; background: #fef2f2; color: #991b1b; }
//         .categories-success { border-color: #bbf7d0; background: #f0fdf4; color: #166534; }
//         .categories-summary-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 14px; margin-bottom: 20px; }
//         .categories-summary-grid article { display: flex; align-items: center; gap: 13px; padding: 17px; border: 1px solid #F0E5DC; border-radius: 14px; background: #fff; }
//         .categories-summary-icon { display: grid; width: 43px; height: 43px; flex-shrink: 0; place-items: center; border-radius: 13px; background: #FFF1E4; color: #D96510; }
//         .categories-summary-green { background: #dcfce7; color: #15803d; }
//         .categories-summary-purple { background: #f3e8ff; color: #7c3aed; }
//         .categories-summary-grid article > div { display: flex; flex-direction: column; gap: 6px; }
//         .categories-summary-grid small { color: #777777; font-size: 10px; }
//         .categories-summary-grid strong { font-size: 21px; font-weight: 800; }
//         .categories-panel { overflow: hidden; border: 1px solid #F0E5DC; border-radius: 16px; background: #fff; }
//         .categories-panel-heading { display: flex; align-items: center; justify-content: space-between; gap: 15px; padding: 21px; }
//         .categories-panel-heading h2 { margin: 0 0 6px; font-size: 15px; font-weight: 800; }
//         .categories-panel-heading p { margin: 0; color: #777777; font-size: 11px; }
//         .categories-panel-heading a { display: inline-flex; align-items: center; gap: 6px; color: #D96510; text-decoration: none; font-size: 10px; font-weight: 800; white-space: nowrap; }
//         .categories-filters { display: flex; gap: 10px; padding: 0 21px 18px; }
//         .categories-filters input { flex: 1; min-width: 0; height: 41px; padding: 10px 12px; border: 1px solid #E8DDD4; border-radius: 9px; outline: none; font: inherit; font-size: 11px; }
//         .categories-filters select { min-width: 150px; padding: 10px; border: 1px solid #E8DDD4; border-radius: 9px; background: #fff; color: #444444; font: inherit; font-size: 10px; }
//         .categories-filters input:focus, .categories-filters select:focus { border-color: #F47B20; box-shadow: 0 0 0 3px rgba(249,115,22,.08); }
//         .categories-table-wrap { overflow-x: auto; }
//         .categories-table { width: 100%; border-collapse: collapse; text-align: left; }
//         .categories-table th { padding: 13px 16px; border-top: 1px solid #FFF8F2; border-bottom: 1px solid #F0E5DC; background: #FFFAF6; color: #777777; font-size: 9px; font-weight: 800; white-space: nowrap; }
//         .categories-table td { padding: 15px 16px; border-bottom: 1px solid #FFF8F2; color: #444444; font-size: 11px; vertical-align: middle; }
//         .categories-table tbody tr:last-child td { border-bottom: 0; }
//         .categories-name-cell { display: flex; align-items: center; gap: 10px; min-width: 200px; }
//         .categories-row-icon { display: grid; width: 39px; height: 39px; flex-shrink: 0; place-items: center; border-radius: 11px; background: #FFF1E4; color: #D96510; }
//         .categories-name-cell > div { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
//         .categories-name-cell strong { color: #242424; font-size: 11px; }
//         .categories-name-cell small { max-width: 260px; overflow: hidden; color: #777777; font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
//         .categories-status { display: inline-flex; align-items: center; gap: 6px; padding: 7px 9px; border-radius: 999px; font-size: 9px; font-weight: 800; white-space: nowrap; }
//         .categories-status > span { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
//         .categories-status-active { background: #dcfce7; color: #166534; }
//         .categories-status-inactive { background: #FFF8F2; color: #666666; }
//         .categories-actions { display: flex; align-items: center; gap: 6px; }
//         .categories-actions button { display: inline-flex; align-items: center; justify-content: center; gap: 4px; min-height: 30px; padding: 6px 8px; border: 1px solid #F0E5DC; border-radius: 8px; background: #fff; color: #666666; cursor: pointer; font: inherit; font-size: 9px; font-weight: 700; white-space: nowrap; }
//         .categories-actions button:hover { border-color: #fed7aa; background: #FFFAF6; color: #D96510; }
//         .categories-actions .categories-delete:hover { border-color: #fecaca; background: #fef2f2; color: #b91c1c; }
//         .categories-empty { display: flex; min-height: 225px; flex-direction: column; align-items: center; justify-content: center; padding: 25px; text-align: center; }
//         .categories-empty-icon { display: grid; width: 55px; height: 55px; place-items: center; border-radius: 16px; background: #FFF1E4; color: #D96510; }
//         .categories-empty h3 { margin: 15px 0 7px; font-size: 14px; }
//         .categories-empty p { margin: 0 0 16px; color: #777777; font-size: 11px; line-height: 1.7; }
//         .categories-spinner { width: 25px; height: 25px; border: 3px solid #ffedd5; border-top-color: #F47B20; border-radius: 50%; animation: category-spin .8s linear infinite; }
//         .categories-modal-backdrop { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; overflow-y: auto; padding: 20px; background: rgba(41,37,36,.45); }
//         .categories-modal { width: 100%; max-width: 490px; max-height: calc(100vh - 40px); overflow-y: auto; border: 1px solid #F0E5DC; border-radius: 17px; background: #fff; box-shadow: 0 25px 70px rgba(41,37,36,.18); }
//         .categories-modal-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 15px; padding: 21px; border-bottom: 1px solid #FFF8F2; }
//         .categories-modal-header h2 { margin: 0 0 7px; font-size: 16px; font-weight: 800; }
//         .categories-modal-header p { margin: 0; color: #777777; font-size: 11px; }
//         .categories-modal-header button { display: grid; width: 33px; height: 33px; flex-shrink: 0; place-items: center; border: 1px solid #F0E5DC; border-radius: 9px; background: #fff; color: #666666; cursor: pointer; }
//         .categories-modal-body { display: flex; flex-direction: column; gap: 17px; padding: 21px; }
//         .categories-modal-body label { display: flex; flex-direction: column; gap: 8px; color: #444444; font-size: 11px; font-weight: 700; }
//         .categories-modal-body label > span { color: #D96510; }
//         .categories-modal-body input, .categories-modal-body textarea { width: 100%; min-height: 42px; padding: 11px 12px; border: 1px solid #E8DDD4; border-radius: 9px; outline: none; color: #242424; font: inherit; font-size: 11px; }
//         .categories-modal-body textarea { resize: vertical; line-height: 1.7; }
//         .categories-modal-body input:focus, .categories-modal-body textarea:focus { border-color: #F47B20; box-shadow: 0 0 0 3px rgba(249,115,22,.08); }
//         .categories-modal-body small { color: #777777; font-size: 10px; font-weight: 400; }
//         .categories-modal-footer { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 21px; border-top: 1px solid #FFF8F2; }
//         .categories-cancel { min-height: 41px; padding: 10px 15px; border: 1px solid #E8DDD4; border-radius: 9px; background: #fff; color: #666666; cursor: pointer; font: inherit; font-size: 11px; font-weight: 700; }
//         @keyframes category-spin { to { transform: rotate(360deg); } }
//         @media (max-width: 800px) { .categories-filters { flex-wrap: wrap; } .categories-filters input { flex-basis: 100%; } .categories-filters select { flex: 1; } }
//         @media (max-width: 600px) { .categories-header { align-items: flex-start; flex-direction: column; } .categories-header h1 { font-size: 25px; } .categories-primary-button { width: 100%; } .categories-summary-grid { gap: 8px; } .categories-summary-grid article { align-items: flex-start; flex-direction: column; gap: 9px; padding: 12px; } .categories-summary-grid strong { font-size: 18px; } .categories-panel-heading { align-items: flex-start; flex-direction: column; padding: 17px; } .categories-filters { padding: 0 17px 16px; } .categories-table { min-width: 700px; } .categories-modal-footer { flex-direction: column-reverse; } .categories-modal-footer button { width: 100%; } }
//         @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; } }
//       `}</style>
//     </div>
//   );
// }



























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

// type Category = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   name: string;
//   description: string;
//   sortOrder: number;
//   isActive: boolean;
// };

// type CategoryForm = {
//   name: string;
//   description: string;
//   sortOrder: string;
// };

// const initialForm: CategoryForm = {
//   name: "",
//   description: "",
//   sortOrder: "0",
// };

// function CategoryIcon({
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
//     case "grid":
//       return (
//         <svg {...common}>
//           <rect x="3" y="3" width="7" height="7" rx="1.5" />
//           <rect x="14" y="3" width="7" height="7" rx="1.5" />
//           <rect x="3" y="14" width="7" height="7" rx="1.5" />
//           <rect x="14" y="14" width="7" height="7" rx="1.5" />
//         </svg>
//       );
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

// export default function FoodCategoriesPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [categories, setCategories] = useState<Category[]>([]);
//   const [menuCategoryIds, setMenuCategoryIds] = useState<string[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [search, setSearch] = useState("");
//   const [statusFilter, setStatusFilter] = useState("ALL");
//   const [modalOpen, setModalOpen] = useState(false);
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [form, setForm] = useState<CategoryForm>(initialForm);

//   const loadCategories = useCallback(async () => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError("");

//     try {
//       const categoryQuery = query(
//         collection(db, "food_categories"),
//         where("applicationId", "==", applicationId),
//         where("ownerUid", "==", user.uid)
//       );

//       const menuQuery = query(
//         collection(db, "food_menu_items"),
//         where("applicationId", "==", applicationId),
//         where("ownerUid", "==", user.uid)
//       );

//       const [categorySnapshot, menuSnapshot] = await Promise.all([
//         getDocs(categoryQuery),
//         getDocs(menuQuery),
//       ]);

//       setCategories(
//         categorySnapshot.docs.map((categoryDoc) => {
//           const data = categoryDoc.data();
//           return {
//             id: categoryDoc.id,
//             applicationId: String(data.applicationId ?? ""),
//             ownerUid: String(data.ownerUid ?? ""),
//             name: String(data.name ?? ""),
//             description: String(data.description ?? ""),
//             sortOrder: Number(data.sortOrder ?? 0),
//             isActive: data.isActive !== false,
//           };
//         })
//       );

//       setMenuCategoryIds(
//         menuSnapshot.docs
//           .map((menuDoc) => String(menuDoc.data().categoryId ?? ""))
//           .filter(Boolean)
//       );
//     } catch (caughtError) {
//       console.error("Unable to load categories:", caughtError);
//       setError(
//         "Unable to load categories. Check your Firestore rules and indexes."
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, [applicationId, user?.uid]);

//   useEffect(() => {
//     void loadCategories();
//   }, [loadCategories]);

//   const filteredCategories = categories
//     .filter((category) => {
//       const term = search.trim().toLowerCase();

//       const matchesSearch =
//         !term ||
//         category.name.toLowerCase().includes(term) ||
//         category.description.toLowerCase().includes(term);

//       const matchesStatus =
//         statusFilter === "ALL" ||
//         (statusFilter === "ACTIVE" && category.isActive) ||
//         (statusFilter === "INACTIVE" && !category.isActive);

//       return matchesSearch && matchesStatus;
//     })
//     .sort((a, b) => a.sortOrder - b.sortOrder);

//   const resetForm = () => {
//     setForm(initialForm);
//     setEditingId(null);
//     setModalOpen(false);
//   };

//   const openCreate = () => {
//     setError("");
//     setSuccess("");
//     setForm(initialForm);
//     setEditingId(null);
//     setModalOpen(true);
//   };

//   const openEdit = (category: Category) => {
//     setError("");
//     setSuccess("");
//     setEditingId(category.id);
//     setForm({
//       name: category.name,
//       description: category.description,
//       sortOrder: String(category.sortOrder ?? 0),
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
//     const sortOrder = Number(form.sortOrder);

//     if (name.length < 2) {
//       setError("Category name must contain at least two characters.");
//       return;
//     }

//     if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 9999) {
//       setError("Sort order must be a whole number between 0 and 9999.");
//       return;
//     }

//     const duplicate = categories.some(
//       (category) =>
//         category.id !== editingId &&
//         category.name.trim().toLowerCase() === name.toLowerCase()
//     );

//     if (duplicate) {
//       setError("A category with this name already exists.");
//       return;
//     }

//     setSaving(true);

//     try {
//       const payload = {
//         applicationId,
//         ownerUid: user.uid,
//         name,
//         description,
//         sortOrder,
//         updatedAt: serverTimestamp(),
//       };

//       if (editingId) {
//         const current = categories.find(
//           (category) => category.id === editingId
//         );

//         if (
//           !current ||
//           current.ownerUid !== user.uid ||
//           current.applicationId !== applicationId
//         ) {
//           throw new Error("You cannot edit this category.");
//         }

//         await updateDoc(doc(db, "food_categories", editingId), payload);
//         setSuccess("Category updated successfully.");
//       } else {
//         await addDoc(collection(db, "food_categories"), {
//           ...payload,
//           isActive: true,
//           createdAt: serverTimestamp(),
//         });
//         setSuccess("Category created successfully.");
//       }

//       resetForm();
//       await loadCategories();
//     } catch (caughtError) {
//       console.error("Unable to save category:", caughtError);
//       setError(
//         caughtError instanceof Error
//           ? caughtError.message
//           : "Unable to save this category."
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   const toggleStatus = async (category: Category) => {
//     if (!user?.uid || !applicationId) return;

//     setError("");
//     setSuccess("");

//     try {
//       if (
//         category.ownerUid !== user.uid ||
//         category.applicationId !== applicationId
//       ) {
//         throw new Error("You cannot update this category.");
//       }

//       await updateDoc(doc(db, "food_categories", category.id), {
//         isActive: !category.isActive,
//         updatedAt: serverTimestamp(),
//       });

//       setCategories((previous) =>
//         previous.map((item) =>
//           item.id === category.id
//             ? { ...item, isActive: !item.isActive }
//             : item
//         )
//       );

//       setSuccess(
//         category.isActive ? "Category deactivated." : "Category activated."
//       );
//     } catch (caughtError) {
//       console.error("Unable to update category status:", caughtError);
//       setError("Unable to change category status.");
//     }
//   };

//   const removeCategory = async (category: Category) => {
//     if (!user?.uid || !applicationId) return;

//     const hasMenuItems = menuCategoryIds.includes(category.id);

//     if (hasMenuItems) {
//       setError(
//         `The category "${category.name}" is assigned to menu items. Reassign or delete those items first.`
//       );
//       return;
//     }

//     if (
//       !window.confirm(
//         `Delete the category "${category.name}"? This action cannot be undone.`
//       )
//     ) {
//       return;
//     }

//     setError("");
//     setSuccess("");

//     try {
//       if (
//         category.ownerUid !== user.uid ||
//         category.applicationId !== applicationId
//       ) {
//         throw new Error("You cannot delete this category.");
//       }

//       await deleteDoc(doc(db, "food_categories", category.id));

//       setCategories((previous) =>
//         previous.filter((item) => item.id !== category.id)
//       );

//       setSuccess("Category deleted successfully.");
//     } catch (caughtError) {
//       console.error("Unable to delete category:", caughtError);
//       setError("Unable to delete this category.");
//     }
//   };

//   return (
//     <div className="categories-page">
//       <header className="categories-header">
//         <div>
//           <div className="categories-breadcrumb">
//             <Link href="/food">Food</Link>
//             <span>/</span>
//             <strong>Categories</strong>
//           </div>
//           <h1>Menu Categories</h1>
//           <p>
//             Organize your food menu into categories such as Starters, Main
//             Course, Desserts and Beverages.
//           </p>
//         </div>

//         <button
//           type="button"
//           className="categories-primary-button"
//           onClick={openCreate}
//         >
//           <CategoryIcon name="plus" />
//           Add category
//         </button>
//       </header>

//       {error && (
//         <div className="categories-alert categories-error" role="alert">
//           <span>{error}</span>
//           <button type="button" onClick={() => setError("")}>
//             ×
//           </button>
//         </div>
//       )}

//       {success && (
//         <div className="categories-alert categories-success" role="status">
//           <span>{success}</span>
//           <button type="button" onClick={() => setSuccess("")}>
//             ×
//           </button>
//         </div>
//       )}

//       <section className="categories-summary-grid">
//         <article>
//           <span className="categories-summary-icon">
//             <CategoryIcon name="grid" size={21} />
//           </span>
//           <div>
//             <small>Total categories</small>
//             <strong>{loading ? "—" : categories.length}</strong>
//           </div>
//         </article>

//         <article>
//           <span className="categories-summary-icon categories-summary-green">
//             <CategoryIcon name="check" size={21} />
//           </span>
//           <div>
//             <small>Active categories</small>
//             <strong>
//               {loading
//                 ? "—"
//                 : categories.filter((item) => item.isActive).length}
//             </strong>
//           </div>
//         </article>

//         <article>
//           <span className="categories-summary-icon categories-summary-purple">
//             <CategoryIcon name="grid" size={21} />
//           </span>
//           <div>
//             <small>Menu items assigned</small>
//             <strong>{loading ? "—" : menuCategoryIds.length}</strong>
//           </div>
//         </article>
//       </section>

//       <section className="categories-panel">
//         <div className="categories-panel-heading">
//           <div>
//             <h2>Your categories</h2>
//             <p>Set display order and manage category availability.</p>
//           </div>
//           <Link href="/food/menu">
//             Open menu
//             <CategoryIcon name="arrow" size={15} />
//           </Link>
//         </div>

//         <div className="categories-filters">
//           <input
//             value={search}
//             onChange={(event) => setSearch(event.target.value)}
//             placeholder="Search categories..."
//             aria-label="Search categories"
//           />

//           <select
//             value={statusFilter}
//             onChange={(event) => setStatusFilter(event.target.value)}
//             aria-label="Filter category status"
//           >
//             <option value="ALL">All statuses</option>
//             <option value="ACTIVE">Active</option>
//             <option value="INACTIVE">Inactive</option>
//           </select>
//         </div>

//         {loading ? (
//           <div className="categories-empty">
//             <div className="categories-spinner" />
//             <p>Loading categories...</p>
//           </div>
//         ) : filteredCategories.length === 0 ? (
//           <div className="categories-empty">
//             <span className="categories-empty-icon">
//               <CategoryIcon name="grid" size={27} />
//             </span>
//             <h3>
//               {categories.length === 0
//                 ? "No categories yet"
//                 : "No matching categories"}
//             </h3>
//             <p>
//               {categories.length === 0
//                 ? "Create your first category, such as Starters, Main Course or Beverages."
//                 : "Try another search or status filter."}
//             </p>
//             {categories.length === 0 && (
//               <button
//                 type="button"
//                 className="categories-primary-button"
//                 onClick={openCreate}
//               >
//                 <CategoryIcon name="plus" />
//                 Create category
//               </button>
//             )}
//           </div>
//         ) : (
//           <div className="categories-table-wrap">
//             <table className="categories-table">
//               <thead>
//                 <tr>
//                   <th>Category</th>
//                   <th>Sort order</th>
//                   <th>Menu items</th>
//                   <th>Status</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredCategories.map((category) => (
//                   <tr key={category.id}>
//                     <td>
//                       <div className="categories-name-cell">
//                         <span className="categories-row-icon">
//                           <CategoryIcon name="grid" size={19} />
//                         </span>
//                         <div>
//                           <strong>{category.name}</strong>
//                           <small>
//                             {category.description || "No description"}
//                           </small>
//                         </div>
//                       </div>
//                     </td>
//                     <td>{category.sortOrder}</td>
//                     <td>
//                       {
//                         menuCategoryIds.filter((id) => id === category.id)
//                           .length
//                       }
//                     </td>
//                     <td>
//                       <span
//                         className={`categories-status ${
//                           category.isActive
//                             ? "categories-status-active"
//                             : "categories-status-inactive"
//                         }`}
//                       >
//                         <span />
//                         {category.isActive ? "Active" : "Inactive"}
//                       </span>
//                     </td>
//                     <td>
//                       <div className="categories-actions">
//                         <button
//                           type="button"
//                           onClick={() => openEdit(category)}
//                           aria-label={`Edit ${category.name}`}
//                           title="Edit category"
//                         >
//                           <CategoryIcon name="edit" size={16} />
//                         </button>
//                         <button
//                           type="button"
//                           onClick={() => void toggleStatus(category)}
//                           title={
//                             category.isActive ? "Deactivate" : "Activate"
//                           }
//                         >
//                           {category.isActive ? "Disable" : "Enable"}
//                         </button>
//                         <button
//                           type="button"
//                           className="categories-delete"
//                           onClick={() => void removeCategory(category)}
//                           aria-label={`Delete ${category.name}`}
//                           title="Delete category"
//                         >
//                           <CategoryIcon name="delete" size={16} />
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
//           className="categories-modal-backdrop"
//           role="presentation"
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget && !saving) {
//               resetForm();
//             }
//           }}
//         >
//           <section
//             className="categories-modal"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="categories-modal-title"
//           >
//             <div className="categories-modal-header">
//               <div>
//                 <h2 id="categories-modal-title">
//                   {editingId ? "Edit category" : "Create category"}
//                 </h2>
//                 <p>Set the category details for your menu.</p>
//               </div>
//               <button
//                 type="button"
//                 onClick={resetForm}
//                 disabled={saving}
//                 aria-label="Close dialog"
//               >
//                 <CategoryIcon name="close" />
//               </button>
//             </div>

//             <form onSubmit={handleSubmit}>
//               <div className="categories-modal-body">
//                 <label>
//                   Category name <span>*</span>
//                   <input
//                     value={form.name}
//                     onChange={(event) =>
//                       setForm((previous) => ({
//                         ...previous,
//                         name: event.target.value,
//                       }))
//                     }
//                     placeholder="e.g. Main Course"
//                     maxLength={80}
//                     required
//                     autoFocus
//                   />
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
//                     placeholder="Describe the category..."
//                     rows={3}
//                     maxLength={500}
//                   />
//                 </label>

//                 <label>
//                   Display order
//                   <input
//                     type="number"
//                     min="0"
//                     max="9999"
//                     step="1"
//                     value={form.sortOrder}
//                     onChange={(event) =>
//                       setForm((previous) => ({
//                         ...previous,
//                         sortOrder: event.target.value,
//                       }))
//                     }
//                     required
//                   />
//                   <small>Lower numbers appear first on the menu.</small>
//                 </label>
//               </div>

//               <div className="categories-modal-footer">
//                 <button
//                   type="button"
//                   className="categories-cancel"
//                   onClick={resetForm}
//                   disabled={saving}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   className="categories-primary-button"
//                   disabled={saving}
//                 >
//                   {saving
//                     ? "Saving..."
//                     : editingId
//                       ? "Save changes"
//                       : "Create category"}
//                 </button>
//               </div>
//             </form>
//           </section>
//         </div>
//       )}

//       <style jsx>{`
//         .categories-page {
//           max-width: 1500px;
//           margin: 0 auto;
//           color: #242424;
//         }
//         .categories-header {
//           display: flex;
//           align-items: flex-end;
//           justify-content: space-between;
//           gap: 18px;
//           margin-bottom: 24px;
//         }
//         .categories-breadcrumb {
//           display: flex;
//           gap: 9px;
//           margin-bottom: 12px;
//           color: #777777;
//           font-size: 11px;
//         }
//         .categories-breadcrumb a {
//           color: inherit;
//           text-decoration: none;
//         }
//         .categories-breadcrumb strong {
//           color: #444444;
//         }
//         .categories-header h1 {
//           margin: 0 0 8px;
//           font-size: 28px;
//           font-weight: 800;
//           letter-spacing: -0.7px;
//         }
//         .categories-header p {
//           margin: 0;
//           color: #777777;
//           font-size: 12px;
//           line-height: 1.7;
//           max-width: 620px;
//         }
//         .categories-primary-button {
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
//         .categories-primary-button:hover {
//           background: #D96510;
//         }
//         .categories-primary-button:disabled {
//           opacity: 0.6;
//           cursor: not-allowed;
//         }
//         .categories-alert {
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
//         .categories-alert button {
//           border: 0;
//           background: transparent;
//           cursor: pointer;
//           font-size: 19px;
//         }
//         .categories-error {
//           border-color: #fecaca;
//           background: #fef2f2;
//           color: #991b1b;
//         }
//         .categories-success {
//           border-color: #bbf7d0;
//           background: #f0fdf4;
//           color: #166534;
//         }
//         .categories-summary-grid {
//           display: grid;
//           grid-template-columns: repeat(3, minmax(0, 1fr));
//           gap: 14px;
//           margin-bottom: 20px;
//         }
//         .categories-summary-grid article {
//           display: flex;
//           align-items: center;
//           gap: 13px;
//           padding: 17px;
//           border: 1px solid #F0E5DC;
//           border-radius: 14px;
//           background: #fff;
//         }
//         .categories-summary-icon {
//           display: grid;
//           width: 43px;
//           height: 43px;
//           flex-shrink: 0;
//           place-items: center;
//           border-radius: 13px;
//           background: #FFF1E4;
//           color: #D96510;
//         }
//         .categories-summary-green {
//           background: #dcfce7;
//           color: #15803d;
//         }
//         .categories-summary-purple {
//           background: #f3e8ff;
//           color: #7c3aed;
//         }
//         .categories-summary-grid article > div {
//           display: flex;
//           flex-direction: column;
//           gap: 6px;
//         }
//         .categories-summary-grid small {
//           color: #777777;
//           font-size: 10px;
//         }
//         .categories-summary-grid strong {
//           font-size: 21px;
//           font-weight: 800;
//         }
//         .categories-panel {
//           overflow: hidden;
//           border: 1px solid #F0E5DC;
//           border-radius: 16px;
//           background: #fff;
//         }
//         .categories-panel-heading {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 15px;
//           padding: 21px;
//         }
//         .categories-panel-heading h2 {
//           margin: 0 0 6px;
//           font-size: 15px;
//           font-weight: 800;
//         }
//         .categories-panel-heading p {
//           margin: 0;
//           color: #777777;
//           font-size: 11px;
//         }
//         .categories-panel-heading a {
//           display: inline-flex;
//           align-items: center;
//           gap: 6px;
//           color: #D96510;
//           text-decoration: none;
//           font-size: 10px;
//           font-weight: 800;
//           white-space: nowrap;
//         }
//         .categories-filters {
//           display: flex;
//           gap: 10px;
//           padding: 0 21px 18px;
//         }
//         .categories-filters input {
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
//         .categories-filters select {
//           min-width: 150px;
//           padding: 10px;
//           border: 1px solid #E8DDD4;
//           border-radius: 9px;
//           background: #fff;
//           color: #444444;
//           font: inherit;
//           font-size: 10px;
//         }
//         .categories-filters input:focus,
//         .categories-filters select:focus {
//           border-color: #F47B20;
//           box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.08);
//         }
//         .categories-table-wrap {
//           overflow-x: auto;
//         }
//         .categories-table {
//           width: 100%;
//           border-collapse: collapse;
//           text-align: left;
//         }
//         .categories-table th {
//           padding: 13px 16px;
//           border-top: 1px solid #FFF8F2;
//           border-bottom: 1px solid #F0E5DC;
//           background: #FFFAF6;
//           color: #777777;
//           font-size: 9px;
//           font-weight: 800;
//           white-space: nowrap;
//         }
//         .categories-table td {
//           padding: 15px 16px;
//           border-bottom: 1px solid #FFF8F2;
//           color: #444444;
//           font-size: 11px;
//           vertical-align: middle;
//         }
//         .categories-table tbody tr:last-child td {
//           border-bottom: 0;
//         }
//         .categories-name-cell {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           min-width: 200px;
//         }
//         .categories-row-icon {
//           display: grid;
//           width: 39px;
//           height: 39px;
//           flex-shrink: 0;
//           place-items: center;
//           border-radius: 11px;
//           background: #FFF1E4;
//           color: #D96510;
//         }
//         .categories-name-cell > div {
//           display: flex;
//           flex-direction: column;
//           gap: 5px;
//           min-width: 0;
//         }
//         .categories-name-cell strong {
//           color: #242424;
//           font-size: 11px;
//         }
//         .categories-name-cell small {
//           max-width: 260px;
//           overflow: hidden;
//           color: #777777;
//           font-size: 10px;
//           text-overflow: ellipsis;
//           white-space: nowrap;
//         }
//         .categories-status {
//           display: inline-flex;
//           align-items: center;
//           gap: 6px;
//           padding: 7px 9px;
//           border-radius: 999px;
//           font-size: 9px;
//           font-weight: 800;
//           white-space: nowrap;
//         }
//         .categories-status > span {
//           width: 6px;
//           height: 6px;
//           border-radius: 50%;
//           background: currentColor;
//         }
//         .categories-status-active {
//           background: #dcfce7;
//           color: #166534;
//         }
//         .categories-status-inactive {
//           background: #FFF8F2;
//           color: #666666;
//         }
//         .categories-actions {
//           display: flex;
//           align-items: center;
//           gap: 6px;
//         }
//         .categories-actions button {
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           gap: 4px;
//           min-height: 30px;
//           padding: 6px 8px;
//           border: 1px solid #F0E5DC;
//           border-radius: 8px;
//           background: #fff;
//           color: #666666;
//           cursor: pointer;
//           font: inherit;
//           font-size: 9px;
//           font-weight: 700;
//           white-space: nowrap;
//         }
//         .categories-actions button:hover {
//           border-color: #fed7aa;
//           background: #FFFAF6;
//           color: #D96510;
//         }
//         .categories-actions .categories-delete:hover {
//           border-color: #fecaca;
//           background: #fef2f2;
//           color: #b91c1c;
//         }
//         .categories-empty {
//           display: flex;
//           min-height: 225px;
//           flex-direction: column;
//           align-items: center;
//           justify-content: center;
//           padding: 25px;
//           text-align: center;
//         }
//         .categories-empty-icon {
//           display: grid;
//           width: 55px;
//           height: 55px;
//           place-items: center;
//           border-radius: 16px;
//           background: #FFF1E4;
//           color: #D96510;
//         }
//         .categories-empty h3 {
//           margin: 15px 0 7px;
//           font-size: 14px;
//         }
//         .categories-empty p {
//           margin: 0 0 16px;
//           color: #777777;
//           font-size: 11px;
//           line-height: 1.7;
//         }
//         .categories-spinner {
//           width: 25px;
//           height: 25px;
//           border: 3px solid #ffedd5;
//           border-top-color: #F47B20;
//           border-radius: 50%;
//           animation: category-spin 0.8s linear infinite;
//         }
//         .categories-modal-backdrop {
//           position: fixed;
//           inset: 0;
//           z-index: 100;
//           display: grid;
//           place-items: center;
//           overflow-y: auto;
//           padding: 20px;
//           background: rgba(41, 37, 36, 0.45);
//         }
//         .categories-modal {
//           width: 100%;
//           max-width: 490px;
//           max-height: calc(100vh - 40px);
//           overflow-y: auto;
//           border: 1px solid #F0E5DC;
//           border-radius: 17px;
//           background: #fff;
//           box-shadow: 0 25px 70px rgba(41, 37, 36, 0.18);
//         }
//         .categories-modal-header {
//           display: flex;
//           align-items: flex-start;
//           justify-content: space-between;
//           gap: 15px;
//           padding: 21px;
//           border-bottom: 1px solid #FFF8F2;
//         }
//         .categories-modal-header h2 {
//           margin: 0 0 7px;
//           font-size: 16px;
//           font-weight: 800;
//         }
//         .categories-modal-header p {
//           margin: 0;
//           color: #777777;
//           font-size: 11px;
//         }
//         .categories-modal-header button {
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
//         .categories-modal-body {
//           display: flex;
//           flex-direction: column;
//           gap: 17px;
//           padding: 21px;
//         }
//         .categories-modal-body label {
//           display: flex;
//           flex-direction: column;
//           gap: 8px;
//           color: #444444;
//           font-size: 11px;
//           font-weight: 700;
//         }
//         .categories-modal-body label > span {
//           color: #D96510;
//         }
//         .categories-modal-body input,
//         .categories-modal-body textarea {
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
//         .categories-modal-body textarea {
//           resize: vertical;
//           line-height: 1.7;
//         }
//         .categories-modal-body input:focus,
//         .categories-modal-body textarea:focus {
//           border-color: #F47B20;
//           box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.08);
//         }
//         .categories-modal-body small {
//           color: #777777;
//           font-size: 10px;
//           font-weight: 400;
//         }
//         .categories-modal-footer {
//           display: flex;
//           justify-content: flex-end;
//           gap: 10px;
//           padding: 16px 21px;
//           border-top: 1px solid #FFF8F2;
//         }
//         .categories-cancel {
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
//         @keyframes category-spin {
//           to {
//             transform: rotate(360deg);
//           }
//         }
//         @media (max-width: 800px) {
//           .categories-filters {
//             flex-wrap: wrap;
//           }
//           .categories-filters input {
//             flex-basis: 100%;
//           }
//           .categories-filters select {
//             flex: 1;
//           }
//         }
//         @media (max-width: 600px) {
//           .categories-header {
//             align-items: flex-start;
//             flex-direction: column;
//           }
//           .categories-header h1 {
//             font-size: 25px;
//           }
//           .categories-primary-button {
//             width: 100%;
//           }
//           .categories-summary-grid {
//             gap: 8px;
//           }
//           .categories-summary-grid article {
//             align-items: flex-start;
//             flex-direction: column;
//             gap: 9px;
//             padding: 12px;
//           }
//           .categories-summary-grid strong {
//             font-size: 18px;
//           }
//           .categories-panel-heading {
//             align-items: flex-start;
//             flex-direction: column;
//             padding: 17px;
//           }
//           .categories-filters {
//             padding: 0 17px 16px;
//           }
//           .categories-table {
//             min-width: 700px;
//           }
//           .categories-modal-footer {
//             flex-direction: column-reverse;
//           }
//           .categories-modal-footer button {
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

import { useEffect, useState } from "react";
import Link from "next/link";
import { CategoryService } from "@/lib/services/CategoryService";
import type { Category } from "@/types/category";

export default function FoodCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError("");
        const data = await CategoryService.getMainCategories("FOOD");
        setCategories(data);
      } catch (err) {
        console.error("Unable to load categories:", err);
        setError("Unable to load categories.");
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, []);

  const activeCount = categories.filter(
    (category) => category.status === "ACTIVE"
  ).length;

  const inactiveCount = categories.length - activeCount;

  return (
    <div className="categories-page">
      <header className="categories-header">
        <div>
          <div className="categories-breadcrumb">
            <Link href="/food">Food</Link>
            <span>/</span>
            <strong>Categories</strong>
          </div>

          <span className="categories-eyebrow">JUONE VENDOR PORTAL</span>
          <h1>Menu Categories</h1>
          <p>
            View the food categories available for your store. Categories are
            managed centrally by JuERP administrators.
          </p>
        </div>

        <Link href="/food/menu" className="categories-primary-button">
          View Menu Items <span>→</span>
        </Link>
      </header>

      {error && (
        <div className="categories-alert categories-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")}>
            ×
          </button>
        </div>
      )}

      <section className="categories-stats">
        <article className="categories-stat-card">
          <div className="categories-stat-icon orange-icon">▦</div>
          <div>
            <span>Total Categories</span>
            <strong>{loading ? "—" : categories.length}</strong>
          </div>
        </article>

        <article className="categories-stat-card">
          <div className="categories-stat-icon green-icon">✓</div>
          <div>
            <span>Active Categories</span>
            <strong>{loading ? "—" : activeCount}</strong>
          </div>
        </article>

        <article className="categories-stat-card">
          <div className="categories-stat-icon gray-icon">○</div>
          <div>
            <span>Inactive Categories</span>
            <strong>{loading ? "—" : inactiveCount}</strong>
          </div>
        </article>
      </section>

      <section className="categories-info">
        <span className="categories-info-icon">i</span>
        <p>
          <strong>Administrator managed:</strong> Categories are maintained by
          JuERP. You can select active categories while creating food menu
          items, but cannot add, edit or delete categories here.
        </p>
      </section>

      <section className="categories-panel">
        <div className="categories-panel-heading">
          <div>
            <h2>Available Categories</h2>
            <p>Categories configured for your Food module.</p>
          </div>

          <span className="categories-count">
            {loading ? "Loading..." : `${categories.length} categories`}
          </span>
        </div>

        {loading ? (
          <div className="categories-empty">
            <div className="categories-spinner" />
            <p>Loading categories...</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="categories-empty">
            <div className="categories-empty-icon">▦</div>
            <h3>No categories available</h3>
            <p>
              Please contact JuERP support to add categories for the Food
              module.
            </p>
          </div>
        ) : (
          <div className="categories-table-wrap">
            <table className="categories-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Display Order</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {categories.map((cat) => {
                  const isActive = cat.status === "ACTIVE";

                  return (
                    <tr key={cat.categoryId}>
                      <td>
                        <div className="categories-name">
                          <span className="categories-name-icon">▦</span>
                          <div>
                            <strong>{cat.name}</strong>
                            <small>Food menu category</small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="categories-order">
                          {cat.displayOrder}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`categories-status ${
                            isActive
                              ? "categories-status-active"
                              : "categories-status-inactive"
                          }`}
                        >
                          <span />
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="categories-panel-footer">
          <span>
            {loading
              ? "Fetching category information..."
              : `Showing ${categories.length} categories`}
          </span>

          <Link href="/food/menu">
            Manage menu items <span>→</span>
          </Link>
        </div>
      </section>

      <style jsx>{`
        .categories-page {
          max-width: 1300px;
          margin: 0 auto;
          padding-bottom: 30px;
          color: #07152d;
        }

        .categories-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 23px;
        }

        .categories-breadcrumb {
          display: flex;
          gap: 9px;
          margin-bottom: 12px;
          color: #78869a;
          font-size: 11px;
        }

        .categories-breadcrumb a {
          color: #f47719;
          text-decoration: none;
          font-weight: 700;
        }

        .categories-breadcrumb strong {
          color: #07152d;
        }

        .categories-eyebrow {
          display: block;
          margin-bottom: 6px;
          color: #f47719;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .categories-header h1 {
          margin: 0 0 8px;
          color: #07152d;
          font-size: 28px;
          font-weight: 800;
          letter-spacing: -0.7px;
        }

        .categories-header p {
          margin: 0;
          max-width: 650px;
          color: #78869a;
          font-size: 12px;
          line-height: 1.7;
        }

        .categories-primary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          min-height: 42px;
          padding: 11px 17px;
          border-radius: 9px;
          background: #f47719;
          color: #fff;
          text-decoration: none;
          font-size: 11px;
          font-weight: 800;
          white-space: nowrap;
          transition: background 0.2s;
        }

        .categories-primary-button:hover {
          background: #db620b;
        }

        .categories-alert {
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

        .categories-alert button {
          border: 0;
          background: transparent;
          cursor: pointer;
          font-size: 19px;
          color: inherit;
        }

        .categories-error {
          border-color: #fecaca;
          background: #fef2f2;
          color: #991b1b;
        }

        .categories-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 15px;
          margin-bottom: 19px;
        }

        .categories-stat-card {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 19px;
          border: 1px solid #e5eaf1;
          border-radius: 13px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.04);
        }

        .categories-stat-icon {
          display: grid;
          width: 45px;
          height: 45px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 12px;
          font-size: 23px;
          font-weight: 800;
        }

        .orange-icon {
          background: #fff0e4;
          color: #f47719;
        }

        .green-icon {
          background: #e7f8ef;
          color: #16834a;
        }

        .gray-icon {
          background: #eef1f5;
          color: #64748b;
        }

        .categories-stat-card > div:last-child {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .categories-stat-card span {
          color: #78869a;
          font-size: 10px;
          font-weight: 600;
        }

        .categories-stat-card strong {
          color: #07152d;
          font-size: 23px;
          font-weight: 800;
        }

        .categories-info {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 14px 16px;
          margin-bottom: 20px;
          border: 1px solid #fed7aa;
          border-radius: 11px;
          background: #fff7ed;
        }

        .categories-info-icon {
          display: grid;
          width: 23px;
          height: 23px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 50%;
          background: #ffedd5;
          color: #c65d0c;
          font-size: 13px;
          font-weight: 800;
        }

        .categories-info p {
          margin: 0;
          color: #8a4316;
          font-size: 11px;
          line-height: 1.7;
        }

        .categories-info strong {
          color: #71350e;
        }

        .categories-panel {
          overflow: hidden;
          border: 1px solid #e5eaf1;
          border-radius: 15px;
          background: #fff;
          box-shadow: 0 4px 16px rgba(7, 21, 45, 0.04);
        }

        .categories-panel-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 21px;
        }

        .categories-panel-heading h2 {
          margin: 0 0 6px;
          color: #07152d;
          font-size: 16px;
          font-weight: 800;
        }

        .categories-panel-heading p {
          margin: 0;
          color: #78869a;
          font-size: 11px;
        }

        .categories-count {
          padding: 7px 10px;
          border-radius: 7px;
          background: #eef2f7;
          color: #34445a;
          font-size: 10px;
          font-weight: 700;
          white-space: nowrap;
        }

        .categories-table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .categories-table {
          width: 100%;
          min-width: 480px;
          border-collapse: collapse;
          text-align: left;
        }

        .categories-table th {
          padding: 14px 18px;
          border-top: 1px solid #e9edf3;
          border-bottom: 1px solid #e5eaf1;
          background: #f5f7fa;
          color: #65748a;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          white-space: nowrap;
        }

        .categories-table td {
          padding: 16px 18px;
          border-bottom: 1px solid #edf0f4;
          color: #34445a;
          font-size: 11px;
          vertical-align: middle;
        }

        .categories-table tbody tr:hover {
          background: #fafbfd;
        }

        .categories-table tbody tr:last-child td {
          border-bottom: 0;
        }

        .categories-name {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .categories-name-icon {
          display: grid;
          width: 38px;
          height: 38px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 10px;
          background: #fff0e4;
          color: #f47719;
          font-size: 18px;
        }

        .categories-name div {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .categories-name strong {
          color: #07152d;
          font-size: 11px;
          font-weight: 750;
        }

        .categories-name small {
          color: #8290a3;
          font-size: 10px;
        }

        .categories-order {
          display: inline-block;
          min-width: 30px;
          padding: 6px 9px;
          border-radius: 7px;
          background: #f0f3f8;
          color: #34445a;
          text-align: center;
          font-weight: 700;
        }

        .categories-status {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 10px;
          border-radius: 999px;
          font-size: 9px;
          font-weight: 800;
          white-space: nowrap;
        }

        .categories-status > span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }

        .categories-status-active {
          background: #e7f8ef;
          color: #16834a;
        }

        .categories-status-inactive {
          background: #eef1f5;
          color: #64748b;
        }

        .categories-empty {
          display: flex;
          min-height: 230px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 25px;
          text-align: center;
        }

        .categories-empty-icon {
          display: grid;
          width: 55px;
          height: 55px;
          margin-bottom: 14px;
          place-items: center;
          border-radius: 15px;
          background: #fff0e4;
          color: #f47719;
          font-size: 25px;
        }

        .categories-empty h3 {
          margin: 0 0 7px;
          color: #07152d;
          font-size: 14px;
        }

        .categories-empty p {
          margin: 0;
          color: #78869a;
          font-size: 11px;
          line-height: 1.7;
        }

        .categories-spinner {
          width: 27px;
          height: 27px;
          margin-bottom: 14px;
          border: 3px solid #ffe3d0;
          border-top-color: #f47719;
          border-radius: 50%;
          animation: categories-spin 0.8s linear infinite;
        }

        .categories-panel-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 15px 19px;
          border-top: 1px solid #e9edf3;
          background: #f8fafc;
        }

        .categories-panel-footer > span {
          color: #78869a;
          font-size: 10px;
        }

        .categories-panel-footer a {
          color: #f47719;
          text-decoration: none;
          font-size: 10px;
          font-weight: 800;
        }

        .categories-panel-footer a:hover {
          color: #db620b;
        }

        @keyframes categories-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 750px) {
          .categories-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .categories-stats {
            gap: 9px;
          }

          .categories-stat-card {
            align-items: flex-start;
            flex-direction: column;
            gap: 10px;
            padding: 13px;
          }

          .categories-stat-card strong {
            font-size: 19px;
          }
        }

        @media (max-width: 600px) {
          .categories-header h1 {
            font-size: 24px;
          }

          .categories-primary-button {
            width: 100%;
          }

          .categories-panel-heading {
            align-items: flex-start;
            flex-direction: column;
            padding: 17px;
          }

          .categories-panel-footer {
            align-items: flex-start;
            flex-direction: column;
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
