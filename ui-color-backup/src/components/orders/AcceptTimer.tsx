"use client";

import { useEffect, useState } from "react";

const WINDOW_SECONDS = Number(process.env.NEXT_PUBLIC_ORDER_ACCEPT_SECONDS ?? 180);

function toMillis(value: unknown): number {
  if (
    value &&
    typeof value === "object" &&
    "toMillis" in value &&
    typeof (value as { toMillis: () => number }).toMillis === "function"
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }

  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value).getTime();
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

export default function AcceptTimer({
  createdAt,
  status,
}: {
  createdAt: unknown;
  status: string;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (status !== "PLACED" && status !== "PAID") return null;

  const start = toMillis(createdAt);

  if (!start) return null;

  const left = Math.max(0, WINDOW_SECONDS - Math.floor((now - start) / 1000));
  const minutes = Math.floor(left / 60);
  const seconds = String(left % 60).padStart(2, "0");

  return (
    <div
      style={{
        marginTop: 6,
        fontSize: 11,
        fontWeight: 700,
        color: left <= 30 ? "#dc2626" : "#c2410c",
      }}
    >
      {left > 0 ? `Accept within ${minutes}:${seconds}` : "Accept time is over"}
    </div>
  );
}