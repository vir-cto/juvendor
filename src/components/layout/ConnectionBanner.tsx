"use client";

import { useEffect, useRef, useState } from "react";
import { waitForPendingWrites } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

type Phase = "idle" | "offline" | "syncing" | "synced";

const COPY: Record<Exclude<Phase, "idle">, { text: string; bg: string; fg: string }> = {
  offline: {
    text: "You are offline. Orders and changes will update when the connection returns.",
    bg: "#fee2e2",
    fg: "#991b1b",
  },
  syncing: { text: "Back online. Syncing your changes...", bg: "#fef3c7", fg: "#92400e" },
  synced: { text: "All changes are synced.", bg: "#dcfce7", fg: "#166534" },
};

export default function ConnectionBanner() {
  const online = useOnlineStatus();
  const [phase, setPhase] = useState<Phase>("idle");
  const wasOffline = useRef(false);

  useEffect(() => {
    if (!online) {
      wasOffline.current = true;
      setPhase("offline");
      return;
    }
    if (!wasOffline.current) return;

    let cancelled = false;
    let hideTimer: number | undefined;
    setPhase("syncing");

    waitForPendingWrites(db)
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return;
        wasOffline.current = false;
        setPhase("synced");
        hideTimer = window.setTimeout(() => setPhase("idle"), 3000);
      });

    return () => {
      cancelled = true;
      if (hideTimer) window.clearTimeout(hideTimer);
    };
  }, [online]);

  if (phase === "idle") return null;
  const { text, bg, fg } = COPY[phase];

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        padding: "8px 14px",
        background: bg,
        color: fg,
        textAlign: "center",
        fontSize: 12,
        fontWeight: 700,
      }}
    >
      {text}
    </div>
  );
}