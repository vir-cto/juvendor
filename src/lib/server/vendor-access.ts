import "server-only";

import { FieldValue } from "firebase-admin/firestore";

import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import { ApiError, requireUser, requiredText } from "./api";
import { adminDb } from "./firebase-admin";

export const VENDOR_FCM_TOKENS = "vendor_fcm_tokens";

export type VendorContext = {
  uid: string;
  applicationId: string;
  moduleId: string;
  vendor: Record<string, unknown>;
};

async function loadOwnedVendor(
  request: Request,
  rawApplicationId: unknown,
): Promise<VendorContext> {
  const { uid } = await requireUser(request);
  const applicationId = requiredText(rawApplicationId, "applicationId");

  const snapshot = await adminDb()
    .collection(COLLECTIONS.VENDORS)
    .doc(applicationId)
    .get();
  const vendor = snapshot.data();

  if (!snapshot.exists || !vendor || vendor.ownerUid !== uid) {
    throw new ApiError(404, "Application not found.");
  }

  return {
    uid,
    applicationId,
    moduleId: String(vendor.selectedModule ?? ""),
    vendor: vendor as Record<string, unknown>,
  };
}

/** The caller owns this application. Any status. */
export function requireOwnedVendor(
  request: Request,
  applicationId: unknown,
): Promise<VendorContext> {
  return loadOwnedVendor(request, applicationId);
}

/** The caller owns this application and ERP has set it to ACTIVE. */
export async function requireActiveVendor(
  request: Request,
  applicationId: unknown,
): Promise<VendorContext> {
  const context = await loadOwnedVendor(request, applicationId);

  const status = String(context.vendor.vendorStatus ?? "").toUpperCase();
  const account = String(context.vendor.accountStatus ?? "ACTIVE").toUpperCase();

  if (status !== "ACTIVE" || account === "SUSPENDED" || account === "INACTIVE") {
    throw new ApiError(403, "Your vendor account is not active.");
  }

  return context;
}

type AuditDetails = Record<string, string | number | boolean | null>;

export async function recordAudit(entry: {
  applicationId: string;
  ownerUid: string;
  event: string;
  resourceType?: string;
  resourceId?: string;
  previousStatus?: string;
  newStatus?: string;
  details?: AuditDetails;
}): Promise<void> {
  const data: Record<string, unknown> = {
    vendorId: entry.applicationId,
    ownerUid: entry.ownerUid,
    actorUid: entry.ownerUid,
    event: entry.event,
    createdAt: FieldValue.serverTimestamp(),
  };

  if (entry.resourceType) data.resourceType = entry.resourceType;
  if (entry.resourceId) data.resourceId = entry.resourceId;
  if (entry.previousStatus) data.previousStatus = entry.previousStatus;
  if (entry.newStatus) data.newStatus = entry.newStatus;
  if (entry.details) data.details = entry.details;

  try {
    await adminDb().collection(COLLECTIONS.VENDOR_AUDIT_LOGS).add(data);
  } catch (error) {
    // An audit failure must never undo a completed business action.
    console.error("Audit log write failed:", error);
  }
}