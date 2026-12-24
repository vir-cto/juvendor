// "use client";
// import { FormEvent, useEffect, useState } from "react";
// import { addDoc, collection, onSnapshot, query, serverTimestamp, where } from "firebase/firestore";
// import { db } from "@/lib/firebase/config";
// import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

// export default function TourismPage() {
//   const { user, applicationId } = useVendorDashboard();
//   const [rows, setRows] = useState<{ id: string; title: string; days: number; pricePaise: number; kind: string }[]>([]);
//   const [title, setTitle] = useState("");
//   const [days, setDays] = useState("1");
//   const [price, setPrice] = useState("");
//   const [details, setDetails] = useState("");
//   const [kind, setKind] = useState("CATALOG");

//   useEffect(() => {
//     if (!user?.uid || !applicationId) return;
//     return onSnapshot(
//       query(collection(db, "stay_tourism"), where("ownerUid", "==", user.uid)),
//       (snap) => setRows(snap.docs.filter((d) => d.data().applicationId === applicationId).map((d) => ({
//         id: d.id,
//         title: String(d.data().title ?? ""),
//         days: Number(d.data().days ?? 1),
//         pricePaise: Number(d.data().pricePaise ?? 0),
//         kind: String(d.data().kind ?? "CATALOG"),
//       }))),
//     );
//   }, [user?.uid, applicationId]);

//   async function save(event: FormEvent) {
//     event.preventDefault();
//     if (!user || !applicationId) return;
//     await addDoc(collection(db, "stay_tourism"), {
//       applicationId,
//       ownerUid: user.uid,
//       moduleId: "STAY",
//       kind,
//       title: title.trim(),
//       days: Math.max(1, Number(days) || 1),
//       details: details.trim(),
//       pricePaise: Math.round(Number(price || 0) * 100),
//       status: kind === "QUOTE" ? "SENT" : "ACTIVE",
//       createdAt: serverTimestamp(),
//     });
//     setTitle(""); setPrice(""); setDetails("");
//   }

//   return (
//     <main className="mx-auto max-w-3xl space-y-4 p-6">
//       <h1 className="text-2xl font-bold">Tourism</h1>
//       <p className="text-sm text-slate-500">Catalog is a fixed package. Quote is a price you send for one trip. Rupees here, paise in Firestore. Commission and GST stay in ERP.</p>
//       <form onSubmit={save} className="space-y-2">
//         <select className="w-full rounded border px-3 py-2" value={kind} onChange={(e) => setKind(e.target.value)}>
//           <option value="CATALOG">Catalog package</option>
//           <option value="QUOTE">Quote</option>
//         </select>
//         <input className="w-full rounded border px-3 py-2" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
//         <input className="w-full rounded border px-3 py-2" placeholder="Days" value={days} onChange={(e) => setDays(e.target.value)} />
//         <input className="w-full rounded border px-3 py-2" placeholder="Price, rupees" value={price} onChange={(e) => setPrice(e.target.value)} required />
//         <textarea className="w-full rounded border px-3 py-2" placeholder="Itinerary" value={details} onChange={(e) => setDetails(e.target.value)} />
//         <button className="rounded bg-orange-500 px-4 py-2 text-sm font-semibold text-white">Save</button>
//       </form>
//       {rows.map((row) => (
//         <p key={row.id} className="text-sm">{row.kind} · {row.title} · {row.days} days · ₹{(row.pricePaise / 100).toFixed(2)}</p>
//       ))}
//     </main>
//   );
// }














"use client";
import { FormEvent, useEffect, useState } from "react";
import { addDoc, collection, onSnapshot, query, serverTimestamp, where } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

export default function TourismPage() {
  const { user, applicationId } = useVendorDashboard();
  const [places, setPlaces] = useState<{ id: string; name: string }[]>([]);
  const [placeId, setPlaceId] = useState("");
  const [tier, setTier] = useState<"BASIC" | "PREMIUM">("BASIC");
  const [title, setTitle] = useState("");
  const [days, setDays] = useState("1");
  const [price, setPrice] = useState("");
  const [details, setDetails] = useState("");
  const [rows, setRows] = useState<{ id: string; title: string; tier: string; pricePaise: number }[]>([]);

  useEffect(() => {
    const load = onSnapshot(query(collection(db, "categories"), where("moduleId", "==", "TOURISM")), (snap) => {
      setPlaces(snap.docs.filter((d) => d.data().status === "ACTIVE").map((d) => ({ id: d.id, name: String(d.data().name ?? "") })));
    });
    return load;
  }, []);

  useEffect(() => {
    if (!user?.uid || !applicationId) return;
    return onSnapshot(query(collection(db, "stay_packages"), where("ownerUid", "==", user.uid)), (snap) => {
      setRows(snap.docs.filter((d) => d.data().service === "TOURISM" && d.data().applicationId === applicationId).map((d) => ({
        id: d.id,
        title: String(d.data().name ?? ""),
        tier: String(d.data().tier ?? ""),
        pricePaise: Number(d.data().pricePaise ?? 0),
      })));
    });
  }, [user?.uid, applicationId]);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!user || !applicationId || !placeId) return;
    const place = places.find((item) => item.id === placeId);
    await addDoc(collection(db, "stay_packages"), {
      applicationId,
      ownerUid: user.uid,
      moduleId: "STAY",
      service: "TOURISM",
      placeCategoryId: placeId,
      placeName: place?.name ?? "",
      tier,
      name: title.trim(),
      durationNights: Math.max(1, Number(days) || 1),
      description: details.trim(),
      pricePaise: Math.round(Number(price || 0) * 100),
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    setTitle(""); setPrice(""); setDetails("");
  }

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Tourism</h1>
      <p className="text-sm text-slate-500">Places come from ERP Categories, module Places. Pick one and save Basic or Premium. Rupees here, paise stored. Commission and GST stay in ERP.</p>
      <form onSubmit={save} className="space-y-2">
        <select className="w-full rounded border px-3 py-2" value={placeId} onChange={(e) => setPlaceId(e.target.value)} required>
          <option value="">Select a place</option>
          {places.map((place) => <option key={place.id} value={place.id}>{place.name}</option>)}
        </select>
        <select className="w-full rounded border px-3 py-2" value={tier} onChange={(e) => setTier(e.target.value as "BASIC" | "PREMIUM")}>
          <option value="BASIC">Basic</option>
          <option value="PREMIUM">Premium</option>
        </select>
        <input className="w-full rounded border px-3 py-2" placeholder="Package name" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <input className="w-full rounded border px-3 py-2" placeholder="Days" value={days} onChange={(e) => setDays(e.target.value)} />
        <input className="w-full rounded border px-3 py-2" placeholder="Price, rupees" value={price} onChange={(e) => setPrice(e.target.value)} required />
        <textarea className="w-full rounded border px-3 py-2" placeholder="Itinerary" value={details} onChange={(e) => setDetails(e.target.value)} />
        <button className="rounded bg-orange-500 px-4 py-2 text-sm font-semibold text-white">Save package</button>
      </form>
      {places.length === 0 && <p className="text-sm text-red-600">No place yet. Add it in ERP Categories, module Places.</p>}
      {rows.map((row) => <p key={row.id} className="text-sm">{row.tier} · {row.title} · ₹{(row.pricePaise / 100).toFixed(2)}</p>)}
    </main>
  );
}