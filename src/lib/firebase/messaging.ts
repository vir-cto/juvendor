"use client";

import {
  getMessaging,
  getToken,
  isSupported,
  onMessage,
  type MessagePayload,
  type Messaging,
  type Unsubscribe,
} from "firebase/messaging";
import { app } from "@/lib/firebase/config";

export type MessagingResult = {
  supported: boolean;
  permission: NotificationPermission | "unsupported";
  token: string | null;
  message: string;
};

let messagingInstance: Messaging | null = null;
let supportCheck: Promise<boolean> | null = null;

/**
 * Checks whether Firebase Cloud Messaging is supported by this browser.
 */
export async function isMessagingSupported(): Promise<boolean> {
  if (typeof window === "undefined") return false;

  if (!("Notification" in window)) return false;
  if (!("serviceWorker" in navigator)) return false;

  if (!supportCheck) {
    supportCheck = isSupported().catch(() => false);
  }

  return supportCheck;
}

/**
 * Returns the Firebase Messaging instance when supported.
 * This function must only be used in the browser.
 */
export async function getFirebaseMessaging(): Promise<Messaging | null> {
  const supported = await isMessagingSupported();

  if (!supported) return null;

  if (!messagingInstance) {
    messagingInstance = getMessaging(app);
  }

  return messagingInstance;
}

/**
 * Requests browser notification permission.
 * Call this from a user action, such as clicking an Enable Notifications
 * button, rather than automatically on page load.
 */
export async function requestNotificationPermission(): Promise<
  NotificationPermission | "unsupported"
> {
  const supported = await isMessagingSupported();

  if (!supported) return "unsupported";

  if (Notification.permission === "granted") {
    return "granted";
  }

  if (Notification.permission === "denied") {
    return "denied";
  }

  return Notification.requestPermission();
}

/**
 * Retrieves an FCM registration token.
 *
 * Requirements:
 * - Browser notification permission must be granted.
 * - NEXT_PUBLIC_FIREBASE_VAPID_KEY must be configured.
 * - A Firebase Messaging service worker should be available at
 *   /firebase-messaging-sw.js in the public directory.
 *
 * The returned token should be sent to an authenticated backend endpoint
 * for storage against the current vendor/user. Do not trust a client-provided
 * token as proof of vendor identity.
 */
export async function getFirebaseMessagingToken(): Promise<string | null> {
  const supported = await isMessagingSupported();

  if (!supported) return null;

  if (Notification.permission !== "granted") {
    throw new Error(
      "Notification permission has not been granted. Enable notifications first.",
    );
  }

  const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;

  if (!vapidKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_FIREBASE_VAPID_KEY in your environment configuration.",
    );
  }

  const messaging = await getFirebaseMessaging();

  if (!messaging) return null;

  let serviceWorkerRegistration: ServiceWorkerRegistration | undefined;

  try {
    // Reuse an existing registration when available.
    serviceWorkerRegistration = await navigator.serviceWorker.getRegistration(
      "/",
    );

    if (!serviceWorkerRegistration) {
      serviceWorkerRegistration = await navigator.serviceWorker.register(
        "/firebase-messaging-sw.js",
      );
    }
  } catch (error) {
    throw new Error(
      `Unable to register the Firebase messaging service worker: ${
        error instanceof Error ? error.message : "Unknown error"
      }`,
    );
  }

  return getToken(messaging, {
    vapidKey,
    serviceWorkerRegistration,
  });
}

/**
 * Subscribes to foreground FCM messages.
 * Returns an unsubscribe function for use in a React effect cleanup.
 */
export async function subscribeToForegroundMessages(
  callback: (payload: MessagePayload) => void,
): Promise<Unsubscribe> {
  const messaging = await getFirebaseMessaging();

  if (!messaging) {
    throw new Error("Firebase Cloud Messaging is not supported here.");
  }

  return onMessage(messaging, callback);
}

/**
 * Requests permission and obtains a token in one call.
 */
export async function enableFirebaseNotifications(): Promise<MessagingResult> {
  const supported = await isMessagingSupported();

  if (!supported) {
    return {
      supported: false,
      permission: "unsupported",
      token: null,
      message: "This browser does not support Firebase notifications.",
    };
  }

  const permission = await requestNotificationPermission();

  if (permission !== "granted") {
    return {
      supported: true,
      permission,
      token: null,
      message:
        permission === "denied"
          ? "Notifications are blocked in your browser settings."
          : "Notification permission was not granted.",
    };
  }

  const token = await getFirebaseMessagingToken();

  return {
    supported: true,
    permission,
    token,
    message: token
      ? "Notifications are enabled for this browser."
      : "Unable to retrieve a notification token.",
  };
}

/**
 * Returns the current browser notification permission without prompting.
 */
export function getNotificationPermission():
  | NotificationPermission
  | "unsupported" {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }

  return Notification.permission;
}