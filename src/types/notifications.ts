
export type VendorNotificationType =
  | "ORDER"
  | "BOOKING"
  | "PAYMENT"
  | "SETTLEMENT"
  | "REVIEW"
  | "ACCOUNT"
  | "DOCUMENT"
  | "SUPPORT"
  | "PAYOUT_STATUS"
  | "SYSTEM";

export type NotificationReadStatus = "READ" | "UNREAD";

export type NotificationChannel =
  | "IN_APP"
  | "PUSH"
  | "EMAIL"
  | "SMS";

export type NotificationPriority =
  | "LOW"
  | "NORMAL"
  | "HIGH"
  | "URGENT";

export interface VendorNotification {
  id: string;
  applicationId: string;
  ownerUid?: string;

  title: string;
  message: string;
  type: VendorNotificationType;
  priority?: NotificationPriority;

  isRead: boolean;
  readAt?: unknown;

  actionUrl?: string;
  resourceId?: string;
  resourceType?: string;

  metadata?: Record<
    string,
    string | number | boolean | null
  >;

  createdAt?: unknown;
  expiresAt?: unknown;
}

export interface NotificationPreferences {
  applicationId: string;
  ownerUid: string;

  orderAlerts: boolean;
  bookingAlerts: boolean;
  paymentAlerts: boolean;
  settlementAlerts: boolean;
  reviewAlerts: boolean;
  accountAlerts: boolean;

  pushEnabled: boolean;
  emailEnabled: boolean;
  soundEnabled: boolean;

  updatedAt?: unknown;
}

export interface UpdateNotificationPreferencesInput {
  orderAlerts?: boolean;
  bookingAlerts?: boolean;
  paymentAlerts?: boolean;
  settlementAlerts?: boolean;
  reviewAlerts?: boolean;
  accountAlerts?: boolean;

  pushEnabled?: boolean;
  emailEnabled?: boolean;
  soundEnabled?: boolean;
}

export interface NotificationListFilters {
  applicationId: string;
  type?: VendorNotificationType;
  readStatus?: NotificationReadStatus;
  limit?: number;
  cursor?: string;
}

export interface NotificationListResult {
  notifications: VendorNotification[];
  unreadCount: number;
  nextCursor?: string;
  hasMore: boolean;
}

export interface MarkNotificationReadRequest {
  applicationId: string;
  notificationId: string;
}

export interface MarkAllNotificationsReadRequest {
  applicationId: string;
}

export interface NotificationActionResponse {
  success: boolean;
  message?: string;
}

export interface PushNotificationPayload {
  title: string;
  body: string;
  notificationType?: VendorNotificationType;
  applicationId?: string;
  resourceId?: string;
  resourceType?: string;
  actionUrl?: string;
}

export const DEFAULT_NOTIFICATION_PREFERENCES: Omit<
  NotificationPreferences,
  "applicationId" | "ownerUid" | "updatedAt"
> = {
  orderAlerts: true,
  bookingAlerts: true,
  paymentAlerts: true,
  settlementAlerts: true,
  reviewAlerts: true,
  accountAlerts: true,

  pushEnabled: true,
  emailEnabled: true,
  soundEnabled: true,
};

export function isVendorNotificationType(
  value: unknown,
): value is VendorNotificationType {
  return (
    typeof value === "string" &&
    [
      "ORDER",
      "BOOKING",
      "PAYMENT",
      "SETTLEMENT",
      "REVIEW",
      "ACCOUNT",
      "DOCUMENT",
      "SUPPORT",
      "SYSTEM",
    ].includes(value)
  );
}
