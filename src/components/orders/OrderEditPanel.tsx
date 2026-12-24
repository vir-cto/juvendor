"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { vendorApi } from "@/lib/client/vendorApi";
import { ui } from "@/lib/ui/pageStyles";

type Props = {
  user: { getIdToken: () => Promise<string> } | null;
  applicationId?: string | null;
  orderId: string;
  moduleId: string;
};

type Line = { name: string; quantity: number; unavailable: boolean };

export default function OrderEditPanel({ user, applicationId, orderId, moduleId }: Props) {
  const [status, setStatus] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [prep, setPrep] = useState(0);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return onSnapshot(doc(db, "vendor_orders", orderId), (snap) => {
      const d = snap.data();
      if (!d) return;

      setStatus(String(d.orderStatus ?? d.status ?? "").toUpperCase());
      setPrep(Number(d.prepTimeMinutes ?? 0));

      const raw = (Array.isArray(d.items) ? d.items : Array.isArray(d.orderItems) ? d.orderItems : []) as Record<string, unknown>[];
      setLines(
        raw.map((item) => ({
          name: String(item.name ?? item.productName ?? "Item"),
          quantity: Number(item.quantity ?? 1),
          unavailable: item.unavailable === true,
        }))
      );
    });
  }, [orderId]);

  const canEdit = ["PLACED", "PAID", "ACCEPTED", "PREPARING"].includes(status);
  const canExtend = moduleId === "FOOD" && ["ACCEPTED", "PREPARING"].includes(status) && prep > 0;

  if (!canEdit) return null;

  async function call(path: string, payload: Record<string, unknown>) {
    if (!user || !applicationId) return;
    setWorking(true);
    setError("");
    try {
      await vendorApi(user, path, { applicationId, orderId, ...payload });
    } catch (err) {
      setError(err instanceof Error ? err.message : "The change failed.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <section style={{ ...ui.card, margin: "0 0 16px" }}>
      <h2 style={ui.h2}>Edit this order</h2>
      {error && <div style={ui.error}>{error}</div>}

      {canExtend && (
        <div style={{ marginBottom: 14 }}>
          <strong style={{ fontSize: 13 }}>Need more time? ({prep} min now)</strong>
          <div style={{ ...ui.actions, marginTop: 8 }}>
            {[5, 10, 15].map((m) => (
              <button key={m} style={ui.secondary} disabled={working} onClick={() => void call("/api/vendors/orders/extend-prep", { addMinutes: m })}>
                +{m} min
              </button>
            ))}
          </div>
        </div>
      )}

      <strong style={{ fontSize: 13 }}>An item ran out?</strong>
      {lines.map((line, index) => (
        <div key={`${line.name}-${index}`} style={ui.row}>
          <span style={{ textDecoration: line.unavailable ? "line-through" : "none", color: line.unavailable ? "#888" : undefined }}>
            {line.name} × {line.quantity}
          </span>
          {line.unavailable ? (
            <span style={{ ...ui.badge, ...ui.bad }}>Unavailable</span>
          ) : (
            <button
              style={ui.secondary}
              disabled={working}
              onClick={() => {
                if (window.confirm(`Remove "${line.name}" from this order? The customer will be told.`)) {
                  void call("/api/vendors/orders/item-unavailable", { itemIndex: index, reason: `${line.name} is unavailable` });
                }
              }}
            >
              Mark unavailable
            </button>
          )}
        </div>
      ))}
      <div style={ui.muted}>
        If the customer already paid, our support team refunds the removed items. If every item is unavailable, reject or
        cancel the order.
      </div>
    </section>
  );
}