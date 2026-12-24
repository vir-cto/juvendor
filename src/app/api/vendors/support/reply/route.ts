import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import {
  COLLECTIONS,
  SUBCOLLECTIONS,
} from "@/lib/shared-contracts/collections";
import { ApiError, jsonError, readJson, requiredText } from "@/lib/server/api";
import { adminDb } from "@/lib/server/firebase-admin";
import { recordAudit, requireOwnedVendor } from "@/lib/server/vendor-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const REOPEN_FROM = new Set([
  "WAITING_VENDOR",
  "WAITING_FOR_VENDOR",
  "AWAITING_VENDOR",
  "RESOLVED",
]);

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const { uid, applicationId, vendor } = await requireOwnedVendor(
      request,
      body.applicationId,
    );

    const ticketId = requiredText(body.ticketId, "ticketId", 120);
    const message = requiredText(body.message, "Message", 5000);

    if (message.trim().length < 2) {
      throw new ApiError(400, "Your reply must contain at least 2 characters.");
    }

    const db = adminDb();
    const ticketRef = db.collection(COLLECTIONS.SUPPORT_TICKETS).doc(ticketId);
    const snapshot = await ticketRef.get();
    const ticket = snapshot.data();

    if (
      !snapshot.exists ||
      !ticket ||
      ticket.applicationId !== applicationId ||
      ticket.ownerUid !== uid
    ) {
      throw new ApiError(404, "Support ticket not found.");
    }

    const status = String(ticket.status ?? "OPEN").toUpperCase();

    if (status === "CLOSED") {
      throw new ApiError(
        409,
        "This ticket is closed. Open a new ticket instead.",
      );
    }

    const messageRef = ticketRef.collection(SUBCOLLECTIONS.SUPPORT_MESSAGES).doc();
    const batch = db.batch();

    batch.set(messageRef, {
      message: message.trim(),
      senderUid: uid,
      senderRole: "VENDOR",
      senderName: String(vendor.businessName ?? vendor.fullName ?? "Vendor"),
      attachments: [],
      createdAt: FieldValue.serverTimestamp(),
    });

    batch.update(ticketRef, {
      updatedAt: FieldValue.serverTimestamp(),
      lastMessageAt: FieldValue.serverTimestamp(),
      lastMessageBy: "VENDOR",
      ...(REOPEN_FROM.has(status) ? { status: "OPEN" } : {}),
    });

    await batch.commit();

    await recordAudit({
      applicationId,
      ownerUid: uid,
      event: "SUPPORT_REPLY_SENT",
      resourceType: "support_ticket",
      resourceId: ticketId,
    });

    return NextResponse.json({
      success: true,
      messageId: messageRef.id,
      message: "Your reply was sent successfully.",
    });
  } catch (error) {
    return jsonError(error);
  }
}