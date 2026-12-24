import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import { ApiError, jsonError, readJson, requiredText } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { requireOwnedVendor } from "@/lib/server/vendor-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CATEGORIES = new Set([
  "PROFILE",
  "CATALOG",
  "ORDER",
  "BOOKING",
  "PAYMENT",
  "SETTLEMENT",
  "DOCUMENT",
  "ONBOARDING",
  "AUTHENTICATION",
  "SETTINGS",
  "SUPPORT",
]);
const OUTCOMES = new Set(["SUCCESS", "FAILURE", "REQUESTED"]);

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { uid, applicationId } = await requireOwnedVendor(
      request,
      body.applicationId,
    );

    const category = requiredText(body.category, "category", 30).toUpperCase();
    const action = requiredText(body.action, "action", 100);
    const outcome = requiredText(body.outcome, "outcome", 20).toUpperCase();

    if (!CATEGORIES.has(category) || !OUTCOMES.has(outcome)) {
      throw new ApiError(400, "Invalid audit category or outcome.");
    }

    const details: Record<string, string | number | boolean | null> = {};
    const rawDetails =
      body.details && typeof body.details === "object" && !Array.isArray(body.details)
        ? (body.details as Record<string, unknown>)
        : {};

    for (const [key, value] of Object.entries(rawDetails).slice(0, 20)) {
      if (!key || key.length > 100) continue;

      if (typeof value === "string") details[key] = value.slice(0, 500);
      else if (typeof value === "number" && Number.isFinite(value)) details[key] = value;
      else if (typeof value === "boolean" || value === null) details[key] = value;
    }

    const data: Record<string, unknown> = {
      vendorId: applicationId,
      ownerUid: uid,
      actorUid: uid,
      event: action,
      category,
      outcome,
      details,
      source: "VENDOR_APP",
      createdAt: FieldValue.serverTimestamp(),
    };

    if (typeof body.resourceType === "string" && body.resourceType.trim()) {
      data.resourceType = body.resourceType.trim().slice(0, 100);
    }

    if (typeof body.resourceId === "string" && body.resourceId.trim()) {
      data.resourceId = body.resourceId.trim().slice(0, 200);
    }

    const created = await adminDb().collection(COLLECTIONS.VENDOR_AUDIT_LOGS).add(data);

    return NextResponse.json({ accepted: true, eventId: created.id });
  } catch (error) {
    return jsonError(error);
  }
}