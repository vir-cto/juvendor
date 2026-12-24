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

// type ShoppingProduct = {
//   id: string;
//   name: string;
//   sku: string;
//   brand: string;
//   categoryId: string;
//   categoryName: string;
//   description: string;
//   price: number;
//   stockQuantity: number;
//   isAvailable: boolean;
// };

// type Category = {
//   id: string;
//   name: string;
//   isActive: boolean;
// };

// const emptyForm = {
//   name: "",
//   sku: "",
//   brand: "",
//   categoryId: "",
//   description: "",
//   price: "",
//   stockQuantity: "0",
//   isAvailable: true,
// };

// const formatPrice = (value: number) =>
//   new Intl.NumberFormat("en-IN", {
//     style: "currency",
//     currency: "INR",
//     maximumFractionDigits: 2,
//   }).format(value);

// export default function ShoppingProductsPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [products, setProducts] = useState<ShoppingProduct[]>([]);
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
//       setProducts([]);
//       setCategories([]);
//       setLoading(false);
//       return;
//     }

//     setLoading(true);

//     const productsQuery = query(
//       collection(db, "shopping_products"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     const categoriesQuery = query(
//       collection(db, "shopping_categories"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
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
//               categoryId:
//                 typeof data.categoryId === "string" ? data.categoryId : "",
//               categoryName:
//                 typeof data.categoryName === "string"
//                   ? data.categoryName
//                   : "",
//               description:
//                 typeof data.description === "string" ? data.description : "",
//               price: Number(data.price) || 0,
//               stockQuantity: Math.max(0, Number(data.stockQuantity) || 0),
//               isAvailable: data.isAvailable !== false,
//             };
//           })
//         );

//         setLoading(false);
//       },
//       () => {
//         setError("Unable to load products. Check your Firebase permissions.");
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
//       () => setError("Unable to load product categories.")
//     );

//     return () => {
//       unsubscribeProducts();
//       unsubscribeCategories();
//     };
//   }, [user?.uid, applicationId]);

//   const filteredProducts = useMemo(() => {
//     const searchText = search.trim().toLowerCase();

//     return products.filter((product) => {
//       const matchesSearch =
//         !searchText ||
//         product.name.toLowerCase().includes(searchText) ||
//         product.sku.toLowerCase().includes(searchText) ||
//         product.brand.toLowerCase().includes(searchText) ||
//         product.description.toLowerCase().includes(searchText);

//       const matchesCategory =
//         categoryFilter === "ALL" || product.categoryId === categoryFilter;

//       return matchesSearch && matchesCategory;
//     });
//   }, [products, search, categoryFilter]);

//   const resetForm = () => {
//     setForm(emptyForm);
//     setEditingId(null);
//   };

//   const startEditing = (product: ShoppingProduct) => {
//     setEditingId(product.id);
//     setForm({
//       name: product.name,
//       sku: product.sku,
//       brand: product.brand,
//       categoryId: product.categoryId,
//       description: product.description,
//       price: String(product.price),
//       stockQuantity: String(product.stockQuantity),
//       isAvailable: product.isAvailable,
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
//     const sku = form.sku.trim();
//     const brand = form.brand.trim();
//     const description = form.description.trim();
//     const price = Number(form.price);
//     const stockQuantity = Number(form.stockQuantity);
//     const category = categories.find((item) => item.id === form.categoryId);

//     if (!name) {
//       setError("Enter a product name.");
//       return;
//     }

//     if (!sku) {
//       setError("Enter a unique product code or SKU.");
//       return;
//     }

//     if (!category) {
//       setError("Choose a valid product category.");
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

//     const duplicateSku = products.some(
//       (product) =>
//         product.sku.toLowerCase() === sku.toLowerCase() &&
//         product.id !== editingId
//     );

//     if (duplicateSku) {
//       setError("This SKU is already used by another product.");
//       return;
//     }

//     setSaving(true);

//     try {
//       const productData = {
//         applicationId,
//         ownerUid: user.uid,
//         name,
//         sku,
//         brand,
//         categoryId: category.id,
//         categoryName: category.name,
//         description,
//         price,
//         stockQuantity,
//         isAvailable: form.isAvailable,
//         updatedAt: serverTimestamp(),
//       };

//       let productId = editingId;

//       if (editingId) {
//         await updateDoc(doc(db, "shopping_products", editingId), productData);
//       } else {
//         const created = await addDoc(collection(db, "shopping_products"), {
//           ...productData,
//           createdAt: serverTimestamp(),
//         });

//         productId = created.id;
//       }

//       if (productId) {
//         await setDoc(
//           doc(db, "shopping_inventory", productId),
//           {
//             applicationId,
//             ownerUid: user.uid,
//             productId,
//             productName: name,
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
//           ? "Product updated successfully."
//           : "Product added successfully."
//       );
//       resetForm();
//     } catch {
//       setError(
//         "Could not save the product. Check your Firebase security rules and try again."
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   const toggleAvailability = async (product: ShoppingProduct) => {
//     if (!user?.uid || !applicationId) return;

//     setError("");
//     setSuccess("");

//     try {
//       await updateDoc(doc(db, "shopping_products", product.id), {
//         isAvailable: !product.isAvailable,
//         updatedAt: serverTimestamp(),
//       });

//       await setDoc(
//         doc(db, "shopping_inventory", product.id),
//         {
//           applicationId,
//           ownerUid: user.uid,
//           productId: product.id,
//           productName: product.name,
//           sku: product.sku,
//           isAvailable: !product.isAvailable,
//           updatedAt: serverTimestamp(),
//         },
//         { merge: true }
//       );

//       setSuccess(
//         `${product.name} is now ${
//           product.isAvailable ? "unavailable" : "available"
//         }.`
//       );
//     } catch {
//       setError("Unable to update product availability.");
//     }
//   };

//   const removeProduct = async (product: ShoppingProduct) => {
//     if (!user?.uid || !applicationId) return;

//     const confirmed = window.confirm(
//       `Delete "${product.name}"? Its inventory record will also be removed.`
//     );

//     if (!confirmed) return;

//     setError("");
//     setSuccess("");

//     try {
//       await deleteDoc(doc(db, "shopping_products", product.id));
//       await deleteDoc(doc(db, "shopping_inventory", product.id));

//       if (editingId === product.id) resetForm();

//       setSuccess("Product and inventory record deleted.");
//     } catch {
//       setError("Unable to delete this product. Please try again.");
//     }
//   };

//   return (
//     <main className="products-page">
//       <style jsx>{`
//         .products-page {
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
//           .products-page {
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
//         <p className="eyebrow">Shopping / Catalog</p>
//         <h1>Products</h1>
//         <p className="subtitle">
//           Add and maintain products available in your shopping store.
//         </p>
//       </header>

//       {error && <div className="message error">{error}</div>}
//       {success && <div className="message success">{success}</div>}

//       <section className="panel">
//         <h2 className="panel-title">
//           {editingId ? "Edit Product" : "Add New Product"}
//         </h2>
//         <p className="panel-description">
//           Enter the product name, category, selling price, and stock quantity.
//         </p>

//         <form onSubmit={handleSave}>
//           <div className="form-grid">
//             <div className="field">
//               <label htmlFor="product-name">Product Name *</label>
//               <input
//                 id="product-name"
//                 value={form.name}
//                 onChange={(event) =>
//                   setForm({ ...form, name: event.target.value })
//                 }
//                 placeholder="e.g. Cotton T-shirt"
//                 required
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="product-sku">SKU / Product Code *</label>
//               <input
//                 id="product-sku"
//                 value={form.sku}
//                 onChange={(event) =>
//                   setForm({ ...form, sku: event.target.value })
//                 }
//                 placeholder="e.g. TSHIRT-001"
//                 required
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="product-brand">Brand</label>
//               <input
//                 id="product-brand"
//                 value={form.brand}
//                 onChange={(event) =>
//                   setForm({ ...form, brand: event.target.value })
//                 }
//                 placeholder="Brand name"
//               />
//             </div>

//             <div className="field">
//               <label htmlFor="product-category">Category *</label>
//               <select
//                 id="product-category"
//                 value={form.categoryId}
//                 onChange={(event) =>
//                   setForm({ ...form, categoryId: event.target.value })
//                 }
//                 required
//               >
//                 <option value="">Select a category</option>
//                 {categories
//                   .filter(
//                     (category) =>
//                       category.isActive || category.id === form.categoryId
//                   )
//                   .map((category) => (
//                     <option value={category.id} key={category.id}>
//                       {category.name}
//                     </option>
//                   ))}
//               </select>
//               {categories.length === 0 && (
//                 <span className="muted">
//                   Create a category before adding products.
//                 </span>
//               )}
//             </div>

//             <div className="field">
//               <label htmlFor="product-price">Selling Price (₹) *</label>
//               <input
//                 id="product-price"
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
//               <label htmlFor="product-stock">Initial Stock Quantity *</label>
//               <input
//                 id="product-stock"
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

//             <div className="field">
//               <label>Availability</label>
//               <div className="checkbox-row">
//                 <input
//                   id="product-available"
//                   type="checkbox"
//                   checked={form.isAvailable}
//                   onChange={(event) =>
//                     setForm({ ...form, isAvailable: event.target.checked })
//                   }
//                 />
//                 <label htmlFor="product-available">
//                   Product is available
//                 </label>
//               </div>
//             </div>

//             <div className="field full">
//               <label htmlFor="product-description">Description</label>
//               <textarea
//                 id="product-description"
//                 value={form.description}
//                 onChange={(event) =>
//                   setForm({ ...form, description: event.target.value })
//                 }
//                 placeholder="Product details, size, material, colour, or other information"
//               />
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
//                   ? "Update Product"
//                   : "Save Product"}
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
//         <h2 className="panel-title">Product Catalog</h2>
//         <p className="panel-description">
//           {loading
//             ? "Loading products..."
//             : `${filteredProducts.length} product(s) found.`}
//         </p>

//         <div className="filters">
//           <input
//             aria-label="Search products"
//             value={search}
//             onChange={(event) => setSearch(event.target.value)}
//             placeholder="Search by product name, SKU, brand, or description..."
//           />

//           <select
//             aria-label="Filter products by category"
//             value={categoryFilter}
//             onChange={(event) => setCategoryFilter(event.target.value)}
//           >
//             <option value="ALL">All Categories</option>
//             {categories.map((category) => (
//               <option value={category.id} key={category.id}>
//                 {category.name}
//               </option>
//             ))}
//           </select>
//         </div>

//         {loading ? (
//           <div className="empty">Loading products...</div>
//         ) : filteredProducts.length === 0 ? (
//           <div className="empty">
//             No products found. Add a product above or change your filters.
//           </div>
//         ) : (
//           <div className="table-wrap">
//             <table>
//               <thead>
//                 <tr>
//                   <th>Product</th>
//                   <th>Category</th>
//                   <th>Price</th>
//                   <th>Stock</th>
//                   <th>Status</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredProducts.map((product) => (
//                   <tr key={product.id}>
//                     <td>
//                       <span className="product-name">{product.name}</span>
//                       <span className="muted">SKU: {product.sku}</span>
//                       {product.brand && (
//                         <span className="muted">Brand: {product.brand}</span>
//                       )}
//                       {product.description && (
//                         <span className="muted">{product.description}</span>
//                       )}
//                     </td>
//                     <td>{product.categoryName || "Uncategorized"}</td>
//                     <td>{formatPrice(product.price)}</td>
//                     <td>{product.stockQuantity}</td>
//                     <td>
//                       <span
//                         className={`pill ${
//                           product.isAvailable ? "active" : "inactive"
//                         }`}
//                       >
//                         {product.isAvailable ? "Available" : "Unavailable"}
//                       </span>
//                     </td>
//                     <td>
//                       <div className="row-actions">
//                         <button
//                           type="button"
//                           className="small-button"
//                           onClick={() => startEditing(product)}
//                         >
//                           Edit
//                         </button>
//                         <button
//                           type="button"
//                           className="small-button"
//                           onClick={() => void toggleAvailability(product)}
//                         >
//                           {product.isAvailable ? "Disable" : "Enable"}
//                         </button>
//                         <button
//                           type="button"
//                           className="small-button"
//                           onClick={() => void removeProduct(product)}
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
import ImageUploader from "@/components/catalog/ImageUploader";
import ShoppingVariants, {
  parseVariants,
  serializeVariants,
  validateVariants,
  type VariantInput,
} from "@/components/catalog/ShoppingVariants";
import { useModuleCategories } from "@/hooks/useModuleCategories";
type ShoppingProduct = {
  id: string;
  name: string;
  sku: string;
  brand: string;
  categoryId: string;
  categoryName: string;
  description: string;
  mrp: number;
  sellingPrice: number;
  discount: number;
  stockQuantity: number;
  isAvailable: boolean;
  imageURLs: string[];
  variants: VariantInput[];
};


const emptyForm = {
  name: "",
  sku: "",
  brand: "",
  categoryId: "",
  description: "",
  mrp: "",
  sellingPrice: "",
  discount: "0",
  stockQuantity: "0",
  isAvailable: true,
  imageURLs: [] as string[],
  variants: [] as VariantInput[],
};

const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);

export default function ShoppingProductsPage() {
  const { user, applicationId } = useVendorDashboard();

  const [products, setProducts] = useState<ShoppingProduct[]>([]);
  const [form, setForm] = useState(emptyForm);

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useModuleCategories("SHOPPING", user?.uid);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

    useEffect(() => {
    if (!user?.uid || !applicationId) {
      setProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const productsQuery = query(
      collection(db, "shopping_products"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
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
              stockQuantity: Math.max(0, Number(data.stockQuantity) || 0),
              isAvailable: data.isAvailable !== false,
              imageURLs: Array.isArray(data.imageURLs)
                ? data.imageURLs.filter((url: unknown): url is string => typeof url === "string")
                : [],
              variants: parseVariants(data.variants),
            };
          })
        );

        setLoading(false);
      },
      () => {
        setError(
          "Unable to load products. Check your Firebase permissions."
        );
        setLoading(false);
      }
    );

    return () => {
      unsubscribeProducts();
    };
  }, [user?.uid, applicationId]);
  const filteredProducts = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        !searchText ||
        product.name.toLowerCase().includes(searchText) ||
        product.sku.toLowerCase().includes(searchText) ||
        product.brand.toLowerCase().includes(searchText) ||
        product.description.toLowerCase().includes(searchText);

      const matchesCategory =
        categoryFilter === "ALL" || product.categoryId === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, categoryFilter]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const startEditing = (product: ShoppingProduct) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      brand: product.brand,
      categoryId: product.categoryId,
      description: product.description,
      mrp: String(product.mrp),
      sellingPrice: String(product.sellingPrice),
      discount: String(product.discount),
      stockQuantity: String(product.stockQuantity),
      isAvailable: product.isAvailable,
      imageURLs: product.imageURLs,
      variants: product.variants,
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
    const sku = form.sku.trim();
    const brand = form.brand.trim();
    const description = form.description.trim();
    const mrp = Number(form.mrp);
    const sellingPrice = Number(form.sellingPrice);
    const discount = Number(form.discount);
    const stockQuantity = Number(form.stockQuantity);
    const category = categories.find((item) => item.id === form.categoryId);

    if (!name) {
      setError("Enter a product name.");
      return;
    }

    if (!sku) {
      setError("Enter a unique product code or SKU.");
      return;
    }

    if (!category) {
      setError("Choose a valid product category.");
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

    const duplicateSku = products.some(
      (product) =>
        product.sku.toLowerCase() === sku.toLowerCase() &&
        product.id !== editingId
    );

    if (duplicateSku) {
      setError("This SKU is already used by another product.");
      return;
    }

    const variantProblem = validateVariants(form.variants);
    if (variantProblem) {
      setError(variantProblem);
      return;
    }

    const variantList = serializeVariants(form.variants);
    const hasVariants = variantList.length > 0;
    const finalMrp = hasVariants ? Math.min(...variantList.map((v) => v.mrp)) : mrp;
    const finalSelling = hasVariants ? Math.min(...variantList.map((v) => v.sellingPrice)) : sellingPrice;
    const finalStock = hasVariants
      ? variantList.reduce((sum, v) => sum + v.stockQuantity, 0)
      : stockQuantity;

    setSaving(true);

    try {
      const productData = {
        applicationId,
        ownerUid: user.uid,
        name,
        sku,
        brand,
        categoryId: category.id,
        categoryName: category.name,
        description,
        mrp: finalMrp,
        sellingPrice: finalSelling,
        discount,
        price: finalSelling,
        mrpPaise: Math.round(finalMrp * 100),
        sellingPricePaise: Math.round(finalSelling * 100),
        pricePaise: Math.round(finalSelling * 100), // backward compatibility
        stockQuantity: finalStock,
        imageURLs: form.imageURLs,
        variants: variantList,
        isAvailable: form.isAvailable && finalStock > 0,
        updatedAt: serverTimestamp(),
      };

      let productId = editingId;

      if (editingId) {
        await updateDoc(doc(db, "shopping_products", editingId), productData);
      } else {
        const created = await addDoc(collection(db, "shopping_products"), {
          ...productData,
          createdAt: serverTimestamp(),
        });
        productId = created.id;
      }

      if (productId) {
        await setDoc(
          doc(db, "shopping_inventory", productId),
          {
            applicationId,
            ownerUid: user.uid,
            productId,
            productName: name,
            sku,
            quantity: finalStock,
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
          ? "Product updated successfully."
          : "Product added successfully."
      );
      resetForm();
    } catch {
      setError(
        "Could not save the product. Check your Firebase security rules and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async (product: ShoppingProduct) => {
    if (!user?.uid || !applicationId) return;

    setError("");
    setSuccess("");

    try {
      await updateDoc(doc(db, "shopping_products", product.id), {
        isAvailable: !product.isAvailable,
        updatedAt: serverTimestamp(),
      });

      await setDoc(
        doc(db, "shopping_inventory", product.id),
        {
          applicationId,
          ownerUid: user.uid,
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          isAvailable: !product.isAvailable,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setSuccess(
        `${product.name} is now ${
          product.isAvailable ? "unavailable" : "available"
        }.`
      );
    } catch {
      setError("Unable to update product availability.");
    }
  };

  const removeProduct = async (product: ShoppingProduct) => {
    if (!user?.uid || !applicationId) return;

    const confirmed = window.confirm(
      `Delete "${product.name}"? Its inventory record will also be removed.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteDoc(doc(db, "shopping_products", product.id));
      await deleteDoc(doc(db, "shopping_inventory", product.id));

      if (editingId === product.id) resetForm();

      setSuccess("Product and inventory record deleted.");
    } catch {
      setError("Unable to delete this product. Please try again.");
    }
  };

  return (
    <main className="products-page">
      
<style jsx>{`
  .products-page {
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
    margin: 9px 0 0;
    color: #d5deeb;
    font-size: 13px;
    line-height: 1.7;
  }

  .panel {
    min-width: 0;
    padding: 23px;
    margin-bottom: 22px;
    border: 1px solid #e4eaf2;
    border-radius: 15px;
    background: #fff;
    box-shadow: 0 3px 12px rgba(7,21,45,.035);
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

  .full {
    grid-column: 1 / -1;
  }

  label {
    color: #34445c;
    font-size: 12px;
    font-weight: 750;
  }

  input,
  select,
  textarea {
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

  textarea {
    min-height: 95px;
    resize: vertical;
  }

  input:focus,
  select:focus,
  textarea:focus {
    border-color: #f47719;
    box-shadow: 0 0 0 3px rgba(244,119,25,.12);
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

  .filters input,
  .filters select {
    min-width: 0;
  }

  .table-wrap {
    width: 100%;
    overflow-x: auto;
    border: 1px solid #e4eaf2;
    border-radius: 11px;
  }

  table {
    width: 100%;
    min-width: 950px;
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
    overflow-wrap: anywhere;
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

  .active {
    color: #237a43;
    background: #e9f9ee;
  }

  .inactive {
    color: #a9510c;
    background: #fff1e4;
  }

  .row-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .small-button {
    min-height: 32px;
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

  .message {
    margin-bottom: 16px;
    padding: 13px 15px;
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

  @media (max-width: 700px) {
    .products-page {
      padding: 16px;
    }

    .header {
      padding: 20px;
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
`}</style>


      <header className="header">
        <p className="eyebrow">Shopping / Catalog</p>
        <h1>Products</h1>
        <p className="subtitle">
          Add and maintain products with MRP, selling price and brand details.
        </p>
      </header>

{(error || categoriesError) && (
  <div className="message error">{error || categoriesError}</div>
)}      {success && <div className="message success">{success}</div>}

      <section className="panel">
        <h2 className="panel-title">
          {editingId ? "Edit Product" : "Add New Product"}
        </h2>
        <p className="panel-description">
          MRP is required. Selling price cannot be higher than MRP.
        </p>

        <form onSubmit={handleSave}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="product-name">Product Name *</label>
              <input
                id="product-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Cotton T-shirt"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="product-sku">SKU / Product Code *</label>
              <input
                id="product-sku"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="e.g. TSHIRT-001"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="product-brand">Brand</label>
              <input
                id="product-brand"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                placeholder="Brand name"
              />
            </div>

            <div className="field">
              <label htmlFor="product-category">Category *</label>
              <select
                id="product-category"
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
                required
              >
                <option value="">Select a category</option>
                {categories
                  .filter(
                    (c) => c.isActive || c.id === form.categoryId
                  )
                  .map((category) => (
                    <option value={category.id} key={category.id}>
                      {category.name}
                    </option>
                  ))}
              </select>
              {!categoriesLoading && categories.length === 0 && (
  <span className="muted">
    No categories available. Categories are managed by JuERP. Contact
    support if yours are missing.
  </span>
)}
            </div>

            <div className="field">
              <label htmlFor="product-mrp">MRP (₹) *</label>
              <input
                id="product-mrp"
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
              <label htmlFor="product-selling">Selling Price (₹) *</label>
              <input
                id="product-selling"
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
              <label htmlFor="product-discount">Discount (₹)</label>
              <input
                id="product-discount"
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
              <label htmlFor="product-stock">Initial Stock Quantity *</label>
              <input
                id="product-stock"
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

            <div className="field">
              <label>Availability</label>
              <div className="checkbox-row">
                <input
                  id="product-available"
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(e) =>
                    setForm({ ...form, isAvailable: e.target.checked })
                  }
                />
                <label htmlFor="product-available">
                  Product is available
                </label>
              </div>
            </div>

            {user?.uid && (
              <div className="field full">
                <ImageUploader
                  value={form.imageURLs}
                  onChange={(imageURLs) => setForm({ ...form, imageURLs })}
                  ownerUid={user.uid}
                  moduleId="SHOPPING"
                  disabled={saving}
                />
              </div>
            )}

            <div className="field full">
              <ShoppingVariants
                value={form.variants}
                disabled={saving}
                onChange={(variants) => setForm({ ...form, variants })}
              />
            </div>

            <div className="field full">
              <label htmlFor="product-description">Description</label>
              <textarea
                id="product-description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Product details, size, material, colour, or other information"
              />
            </div>
          </div>

          <div className="actions">
            <button
              type="submit"
              className="button primary"
              disabled={saving || categories.length === 0}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Product"
                  : "Save Product"}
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
        <h2 className="panel-title">Product Catalog</h2>
        <p className="panel-description">
          {loading
            ? "Loading products..."
            : `${filteredProducts.length} product(s) found.`}
        </p>

        <div className="filters">
          <input
            aria-label="Search products"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name, SKU, brand, or description..."
          />

          <select
            aria-label="Filter products by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="ALL">All Categories</option>
            {categories.map((category) => (
              <option value={category.id} key={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="empty">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty">
            No products found. Add a product above or change your filters.
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>MRP</th>
                  <th>Selling</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <span className="product-name">{product.name}</span>
                      <span className="muted">SKU: {product.sku}</span>
                      {product.brand && (
                        <span className="muted">Brand: {product.brand}</span>
                      )}
                      {product.description && (
                        <span className="muted">{product.description}</span>
                      )}
                    </td>
                    <td>{product.categoryName || "Uncategorized"}</td>
                    <td>{formatPrice(product.mrp)}</td>
                    <td>{formatPrice(product.sellingPrice)}</td>
                    <td>{product.stockQuantity}</td>
                    <td>
                      <span
                        className={`pill ${
                          product.isAvailable ? "active" : "inactive"
                        }`}
                      >
                        {product.isAvailable ? "Available" : "Unavailable"}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="small-button"
                          onClick={() => startEditing(product)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="small-button"
                          onClick={() => void toggleAvailability(product)}
                        >
                          {product.isAvailable ? "Disable" : "Enable"}
                        </button>
                        <button
                          type="button"
                          className="small-button"
                          onClick={() => void removeProduct(product)}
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