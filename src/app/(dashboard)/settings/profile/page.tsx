
// "use client";

// import Link from "next/link";
// import { FormEvent, useEffect, useState } from "react";
// import {
//   doc,
//   onSnapshot,
//   updateDoc,
// } from "firebase/firestore";
// import { auth,db } from "@/lib/firebase/config";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

// type ProfileForm = {
//   fullName: string;
//   email: string;
//   phone: string;
//   businessName: string;
//   businessType: string;
//   description: string;
//   address: string;
//   city: string;
//   stateName: string;
//   pincode: string;
// };

// const emptyProfile: ProfileForm = {
//   fullName: "",
//   email: "",
//   phone: "",
//   businessName: "",
//   businessType: "",
//   description: "",
//   address: "",
//   city: "",
//   stateName: "",
//   pincode: "",
// };

// export default function SettingsProfilePage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [form, setForm] = useState<ProfileForm>(emptyProfile);
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
  

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     return onSnapshot(
//       doc(db, "vendors", applicationId),
//       (snapshot) => {
//         if (!snapshot.exists()) {
//           setError("Vendor application not found.");
//           setLoading(false);
//           return;
//         }

//         const data = snapshot.data();

//         if (data.ownerUid !== user.uid) {
//           setError("You do not have permission to edit this application.");
//           setLoading(false);
//           return;
//         }

//         setForm({
//           fullName: String(data.fullName ?? ""),
//           email: String(data.email ?? user.email ?? ""),
//           phone: String(data.phone ?? ""),
//           businessName: String(data.businessName ?? ""),
//           businessType: String(data.businessType ?? ""),
//           description: String(data.description ?? ""),
//           address: String(data.address ?? ""),
//           city: String(data.city ?? ""),
//           stateName: String(data.stateName ?? ""),
//           pincode: String(data.pincode ?? ""),
//         });

//         setLoading(false);
//         setError("");
//       },
//       () => {
//         setError("Unable to load your profile.");
//         setLoading(false);
//       }
//     );
//   }, [user?.uid, user?.email, applicationId]);

//   function change(
//     event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
//   ) {
//     const { name, value } = event.target;
//     setForm((current) => ({ ...current, [name]: value }));
//     setSuccess("");
//   }

//   async function submit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();

//     if (!user?.uid || !applicationId) {
//       setError("Your session or vendor application is unavailable.");
//       return;
//     }

//     if (!form.fullName.trim() || !form.businessName.trim()) {
//       setError("Full name and business name are required.");
//       return;
//     }

//     if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, ""))) {
//       setError("Enter a valid 10-digit Indian mobile number.");
//       return;
//     }

//     if (!/^\d{6}$/.test(form.pincode.trim())) {
//       setError("Enter a valid 6-digit PIN code.");
//       return;
//     }

//     setSaving(true);
//     setError("");
//     setSuccess("");

//     try {
//       const vendorRef = doc(db, "vendors", applicationId);

//       // Ownership and editable-field restrictions must also be enforced by Firestore rules.
//       await updateDoc(vendorRef, {
//         fullName: form.fullName.trim(),
//         phone: form.phone.replace(/\D/g, ""),
//         businessName: form.businessName.trim(),
//         businessType: form.businessType.trim(),
//         description: form.description.trim(),
//         address: form.address.trim(),
//         city: form.city.trim(),
//         stateName: form.stateName.trim(),
//         pincode: form.pincode.trim(),
//         profileUpdatedAt: new Date(),
//       });

//       setSuccess("Your profile has been updated.");
//     } catch {
//       setError(
//         "Could not update your profile. Check your connection and Firestore permissions."
//       );
//     } finally {
//       setSaving(false);
//     }
//   }

//   return (
//     <main style={styles.page}>
//       <header style={styles.header}>
//         <div>
//           <Link href="/settings" style={styles.backLink}>← Settings</Link>
//           <div style={styles.eyebrow}>ACCOUNT SETTINGS</div>
//           <h1 style={styles.title}>Business profile</h1>
//           <p style={styles.subtitle}>
//             Maintain your contact, business, and registered address details.
//           </p>
//         </div>
//       </header>

//       {error && <div style={styles.error}>{error}</div>}
//       {success && <div style={styles.success}>{success}</div>}

//       {loading ? (
//         <div style={styles.card}>Loading profile...</div>
//       ) : (
//         <form onSubmit={submit} style={styles.card}>
//           <div style={styles.sectionHeader}>
//             <h2 style={styles.sectionTitle}>Contact information</h2>
//             <p style={styles.sectionSubtitle}>
//               Keep your contact details up to date.
//             </p>
//           </div>

//           <div style={styles.grid}>
//             <Field label="Full name *">
//               <input
//                 name="fullName"
//                 value={form.fullName}
//                 onChange={change}
//                 required
//                 maxLength={100}
//                 autoComplete="name"
//                 style={styles.input}
//               />
//             </Field>

//             <Field label="Registered email">
//               <input
//                 value={form.email}
//                 readOnly
//                 disabled
//                 style={styles.disabledInput}
//                 type="email"
//               />
//               <span style={styles.hint}>
//                 Email changes should be completed through Firebase
//                 authentication.
//               </span>
//             </Field>

//             <Field label="Mobile number *">
//               <input
//                 name="phone"
//                 value={form.phone}
//                 onChange={change}
//                 required
//                 maxLength={10}
//                 inputMode="numeric"
//                 autoComplete="tel-national"
//                 style={styles.input}
//                 placeholder="10-digit mobile number"
//               />
//             </Field>
//           </div>

//           <div style={styles.separator} />

//           <div style={styles.sectionHeader}>
//             <h2 style={styles.sectionTitle}>Business information</h2>
//             <p style={styles.sectionSubtitle}>
//               Details associated with this vendor application.
//             </p>
//           </div>

//           <div style={styles.grid}>
//             <Field label="Business name *">
//               <input
//                 name="businessName"
//                 value={form.businessName}
//                 onChange={change}
//                 required
//                 maxLength={150}
//                 style={styles.input}
//               />
//             </Field>

//             <Field label="Business type">
//               <input
//                 name="businessType"
//                 value={form.businessType}
//                 onChange={change}
//                 maxLength={100}
//                 style={styles.input}
//               />
//             </Field>

//             <Field label="Address">
//               <input
//                 name="address"
//                 value={form.address}
//                 onChange={change}
//                 maxLength={250}
//                 autoComplete="street-address"
//                 style={styles.input}
//               />
//             </Field>

//             <Field label="City">
//               <input
//                 name="city"
//                 value={form.city}
//                 onChange={change}
//                 maxLength={100}
//                 autoComplete="address-level2"
//                 style={styles.input}
//               />
//             </Field>

//             <Field label="State">
//               <input
//                 name="stateName"
//                 value={form.stateName}
//                 onChange={change}
//                 maxLength={100}
//                 autoComplete="address-level1"
//                 style={styles.input}
//               />
//             </Field>

//             <Field label="PIN code *">
//               <input
//                 name="pincode"
//                 value={form.pincode}
//                 onChange={change}
//                 required
//                 maxLength={6}
//                 inputMode="numeric"
//                 autoComplete="postal-code"
//                 style={styles.input}
//               />
//             </Field>

//             <Field label="Business description">
//               <textarea
//                 name="description"
//                 value={form.description}
//                 onChange={change}
//                 maxLength={1000}
//                 rows={4}
//                 style={{ ...styles.input, resize: "vertical" }}
//                 placeholder="Describe your business..."
//               />
//             </Field>
//           </div>

//           <div style={styles.notice}>
//             Changes to profile information do not change your vendor approval
//             status. Some changes may require additional review by JuERP.
//           </div>

//           <div style={styles.actions}>
//             <Link href="/settings" style={styles.cancelButton}>Cancel</Link>
//             <button type="submit" disabled={saving} style={styles.primaryButton}>
//               {saving ? "Saving..." : "Save changes"}
//             </button>
//           </div>
//         </form>
//       )}
//     </main>
//   );
// }

// function Field({
//   label,
//   children,
// }: {
//   label: string;
//   children: React.ReactNode;
// }) {
//   return (
//     <label style={styles.field}>
//       <span style={styles.label}>{label}</span>
//       {children}
//     </label>
//   );
// }

// const styles: Record<string, React.CSSProperties> = {
//   page: { padding: 28, minHeight: "100%", background: "#FFFDFC", color: "#292929" },
//   header: { marginBottom: 23 },
//   backLink: { display: "inline-block", color: "#E96C12", textDecoration: "none", fontSize: 12, fontWeight: 800, marginBottom: 12 },
//   eyebrow: { fontSize: 11, fontWeight: 800, letterSpacing: 1.3, color: "#E96C12" },
//   title: { fontSize: 28, fontWeight: 800, margin: "7px 0" },
//   subtitle: { color: "#777", fontSize: 13, lineHeight: 1.7, margin: 0 },
//   card: { maxWidth: 980, padding: 24, border: "1px solid #F0E5DA", borderRadius: 14, background: "#fff" },
//   sectionHeader: { marginBottom: 18 },
//   sectionTitle: { fontSize: 16, fontWeight: 800, margin: "0 0 5px" },
//   sectionSubtitle: { color: "#888", fontSize: 11, margin: 0, lineHeight: 1.6 },
//   grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,280px),1fr))", gap: 17 },
//   field: { display: "flex", flexDirection: "column", gap: 7, minWidth: 0, fontSize: 12 },
//   label: { color: "#51473F", fontWeight: 700 },
//   input: { width: "100%", boxSizing: "border-box", padding: "12px 13px", border: "1px solid #E6DCD2", borderRadius: 9, background: "#fff", color: "#292929", fontSize: 12, outlineColor: "#F07818" },
//   disabledInput: { width: "100%", boxSizing: "border-box", padding: "12px 13px", border: "1px solid #EEE6DE", borderRadius: 9, background: "#F8F6F3", color: "#888", fontSize: 12 },
//   hint: { fontSize: 10, color: "#888", lineHeight: 1.6 },
//   separator: { height: 1, background: "#F0E8E0", margin: "25px 0" },
//   notice: { marginTop: 22, padding: 13, background: "#FFF4E8", border: "1px solid #F9D8B6", borderRadius: 9, color: "#8D4A0B", fontSize: 11, lineHeight: 1.7 },
//   actions: { display: "flex", justifyContent: "flex-end", flexWrap: "wrap", gap: 10, marginTop: 22 },
//   cancelButton: { padding: "11px 16px", border: "1px solid #E5DCD3", borderRadius: 9, color: "#51473F", textDecoration: "none", fontSize: 12, fontWeight: 800 },
//   primaryButton: { padding: "11px 17px", border: 0, borderRadius: 9, background: "#F07818", color: "#fff", fontSize: 12, fontWeight: 800, cursor: "pointer" },
//   error: { padding: 12, background: "#FFF0F0", color: "#B42318", borderRadius: 9, fontSize: 12, marginBottom: 14 },
//   success: { padding: 12, background: "#E9F9EE", color: "#237A43", borderRadius: 9, fontSize: 12, marginBottom: 14 },
// };

























// "use client";

// import Link from "next/link";
// import { FormEvent, useEffect, useState } from "react";
// import { doc, onSnapshot, updateDoc } from "firebase/firestore";
// import { auth, db } from "@/lib/firebase/config";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

// type ProfileForm = {
//   fullName: string;
//   email: string;
//   phone: string;
//   businessName: string;
//   businessType: string;
//   description: string;
//   address: string;
//   city: string;
//   stateName: string;
//   pincode: string;
//   stateId: string;
//   districtId: string;
//   cityId: string;
//   latitude: number | null;
//   longitude: number | null;
//   location: { latitude: number; longitude: number } | null;
// };

// const emptyProfile: ProfileForm = {
//   fullName: "",
//   email: "",
//   phone: "",
//   businessName: "",
//   businessType: "",
//   description: "",
//   address: "",
//   city: "",
//   stateName: "",
//   pincode: "",
//   stateId: "",
//   districtId: "",
//   cityId: "",
//   latitude: null,
//   longitude: null,
//   location: null,
// };

// export default function SettingsProfilePage() {
//   const { user, applicationId } = useVendorDashboard();

//   const [form, setForm] = useState<ProfileForm>(emptyProfile);
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [vendorStatus, setVendorStatus] = useState("");
//   const [profileChangePending, setProfileChangePending] = useState(false);

//   useEffect(() => {
//     if (!user?.uid || !applicationId) {
//       setLoading(false);
//       return;
//     }

//     return onSnapshot(
//       doc(db, "vendors", applicationId),
//       (snapshot) => {
//         if (!snapshot.exists()) {
//           setError("Vendor application not found.");
//           setLoading(false);
//           return;
//         }

//         const data = snapshot.data();

//         if (data.ownerUid !== user.uid) {
//           setError("You do not have permission to edit this application.");
//           setLoading(false);
//           return;
//         }

//         setForm({
//           fullName: String(data.fullName ?? ""),
//           email: String(data.email ?? user.email ?? ""),
//           phone: String(data.phone ?? ""),
//           businessName: String(data.businessName ?? ""),
//           businessType: String(data.businessType ?? ""),
//           description: String(data.description ?? ""),
//           address: String(data.address ?? ""),
//           city: String(data.city ?? ""),
//           stateName: String(data.stateName ?? ""),
//           pincode: String(data.pincode ?? ""),
//           stateId: String(data.stateId ?? ""),
//           districtId: String(data.districtId ?? ""),
//           cityId: String(data.cityId ?? ""),
//           latitude: typeof data.latitude === "number" ? data.latitude : null,
//           longitude: typeof data.longitude === "number" ? data.longitude : null,
//           location: data.location ?? null,
//         });

//         setVendorStatus(String(data.vendorStatus ?? ""));
//         setProfileChangePending(
//           String(data.profileChangeRequestStatus ?? "") === "PENDING"
//         );

//         setLoading(false);
//         setError("");
//       },
//       () => {
//         setError("Unable to load your profile.");
//         setLoading(false);
//       }
//     );
//   }, [user?.uid, user?.email, applicationId]);

//   function change(
//     event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
//   ) {
//     const { name, value } = event.target;
//     setForm((current) => ({ ...current, [name]: value }));
//     setSuccess("");
//   }

//   async function submit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();

//     if (!user?.uid || !applicationId) {
//       setError("Your session or vendor application is unavailable.");
//       return;
//     }

//     if (!form.fullName.trim() || !form.businessName.trim()) {
//       setError("Full name and business name are required.");
//       return;
//     }

//     if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, ""))) {
//       setError("Enter a valid 10-digit Indian mobile number.");
//       return;
//     }

//     if (!/^\d{6}$/.test(form.pincode.trim())) {
//       setError("Enter a valid 6-digit PIN code.");
//       return;
//     }

//     setSaving(true);
//     setError("");
//     setSuccess("");

//     try {
//       const vendorRef = doc(db, "vendors", applicationId);
//       const isActive = vendorStatus === "ACTIVE";

//       // ACTIVE vendors: identity goes to JuERP; description can update now
//       if (isActive) {
//         if (profileChangePending) {
//           setError(
//             "A profile-change request is already waiting for JuERP review."
//           );
//           return;
//         }

//         const currentUser = auth.currentUser;
//         if (!currentUser) {
//           setError("Please sign in again.");
//           return;
//         }

//         const token = await currentUser.getIdToken();
//         const response = await fetch("/api/vendors/profile/change-request", {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//           },
//           body: JSON.stringify({
//             applicationId,
//             fullName: form.fullName.trim(),
//             phone: form.phone.replace(/\D/g, ""),
//             businessName: form.businessName.trim(),
//             businessType: form.businessType.trim(),
//             address: form.address.trim(),
//             city: form.city.trim(),
//             stateName: form.stateName.trim(),
//             pincode: form.pincode.trim(),
//           }),
//         });

//         const result = await response.json().catch(() => ({}));

//         if (!response.ok) {
//           setError(
//             result.message ||
//               result.error ||
//               "Unable to submit change request."
//           );
//           return;
//         }

//         // Safe fields only — identity applies after ERP approves
//         await updateDoc(vendorRef, {
//           description: form.description.trim(),
//           fullName: form.fullName.trim(),
//           profileUpdatedAt: new Date(),
//         });

//         setSuccess(
//           result.message ||
//             "Identity changes sent to JuERP. They apply only after approval."
//         );
//         return;
//       }

//       // Not ACTIVE (onboarding / draft / rejected): direct update allowed
//       await updateDoc(vendorRef, {
//         fullName: form.fullName.trim(),
//         phone: form.phone.replace(/\D/g, ""),
//         businessName: form.businessName.trim(),
//         businessType: form.businessType.trim(),
//         description: form.description.trim(),
//         address: form.address.trim(),
//         city: form.city.trim(),
//         stateName: form.stateName.trim(),
//         pincode: form.pincode.trim(),
//         profileUpdatedAt: new Date(),
//       });

//       setSuccess("Your profile has been updated.");
//     } catch {
//       setError(
//         "Could not update your profile. Check your connection and Firestore permissions."
//       );
//     } finally {
//       setSaving(false);
//     }
//   }

//   return (
//     <main style={styles.page}>
//       <header style={styles.header}>
//         <div>
//           <Link href="/settings" style={styles.backLink}>
//             ← Settings
//           </Link>
//           <div style={styles.eyebrow}>ACCOUNT SETTINGS</div>
//           <h1 style={styles.title}>Business profile</h1>
//           <p style={styles.subtitle}>
//             Maintain your contact, business, and registered address details.
//           </p>
//         </div>
//       </header>

//       {error && <div style={styles.error}>{error}</div>}
//       {success && <div style={styles.success}>{success}</div>}

//       {loading ? (
//         <div style={styles.card}>Loading profile...</div>
//       ) : (
//         <form onSubmit={submit} style={styles.card}>
//           <div style={styles.sectionHeader}>
//             <h2 style={styles.sectionTitle}>Contact information</h2>
//             <p style={styles.sectionSubtitle}>
//               Keep your contact details up to date.
//             </p>
//           </div>

//           <div style={styles.grid}>
//             <Field label="Full name *">
//               <input
//                 name="fullName"
//                 value={form.fullName}
//                 onChange={change}
//                 required
//                 maxLength={100}
//                 autoComplete="name"
//                 style={styles.input}
//               />
//             </Field>

//             <Field label="Registered email">
//               <input
//                 value={form.email}
//                 readOnly
//                 disabled
//                 style={styles.disabledInput}
//                 type="email"
//               />
//               <span style={styles.hint}>
//                 Email changes should be completed through Firebase
//                 authentication.
//               </span>
//             </Field>

//             <Field label="Mobile number *">
//               <input
//                 name="phone"
//                 value={form.phone}
//                 onChange={change}
//                 required
//                 maxLength={10}
//                 inputMode="numeric"
//                 autoComplete="tel-national"
//                 style={styles.input}
//                 placeholder="10-digit mobile number"
//               />
//             </Field>
//           </div>

//           <div style={styles.separator} />

//           <div style={styles.sectionHeader}>
//             <h2 style={styles.sectionTitle}>Business information</h2>
//             <p style={styles.sectionSubtitle}>
//               Details associated with this vendor application.
//             </p>
//           </div>

//           <div style={styles.grid}>
//             <Field label="Business name *">
//               <input
//                 name="businessName"
//                 value={form.businessName}
//                 onChange={change}
//                 required
//                 maxLength={150}
//                 style={styles.input}
//               />
//             </Field>

//             <Field label="Business type">
//               <input
//                 name="businessType"
//                 value={form.businessType}
//                 onChange={change}
//                 maxLength={100}
//                 style={styles.input}
//               />
//             </Field>

//             <Field label="Address">
//               <input
//                 name="address"
//                 value={form.address}
//                 onChange={change}
//                 maxLength={250}
//                 autoComplete="street-address"
//                 style={styles.input}
//               />
//             </Field>

//             <Field label="City">
//               <input
//                 name="city"
//                 value={form.city}
//                 onChange={change}
//                 maxLength={100}
//                 autoComplete="address-level2"
//                 style={styles.input}
//               />
//             </Field>

//             <Field label="State">
//               <input
//                 name="stateName"
//                 value={form.stateName}
//                 onChange={change}
//                 maxLength={100}
//                 autoComplete="address-level1"
//                 style={styles.input}
//               />
//             </Field>

//             <Field label="PIN code *">
//               <input
//                 name="pincode"
//                 value={form.pincode}
//                 onChange={change}
//                 required
//                 maxLength={6}
//                 inputMode="numeric"
//                 autoComplete="postal-code"
//                 style={styles.input}
//               />
//             </Field>

//             <Field label="Business description">
//               <textarea
//                 name="description"
//                 value={form.description}
//                 onChange={change}
//                 maxLength={1000}
//                 rows={4}
//                 style={{ ...styles.input, resize: "vertical" }}
//                 placeholder="Describe your business..."
//               />
//             </Field>
//           </div>

//           <div style={styles.notice}>
//             {profileChangePending
//               ? "A profile-change request is pending JuERP review. Live business details are unchanged until it is approved."
//               : "When your account is active, phone, business name, and address go to JuERP for review. Description can update immediately."}
//           </div>

//           <div style={styles.actions}>
//             <Link href="/settings" style={styles.cancelButton}>
//               Cancel
//             </Link>
//             <button
//               type="submit"
//               disabled={saving || (vendorStatus === "ACTIVE" && profileChangePending)}
//               style={styles.primaryButton}
//             >
//               {saving
//                 ? "Saving..."
//                 : vendorStatus === "ACTIVE"
//                   ? "Submit for review"
//                   : "Save changes"}
//             </button>
//           </div>
//         </form>
//       )}
//     </main>
//   );
// }

// function Field({
//   label,
//   children,
// }: {
//   label: string;
//   children: React.ReactNode;
// }) {
//   return (
//     <label style={styles.field}>
//       <span style={styles.label}>{label}</span>
//       {children}
//     </label>
//   );
// }

// const styles: Record<string, React.CSSProperties> = {
//   page: {
//     padding: 28,
//     minHeight: "100%",
//     background: "#FFFDFC",
//     color: "#292929",
//   },
//   header: { marginBottom: 23 },
//   backLink: {
//     display: "inline-block",
//     color: "#E96C12",
//     textDecoration: "none",
//     fontSize: 12,
//     fontWeight: 800,
//     marginBottom: 12,
//   },
//   eyebrow: {
//     fontSize: 11,
//     fontWeight: 800,
//     letterSpacing: 1.3,
//     color: "#E96C12",
//   },
//   title: { fontSize: 28, fontWeight: 800, margin: "7px 0" },
//   subtitle: { color: "#777", fontSize: 13, lineHeight: 1.7, margin: 0 },
//   card: {
//     maxWidth: 980,
//     padding: 24,
//     border: "1px solid #F0E5DA",
//     borderRadius: 14,
//     background: "#fff",
//   },
//   sectionHeader: { marginBottom: 18 },
//   sectionTitle: { fontSize: 16, fontWeight: 800, margin: "0 0 5px" },
//   sectionSubtitle: { color: "#888", fontSize: 11, margin: 0, lineHeight: 1.6 },
//   grid: {
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,280px),1fr))",
//     gap: 17,
//   },
//   field: {
//     display: "flex",
//     flexDirection: "column",
//     gap: 7,
//     minWidth: 0,
//     fontSize: 12,
//   },
//   label: { color: "#51473F", fontWeight: 700 },
//   input: {
//     width: "100%",
//     boxSizing: "border-box",
//     padding: "12px 13px",
//     border: "1px solid #E6DCD2",
//     borderRadius: 9,
//     background: "#fff",
//     color: "#292929",
//     fontSize: 12,
//     outlineColor: "#F07818",
//   },
//   disabledInput: {
//     width: "100%",
//     boxSizing: "border-box",
//     padding: "12px 13px",
//     border: "1px solid #EEE6DE",
//     borderRadius: 9,
//     background: "#F8F6F3",
//     color: "#888",
//     fontSize: 12,
//   },
//   hint: { fontSize: 10, color: "#888", lineHeight: 1.6 },
//   separator: { height: 1, background: "#F0E8E0", margin: "25px 0" },
//   notice: {
//     marginTop: 22,
//     padding: 13,
//     background: "#FFF4E8",
//     border: "1px solid #F9D8B6",
//     borderRadius: 9,
//     color: "#8D4A0B",
//     fontSize: 11,
//     lineHeight: 1.7,
//   },
//   actions: {
//     display: "flex",
//     justifyContent: "flex-end",
//     flexWrap: "wrap",
//     gap: 10,
//     marginTop: 22,
//   },
//   cancelButton: {
//     padding: "11px 16px",
//     border: "1px solid #E5DCD3",
//     borderRadius: 9,
//     color: "#51473F",
//     textDecoration: "none",
//     fontSize: 12,
//     fontWeight: 800,
//   },
//   primaryButton: {
//     padding: "11px 17px",
//     border: 0,
//     borderRadius: 9,
//     background: "#F07818",
//     color: "#fff",
//     fontSize: 12,
//     fontWeight: 800,
//     cursor: "pointer",
//   },
//   error: {
//     padding: 12,
//     background: "#FFF0F0",
//     color: "#B42318",
//     borderRadius: 9,
//     fontSize: 12,
//     marginBottom: 14,
//   },
//   success: {
//     padding: 12,
//     background: "#E9F9EE",
//     color: "#237A43",
//     borderRadius: 9,
//     fontSize: 12,
//     marginBottom: 14,
//   },
// };























"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type ProfileForm = {
  fullName: string;
  email: string;
  phone: string;
  businessName: string;
  businessType: string;
  description: string;
  address: string;
  city: string;
  stateName: string;
  pincode: string;
  stateId: string;
  districtId: string;
  cityId: string;
  latitude: number | null;
  longitude: number | null;
  location: { latitude: number; longitude: number } | null;
};

const emptyProfile: ProfileForm = {
  fullName: "",
  email: "",
  phone: "",
  businessName: "",
  businessType: "",
  description: "",
  address: "",
  city: "",
  stateName: "",
  pincode: "",
  stateId: "",
  districtId: "",
  cityId: "",
  latitude: null,
  longitude: null,
  location: null,
};

export default function SettingsProfilePage() {
  const { user, applicationId } = useVendorDashboard();

  const [form, setForm] = useState<ProfileForm>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [vendorStatus, setVendorStatus] = useState("");
  const [profileChangePending, setProfileChangePending] = useState(false);

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    return onSnapshot(
      doc(db, "vendors", applicationId),
      (snapshot) => {
        if (!snapshot.exists()) {
          setError("Vendor application not found.");
          setLoading(false);
          return;
        }

        const data = snapshot.data();

        if (data.ownerUid !== user.uid) {
          setError("You do not have permission to edit this application.");
          setLoading(false);
          return;
        }

        setForm({
          fullName: String(data.fullName ?? ""),
          email: String(data.email ?? user.email ?? ""),
          phone: String(data.phone ?? ""),
          businessName: String(data.businessName ?? ""),
          businessType: String(data.businessType ?? ""),
          description: String(data.description ?? ""),
          address: String(data.address ?? ""),
          city: String(data.city ?? ""),
          stateName: String(data.stateName ?? ""),
          pincode: String(data.pincode ?? ""),
          stateId: String(data.stateId ?? ""),
          districtId: String(data.districtId ?? ""),
          cityId: String(data.cityId ?? ""),
          latitude: typeof data.latitude === "number" ? data.latitude : null,
          longitude: typeof data.longitude === "number" ? data.longitude : null,
          location: data.location ?? null,
        });

        setVendorStatus(String(data.vendorStatus ?? ""));
        setProfileChangePending(
          String(data.profileChangeRequestStatus ?? "") === "PENDING"
        );

        setLoading(false);
        setError("");
      },
      () => {
        setError("Unable to load your profile.");
        setLoading(false);
      }
    );
  }, [user?.uid, user?.email, applicationId]);

  function change(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setSuccess("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user?.uid || !applicationId) {
      setError("Your session or vendor application is unavailable.");
      return;
    }

    if (!form.fullName.trim() || !form.businessName.trim()) {
      setError("Full name and business name are required.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, ""))) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!/^\d{6}$/.test(form.pincode.trim())) {
      setError("Enter a valid 6-digit PIN code.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const vendorRef = doc(db, "vendors", applicationId);
      const isActive = vendorStatus === "ACTIVE";

      // ACTIVE vendors: identity goes to JuERP; description can update now
      if (isActive) {
        if (profileChangePending) {
          setError(
            "A profile-change request is already waiting for JuERP review."
          );
          return;
        }

        const currentUser = auth.currentUser;
        if (!currentUser) {
          setError("Please sign in again.");
          return;
        }

        const token = await currentUser.getIdToken();
        const response = await fetch("/api/vendors/profile/change-request", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            applicationId,
            fullName: form.fullName.trim(),
            phone: form.phone.replace(/\D/g, ""),
            businessName: form.businessName.trim(),
            businessType: form.businessType.trim(),
            address: form.address.trim(),
            city: form.city.trim(),
            stateName: form.stateName.trim(),
            pincode: form.pincode.trim(),
            stateId: form.stateId.trim(),
            districtId: form.districtId.trim(),
            cityId: form.cityId.trim(),
          }),
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
          setError(
            result.message ||
              result.error ||
              "Unable to submit change request."
          );
          return;
        }

        // Safe fields only — identity applies after ERP approves
        await updateDoc(vendorRef, {
          description: form.description.trim(),
          fullName: form.fullName.trim(),
          profileUpdatedAt: new Date(),
        });

        setSuccess(
          result.message ||
            "Identity changes sent to JuERP. They apply only after approval."
        );
        return;
      }

      // Not ACTIVE (onboarding / draft / rejected): direct update allowed
      await updateDoc(vendorRef, {
        fullName: form.fullName.trim(),
        phone: form.phone.replace(/\D/g, ""),
        businessName: form.businessName.trim(),
        businessType: form.businessType.trim(),
        description: form.description.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        stateName: form.stateName.trim(),
        pincode: form.pincode.trim(),
        stateId: form.stateId.trim(),
        districtId: form.districtId.trim(),
        cityId: form.cityId.trim(),
        profileUpdatedAt: new Date(),
      });

      setSuccess("Your profile has been updated.");
    } catch {
      setError(
        "Could not update your profile. Check your connection and Firestore permissions."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <Link href="/settings" style={styles.backLink}>
            ← Settings
          </Link>
          <div style={styles.eyebrow}>ACCOUNT SETTINGS</div>
          <h1 style={styles.title}>Business profile</h1>
          <p style={styles.subtitle}>
            Maintain your contact, business, and registered address details.
          </p>
        </div>
      </header>

      {error && <div style={styles.error}>{error}</div>}
      {success && <div style={styles.success}>{success}</div>}

      {loading ? (
        <div style={styles.card}>Loading profile...</div>
      ) : (
        <form onSubmit={submit} style={styles.card}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Contact information</h2>
            <p style={styles.sectionSubtitle}>
              Keep your contact details up to date.
            </p>
          </div>

          <div style={styles.grid}>
            <Field label="Full name *">
              <input
                name="fullName"
                value={form.fullName}
                onChange={change}
                required
                maxLength={100}
                autoComplete="name"
                style={styles.input}
              />
            </Field>

            <Field label="Registered email">
              <input
                value={form.email}
                readOnly
                disabled
                style={styles.disabledInput}
                type="email"
              />
              <span style={styles.hint}>
                Email changes should be completed through Firebase
                authentication.
              </span>
            </Field>

            <Field label="Mobile number *">
              <input
                name="phone"
                value={form.phone}
                onChange={change}
                required
                maxLength={10}
                inputMode="numeric"
                autoComplete="tel-national"
                style={styles.input}
                placeholder="10-digit mobile number"
              />
            </Field>
          </div>

          <div style={styles.separator} />

          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Business information</h2>
            <p style={styles.sectionSubtitle}>
              Details associated with this vendor application.
            </p>
          </div>

          <div style={styles.grid}>
            <Field label="Business name *">
              <input
                name="businessName"
                value={form.businessName}
                onChange={change}
                required
                maxLength={150}
                style={styles.input}
              />
            </Field>

            <Field label="Business type">
              <input
                name="businessType"
                value={form.businessType}
                onChange={change}
                maxLength={100}
                style={styles.input}
              />
            </Field>

            <Field label="Address">
              <input
                name="address"
                value={form.address}
                onChange={change}
                maxLength={250}
                autoComplete="street-address"
                style={styles.input}
              />
            </Field>

            <Field label="City">
              <input
                name="city"
                value={form.city}
                onChange={change}
                maxLength={100}
                autoComplete="address-level2"
                style={styles.input}
              />
            </Field>

            <Field label="State">
              <input
                name="stateName"
                value={form.stateName}
                onChange={change}
                maxLength={100}
                autoComplete="address-level1"
                style={styles.input}
              />
            </Field>

            <Field label="PIN code *">
              <input
                name="pincode"
                value={form.pincode}
                onChange={change}
                required
                maxLength={6}
                inputMode="numeric"
                autoComplete="postal-code"
                style={styles.input}
              />
            </Field>

            <Field label="Business description">
              <textarea
                name="description"
                value={form.description}
                onChange={change}
                maxLength={1000}
                rows={4}
                style={{ ...styles.input, resize: "vertical" }}
                placeholder="Describe your business..."
              />
            </Field>
          </div>

          <div style={styles.notice}>
            {profileChangePending
              ? "A profile-change request is pending JuERP review. Live business details are unchanged until it is approved."
              : "When your account is active, phone, business name, and address go to JuERP for review. Description can update immediately."}
          </div>

          <div style={styles.actions}>
            <Link href="/settings" style={styles.cancelButton}>
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving || (vendorStatus === "ACTIVE" && profileChangePending)}
              style={styles.primaryButton}
            >
              {saving
                ? "Saving..."
                : vendorStatus === "ACTIVE"
                  ? "Submit for review"
                  : "Save changes"}
            </button>
          </div>
        </form>
      )}
    </main>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label style={styles.field}>
      <span style={styles.label}>{label}</span>
      {children}
    </label>
  );
}


const styles: Record<string, React.CSSProperties> = {
  page: {
    padding: 28,
    minHeight: "100%",
    background: "#F5F7FB",
    color: "#07152D",
  },
  header: {
    marginBottom: 24,
    padding: 24,
    borderRadius: 15,
    background: "linear-gradient(115deg, #07152D, #17365F)",
    color: "#FFFFFF",
  },
  backLink: {
    display: "inline-block",
    color: "#FFAD70",
    textDecoration: "none",
    fontSize: 12,
    fontWeight: 800,
    marginBottom: 14,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 1.4,
    color: "#FFAD70",
  },
  title: {
    fontSize: 29,
    fontWeight: 850,
    margin: "8px 0",
    color: "#FFFFFF",
  },
  subtitle: {
    color: "#D5DEEB",
    fontSize: 13,
    lineHeight: 1.7,
    margin: 0,
  },
  card: {
    maxWidth: 980,
    padding: 25,
    border: "1px solid #E4EAF2",
    borderRadius: 15,
    background: "#FFFFFF",
    boxShadow: "0 3px 14px rgba(7,21,45,.04)",
  },
  sectionHeader: {
    marginBottom: 19,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 850,
    margin: "0 0 6px",
    color: "#07152D",
  },
  sectionSubtitle: {
    color: "#718096",
    fontSize: 12,
    margin: 0,
    lineHeight: 1.7,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,280px),1fr))",
    gap: 18,
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    minWidth: 0,
    fontSize: 12,
  },
  label: {
    color: "#34445C",
    fontWeight: 750,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    minHeight: 44,
    padding: "12px 13px",
    border: "1px solid #DCE3ED",
    borderRadius: 9,
    background: "#FFFFFF",
    color: "#07152D",
    fontSize: 13,
    outlineColor: "#F47719",
  },
  disabledInput: {
    width: "100%",
    boxSizing: "border-box",
    minHeight: 44,
    padding: "12px 13px",
    border: "1px solid #E4EAF2",
    borderRadius: 9,
    background: "#F1F4F8",
    color: "#7A8798",
    fontSize: 13,
  },
  hint: {
    fontSize: 11,
    color: "#8792A3",
    lineHeight: 1.6,
  },
  separator: {
    height: 1,
    background: "#E9EDF3",
    margin: "27px 0",
  },
  notice: {
    marginTop: 23,
    padding: 15,
    background: "#FFF5EA",
    border: "1px solid #F9D8B6",
    borderRadius: 10,
    color: "#8D4A0B",
    fontSize: 12,
    lineHeight: 1.8,
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: 11,
    marginTop: 24,
    paddingTop: 19,
    borderTop: "1px solid #EDF0F5",
  },
  cancelButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "11px 17px",
    border: "1px solid #DCE3ED",
    borderRadius: 9,
    color: "#34445C",
    background: "#FFFFFF",
    textDecoration: "none",
    fontSize: 12,
    fontWeight: 800,
  },
  primaryButton: {
    padding: "11px 18px",
    border: 0,
    borderRadius: 9,
    background: "#F47719",
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: 850,
    cursor: "pointer",
  },
  error: {
    padding: 13,
    background: "#FFF0F0",
    border: "1px solid #F0C3C3",
    color: "#B42318",
    borderRadius: 9,
    fontSize: 12,
    marginBottom: 15,
  },
  success: {
    padding: 13,
    background: "#E9F9EE",
    border: "1px solid #BFE5CD",
    color: "#237A43",
    borderRadius: 9,
    fontSize: 12,
    marginBottom: 15,
  },
};
