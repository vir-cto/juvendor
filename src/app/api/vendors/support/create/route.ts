import { randomInt } from "crypto";
import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { COLLECTIONS, SUBCOLLECTIONS } from "@/lib/shared-contracts/collections";
import { ApiError, jsonError, optionalText, readJson, requiredText } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { recordAudit, requireOwnedVendor } from "@/lib/server/vendor-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CATEGORIES = new Set([
  "ORDER_ISSUE",
  "HANDOVER",
  "PAYOUT",
  "COMMISSION",
  "CATALOG",
  "DOCUMENTS",
  "ACCOUNT",
  "CUSTOMER_BEHAVIOUR",
  "CAPTAIN_ISSUE",
  "APP_BUG",
  "OTHER",
]);

const NEEDS_ORDER = new Set([
  "ORDER_ISSUE",
  "HANDOVER",
  "CUSTOMER_BEHAVIOUR",
  "CAPTAIN_ISSUE",
]);

const OPEN_STATUSES = [
  "OPEN",
  "IN_PROGRESS",
  "WAITING_FOR_SUPPORT",
  "WAITING_FOR_VENDOR",
  "WAITING_FOR_USER",
  "WAITING_FOR_CAPTAIN",
];

function ticketNumber(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let body = "";
  for (let i = 0; i < 8; i += 1) body += alphabet[randomInt(0, alphabet.length)];
  return `JV-${body}`;
}

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { uid, applicationId, vendor } = await requireOwnedVendor(request, body.applicationId);

    const subject = requiredText(body.subject, "subject", 150).trim();
    const description = requiredText(body.description, "description", 5000).trim();
    const category = requiredText(body.category, "category", 40).toUpperCase();
    const orderId = optionalText(body.orderId, 120);

    if (subject.length < 5) throw new ApiError(400, "Subject must be 5 to 150 characters.");
    if (description.length < 15) throw new ApiError(400, "Description must be 15 to 5000 characters.");
    if (!CATEGORIES.has(category)) throw new ApiError(400, "Choose a valid support category.");

    const db = adminDb();

    if (NEEDS_ORDER.has(category)) {
      if (!orderId) throw new ApiError(400, "This category needs the vendor order id.");
      const orderSnap = await db.collection(COLLECTIONS.ORDERS).doc(orderId).get();
      const order = orderSnap.data();
      if (!orderSnap.exists || !order || order.applicationId !== applicationId) {
        throw new ApiError(404, "That order does not belong to this store.");
      }
    }

    const configSnap = await db.collection("erp_config").doc("captain").get();
    const maxOpen = Number(configSnap.data()?.maxOpenTickets ?? 5) || 5;
    const openSnap = await db
      .collection(COLLECTIONS.SUPPORT_TICKETS)
      .where("ownerUid", "==", uid)
      .where("status", "in", OPEN_STATUSES)
      .limit(maxOpen)
      .get();
    if (openSnap.size >= maxOpen) {
      throw new ApiError(409, `You already have ${maxOpen} open tickets.`);
    }

    const stateId = String(vendor.stateId ?? vendor.homeStateId ?? "");
    const districtId = String(vendor.districtId ?? vendor.homeDistrictId ?? "");
    const cityId = String(vendor.cityId ?? vendor.homeCityId ?? "");
    const routeTo = category === "APP_BUG" ? "TECH_ADMIN" : "DISTRICT_ADMIN";
    const priority = category === "PAYOUT" || category === "COMMISSION" ? "HIGH" : "MEDIUM";
    const now = Date.now();
    const ticketRef = db.collection(COLLECTIONS.SUPPORT_TICKETS).doc();

    const batch = db.batch();
    batch.set(ticketRef, {
      ownerUid: uid,
      ownerRole: "VENDOR",
      applicationId,
      ticketNumber: ticketNumber(),
      subject,
      description,
      category,
      priority,
      status: "OPEN",
      routeTo,
      cityId,
      districtId,
      stateId,
      orderId: orderId ?? null,
      orderSummary: orderId ? `vendor_orders/${orderId}` : null,
      lastMessage: description.slice(0, 250),
      lastMessageBy: "VENDOR",
      createdAtMs: now,
      updatedAtMs: now,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      assignedSupportUid: null,
      resolution: null,
    });
    batch.set(ticketRef.collection(SUBCOLLECTIONS.SUPPORT_MESSAGES).doc(), {
      message: description,
      senderUid: uid,
      senderRole: "VENDOR",
      senderName: String(vendor.businessName ?? vendor.fullName ?? "Vendor"),
      createdAt: FieldValue.serverTimestamp(),
      createdAtMs: now,
    });
    await batch.commit();

    await recordAudit({
      applicationId,
      ownerUid: uid,
      event: "SUPPORT_TICKET_CREATED",
      resourceType: "support_ticket",
      resourceId: ticketRef.id,
    });

    return NextResponse.json({ success: true, ticketId: ticketRef.id });
  } catch (error) {
    return jsonError(error);
  }
}