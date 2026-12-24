// // "use client";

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

// // type Category = {
// //   id: string;
// //   name: string;
// //   description: string;
// //   isActive: boolean;
// //   medicineCount: number;
// // };

// // const emptyForm = {
// //   name: "",
// //   description: "",
// //   isActive: true,
// // };

// // export default function PharmacyCategoriesPage() {
// //   const { user, applicationId } = useVendorDashboard();

// //   const [categories, setCategories] = useState<Category[]>([]);
// //   const [search, setSearch] = useState("");
// //   const [form, setForm] = useState(emptyForm);
// //   const [editingId, setEditingId] = useState<string | null>(null);
// //   const [loading, setLoading] = useState(true);
// //   const [saving, setSaving] = useState(false);
// //   const [error, setError] = useState("");
// //   const [success, setSuccess] = useState("");

// //   useEffect(() => {
// //     if (!user?.uid || !applicationId) {
// //       setCategories([]);
// //       setLoading(false);
// //       return;
// //     }

// //     setLoading(true);

// //     const categoriesQuery = query(
// //       collection(db, "pharmacy_categories"),
// //       where("applicationId", "==", applicationId),
// //       where("ownerUid", "==", user.uid)
// //     );

// //     const medicinesQuery = query(
// //       collection(db, "pharmacy_medicines"),
// //       where("applicationId", "==", applicationId),
// //       where("ownerUid", "==", user.uid)
// //     );

// //     let categoryRows: Category[] = [];
// //     let medicineCategoryIds: string[] = [];
// //     let categoriesLoaded = false;
// //     let medicinesLoaded = false;

// //     const updateRows = () => {
// //       if (!categoriesLoaded || !medicinesLoaded) return;

// //       setCategories(
// //         categoryRows.map((category) => ({
// //           ...category,
// //           medicineCount: medicineCategoryIds.filter(
// //             (categoryId) => categoryId === category.id
// //           ).length,
// //         }))
// //       );

// //       setLoading(false);
// //     };

// //     const unsubscribeCategories = onSnapshot(
// //       categoriesQuery,
// //       (snapshot) => {
// //         categoryRows = snapshot.docs.map((item) => {
// //           const data = item.data();

// //           return {
// //             id: item.id,
// //             name: typeof data.name === "string" ? data.name : "",
// //             description:
// //               typeof data.description === "string" ? data.description : "",
// //             isActive: data.isActive !== false,
// //             medicineCount: 0,
// //           };
// //         });

// //         categoriesLoaded = true;
// //         updateRows();
// //       },
// //       () => {
// //         setError("Unable to load categories. Check your Firebase permissions.");
// //         setLoading(false);
// //       }
// //     );

// //     const unsubscribeMedicines = onSnapshot(
// //       medicinesQuery,
// //       (snapshot) => {
// //         medicineCategoryIds = snapshot.docs.map((item) => {
// //           const data = item.data();
// //           return typeof data.categoryId === "string" ? data.categoryId : "";
// //         });

// //         medicinesLoaded = true;
// //         updateRows();
// //       },
// //       () => {
// //         setError("Unable to check medicine references for categories.");
// //         setLoading(false);
// //       }
// //     );

// //     return () => {
// //       unsubscribeCategories();
// //       unsubscribeMedicines();
// //     };
// //   }, [user?.uid, applicationId]);

// //   const filteredCategories = useMemo(() => {
// //     const searchText = search.trim().toLowerCase();

// //     if (!searchText) return categories;

// //     return categories.filter(
// //       (category) =>
// //         category.name.toLowerCase().includes(searchText) ||
// //         category.description.toLowerCase().includes(searchText)
// //     );
// //   }, [categories, search]);

// //   const resetForm = () => {
// //     setForm(emptyForm);
// //     setEditingId(null);
// //   };

// //   const startEditing = (category: Category) => {
// //     setEditingId(category.id);
// //     setForm({
// //       name: category.name,
// //       description: category.description,
// //       isActive: category.isActive,
// //     });
// //     setError("");
// //     setSuccess("");
// //     window.scrollTo({ top: 0, behavior: "smooth" });
// //   };

// //   const handleSave = async (event: FormEvent<HTMLFormElement>) => {
// //     event.preventDefault();
// //     setError("");
// //     setSuccess("");

// //     if (!user?.uid || !applicationId) {
// //       setError("Your vendor session is unavailable. Please sign in again.");
// //       return;
// //     }

// //     const name = form.name.trim();
// //     const description = form.description.trim();

// //     if (!name) {
// //       setError("Enter a category name.");
// //       return;
// //     }

// //     const duplicateName = categories.some(
// //       (category) =>
// //         category.name.toLowerCase() === name.toLowerCase() &&
// //         category.id !== editingId
// //     );

// //     if (duplicateName) {
// //       setError("A category with this name already exists.");
// //       return;
// //     }

// //     setSaving(true);

// //     try {
// //       const categoryData = {
// //         applicationId,
// //         ownerUid: user.uid,
// //         name,
// //         description,
// //         isActive: form.isActive,
// //         updatedAt: serverTimestamp(),
// //       };

// //       if (editingId) {
// //         await updateDoc(
// //           doc(db, "pharmacy_categories", editingId),
// //           categoryData
// //         );
// //         setSuccess("Category updated successfully.");
// //       } else {
// //         await addDoc(collection(db, "pharmacy_categories"), {
// //           ...categoryData,
// //           createdAt: serverTimestamp(),
// //         });
// //         setSuccess("Category created successfully.");
// //       }

// //       resetForm();
// //     } catch {
// //       setError(
// //         "Could not save this category. Check your Firebase security rules and try again."
// //       );
// //     } finally {
// //       setSaving(false);
// //     }
// //   };

// //   const toggleStatus = async (category: Category) => {
// //     if (!user?.uid || !applicationId) return;

// //     setError("");
// //     setSuccess("");

// //     try {
// //       await updateDoc(doc(db, "pharmacy_categories", category.id), {
// //         isActive: !category.isActive,
// //         updatedAt: serverTimestamp(),
// //       });

// //       setSuccess(
// //         `"${category.name}" is now ${
// //           category.isActive ? "inactive" : "active"
// //         }.`
// //       );
// //     } catch {
// //       setError("Unable to update category status.");
// //     }
// //   };

// //   const removeCategory = async (category: Category) => {
// //     if (!user?.uid || !applicationId) return;

// //     if (category.medicineCount > 0) {
// //       setError(
// //         `Cannot delete "${category.name}" because ${category.medicineCount} medicine(s) use it. Move those medicines to another category first.`
// //       );
// //       return;
// //     }

// //     const confirmed = window.confirm(
// //       `Delete the "${category.name}" category?`
// //     );

// //     if (!confirmed) return;

// //     setError("");
// //     setSuccess("");

// //     try {
// //       await deleteDoc(doc(db, "pharmacy_categories", category.id));

// //       if (editingId === category.id) resetForm();

// //       setSuccess("Category deleted successfully.");
// //     } catch {
// //       setError("Unable to delete this category. Please try again.");
// //     }
// //   };

// //   return (
// //     <main className="categories-page">
// //       <style jsx>{`
// //         .categories-page {
// //           min-height: 100%;
// //           padding: 28px;
// //           color: #242424;
// //           background: #fffaf6;
// //         }

// //         .header {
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
// //           grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
// //           gap: 17px;
// //         }

// //         .field {
// //           display: flex;
// //           flex-direction: column;
// //           gap: 8px;
// //           min-width: 0;
// //         }

// //         .full {
// //           grid-column: 1 / -1;
// //         }

// //         label {
// //           color: #444;
// //           font-size: 13px;
// //           font-weight: 700;
// //         }

// //         input,
// //         textarea {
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

// //         textarea {
// //           min-height: 90px;
// //           resize: vertical;
// //         }

// //         input:focus,
// //         textarea:focus {
// //           border-color: #f47b20;
// //           box-shadow: 0 0 0 3px rgba(244, 123, 32, 0.12);
// //         }

// //         .checkbox-row {
// //           display: flex;
// //           align-items: center;
// //           gap: 10px;
// //           min-height: 44px;
// //         }

// //         .checkbox-row input {
// //           width: 17px;
// //           min-height: auto;
// //           height: 17px;
// //           accent-color: #f47b20;
// //         }

// //         .checkbox-row label {
// //           font-weight: 600;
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

// //         .secondary {
// //           border: 1px solid #e7d9cd;
// //           color: #444;
// //           background: #fff;
// //         }

// //         .search {
// //           margin-bottom: 18px;
// //         }

// //         .search input {
// //           max-width: 460px;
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
// //           padding: 14px;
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

// //         .category-name {
// //           font-weight: 800;
// //         }

// //         .muted {
// //           display: block;
// //           margin-top: 5px;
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

// //         .active {
// //           color: #217247;
// //           background: #e9f8ef;
// //         }

// //         .inactive {
// //           color: #9c5b19;
// //           background: #fff0df;
// //         }

// //         .row-actions {
// //           display: flex;
// //           flex-wrap: wrap;
// //           gap: 6px;
// //         }

// //         .small-button {
// //           padding: 7px 9px;
// //           border: 1px solid #eadfd6;
// //           border-radius: 7px;
// //           color: #444;
// //           background: #fff;
// //           cursor: pointer;
// //           font-size: 11px;
// //           font-weight: 800;
// //         }

// //         .small-button:hover {
// //           border-color: #f0a16a;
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

// //         @media (max-width: 700px) {
// //           .categories-page {
// //             padding: 18px;
// //           }

// //           .panel {
// //             padding: 17px;
// //           }

// //           .form-grid {
// //             grid-template-columns: 1fr;
// //           }

// //           .full {
// //             grid-column: auto;
// //           }
// //         }
// //       `}</style>

// //       <header className="header">
// //         <p className="eyebrow">Pharmacy / Catalog</p>
// //         <h1>Medicine Categories</h1>
// //         <p className="subtitle">
// //           Organize medicines into categories for easier catalog management.
// //         </p>
// //       </header>

// //       {error && <div className="message error">{error}</div>}
// //       {success && <div className="message success">{success}</div>}

// //       <section className="panel">
// //         <h2 className="panel-title">
// //           {editingId ? "Edit Category" : "Create Category"}
// //         </h2>
// //         <p className="panel-description">
// //           Use clear category names to keep your pharmacy catalog organized.
// //         </p>

// //         <form onSubmit={handleSave}>
// //           <div className="form-grid">
// //             <div className="field">
// //               <label htmlFor="category-name">Category Name *</label>
// //               <input
// //                 id="category-name"
// //                 value={form.name}
// //                 onChange={(event) =>
// //                   setForm({ ...form, name: event.target.value })
// //                 }
// //                 placeholder="e.g. Tablets"
// //                 required
// //               />
// //             </div>

// //             <div className="field">
// //               <label>Category Status</label>
// //               <div className="checkbox-row">
// //                 <input
// //                   id="category-active"
// //                   type="checkbox"
// //                   checked={form.isActive}
// //                   onChange={(event) =>
// //                     setForm({ ...form, isActive: event.target.checked })
// //                   }
// //                 />
// //                 <label htmlFor="category-active">Category is active</label>
// //               </div>
// //             </div>

// //             <div className="field full">
// //               <label htmlFor="category-description">Description</label>
// //               <textarea
// //                 id="category-description"
// //                 value={form.description}
// //                 onChange={(event) =>
// //                   setForm({ ...form, description: event.target.value })
// //                 }
// //                 placeholder="Describe the medicines grouped in this category"
// //               />
// //             </div>
// //           </div>

// //           <div className="actions">
// //             <button
// //               type="submit"
// //               className="button primary"
// //               disabled={saving}
// //             >
// //               {saving
// //                 ? "Saving..."
// //                 : editingId
// //                   ? "Update Category"
// //                   : "Create Category"}
// //             </button>

// //             {editingId && (
// //               <button
// //                 type="button"
// //                 className="button secondary"
// //                 onClick={resetForm}
// //                 disabled={saving}
// //               >
// //                 Cancel Edit
// //               </button>
// //             )}
// //           </div>
// //         </form>
// //       </section>

// //       <section className="panel">
// //         <h2 className="panel-title">Your Categories</h2>
// //         <p className="panel-description">
// //           {loading
// //             ? "Loading categories..."
// //             : `${filteredCategories.length} categor(y/ies) found.`}
// //         </p>

// //         <div className="search">
// //           <input
// //             aria-label="Search medicine categories"
// //             value={search}
// //             onChange={(event) => setSearch(event.target.value)}
// //             placeholder="Search category name or description..."
// //           />
// //         </div>

// //         {loading ? (
// //           <div className="empty">Loading categories...</div>
// //         ) : filteredCategories.length === 0 ? (
// //           <div className="empty">
// //             No categories found. Create your first category above.
// //           </div>
// //         ) : (
// //           <div className="table-wrap">
// //             <table>
// //               <thead>
// //                 <tr>
// //                   <th>Category</th>
// //                   <th>Medicines</th>
// //                   <th>Status</th>
// //                   <th>Actions</th>
// //                 </tr>
// //               </thead>
// //               <tbody>
// //                 {filteredCategories.map((category) => (
// //                   <tr key={category.id}>
// //                     <td>
// //                       <span className="category-name">{category.name}</span>
// //                       {category.description && (
// //                         <span className="muted">{category.description}</span>
// //                       )}
// //                     </td>
// //                     <td>{category.medicineCount}</td>
// //                     <td>
// //                       <span
// //                         className={`pill ${
// //                           category.isActive ? "active" : "inactive"
// //                         }`}
// //                       >
// //                         {category.isActive ? "Active" : "Inactive"}
// //                       </span>
// //                     </td>
// //                     <td>
// //                       <div className="row-actions">
// //                         <button
// //                           type="button"
// //                           className="small-button"
// //                           onClick={() => startEditing(category)}
// //                         >
// //                           Edit
// //                         </button>
// //                         <button
// //                           type="button"
// //                           className="small-button"
// //                           onClick={() => void toggleStatus(category)}
// //                         >
// //                           {category.isActive ? "Deactivate" : "Activate"}
// //                         </button>
// //                         <button
// //                           type="button"
// //                           className="small-button"
// //                           onClick={() => void removeCategory(category)}
// //                         >
// //                           Delete
// //                         </button>
// //                       </div>
// //                     </td>
// //                   </tr>
// //                 ))}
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

// type Category = {
//   id: string;
//   name: string;
//   description: string;
//   isActive: boolean;
//   medicineCount: number;
// };

// const emptyForm = {
//   name: "",
//   description: "",
//   isActive: true,
// };

// export default function PharmacyCategoriesPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [categories, setCategories] = useState<Category[]>([]);
//   const [search, setSearch] = useState("");
//   const [form, setForm] = useState(emptyForm);
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setCategories([]);
//       setLoading(false);
//       return;
//     }

//     setLoading(true);

//     const categoriesQuery = query(
//       collection(db, "pharmacy_categories"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     const medicinesQuery = query(
//       collection(db, "pharmacy_medicines"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     let categoryRows: Category[] = [];
//     let medicineCategoryIds: string[] = [];
//     let categoriesLoaded = false;
//     let medicinesLoaded = false;

//     const updateRows = () => {
//       if (!categoriesLoaded || !medicinesLoaded) return;

//       setCategories(
//         categoryRows.map((category) => ({
//           ...category,
//           medicineCount: medicineCategoryIds.filter(
//             (categoryId) => categoryId === category.id
//           ).length,
//         }))
//       );

//       setLoading(false);
//     };

//     const unsubscribeCategories = onSnapshot(
//       categoriesQuery,
//       (snapshot) => {
//         categoryRows = snapshot.docs.map((item) => {
//           const data = item.data();

//           return {
//             id: item.id,
//             name: typeof data.name === "string" ? data.name : "",
//             description:
//               typeof data.description === "string" ? data.description : "",
//             isActive: data.isActive !== false,
//             medicineCount: 0,
//           };
//         });

//         categoriesLoaded = true;
//         updateRows();
//       },
//       () => {
//         setError(
//           "Unable to load categories. Check your Firebase permissions."
//         );
//         setLoading(false);
//       }
//     );

//     const unsubscribeMedicines = onSnapshot(
//       medicinesQuery,
//       (snapshot) => {
//         medicineCategoryIds = snapshot.docs.map((item) => {
//           const data = item.data();
//           return typeof data.categoryId === "string" ? data.categoryId : "";
//         });

//         medicinesLoaded = true;
//         updateRows();
//       },
//       () => {
//         setError("Unable to check medicine references for categories.");
//         setLoading(false);
//       }
//     );

//     return () => {
//       unsubscribeCategories();
//       unsubscribeMedicines();
//     };
//   }, [user?.uid, applicationId]);

//   const filteredCategories = useMemo(() => {
//     const searchText = search.trim().toLowerCase();

//     if (!searchText) return categories;

//     return categories.filter(
//       (category) =>
//         category.name.toLowerCase().includes(searchText) ||
//         category.description.toLowerCase().includes(searchText)
//     );
//   }, [categories, search]);

//   const resetForm = () => {
//     setForm(emptyForm);
//     setEditingId(null);
//   };

//   const startEditing = (category: Category) => {
//     setEditingId(category.id);
//     setForm({
//       name: category.name,
//       description: category.description,
//       isActive: category.isActive,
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
//     const description = form.description.trim();

//     if (!name) {
//       setError("Enter a category name.");
//       return;
//     }

//     const duplicateName = categories.some(
//       (category) =>
//         category.name.toLowerCase() === name.toLowerCase() &&
//         category.id !== editingId
//     );

//     if (duplicateName) {
//       setError("A category with this name already exists.");
//       return;
//     }

//     setSaving(true);

//     try {
//       const categoryData = {
//         applicationId,
//         ownerUid: user.uid,
//         name,
//         description,
//         isActive: form.isActive,
//         updatedAt: serverTimestamp(),
//       };

//       if (editingId) {
//         await updateDoc(
//           doc(db, "pharmacy_categories", editingId),
//           categoryData
//         );
//         setSuccess("Category updated successfully.");
//       } else {
//         await addDoc(collection(db, "pharmacy_categories"), {
//           ...categoryData,
//           createdAt: serverTimestamp(),
//         });
//         setSuccess("Category created successfully.");
//       }

//       resetForm();
//     } catch {
//       setError(
//         "Could not save this category. Check your Firebase security rules and try again."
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
//       await updateDoc(doc(db, "pharmacy_categories", category.id), {
//         isActive: !category.isActive,
//         updatedAt: serverTimestamp(),
//       });

//       setSuccess(
//         `"${category.name}" is now ${
//           category.isActive ? "inactive" : "active"
//         }.`
//       );
//     } catch {
//       setError("Unable to update category status.");
//     }
//   };

//   const removeCategory = async (category: Category) => {
//     if (!user?.uid || !applicationId) return;

//     if (category.medicineCount > 0) {
//       setError(
//         `Cannot delete "${category.name}" because ${category.medicineCount} medicine(s) use it. Move those medicines to another category first.`
//       );
//       return;
//     }

//     const confirmed = window.confirm(
//       `Delete the "${category.name}" category?`
//     );

//     if (!confirmed) return;

//     setError("");
//     setSuccess("");

//     try {
//       await deleteDoc(doc(db, "pharmacy_categories", category.id));

//       if (editingId === category.id) resetForm();

//       setSuccess("Category deleted successfully.");
//     } catch {
//       setError("Unable to delete this category. Please try again.");
//     }
//   };

//   return (
//     <main className="categories-page">
//       <style jsx>{`
//         .categories-page {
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
//           grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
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

//         .search {
//           margin-bottom: 18px;
//         }

//         .search input {
//           max-width: 460px;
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
//           padding: 14px;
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

//         .category-name {
//           font-weight: 800;
//         }

//         .muted {
//           display: block;
//           margin-top: 5px;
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
//           .categories-page {
//             padding: 18px;
//           }

//           .panel {
//             padding: 17px;
//           }

//           .form-grid {
//             grid-template-columns: 1fr;
//           }

//           .full {
//             grid-column: auto;
//           }
//         }
//       `}</style>

//       <header className="header">
//         <p className="eyebrow">Pharmacy / Catalog</p>
//         <h1>Medicine Categories</h1>
//         <p className="subtitle">
//           Organize medicines into clear categories for easier catalog
//           management.
//         </p>
//       </header>

//       {error && <div className="message error">{error}</div>}
//       {success && <div className="message success">{success}</div>}

//       <section className="panel">
//         <h2 className="panel-title">
//           {editingId ? "Edit Category" : "Create Category"}
//         </h2>
//         <p className="panel-description">
//           Use clear category names so medicines are easy to organize and find.
//         </p>

//         <form onSubmit={handleSave}>
//           <div className="form-grid">
//             <div className="field">
//               <label htmlFor="category-name">Category Name *</label>
//               <input
//                 id="category-name"
//                 value={form.name}
//                 onChange={(event) =>
//                   setForm({ ...form, name: event.target.value })
//                 }
//                 placeholder="e.g. Antibiotics, Pain Relief, Vitamins"
//                 required
//               />
//             </div>

//             <div className="field">
//               <label>Category Status</label>
//               <div className="checkbox-row">
//                 <input
//                   id="category-active"
//                   type="checkbox"
//                   checked={form.isActive}
//                   onChange={(event) =>
//                     setForm({ ...form, isActive: event.target.checked })
//                   }
//                 />
//                 <label htmlFor="category-active">Category is active</label>
//               </div>
//             </div>

//             <div className="field full">
//               <label htmlFor="category-description">Description</label>
//               <textarea
//                 id="category-description"
//                 value={form.description}
//                 onChange={(event) =>
//                   setForm({ ...form, description: event.target.value })
//                 }
//                 placeholder="Describe the medicines grouped in this category"
//               />
//             </div>
//           </div>

//           <div className="actions">
//             <button
//               type="submit"
//               className="button primary"
//               disabled={saving}
//             >
//               {saving
//                 ? "Saving..."
//                 : editingId
//                   ? "Update Category"
//                   : "Create Category"}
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
//         <h2 className="panel-title">Your Categories</h2>
//         <p className="panel-description">
//           {loading
//             ? "Loading categories..."
//             : `${filteredCategories.length} category(s) found.`}
//         </p>

//         <div className="search">
//           <input
//             aria-label="Search medicine categories"
//             value={search}
//             onChange={(event) => setSearch(event.target.value)}
//             placeholder="Search category name or description..."
//           />
//         </div>

//         {loading ? (
//           <div className="empty">Loading categories...</div>
//         ) : filteredCategories.length === 0 ? (
//           <div className="empty">
//             No categories found. Create your first category above.
//           </div>
//         ) : (
//           <div className="table-wrap">
//             <table>
//               <thead>
//                 <tr>
//                   <th>Category</th>
//                   <th>Medicines</th>
//                   <th>Status</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredCategories.map((category) => (
//                   <tr key={category.id}>
//                     <td>
//                       <span className="category-name">{category.name}</span>
//                       {category.description && (
//                         <span className="muted">{category.description}</span>
//                       )}
//                     </td>
//                     <td>{category.medicineCount}</td>
//                     <td>
//                       <span
//                         className={`pill ${
//                           category.isActive ? "active" : "inactive"
//                         }`}
//                       >
//                         {category.isActive ? "Active" : "Inactive"}
//                       </span>
//                     </td>
//                     <td>
//                       <div className="row-actions">
//                         <button
//                           type="button"
//                           className="small-button"
//                           onClick={() => startEditing(category)}
//                         >
//                           Edit
//                         </button>
//                         <button
//                           type="button"
//                           className="small-button"
//                           onClick={() => void toggleStatus(category)}
//                         >
//                           {category.isActive ? "Deactivate" : "Activate"}
//                         </button>
//                         <button
//                           type="button"
//                           className="small-button"
//                           onClick={() => void removeCategory(category)}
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

import ReadOnlyCategoriesView from "@/components/categories/ReadOnlyCategoriesView";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

export default function PharmacyCategoriesPage() {
  const { user } = useVendorDashboard();

  return (
    <ReadOnlyCategoriesView
      moduleId="PHARMACY"
      moduleLabel="Pharmacy"
      moduleHref="/pharmacy"
      itemsHref="/pharmacy/medicines"
      itemsLinkLabel="Go to Medicines"
      itemNoun="medicines"
      ownerUid={user?.uid}
    />
  );
}