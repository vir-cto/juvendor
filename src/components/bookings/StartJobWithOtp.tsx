"use client";

import { useState } from "react";

export default function StartJobWithOtp({ busy, onStart }: { busy: boolean; onStart: (otp: string) => void }) {
  const [otp, setOtp] = useState("");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 280 }}>
      <label style={{ fontSize: 12, fontWeight: 700, display: "flex", flexDirection: "column", gap: 6 }}>
        Customer OTP (4 digits)
        <input
          value={otp}
          inputMode="numeric"
          maxLength={6}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          style={{ padding: 10, border: "1px solid #E8DDD4", borderRadius: 9, fontSize: 14, letterSpacing: 4 }}
        />
      </label>
      <button
        type="button"
        disabled={busy || otp.length < 4}
        onClick={() => onStart(otp)}
        style={{ border: 0, borderRadius: 9, background: "#F07818", color: "#fff", padding: "11px 14px", fontWeight: 800, cursor: "pointer", opacity: busy || otp.length < 4 ? 0.6 : 1 }}
      >
        {busy ? "Processing..." : "Start job"}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => onStart("")}
        style={{ border: 0, background: "none", color: "#B9580B", fontSize: 11, cursor: "pointer", textAlign: "left" }}
      >
        Older booking with no OTP? Start without one
      </button>
    </div>
  );
}