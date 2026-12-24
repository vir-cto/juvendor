import { deleteField, doc, serverTimestamp, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { MODULE_COLLECTIONS } from "@/lib/shared-contracts/collections";

type StockModule = "MART" | "PHARMACY" | "SHOPPING";

/**
 * Updates the inventory record and the catalog item in ONE atomic batch.
 * - quantity 0 -> item is switched off with reason OUT_OF_STOCK
 * - restock -> an auto-disabled item is switched back on; a hand-disabled one stays off
 */
export async function applyStockChange(input: {
  moduleId: StockModule;
  itemId: string;
  applicationId: string;
  ownerUid: string;
  quantity: number;
  lowStockThreshold?: number;
  vendorWantsAvailable: boolean;
  autoDisabled?: boolean;
  itemName?: string;
  sku?: string;
}) {
  const quantity = Math.max(0, Math.trunc(input.quantity));
  const { CATALOG, INVENTORY } = MODULE_COLLECTIONS[input.moduleId];
  const isAvailable =
    quantity > 0 && (input.vendorWantsAvailable || Boolean(input.autoDisabled));

  const reasonPatch =
    quantity === 0
      ? input.vendorWantsAvailable
        ? { unavailableReason: "OUT_OF_STOCK" }
        : {}
      : isAvailable
        ? { unavailableReason: deleteField() }
        : {};

  const batch = writeBatch(db);

  batch.set(
    doc(db, INVENTORY, input.itemId),
    {
      applicationId: input.applicationId,
      ownerUid: input.ownerUid,
      productId: input.itemId,
      quantity,
      isAvailable,
      ...(input.itemName ? { productName: input.itemName } : {}),
      ...(input.sku ? { sku: input.sku } : {}),
      ...(input.lowStockThreshold !== undefined
        ? { lowStockThreshold: input.lowStockThreshold }
        : {}),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  batch.update(doc(db, CATALOG, input.itemId), {
    stockQuantity: quantity,
    isAvailable,
    ...reasonPatch,
    updatedAt: serverTimestamp(),
  });

  await batch.commit();
  return { quantity, isAvailable };
}