
"use client";

import { create } from "zustand";

export type VendorNotificationType =
  | "ORDER"
  | "BOOKING"
  | "PAYMENT"
  | "SETTLEMENT"
  | "REVIEW"
  | "ACCOUNT"
  | "DOCUMENT"
  | "SUPPORT"
  | "SYSTEM";

export type VendorNotificationFilter =
  | "ALL"
  | "UNREAD"
  | "READ";

export interface VendorNotification {
  id: string;
  applicationId: string;
  ownerUid?: string;
  title: string;
  message: string;
  type: VendorNotificationType;
  isRead: boolean;
  createdAt?: unknown;
  readAt?: unknown;
  actionUrl?: string;
  resourceId?: string;
  resourceType?: string;
  metadata?: Record<string, unknown>;
}

interface NotificationState {
  notifications: VendorNotification[];
  filter: VendorNotificationFilter;
  isLoading: boolean;
  error: string | null;
  lastUpdatedAt: number | null;

  setNotifications: (
    notifications: VendorNotification[],
  ) => void;

  addNotification: (
    notification: VendorNotification,
  ) => void;

  addNotifications: (
    notifications: VendorNotification[],
  ) => void;

  updateNotification: (
    notificationId: string,
    updates: Partial<VendorNotification>,
  ) => void;

  markAsRead: (notificationId: string) => void;
  markAsUnread: (notificationId: string) => void;
  markAllAsRead: (applicationId?: string) => void;

  removeNotification: (notificationId: string) => void;
  clearNotifications: (applicationId?: string) => void;

  setFilter: (filter: VendorNotificationFilter) => void;
  setLoading: (value: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;

  getUnreadCount: (applicationId?: string) => number;
  getFilteredNotifications: (
    applicationId?: string,
  ) => VendorNotification[];
}

const INITIAL_STATE = {
  notifications: [] as VendorNotification[],
  filter: "ALL" as VendorNotificationFilter,
  isLoading: false,
  error: null as string | null,
  lastUpdatedAt: null as number | null,
};

function validateNotification(
  notification: VendorNotification,
): void {
  if (!notification.id.trim()) {
    throw new Error("Notification ID is required.");
  }

  if (!notification.applicationId.trim()) {
    throw new Error("Notification application ID is required.");
  }

  if (!notification.title.trim()) {
    throw new Error("Notification title is required.");
  }

  if (!notification.message.trim()) {
    throw new Error("Notification message is required.");
  }
}

function matchesNotificationFilter(
  notification: VendorNotification,
  filter: VendorNotificationFilter,
): boolean {
  switch (filter) {
    case "UNREAD":
      return !notification.isRead;

    case "READ":
      return notification.isRead;

    case "ALL":
    default:
      return true;
  }
}

function belongsToApplication(
  notification: VendorNotification,
  applicationId?: string,
): boolean {
  return (
    !applicationId ||
    notification.applicationId === applicationId
  );
}

export const useNotificationStore = create<NotificationState>(
  (set, get) => ({
    ...INITIAL_STATE,

    setNotifications: (notifications) => {
      const uniqueNotifications = new Map<
        string,
        VendorNotification
      >();

      for (const notification of notifications) {
        validateNotification(notification);
        uniqueNotifications.set(notification.id, notification);
      }

      set({
        notifications: Array.from(uniqueNotifications.values()),
        lastUpdatedAt: Date.now(),
        error: null,
      });
    },

    addNotification: (notification) => {
      validateNotification(notification);

      set((state) => {
        const existingIndex = state.notifications.findIndex(
          (item) => item.id === notification.id,
        );

        if (existingIndex >= 0) {
          const nextNotifications = [...state.notifications];

          nextNotifications[existingIndex] = notification;

          return {
            notifications: nextNotifications,
            lastUpdatedAt: Date.now(),
            error: null,
          };
        }

        return {
          notifications: [
            notification,
            ...state.notifications,
          ],
          lastUpdatedAt: Date.now(),
          error: null,
        };
      });
    },

    addNotifications: (notifications) => {
      for (const notification of notifications) {
        validateNotification(notification);
      }

      set((state) => {
        const map = new Map<string, VendorNotification>();

        // Existing entries are retained unless an incoming entry
        // has the same ID, in which case the incoming entry wins.
        for (const notification of state.notifications) {
          map.set(notification.id, notification);
        }

        for (const notification of notifications) {
          map.set(notification.id, notification);
        }

        return {
          notifications: Array.from(map.values()),
          lastUpdatedAt: Date.now(),
          error: null,
        };
      });
    },

    updateNotification: (notificationId, updates) => {
      set((state) => ({
        notifications: state.notifications.map((notification) =>
          notification.id === notificationId
            ? {
                ...notification,
                ...updates,
                // A notification's identity and application scope
                // must not be changed through a generic update.
                id: notification.id,
                applicationId: notification.applicationId,
              }
            : notification,
        ),
        lastUpdatedAt: Date.now(),
      }));
    },

    markAsRead: (notificationId) => {
      set((state) => ({
        notifications: state.notifications.map((notification) =>
          notification.id === notificationId
            ? {
                ...notification,
                isRead: true,
                readAt: new Date(),
              }
            : notification,
        ),
        lastUpdatedAt: Date.now(),
      }));
    },

    markAsUnread: (notificationId) => {
      set((state) => ({
        notifications: state.notifications.map((notification) =>
          notification.id === notificationId
            ? {
                ...notification,
                isRead: false,
                readAt: null,
              }
            : notification,
        ),
        lastUpdatedAt: Date.now(),
      }));
    },

    markAllAsRead: (applicationId) => {
      const readAt = new Date();

      set((state) => ({
        notifications: state.notifications.map((notification) => {
          if (
            applicationId &&
            notification.applicationId !== applicationId
          ) {
            return notification;
          }

          return {
            ...notification,
            isRead: true,
            readAt: notification.isRead
              ? notification.readAt
              : readAt,
          };
        }),
        lastUpdatedAt: Date.now(),
      }));
    },

    removeNotification: (notificationId) => {
      set((state) => ({
        notifications: state.notifications.filter(
          (notification) => notification.id !== notificationId,
        ),
        lastUpdatedAt: Date.now(),
      }));
    },

    clearNotifications: (applicationId) => {
      set((state) => ({
        notifications: applicationId
          ? state.notifications.filter(
              (notification) =>
                notification.applicationId !== applicationId,
            )
          : [],
        lastUpdatedAt: Date.now(),
      }));
    },

    setFilter: (filter) => {
      set({ filter });
    },

    setLoading: (value) => {
      set({ isLoading: value });
    },

    setError: (error) => {
      set({ error });
    },

    reset: () => {
      set({ ...INITIAL_STATE });
    },

    getUnreadCount: (applicationId) => {
      return get().notifications.filter(
        (notification) =>
          !notification.isRead &&
          belongsToApplication(notification, applicationId),
      ).length;
    },

    getFilteredNotifications: (applicationId) => {
      const { notifications, filter } = get();

      return notifications.filter(
        (notification) =>
          belongsToApplication(notification, applicationId) &&
          matchesNotificationFilter(notification, filter),
      );
    },
  }),
);

/**
 * Clears notifications when switching accounts or vendor applications.
 */
export function resetNotificationStore(): void {
  useNotificationStore.getState().reset();
}

/**
 * Returns the unread count for the selected vendor application.
 */
export function getVendorUnreadNotificationCount(
  applicationId?: string,
): number {
  return useNotificationStore
    .getState()
    .getUnreadCount(applicationId);
}
