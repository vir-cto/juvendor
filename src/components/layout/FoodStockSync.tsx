"use client";

import { useEffect, useRef } from "react";
import {
  collection,
  deleteField,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";

type Props = {
  applicationId: string;
  ownerUid: string;
  moduleId: string;
  enabled: boolean;
};

type StockRow = { quantity: number; isAvailable: boolean; linked: string[] };
type MenuRow = { isAvailable: boolean; reason: string };

/**
 * Keeps menu availability in step with linked stock in real time:
 * - any linked stock record at 0 (or disabled) -> item becomes unavailable (reason OUT_OF_STOCK)
 * - all linked stock back above 0 -> only auto-disabled items are re-enabled
 * Items the vendor disabled by hand are never re-enabled.
 */
export default function FoodStockSync({ applicationId, ownerUid, moduleId, enabled }: Props) {
  const stockRef = useRef(new Map<string, StockRow>());
  const menuRef = useRef(new Map<string, MenuRow>());
  const readyRef = useRef({ stock: false, menu: false });
  const timerRef = useRef<number | undefined>(undefined);
  const writingRef = useRef(false);

  useEffect(() => {
    if (!enabled || moduleId !== "FOOD" || !applicationId || !ownerUid) return;

    readyRef.current = { stock: false, menu: false };
    stockRef.current = new Map();
    menuRef.current = new Map();

    const scoped = (name: string) =>
      query(
        collection(db, name),
        where("applicationId", "==", applicationId),
        where("ownerUid", "==", ownerUid)
      );

    async function reconcile() {
      if (!readyRef.current.stock || !readyRef.current.menu || writingRef.current) return;

      const tracked = new Set<string>();
      const empty = new Set<string>();
      stockRef.current.forEach((row) => {
        const isEmpty = row.quantity <= 0 || !row.isAvailable;
        row.linked.forEach((id) => {
          tracked.add(id);
          if (isEmpty) empty.add(id);
        });
      });

      const batch = writeBatch(db);
      let changes = 0;

      tracked.forEach((id) => {
        const item = menuRef.current.get(id);
        if (!item) return;
        const ref = doc(db, "food_menu_items", id);

        if (empty.has(id) && item.isAvailable) {
          batch.update(ref, {
            isAvailable: false,
            unavailableReason: "OUT_OF_STOCK",
            updatedAt: serverTimestamp(),
          });
          changes += 1;
        } else if (!empty.has(id) && !item.isAvailable && item.reason === "OUT_OF_STOCK") {
          batch.update(ref, {
            isAvailable: true,
            unavailableReason: deleteField(),
            updatedAt: serverTimestamp(),
          });
          changes += 1;
        }
      });

      if (changes === 0) return;

      writingRef.current = true;
      try {
        await batch.commit();
      } catch (error) {
        console.error("Food stock sync failed:", error);
      } finally {
        writingRef.current = false;
      }
    }

    const schedule = () => {
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => void reconcile(), 400);
    };

    const unsubscribeStock = onSnapshot(
      scoped("food_stock"),
      (snapshot) => {
        const next = new Map<string, StockRow>();
        snapshot.docs.forEach((item) => {
          const data = item.data();
          next.set(item.id, {
            quantity: Number(data.quantity ?? 0),
            isAvailable: data.isAvailable !== false,
            linked: Array.isArray(data.linkedMenuItemIds)
              ? data.linkedMenuItemIds.filter((v): v is string => typeof v === "string")
              : [],
          });
        });
        stockRef.current = next;
        readyRef.current.stock = true;
        schedule();
      },
      (error) => console.error("Stock sync listener failed:", error)
    );

    const unsubscribeMenu = onSnapshot(
      scoped("food_menu_items"),
      (snapshot) => {
        const next = new Map<string, MenuRow>();
        snapshot.docs.forEach((item) => {
          const data = item.data();
          next.set(item.id, {
            isAvailable: data.isAvailable !== false,
            reason: String(data.unavailableReason ?? ""),
          });
        });
        menuRef.current = next;
        readyRef.current.menu = true;
        schedule();
      },
      (error) => console.error("Menu sync listener failed:", error)
    );

    return () => {
      window.clearTimeout(timerRef.current);
      unsubscribeStock();
      unsubscribeMenu();
    };
  }, [enabled, moduleId, applicationId, ownerUid]);

  return null;
}