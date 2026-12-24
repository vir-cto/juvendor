// "use client";

// import {
//   useCallback,
//   useEffect,
//   useState,
// } from "react";
// import {
//   addDoc,
//   collection,
//   deleteDoc,
//   doc,
//   onSnapshot,
//   query,
//   serverTimestamp,
//   updateDoc,
//   where,
//   type DocumentData,
// } from "firebase/firestore";
// import { onAuthStateChanged } from "firebase/auth";
// import { auth, db } from "@/lib/firebase/config";

// export type CatalogType =
//   | "food_menu_items"
//   | "shopping_products"
//   | "mart_products"
//   | "pharmacy_medicines"
//   | "stay_packages"
//   | "home_services";

// export type CatalogItem = {
//   id: string;
//   applicationId: string;
//   ownerUid: string;
//   name?: string;
//   title?: string;
//   description?: string;
//   price?: number;
//   sellingPrice?: number;
//   categoryId?: string;
//   stock?: number;
//   quantity?: number;
//   isAvailable?: boolean;
//   isActive?: boolean;
//   createdAt?: unknown;
//   updatedAt?: unknown;
//   [key: string]: unknown;
// };

// type UseCatalogReturn = {
//   items: CatalogItem[];
//   loading: boolean;
//   saving: boolean;
//   error: string | null;
//   addItem: (data: Record<string, unknown>) => Promise<string>;
//   updateItem: (
//     itemId: string,
//     data: Record<string, unknown>,
//   ) => Promise<void>;
//   deleteItem: (itemId: string) => Promise<void>;
//   refreshError: () => void;
// };

// const ALLOWED_COLLECTIONS = new Set<CatalogType>([
//   "food_menu_items",
//   "shopping_products",
//   "mart_products",
//   "pharmacy_medicines",
//   "stay_packages",
//   "home_services",
// ]);

// const FORBIDDEN_FIELDS = new Set([
//   "id",
//   "ownerUid",
//   "applicationId",
//   "vendorId",
//   "vendorStatus",
//   "accountStatus",
//   "verificationStatus",
//   "approvedBy",
//   "approvedAt",
//   "paymentStatus",
//   "settlementStatus",
//   "payoutStatus",
//   "createdAt",
//   "updatedAt",
// ]);

// function sanitizeCatalogData(
//   data: Record<string, unknown>,
// ): Record<string, unknown> {
//   const sanitized: Record<string, unknown> = {};

//   for (const [key, value] of Object.entries(data)) {
//     if (FORBIDDEN_FIELDS.has(key)) {
//       throw new Error(`The field "${key}" cannot be changed here.`);
//     }

//     sanitized[key] = value;
//   }

//   return sanitized;
// }

// export function useCatalog(
//   catalogType: CatalogType,
//   explicitApplicationId?: string,
// ): UseCatalogReturn {
//   const [items, setItems] = useState<CatalogItem[]>([]);
//   const [applicationId, setApplicationId] = useState<string | null>(
//     explicitApplicationId ?? null,
//   );
//   const [ownerUid, setOwnerUid] = useState<string | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     if (!ALLOWED_COLLECTIONS.has(catalogType)) {
//       setError("Unsupported catalog collection.");
//       setLoading(false);
//       return;
//     }

//     let unsubscribeItems: (() => void) | undefined;
//     let cancelled = false;

//     const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
//       unsubscribeItems?.();
//       unsubscribeItems = undefined;

//       if (cancelled) return;

//       if (!user) {
//         setItems([]);
//         setOwnerUid(null);
//         setError("Please sign in to access your catalog.");
//         setLoading(false);
//         return;
//       }

//       let selectedId = explicitApplicationId ?? null;

//       if (!selectedId && typeof window !== "undefined") {
//         selectedId =
//           window.sessionStorage.getItem("vendorApplicationId") ||
//           window.sessionStorage.getItem("applicationId");
//       }

//       if (!selectedId) {
//         setItems([]);
//         setOwnerUid(user.uid);
//         setError("Vendor application ID is missing.");
//         setLoading(false);
//         return;
//       }

//       setApplicationId(selectedId);
//       setOwnerUid(user.uid);
//       setLoading(true);
//       setError(null);

//       const itemsQuery = query(
//         collection(db, catalogType),
//         where("applicationId", "==", selectedId),
//         where("ownerUid", "==", user.uid),
//       );

//       unsubscribeItems = onSnapshot(
//         itemsQuery,
//         (snapshot) => {
//           if (cancelled) return;

//           const records = snapshot.docs.map((item) => ({
//             ...item.data(),
//             id: item.id,
//           })) as CatalogItem[];

//           records.sort((a, b) => {
//             const aName = String(a.name ?? a.title ?? "");
//             const bName = String(b.name ?? b.title ?? "");
//             return aName.localeCompare(bName);
//           });

//           setItems(records);
//           setError(null);
//           setLoading(false);
//         },
//         (snapshotError) => {
//           if (cancelled) return;
//           setItems([]);
//           setError(snapshotError.message);
//           setLoading(false);
//         },
//       );
//     });

//     return () => {
//       cancelled = true;
//       unsubscribeAuth();
//       unsubscribeItems?.();
//     };
//   }, [catalogType, explicitApplicationId]);

//   const addItem = useCallback(
//     async (data: Record<string, unknown>): Promise<string> => {
//       const user = auth.currentUser;

//       if (!user) throw new Error("Please sign in first.");
//       if (!applicationId || !ownerUid) {
//         throw new Error("Vendor application is not ready.");
//       }
//       if (ownerUid !== user.uid) {
//         throw new Error("You cannot modify this catalog.");
//       }
//       if (!ALLOWED_COLLECTIONS.has(catalogType)) {
//         throw new Error("Unsupported catalog collection.");
//       }

//       const sanitized = sanitizeCatalogData(data);

//       setSaving(true);
//       setError(null);

//       try {
//         const result = await addDoc(collection(db, catalogType), {
//           ...sanitized,
//           applicationId,
//           ownerUid: user.uid,
//           createdAt: serverTimestamp(),
//           updatedAt: serverTimestamp(),
//         });

//         return result.id;
//       } catch (writeError) {
//         const message =
//           writeError instanceof Error
//             ? writeError.message
//             : "Unable to add catalog item.";

//         setError(message);
//         throw writeError;
//       } finally {
//         setSaving(false);
//       }
//     },
//     [applicationId, catalogType, ownerUid],
//   );

//   const updateItem = useCallback(
//     async (
//       itemId: string,
//       data: Record<string, unknown>,
//     ): Promise<void> => {
//       const user = auth.currentUser;

//       if (!user) throw new Error("Please sign in first.");
//       if (!applicationId || ownerUid !== user.uid) {
//         throw new Error("You cannot modify this catalog.");
//       }
//       if (!itemId.trim()) {
//         throw new Error("Catalog item ID is required.");
//       }

//       const sanitized = sanitizeCatalogData(data);

//       setSaving(true);
//       setError(null);

//       try {
//         await updateDoc(doc(db, catalogType, itemId), {
//           ...sanitized,
//           updatedAt: serverTimestamp(),
//         });
//       } catch (writeError) {
//         const message =
//           writeError instanceof Error
//             ? writeError.message
//             : "Unable to update catalog item.";

//         setError(message);
//         throw writeError;
//       } finally {
//         setSaving(false);
//       }
//     },
//     [applicationId, catalogType, ownerUid],
//   );

//   const deleteItem = useCallback(
//     async (itemId: string): Promise<void> => {
//       const user = auth.currentUser;

//       if (!user) throw new Error("Please sign in first.");
//       if (!applicationId || ownerUid !== user.uid) {
//         throw new Error("You cannot modify this catalog.");
//       }
//       if (!itemId.trim()) {
//         throw new Error("Catalog item ID is required.");
//       }

//       setSaving(true);
//       setError(null);

//       try {
//         await deleteDoc(doc(db, catalogType, itemId));
//       } catch (writeError) {
//         const message =
//           writeError instanceof Error
//             ? writeError.message
//             : "Unable to delete catalog item.";

//         setError(message);
//         throw writeError;
//       } finally {
//         setSaving(false);
//       }
//     },
//     [applicationId, catalogType, ownerUid],
//   );

//   const refreshError = useCallback(() => {
//     setError(null);
//   }, []);

//   return {
//     items,
//     loading,
//     saving,
//     error,
//     addItem,
//     updateItem,
//     deleteItem,
//     refreshError,
//   };
// }

// export default useCatalog;




























"use client";

import { useCallback, useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

import { auth, db } from "@/lib/firebase/config";
import { getStoredApplicationId } from "@/lib/firebase/firestore";

export type CatalogType =
  | "food_menu_items"
  | "shopping_products"
  | "mart_products"
  | "pharmacy_medicines"
  | "stay_packages"
  | "stay_properties"
  | "home_service_items";

export type CatalogItem = {
  id: string;
  applicationId: string;
  ownerUid: string;
  name?: string;
  title?: string;
  description?: string;
  price?: number;
  sellingPrice?: number;
  categoryId?: string;
  stock?: number;
  quantity?: number;
  isAvailable?: boolean;
  isActive?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  [key: string]: unknown;
};

type UseCatalogReturn = {
  items: CatalogItem[];
  loading: boolean;
  saving: boolean;
  error: string | null;
  addItem: (data: Record<string, unknown>) => Promise<string>;
  updateItem: (
    itemId: string,
    data: Record<string, unknown>,
  ) => Promise<void>;
  deleteItem: (itemId: string) => Promise<void>;
  refreshError: () => void;
};

const ALLOWED_COLLECTIONS = new Set<CatalogType>([
  "food_menu_items",
  "shopping_products",
  "mart_products",
  "pharmacy_medicines",
  "stay_packages",
  "stay_properties",
  "home_service_items",
]);

const FORBIDDEN_FIELDS = new Set([
  "id",
  "ownerUid",
  "applicationId",
  "vendorId",
  "vendorStatus",
  "accountStatus",
  "verificationStatus",
  "approvedBy",
  "approvedAt",
  "paymentStatus",
  "settlementStatus",
  "payoutStatus",
  "createdAt",
  "updatedAt",
]);

function sanitizeCatalogData(
  data: Record<string, unknown>,
): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(data)) {
    if (FORBIDDEN_FIELDS.has(key)) {
      throw new Error(`The field "${key}" cannot be changed here.`);
    }

    sanitized[key] = value;
  }

  return sanitized;
}

export function useCatalog(
  catalogType: CatalogType,
  explicitApplicationId?: string,
): UseCatalogReturn {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [applicationId, setApplicationId] = useState<string | null>(
    explicitApplicationId ?? null,
  );
  const [ownerUid, setOwnerUid] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ALLOWED_COLLECTIONS.has(catalogType)) {
      setError("Unsupported catalog collection.");
      setLoading(false);
      return;
    }

    let unsubscribeItems: (() => void) | undefined;
    let cancelled = false;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      unsubscribeItems?.();
      unsubscribeItems = undefined;

      if (cancelled) return;

      if (!user) {
        setItems([]);
        setOwnerUid(null);
        setError("Please sign in to access your catalog.");
        setLoading(false);
        return;
      }

      const selectedId =
        explicitApplicationId ?? getStoredApplicationId();

      if (!selectedId) {
        setItems([]);
        setOwnerUid(user.uid);
        setError("Vendor application ID is missing.");
        setLoading(false);
        return;
      }

      setApplicationId(selectedId);
      setOwnerUid(user.uid);
      setLoading(true);
      setError(null);

      const itemsQuery = query(
        collection(db, catalogType),
        where("applicationId", "==", selectedId),
        where("ownerUid", "==", user.uid),
      );

      unsubscribeItems = onSnapshot(
        itemsQuery,
        (snapshot) => {
          if (cancelled) return;

          const records = snapshot.docs.map((item) => ({
            ...item.data(),
            id: item.id,
          })) as CatalogItem[];

          records.sort((a, b) => {
            const aName = String(a.name ?? a.title ?? "");
            const bName = String(b.name ?? b.title ?? "");
            return aName.localeCompare(bName);
          });

          setItems(records);
          setError(null);
          setLoading(false);
        },
        (snapshotError) => {
          if (cancelled) return;
          setItems([]);
          setError(snapshotError.message);
          setLoading(false);
        },
      );
    });

    return () => {
      cancelled = true;
      unsubscribeAuth();
      unsubscribeItems?.();
    };
  }, [catalogType, explicitApplicationId]);

  const addItem = useCallback(
    async (data: Record<string, unknown>): Promise<string> => {
      const user = auth.currentUser;

      if (!user) throw new Error("Please sign in first.");
      if (!applicationId || !ownerUid) {
        throw new Error("Vendor application is not ready.");
      }
      if (ownerUid !== user.uid) {
        throw new Error("You cannot modify this catalog.");
      }
      if (!ALLOWED_COLLECTIONS.has(catalogType)) {
        throw new Error("Unsupported catalog collection.");
      }

      const sanitized = sanitizeCatalogData(data);

      setSaving(true);
      setError(null);

      try {
        const result = await addDoc(collection(db, catalogType), {
          ...sanitized,
          applicationId,
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        return result.id;
      } catch (writeError) {
        const message =
          writeError instanceof Error
            ? writeError.message
            : "Unable to add catalog item.";

        setError(message);
        throw writeError;
      } finally {
        setSaving(false);
      }
    },
    [applicationId, catalogType, ownerUid],
  );

  const updateItem = useCallback(
    async (
      itemId: string,
      data: Record<string, unknown>,
    ): Promise<void> => {
      const user = auth.currentUser;

      if (!user) throw new Error("Please sign in first.");
      if (!applicationId || ownerUid !== user.uid) {
        throw new Error("You cannot modify this catalog.");
      }
      if (!itemId.trim()) {
        throw new Error("Catalog item ID is required.");
      }

      const sanitized = sanitizeCatalogData(data);

      setSaving(true);
      setError(null);

      try {
        await updateDoc(doc(db, catalogType, itemId), {
          ...sanitized,
          updatedAt: serverTimestamp(),
        });
      } catch (writeError) {
        const message =
          writeError instanceof Error
            ? writeError.message
            : "Unable to update catalog item.";

        setError(message);
        throw writeError;
      } finally {
        setSaving(false);
      }
    },
    [applicationId, catalogType, ownerUid],
  );

  const deleteItem = useCallback(
    async (itemId: string): Promise<void> => {
      const user = auth.currentUser;

      if (!user) throw new Error("Please sign in first.");
      if (!applicationId || ownerUid !== user.uid) {
        throw new Error("You cannot modify this catalog.");
      }
      if (!itemId.trim()) {
        throw new Error("Catalog item ID is required.");
      }

      setSaving(true);
      setError(null);

      try {
        await deleteDoc(doc(db, catalogType, itemId));
      } catch (writeError) {
        const message =
          writeError instanceof Error
            ? writeError.message
            : "Unable to delete catalog item.";

        setError(message);
        throw writeError;
      } finally {
        setSaving(false);
      }
    },
    [applicationId, catalogType, ownerUid],
  );

  const refreshError = useCallback(() => {
    setError(null);
  }, []);

  return {
    items,
    loading,
    saving,
    error,
    addItem,
    updateItem,
    deleteItem,
    refreshError,
  };
}

export default useCatalog;