"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "@/lib/firebase/config";
import { getStoredApplicationId } from "@/lib/firebase/firestore";
import { COLLECTIONS } from "@/lib/shared-contracts/collections";

export type VendorNotification = {
  id: string;
  applicationId: string;
  ownerUid: string;
  title: string;
  message: string;
  type?: string;
  read: boolean;
  createdAt?: unknown;
  readAt?: unknown;
  actionUrl?: string;
  [key: string]: unknown;
};

type UseNotificationsReturn = {
  notifications: VendorNotification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  refreshError: () => void;
};

function createdMillis(value: unknown): number {
  const source = value as { toMillis?: () => number } | null;
  return typeof source?.toMillis === "function" ? source.toMillis() : 0;
}

export function useNotifications(
  explicitApplicationId?: string,
): UseNotificationsReturn {
  const [notifications, setNotifications] = useState<VendorNotification[]>(
    [],
  );
  const [applicationId, setApplicationId] = useState<string | null>(
    explicitApplicationId ?? null,
  );
  const [ownerUid, setOwnerUid] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribeNotifications: (() => void) | undefined;
    let cancelled = false;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      unsubscribeNotifications?.();
      unsubscribeNotifications = undefined;

      if (cancelled) return;

      if (!user) {
        setNotifications([]);
        setApplicationId(null);
        setOwnerUid(null);
        setError("Please sign in to view notifications.");
        setLoading(false);
        return;
      }

      const selectedId =
        explicitApplicationId ?? getStoredApplicationId();

      if (!selectedId) {
        setNotifications([]);
        setOwnerUid(user.uid);
        setError("Vendor application ID is missing.");
        setLoading(false);
        return;
      }

      setApplicationId(selectedId);
      setOwnerUid(user.uid);
      setLoading(true);
      setError(null);

      unsubscribeNotifications = onSnapshot(
        query(
          collection(db, COLLECTIONS.NOTIFICATIONS),
          where("toVendorId", "==", selectedId),
        ),
        (snapshot) => {
          if (cancelled) return;

          const records: VendorNotification[] = snapshot.docs.map((item) => {
            const data = item.data();

            return {
              ...data,
              id: item.id,
              applicationId: String(data.applicationId ?? ""),
              ownerUid: String(data.ownerUid ?? ""),
              title: String(data.title ?? "Notification"),
              message: String(data.message ?? data.body ?? ""),
              read: data.read === true || data.isRead === true,
            } as VendorNotification;
          });

          records.sort(
            (a, b) => createdMillis(b.createdAt) - createdMillis(a.createdAt),
          );

          setNotifications(records);
          setLoading(false);
          setError(null);
        },
        (snapshotError) => {
          if (cancelled) return;
          setNotifications([]);
          setError(snapshotError.message);
          setLoading(false);
        },
      );
    });

    return () => {
      cancelled = true;
      unsubscribeAuth();
      unsubscribeNotifications?.();
    };
  }, [explicitApplicationId]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  );

  const commitReads = useCallback(
    async (ids: string[]) => {
      const user = auth.currentUser;

      if (!user) throw new Error("Please sign in first.");
      if (!applicationId || ownerUid !== user.uid) {
        throw new Error("You cannot modify these notifications.");
      }

      try {
        // Firestore batches support up to 500 write operations.
        for (let start = 0; start < ids.length; start += 450) {
          const batch = writeBatch(db);

          for (const id of ids.slice(start, start + 450)) {
            batch.update(doc(db, COLLECTIONS.NOTIFICATIONS, id), {
              read: true,
              isRead: true,
              readAt: serverTimestamp(),
            });
          }

          await batch.commit();
        }
      } catch (updateError) {
        setError(
          updateError instanceof Error
            ? updateError.message
            : "Unable to mark notifications as read.",
        );
        throw updateError;
      }
    },
    [applicationId, ownerUid],
  );

  const markAsRead = useCallback(
    async (notificationId: string) => {
      const item = notifications.find(
        (entry) => entry.id === notificationId,
      );

      if (!item) throw new Error("Notification not found.");
      if (item.read) return;

      // Extra ownership guard (defense-in-depth)
      if (
        item.ownerUid !== ownerUid ||
        item.applicationId !== applicationId
      ) {
        throw new Error("You cannot modify this notification.");
      }

      await commitReads([notificationId]);
    },
    [notifications, commitReads, applicationId, ownerUid],
  );

  const markAllAsRead = useCallback(async () => {
    const ids = notifications
      .filter(
        (item) =>
          !item.read &&
          item.ownerUid === ownerUid &&
          item.applicationId === applicationId,
      )
      .map((item) => item.id);

    if (ids.length === 0) return;

    await commitReads(ids);
  }, [notifications, commitReads, applicationId, ownerUid]);

  const refreshError = useCallback(() => {
    setError(null);
  }, []);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    refreshError,
  };
}

export default useNotifications;