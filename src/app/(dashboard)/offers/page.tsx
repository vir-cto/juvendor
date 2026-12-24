
"use client";

import { FormEvent, useEffect, useState } from "react";
import { addDoc, collection, doc, onSnapshot, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type OfferRow = {
  id: string;
  title: string;
  createdBy: string;
  fundedBy: string;
  vendorSharePercent: number;
  type: "FLAT" | "PERCENT";
  value: number;
  minOrderPaise: number;
  maxDiscountPaise: number | null;
  startsAtMs: number;
  endsAtMs: number;
  isActive: boolean;
  vendorApproval: string;
  usedCount: number;
  totalUsageLimit: number | null;
};

const emptyForm = {
  title: "",
  type: "FLAT" as "FLAT" | "PERCENT",
  value: "",
  minOrderRupees: "",
  maxDiscountRupees: "",
  startsAt: "",
  endsAt: "",
  totalUsageLimit: "",
  firstOrderOnly: false,
  autoApply: false,
};

const rupees = (paise: number) =>
  `₹${(paise / 100).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const fmt = (ms: number) =>
  new Date(ms).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

function describe(offer: OfferRow) {
  const what =
    offer.type === "FLAT"
      ? `${rupees(offer.value)} off`
      : `${offer.value}% off`;

  const cap =
    offer.type === "PERCENT" && offer.maxDiscountPaise
      ? `, up to ${rupees(offer.maxDiscountPaise)}`
      : "";

  return `${what} on orders of ${rupees(offer.minOrderPaise)} or more${cap}`;
}

function getOfferStatus(offer: OfferRow) {
  const now = Date.now();

  if (offer.vendorApproval === "DECLINED") return "Declined";
  if (!offer.isActive) return "Off";
  if (now < offer.startsAtMs) return "Scheduled";
  if (now > offer.endsAtMs) return "Ended";

  return "Live";
}

export default function OffersPage() {
  const { user, applicationId } = useVendorDashboard();

  const [offers, setOffers] = useState<OfferRow[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setOffers([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    return onSnapshot(
      query(
        collection(db, "offers"),
        where("applicationId", "==", applicationId)
      ),
      (snapshot) => {
        setOffers(
          snapshot.docs
            .map((item) => {
              const d = item.data();

              return {
                id: item.id,
                title: String(d.title ?? ""),
                createdBy: String(d.createdBy ?? "VENDOR"),
                fundedBy: String(d.fundedBy ?? "VENDOR"),
                vendorSharePercent: Number(d.vendorSharePercent ?? 100),
                type: d.type === "PERCENT" ? "PERCENT" : "FLAT",
                value: Number(d.value ?? 0),
                minOrderPaise: Number(d.minOrderPaise ?? 0),
                maxDiscountPaise: d.maxDiscountPaise
                  ? Number(d.maxDiscountPaise)
                  : null,
                startsAtMs: Number(d.startsAtMs ?? 0),
                endsAtMs: Number(d.endsAtMs ?? 0),
                isActive: d.isActive === true,
                vendorApproval: String(
                  d.vendorApproval ?? "NOT_REQUIRED"
                ),
                usedCount: Number(d.usedCount ?? 0),
                totalUsageLimit: d.totalUsageLimit
                  ? Number(d.totalUsageLimit)
                  : null,
              } as OfferRow;
            })
            .sort((a, b) => b.startsAtMs - a.startsAtMs)
        );

        setLoading(false);
      },
      () => {
        setError("Unable to load offers.");
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  async function callApi(
    method: "POST" | "PATCH",
    payload: Record<string, unknown>
  ) {
    if (!user || !applicationId) throw new Error("Your vendor session is unavailable.");
    if (method === "POST") {
      const type = payload.type === "PERCENT" ? "PERCENT" : "FLAT";
      const value = Number(payload.value);
      await addDoc(collection(db, "offers"), {
        title: String(payload.title ?? ""),
        createdBy: "VENDOR",
        createdByUid: user.uid,
        fundedBy: "VENDOR",
        vendorSharePercent: 100,
        applicationId,
        moduleId: applicationId.split("_").pop() || "FOOD",
        type,
        value: type === "FLAT" ? Math.round(value * 100) : value,
        minOrderPaise: Math.round(Number(payload.minOrderRupees) * 100),
        maxDiscountPaise: payload.maxDiscountRupees ? Math.round(Number(payload.maxDiscountRupees) * 100) : null,
        startsAtMs: Number(payload.startsAtMs),
        endsAtMs: Number(payload.endsAtMs),
        isActive: true,
        vendorApproval: "NOT_REQUIRED",
        totalUsageLimit: payload.totalUsageLimit ? Number(payload.totalUsageLimit) : null,
        perUserLimit: 1,
        firstOrderOnly: payload.firstOrderOnly === true,
        autoApply: payload.autoApply === true,
        usedCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return;
    }
    const offerId = String(payload.offerId ?? "");
    const action = String(payload.action ?? "");
    await updateDoc(doc(db, "offers", offerId), {
      ...(action === "ENABLE" || action === "DISABLE" ? { isActive: action === "ENABLE" } : {}),
      ...(action === "ACCEPT" || action === "DECLINE" ? { vendorApproval: action === "ACCEPT" ? "ACCEPTED" : "DECLINED" } : {}),
      updatedAt: serverTimestamp(),
    });
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const startsAtMs = new Date(form.startsAt).getTime();
    const endsAtMs = new Date(form.endsAt).getTime();

    if (
      !Number.isFinite(startsAtMs) ||
      !Number.isFinite(endsAtMs) ||
      endsAtMs <= startsAtMs
    ) {
      setError("Choose a valid start and end date.");
      return;
    }

    setSaving(true);

    try {
      await callApi("POST", {
        title: form.title.trim(),
        type: form.type,
        value: Number(form.value),
        minOrderRupees: Number(form.minOrderRupees),
        maxDiscountRupees: form.maxDiscountRupees
          ? Number(form.maxDiscountRupees)
          : undefined,
        startsAtMs,
        endsAtMs,
        totalUsageLimit: form.totalUsageLimit
          ? Number(form.totalUsageLimit)
          : undefined,
        firstOrderOnly: form.firstOrderOnly,
        autoApply: form.autoApply,
      });

      setForm(emptyForm);
      setSuccess(
        "Offer created. Customers can see it while it is active."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create the offer."
      );
    } finally {
      setSaving(false);
    }
  }

  async function act(
    offerId: string,
    action: "ENABLE" | "DISABLE" | "ACCEPT" | "DECLINE"
  ) {
    setError("");
    setSuccess("");
    setBusyId(offerId);

    try {
      await callApi("PATCH", { offerId, action });
      setSuccess("Offer updated.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update the offer."
      );
    } finally {
      setBusyId(null);
    }
  }

  const pending = offers.filter(
    (offer) => offer.vendorApproval === "PENDING"
  );

  const others = offers.filter(
    (offer) => offer.vendorApproval !== "PENDING"
  );

  const liveOffers = others.filter(
    (offer) => getOfferStatus(offer) === "Live"
  ).length;

  const vendorOffers = offers.filter(
    (offer) => offer.createdBy === "VENDOR"
  ).length;

  const totalUses = offers.reduce(
    (total, offer) => total + offer.usedCount,
    0
  );

  const stats = [
    {
      title: "Total Offers",
      value: offers.length,
      icon: "🎟️",
      color: "orange",
    },
    {
      title: "Live Offers",
      value: liveOffers,
      icon: "🟢",
      color: "green",
    },
    {
      title: "Awaiting Approval",
      value: pending.length,
      icon: "⏳",
      color: "blue",
    },
    {
      title: "Total Uses",
      value: totalUses,
      icon: "📊",
      color: "purple",
    },
  ];

  return (
    <main className="offers-page">
      <style jsx>{`
        .offers-page {
          min-height: 100%;
          padding: 28px;
          color: #17243a;
          background: #f5f7fb;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 18px;
          margin-bottom: 25px;
        }

        .eyebrow {
          margin: 0 0 7px;
          color: #f47719;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        h1 {
          margin: 0;
          color: #07152d;
          font-size: clamp(25px, 4vw, 34px);
          font-weight: 800;
          letter-spacing: -0.8px;
        }

        .subtitle {
          max-width: 680px;
          margin: 9px 0 0;
          color: #718096;
          font-size: 13px;
          line-height: 1.7;
        }

        .banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 24px;
          padding: 28px 30px;
          border-radius: 17px;
          color: white;
          background: linear-gradient(115deg, #07152d, #163761);
          box-shadow: 0 8px 24px rgba(7, 21, 45, 0.12);
        }

        .banner-label {
          color: #ffad69;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .banner-title {
          margin: 10px 0;
          font-size: clamp(21px, 3vw, 27px);
          font-weight: 800;
        }

        .banner-title span {
          color: #ff922e;
        }

        .banner-text {
          max-width: 620px;
          margin: 0;
          color: #d7e1ef;
          font-size: 13px;
          line-height: 1.8;
        }

        .banner-icon {
          display: grid;
          place-items: center;
          width: 78px;
          height: 78px;
          flex-shrink: 0;
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 20px;
          background: rgba(255, 255, 255, 0.1);
          font-size: 36px;
        }

        .stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 15px;
          margin-bottom: 26px;
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: 14px;
          min-width: 0;
          padding: 19px;
          border: 1px solid #e8edf4;
          border-radius: 14px;
          background: white;
          box-shadow: 0 4px 15px rgba(7, 21, 45, 0.035);
        }

        .stat-icon {
          display: grid;
          place-items: center;
          width: 47px;
          height: 47px;
          flex-shrink: 0;
          border-radius: 13px;
          font-size: 22px;
        }

        .orange { background: #fff0e4; }
        .green { background: #e8f8ef; }
        .blue { background: #e9f1ff; }
        .purple { background: #f1edff; }

        .stat-label {
          margin: 0 0 6px;
          color: #718096;
          font-size: 11px;
          font-weight: 600;
        }

        .stat-value {
          margin: 0;
          color: #07152d;
          font-size: 27px;
          font-weight: 800;
        }

        .section {
          margin-bottom: 22px;
          padding: 22px;
          border: 1px solid #e8edf4;
          border-radius: 14px;
          background: white;
          box-shadow: 0 4px 15px rgba(7, 21, 45, 0.025);
        }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 17px;
        }

        .section-title {
          margin: 0;
          color: #07152d;
          font-size: 18px;
          font-weight: 800;
        }

        .section-subtitle {
          margin: 6px 0 0;
          color: #8490a1;
          font-size: 12px;
          line-height: 1.6;
        }

        .count {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 27px;
          height: 27px;
          padding: 0 8px;
          border-radius: 20px;
          color: #a9510c;
          background: #fff0e4;
          font-size: 11px;
          font-weight: 800;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 17px;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 7px;
          min-width: 0;
          color: #435169;
          font-size: 12px;
          font-weight: 700;
        }

        .field input,
        .field select {
          width: 100%;
          min-width: 0;
          min-height: 43px;
          padding: 10px 12px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          outline: none;
          color: #17243a;
          background: white;
          font: inherit;
          font-size: 13px;
          box-sizing: border-box;
        }

        .field input:focus,
        .field select:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.1);
        }

        .checkbox-row {
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
          grid-column: 1 / -1;
          padding-top: 3px;
        }

        .check-label {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #435169;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .check-label input {
          width: 16px;
          height: 16px;
          accent-color: #f47719;
        }

        .form-footer {
          grid-column: 1 / -1;
          display: flex;
          justify-content: flex-end;
          padding-top: 5px;
        }

        .primary-button,
        .secondary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 39px;
          padding: 10px 16px;
          border-radius: 9px;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          transition: background 0.2s;
        }

        .primary-button {
          border: 0;
          color: white;
          background: #f47719;
        }

        .primary-button:hover {
          background: #dc650d;
        }

        .secondary-button {
          border: 1px solid #dce3ed;
          color: #435169;
          background: white;
        }

        .secondary-button:hover {
          background: #f5f7fb;
        }

        .primary-button:disabled,
        .secondary-button:disabled {
          cursor: not-allowed;
          opacity: 0.55;
        }

        .offer-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
          padding: 17px 0;
          border-top: 1px solid #edf0f5;
        }

        .offer-row:first-of-type {
          border-top: 0;
        }

        .offer-content {
          flex: 1;
          min-width: 220px;
        }

        .offer-name {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 9px;
          margin-bottom: 7px;
          color: #14243c;
          font-size: 14px;
        }

        .offer-detail {
          margin-top: 5px;
          color: #8490a1;
          font-size: 11px;
          line-height: 1.7;
        }

        .badge {
          display: inline-flex;
          padding: 5px 9px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 800;
        }

        .live {
          color: #237a43;
          background: #e8f8ef;
        }

        .off {
          color: #64748b;
          background: #eef1f5;
        }

        .scheduled {
          color: #2356a6;
          background: #e9f1ff;
        }

        .declined {
          color: #a32c2c;
          background: #fff0f0;
        }

        .actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .message {
          margin-bottom: 17px;
          padding: 13px 15px;
          border-radius: 9px;
          font-size: 12px;
          line-height: 1.6;
        }

        .error {
          border: 1px solid #f2c6c6;
          color: #9b2525;
          background: #fff0f0;
        }

        .success {
          border: 1px solid #c8ead3;
          color: #237a43;
          background: #edfff3;
        }

        .empty {
          padding: 27px 16px;
          border: 1px dashed #d8e0eb;
          border-radius: 11px;
          color: #8290a3;
          background: #fbfcfe;
          text-align: center;
          font-size: 12px;
          line-height: 1.7;
        }

        @media (max-width: 1100px) {
          .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 700px) {
          .offers-page {
            padding: 17px;
          }

          .stats,
          .form-grid {
            grid-template-columns: 1fr;
          }

          .banner {
            flex-direction: column;
            align-items: flex-start;
            padding: 23px;
          }

          .banner-icon {
            width: 60px;
            height: 60px;
            font-size: 28px;
          }

          .section {
            padding: 17px;
          }

          .form-footer .primary-button {
            width: 100%;
          }

          .offer-content {
            min-width: 100%;
          }
        }
      `}</style>

      <header className="header">
        <div>
          <p className="eyebrow">JUONE Vendor Portal</p>
          <h1>Offers</h1>
          <p className="subtitle">
            Create discounts that customers can apply at checkout. Offers you
            create are paid by you. Offers shared with the platform need your
            approval first.
          </p>
        </div>
      </header>

      {error && <div className="message error">{error}</div>}
      {success && <div className="message success">{success}</div>}

      <section className="banner">
        <div>
          <div className="banner-label">OFFERS & PROMOTIONS</div>
          <h2 className="banner-title">
            Grow sales with <span>smart offers</span>
          </h2>
          <p className="banner-text">
            Create attractive discounts, manage platform offers and track how
            customers use your promotions.
          </p>
        </div>
        <div className="banner-icon">🎟️</div>
      </section>

      <section className="stats" aria-label="Offers summary">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.title}>
            <div className={`stat-icon ${stat.color}`}>{stat.icon}</div>
            <div>
              <p className="stat-label">{stat.title}</p>
              <p className="stat-value">
                {loading ? "—" : stat.value.toLocaleString("en-IN")}
              </p>
            </div>
          </article>
        ))}
      </section>

      {pending.length > 0 && (
        <section className="section">
          <div className="section-heading">
            <div>
              <h2 className="section-title">Awaiting Your Approval</h2>
              <p className="section-subtitle">
                Review platform offers and decide whether to participate.
              </p>
            </div>
            <span className="count">{pending.length}</span>
          </div>

          {pending.map((offer) => (
            <div className="offer-row" key={offer.id}>
              <div className="offer-content">
                <div className="offer-name">
                  <strong>{offer.title}</strong>
                  <span className="badge scheduled">Pending approval</span>
                </div>

                <div className="offer-detail">{describe(offer)}</div>

                <div className="offer-detail">
                  You pay {offer.vendorSharePercent}% of the discount. Runs{" "}
                  {fmt(offer.startsAtMs)} to {fmt(offer.endsAtMs)}.
                </div>
              </div>

              <div className="actions">
                <button
                  className="primary-button"
                  disabled={busyId === offer.id}
                  onClick={() => void act(offer.id, "ACCEPT")}
                >
                  {busyId === offer.id ? "Updating..." : "Accept"}
                </button>

                <button
                  className="secondary-button"
                  disabled={busyId === offer.id}
                  onClick={() => void act(offer.id, "DECLINE")}
                >
                  Decline
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      <section className="section">
        <div className="section-heading">
          <div>
            <h2 className="section-title">Create an Offer</h2>
            <p className="section-subtitle">
              Set the discount, minimum order value and offer validity.
            </p>
          </div>
          <span className="count">New</span>
        </div>

        <form onSubmit={handleCreate} className="form-grid">
          <label className="field">
            Offer title *
            <input
              required
              maxLength={80}
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
              placeholder="e.g. ₹120 off above ₹500"
            />
          </label>

          <label className="field">
            Discount type *
            <select
              value={form.type}
              onChange={(e) =>
                setForm({
                  ...form,
                  type: e.target.value as "FLAT" | "PERCENT",
                })
              }
            >
              <option value="FLAT">Flat amount (₹)</option>
              <option value="PERCENT">Percentage (%)</option>
            </select>
          </label>

          <label className="field">
            {form.type === "FLAT" ? "Discount amount (₹) *" : "Discount (%) *"}
            <input
              required
              type="number"
              min="1"
              step="0.01"
              value={form.value}
              onChange={(e) =>
                setForm({ ...form, value: e.target.value })
              }
            />
          </label>

          <label className="field">
            Minimum order (₹) *
            <input
              required
              type="number"
              min="1"
              step="0.01"
              value={form.minOrderRupees}
              onChange={(e) =>
                setForm({ ...form, minOrderRupees: e.target.value })
              }
            />
          </label>

          {form.type === "PERCENT" && (
            <label className="field">
              Maximum discount (₹)
              <input
                type="number"
                min="1"
                step="0.01"
                value={form.maxDiscountRupees}
                onChange={(e) =>
                  setForm({ ...form, maxDiscountRupees: e.target.value })
                }
              />
            </label>
          )}

          <label className="field">
            Starts *
            <input
              required
              type="datetime-local"
              value={form.startsAt}
              onChange={(e) =>
                setForm({ ...form, startsAt: e.target.value })
              }
            />
          </label>

          <label className="field">
            Ends *
            <input
              required
              type="datetime-local"
              value={form.endsAt}
              onChange={(e) =>
                setForm({ ...form, endsAt: e.target.value })
              }
            />
          </label>

          <label className="field">
            Total uses (optional)
            <input
              type="number"
              min="1"
              step="1"
              value={form.totalUsageLimit}
              onChange={(e) =>
                setForm({ ...form, totalUsageLimit: e.target.value })
              }
            />
          </label>

          <div className="checkbox-row">
            <label className="check-label">
              <input
                type="checkbox"
                checked={form.firstOrderOnly}
                onChange={(e) =>
                  setForm({ ...form, firstOrderOnly: e.target.checked })
                }
              />
              New customers only (first order)
            </label>

            <label className="check-label">
              <input
                type="checkbox"
                checked={form.autoApply}
                onChange={(e) =>
                  setForm({ ...form, autoApply: e.target.checked })
                }
              />
              Apply automatically at checkout
            </label>
          </div>

          <div className="form-footer">
            <button
              type="submit"
              className="primary-button"
              disabled={saving}
            >
              {saving ? "Creating..." : "Create Offer"}
            </button>
          </div>
        </form>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <h2 className="section-title">Your Offers</h2>
            <p className="section-subtitle">
              View offer status, usage and available actions.
            </p>
          </div>
          <span className="count">{others.length}</span>
        </div>

        {loading ? (
          <div className="empty">Loading offers...</div>
        ) : others.length === 0 ? (
          <div className="empty">
            No offers yet. Create your first offer using the form above.
          </div>
        ) : (
          others.map((offer) => {
            const status = getOfferStatus(offer);
            const mine = offer.createdBy === "VENDOR";

            const badgeClass =
              status === "Live"
                ? "live"
                : status === "Declined"
                  ? "declined"
                  : status === "Scheduled"
                    ? "scheduled"
                    : "off";

            return (
              <div className="offer-row" key={offer.id}>
                <div className="offer-content">
                  <div className="offer-name">
                    <strong>{offer.title}</strong>
                    <span className={`badge ${badgeClass}`}>
                      {status}
                    </span>
                  </div>

                  <div className="offer-detail">{describe(offer)}</div>

                  <div className="offer-detail">
                    {fmt(offer.startsAtMs)} to {fmt(offer.endsAtMs)}
                    {" · "}Used {offer.usedCount}
                    {offer.totalUsageLimit
                      ? ` of ${offer.totalUsageLimit}`
                      : ""}
                    {" · "}
                    {mine
                      ? "Created by you"
                      : `Platform offer, you pay ${offer.vendorSharePercent}%`}
                  </div>
                </div>

                {mine && (
                  <div className="actions">
                    <button
                      className="secondary-button"
                      disabled={busyId === offer.id}
                      onClick={() =>
                        void act(
                          offer.id,
                          offer.isActive ? "DISABLE" : "ENABLE"
                        )
                      }
                    >
                      {busyId === offer.id
                        ? "Updating..."
                        : offer.isActive
                          ? "Turn Off"
                          : "Turn On"}
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>
    </main>
  );
}
