import { createHash } from "node:crypto";

import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import {
  ApiError,
  jsonError,
  optionalText,
  readJson,
  requireUser,
  requiredText,
} from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { VENDOR_FCM_TOKENS } from "@/lib/server/vendor-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { uid } = await requireUser(request);
    const body = await readJson(request);

    const token = requiredText(body.token, "token", 4096);
    const platform = optionalText(body.platform, 20) || "web";

    const db = adminDb();
    const vendors = await db
      .collection(COLLECTIONS.VENDORS)
      .where("ownerUid", "==", uid)
      .get();

    const activeIds = vendors.docs
      .filter((item) => String(item.data().vendorStatus) === "ACTIVE")
      .map((item) => item.id);

    if (activeIds.length === 0) {
      throw new ApiError(403, "Push notifications are available after approval.");
    }

    const id = `${uid}_${createHash("sha256").update(token).digest("hex").slice(0, 32)}`;

    await db.collection(VENDOR_FCM_TOKENS).doc(id).set(
      {
        ownerUid: uid,
        applicationIds: activeIds,
        token,
        platform,
        enabled: true,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error);
  }
}