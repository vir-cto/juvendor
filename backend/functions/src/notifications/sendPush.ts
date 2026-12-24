import { onDocumentWritten } from "firebase-functions/v2/firestore";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";
import * as logger from "firebase-functions/logger";

const REGION = "asia-south1";
const TOKENS_COLLECTION = "vendor_fcm_tokens";
const ORDER_STATUSES = ["PLACED", "PAID"];
const BOOKING_STATUSES = ["REQUESTED", "PENDING"];

export async function notifyVendor(input: {
  ownerUid: string;
  applicationId: string;
  title: string;
  body: string;
  data: Record<string, string>;
}) {
  const db = getFirestore();

  const snapshot = await db
    .collection(TOKENS_COLLECTION)
    .where("ownerUid", "==", input.ownerUid)
    .get();

  const tokenDocs = snapshot.docs.filter((item) => {
    const data = item.data();
    if (data.enabled === false) return false;
    const ids = Array.isArray(data.applicationIds) ? data.applicationIds : [];
    return ids.includes(input.applicationId) && typeof data.token === "string";
  });

  if (tokenDocs.length === 0) return;

  const response = await getMessaging().sendEachForMulticast({
    tokens: tokenDocs.map((item) => String(item.data().token)),
    notification: { title: input.title, body: input.body },
    data: input.data,
    android: {
      priority: "high",
      notification: { channelId: "orders", sound: "default" },
    },
  });

  // Disable tokens Firebase says are dead.
  const batch = db.batch();
  let stale = 0;

  response.responses.forEach((result, index) => {
    if (result.success) return;
    const code = result.error?.code ?? "";
    if (
      code === "messaging/registration-token-not-registered" ||
      code === "messaging/invalid-registration-token"
    ) {
      batch.update(tokenDocs[index].ref, {
        enabled: false,
        disabledAt: FieldValue.serverTimestamp(),
      });
      stale += 1;
    }
  });

  if (stale > 0) await batch.commit();
}

function statusOf(data: FirebaseFirestore.DocumentData | undefined, fields: string[]): string {
  if (!data) return "";
  for (const field of fields) {
    if (typeof data[field] === "string" && data[field]) {
      return String(data[field]).toUpperCase();
    }
  }
  return "";
}

// Fires when an order first enters PLACED/PAID (covers pending-payment -> paid too).
export const notifyVendorNewOrder = onDocumentWritten(
  { document: "vendor_orders/{orderId}", region: REGION },
  async (event) => {
    const after = event.data?.after.data();
    const before = event.data?.before.data();
    if (!after) return;

    const afterStatus = statusOf(after, ["orderStatus", "status"]);
    const beforeStatus = statusOf(before, ["orderStatus", "status"]);

    if (!ORDER_STATUSES.includes(afterStatus)) return;
    if (ORDER_STATUSES.includes(beforeStatus)) return;

    const ownerUid = String(after.ownerUid ?? "");
    const applicationId = String(after.applicationId ?? "");
    if (!ownerUid || !applicationId) return;

    const orderNumber = String(after.orderNumber ?? event.params.orderId);

    try {
      await notifyVendor({
        ownerUid,
        applicationId,
        title: "New order",
        body: `Order ${orderNumber} is waiting for you to accept.`,
        data: { type: "NEW_ORDER", orderId: event.params.orderId },
      });
    } catch (error) {
      logger.error("New-order push failed", event.params.orderId, error);
    }
  },
);

export const notifyVendorNewBooking = onDocumentWritten(
  { document: "bookings/{bookingId}", region: REGION },
  async (event) => {
    const after = event.data?.after.data();
    const before = event.data?.before.data();
    if (!after) return;

    const afterStatus = statusOf(after, ["bookingStatus", "status"]);
    const beforeStatus = statusOf(before, ["bookingStatus", "status"]);

    if (!BOOKING_STATUSES.includes(afterStatus)) return;
    if (BOOKING_STATUSES.includes(beforeStatus)) return;

    const ownerUid = String(after.ownerUid ?? "");
    const applicationId = String(after.applicationId ?? "");
    if (!ownerUid || !applicationId) return;

    const bookingNumber = String(after.bookingNumber ?? event.params.bookingId);

    try {
      await notifyVendor({
        ownerUid,
        applicationId,
        title: "New booking request",
        body: `Booking ${bookingNumber} needs your confirmation.`,
        data: { type: "NEW_BOOKING", bookingId: event.params.bookingId },
      });
    } catch (error) {
      logger.error("New-booking push failed", event.params.bookingId, error);
    }
  },
);

export const notifyVendorFromDesk = onDocumentWritten(
  { document: "notifications/{notificationId}", region: REGION },
  async (event) => {
    const after = event.data?.after.data();
    const before = event.data?.before.data();
    if (!after || before) return;
    const applicationId = String(after.toVendorId ?? "");
    if (!applicationId) return;
    const vendor = await getFirestore().collection("vendors").doc(applicationId).get();
    const ownerUid = String(vendor.data()?.ownerUid ?? "");
    if (!ownerUid) return;
    await notifyVendor({
      ownerUid,
      applicationId,
      title: String(after.title ?? "JuOne"),
      body: String(after.body ?? after.message ?? ""),
      data: { type: String(after.type ?? "DESK"), notificationId: event.params.notificationId },
    });
  },
);