"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";

import { db } from "@/lib/firebase/config";
import { useAudio } from "@/components/providers/AudioProvider";
import { useFCM } from "@/components/providers/FCMProvider";
import { useOrderTerminalStore } from "@/store/orderTerminalStore";

const ORDER_MODULES = new Set(["FOOD", "MART", "PHARMACY", "SHOPPING"]);
const BOOKING_MODULES = new Set(["STAY", "HOME_SERVICES"]);
const NEW_STATUSES = new Set(["PLACED", "PAID", "PENDING", "REQUESTED"]);
const REPEAT_MS = 25_000;
const BASE_TITLE = "JUONE Vendor Portal";

type Props = {
  applicationId: string;
  ownerUid: string;
  moduleId: string;
  enabled: boolean;
};

function statusOf(data: Record<string, unknown>, field: string, fallback: string) {
  return String(data[field] ?? data.status ?? fallback)
    .trim()
    .toUpperCase();
}

export default function DashboardRealtime({
  applicationId,
  ownerUid,
  moduleId,
  enabled,
}: Props) {
  const { playNotificationSound, audioBlocked, soundEnabled } = useAudio();
  const { permission, supported, requestPermission } = useFCM();
  const pendingCount = useOrderTerminalStore((state) => state.pendingCount);
  const setPendingCount = useOrderTerminalStore((state) => state.setPendingCount);
  const markAlerted = useOrderTerminalStore((state) => state.markAlerted);
  const [pushDismissed, setPushDismissed] = useState(false);
  const [pushError, setPushError] = useState("");

  const playRef = useRef(playNotificationSound);
  const pendingRef = useRef(0);
  const isOrders = ORDER_MODULES.has(moduleId);
  const isBookings = BOOKING_MODULES.has(moduleId);

  useEffect(() => {
    playRef.current = playNotificationSound;
  }, [playNotificationSound]);

  useEffect(() => {
    pendingRef.current = pendingCount;
  }, [pendingCount]);

  useEffect(() => {
    if (!enabled || !applicationId || !ownerUid || (!isOrders && !isBookings)) {
      setPendingCount(0);
      return;
    }

    const source = isOrders ? "vendor_orders" : "bookings";
    const statusField = isOrders ? "orderStatus" : "bookingStatus";
    const fallback = isOrders ? "PLACED" : "REQUESTED";
    let firstSnapshot = true;

    const unsubscribe = onSnapshot(
      query(
        collection(db, source),
        where("applicationId", "==", applicationId),
        where("ownerUid", "==", ownerUid),
      ),
      (snapshot) => {
        const waiting = snapshot.docs.filter((item) =>
          NEW_STATUSES.has(statusOf(item.data(), statusField, fallback)),
        ).length;

        setPendingCount(waiting);

        // The first snapshot is existing data. Only later arrivals ring immediately.
        if (!firstSnapshot) {
          const arrived = snapshot.docChanges().some(
            (change) =>
              change.type === "added" &&
              !change.doc.metadata.hasPendingWrites &&
              NEW_STATUSES.has(statusOf(change.doc.data(), statusField, fallback)),
          );

          if (arrived) {
            playRef.current(isOrders ? "order" : "notification");
            markAlerted();
          }
        }

        firstSnapshot = false;
      },
      (error) => {
        console.error("Live alert listener failed:", error);
      },
    );

    return () => {
      unsubscribe();
      setPendingCount(0);
    };
  }, [enabled, applicationId, ownerUid, isOrders, isBookings, setPendingCount, markAlerted]);

  // Keep ringing while something is still waiting for the vendor.
  useEffect(() => {
    if (!enabled) return;

    const timer = window.setInterval(() => {
      if (pendingRef.current > 0) {
        playRef.current(isOrders ? "order" : "notification");
      }
    }, REPEAT_MS);

    return () => window.clearInterval(timer);
  }, [enabled, isOrders]);

  useEffect(() => {
    if (!enabled) return;

    document.title =
      pendingCount > 0 ? `(${pendingCount}) New alert - ${BASE_TITLE}` : BASE_TITLE;

    return () => {
      document.title = BASE_TITLE;
    };
  }, [enabled, pendingCount]);

  async function enablePush() {
    setPushError("");

    try {
      await requestPermission();
      setPushDismissed(true);
    } catch (error) {
      setPushError(
        error instanceof Error ? error.message : "Could not enable notifications.",
      );
    }
  }

  if (!enabled || (!isOrders && !isBookings)) return null;

  const href = isOrders
    ? "/orders/live"
    : moduleId === "STAY"
      ? "/stay/bookings"
      : "/home-services/appointments";
  const noun = isOrders ? "order" : "booking request";
  const showPush = supported && permission === "default" && !pushDismissed;

  const box: React.CSSProperties = {
    position: "fixed",
    right: 16,
    bottom: 16,
    zIndex: 60,
    display: "flex",
    flexDirection: "column",
    gap: 8,
    maxWidth: "min(360px, calc(100vw - 32px))",
    fontFamily: "Arial, Helvetica, sans-serif",
  };

  const card: React.CSSProperties = {
    padding: "12px 14px",
    borderRadius: 12,
    boxShadow: "0 10px 30px rgba(0,0,0,0.18)",
    fontSize: 13,
  };

  return (
    <div style={box} aria-live="polite">
      {pendingCount > 0 ? (
        <Link
          href={href}
          style={{
            ...card,
            background: "#F47B20",
            color: "#ffffff",
            textDecoration: "none",
            fontWeight: 700,
          }}
        >
          {pendingCount} new {noun}
          {pendingCount === 1 ? "" : "s"} waiting. Tap to open.
        </Link>
      ) : null}

      {pendingCount > 0 && soundEnabled && audioBlocked ? (
        <div style={{ ...card, background: "#FFFAF6", color: "#9a3412" }}>
          Your browser is blocking the alert sound. Click anywhere on the page once to allow it.
        </div>
      ) : null}

      {showPush ? (
        <div style={{ ...card, background: "#ffffff", color: "#242424", border: "1px solid #F0E5DC" }}>
          <div style={{ marginBottom: 8 }}>
            Turn on push alerts so you do not miss a {noun} when this tab is closed.
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              onClick={() => void enablePush()}
              style={{ border: 0, borderRadius: 8, padding: "8px 12px", background: "#F47B20", color: "#fff", fontWeight: 700, cursor: "pointer" }}
            >
              Enable alerts
            </button>
            <button
              type="button"
              onClick={() => setPushDismissed(true)}
              style={{ border: 0, borderRadius: 8, padding: "8px 12px", background: "#FFF8F2", color: "#444444", cursor: "pointer" }}
            >
              Not now
            </button>
          </div>
          {pushError ? (
            <div style={{ marginTop: 8, color: "#dc2626" }}>{pushError}</div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}