"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { FirebaseMessaging } from "@capacitor-firebase/messaging";
import { useAuth } from "@/components/providers/AuthProvider";
import { useAudio } from "@/components/providers/AudioProvider";
import { isNativeApp } from "@/lib/native/phoneAuth";

export default function NativePush() {
  const { user } = useAuth();
  const { playNotificationSound } = useAudio();
  const router = useRouter();

  useEffect(() => {
    if (!user || !isNativeApp()) return;

    let cancelled = false;
    const handles: Array<{ remove: () => Promise<void> }> = [];

    async function register(token: string) {
      const idToken = await user!.getIdToken();
      await fetch(`${window.location.origin}/api/vendors/fcm-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ token, platform: "android" }),
      });
    }

    async function setup() {
      await FirebaseMessaging.createChannel({
        id: "orders",
        name: "New orders and bookings",
        description: "Alerts for new orders, bookings and important updates",
        importance: 5,
        visibility: 1,
        vibration: true,
      }).catch(() => undefined);

      const permission = await FirebaseMessaging.requestPermissions();
      if (permission.receive !== "granted" || cancelled) return;

      const { token } = await FirebaseMessaging.getToken();
      await register(token);

      handles.push(
        await FirebaseMessaging.addListener("tokenReceived", ({ token: next }) => {
          void register(next).catch(() => undefined);
        })
      );

      handles.push(
        await FirebaseMessaging.addListener("notificationReceived", () => {
          void playNotificationSound();
        })
      );

      handles.push(
        await FirebaseMessaging.addListener("notificationActionPerformed", (event) => {
          const data = (event.notification.data ?? {}) as Record<string, unknown>;

          if (data.type === "NEW_ORDER" && typeof data.orderId === "string") {
            router.push(`/orders/${encodeURIComponent(data.orderId)}`);
          } else if (data.type === "NEW_BOOKING" && typeof data.bookingId === "string") {
            router.push(`/bookings/${encodeURIComponent(data.bookingId)}`);
          } else if (data.type === "EXPIRY_ALERT") {
            router.push("/pharmacy/medicines");
          } else {
            router.push("/orders/live");
          }
        })
      );
    }

    void setup().catch((error) => console.error("Native push setup failed:", error));

    return () => {
      cancelled = true;
      handles.forEach((handle) => void handle.remove());
    };
  }, [user, router, playNotificationSound]);

  return null;
}