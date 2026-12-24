import { onDocumentWritten } from "firebase-functions/v2/firestore";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import * as logger from "firebase-functions/logger";

const REGION = "asia-south1";

function idsOf(data: FirebaseFirestore.DocumentData | undefined): string[] {
  const value = data?.linkedMenuItemIds;
  return Array.isArray(value)
    ? value.filter((id): id is string => typeof id === "string")
    : [];
}

async function reevaluateMenuItem(itemId: string, ownerUid: string) {
  const db = getFirestore();
  const itemRef = db.collection("food_menu_items").doc(itemId);
  const itemSnap = await itemRef.get();
  const item = itemSnap.data();

  if (!itemSnap.exists || !item || item.ownerUid !== ownerUid) return;

  // Every stock record linked to this item (owner filtered in code, so no composite index).
  const stocks = await db
    .collection("food_stock")
    .where("linkedMenuItemIds", "array-contains", itemId)
    .get();

  const anyOut = stocks.docs.some((stockDoc) => {
    const data = stockDoc.data();
    return data.ownerUid === ownerUid && Number(data.quantity ?? 0) <= 0;
  });

  if (anyOut) {
    if (item.isAvailable !== false) {
      await itemRef.update({
        isAvailable: false,
        autoDisabled: true,
        unavailableReason: "OUT_OF_STOCK",
        updatedAt: FieldValue.serverTimestamp(),
      });
    }
    return;
  }

  // Back in stock: only re-enable items WE switched off, never ones the vendor disabled.
  if (item.autoDisabled === true) {
    await itemRef.update({
      isAvailable: true,
      autoDisabled: false,
      unavailableReason: FieldValue.delete(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  }
}

export const syncFoodStock = onDocumentWritten(
  { document: "food_stock/{stockId}", region: REGION },
  async (event) => {
    const before = event.data?.before.data();
    const after = event.data?.after.data();

    const ownerUid = String(after?.ownerUid ?? before?.ownerUid ?? "");
    if (!ownerUid) return;

    // Items linked now, plus items just unlinked or whose stock record was deleted.
    const itemIds = new Set<string>([...idsOf(before), ...idsOf(after)]);

    for (const itemId of itemIds) {
      try {
        await reevaluateMenuItem(itemId, ownerUid);
      } catch (error) {
        logger.error("Stock sync failed for menu item", itemId, error);
      }
    }
  },
);