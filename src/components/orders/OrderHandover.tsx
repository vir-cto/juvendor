"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { vendorApi } from "@/lib/client/vendorApi";
import { ui } from "@/lib/ui/pageStyles";

type Props = {
  user: { getIdToken: () => Promise<string> } | null;
  applicationId?: string | null;
  orderId: string;
  moduleId: string;
};

type View = {
  status: string;
  handoverStatus: string;
  handedOverAt: string;
  captain: { name: string; phone: string; status: string; eta: number } | null;
  shipment: { courier: string; awb: string; status: string; trackingUrl: string; labelUrl: string; pickupEta: string } | null;
  pkg: { weightGrams: number; lengthCm: number; widthCm: number; heightCm: number } | null;
};

export default function OrderHandover({ user, applicationId, orderId, moduleId }: Props) {
  const [view, setView] = useState<View | null>(null);
  const [code, setCode] = useState("");
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return onSnapshot(doc(db, "vendor_orders", orderId), (snap) => {
      const d = snap.data();
      if (!d) return;

      const cap = d.captain as Record<string, unknown> | undefined;
      const ship = d.shipment as Record<string, unknown> | undefined;
      const pkg = d.package as Record<string, unknown> | undefined;

      setView({
        status: String(d.orderStatus ?? d.status ?? "").toUpperCase(),
        handoverStatus: String(d.handoverStatus ?? ""),
        handedOverAt:
          d.handedOverAt instanceof Timestamp
            ? d.handedOverAt.toDate().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
            : "",
        captain: cap
          ? {
              name: String(cap.name ?? ""),
              phone: String(cap.phone ?? ""),
              status: String(cap.status ?? ""),
              eta: Number(cap.etaMinutes ?? 0),
            }
          : null,
        shipment: ship
          ? {
              courier: String(ship.courier ?? "Courier"),
              awb: String(ship.awb ?? ""),
              status: String(ship.status ?? ""),
              trackingUrl: String(ship.trackingUrl ?? ""),
              labelUrl: String(ship.labelUrl ?? ""),
              pickupEta: String(ship.pickupEta ?? ""),
            }
          : null,
        pkg: pkg
          ? {
              weightGrams: Number(pkg.weightGrams ?? 0),
              lengthCm: Number(pkg.lengthCm ?? 0),
              widthCm: Number(pkg.widthCm ?? 0),
              heightCm: Number(pkg.heightCm ?? 0),
            }
          : null,
      });
    });
  }, [orderId]);

  if (!view) return null;

  const handedOver = view.handoverStatus === "HANDED_OVER";
  const waiting = ["READY", "PACKED"].includes(view.status) && !handedOver;

  if (!waiting && !handedOver) return null;

  async function confirm(withCode: string) {
    if (!user || !applicationId) return;
    setWorking(true);
    setError("");
    try {
      await vendorApi(user, "/api/vendors/orders/confirm-handover", { applicationId, orderId, code: withCode });
      setCode("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to confirm the hand-over.");
    } finally {
      setWorking(false);
    }
  }

  const shopping = moduleId === "SHOPPING";

  return (
    <section style={{ ...ui.card, margin: "0 0 16px" }}>
      <h2 style={ui.h2}>{shopping ? "Courier pickup" : "Hand over to the rider"}</h2>
      {error && <div style={ui.error}>{error}</div>}

      {handedOver ? (
        <div style={ui.success}>Handed over{view.handedOverAt && ` at ${view.handedOverAt}`}. Thank you.</div>
      ) : shopping ? (
        <>
          {view.pkg && (
            <div style={ui.muted}>
              Parcel: {(view.pkg.weightGrams / 1000).toFixed(2)} kg, {view.pkg.lengthCm}×{view.pkg.widthCm}×{view.pkg.heightCm} cm
            </div>
          )}

          {view.shipment?.awb ? (
            <>
              <div style={ui.row}>
                <div>
                  <strong>{view.shipment.courier}</strong> · AWB {view.shipment.awb}
                  <div style={ui.muted}>
                    {view.shipment.status || "Booked"}
                    {view.shipment.pickupEta && ` · pickup ${view.shipment.pickupEta}`}
                  </div>
                </div>
                <div style={ui.actions}>
                  {view.shipment.labelUrl && (
                    <a href={view.shipment.labelUrl} target="_blank" rel="noreferrer" style={{ ...ui.primary, textDecoration: "none" }}>
                      Shipping label
                    </a>
                  )}
                  {view.shipment.trackingUrl && (
                    <a href={view.shipment.trackingUrl} target="_blank" rel="noreferrer" style={{ ...ui.secondary, textDecoration: "none" }}>
                      Track
                    </a>
                  )}
                </div>
              </div>

              <div style={ui.muted}>Print the label and stick it on the parcel. When the courier collects it, enter the last 4 characters of the AWB.</div>
              <div style={{ ...ui.actions, marginTop: 10 }}>
                <input
                  style={{ ...ui.input, width: 160 }}
                  value={code}
                  maxLength={4}
                  placeholder="Last 4 of AWB"
                  onChange={(e) => setCode(e.target.value)}
                />
                <button style={ui.primary} disabled={working || code.length < 4} onClick={() => void confirm(code)}>
                  Confirm pickup
                </button>
              </div>
            </>
          ) : (
            <div style={ui.muted}>Waiting for the courier to be booked. The shipping label appears here.</div>
          )}
        </>
      ) : (
        <>
          {view.captain ? (
            <div style={ui.row}>
              <div>
                <strong>{view.captain.name || "Rider assigned"}</strong>
                <div style={ui.muted}>
                  {view.captain.status || "On the way"}
                  {view.captain.eta > 0 && ` · about ${view.captain.eta} min away`}
                </div>
              </div>
              {view.captain.phone && (
                <a href={`tel:${view.captain.phone}`} style={{ ...ui.secondary, textDecoration: "none" }}>
                  Call rider
                </a>
              )}
            </div>
          ) : (
            <div style={ui.muted}>A rider is being assigned. You will see their details here.</div>
          )}

          <div style={ui.muted}>Ask the rider for their 4-digit code before you give them the order.</div>
          <div style={{ ...ui.actions, marginTop: 10 }}>
            <input
              style={{ ...ui.input, width: 140, letterSpacing: 4 }}
              value={code}
              inputMode="numeric"
              maxLength={4}
              placeholder="Rider code"
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
            <button style={ui.primary} disabled={working || code.length < 4} onClick={() => void confirm(code)}>
              Confirm hand-over
            </button>
          </div>
        </>
      )}
    </section>
  );
}