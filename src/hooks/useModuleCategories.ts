// "use client";

// import { useEffect, useState } from "react";
// import type { VendorModuleId } from "@/lib/constants/modules";
// import { CategoryService } from "@/lib/services/CategoryService";

// export type SelectableCategory = {
//   id: string;
//   name: string;
//   isActive: boolean;
// };

// /**
//  * Loads the ERP-managed main categories for a module and returns them in the
//  * { id, name, isActive } shape the vendor pages already use.
//  * Pass the signed-in user's uid so the request waits until auth is ready.
//  */
// export function useModuleCategories(
//   moduleId: VendorModuleId,
//   ownerUid?: string
// ) {
//   const [categories, setCategories] = useState<SelectableCategory[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     if (!ownerUid) {
//       setCategories([]);
//       return;
//     }

//     let cancelled = false;

//     async function load() {
//       setLoading(true);
//       setError("");

//       try {
//         const list = await CategoryService.getMainCategories(moduleId);
//         if (cancelled) return;

//         setCategories(
//           list.map((category) => ({
//             id: category.categoryId,
//             name: category.name,
//             isActive: category.status === "ACTIVE",
//           }))
//         );
//       } catch (caughtError) {
//         if (cancelled) return;
//         console.error(`Unable to load ${moduleId} categories:`, caughtError);
//         setCategories([]);
//         setError("Unable to load categories from JuERP. Please try again.");
//       } finally {
//         if (!cancelled) setLoading(false);
//       }
//     }

//     void load();

//     return () => {
//       cancelled = true;
//     };
//   }, [moduleId, ownerUid]);

//   return { categories, loading, error };
// }

















"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import type { VendorModuleId } from "@/lib/constants/modules";
import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import { CategoryService } from "@/lib/services/CategoryService";

export type SelectableCategory = {
  id: string;
  name: string;
  isActive: boolean;
  displayOrder: number;
};

const FALLBACK_REFRESH_MS = 60_000;

function sortCategories(list: SelectableCategory[]) {
  return [...list].sort(
    (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)
  );
}

export function useModuleCategories(
  moduleId: VendorModuleId,
  ownerUid?: string
) {
  const [allCategories, setAllCategories] = useState<SelectableCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [source, setSource] = useState<"live" | "api">("live");

    useEffect(() => {
    if (!ownerUid) {
      setAllCategories([]);
      setLoading(false);
      setError("");
      return;
    }

    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    let pollTimer: number | undefined;

    setLoading(true);
    setError("");

    const loadFromApi = async () => {
      try {
        const list = await CategoryService.getMainCategories(moduleId);
        if (cancelled) return;
        setAllCategories(
          sortCategories(
            list.map((category, index) => ({
              id: category.categoryId,
              name: category.name,
              isActive: true,
              displayOrder: Number.isFinite(category.displayOrder)
                ? category.displayOrder
                : index,
            }))
          )
        );
        setError("");
      } catch (caught) {
        if (cancelled) return;
        console.error(`Unable to load ${moduleId} categories:`, caught);
        setError("Unable to load categories from JuERP. Retrying shortly.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const startFallback = () => {
      setSource("api");
      void loadFromApi();
      pollTimer = window.setInterval(() => void loadFromApi(), FALLBACK_REFRESH_MS);
    };

    unsubscribe = onSnapshot(
      query(
        collection(db, COLLECTIONS.CATEGORIES),
        where("moduleId", "==", moduleId)
      ),
      (snapshot) => {
        if (cancelled) return;
        const list: SelectableCategory[] = [];
        snapshot.docs.forEach((item) => {
          const data = item.data();
          if (Number(data.level ?? 1) !== 1) return;
          list.push({
            id: item.id,
            name: String(data.name ?? ""),
            isActive: data.status === "ACTIVE",
            displayOrder: Number(data.displayOrder ?? 0),
          });
        });
        setSource("live");
        setAllCategories(sortCategories(list));
        setError("");
        setLoading(false);
      },
      (caught) => {
        console.warn(`Live categories unavailable (${caught.code}); using API.`);
        unsubscribe?.();
        unsubscribe = undefined;
        if (!cancelled) startFallback();
      }
    );

    return () => {
      cancelled = true;
      unsubscribe?.();
      if (pollTimer) window.clearInterval(pollTimer);
    };
  }, [moduleId, ownerUid]);

  const categories = useMemo(
    () => allCategories.filter((category) => category.isActive),
    [allCategories]
  );

  return { categories, allCategories, loading, error, source };
}

/** Resolves a category's current ERP name, so renamed categories show correctly on old items. */
export function useCategoryNames(categories: SelectableCategory[]) {
  return useMemo(() => {
    const names = new Map(categories.map((category) => [category.id, category.name]));
    return (id: string, fallback = "") => names.get(id) ?? fallback;
  }, [categories]);
}