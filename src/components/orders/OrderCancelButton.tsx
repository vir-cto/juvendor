"use client";

import { useState } from "react";
import { vendorApi } from "@/lib/client/vendorApi";
import { ui } from "@/lib/ui/pageStyles";

const REASONS = [
  "Item out of stock",
  "Store closed unexpectedly",
  "Cannot prepare this order in time",
  "Unable to fulfil this order",
  "Other",
];

const CANCELLABLE = ["ACCEPTED", "PREPARING"];
const ORDER_MODULES = ["FOOD", "MART", "PHARMACY", "SHOPPING"];

type Props = {
  user: { getIdToken: () => Promise<string> } | null;
  applicationId?: string | null;
  orderId: string;
  orderNumber: string;
  status: string;
  moduleId: string;
};

export default function OrderCancelButton({ user, applicationId, orderId, orderNumber, status, moduleId }: Props) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [other, setOther] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!CANCELLABLE.includes(status) || !ORDER_MODULES.includes(moduleId)) return null;

  const finalReason = reason === "Other" ? other.trim() : reason;

  async function confirm() {
    if (!user || !applicationId) {
      setError("Your vendor session is unavailable.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      await vendorApi(user, "/api/vendors/orders/cancel", { applicationId, orderId, reason: finalReason });
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to cancel this order.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" style={ui.danger} onClick={() => setOpen(true)}>
        Cancel order
      </button>

      {open && (
        <div style={ui.backdrop} onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) setOpen(false); }}>
          <div style={ui.modal} role="dialog" aria-modal="true">
            <h2 style={{ margin: 0, fontSize: 18 }}>Cancel order {orderNumber}?</h2>
            <p style={{ ...ui.muted, margin: 0 }}>
              The customer will be told the order is cancelled. If they already paid, our support team refunds them.
              Frequent cancellations can affect your store.
            </p>

            {error && <div style={ui.error}>{error}</div>}

            <label style={ui.label}>
              Reason
              <select style={ui.input} value={reason} onChange={(e) => setReason(e.target.value)}>
                {REASONS.map((r) => (<option key={r} value={r}>{r}</option>))}
              </select>
            </label>

            {reason === "Other" && (
              <label style={ui.label}>
                Tell us why
                <textarea style={{ ...ui.input, minHeight: 70 }} value={other} maxLength={200} onChange={(e) => setOther(e.target.value)} />
              </label>
            )}

            <div style={ui.actions}>
              <button style={ui.danger} disabled={busy || !finalReason} onClick={() => void confirm()}>
                {busy ? "Cancelling..." : "Yes, cancel order"}
              </button>
              <button style={ui.secondary} disabled={busy} onClick={() => setOpen(false)}>Keep order</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}