"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { vendorApi } from "@/lib/client/vendorApi";
import { ui } from "@/lib/ui/pageStyles";

type Props = {
  user: { getIdToken: () => Promise<string> } | null;
  applicationId?: string | null;
};

const clock = (value: unknown) =>
  value instanceof Timestamp
    ? value.toDate().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
    : "";

export default function StorePauseCard({ user, applicationId }: Props) {
  const [pausedUntil, setPausedUntil] = useState("");
  const [busyUntil, setBusyUntil] = useState("");
  const [busyExtra, setBusyExtra] = useState(0);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!applicationId) return;

    return onSnapshot(doc(db, "vendors", applicationId), (snap) => {
      const d = snap.data();
      const now = Date.now();
      const paused = d?.storePausedUntil instanceof Timestamp && d.storePausedUntil.toMillis() > now;
      const busy = d?.busyUntil instanceof Timestamp && d.busyUntil.toMillis() > now;

      setPausedUntil(paused ? clock(d?.storePausedUntil) : "");
      setBusyUntil(busy ? clock(d?.busyUntil) : "");
      setBusyExtra(busy ? Number(d?.busyExtraMinutes ?? 0) : 0);
    });
  }, [applicationId]);

  async function send(payload: Record<string, unknown>) {
    if (!user || !applicationId) return;
    setWorking(true);
    setError("");
    try {
      await vendorApi(user, "/api/vendors/store-pause", { applicationId, ...payload });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update your store.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <section style={ui.card}>
      <h2 style={ui.h2}>Need a break or too busy?</h2>
      {error && <div style={ui.error}>{error}</div>}

      <div style={{ marginBottom: 16 }}>
        <strong style={{ fontSize: 13 }}>Pause orders</strong>
        {pausedUntil ? (
          <div style={ui.row}>
            <span>Paused until {pausedUntil}. Your store reopens by itself.</span>
            <button style={ui.primary} disabled={working} onClick={() => void send({ action: "RESUME" })}>Reopen now</button>
          </div>
        ) : (
          <div style={{ ...ui.actions, marginTop: 8 }}>
            {[15, 30, 60, 120, 240].map((minutes) => (
              <button key={minutes} style={ui.secondary} disabled={working} onClick={() => void send({ action: "PAUSE", minutes })}>
                {minutes < 60 ? `${minutes} min` : `${minutes / 60} hr`}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <strong style={{ fontSize: 13 }}>Busy mode</strong>
        <div style={ui.muted}>Customers see a longer preparation time while you are busy. Orders keep coming.</div>
        {busyUntil ? (
          <div style={ui.row}>
            <span>+{busyExtra} min until {busyUntil}</span>
            <button style={ui.secondary} disabled={working} onClick={() => void send({ action: "BUSY_OFF" })}>Turn off</button>
          </div>
        ) : (
          <div style={{ ...ui.actions, marginTop: 8 }}>
            {[10, 20].map((extra) => (
              <button
                key={extra}
                style={ui.secondary}
                disabled={working}
                onClick={() => void send({ action: "BUSY", extraMinutes: extra, minutes: 60 })}
              >
                +{extra} min for 1 hr
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}