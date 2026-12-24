"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
import { ui } from "@/lib/ui/pageStyles";
import { vendorApi } from "@/lib/client/vendorApi";

type ReturnRow = {
  id: string;
  orderNumber: string;
  productName: string;
  variant: string;
  quantity: number;
  type: string;
  reason: string;
  notes: string;
  imageURLs: string[];
  customerName: string;
  refundAmountPaise: number;
  status: string;
};

type Dialog = { row: ReturnRow; kind: "reject" | "approveRefund" | "rejectRefund" } | null;

const TABS = [
  { key: "REQUESTED", label: "New" },
  { key: "APPROVED", label: "Awaiting item" },
  { key: "RECEIVED", label: "Inspect" },
  { key: "DONE", label: "Closed" },
];

const rupees = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export default function ReturnsPage() {
  const { user, applicationId } = useVendorDashboard();

  const [rows, setRows] = useState<ReturnRow[]>([]);
  const [tab, setTab] = useState("REQUESTED");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [reason, setReason] = useState("");
  const [amount, setAmount] = useState("");
  const [restock, setRestock] = useState(true);

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    return onSnapshot(
      query(
        collection(db, "shopping_returns"),
        where("applicationId", "==", applicationId),
        where("ownerUid", "==", user.uid)
      ),
      (snapshot) => {
        setRows(
          snapshot.docs.map((item) => {
            const d = item.data();
            return {
              id: item.id,
              orderNumber: String(d.orderNumber ?? ""),
              productName: String(d.productName ?? "Item"),
              variant: String(d.variant ?? ""),
              quantity: Number(d.quantity ?? 1),
              type: String(d.type ?? "RETURN"),
              reason: String(d.reason ?? ""),
              notes: String(d.customerNotes ?? ""),
              imageURLs: Array.isArray(d.imageURLs)
                ? d.imageURLs.filter((u: unknown): u is string => typeof u === "string")
                : [],
              customerName: String(d.customerName ?? "Customer"),
              refundAmountPaise: Number(d.refundAmountPaise ?? 0),
              status: String(d.status ?? "REQUESTED").toUpperCase(),
            };
          })
        );
        setLoading(false);
      },
      () => {
        setError("Unable to load return requests.");
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  const visible = useMemo(
    () =>
      rows.filter((r) =>
        tab === "DONE" ? ["REJECTED", "REFUND_APPROVED", "REFUND_REJECTED"].includes(r.status) : r.status === tab
      ),
    [rows, tab]
  );

  async function send(row: ReturnRow, nextStatus: string, extra: Record<string, unknown> = {}) {
    if (!user || !applicationId) return;

    setError("");
    setSuccess("");
    setBusy(true);

    try {
      await vendorApi(user, "/api/vendors/returns/update-status", {
        applicationId,
        returnId: row.id,
        nextStatus,
        ...extra,
      });
      setSuccess("Return updated.");
      setDialog(null);
      setReason("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update this return.");
    } finally {
      setBusy(false);
    }
  }

  function open(row: ReturnRow, kind: NonNullable<Dialog>["kind"]) {
    setDialog({ row, kind });
    setReason("");
    setAmount(String(row.refundAmountPaise / 100));
    setRestock(true);
  }

  function confirmDialog() {
    if (!dialog) return;
    const { row, kind } = dialog;

    if (kind === "reject") void send(row, "REJECTED", { reason });
    if (kind === "rejectRefund") void send(row, "REFUND_REJECTED", { reason });
    if (kind === "approveRefund") {
      void send(row, "REFUND_APPROVED", {
        refundAmountPaise: Math.round(Number(amount) * 100),
        restock,
      });
    }
  }

  return (
    <main className="returns-page">
      <h1 style={ui.title}>Returns and exchanges</h1>
      <p style={ui.sub}>
        Approve a return, mark the item received, then approve or reject the refund after checking its
        condition. An approved refund is flagged for payout processing.
      </p>

      {error && <div style={ui.error}>{error}</div>}
      {success && <div style={ui.success}>{success}</div>}

      <div style={{ ...ui.actions, marginBottom: 16 }}>
        {TABS.map((t) => (
          <button key={t.key} style={tab === t.key ? ui.primary : ui.secondary} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <section style={ui.card}><p style={ui.muted}>Loading...</p></section>
      ) : visible.length === 0 ? (
        <section style={ui.card}><p style={ui.muted}>No requests here.</p></section>
      ) : (
        visible.map((row) => (
          <section key={row.id} style={ui.card}>
            <strong>
              {row.productName}
              {row.variant && ` (${row.variant})`} × {row.quantity}
            </strong>{" "}
            <span style={{ ...ui.badge, ...ui.warn }}>{row.type}</span>{" "}
            <span style={ui.badge}>{row.status.replaceAll("_", " ")}</span>
            <div style={ui.muted}>Order {row.orderNumber} · {row.customerName}</div>
            <div style={ui.muted}>Reason: {row.reason || "—"}{row.notes && ` · ${row.notes}`}</div>
            <div style={ui.muted}>Refund requested: {rupees(row.refundAmountPaise)}</div>

            {row.imageURLs.length > 0 && (
              <div style={ui.thumbs}>
                {row.imageURLs.map((url) => (
                  <a key={url} href={url} target="_blank" rel="noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="Customer photo" style={ui.thumb} />
                  </a>
                ))}
              </div>
            )}

            <div style={{ ...ui.actions, marginTop: 10 }}>
              {row.status === "REQUESTED" && (
                <>
                  <button style={ui.primary} disabled={busy} onClick={() => void send(row, "APPROVED")}>Approve return</button>
                  <button style={ui.danger} disabled={busy} onClick={() => open(row, "reject")}>Reject</button>
                </>
              )}
              {row.status === "APPROVED" && (
                <button style={ui.primary} disabled={busy} onClick={() => void send(row, "RECEIVED")}>Mark item received</button>
              )}
              {row.status === "RECEIVED" && (
                <>
                  <button style={ui.primary} disabled={busy} onClick={() => open(row, "approveRefund")}>Approve refund</button>
                  <button style={ui.danger} disabled={busy} onClick={() => open(row, "rejectRefund")}>Reject refund</button>
                </>
              )}
            </div>
          </section>
        ))
      )}

      {dialog && (
        <div style={ui.backdrop} onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) setDialog(null); }}>
          <div style={ui.modal} role="dialog" aria-modal="true">
            <h2 style={{ margin: 0, fontSize: 18 }}>
              {dialog.kind === "approveRefund" ? "Approve refund" : "Give a reason"}
            </h2>

            {dialog.kind === "approveRefund" ? (
              <>
                <label style={ui.label}>
                  Refund amount (₹)
                  <input style={ui.input} type="number" min="1" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
                </label>
                <label style={{ display: "flex", gap: 8, fontSize: 13 }}>
                  <input type="checkbox" checked={restock} onChange={(e) => setRestock(e.target.checked)} />
                  Item is in good condition: add it back to stock
                </label>
              </>
            ) : (
              <label style={ui.label}>
                Reason shown to the customer
                <textarea style={{ ...ui.input, minHeight: 80 }} value={reason} onChange={(e) => setReason(e.target.value)} />
              </label>
            )}

            <div style={ui.actions}>
              <button style={ui.primary} disabled={busy || (dialog.kind !== "approveRefund" && !reason.trim())} onClick={confirmDialog}>
                {busy ? "Saving..." : "Confirm"}
              </button>
              <button style={ui.secondary} disabled={busy} onClick={() => setDialog(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

<style jsx>{`
  .returns-page {
    min-height: 100%;
    padding: 28px;
    background: #f5f7fb;
    color: #07152d;
  }

  .returns-page h1 {
    color: #07152d;
    font-size: clamp(26px, 4vw, 34px);
    font-weight: 850;
    margin: 0 0 9px;
  }

  .returns-page > p {
    max-width: 700px;
    color: #718096;
    font-size: 13px;
    line-height: 1.8;
    margin: 0 0 22px;
  }

  .returns-page section {
    margin-bottom: 16px;
    padding: 21px;
    border: 1px solid #e4eaf2 !important;
    border-radius: 14px !important;
    background: #fff !important;
    box-shadow: 0 3px 12px rgba(7,21,45,.035);
  }

  .returns-page section strong {
    color: #07152d;
    font-size: 15px;
    font-weight: 800;
  }

  .returns-page button {
    min-height: 39px;
    padding: 9px 14px;
    border-radius: 9px;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    transition: background .2s;
  }

  .returns-page button:disabled {
    opacity: .55;
    cursor: not-allowed;
  }

  .returns-page button[style*="background"] {
    border-radius: 9px;
  }

  .returns-page button:hover:not(:disabled) {
    filter: brightness(.96);
  }

  .returns-page input:not([type="checkbox"]),
  .returns-page textarea {
    box-sizing: border-box;
    width: 100%;
    padding: 12px;
    border: 1px solid #dce3ed !important;
    border-radius: 9px !important;
    background: #fff !important;
    color: #07152d !important;
    font-size: 13px;
    outline-color: #f47719;
  }

  .returns-page input:focus,
  .returns-page textarea:focus {
    border-color: #f47719 !important;
    box-shadow: 0 0 0 3px rgba(244,119,25,.12);
  }

  .returns-page textarea {
    min-height: 100px;
    resize: vertical;
  }

  .returns-page img {
    width: 95px;
    height: 95px;
    object-fit: cover;
    border: 1px solid #e4eaf2;
    border-radius: 10px;
    background: #f8fafd;
  }

  .returns-page img:hover {
    border-color: #f47719;
  }

  .returns-page [role="dialog"] {
    box-sizing: border-box;
    width: min(100%, 480px);
    max-height: 90vh;
    overflow-y: auto;
    padding: 25px !important;
    border: 1px solid #e4eaf2 !important;
    border-radius: 16px !important;
    background: #fff !important;
    box-shadow: 0 20px 60px rgba(7,21,45,.2);
  }

  .returns-page [role="dialog"] h2 {
    color: #07152d;
    margin-bottom: 20px !important;
  }

  .returns-page [role="dialog"] label {
    display: flex;
    flex-direction: column;
    gap: 9px;
    margin: 16px 0;
    color: #34445c;
    font-size: 12px;
    font-weight: 750;
  }

  .returns-page [role="dialog"] label:has(input[type="checkbox"]) {
    flex-direction: row;
    align-items: center;
  }

  .returns-page [role="dialog"] input[type="checkbox"] {
    width: 17px;
    height: 17px;
    accent-color: #f47719;
  }

  .returns-page [role="dialog"] button:first-child {
    background: #f47719;
    color: white;
  }

  .returns-page [role="dialog"] button:last-child {
    background: #fff;
    border: 1px solid #dce3ed;
    color: #34445c;
  }

  @media (max-width: 650px) {
    .returns-page {
      padding: 16px;
    }

    .returns-page section {
      padding: 16px;
    }

    .returns-page img {
      width: 75px;
      height: 75px;
    }
  }
`}</style>

    </main>
  );
}