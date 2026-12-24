
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getMessaging,
  getToken,
  isSupported,
  onMessage,
  type MessagePayload,
  type Messaging,
} from "firebase/messaging";

import { app } from "@/lib/firebase/config";
import { useAuth } from "@/components/providers/AuthProvider";
import { useAudio } from "@/components/providers/AudioProvider";

type NotificationPermissionStatus =
  | NotificationPermission
  | "unsupported";

type FCMContextValue = {
  token: string | null;
  permission: NotificationPermissionStatus;
  supported: boolean;
  loading: boolean;
  latestNotification: MessagePayload | null;
  requestPermission: () => Promise<string | null>;
  clearLatestNotification: () => void;
};

const FCMContext = createContext<FCMContextValue | undefined>(undefined);

type FCMProviderProps = {
  children: ReactNode;
};

const VAPID_KEY = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;

export function FCMProvider({ children }: FCMProviderProps) {
  const { user, loading: authLoading } = useAuth();
  const { playNotificationSound } = useAudio();

  const [token, setToken] = useState<string | null>(null);
  const [permission, setPermission] =
    useState<NotificationPermissionStatus>("default");
  const [supported, setSupported] = useState(false);
  const [loading, setLoading] = useState(true);
  const [latestNotification, setLatestNotification] =
    useState<MessagePayload | null>(null);

  const registerTokenOnServer = useCallback(
    async (fcmToken: string): Promise<void> => {
      if (!user) {
        throw new Error("Sign in before registering push notifications.");
      }

      const { doc, serverTimestamp, setDoc } = await import("firebase/firestore");
      const { db } = await import("@/lib/firebase/config");
      await setDoc(
        doc(db, "vendor_fcm_tokens", user.uid),
        {
          ownerUid: user.uid,
          token: fcmToken,
          platform: "web",
          enabled: true,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    },
    [user]
  );

  const requestPermission = useCallback(async () => {
    if (!user) {
      throw new Error("Please sign in before enabling notifications.");
    }

    if (typeof window === "undefined" || !("Notification" in window)) {
      setSupported(false);
      setPermission("unsupported");
      return null;
    }

    if (!VAPID_KEY) {
      throw new Error(
        "Missing NEXT_PUBLIC_FIREBASE_VAPID_KEY in your environment."
      );
    }

    const browserSupported = await isSupported().catch(() => false);

    if (!browserSupported) {
      setSupported(false);
      setPermission("unsupported");
      return null;
    }

    setSupported(true);

    const permissionResult = await Notification.requestPermission();
    setPermission(permissionResult);

    if (permissionResult !== "granted") {
      return null;
    }

    const messaging: Messaging = getMessaging(app);

    const registration = await navigator.serviceWorker.register(
      "/firebase-messaging-sw.js"
    );

    const fcmToken = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: registration,
    });

    if (!fcmToken) {
      throw new Error("Firebase did not return a notification token.");
    }

    await registerTokenOnServer(fcmToken);
    setToken(fcmToken);

    return fcmToken;
  }, [user, registerTokenOnServer]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    if (!("Notification" in window)) {
      setPermission("unsupported");
      setSupported(false);
      setLoading(false);
      return;
    }

    setPermission(Notification.permission);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    async function initializeMessaging() {
      if (authLoading) {
        return;
      }

      setLoading(true);
      setToken(null);

      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const browserSupported = await isSupported().catch(() => false);

        if (cancelled) {
          return;
        }

        setSupported(browserSupported);

        if (!browserSupported || !("Notification" in window)) {
          setPermission("unsupported");
          return;
        }

        setPermission(Notification.permission);

        // Permission is requested from a user action, not automatically.
        if (Notification.permission !== "granted") {
          return;
        }

        if (!VAPID_KEY) {
          console.warn(
            "FCM is not configured: NEXT_PUBLIC_FIREBASE_VAPID_KEY is missing."
          );
          return;
        }

        const messaging = getMessaging(app);

        const registration =
          await navigator.serviceWorker.register(
            "/firebase-messaging-sw.js"
          );

        const fcmToken = await getToken(messaging, {
          vapidKey: VAPID_KEY,
          serviceWorkerRegistration: registration,
        });

        if (cancelled) {
          return;
        }

        if (fcmToken) {
          setToken(fcmToken);

          try {
            await registerTokenOnServer(fcmToken);
          } catch (error) {
            // Keep local FCM initialization separate from API availability.
            console.error("Could not register FCM token on the server:", error);
          }
        }

        unsubscribe = onMessage(messaging, (payload) => {
          if (cancelled) {
            return;
          }

          setLatestNotification(payload);

          const title =
            payload.notification?.title ||
            payload.data?.title ||
            "JUONE Vendor Portal";

          const body =
            payload.notification?.body ||
            payload.data?.body ||
            "You have a new notification.";

          // Foreground notifications are rendered inside the application.
          window.dispatchEvent(
            new CustomEvent("juone:notification", {
              detail: {
                title,
                body,
                data: payload.data ?? {},
                payload,
              },
            })
          );

          const notificationType = payload.data?.type;

          if (
            notificationType === "NEW_ORDER" ||
            notificationType === "ORDER_CREATED"
          ) {
            playNotificationSound("order");
          } else {
            playNotificationSound("notification");
          }
        });
      } catch (error) {
        if (!cancelled) {
          console.error("Firebase Cloud Messaging initialization failed:", error);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void initializeMessaging();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [
    user,
    authLoading,
    registerTokenOnServer,
    playNotificationSound,
  ]);

  const clearLatestNotification = useCallback(() => {
    setLatestNotification(null);
  }, []);

  const value = useMemo<FCMContextValue>(
    () => ({
      token,
      permission,
      supported,
      loading,
      latestNotification,
      requestPermission,
      clearLatestNotification,
    }),
    [
      token,
      permission,
      supported,
      loading,
      latestNotification,
      requestPermission,
      clearLatestNotification,
    ]
  );

  return (
    <FCMContext.Provider value={value}>
      {children}
    </FCMContext.Provider>
  );
}

export function useFCM(): FCMContextValue {
  const context = useContext(FCMContext);

  if (!context) {
    throw new Error("useFCM must be used inside an FCMProvider.");
  }

  return context;
}
