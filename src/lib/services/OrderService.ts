// import {
//   addDoc,
//   collection,
//   deleteDoc,
//   doc,
//   getDoc,
//   getDocs,
//   onSnapshot,
//   query,
//   serverTimestamp,
//   updateDoc,
//   where,
//   type Unsubscribe,
// } from "firebase/firestore";

// import { auth, db } from "@/lib/firebase/config";
// import type { VendorModule } from "./VendorService";

// export type CatalogEntityType =
//   | "products"
//   | "categories"
//   | "menuItems"
//   | "addOns"
//   | "inventory";

// export interface CatalogItem {
//   id?: string;
//   applicationId: string;
//   ownerUid: string;
//   moduleId: VendorModule;
//   name: string;
//   description?: string;
//   price?: number;
//   stock?: number;
//   categoryId?: string;
//   isAvailable?: boolean;
//   status?: string;
//   createdAt?: unknown;
//   updatedAt?: unknown;
//   [key: string]: unknown;
// }

// const COLLECTIONS: Record<
//   VendorModule,
//   Partial<Record<CatalogEntityType, string>>
// > = {
//   FOOD: {
//     products: "food_menu_items",
//     categories: "food_categories",
//     menuItems: "food_menu_items",
//     addOns: "food_add_ons",
//     inventory: "food_stock",
//   },
//   MART: {
//     products: "mart_products",
//     categories: "mart_categories",
//     inventory: "mart_inventory",
//   },
//   PHARMACY: {
//     products: "pharmacy_medicines",
//     categories: "pharmacy_categories",
//     inventory: "pharmacy_inventory",
//   },
//   SHOPPING: {
//     products: "shopping_products",
//     categories: "shopping_categories",
//     inventory: "shopping_inventory",
//   },
//   STAY: {
//     products: "stay_packages",
//     categories: "stay_categories",
//     inventory: "stay_inventory",
//   },
//   HOME_SERVICES: {
//     products: "home_service_items",
//     categories: "home_service_categories",
//     inventory: "home_service_inventory",
//   },
// };

// function currentUid(): string {
//   const uid = auth.currentUser?.uid;

//   if (!uid) {
//     throw new Error("You must be signed in.");
//   }

//   return uid;
// }

// function collectionName(
//   moduleId: VendorModule,
//   entityType: CatalogEntityType,
// ): string {
//   const name = COLLECTIONS[moduleId]?.[entityType];

//   if (!name) {
//     throw new Error(
//       `${entityType} is not supported for module ${moduleId}.`,
//     );
//   }

//   return name;
// }

// function validateItem(item: Partial<CatalogItem>): void {
//   if (item.name !== undefined && !item.name.trim()) {
//     throw new Error("Name cannot be empty.");
//   }

//   if (
//     item.price !== undefined &&
//     (!Number.isFinite(item.price) || item.price < 0)
//   ) {
//     throw new Error("Price must be a valid non-negative number.");
//   }

//   if (
//     item.stock !== undefined &&
//     (!Number.isFinite(item.stock) || item.stock < 0)
//   ) {
//     throw new Error("Stock must be a valid non-negative number.");
//   }
// }

// async function assertOwnedApplication(
//   applicationId: string,
//   uid: string,
// ): Promise<void> {
//   const snapshot = await getDoc(doc(db, "vendors", applicationId));

//   if (!snapshot.exists() || snapshot.data().ownerUid !== uid) {
//     throw new Error("Vendor application ownership could not be verified.");
//   }
// }

// export const CatalogService = {
//   async list(
//     applicationId: string,
//     moduleId: VendorModule,
//     entityType: CatalogEntityType,
//   ): Promise<CatalogItem[]> {
//     const uid = currentUid();
//     await assertOwnedApplication(applicationId, uid);

//     const snapshot = await getDocs(
//       query(
//         collection(db, collectionName(moduleId, entityType)),
//         where("applicationId", "==", applicationId),
//         where("ownerUid", "==", uid),
//       ),
//     );

//     return snapshot.docs.map((item) => ({
//       ...(item.data() as CatalogItem),
//       id: item.id,
//     }));
//   },

//   subscribe(
//     applicationId: string,
//     moduleId: VendorModule,
//     entityType: CatalogEntityType,
//     callback: (items: CatalogItem[]) => void,
//     onError?: (error: Error) => void,
//   ): Unsubscribe {
//     const uid = currentUid();

//     const q = query(
//       collection(db, collectionName(moduleId, entityType)),
//       where("applicationId", "==", applicationId),
//       where("ownerUid", "==", uid),
//     );

//     return onSnapshot(
//       q,
//       (snapshot) => {
//         callback(
//           snapshot.docs.map((item) => ({
//             ...(item.data() as CatalogItem),
//             id: item.id,
//           })),
//         );
//       },
//       (error) => onError?.(error),
//     );
//   },

//   async create(
//     applicationId: string,
//     moduleId: VendorModule,
//     entityType: CatalogEntityType,
//     input: Omit<
//       CatalogItem,
//       "id" | "applicationId" | "ownerUid" | "moduleId"
//     >,
//   ): Promise<string> {
//     const uid = currentUid();
//     await assertOwnedApplication(applicationId, uid);
//     validateItem(input);

//     const application = await getDoc(doc(db, "vendors", applicationId));

//     if (!application.exists() ||
//         application.data().vendorStatus !== "ACTIVE") {
//       throw new Error(
//         "Only an approved and active vendor can manage catalog items.",
//       );
//     }

//     const ref = await addDoc(
//       collection(db, collectionName(moduleId, entityType)),
//       {
//         ...input,
//         applicationId,
//         ownerUid: uid,
//         moduleId,
//         createdAt: serverTimestamp(),
//         updatedAt: serverTimestamp(),
//       },
//     );

//     return ref.id;
//   },

//   async update(
//     applicationId: string,
//     moduleId: VendorModule,
//     entityType: CatalogEntityType,
//     itemId: string,
//     updates: Partial<CatalogItem>,
//   ): Promise<void> {
//     const uid = currentUid();
//     await assertOwnedApplication(applicationId, uid);
//     validateItem(updates);

//     const ref = doc(
//       db,
//       collectionName(moduleId, entityType),
//       itemId,
//     );

//     const snapshot = await getDoc(ref);

//     if (!snapshot.exists()) {
//       throw new Error("Catalog item not found.");
//     }

//     const current = snapshot.data();

//     if (
//       current.applicationId !== applicationId ||
//       current.ownerUid !== uid ||
//       current.moduleId !== moduleId
//     ) {
//       throw new Error("You cannot update this catalog item.");
//     }

//     const {
//       id: _id,
//       applicationId: _applicationId,
//       ownerUid: _ownerUid,
//       moduleId: _moduleId,
//       createdAt: _createdAt,
//       ...safeUpdates
//     } = updates;

//     await updateDoc(ref, {
//       ...safeUpdates,
//       updatedAt: serverTimestamp(),
//     });
//   },

//   async remove(
//     applicationId: string,
//     moduleId: VendorModule,
//     entityType: CatalogEntityType,
//     itemId: string,
//   ): Promise<void> {
//     const uid = currentUid();
//     await assertOwnedApplication(applicationId, uid);

//     const ref = doc(
//       db,
//       collectionName(moduleId, entityType),
//       itemId,
//     );

//     const snapshot = await getDoc(ref);

//     if (!snapshot.exists()) {
//       return;
//     }

//     const current = snapshot.data();

//     if (
//       current.applicationId !== applicationId ||
//       current.ownerUid !== uid ||
//       current.moduleId !== moduleId
//     ) {
//       throw new Error("You cannot delete this catalog item.");
//     }

//     await deleteDoc(ref);
//   },
// };

















import { auth } from "@/lib/firebase/config";

export type VendorOrderAction = "ACCEPTED" | "REJECTED" | "PREPARING" | "READY" | "PACKED";
const ALLOWED = new Set<string>(["ACCEPTED", "REJECTED", "PREPARING", "READY", "PACKED"]);
export type OrderAction = { label: string; next: VendorOrderAction };

export const OrderService = {
  /** Buttons a vendor may press for an order in this status. */
  nextActions(status: string, moduleId?: string): OrderAction[] {
    const packing = moduleId === "SHOPPING" ? "Start packing" : "Start preparing";
    const ready = moduleId === "SHOPPING" ? "Ready for handover" : "Mark ready";

    switch (status.toUpperCase()) {
      case "PLACED":
      case "PAID":
        return [
          { label: "Accept order", next: "ACCEPTED" },
          { label: "Reject order", next: "REJECTED" },
        ];
      case "ACCEPTED":
        return [{ label: packing, next: "PREPARING" }];
      case "PREPARING":
        return [{ label: ready, next: moduleId === "SHOPPING" ? "PACKED" : "READY" }];
      default:
        return [];
    }
  },

  async updateStatus(input: {
    applicationId: string;
    orderId: string;
    nextStatus: VendorOrderAction;
    reason?: string;
  }): Promise<{ orderId: string; orderStatus: string }> {
    const user = auth.currentUser;

    if (!user) {
      throw new Error("Please sign in again.");
    }

    if (!ALLOWED.has(input.nextStatus)) {
      throw new Error(
        "Vendors can only accept, reject, prepare or mark ready.",
      );
    }

    const { doc, serverTimestamp, updateDoc } = await import("firebase/firestore");
    const { db } = await import("@/lib/firebase/config");
    await updateDoc(doc(db, "vendor_orders", input.orderId), {
      orderStatus: input.nextStatus,
      status: input.nextStatus,
      updatedAt: serverTimestamp(),
    });

    return { orderId: input.orderId, orderStatus: input.nextStatus };
  },
};