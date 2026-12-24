"use client";

import { useState } from "react";

type Props = {
  mode: "accept" | "reject";
  orderNumber: string;
  requirePrepTime: boolean;
  busy: boolean;
  onCancel: () => void;
  onConfirm: (value: { prepTimeMinutes?: number; reason?: string }) => void;
};

const PREP_OPTIONS = [10, 15, 20, 30, 45, 60];
const REJECT_REASONS = [
  "Item out of stock",
  "Too busy right now",
  "Store is closing soon",
  "Cannot fulfil this order",
  "Other",
];

export default function OrderDecisionDialog({
  mode,
  orderNumber,
  requirePrepTime,
  busy,
  onCancel,
  onConfirm,
}: Props) {
  const [prep, setPrep] = useState<number | null>(requirePrepTime ? 20 : null);
  const [reason, setReason] = useState("");
  const [other, setOther] = useState("");

  const finalReason = reason === "Other" ? other.trim() : reason;
  const canConfirm =
    mode === "accept" ? !requirePrepTime || prep !== null : finalReason.length > 0;

  const chip = (active: boolean): React.CSSProperties => ({
    padding: "8px 12px",
    borderRadius: 999,
    fontSize: 12,
    cursor: "pointer",
    border: `1px solid ${active ? "#F47B20" : "#E8DDD4"}`,
    background: active ? "#FFF1E4" : "#fff",
    color: active ? "#D96510" : "#444444",
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{ position: "fixed", inset: 0, zIndex: 200, display: "grid", placeItems: "center", background: "rgba(41,37,36,.45)", padding: 16 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel();
      }}
    >
      <div style={{ width: "100%", maxWidth: 420, background: "#fff", borderRadius: 16, padding: 22 }}>
        <h3 style={{ margin: "0 0 6px", fontSize: 17 }}>
          {mode === "accept" ? `Accept order ${orderNumber}` : `Reject order ${orderNumber}`}
        </h3>

        {mode === "accept" ? (
          <>
            <p style={{ margin: "0 0 12px", fontSize: 12, color: "#666666" }}>
              {requirePrepTime ? "How long will it take to prepare?" : "Estimated packing time (optional)"}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {PREP_OPTIONS.map((minutes) => (
                <button key={minutes} type="button" style={chip(prep === minutes)}
                  onClick={() => setPrep(prep === minutes && !requirePrepTime ? null : minutes)}>
                  {minutes} min
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p style={{ margin: "0 0 12px", fontSize: 12, color: "#666666" }}>
              The customer is told why. Choose the closest reason.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {REJECT_REASONS.map((item) => (
                <button key={item} type="button" style={chip(reason === item)} onClick={() => setReason(item)}>
                  {item}
                </button>
              ))}
            </div>
            {reason === "Other" && (
              <input value={other} onChange={(e) => setOther(e.target.value)} maxLength={200}
                placeholder="Tell us why" style={{ width: "100%", marginTop: 10, padding: 10, border: "1px solid #E8DDD4", borderRadius: 8, boxSizing: "border-box" }} />
            )}
          </>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
          <button type="button" onClick={onCancel} disabled={busy}
            style={{ padding: "10px 14px", border: "1px solid #E8DDD4", borderRadius: 9, background: "#fff", cursor: "pointer" }}>
            Cancel
          </button>
          <button type="button" disabled={busy || !canConfirm}
            onClick={() => onConfirm(mode === "accept" ? (prep ? { prepTimeMinutes: prep } : {}) : { reason: finalReason })}
            style={{ padding: "10px 16px", border: 0, borderRadius: 9, color: "#fff", cursor: "pointer", opacity: busy || !canConfirm ? 0.55 : 1,
              background: mode === "accept" ? "#F47B20" : "#dc2626" }}>
            {busy ? "Updating..." : mode === "accept" ? "Accept order" : "Reject order"}
          </button>
        </div>
      </div>
    </div>
  );
}