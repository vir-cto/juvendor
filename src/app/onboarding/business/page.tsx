
// "use client";

// import { useEffect, useState, type FormEvent } from "react";
// import { useRouter } from "next/navigation";
// import {
//   doc,
//   getDoc,
//   updateDoc,
//   serverTimestamp,
// } from "firebase/firestore";

// import { auth, db } from "@/lib/firebase/config";

// const MODULE_LABELS: Record<string, string> = {
//   FOOD: "Food business",
//   MART: "Mart / grocery business",
//   PHARMACY: "Pharmacy",
//   SHOPPING: "Shopping / retail business",
//   STAY: "Stay / accommodation business",
//   HOME_SERVICES: "Home services business",
// };

// export default function BusinessDetailsPage() {
//   const router = useRouter();

//   const [applicationId, setApplicationId] = useState("");
//   const [module, setModule] = useState("");
//   const [businessName, setBusinessName] = useState("");
//   const [businessType, setBusinessType] = useState("");
//   const [address, setAddress] = useState("");
//   const [city, setCity] = useState("");
//   const [stateName, setStateName] = useState("Andhra Pradesh");
//   const [pincode, setPincode] = useState("");
//   const [description, setDescription] = useState("");

//   const [loading, setLoading] = useState(false);
//   const [ready, setReady] = useState(false);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     let cancelled = false;

//     async function loadBusinessDetails() {
//       const id = sessionStorage.getItem("juvendor_application_id");
//       const selectedModule = sessionStorage.getItem(
//         "juvendor_selected_module"
//       );

//       // Validate the ID before passing it to Firebase doc().
//       if (!id || !selectedModule) {
//         router.replace("/onboarding/modules");
//         return;
//       }

//       try {
//         const user = auth.currentUser;

//         if (!user) {
//           router.replace("/login");
//           return;
//         }

//         const vendorRef = doc(db, "vendors", id);
//         const snapshot = await getDoc(vendorRef);

//         if (cancelled) return;

//         if (!snapshot.exists()) {
//           router.replace("/onboarding/modules");
//           return;
//         }

//         const data = snapshot.data();

//         // Verify the application belongs to the signed-in vendor.
//         if (data.ownerUid !== user.uid) {
//           router.replace("/onboarding/modules");
//           return;
//         }

//         setApplicationId(id);
//         setModule(selectedModule);

//         setBusinessName(
//           typeof data.businessName === "string"
//             ? data.businessName
//             : ""
//         );

//         setBusinessType(
//           typeof data.businessType === "string"
//             ? data.businessType
//             : ""
//         );

//         setAddress(
//           typeof data.address === "string" ? data.address : ""
//         );

//         setCity(typeof data.city === "string" ? data.city : "");

//         setStateName(
//           typeof data.stateName === "string"
//             ? data.stateName
//             : "Andhra Pradesh"
//         );

//         setPincode(
//           typeof data.pincode === "string" ? data.pincode : ""
//         );

//         setDescription(
//           typeof data.description === "string"
//             ? data.description
//             : ""
//         );

//         setReady(true);
//       } catch (err) {
//         console.error("Unable to load business details:", err);

//         if (!cancelled) {
//           setError("Unable to load business details. Please try again.");
//           setReady(true);
//         }
//       }
//     }

//     void loadBusinessDetails();

//     return () => {
//       cancelled = true;
//     };
//   }, [router]);

//   async function submit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     setError("");

//     if (!applicationId) {
//       setError("Your application could not be identified. Please try again.");
//       return;
//     }

//     if (
//       !businessName.trim() ||
//       !businessType.trim() ||
//       !address.trim() ||
//       !city.trim() ||
//       !stateName.trim()
//     ) {
//       setError("Please complete all required business details.");
//       return;
//     }

//     if (!/^\d{6}$/.test(pincode.trim())) {
//       setError("Enter a valid 6-digit PIN code.");
//       return;
//     }

//     setLoading(true);

//     try {
//       const user = auth.currentUser;

//       if (!user) {
//         router.replace("/login");
//         return;
//       }

//       // Recheck application ownership before updating.
//       const vendorRef = doc(db, "vendors", applicationId);
//       const snapshot = await getDoc(vendorRef);

//       if (
//         !snapshot.exists() ||
//         snapshot.data().ownerUid !== user.uid
//       ) {
//         setError(
//           "We could not verify your vendor application. Please sign in again."
//         );
//         return;
//       }

//       await updateDoc(vendorRef, {
//         businessName: businessName.trim(),
//         businessType: businessType.trim(),
//         address: address.trim(),
//         city: city.trim(),
//         stateName: stateName.trim(),
//         pincode: pincode.trim(),
//         description: description.trim(),

//         onboardingStep: "BANKING",
//         updatedAt: serverTimestamp(),
//       });

//       router.push("/onboarding/banking");
//     } catch (err) {
//       console.error("Unable to save business details:", err);
//       setError("Unable to save business details. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   if (!ready) {
//     return (
//       <main className="form-page">
//         <section className="form-card">
//           Loading business details...
//         </section>
//       </main>
//     );
//   }

//   return (
//     <main className="form-page">
//       <section className="form-card">
//         <span className="auth-card-kicker">
//           STEP 3 OF ONBOARDING
//         </span>

//         <h1>Business details</h1>

//         <p className="form-description">
//           Registration for:{" "}
//           <strong>{MODULE_LABELS[module] ?? module}</strong>.
//           Provide accurate details for JuERP&apos;s manual review.
//         </p>

//         <form onSubmit={submit}>
//           <div className="form-field">
//             <label htmlFor="businessName">
//               Business / outlet name *
//             </label>
//             <input
//               id="businessName"
//               value={businessName}
//               onChange={(event) =>
//                 setBusinessName(event.target.value)
//               }
//               required
//               maxLength={150}
//             />
//           </div>

//           <div className="form-field">
//             <label htmlFor="businessType">Business type *</label>
//             <select
//               id="businessType"
//               value={businessType}
//               onChange={(event) =>
//                 setBusinessType(event.target.value)
//               }
//               required
//             >
//               <option value="">Select business type</option>

//               {module === "FOOD" && (
//                 <>
//                   <option value="Restaurant">Restaurant</option>
//                   <option value="Cafe">Cafe</option>
//                   <option value="Bakery">Bakery</option>
//                   <option value="Cloud Kitchen">Cloud kitchen</option>
//                   <option value="Other Food Business">
//                     Other food business
//                   </option>
//                 </>
//               )}

//               {module === "MART" && (
//                 <>
//                   <option value="Grocery Store">Grocery store</option>
//                   <option value="Supermarket">Supermarket</option>
//                   <option value="Convenience Store">
//                     Convenience store
//                   </option>
//                 </>
//               )}

//               {module === "PHARMACY" && (
//                 <>
//                   <option value="Retail Pharmacy">
//                     Retail pharmacy
//                   </option>
//                   <option value="Other Pharmacy">
//                     Other pharmacy
//                   </option>
//                 </>
//               )}

//               {module === "SHOPPING" && (
//                 <>
//                   <option value="Fashion">Fashion</option>
//                   <option value="Electronics">Electronics</option>
//                   <option value="General Retail">General retail</option>
//                   <option value="Other Retail">Other retail</option>
//                 </>
//               )}

//               {module === "STAY" && (
//                 <>
//                   <option value="Hotel">Hotel</option>
//                   <option value="Lodge">Lodge</option>
//                   <option value="Guest House">Guest house</option>
//                   <option value="Homestay">Homestay</option>
//                 </>
//               )}

//               {module === "HOME_SERVICES" && (
//                 <>
//                   <option value="Cleaning">Cleaning</option>
//                   <option value="Repair and Maintenance">
//                     Repair and maintenance
//                   </option>
//                   <option value="Beauty and Wellness">
//                     Beauty and wellness
//                   </option>
//                   <option value="Other Home Service">
//                     Other home service
//                   </option>
//                 </>
//               )}
//             </select>
//           </div>

//           <div className="form-field">
//             <label htmlFor="address">Business address *</label>
//             <textarea
//               id="address"
//               value={address}
//               onChange={(event) => setAddress(event.target.value)}
//               required
//               maxLength={500}
//               rows={3}
//             />
//           </div>

//           <div className="form-field">
//             <label htmlFor="city">City / district *</label>
//             <input
//               id="city"
//               value={city}
//               onChange={(event) => setCity(event.target.value)}
//               required
//               maxLength={100}
//             />
//           </div>

//           <div className="form-field">
//             <label htmlFor="stateName">State *</label>
//             <input
//               id="stateName"
//               value={stateName}
//               onChange={(event) => setStateName(event.target.value)}
//               required
//               maxLength={100}
//             />
//           </div>

//           <div className="form-field">
//             <label htmlFor="pincode">PIN code *</label>
//             <input
//               id="pincode"
//               inputMode="numeric"
//               value={pincode}
//               onChange={(event) =>
//                 setPincode(
//                   event.target.value.replace(/\D/g, "").slice(0, 6)
//                 )
//               }
//               required
//               pattern="[0-9]{6}"
//               maxLength={6}
//             />
//           </div>

//           <div className="form-field">
//             <label htmlFor="description">
//               Business description
//             </label>
//             <textarea
//               id="description"
//               value={description}
//               onChange={(event) =>
//                 setDescription(event.target.value)
//               }
//               maxLength={1000}
//               rows={3}
//             />
//           </div>

//           {error && (
//             <p className="form-error" role="alert">
//               {error}
//             </p>
//           )}

//           <button
//             className="auth-submit"
//             type="submit"
//             disabled={loading}
//           >
//             {loading ? "Saving..." : "Save and continue →"}
//           </button>
//         </form>
//       </section>
//     </main>
//   );
// }

































// "use client";

// import { useEffect, useState, type FormEvent } from "react";
// import { useRouter } from "next/navigation";
// import { doc, updateDoc, serverTimestamp } from "firebase/firestore";

// import { db } from "@/lib/firebase/config";
// import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
// import { loadEditableApplication } from "@/lib/onboarding/flow";

// const MODULE_LABELS: Record<string, string> = {
//   FOOD: "Food business",
//   MART: "Mart / grocery business",
//   PHARMACY: "Pharmacy",
//   SHOPPING: "Shopping / retail business",
//   STAY: "Stay / accommodation business",
//   HOME_SERVICES: "Home services business",
// };

// // These modules need a pin so riders and customers find the exact place.
// const PIN_MODULES = new Set(["FOOD", "MART", "PHARMACY", "SHOPPING", "STAY"]);

// function parsePincodes(value: string): { pincodes: string[]; valid: boolean } {
//   const pincodes = Array.from(
//     new Set(value.split(/[\s,]+/).filter((item) => item.length > 0)),
//   );

//   const valid =
//     pincodes.length > 0 &&
//     pincodes.length <= 50 &&
//     pincodes.every((item) => /^\d{6}$/.test(item));

//   return { pincodes, valid };
// }

// export default function BusinessDetailsPage() {
//   const router = useRouter();

//   const [moduleId, setModuleId] = useState("");
//   const [businessName, setBusinessName] = useState("");
//   const [businessType, setBusinessType] = useState("");
//   const [address, setAddress] = useState("");
//   const [city, setCity] = useState("");
//   const [stateName, setStateName] = useState("Andhra Pradesh");
//   const [pincode, setPincode] = useState("");
//   const [description, setDescription] = useState("");
//   const [latitude, setLatitude] = useState<number | null>(null);
//   const [longitude, setLongitude] = useState<number | null>(null);
//   const [servicePincodes, setServicePincodes] = useState("");

//   const [locating, setLocating] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [ready, setReady] = useState(false);
//   const [error, setError] = useState("");

//   const needsPin = PIN_MODULES.has(moduleId);
//   const isHomeServices = moduleId === "HOME_SERVICES";

//   useEffect(() => {
//     let cancelled = false;

//     async function loadBusinessDetails() {
//       try {
//         const result = await loadEditableApplication();

//         if (cancelled) return;

//         if (!result.ok) {
//           router.replace(result.redirectTo);
//           return;
//         }

//         const { data } = result;

//         setModuleId(result.moduleId);
//         setBusinessName(
//           typeof data.businessName === "string" ? data.businessName : "",
//         );
//         setBusinessType(
//           typeof data.businessType === "string" ? data.businessType : "",
//         );
//         setAddress(typeof data.address === "string" ? data.address : "");
//         setCity(typeof data.city === "string" ? data.city : "");
//         setStateName(
//           typeof data.stateName === "string"
//             ? data.stateName
//             : "Andhra Pradesh",
//         );
//         setPincode(typeof data.pincode === "string" ? data.pincode : "");
//         setDescription(
//           typeof data.description === "string" ? data.description : "",
//         );
//         setLatitude(typeof data.latitude === "number" ? data.latitude : null);
//         setLongitude(
//           typeof data.longitude === "number" ? data.longitude : null,
//         );
//         setServicePincodes(
//           Array.isArray(data.servicePincodes)
//             ? data.servicePincodes.map(String).join(", ")
//             : "",
//         );

//         setReady(true);
//       } catch (err) {
//         console.error("Unable to load business details:", err);

//         if (!cancelled) {
//           setError("Unable to load business details. Please try again.");
//           setReady(true);
//         }
//       }
//     }

//     void loadBusinessDetails();

//     return () => {
//       cancelled = true;
//     };
//   }, [router]);

//   function captureLocation() {
//     setError("");

//     if (typeof navigator === "undefined" || !navigator.geolocation) {
//       setError("Location is not supported on this device.");
//       return;
//     }

//     setLocating(true);

//     navigator.geolocation.getCurrentPosition(
//       (position) => {
//         setLatitude(Number(position.coords.latitude.toFixed(6)));
//         setLongitude(Number(position.coords.longitude.toFixed(6)));
//         setLocating(false);
//       },
//       () => {
//         setError(
//           "Could not read your location. Allow location access and try again.",
//         );
//         setLocating(false);
//       },
//       { enableHighAccuracy: true, timeout: 15000 },
//     );
//   }

//   async function submit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     setError("");

//     if (
//       !businessName.trim() ||
//       !businessType.trim() ||
//       !address.trim() ||
//       !city.trim() ||
//       !stateName.trim()
//     ) {
//       setError("Please complete all required business details.");
//       return;
//     }

//     if (!/^\d{6}$/.test(pincode.trim())) {
//       setError("Enter a valid 6-digit PIN code.");
//       return;
//     }

//     const pin =
//       latitude !== null && longitude !== null ? { latitude, longitude } : null;

//     if (needsPin && !pin) {
//       setError("Confirm your business location with the location pin.");
//       return;
//     }

//     let coveragePincodes: string[] = [];

//     if (isHomeServices) {
//       const parsed = parsePincodes(servicePincodes);

//       if (!parsed.valid) {
//         setError(
//           "Enter the 6-digit PIN codes you serve, separated by commas (up to 50).",
//         );
//         return;
//       }

//       coveragePincodes = parsed.pincodes;
//     }

//     setLoading(true);

//     try {
//       const check = await loadEditableApplication();

//       if (!check.ok) {
//         router.replace(check.redirectTo);
//         return;
//       }

//       await updateDoc(doc(db, "vendors", check.applicationId), {
//         businessName: businessName.trim(),
//         businessType: businessType.trim(),
//         address: address.trim(),
//         city: city.trim(),
//         stateName: stateName.trim(),
//         pincode: pincode.trim(),
//         description: description.trim(),
//         ...(needsPin && pin ? pin : {}),
//         ...(isHomeServices ? { servicePincodes: coveragePincodes } : {}),
//         onboardingStep: "BANKING",
//         updatedAt: serverTimestamp(),
//       });

//       router.push(ONBOARDING_ROUTES.BANKING);
//     } catch (err) {
//       console.error("Unable to save business details:", err);
//       setError("Unable to save business details. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   if (!ready) {
//     return (
//       <main className="form-page">
//         <section className="form-card">
//           Loading business details...
//         </section>
//       </main>
//     );
//   }

//   return (
//     <main className="form-page">
//       <section className="form-card">
//         <span className="auth-card-kicker">STEP 3 OF 6</span>

//         <h1>Business details</h1>

//         <p className="form-description">
//           Registration for:{" "}
//           <strong>{MODULE_LABELS[moduleId] ?? moduleId}</strong>.
//           Provide accurate details for JuERP&apos;s manual review.
//         </p>

//         <form onSubmit={submit}>
//           <div className="form-field">
//             <label htmlFor="businessName">Business / outlet name *</label>
//             <input
//               id="businessName"
//               value={businessName}
//               onChange={(event) => setBusinessName(event.target.value)}
//               required
//               maxLength={150}
//             />
//           </div>

//           <div className="form-field">
//             <label htmlFor="businessType">Business type *</label>
//             <select
//               id="businessType"
//               value={businessType}
//               onChange={(event) => setBusinessType(event.target.value)}
//               required
//             >
//               <option value="">Select business type</option>

//               {moduleId === "FOOD" && (
//                 <>
//                   <option value="Restaurant">Restaurant</option>
//                   <option value="Cafe">Cafe</option>
//                   <option value="Bakery">Bakery</option>
//                   <option value="Cloud Kitchen">Cloud kitchen</option>
//                   <option value="Other Food Business">
//                     Other food business
//                   </option>
//                 </>
//               )}

//               {moduleId === "MART" && (
//                 <>
//                   <option value="Grocery Store">Grocery store</option>
//                   <option value="Supermarket">Supermarket</option>
//                   <option value="Convenience Store">
//                     Convenience store
//                   </option>
//                 </>
//               )}

//               {moduleId === "PHARMACY" && (
//                 <>
//                   <option value="Retail Pharmacy">Retail pharmacy</option>
//                   <option value="Other Pharmacy">Other pharmacy</option>
//                 </>
//               )}

//               {moduleId === "SHOPPING" && (
//                 <>
//                   <option value="Fashion">Fashion</option>
//                   <option value="Electronics">Electronics</option>
//                   <option value="General Retail">General retail</option>
//                   <option value="Other Retail">Other retail</option>
//                 </>
//               )}

//               {moduleId === "STAY" && (
//                 <>
//                   <option value="Hotel">Hotel</option>
//                   <option value="Lodge">Lodge</option>
//                   <option value="Guest House">Guest house</option>
//                   <option value="Homestay">Homestay</option>
//                   <option value="Hostel / PG">Hostel / PG</option>
//                   <option value="Meeting / Event Hall">
//                     Meeting / event hall
//                   </option>
//                   <option value="Tourism Operator">Tourism operator</option>
//                 </>
//               )}

//               {moduleId === "HOME_SERVICES" && (
//                 <>
//                   <option value="Cleaning">Cleaning</option>
//                   <option value="Repair and Maintenance">
//                     Repair and maintenance
//                   </option>
//                   <option value="Beauty and Wellness">
//                     Beauty and wellness
//                   </option>
//                   <option value="Other Home Service">
//                     Other home service
//                   </option>
//                 </>
//               )}
//             </select>
//           </div>

//           <div className="form-field">
//             <label htmlFor="address">Business address *</label>
//             <textarea
//               id="address"
//               value={address}
//               onChange={(event) => setAddress(event.target.value)}
//               required
//               maxLength={500}
//               rows={3}
//             />
//           </div>

//           <div className="form-field">
//             <label htmlFor="city">City / district *</label>
//             <input
//               id="city"
//               value={city}
//               onChange={(event) => setCity(event.target.value)}
//               required
//               maxLength={100}
//             />
//           </div>

//           <div className="form-field">
//             <label htmlFor="stateName">State *</label>
//             <input
//               id="stateName"
//               value={stateName}
//               onChange={(event) => setStateName(event.target.value)}
//               required
//               maxLength={100}
//             />
//           </div>

//           <div className="form-field">
//             <label htmlFor="pincode">PIN code *</label>
//             <input
//               id="pincode"
//               inputMode="numeric"
//               value={pincode}
//               onChange={(event) =>
//                 setPincode(event.target.value.replace(/\D/g, "").slice(0, 6))
//               }
//               required
//               pattern="[0-9]{6}"
//               maxLength={6}
//             />
//           </div>

//           {needsPin && (
//             <div className="form-field">
//               <label>Location pin *</label>
//               <button
//                 className="button button-secondary button-full"
//                 type="button"
//                 onClick={captureLocation}
//                 disabled={locating || loading}
//               >
//                 {locating
//                   ? "Reading location..."
//                   : latitude !== null
//                     ? "Update pin from my current location"
//                     : "Use my current location"}
//               </button>
//               {latitude !== null && longitude !== null ? (
//                 <p className="form-help">
//                   Pin saved: {latitude}, {longitude}.{" "}
//                   <a
//                     href={`https://www.google.com/maps?q=${latitude},${longitude}`}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                   >
//                     Check on map
//                   </a>
//                 </p>
//               ) : (
//                 <p className="form-help">
//                   Stand at your shop or property and tap the button. Riders
//                   and customers use this pin.
//                 </p>
//               )}
//             </div>
//           )}

//           {isHomeServices && (
//             <div className="form-field">
//               <label htmlFor="servicePincodes">
//                 PIN codes you serve *
//               </label>
//               <textarea
//                 id="servicePincodes"
//                 value={servicePincodes}
//                 onChange={(event) => setServicePincodes(event.target.value)}
//                 placeholder="522001, 522002, 522003"
//                 rows={2}
//                 maxLength={600}
//               />
//               <p className="form-help">
//                 Separate PIN codes with commas. Up to 50.
//               </p>
//             </div>
//           )}

//           <div className="form-field">
//             <label htmlFor="description">Business description</label>
//             <textarea
//               id="description"
//               value={description}
//               onChange={(event) => setDescription(event.target.value)}
//               maxLength={1000}
//               rows={3}
//             />
//           </div>

//           {error && (
//             <p className="form-error" role="alert">
//               {error}
//             </p>
//           )}

//           <button
//             className="auth-submit"
//             type="submit"
//             disabled={loading}
//           >
//             {loading ? "Saving..." : "Save and continue →"}
//           </button>
//         </form>
//       </section>
//     </main>
//   );
// }













// "use client";

// import { useEffect, useState, type FormEvent } from "react";
// import { useRouter } from "next/navigation";
// import { doc, updateDoc, serverTimestamp } from "firebase/firestore";

// import { db } from "@/lib/firebase/config";
// import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
// import { loadEditableApplication } from "@/lib/onboarding/flow";
// import StoreLocationPicker from "@/components/onboarding/StoreLocationPicker"; // Adjust path if located elsewhere

// const LOGO_SRC = "/logo.png";

// const MODULE_LABELS: Record<string, string> = {
//   FOOD: "Food business",
//   MART: "Mart / grocery business",
//   PHARMACY: "Pharmacy",
//   SHOPPING: "Shopping / retail business",
//   STAY: "Stay / accommodation business",
//   HOME_SERVICES: "Home services business",
// };

// // These modules need a pin so riders and customers find the exact place.
// const PIN_MODULES = new Set(["FOOD", "MART", "PHARMACY", "SHOPPING", "STAY"]);

// function parsePincodes(value: string): { pincodes: string[]; valid: boolean } {
//   const pincodes = Array.from(
//     new Set(value.split(/[\s,]+/).filter((item) => item.length > 0)),
//   );

//   const valid =
//     pincodes.length > 0 &&
//     pincodes.length <= 50 &&
//     pincodes.every((item) => /^\d{6}$/.test(item));

//   return { pincodes, valid };
// }

// export default function BusinessDetailsPage() {
//   const router = useRouter();

//   const [moduleId, setModuleId] = useState("");
//   const [businessName, setBusinessName] = useState("");
//   const [businessType, setBusinessType] = useState("");
//   const [address, setAddress] = useState("");
//   const [description, setDescription] = useState("");
//   const [latitude, setLatitude] = useState<number | null>(null);
//   const [longitude, setLongitude] = useState<number | null>(null);
//   const [servicePincodes, setServicePincodes] = useState("");

//   // Geo dropdown states & lists
//   const [stateId, setStateId] = useState("");
//   const [districtId, setDistrictId] = useState("");
//   const [cityId, setCityId] = useState("");
//   const [stateName, setStateName] = useState("");
//   const [city, setCity] = useState("");
//   const [pincode, setPincode] = useState("");

//   const [states, setStates] = useState<{ id: string; name: string }[]>([]);
//   const [districts, setDistricts] = useState<{ id: string; name: string }[]>([]);
//   const [cities, setCities] = useState<{ id: string; name: string }[]>([]);
//   const [pincodes, setPincodes] = useState<string[]>([]);

//   const [locating, setLocating] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [ready, setReady] = useState(false);
//   const [error, setError] = useState("");

//   const needsPin = PIN_MODULES.has(moduleId);
//   const isHomeServices = moduleId === "HOME_SERVICES";

//   // 1. Initial Load Effect
//   useEffect(() => {
//     let cancelled = false;

//     async function loadBusinessDetails() {
//       try {
//         const result = await loadEditableApplication();

//         if (cancelled) return;

//         if (!result.ok) {
//           router.replace(result.redirectTo);
//           return;
//         }

//         const { data } = result;

//         setModuleId(result.moduleId);
//         setBusinessName(
//           typeof data.businessName === "string" ? data.businessName : "",
//         );
//         setBusinessType(
//           typeof data.businessType === "string" ? data.businessType : "",
//         );
//         setAddress(typeof data.address === "string" ? data.address : "");
//         setStateName(
//           typeof data.stateName === "string"
//             ? data.stateName
//             : "Andhra Pradesh",
//         );
//         setCity(typeof data.city === "string" ? data.city : "");
//         setPincode(typeof data.pincode === "string" ? data.pincode : "");
//         setDescription(
//           typeof data.description === "string" ? data.description : "",
//         );
//         setLatitude(typeof data.latitude === "number" ? data.latitude : null);
//         setLongitude(
//           typeof data.longitude === "number" ? data.longitude : null,
//         );
//         setServicePincodes(
//           Array.isArray(data.servicePincodes)
//             ? data.servicePincodes.map(String).join(", ")
//             : "",
//         );

//         // Load states once after draft fields are set
//         const token = await (
//           await import("firebase/auth")
//         ).getAuth()
//           .currentUser?.getIdToken();
//         const geo = await fetch("/api/vendors/geo/places", {
//           headers: { Authorization: `Bearer ${token ?? ""}` },
//         }).then((r) => r.json());

//         if (!cancelled && Array.isArray(geo.states)) {
//           setStates(geo.states);
//         }

//         setStateId(typeof data.stateId === "string" ? data.stateId : "");
//         setDistrictId(typeof data.districtId === "string" ? data.districtId : "");
//         setCityId(typeof data.cityId === "string" ? data.cityId : "");

//         setReady(true);
//       } catch (err) {
//         console.error("Unable to load business details:", err);

//         if (!cancelled) {
//           setError("Unable to load business details. Please try again.");
//           setReady(true);
//         }
//       }
//     }

//     void loadBusinessDetails();

//     return () => {
//       cancelled = true;
//     };
//   }, [router]);

//   // 2. Fetch Districts when stateId changes
//   useEffect(() => {
//     if (!stateId) {
//       setDistricts([]);
//       setDistrictId("");
//       setCities([]);
//       setCityId("");
//       setPincodes([]);
//       setPincode("");
//       return;
//     }

//     let cancelled = false;
//     async function fetchDistricts() {
//       try {
//         const token = await (
//           await import("firebase/auth")
//         ).getAuth()
//           .currentUser?.getIdToken();
//         const res = await fetch(`/api/vendors/geo/places?stateId=${stateId}`, {
//           headers: { Authorization: `Bearer ${token ?? ""}` },
//         }).then((r) => r.json());

//         if (!cancelled && Array.isArray(res.districts)) {
//           setDistricts(res.districts);
//         }
//       } catch (err) {
//         console.error("Failed to fetch districts:", err);
//       }
//     }

//     void fetchDistricts();
//     return () => {
//       cancelled = true;
//     };
//   }, [stateId]);

//   // 3. Fetch Cities when districtId changes
//   useEffect(() => {
//     if (!stateId || !districtId) {
//       setCities([]);
//       setCityId("");
//       setPincodes([]);
//       setPincode("");
//       return;
//     }

//     let cancelled = false;
//     async function fetchCities() {
//       try {
//         const token = await (
//           await import("firebase/auth")
//         ).getAuth()
//           .currentUser?.getIdToken();
//         const res = await fetch(
//           `/api/vendors/geo/places?stateId=${stateId}&districtId=${districtId}`,
//           {
//             headers: { Authorization: `Bearer ${token ?? ""}` },
//           },
//         ).then((r) => r.json());

//         if (!cancelled && Array.isArray(res.cities)) {
//           setCities(res.cities);
//         }
//       } catch (err) {
//         console.error("Failed to fetch cities:", err);
//       }
//     }

//     void fetchCities();
//     return () => {
//       cancelled = true;
//     };
//   }, [stateId, districtId]);

//   // 4. Fetch Pincodes when cityId changes
//   useEffect(() => {
//     if (!stateId || !districtId || !cityId) {
//       setPincodes([]);
//       setPincode("");
//       return;
//     }

//     let cancelled = false;
//     async function fetchPincodes() {
//       try {
//         const token = await (
//           await import("firebase/auth")
//         ).getAuth()
//           .currentUser?.getIdToken();
//         const res = await fetch(
//           `/api/vendors/geo/places?stateId=${stateId}&districtId=${districtId}&cityId=${cityId}`,
//           {
//             headers: { Authorization: `Bearer ${token ?? ""}` },
//           },
//         ).then((r) => r.json());

//         if (!cancelled && Array.isArray(res.pincodes)) {
//           setPincodes(res.pincodes);
//         }
//       } catch (err) {
//         console.error("Failed to fetch pincodes:", err);
//       }
//     }

//     void fetchPincodes();
//     return () => {
//       cancelled = true;
//     };
//   }, [stateId, districtId, cityId]);

//   function captureLocation() {
//     setError("");

//     if (typeof navigator === "undefined" || !navigator.geolocation) {
//       setError("Location is not supported on this device.");
//       return;
//     }

//     setLocating(true);

//     navigator.geolocation.getCurrentPosition(
//       (position) => {
//         setLatitude(Number(position.coords.latitude.toFixed(6)));
//         setLongitude(Number(position.coords.longitude.toFixed(6)));
//         setLocating(false);
//       },
//       () => {
//         setError(
//           "Could not read your location. Allow location access and try again.",
//         );
//         setLocating(false);
//       },
//       { enableHighAccuracy: true, timeout: 15000 },
//     );
//   }

//   async function submit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     setError("");

//     if (
//       !businessName.trim() ||
//       !businessType.trim() ||
//       !address.trim() ||
//       !stateId ||
//       !districtId ||
//       !cityId
//     ) {
//       setError("Choose the state, district, and city from the list.");
//       return;
//     }

//     if (!/^\d{6}$/.test(pincode.trim())) {
//       setError("Enter a valid 6-digit PIN code.");
//       return;
//     }

//     if (needsPin && (latitude === null || longitude === null)) {
//       setError("Confirm the store pin. Dispatch cannot run without it.");
//       return;
//     }

//     let coveragePincodes: string[] = [];

//     if (isHomeServices) {
//       const parsed = parsePincodes(servicePincodes);

//       if (!parsed.valid) {
//         setError(
//           "Enter the 6-digit PIN codes you serve, separated by commas (up to 50).",
//         );
//         return;
//       }

//       coveragePincodes = parsed.pincodes;
//     }

//     setLoading(true);

//     try {
//       const check = await loadEditableApplication();

//       if (!check.ok) {
//         router.replace(check.redirectTo);
//         return;
//       }

//       await updateDoc(doc(db, "vendors", check.applicationId), {
//         businessName: businessName.trim(),
//         businessType: businessType.trim(),
//         address: address.trim(),
//         city: city.trim(),
//         stateName: stateName.trim(),
//         pincode: pincode.trim(),
//         stateId,
//         districtId,
//         cityId,
//         description: description.trim(),
//         ...(latitude !== null && longitude !== null
//           ? {
//               latitude,
//               longitude,
//               location: { latitude, longitude },
//             }
//           : {}),
//         ...(isHomeServices ? { servicePincodes: coveragePincodes } : {}),
//         onboardingStep: "BANKING",
//         updatedAt: serverTimestamp(),
//       });

//       router.push(ONBOARDING_ROUTES.BANKING);
//     } catch (err) {
//       console.error("Unable to save business details:", err);
//       setError("Unable to save business details. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <main className="business">
//       <div className="shell">
//         <section className="panel">
//           <div className="card">
//             <header className="brand">
//               <img src={LOGO_SRC} alt="JUOne Vendor" className="cardLogo" />
//               <span className="brandText">Partner Portal</span>
//             </header>

//             {!ready ? (
//               <div role="status">
//                 <p className="eyebrow">Step 3 of 6</p>
//                 <h1>Loading business details</h1>
//                 <p className="lead">Please wait a moment.</p>
//               </div>
//             ) : (
//               <>
//                 <p className="eyebrow">Step 3 of 6</p>
//                 <div className="progress" aria-hidden="true">
//                   <span style={{ width: "50%" }} />
//                 </div>

//                 <h1>Business details</h1>
//                 <p className="lead">
//                   Provide accurate details for JuERP&apos;s manual review.
//                 </p>

//                 <p className="moduleChip">
//                   Registering as{" "}
//                   <strong>{MODULE_LABELS[moduleId] ?? moduleId}</strong>
//                 </p>

//                 <form onSubmit={submit}>
//                   <div className="field">
//                     <label htmlFor="businessName">
//                       Business / outlet name *
//                     </label>
//                     <input
//                       id="businessName"
//                       value={businessName}
//                       onChange={(event) => setBusinessName(event.target.value)}
//                       required
//                       maxLength={150}
//                     />
//                   </div>

//                   <div className="field">
//                     <label htmlFor="businessType">Business type *</label>
//                     <select
//                       id="businessType"
//                       value={businessType}
//                       onChange={(event) => setBusinessType(event.target.value)}
//                       required
//                     >
//                       <option value="">Select business type</option>

//                       {moduleId === "FOOD" && (
//                         <>
//                           <option value="Restaurant">Restaurant</option>
//                           <option value="Cafe">Cafe</option>
//                           <option value="Bakery">Bakery</option>
//                           <option value="Cloud Kitchen">Cloud kitchen</option>
//                           <option value="Other Food Business">
//                             Other food business
//                           </option>
//                         </>
//                       )}

//                       {moduleId === "MART" && (
//                         <>
//                           <option value="Grocery Store">Grocery store</option>
//                           <option value="Supermarket">Supermarket</option>
//                           <option value="Convenience Store">
//                             Convenience store
//                           </option>
//                         </>
//                       )}

//                       {moduleId === "PHARMACY" && (
//                         <>
//                           <option value="Retail Pharmacy">
//                             Retail pharmacy
//                           </option>
//                           <option value="Other Pharmacy">Other pharmacy</option>
//                         </>
//                       )}

//                       {moduleId === "SHOPPING" && (
//                         <>
//                           <option value="Fashion">Fashion</option>
//                           <option value="Electronics">Electronics</option>
//                           <option value="General Retail">General retail</option>
//                           <option value="Other Retail">Other retail</option>
//                         </>
//                       )}

//                       {moduleId === "STAY" && (
//                         <>
//                           <option value="Hotel">Hotel</option>
//                           <option value="Lodge">Lodge</option>
//                           <option value="Guest House">Guest house</option>
//                           <option value="Homestay">Homestay</option>
//                           <option value="Hostel / PG">Hostel / PG</option>
//                           <option value="Meeting / Event Hall">
//                             Meeting / event hall
//                           </option>
//                           <option value="Tourism Operator">
//                             Tourism operator
//                           </option>
//                         </>
//                       )}

//                       {moduleId === "HOME_SERVICES" && (
//                         <>
//                           <option value="Cleaning">Cleaning</option>
//                           <option value="Repair and Maintenance">
//                             Repair and maintenance
//                           </option>
//                           <option value="Beauty and Wellness">
//                             Beauty and wellness
//                           </option>
//                           <option value="Other Home Service">
//                             Other home service
//                           </option>
//                         </>
//                       )}
//                     </select>
//                   </div>

//                   <div className="field">
//                     <label htmlFor="address">Business address *</label>
//                     <textarea
//                       id="address"
//                       value={address}
//                       onChange={(event) => setAddress(event.target.value)}
//                       required
//                       maxLength={500}
//                       rows={3}
//                     />
//                   </div>

//                   <div className="row">
//                     <div className="field">
//                       <label htmlFor="stateId">State *</label>
//                       <select
//                         id="stateId"
//                         value={stateId}
//                         onChange={(event) => {
//                           const val = event.target.value;
//                           setStateId(val);
//                           const selectedState = states.find((s) => s.id === val);
//                           setStateName(selectedState ? selectedState.name : "");
//                           setDistrictId("");
//                           setCityId("");
//                           setCity("");
//                           setPincode("");
//                         }}
//                         required
//                       >
//                         <option value="">Select state</option>
//                         {states.map((s) => (
//                           <option key={s.id} value={s.id}>
//                             {s.name}
//                           </option>
//                         ))}
//                       </select>
//                     </div>

//                     <div className="field">
//                       <label htmlFor="districtId">District *</label>
//                       <select
//                         id="districtId"
//                         value={districtId}
//                         onChange={(event) => {
//                           setDistrictId(event.target.value);
//                           setCityId("");
//                           setCity("");
//                           setPincode("");
//                         }}
//                         required
//                         disabled={!stateId}
//                       >
//                         <option value="">Select district</option>
//                         {districts.map((d) => (
//                           <option key={d.id} value={d.id}>
//                             {d.name}
//                           </option>
//                         ))}
//                       </select>
//                     </div>
//                   </div>

//                   <div className="row">
//                     <div className="field">
//                       <label htmlFor="cityId">City *</label>
//                       <select
//                         id="cityId"
//                         value={cityId}
//                         onChange={(event) => {
//                           const val = event.target.value;
//                           setCityId(val);
//                           const selectedCity = cities.find((c) => c.id === val);
//                           setCity(selectedCity ? selectedCity.name : "");
//                           setPincode("");
//                         }}
//                         required
//                         disabled={!districtId}
//                       >
//                         <option value="">Select city</option>
//                         {cities.map((c) => (
//                           <option key={c.id} value={c.id}>
//                             {c.name}
//                           </option>
//                         ))}
//                       </select>
//                     </div>

//                     <div className="field">
//                       <label htmlFor="pincode">PIN code *</label>
//                       <select
//                         id="pincode"
//                         value={pincode}
//                         onChange={(event) => setPincode(event.target.value)}
//                         required
//                         disabled={!cityId}
//                       >
//                         <option value="">Select PIN code</option>
//                         {pincodes.map((pin) => (
//                           <option key={pin} value={pin}>
//                             {pin}
//                           </option>
//                         ))}
//                       </select>
//                     </div>
//                   </div>

//                   {needsPin && (
//                     <div className="field">
//                       <label>Location pin *</label>
//                       <div className="picker">
//                         <StoreLocationPicker
//                           latitude={latitude}
//                           longitude={longitude}
//                           onChange={(pin) => {
//                             setLatitude(pin.latitude);
//                             setLongitude(pin.longitude);
//                           }}
//                         />
//                       </div>
//                     </div>
//                   )}

//                   {isHomeServices && (
//                     <div className="field">
//                       <label htmlFor="servicePincodes">
//                         PIN codes you serve *
//                       </label>
//                       <textarea
//                         id="servicePincodes"
//                         value={servicePincodes}
//                         onChange={(event) =>
//                           setServicePincodes(event.target.value)
//                         }
//                         placeholder="522001, 522002, 522003"
//                         rows={2}
//                         maxLength={600}
//                       />
//                       <p className="help">
//                         Separate PIN codes with commas. Up to 50.
//                       </p>
//                     </div>
//                   )}

//                   <div className="field">
//                     <label htmlFor="description">
//                       Business description (optional)
//                     </label>
//                     <textarea
//                       id="description"
//                       value={description}
//                       onChange={(event) => setDescription(event.target.value)}
//                       maxLength={1000}
//                       rows={3}
//                     />
//                   </div>

//                   {error ? (
//                     <p className="message error" role="alert">
//                       {error}
//                     </p>
//                   ) : null}

//                   <button className="submit" type="submit" disabled={loading}>
//                     {loading ? "Saving..." : "Save and continue"}
//                   </button>
//                 </form>
//               </>
//             )}
//           </div>
//         </section>
//       </div>

//       <style jsx>{`
//         /* ---------- page background (navy + orange slope) ---------- */
//         .business {
//           position: fixed;
//           inset: 0;
//           z-index: 100;
//           overflow-y: auto;
//           color: #07152d;
//           font-family: Inter, Poppins, Arial, Helvetica, sans-serif;
//           background:
//             radial-gradient(circle at 5% 8%, rgba(244, 119, 25, 0.45), transparent 32%),
//             radial-gradient(circle at 95% 95%, rgba(10, 92, 255, 0.4), transparent 40%),
//             #07152d;
//         }

//         .business::after {
//           content: "";
//           position: fixed;
//           z-index: 0;
//           left: -10%;
//           bottom: -90px;
//           width: 120%;
//           height: 190px;
//           border-radius: 50% 50% 0 0;
//           background: linear-gradient(135deg, #f47719, #f9a04b);
//           transform: rotate(-3deg);
//           pointer-events: none;
//         }

//         /* ---------- centered layout ---------- */
//         .shell {
//           position: relative;
//           z-index: 1;
//           display: grid;
//           place-items: center;
//           min-height: 100vh;
//           padding: 0 clamp(16px, 4vw, 48px);
//         }

//         .panel {
//           display: grid;
//           width: 100%;
//           place-items: center;
//           padding: 32px 0;
//         }

//         .card {
//           width: 100%;
//           max-width: 620px;
//           padding: 32px 30px 28px;
//           border: 1px solid #efe7df;
//           border-radius: 20px;
//           background: #ffffff;
//           box-shadow: 0 16px 40px rgba(7, 21, 45, 0.08);
//         }

//         .brand {
//           display: flex;
//           flex-direction: column;
//           align-items: center;
//           gap: 8px;
//           margin-bottom: 22px;
//         }

//         .cardLogo {
//           display: block;
//           width: 84px;
//           height: 84px;
//           border-radius: 20px;
//           object-fit: cover;
//           box-shadow: 0 8px 20px rgba(7, 21, 45, 0.2);
//         }

//         .brandText {
//           color: #07152d;
//           font-size: 15px;
//           font-weight: 600;
//         }

//         .eyebrow {
//           display: inline-block;
//           margin: 0 0 10px;
//           padding: 5px 12px;
//           border: 1px solid #fcd9b8;
//           border-radius: 999px;
//           background: #fff1e6;
//           color: #d96510;
//           font-size: 12px;
//           font-weight: 700;
//           letter-spacing: 0.04em;
//           text-transform: uppercase;
//         }

//         .progress {
//           height: 4px;
//           margin: 0 0 16px;
//           overflow: hidden;
//           border-radius: 999px;
//           background: #f1f5f9;
//         }

//         .progress span {
//           display: block;
//           height: 100%;
//           border-radius: 999px;
//           background: linear-gradient(135deg, #ff8a00, #f4601a);
//         }

//         h1 {
//           margin: 0;
//           font-size: 28px;
//           font-weight: 800;
//           line-height: 1.2;
//           letter-spacing: -0.02em;
//         }

//         .lead {
//           margin: 8px 0 14px;
//           color: #64748b;
//           font-size: 14px;
//           line-height: 1.5;
//         }

//         .moduleChip {
//           margin: 0 0 22px;
//           padding: 10px 12px;
//           border: 1px solid #fcd9b8;
//           border-radius: 10px;
//           background: #fff9f3;
//           color: #64748b;
//           font-size: 13px;
//         }

//         .moduleChip strong {
//           color: #d96510;
//           font-weight: 800;
//         }

//         /* ---------- form ---------- */
//         .field {
//           min-width: 0;
//           margin-bottom: 16px;
//         }

//         .row {
//           display: grid;
//           grid-template-columns: 1fr 1fr;
//           column-gap: 12px;
//         }

//         label {
//           display: block;
//           margin-bottom: 8px;
//           font-size: 13px;
//           font-weight: 700;
//         }

//         input,
//         select,
//         textarea {
//           box-sizing: border-box;
//           width: 100%;
//           min-width: 0;
//           padding: 14px 14px;
//           border: 1px solid #e2e8f0;
//           border-radius: 12px;
//           outline: none;
//           background: #ffffff;
//           color: #07152d;
//           font: inherit;
//           font-size: 16px;
//         }

//         select {
//           appearance: none;
//           padding-right: 38px;
//           background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'><path d='M1 1.5l5 5 5-5' fill='none' stroke='%2364748b' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/></svg>");
//           background-position: right 14px center;
//           background-repeat: no-repeat;
//           cursor: pointer;
//         }

//         textarea {
//           resize: vertical;
//           line-height: 1.5;
//         }

//         input::placeholder,
//         textarea::placeholder {
//           color: #94a3b8;
//         }

//         input:focus,
//         select:focus,
//         textarea:focus {
//           border-color: #f47719;
//           box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.18);
//         }

//         select:disabled {
//           background-color: #f8fafc;
//           color: #94a3b8;
//           cursor: not-allowed;
//         }

//         .picker {
//           overflow: hidden;
//           border-radius: 12px;
//         }

//         .help {
//           margin: 8px 0 0;
//           color: #64748b;
//           font-size: 12px;
//           line-height: 1.5;
//         }

//         .message {
//           margin: 12px 0 0;
//           padding: 10px 12px;
//           border-radius: 8px;
//           font-size: 13px;
//           line-height: 1.45;
//         }

//         .error {
//           background: #fef2f2;
//           color: #b91c1c;
//         }

//         .submit {
//           width: 100%;
//           min-height: 50px;
//           margin-top: 8px;
//           padding: 13px 16px;
//           border: 0;
//           border-radius: 12px;
//           background: linear-gradient(135deg, #ff8a00, #f4601a);
//           color: #ffffff;
//           font: inherit;
//           font-size: 15px;
//           font-weight: 700;
//           cursor: pointer;
//           box-shadow: 0 8px 18px rgba(244, 119, 25, 0.3);
//         }

//         .submit:disabled {
//           opacity: 0.6;
//           cursor: not-allowed;
//         }

//         /* ---------- mobile ---------- */
//         @media (max-width: 900px) {
//           .business {
//             background: #fff9f3;
//           }

//           .business::after {
//             display: none;
//           }

//           .shell {
//             display: block;
//             padding: 0;
//           }

//           .panel {
//             align-items: start;
//             min-height: 100vh;
//             padding: max(24px, env(safe-area-inset-top)) 16px
//               max(24px, env(safe-area-inset-bottom));
//           }

//           .card {
//             max-width: 560px;
//             padding: 8px 4px 16px;
//             border: 0;
//             background: transparent;
//             box-shadow: none;
//           }

//           .cardLogo {
//             width: 76px;
//             height: 76px;
//           }

//           h1 {
//             font-size: 26px;
//           }
//         }

//         @media (max-width: 480px) {
//           .row {
//             grid-template-columns: 1fr;
//           }
//         }
//       `}</style>
//     </main>
//   );
// }













"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { collection, getDocs } from "firebase/firestore";

import { db } from "@/lib/firebase/config";
import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
import { loadDraft, saveDraft } from "@/lib/onboarding/draft";
import StoreLocationPicker from "@/components/onboarding/StoreLocationPicker";

const LOGO_SRC = "/logo.png";

const MODULE_LABELS: Record<string, string> = {
  FOOD: "Food business",
  MART: "Mart / grocery business",
  PHARMACY: "Pharmacy",
  SHOPPING: "Shopping / retail business",
  STAY: "Stay / accommodation business",
  HOME_SERVICES: "Home services business",
};

// These modules need a pin so riders and customers find the exact place.
const PIN_MODULES = new Set(["FOOD", "MART", "PHARMACY", "SHOPPING", "STAY"]);

type Place = {
  id: string;
  name: string;
  stateId?: string;
  districtId?: string;
  cityId?: string;
};

function active(data: Record<string, unknown>) {
  const status = String(data.status ?? "ACTIVE").toUpperCase();
  return data.active !== false && status !== "INACTIVE" && status !== "BLOCKED";
}

export default function BusinessDetailsPage() {
  const router = useRouter();

  const [moduleId, setModuleId] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");

  const [states, setStates] = useState<Place[]>([]);
  const [districts, setDistricts] = useState<Place[]>([]);
  const [cities, setCities] = useState<Place[]>([]);
  const [pins, setPins] = useState<Place[]>([]);

  const [stateId, setStateId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [cityId, setCityId] = useState("");
  const [pincode, setPincode] = useState("");
  const [servicePincodes, setServicePincodes] = useState<string[]>([]);

  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  const needsPin = PIN_MODULES.has(moduleId);
  const isHomeServices = moduleId === "HOME_SERVICES";

  const districtOptions = useMemo(
    () => districts.filter((item) => item.stateId === stateId),
    [districts, stateId],
  );
  const cityOptions = useMemo(
    () => cities.filter((item) => item.districtId === districtId),
    [cities, districtId],
  );
  const pinOptions = useMemo(
    () => pins.filter((item) => item.cityId === cityId),
    [pins, cityId],
  );

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const draft = loadDraft();
        if (!draft?.moduleId) {
          router.replace(ONBOARDING_ROUTES.MODULES);
          return;
        }

        const [stateSnap, districtSnap, citySnap, pinSnap] = await Promise.all([
          getDocs(collection(db, "geo_states")),
          getDocs(collection(db, "geo_districts")),
          getDocs(collection(db, "erp_cities")),
          getDocs(collection(db, "geo_pincodes")),
        ]);

        if (cancelled) return;

        setModuleId(draft.moduleId);
        setBusinessName(
          typeof draft.businessName === "string" ? draft.businessName : "",
        );
        setBusinessType(
          typeof draft.businessType === "string" ? draft.businessType : "",
        );
        setAddress(typeof draft.address === "string" ? draft.address : "");
        setDescription(
          typeof draft.description === "string" ? draft.description : "",
        );
        setStateId(typeof draft.stateId === "string" ? draft.stateId : "");
        setDistrictId(
          typeof draft.districtId === "string" ? draft.districtId : "",
        );
        setCityId(typeof draft.cityId === "string" ? draft.cityId : "");
        setPincode(typeof draft.pincode === "string" ? draft.pincode : "");
        setLatitude(
          typeof draft.latitude === "number" ? draft.latitude : null,
        );
        setLongitude(
          typeof draft.longitude === "number" ? draft.longitude : null,
        );

        setStates(
          stateSnap.docs
            .filter((d) => active(d.data()))
            .map((d) => ({
              id: d.id,
              name: String(d.data().stateName ?? d.data().name ?? d.id),
            })),
        );
        setDistricts(
          districtSnap.docs
            .filter((d) => active(d.data()))
            .map((d) => ({
              id: d.id,
              name: String(d.data().districtName ?? d.data().name ?? d.id),
              stateId: String(d.data().stateId ?? ""),
            })),
        );
        setCities(
          citySnap.docs
            .filter((d) => active(d.data()))
            .map((d) => ({
              id: d.id,
              name: String(d.data().name ?? d.data().cityName ?? d.id),
              districtId: String(d.data().districtId ?? ""),
            })),
        );
        setPins(
          pinSnap.docs
            .filter((d) => active(d.data()))
            .map((d) => ({
              id: d.id,
              name: String(d.data().pincode ?? d.id),
              cityId: String(d.data().cityId ?? ""),
            })),
        );

        setReady(true);
      } catch (err) {
        console.error("Unable to load business details:", err);
        if (!cancelled) {
          setError("Unable to load places from JuERP.");
          setReady(true);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (
      !businessName.trim() ||
      !businessType.trim() ||
      !address.trim() ||
      !stateId ||
      !districtId ||
      !cityId ||
      !pincode
    ) {
      setError("Choose the state, district, city, and PIN created in JuERP.");
      return;
    }

    const pin =
      latitude !== null && longitude !== null ? { latitude, longitude } : null;

    if (needsPin && !pin) {
      setError("Confirm the store pin. Dispatch cannot run without it.");
      return;
    }

    if (isHomeServices && servicePincodes.length === 0) {
      setError("Select the PIN codes you serve.");
      return;
    }

    const stateName = states.find((item) => item.id === stateId)?.name ?? "";
    const districtName =
      districts.find((item) => item.id === districtId)?.name ?? "";
    const cityName = cities.find((item) => item.id === cityId)?.name ?? "";

    setLoading(true);

    try {
      const stayType: Record<string, string> = {
        Hotel: "HOTELS",
        Lodge: "HOTELS",
        "Guest House": "HOTELS",
        Homestay: "HOTELS",
        "Hostel / PG": "HOSTEL_PG",
        "Meeting / Event Hall": "HALLS",
        "Tourism Operator": "TOURISM",
      };
      const vendorType = moduleId === "STAY"
          ? stayType[businessType.trim()] ?? "HOTELS"
          : moduleId;

      saveDraft({
        businessName: businessName.trim(),
        businessType: businessType.trim(),
        vendorType,
        modules: [vendorType],
        service: vendorType,
        address: address.trim(),
        stateId,
        stateName,
        districtId,
        districtName,
        cityId,
        cityName,
        city: cityName,
        pincode,
        description: description.trim(),
        latitude: needsPin && pin ? pin.latitude : null,
        longitude: needsPin && pin ? pin.longitude : null,
      });

      router.push(ONBOARDING_ROUTES.BANKING);
    } catch (err) {
      console.error("Unable to save business details:", err);
      setError("Unable to save business details. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="business">
      <div className="shell">
        <section className="panel">
          <div className="card">
            <header className="brand">
              <img src={LOGO_SRC} alt="JUOne Vendor" className="cardLogo" />
              <span className="brandText">Partner Portal</span>
            </header>

            {!ready ? (
              <div role="status">
                <p className="eyebrow">Step 3 of 6</p>
                <h1>Loading business details</h1>
                <p className="lead">Please wait a moment.</p>
              </div>
            ) : (
              <>
                <p className="eyebrow">Step 3 of 6</p>
                <div className="progress" aria-hidden="true">
                  <span style={{ width: "50%" }} />
                </div>

                <h1>Business details</h1>
                <p className="lead">
                  Provide accurate details for JuERP&apos;s manual review.
                </p>

                <p className="moduleChip">
                  Registering as{" "}
                  <strong>{MODULE_LABELS[moduleId] ?? moduleId}</strong>
                </p>

                <form onSubmit={submit}>
                  <div className="field">
                    <label htmlFor="businessName">
                      Business / outlet name *
                    </label>
                    <input
                      id="businessName"
                      value={businessName}
                      onChange={(event) => setBusinessName(event.target.value)}
                      required
                      maxLength={150}
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="businessType">Business type *</label>
                    <select
                      id="businessType"
                      value={businessType}
                      onChange={(event) => setBusinessType(event.target.value)}
                      required
                    >
                      <option value="">Select business type</option>

                      {moduleId === "FOOD" && (
                        <>
                          <option value="Restaurant">Restaurant</option>
                          <option value="Cafe">Cafe</option>
                          <option value="Bakery">Bakery</option>
                          <option value="Cloud Kitchen">Cloud kitchen</option>
                          <option value="Other Food Business">
                            Other food business
                          </option>
                        </>
                      )}

                      {moduleId === "MART" && (
                        <>
                          <option value="Grocery Store">Grocery store</option>
                          <option value="Supermarket">Supermarket</option>
                          <option value="Convenience Store">
                            Convenience store
                          </option>
                        </>
                      )}

                      {moduleId === "PHARMACY" && (
                        <>
                          <option value="Retail Pharmacy">
                            Retail pharmacy
                          </option>
                          <option value="Other Pharmacy">Other pharmacy</option>
                        </>
                      )}

                      {moduleId === "SHOPPING" && (
                        <>
                          <option value="Fashion">Fashion</option>
                          <option value="Electronics">Electronics</option>
                          <option value="General Retail">General retail</option>
                          <option value="Other Retail">Other retail</option>
                        </>
                      )}

                      {moduleId === "STAY" && (
                        <>
                          <option value="Hotel">Hotel</option>
                          <option value="Lodge">Lodge</option>
                          <option value="Guest House">Guest house</option>
                          <option value="Homestay">Homestay</option>
                          <option value="Hostel / PG">Hostel / PG</option>
                          <option value="Meeting / Event Hall">
                            Meeting / event hall
                          </option>
                          <option value="Tourism Operator">
                            Tourism operator
                          </option>
                        </>
                      )}

                      {moduleId === "HOME_SERVICES" && (
                        <>
                          <option value="Cleaning">Cleaning</option>
                          <option value="Repair and Maintenance">
                            Repair and maintenance
                          </option>
                          <option value="Beauty and Wellness">
                            Beauty and wellness
                          </option>
                          <option value="Other Home Service">
                            Other home service
                          </option>
                        </>
                      )}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="address">Business address *</label>
                    <textarea
                      id="address"
                      value={address}
                      onChange={(event) => setAddress(event.target.value)}
                      required
                      maxLength={500}
                      rows={3}
                    />
                  </div>

                  <div className="row">
                    <div className="field">
                      <label htmlFor="stateId">State *</label>
                      <select
                        id="stateId"
                        value={stateId}
                        onChange={(event) => {
                          setStateId(event.target.value);
                          setDistrictId("");
                          setCityId("");
                          setPincode("");
                        }}
                        required
                      >
                        <option value="">Select state</option>
                        {states.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="field">
                      <label htmlFor="districtId">District *</label>
                      <select
                        id="districtId"
                        value={districtId}
                        onChange={(event) => {
                          setDistrictId(event.target.value);
                          setCityId("");
                          setPincode("");
                        }}
                        required
                        disabled={!stateId}
                      >
                        <option value="">Select district</option>
                        {districtOptions.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="row">
                    <div className="field">
                      <label htmlFor="cityId">City *</label>
                      <select
                        id="cityId"
                        value={cityId}
                        onChange={(event) => {
                          setCityId(event.target.value);
                          setPincode("");
                        }}
                        required
                        disabled={!districtId}
                      >
                        <option value="">Select city</option>
                        {cityOptions.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="field">
                      <label htmlFor="pincode">PIN code *</label>
                      <select
                        id="pincode"
                        value={pincode}
                        onChange={(event) => setPincode(event.target.value)}
                        required
                        disabled={!cityId}
                      >
                        <option value="">Select PIN</option>
                        {pinOptions.map((item) => (
                          <option key={item.id} value={item.name}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {needsPin && (
                    <div className="field">
                      <label>Location pin *</label>
                      <div className="picker">
                        <StoreLocationPicker
                          latitude={latitude}
                          longitude={longitude}
                          onChange={(pin) => {
                            setLatitude(pin.latitude);
                            setLongitude(pin.longitude);
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {isHomeServices && (
                    <div className="field">
                      <label>PIN codes you serve *</label>
                      <div className="checkList">
                        {pinOptions.map((item) => {
                          const checked = servicePincodes.includes(item.name);
                          return (
                            <label key={item.id} className="checkItem">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(event) =>
                                  setServicePincodes((current) =>
                                    event.target.checked
                                      ? [...current, item.name]
                                      : current.filter((pin) => pin !== item.name),
                                  )
                                }
                              />
                              <span>{item.name}</span>
                            </label>
                          );
                        })}
                        {pinOptions.length === 0 && (
                          <p className="help">
                            Select a city first to choose PIN codes.
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="field">
                    <label htmlFor="description">
                      Business description (optional)
                    </label>
                    <textarea
                      id="description"
                      value={description}
                      onChange={(event) => setDescription(event.target.value)}
                      maxLength={1000}
                      rows={3}
                    />
                  </div>

                  {error ? (
                    <p className="message error" role="alert">
                      {error}
                    </p>
                  ) : null}

                  <button className="submit" type="submit" disabled={loading}>
                    {loading ? "Saving..." : "Save and continue"}
                  </button>
                </form>
              </>
            )}
          </div>
        </section>
      </div>

      <style jsx>{`
        /* ---------- page background (navy + orange slope) ---------- */
        .business {
          position: fixed;
          inset: 0;
          z-index: 100;
          overflow-y: auto;
          color: #07152d;
          font-family: Inter, Poppins, Arial, Helvetica, sans-serif;
          background:
            radial-gradient(circle at 5% 8%, rgba(244, 119, 25, 0.45), transparent 32%),
            radial-gradient(circle at 95% 95%, rgba(10, 92, 255, 0.4), transparent 40%),
            #07152d;
        }

        .business::after {
          content: "";
          position: fixed;
          z-index: 0;
          left: -10%;
          bottom: -90px;
          width: 120%;
          height: 190px;
          border-radius: 50% 50% 0 0;
          background: linear-gradient(135deg, #f47719, #f9a04b);
          transform: rotate(-3deg);
          pointer-events: none;
        }

        /* ---------- centered layout ---------- */
        .shell {
          position: relative;
          z-index: 1;
          display: grid;
          place-items: center;
          min-height: 100vh;
          padding: 0 clamp(16px, 4vw, 48px);
        }

        .panel {
          display: grid;
          width: 100%;
          place-items: center;
          padding: 32px 0;
        }

        .card {
          width: 100%;
          max-width: 620px;
          padding: 32px 30px 28px;
          border: 1px solid #efe7df;
          border-radius: 20px;
          background: #ffffff;
          box-shadow: 0 16px 40px rgba(7, 21, 45, 0.08);
        }

        .brand {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          margin-bottom: 22px;
        }

        .cardLogo {
          display: block;
          width: 84px;
          height: 84px;
          border-radius: 20px;
          object-fit: cover;
          box-shadow: 0 8px 20px rgba(7, 21, 45, 0.2);
        }

        .brandText {
          color: #07152d;
          font-size: 15px;
          font-weight: 600;
        }

        .eyebrow {
          display: inline-block;
          margin: 0 0 10px;
          padding: 5px 12px;
          border: 1px solid #fcd9b8;
          border-radius: 999px;
          background: #fff1e6;
          color: #d96510;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        .progress {
          height: 4px;
          margin: 0 0 16px;
          overflow: hidden;
          border-radius: 999px;
          background: #f1f5f9;
        }

        .progress span {
          display: block;
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(135deg, #ff8a00, #f4601a);
        }

        h1 {
          margin: 0;
          font-size: 28px;
          font-weight: 800;
          line-height: 1.2;
          letter-spacing: -0.02em;
        }

        .lead {
          margin: 8px 0 14px;
          color: #64748b;
          font-size: 14px;
          line-height: 1.5;
        }

        .moduleChip {
          margin: 0 0 22px;
          padding: 10px 12px;
          border: 1px solid #fcd9b8;
          border-radius: 10px;
          background: #fff9f3;
          color: #64748b;
          font-size: 13px;
        }

        .moduleChip strong {
          color: #d96510;
          font-weight: 800;
        }

        /* ---------- form ---------- */
        .field {
          min-width: 0;
          margin-bottom: 16px;
        }

        .row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          column-gap: 12px;
        }

        label {
          display: block;
          margin-bottom: 8px;
          font-size: 13px;
          font-weight: 700;
        }

        input,
        select,
        textarea {
          box-sizing: border-box;
          width: 100%;
          min-width: 0;
          padding: 14px 14px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          outline: none;
          background: #ffffff;
          color: #07152d;
          font: inherit;
          font-size: 16px;
        }

        select {
          appearance: none;
          padding-right: 38px;
          background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'><path d='M1 1.5l5 5 5-5' fill='none' stroke='%2364748b' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/></svg>");
          background-position: right 14px center;
          background-repeat: no-repeat;
          cursor: pointer;
        }

        textarea {
          resize: vertical;
          line-height: 1.5;
        }

        input::placeholder,
        textarea::placeholder {
          color: #94a3b8;
        }

        input:focus,
        select:focus,
        textarea:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.18);
        }

        select:disabled {
          background-color: #f8fafc;
          color: #94a3b8;
          cursor: not-allowed;
        }

        .checkList {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          padding: 10px 12px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: #ffffff;
        }

        .checkItem {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin: 0;
          padding: 6px 10px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          background: #f8fafc;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .checkItem input[type="checkbox"] {
          width: auto;
          padding: 0;
          margin: 0;
          accent-color: #f47719;
        }

        .picker {
          overflow: hidden;
          border-radius: 12px;
        }

        .help {
          margin: 8px 0 0;
          color: #64748b;
          font-size: 12px;
          line-height: 1.5;
        }

        .message {
          margin: 12px 0 0;
          padding: 10px 12px;
          border-radius: 8px;
          font-size: 13px;
          line-height: 1.45;
        }

        .error {
          background: #fef2f2;
          color: #b91c1c;
        }

        .submit {
          width: 100%;
          min-height: 50px;
          margin-top: 8px;
          padding: 13px 16px;
          border: 0;
          border-radius: 12px;
          background: linear-gradient(135deg, #ff8a00, #f4601a);
          color: #ffffff;
          font: inherit;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 8px 18px rgba(244, 119, 25, 0.3);
        }

        .submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* ---------- mobile ---------- */
        @media (max-width: 900px) {
          .business {
            background: #fff9f3;
          }

          .business::after {
            display: none;
          }

          .shell {
            display: block;
            padding: 0;
          }

          .panel {
            align-items: start;
            min-height: 100vh;
            padding: max(24px, env(safe-area-inset-top)) 16px
              max(24px, env(safe-area-inset-bottom));
          }

          .card {
            max-width: 560px;
            padding: 8px 4px 16px;
            border: 0;
            background: transparent;
            box-shadow: none;
          }

          .cardLogo {
            width: 76px;
            height: 76px;
          }

          h1 {
            font-size: 26px;
          }
        }

        @media (max-width: 480px) {
          .row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </main>
  );
}