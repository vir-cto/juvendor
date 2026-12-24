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

// type Product = {
//   id: string;
//   name: string;
//   sku: string;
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

// export default function MartProductsPage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [products, setProducts] = useState<Product[]>([]);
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
//       collection(db, "mart_products"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     const categoriesQuery = query(
//       collection(db, "mart_categories"),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", user.uid)
//     );

//     const unsubscribeProducts = onSnapshot(
//       productsQuery,
//       (snapshot) => {
//         const rows: Product[] = snapshot.docs.map((item) => {
//           const data = item.data();

//           return {
//             id: item.id,
//             name: typeof data.name === "string" ? data.name : "",
//             sku: typeof data.sku === "string" ? data.sku : "",
//             categoryId:
//               typeof data.categoryId === "string" ? data.categoryId : "",
//             categoryName:
//               typeof data.categoryName === "string" ? data.categoryName : "",
//             description:
//               typeof data.description === "string" ? data.description : "",
//             price: Number(data.price) || 0,
//             stockQuantity: Number(data.stockQuantity) || 0,
//             isAvailable: data.isAvailable !== false,
//           };
//         });

//         setProducts(rows);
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

//   const startEditing = (product: Product) => {
//     setEditingId(product.id);
//     setForm({
//       name: product.name,
//       sku: product.sku,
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
//     const description = form.description.trim();
//     const price = Number(form.price);
//     const stockQuantity = Number(form.stockQuantity);
//     const category = categories.find((item) => item.id === form.categoryId);

//     if (!name) {
//       setError("Enter a product name.");
//       return;
//     }

//     if (!sku) {
//       setError("Enter a product SKU or product code.");
//       return;
//     }

//     if (!category) {
//       setError("Choose a valid category before saving the product.");
//       return;
//     }

//     if (!Number.isFinite(price) || price < 0) {
//       setError("Enter a valid price greater than or equal to zero.");
//       return;
//     }

//     if (
//       !Number.isInteger(stockQuantity) ||
//       stockQuantity < 0
//     ) {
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
//         await updateDoc(doc(db, "mart_products", editingId), productData);
//       } else {
//         const created = await addDoc(collection(db, "mart_products"), {
//           ...productData,
//           createdAt: serverTimestamp(),
//         });

//         productId = created.id;
//       }

//       if (productId) {
//         await setDoc(
//           doc(db, "mart_inventory", productId),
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

//       setSuccess(editingId ? "Product updated successfully." : "Product added successfully.");
//       resetForm();
//     } catch {
//       setError(
//         "Could not save the product. Check your Firebase configuration and security rules, then try again."
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   const toggleAvailability = async (product: Product) => {
//     if (!user?.uid || !applicationId) return;

//     setError("");
//     setSuccess("");

//     try {
//       await updateDoc(doc(db, "mart_products", product.id), {
//         isAvailable: !product.isAvailable,
//         updatedAt: serverTimestamp(),
//       });

//       await setDoc(
//         doc(db, "mart_inventory", product.id),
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
//         `${product.name} is now ${product.isAvailable ? "unavailable" : "available"}.`
//       );
//     } catch {
//       setError("Unable to update product availability.");
//     }
//   };

//   const removeProduct = async (product: Product) => {
//     if (!user?.uid || !applicationId) return;

//     const confirmed = window.confirm(
//       `Delete "${product.name}"? This will also remove its inventory record.`
//     );

//     if (!confirmed) return;

//     setError("");
//     setSuccess("");

//     try {
//       await deleteDoc(doc(db, "mart_products", product.id));
//       await deleteDoc(doc(db, "mart_inventory", product.id));

//       if (editingId === product.id) resetForm();

//       setSuccess("Product and its inventory record deleted.");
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

//         .field.full {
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
//           text-decoration: none;
//         }

//         .button:disabled {
//           cursor: not-allowed;
//           opacity: 0.6;
//         }

//         .primary {
//           color: white;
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

//         .danger {
//           color: #a42b2b;
//           background: #fff0f0;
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

//           .field.full {
//             grid-column: auto;
//           }
//         }
//       `}</style>

//       <header className="header">
//         <div>
//           <p className="eyebrow">MART / Catalog</p>
//           <h1>Products</h1>
//           <p className="subtitle">
//             Create and manage the products listed in your store.
//           </p>
//         </div>
//       </header>

//       {error && <div className="message error">{error}</div>}
//       {success && <div className="message success">{success}</div>}

//       <section className="panel">
//         <h2 className="panel-title">
//           {editingId ? "Edit Product" : "Add New Product"}
//         </h2>
//         <p className="panel-description">
//           Enter accurate product information, pricing, and starting stock.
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
//                 placeholder="e.g. Basmati Rice 1 kg"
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
//                 placeholder="e.g. RICE-001"
//                 required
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
//                   .filter((category) => category.isActive || category.id === form.categoryId)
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
//                   Product is available for sale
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
//                 placeholder="Product details, size, brand, or other useful information"
//               />
//             </div>
//           </div>

//           <div className="actions">
//             <button
//               className="button primary"
//               type="submit"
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
//                 className="button secondary"
//                 type="button"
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
//             ? "Loading your products..."
//             : `${filteredProducts.length} product(s) found.`}
//         </p>

//         <div className="filters">
//           <input
//             aria-label="Search products"
//             value={search}
//             onChange={(event) => setSearch(event.target.value)}
//             placeholder="Search by product name, SKU, or description..."
//           />

//           <select
//             aria-label="Filter by category"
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
//             No products found. Add a product above or change your search filters.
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
//                       {product.description && (
//                         <span className="muted">{product.description}</span>
//                       )}
//                     </td>
//                     <td>{product.categoryName || "Uncategorized"}</td>
//                     <td>{formatPrice(product.price)}</td>
//                     <td>{product.stockQuantity}</td>
//                     <td>
//                       <span
//                         className={`pill ${product.isAvailable ? "active" : "inactive"}`}
//                       >
//                         {product.isAvailable ? "Available" : "Unavailable"}
//                       </span>
//                     </td>
//                     <td>
//                       <div className="row-actions">
//                         <button
//                           className="small-button"
//                           type="button"
//                           onClick={() => startEditing(product)}
//                         >
//                           Edit
//                         </button>
//                         <button
//                           className="small-button"
//                           type="button"
//                           onClick={() => void toggleAvailability(product)}
//                         >
//                           {product.isAvailable ? "Disable" : "Enable"}
//                         </button>
//                         <button
//                           className="small-button"
//                           type="button"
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
import Link from "next/link";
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
import ImageUploader from "@/components/catalog/ImageUploader";

type Product = {
  id: string;
  name: string;
  sku: string;
  brand: string;
  categoryId: string;
  categoryName: string;
  description: string;
  unit: string;
  packSize: string;
  mrp: number;
  sellingPrice: number;
  discount: number;
  stockQuantity: number;
  isAvailable: boolean;
  imageURLs: string[];
  hsnCode: string;
  gstPercent: number;
  barcode: string;
  maxQtyPerOrder: number;
};

const emptyForm = {
  name: "",
  sku: "",
  brand: "",
  categoryId: "",
  description: "",
  unit: "piece",
  packSize: "",
  mrp: "",
  sellingPrice: "",
  discount: "0",
  stockQuantity: "0",
  isAvailable: true,
  imageURLs: [] as string[],
  hsnCode: "",
  gstPercent: "5",
  barcode: "",
  maxQtyPerOrder: "",
};

const UNIT_OPTIONS = [
  { value: "piece", label: "Piece" },
  { value: "kg", label: "Kilogram (kg)" },
  { value: "g", label: "Gram (g)" },
  { value: "litre", label: "Litre (L)" },
  { value: "ml", label: "Millilitre (ml)" },
  { value: "pack", label: "Pack" },
  { value: "dozen", label: "Dozen" },
];

const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);

export default function MartProductsPage() {
  const { user, applicationId } = useVendorDashboard();

  const [products, setProducts] = useState<Product[]>([]);
  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useModuleCategories("MART", user?.uid);

  const [form, setForm] = useState(emptyForm);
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
      collection(db, "mart_products"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    const unsubscribeProducts = onSnapshot(
      productsQuery,
      (snapshot) => {
        const rows: Product[] = snapshot.docs.map((item) => {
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
            unit: typeof data.unit === "string" ? data.unit : "piece",
            packSize:
              typeof data.packSize === "string" ? data.packSize : "",
            mrp: Number(data.mrpPaise != null ? Number(data.mrpPaise) / 100 : data.mrp) || 0,
            sellingPrice: Number(data.sellingPricePaise != null ? Number(data.sellingPricePaise) / 100 : data.sellingPrice ?? data.price) || 0,
            discount: Number(data.discount) || 0,
            stockQuantity: Number(data.stockQuantity) || 0,
            isAvailable: data.isAvailable !== false,
            imageURLs: Array.isArray(data.imageURLs)
              ? data.imageURLs.filter(
                  (url: unknown): url is string => typeof url === "string"
                )
              : [],
            hsnCode:
              typeof data.hsnCode === "string" ? data.hsnCode : "",
            gstPercent:
              data.gstPercent === undefined
                ? 5
                : Number(data.gstPercent) || 0,
            barcode:
              typeof data.barcode === "string" ? data.barcode : "",
            maxQtyPerOrder: Number(data.maxQtyPerOrder) || 0,
          };
        });

        setProducts(rows);
        setLoading(false);
      },
      () => {
        setError("Unable to load products. Check your Firebase permissions.");
        setLoading(false);
      }
    );

    return () => unsubscribeProducts();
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
        categoryFilter === "ALL" ||
        product.categoryId === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, categoryFilter]);

  const availableCount = products.filter(
    (product) => product.isAvailable
  ).length;

  const unavailableCount = products.length - availableCount;

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const startEditing = (product: Product) => {
    setEditingId(product.id);

    setForm({
      name: product.name,
      sku: product.sku,
      brand: product.brand,
      categoryId: product.categoryId,
      description: product.description,
      unit: product.unit,
      packSize: product.packSize,
      mrp: String(product.mrp),
      sellingPrice: String(product.sellingPrice),
      discount: String(product.discount),
      stockQuantity: String(product.stockQuantity),
      isAvailable: product.isAvailable,
      imageURLs: product.imageURLs,
      hsnCode: product.hsnCode,
      gstPercent: String(product.gstPercent),
      barcode: product.barcode,
      maxQtyPerOrder:
        product.maxQtyPerOrder > 0
          ? String(product.maxQtyPerOrder)
          : "",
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
    const unit = form.unit;
    const packSize = form.packSize.trim();
    const mrp = Number(form.mrp);
    const sellingPrice = Number(form.sellingPrice);
    const discount = Number(form.discount);
    const stockQuantity = Number(form.stockQuantity);
    const category = categories.find(
      (item) => item.id === form.categoryId
    );

    if (!name) {
      setError("Enter a product name.");
      return;
    }

    if (!sku) {
      setError("Enter a product SKU or product code.");
      return;
    }

    if (!category) {
      setError("Choose a valid category before saving the product.");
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

    const hsnCode = form.hsnCode.trim();

    if (hsnCode && !/^\d{4,8}$/.test(hsnCode)) {
      setError("HSN code must be 4 to 8 digits.");
      return;
    }

    const barcode = form.barcode.trim();

    if (barcode && !/^\d{8,14}$/.test(barcode)) {
      setError("Barcode must be 8 to 14 digits.");
      return;
    }

    const gstPercent = Number(form.gstPercent);

    if (![0, 5, 12, 18, 28].includes(gstPercent)) {
      setError("Choose a valid GST rate.");
      return;
    }

    const maxQtyPerOrder =
      form.maxQtyPerOrder.trim() === ""
        ? 0
        : Number(form.maxQtyPerOrder);

    if (
      !Number.isInteger(maxQtyPerOrder) ||
      maxQtyPerOrder < 0
    ) {
      setError(
        "Maximum quantity per order must be a whole number. Leave it blank for no limit."
      );
      return;
    }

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
        unit,
        packSize,
        mrp,
        sellingPrice,
        discount,
        price: sellingPrice,
        mrpPaise: Math.round(mrp * 100),
        sellingPricePaise: Math.round(sellingPrice * 100),
        pricePaise: Math.round(sellingPrice * 100),
        stockQuantity,
        isAvailable: form.isAvailable,
        imageURLs: form.imageURLs,
        hsnCode,
        gstPercent,
        barcode,
        maxQtyPerOrder,
        updatedAt: serverTimestamp(),
      };

      let productId = editingId;

      if (editingId) {
        await updateDoc(
          doc(db, "mart_products", editingId),
          productData
        );
      } else {
        const created = await addDoc(
          collection(db, "mart_products"),
          {
            ...productData,
            createdAt: serverTimestamp(),
          }
        );

        productId = created.id;
      }

      if (productId) {
        await setDoc(
          doc(db, "mart_inventory", productId),
          {
            applicationId,
            ownerUid: user.uid,
            productId,
            productName: name,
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
          ? "Product updated successfully."
          : "Product added successfully."
      );

      resetForm();
    } catch {
      setError(
        "Could not save the product. Check your Firebase configuration and security rules, then try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async (product: Product) => {
    if (!user?.uid || !applicationId) return;

    setError("");
    setSuccess("");

    try {
      await updateDoc(doc(db, "mart_products", product.id), {
        isAvailable: !product.isAvailable,
        updatedAt: serverTimestamp(),
      });

      await setDoc(
        doc(db, "mart_inventory", product.id),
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

  const removeProduct = async (product: Product) => {
    if (!user?.uid || !applicationId) return;

    const confirmed = window.confirm(
      `Delete "${product.name}"? This will also remove its inventory record.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteDoc(doc(db, "mart_products", product.id));
      await deleteDoc(doc(db, "mart_inventory", product.id));

      if (editingId === product.id) resetForm();

      setSuccess("Product and its inventory record deleted.");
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
          background: #fff;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.035);
        }

        .panel-title {
          margin: 0;
          color: #07152d;
          font-size: 18px;
          font-weight: 800;
        }

        .panel-description {
          margin: 6px 0 20px;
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

        .field.full {
          grid-column: 1 / -1;
        }

        .field label {
          color: #34445c;
          font-size: 12px;
          font-weight: 700;
        }

        .field input,
        .field select,
        .field textarea {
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
          min-height: 88px;
          resize: vertical;
        }

        .field input:focus,
        .field select:focus,
        .field textarea:focus {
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

        .filter-input:focus,
        .filter-select:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.12);
        }

        .table-wrap {
          width: 100%;
          overflow-x: auto;
          border: 1px solid #e4eaf2;
          border-radius: 12px;
        }

        table {
          width: 100%;
          min-width: 850px;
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
          color: #9c5b19;
          background: #fff0df;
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
          padding: 35px 18px;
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

        .catalog-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 18px;
        }

        .catalog-count {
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
          .products-page {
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

          .field.full {
            grid-column: auto;
          }
        }

        @media (max-width: 450px) {
          .stats {
            gap: 9px;
          }

          .stat-card {
            padding: 13px;
          }

          .stat-value {
            font-size: 23px;
          }

          .actions .button {
            width: 100%;
          }

          .catalog-heading {
            flex-direction: column;
          }
        }
      `}</style>

      <Link href="/mart" className="back-link">
        ← Mart Dashboard
      </Link>

      <section className="hero">
        <div>
          <div className="hero-label">JUONE · MART / CATALOG</div>
          <h1>Product Management</h1>
          <p>
            Add and manage your grocery products, pricing, images, categories,
            stock quantities and product availability.
          </p>
        </div>
        <div className="hero-icon">▦</div>
      </section>

      <div className="messages">
        {(error || categoriesError) && (
          <div className="message error" role="alert">
            {error || categoriesError}
          </div>
        )}
        {success && (
          <div className="message success" role="status">
            {success}
          </div>
        )}
      </div>

      <section className="stats">
        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Total products</span>
            <span className="stat-icon">▦</span>
          </div>
          <div className="stat-value">
            {loading ? "—" : products.length}
          </div>
          <div className="stat-note">Products in your catalog</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Available products</span>
            <span className="stat-icon">✓</span>
          </div>
          <div className="stat-value">
            {loading ? "—" : availableCount}
          </div>
          <div className="stat-note">Enabled for sale</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Unavailable products</span>
            <span className="stat-icon">◷</span>
          </div>
          <div className="stat-value">
            {loading ? "—" : unavailableCount}
          </div>
          <div className="stat-note">Currently disabled</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Categories</span>
            <span className="stat-icon">▤</span>
          </div>
          <div className="stat-value">
            {categoriesLoading ? "—" : categories.length}
          </div>
          <div className="stat-note">Categories available to use</div>
        </article>
      </section>

      <section className="panel">
        <h2 className="panel-title">
          {editingId ? "Edit product" : "Add a new product"}
        </h2>
        <p className="panel-description">
          Enter product details below. Selling price cannot be higher than MRP.
        </p>

        <form onSubmit={handleSave}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="product-name">Product name *</label>
              <input
                id="product-name"
                value={form.name}
                maxLength={120}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="e.g. Basmati Rice"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="product-sku">SKU / Product code *</label>
              <input
                id="product-sku"
                value={form.sku}
                maxLength={60}
                onChange={(e) =>
                  setForm({ ...form, sku: e.target.value })
                }
                placeholder="e.g. RICE-001"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="product-brand">Brand</label>
              <input
                id="product-brand"
                value={form.brand}
                onChange={(e) =>
                  setForm({ ...form, brand: e.target.value })
                }
                placeholder="e.g. India Gate"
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
                    (category) =>
                      category.isActive ||
                      category.id === form.categoryId
                  )
                  .map((category) => (
                    <option value={category.id} key={category.id}>
                      {category.name}
                    </option>
                  ))}
              </select>

              {!categoriesLoading && categories.length === 0 && (
                <span className="muted">
                  No categories available. Categories are managed by JuERP.
                  Contact support if yours are missing.
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="product-unit">Unit *</label>
              <select
                id="product-unit"
                value={form.unit}
                onChange={(e) =>
                  setForm({ ...form, unit: e.target.value })
                }
              >
                {UNIT_OPTIONS.map((unit) => (
                  <option value={unit.value} key={unit.value}>
                    {unit.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="product-pack">Pack size</label>
              <input
                id="product-pack"
                value={form.packSize}
                onChange={(e) =>
                  setForm({ ...form, packSize: e.target.value })
                }
                placeholder="e.g. 1 kg / 500 ml / 12 pcs"
              />
            </div>

            <div className="field">
              <label htmlFor="product-mrp">MRP (₹) *</label>
              <input
                id="product-mrp"
                type="number"
                min="0"
                step="0.01"
                value={form.mrp}
                onChange={(e) =>
                  setForm({ ...form, mrp: e.target.value })
                }
                placeholder="0.00"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="product-selling">Selling price (₹) *</label>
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
              <label htmlFor="product-stock">Initial stock quantity *</label>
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
                    setForm({
                      ...form,
                      isAvailable: e.target.checked,
                    })
                  }
                />
                <label htmlFor="product-available">
                  Product is available for sale
                </label>
              </div>
            </div>

            {user?.uid && (
              <div className="field full">
                <label>Product images</label>
                <ImageUploader
                  value={form.imageURLs}
                  onChange={(imageURLs) =>
                    setForm({ ...form, imageURLs })
                  }
                  ownerUid={user.uid}
                  moduleId="MART"
                  disabled={saving}
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="product-gst">GST rate *</label>
              <select
                id="product-gst"
                value={form.gstPercent}
                onChange={(e) =>
                  setForm({ ...form, gstPercent: e.target.value })
                }
              >
                {[0, 5, 12, 18, 28].map((rate) => (
                  <option key={rate} value={String(rate)}>
                    {rate}%
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="product-hsn">HSN code</label>
              <input
                id="product-hsn"
                inputMode="numeric"
                maxLength={8}
                value={form.hsnCode}
                onChange={(e) =>
                  setForm({
                    ...form,
                    hsnCode: e.target.value.replace(/\D/g, ""),
                  })
                }
                placeholder="4 to 8 digits"
              />
            </div>

            <div className="field">
              <label htmlFor="product-barcode">Barcode</label>
              <input
                id="product-barcode"
                inputMode="numeric"
                maxLength={14}
                value={form.barcode}
                onChange={(e) =>
                  setForm({
                    ...form,
                    barcode: e.target.value.replace(/\D/g, ""),
                  })
                }
                placeholder="8 to 14 digits"
              />
            </div>

            <div className="field">
              <label htmlFor="product-maxqty">
                Maximum quantity per order
              </label>
              <input
                id="product-maxqty"
                type="number"
                min="1"
                step="1"
                value={form.maxQtyPerOrder}
                onChange={(e) =>
                  setForm({
                    ...form,
                    maxQtyPerOrder: e.target.value,
                  })
                }
                placeholder="Blank = no limit"
              />
            </div>

            <div className="field full">
              <label htmlFor="product-description">Description</label>
              <textarea
                id="product-description"
                value={form.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    description: e.target.value,
                  })
                }
                placeholder="Product details, ingredients, or other useful information"
              />
            </div>
          </div>

          <div className="actions">
            <button
              className="button primary"
              type="submit"
              disabled={saving || categories.length === 0}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update product"
                  : "Save product"}
            </button>

            {editingId && (
              <button
                className="button secondary"
                type="button"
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
        <div className="catalog-heading">
          <div>
            <h2 className="panel-title">Product catalog</h2>
            <p className="panel-description">
              Search, edit and manage the products in your Mart catalog.
            </p>
          </div>
          <span className="catalog-count">
            {loading
              ? "Loading..."
              : `${filteredProducts.length} product(s)`}
          </span>
        </div>

        <div className="filters">
          <input
            className="filter-input"
            aria-label="Search products"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, SKU, brand or description..."
          />

          <select
            className="filter-select"
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="ALL">All categories</option>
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
            <div className="empty-icon">▦</div>
            <strong style={{ color: "#07152d" }}>
              No products found
            </strong>
            <p>
              Add a product above or change your search and category filters.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>MRP</th>
                  <th>Selling price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <span className="product-name">
                        {product.name}
                      </span>
                      <span className="muted">
                        SKU: {product.sku}
                        {product.brand ? ` · ${product.brand}` : ""}
                        {product.packSize
                          ? ` · ${product.packSize}`
                          : product.unit
                            ? ` · ${product.unit}`
                            : ""}
                      </span>
                      {product.description && (
                        <span className="muted">
                          {product.description}
                        </span>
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
                        {product.isAvailable
                          ? "Available"
                          : "Unavailable"}
                      </span>
                    </td>

                    <td>
                      <div className="row-actions">
                        <button
                          className="small-button"
                          type="button"
                          onClick={() => startEditing(product)}
                        >
                          Edit
                        </button>

                        <button
                          className="small-button"
                          type="button"
                          onClick={() =>
                            void toggleAvailability(product)
                          }
                        >
                          {product.isAvailable ? "Disable" : "Enable"}
                        </button>

                        <button
                          className="small-button"
                          type="button"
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










