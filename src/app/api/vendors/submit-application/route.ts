// import { NextRequest, NextResponse } from "next/server";
// import { FieldValue, type Transaction } from "firebase-admin/firestore";
// import { adminAuth, adminDb } from "@/lib/server/firebase-admin";

// export async function POST(request: NextRequest) {
//   const header = request.headers.get("authorization") ?? "";
//   const token = header.replace(/^Bearer\s+/i, "");
//   if (!token) return NextResponse.json({ message: "Sign in again." }, { status: 401 });

//   const user = await adminAuth().verifyIdToken(token);
//   const draft = await request.json();
//   const moduleId = String(draft.moduleId ?? "").trim();
//   if (!moduleId || !String(draft.businessName ?? "").trim()) {
//     return NextResponse.json({ message: "The application is incomplete." }, { status: 400 });
//   }

//   const db = adminDb();
//   const vendorId = await db.runTransaction(async (tx: Transaction) => {
//     const counter = db.collection("counters").doc("vendor");
//     const snap = await tx.get(counter);
//     const next = Number(snap.data()?.value ?? 10000) + 1;
//     tx.set(counter, { value: next }, { merge: true });
//     return `VEN-${next}`;
//   });

//   await db.collection("vendors").doc(vendorId).set({
//     vendorId,
//     publicCode: vendorId,
//     ownerUid: user.uid,
//     selectedModule: moduleId,
//     moduleId,
//     vendorStatus: "SUBMITTED",
//     accountStatus: "INACTIVE",
//     onboardingStep: "SUBMITTED",
//     fullName: String(draft.fullName ?? ""),
//     phone: String(draft.phone ?? user.phone_number ?? ""),
//     businessName: String(draft.businessName ?? ""),
//     businessType: String(draft.businessType ?? ""),
//     address: String(draft.address ?? ""),
//     stateId: String(draft.stateId ?? ""),
//     stateName: String(draft.stateName ?? ""),
//     districtId: String(draft.districtId ?? ""),
//     districtName: String(draft.districtName ?? ""),
//     cityId: String(draft.cityId ?? ""),
//     cityName: String(draft.cityName ?? ""),
//     city: String(draft.cityName ?? draft.city ?? ""),
//     pincode: String(draft.pincode ?? ""),
//     description: String(draft.description ?? ""),
//     latitude: draft.latitude ?? null,
//     longitude: draft.longitude ?? null,
//     accountHolderName: String(draft.accountHolderName ?? ""),
//     accountNumber: String(draft.accountNumber ?? ""),
//     ifsc: String(draft.ifsc ?? ""),
//     bankName: String(draft.bankName ?? ""),
//     createdAt: FieldValue.serverTimestamp(),
//     updatedAt: FieldValue.serverTimestamp(),
//   });

//   return NextResponse.json({ vendorId });
// }





import { NextRequest, NextResponse } from "next/server";
import { FieldValue, type Transaction } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/server/firebase-admin";

export async function POST(request: NextRequest) {
  const header = request.headers.get("authorization") ?? "";
  const token = header.replace(/^Bearer\s+/i, "");
  if (!token) {
    return NextResponse.json({ message: "Sign in again." }, { status: 401 });
  }

  const user = await adminAuth().verifyIdToken(token);
  const draft = await request.json();
  const moduleId = String(draft.moduleId ?? "").trim();

  if (!moduleId || !String(draft.businessName ?? "").trim()) {
    return NextResponse.json(
      { message: "The application is incomplete." },
      { status: 400 }
    );
  }

  const db = adminDb();
  const vendorId = await db.runTransaction(async (tx: Transaction) => {
    const counter = db.collection("counters").doc("vendor");
    const snap = await tx.get(counter);
    const next = Number(snap.data()?.value ?? 10000) + 1;
    tx.set(counter, { value: next }, { merge: true });
    return `VEN-${next}`;
  });

  await db.collection("vendors").doc(vendorId).set({
    vendorId,
    publicCode: vendorId,
    ownerUid: user.uid,
    selectedModule: moduleId,
    moduleId,
    vendorStatus: "SUBMITTED",
    accountStatus: "INACTIVE",
    onboardingStep: "SUBMITTED",
    fullName: String(draft.fullName ?? ""),
    phone: String(draft.phone ?? user.phone_number ?? ""),
    businessName: String(draft.businessName ?? ""),
    businessType: String(draft.businessType ?? ""),
    vendorType: String(draft.vendorType ?? draft.moduleId ?? ""),
    modules: Array.isArray(draft.modules) ? draft.modules : [String(draft.vendorType ?? draft.moduleId ?? "")],
    service: String(draft.service ?? draft.vendorType ?? draft.moduleId ?? ""),
    status: "SUBMITTED",
    address: String(draft.address ?? ""),
    stateId: String(draft.stateId ?? ""),
    stateName: String(draft.stateName ?? ""),
    districtId: String(draft.districtId ?? ""),
    districtName: String(draft.districtName ?? ""),
    cityId: String(draft.cityId ?? ""),
    cityName: String(draft.cityName ?? ""),
    city: String(draft.cityName ?? draft.city ?? ""),
    pincode: String(draft.pincode ?? ""),
    description: String(draft.description ?? ""),
    latitude: draft.latitude ?? null,
    longitude: draft.longitude ?? null,
    accountHolderName: String(draft.accountHolderName ?? ""),
    accountNumber: String(draft.accountNumber ?? ""),
    ifsc: String(draft.ifsc ?? ""),
    bankName: String(draft.bankName ?? ""),
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  return NextResponse.json({ vendorId });
}