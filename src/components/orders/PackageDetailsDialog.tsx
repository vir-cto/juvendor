"use client";

import { useState } from "react";
import { ui } from "@/lib/ui/pageStyles";

type Details = { weightGrams: number; lengthCm: number; widthCm: number; heightCm: number };

export default function PackageDetailsDialog({
  orderNumber,
  busy,
  onCancel,
  onConfirm,
}: {
  orderNumber: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: (details: Details) => void;
}) {
  const [kg, setKg] = useState("");
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [error, setError] = useState("");

  function submit() {
    const weightGrams = Math.round(Number(kg) * 1000);
    const dims = [Number(length), Number(width), Number(height)];

    if (!Number.isFinite(weightGrams) || weightGrams < 1 || weightGrams > 30_000) {
      return setError("Enter a weight between 0.001 and 30 kg.");
    }
    if (dims.some((d) => !Number.isFinite(d) || d < 1 || d > 200)) {
      return setError("Enter length, width and height between 1 and 200 cm.");
    }

    onConfirm({ weightGrams, lengthCm: dims[0], widthCm: dims[1], heightCm: dims[2] });
  }

  return (
    <div style={ui.backdrop} onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onCancel(); }}>
      <div style={ui.modal} role="dialog" aria-modal="true">
        <h2 style={{ margin: 0, fontSize: 18 }}>Parcel details for {orderNumber}</h2>
        <p style={{ ...ui.muted, margin: 0 }}>The courier needs these to book the pickup. Measure the packed parcel.</p>
        {error && <div style={ui.error}>{error}</div>}

        <label style={ui.label}>
          Weight (kg)
          <input style={ui.input} type="number" min="0.001" step="0.01" value={kg} onChange={(e) => setKg(e.target.value)} />
        </label>

        <div style={{ display: "flex", gap: 10 }}>
          {[
            ["Length (cm)", length, setLength],
            ["Width (cm)", width, setWidth],
            ["Height (cm)", height, setHeight],
          ].map(([label, value, setter]) => (
            <label key={label as string} style={{ ...ui.label, flex: 1 }}>
              {label as string}
              <input
                style={ui.input}
                type="number"
                min="1"
                step="1"
                value={value as string}
                onChange={(e) => (setter as (v: string) => void)(e.target.value)}
              />
            </label>
          ))}
        </div>

        <div style={ui.actions}>
          <button style={ui.primary} disabled={busy} onClick={submit}>
            {busy ? "Saving..." : "Mark ready for pickup"}
          </button>
          <button style={ui.secondary} disabled={busy} onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </div>
  );
}