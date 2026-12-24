import { onSchedule } from "firebase-functions/v2/scheduler";
import { getFirestore, FieldValue, Timestamp } from "firebase-admin/firestore";
import * as logger from "firebase-functions/logger";

const REGION = "asia-south1";

export const releaseSnoozedItems = onSchedule(
  { schedule: "every 10 minutes", region: REGION, timeoutSeconds: 120, memory: "256MiB" },
  async () => {
    const db = getFirestore();

    const snapshot = await db
      .collection("food_menu_items")
      .where("unavailableUntil", "<=", Timestamp.now())
      .limit(400)
      .get();

    if (snapshot.empty) return;

    const batch = db.batch();

    for (const item of snapshot.docs) {
      const data = item.data();

      batch.update(item.ref, {
        // An item that is also out of stock stays off until restocked.
        ...(data.autoDisabled === true ? {} : { isAvailable: true }),
        unavailableUntil: FieldValue.delete(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    await batch.commit();
    logger.info(`Released ${snapshot.size} snoozed item(s).`);
  },
);