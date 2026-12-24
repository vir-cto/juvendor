import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { randomInt } from "crypto";

import { ApiError, jsonError, readJson } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { requireActiveVendor } from "@/lib/server/vendor-access";
import { parseReferralConfig } from "@/lib/referrals/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no look-alike characters

function randomCode(prefix: string): string {
  let out = prefix;
  for (let i = 0; i < 6; i += 1) out += ALPHABET[randomInt(0, ALPHABET.length)];
  return out;
}

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { uid } = await requireActiveVendor(request, body.applicationId);

    const db = adminDb();
    const config = parseReferralConfig((await db.collection("system_config").doc("referral_program").get()).data());
    const profileRef = db.collection("referral_profiles").doc(uid);

    const existing = await profileRef.get();
    if (existing.exists && typeof existing.data()?.code === "string") {
      return NextResponse.json({ code: existing.data()?.code });
    }

    for (let attempt = 0; attempt < 6; attempt += 1) {
      const code = randomCode(config.codePrefix);
      const codeRef = db.collection("referral_codes").doc(code);

      const created = await db.runTransaction(async (tx) => {
        const taken = await tx.get(codeRef);
        if (taken.exists) return false;

        tx.set(codeRef, { ownerUid: uid, createdAt: FieldValue.serverTimestamp() });
        tx.set(profileRef, { code, ownerUid: uid, createdAt: FieldValue.serverTimestamp() });
        return true;
      });

      if (created) return NextResponse.json({ code });
    }

    throw new ApiError(500, "Could not create a referral code. Please try again.");
  } catch (error) {
    return jsonError(error);
  }
}