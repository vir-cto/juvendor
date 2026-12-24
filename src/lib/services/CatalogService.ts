import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";

import { auth, db } from "@/lib/firebase/config";
import type { VendorModule } from "./VendorService";

export type CatalogEntityType =
  | "products"
  | "menuItems"
  | "addOns"
  | "inventory";

export interface CatalogItem {
  id?: string;
  applicationId: string;
  ownerUid: string;
  moduleId: VendorModule;
  name: string;
  description?: string;
  pricePaise?: number;
  stock?: number;
  categoryId?: string;
  isAvailable?: boolean;
  status?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  [key: string]: unknown;
}

const COLLECTIONS: Record<
  VendorModule,
  Partial<Record<CatalogEntityType, string>>
> = {
  FOOD: {
    products: "food_menu_items",
    menuItems: "food_menu_items",
    addOns: "food_add_ons",
    inventory: "food_stock",
  },
  MART: {
    products: "mart_products",
    inventory: "mart_inventory",
  },
  PHARMACY: {
    products: "pharmacy_medicines",
    inventory: "pharmacy_inventory",
  },
  SHOPPING: {
    products: "shopping_products",
    inventory: "shopping_inventory",
  },
  STAY: {
    products: "stay_packages",
    inventory: "stay_inventory",
  },
  HOME_SERVICES: {
    products: "home_service_items",
    inventory: "home_service_inventory",
  },
};

function currentUid(): string {
  const uid = auth.currentUser?.uid;

  if (!uid) {
    throw new Error("You must be signed in.");
  }

  return uid;
}

function collectionName(
  moduleId: VendorModule,
  entityType: CatalogEntityType,
): string {
  const name = COLLECTIONS[moduleId]?.[entityType];

  if (!name) {
    throw new Error(
      `${entityType} is not supported for module ${moduleId}.`,
    );
  }

  return name;
}

function validateItem(item: Partial<CatalogItem>): void {
  if (item.name !== undefined && !item.name.trim()) {
    throw new Error("Name cannot be empty.");
  }

  if (
    item.pricePaise !== undefined &&
    (!Number.isInteger(item.pricePaise) || item.pricePaise < 0)
  ) {
    throw new Error("Price must be a whole number of paise.");
  }

  if (
    item.stock !== undefined &&
    (!Number.isFinite(item.stock) || item.stock < 0)
  ) {
    throw new Error("Stock must be a valid non-negative number.");
  }
}

async function assertOwnedApplication(
  applicationId: string,
  uid: string,
): Promise<void> {
  const snapshot = await getDoc(doc(db, "vendors", applicationId));

  if (!snapshot.exists() || snapshot.data().ownerUid !== uid) {
    throw new Error("Vendor application ownership could not be verified.");
  }
}

export const CatalogService = {
  async list(
    applicationId: string,
    moduleId: VendorModule,
    entityType: CatalogEntityType,
  ): Promise<CatalogItem[]> {
    const uid = currentUid();
    await assertOwnedApplication(applicationId, uid);

    const snapshot = await getDocs(
      query(
        collection(db, collectionName(moduleId, entityType)),
        where("applicationId", "==", applicationId),
        where("ownerUid", "==", uid),
      ),
    );

    return snapshot.docs.map((item) => ({
      ...(item.data() as CatalogItem),
      id: item.id,
    }));
  },

  subscribe(
    applicationId: string,
    moduleId: VendorModule,
    entityType: CatalogEntityType,
    callback: (items: CatalogItem[]) => void,
    onError?: (error: Error) => void,
  ): Unsubscribe {
    const uid = currentUid();

    const q = query(
      collection(db, collectionName(moduleId, entityType)),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", uid),
    );

    return onSnapshot(
      q,
      (snapshot) => {
        callback(
          snapshot.docs.map((item) => ({
            ...(item.data() as CatalogItem),
            id: item.id,
          })),
        );
      },
      (error) => onError?.(error),
    );
  },

  async create(
    applicationId: string,
    moduleId: VendorModule,
    entityType: CatalogEntityType,
    input: Omit<
      CatalogItem,
      "id" | "applicationId" | "ownerUid" | "moduleId"
    >,
  ): Promise<string> {
    const uid = currentUid();
    await assertOwnedApplication(applicationId, uid);
    validateItem(input);

    const application = await getDoc(doc(db, "vendors", applicationId));

    if (!application.exists() ||
        application.data().vendorStatus !== "ACTIVE") {
      throw new Error(
        "Only an approved and active vendor can manage catalog items.",
      );
    }

    const ref = await addDoc(
      collection(db, collectionName(moduleId, entityType)),
      {
        ...input,
        applicationId,
        ownerUid: uid,
        moduleId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    );

    return ref.id;
  },

  async update(
    applicationId: string,
    moduleId: VendorModule,
    entityType: CatalogEntityType,
    itemId: string,
    updates: Partial<CatalogItem>,
  ): Promise<void> {
    const uid = currentUid();
    await assertOwnedApplication(applicationId, uid);
    validateItem(updates);

    const ref = doc(
      db,
      collectionName(moduleId, entityType),
      itemId,
    );

    const snapshot = await getDoc(ref);

    if (!snapshot.exists()) {
      throw new Error("Catalog item not found.");
    }

    const current = snapshot.data();

    if (
      current.applicationId !== applicationId ||
      current.ownerUid !== uid ||
      current.moduleId !== moduleId
    ) {
      throw new Error("You cannot update this catalog item.");
    }

    const {
      id: _id,
      applicationId: _applicationId,
      ownerUid: _ownerUid,
      moduleId: _moduleId,
      createdAt: _createdAt,
      ...safeUpdates
    } = updates;

    await updateDoc(ref, {
      ...safeUpdates,
      updatedAt: serverTimestamp(),
    });
  },

  async remove(
    applicationId: string,
    moduleId: VendorModule,
    entityType: CatalogEntityType,
    itemId: string,
  ): Promise<void> {
    const uid = currentUid();
    await assertOwnedApplication(applicationId, uid);

    const ref = doc(
      db,
      collectionName(moduleId, entityType),
      itemId,
    );

    const snapshot = await getDoc(ref);

    if (!snapshot.exists()) {
      return;
    }

    const current = snapshot.data();

    if (
      current.applicationId !== applicationId ||
      current.ownerUid !== uid ||
      current.moduleId !== moduleId
    ) {
      throw new Error("You cannot delete this catalog item.");
    }

    await deleteDoc(ref);
  },
};