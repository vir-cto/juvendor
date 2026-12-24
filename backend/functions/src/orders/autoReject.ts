import { onSchedule } from "firebase-functions/v2/scheduler";
import { getFirestore, FieldValue, Timestamp } from "firebase-admin/firestore";
import * as logger from "firebase-functions/logger";

const REGION = "asia-south1";
const ACCEPT_WINDOW_SECONDS = Number(process.env.ORDER_ACCEPT_SECONDS ?? 180);
const GRACE_SECONDS = 20; // avoids racing a vendor who accepts at the last second
const LIVE_STATUSES = ["PLACED", "PAID"];

export const autoRejectOrders = onSchedule(
  {
    schedule: "every 1 minutes",
    region: REGION,
    timeoutSeconds: 120,
    memory: "256MiB",
  },
  async () => {
    const db = getFirestore();
    const cutoff = Timestamp.fromMillis(
      Date.now() - (ACCEPT_WINDOW_SECONDS + GRACE_SECONDS) * 1000,
    );

    const snapshot = await db
      .collection("vendor_orders")
      .where("orderStatus", "in", LIVE_STATUSES)
      .where("createdAt", "<=", cutoff)
      .limit(200)
      .get();

    if (snapshot.empty) return;

    let rejected = 0;

    for (const orderDoc of snapshot.docs) {
      try {
        const done = await db.runTransaction(async (tx) => {
          const fresh = await tx.get(orderDoc.ref);
          const order = fresh.data();
          if (!order) return false;

          const status = String(order.orderStatus ?? "").toUpperCase();
          if (!LIVE_STATUSES.includes(status)) return false; // vendor acted meanwhile

          const update: Record<string, unknown> = {
            orderStatus: "AUTO_REJECTED",
            status: "AUTO_REJECTED",
            rejectedAt: FieldValue.serverTimestamp(),
            rejectionReason: "Restaurant did not respond in time.",
            autoRejected: true,
            lastStatusChangedBy: "SYSTEM",
            updatedAt: FieldValue.serverTimestamp(),
          };
          // This only flags the refund. The payment/refund processor must act on it.
          if (String(order.paymentStatus ?? "").toUpperCase() === "PAID") {
            update.refundStatus = "REQUIRED";
            update.refundReason = "AUTO_REJECTED_NOT_ACCEPTED";
          }

          tx.update(fresh.ref, update);
          tx.set(fresh.ref.collection("events").doc(), {
            type: "ORDER_STATUS_CHANGED",
            from: status,
            to: "AUTO_REJECTED",
            actor: "SYSTEM",
            reason: "AUTO_REJECT_TIMEOUT",
            createdAt: FieldValue.serverTimestamp(),
          });

          return true;
        });

        if (done) rejected += 1;
      } catch (error) {
        logger.error("Auto-reject failed for order", orderDoc.id, error);
      }
    }

    logger.info(`Auto-rejected ${rejected} order(s).`);
  },
);