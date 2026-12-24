import { NextResponse } from "next/server";
import { ApiError, jsonError } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { requireUser } from "@/lib/server/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireUser(request);
    const url = new URL(request.url);
    const stateId = url.searchParams.get("stateId") ?? "";
    const districtId = url.searchParams.get("districtId") ?? "";
    const cityId = url.searchParams.get("cityId") ?? "";
    const db = adminDb();

    if (!stateId) {
      const snap = await db.collection("geo_states").where("active", "==", true).get();
      const states = snap.docs
        .map((doc) => ({ id: doc.id, name: String(doc.data().name ?? doc.id), sort: Number(doc.data().sort ?? 0) }))
        .sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name));
      return NextResponse.json({ states });
    }

    if (!districtId) {
      const snap = await db.collection("geo_districts").where("stateId", "==", stateId).where("active", "==", true).get();
      const districts = snap.docs
        .map((doc) => ({ id: doc.id, name: String(doc.data().name ?? doc.id) }))
        .sort((a, b) => a.name.localeCompare(b.name));
      return NextResponse.json({ districts });
    }

    if (!cityId) {
      const snap = await db.collection("geo_cities").where("districtId", "==", districtId).where("active", "==", true).get();
      const cities = snap.docs
        .map((doc) => ({ id: doc.id, name: String(doc.data().name ?? doc.id) }))
        .sort((a, b) => a.name.localeCompare(b.name));
      return NextResponse.json({ cities });
    }

    const snap = await db.collection("geo_pincodes").where("cityId", "==", cityId).where("active", "==", true).get();
    const pincodes = snap.docs.map((doc) => doc.id).sort();
    return NextResponse.json({ pincodes });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireUser(request);
    const body = (await request.json()) as { pincode?: string; cityId?: string };
    const pincode = String(body.pincode ?? "").trim();
    const cityId = String(body.cityId ?? "").trim();
    if (!/^\d{6}$/.test(pincode) || !cityId) throw new ApiError(400, "Choose a city and a 6-digit PIN code.");
    const snap = await adminDb().collection("geo_pincodes").doc(pincode).get();
    const data = snap.data();
    if (!snap.exists || data?.active !== true || data.cityId !== cityId) {
      throw new ApiError(400, "This PIN code is not open for the selected city.");
    }
    return NextResponse.json({
      ok: true,
      stateId: String(data.stateId ?? ""),
      districtId: String(data.districtId ?? ""),
      cityId: String(data.cityId ?? ""),
      pincode,
    });
  } catch (error) {
    return jsonError(error);
  }
}