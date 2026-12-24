
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";
import { vendorApi } from "@/lib/client/vendorApi";

type RxOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  orderStatus: string;
  items: string;
  imageURLs: string[];
  rxStatus: string;
  pharmacistName: string;
  rejectionReason: string;
};

const REJECT_REASONS = [
  "Prescription is not legible",
  "Prescription has expired",
  "Prescription is incomplete (missing doctor details)",
  "Medicine does not match the prescription",
  "Doctor's registration is not visible",
];

type ReviewForm = {
  name: string;
  reg: string;
  reason: string;
};

export default function PrescriptionsPage() {
  const { user, applicationId } = useVendorDashboard();

  const [orders, setOrders] = useState<RxOrder[]>([]);
  const [tab, setTab] = useState<"PENDING" | "REVIEWED">("PENDING");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [forms, setForms] = useState<Record<string, ReviewForm>>({});

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    return onSnapshot(
      query(
        collection(db, "vendor_orders"),
        where("applicationId", "==", applicationId),
        where("ownerUid", "==", user.uid)
      ),
      (snapshot) => {
        const rows: RxOrder[] = [];

        snapshot.docs.forEach((item) => {
          const d = item.data();
          const rx = d.prescription as
            | Record<string, unknown>
            | undefined;

          if (!rx || rx.required !== true) return;

          const orderItems = Array.isArray(d.items) ? d.items : [];

          rows.push({
            id: item.id,
            orderNumber: String(d.orderNumber ?? item.id),
            customerName: String(
              d.customerName ?? d.customer?.name ?? "Customer"
            ),
            customerPhone: String(
              d.customerPhone ?? d.customer?.phone ?? ""
            ),
            orderStatus: String(
              d.orderStatus ?? d.status ?? ""
            ).toUpperCase(),
            items: orderItems
              .map((raw: unknown) => {
                const medicine = (raw ?? {}) as Record<string, unknown>;

                return `${String(
                  medicine.name ?? medicine.productName ?? "Item"
                )} × ${Number(medicine.quantity ?? 1)}`;
              })
              .join(", "),
            imageURLs: Array.isArray(rx.imageURLs)
              ? rx.imageURLs.filter(
                  (url): url is string => typeof url === "string"
                )
              : [],
            rxStatus: String(rx.status ?? "PENDING").toUpperCase(),
            pharmacistName: String(rx.pharmacistName ?? ""),
            rejectionReason: String(rx.rejectionReason ?? ""),
          });
        });

        setOrders(rows);
        setLoading(false);
      },
      () => {
        setError("Unable to load prescriptions.");
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  const visible = useMemo(
    () =>
      orders.filter((order) =>
        tab === "PENDING"
          ? order.rxStatus === "PENDING"
          : order.rxStatus !== "PENDING"
      ),
    [orders, tab]
  );

  const pendingCount = orders.filter(
    (order) => order.rxStatus === "PENDING"
  ).length;

  const approvedCount = orders.filter(
    (order) => order.rxStatus === "APPROVED"
  ).length;

  const rejectedCount = orders.filter(
    (order) => order.rxStatus === "REJECTED"
  ).length;

  function setField(
    id: string,
    patch: Partial<ReviewForm>
  ) {
    setForms((current) => ({
      ...current,
      [id]: {
        name: current[id]?.name ?? "",
        reg: current[id]?.reg ?? "",
        reason: current[id]?.reason ?? REJECT_REASONS[0],
        ...patch,
      },
    }));
  }

  async function review(
    order: RxOrder,
    decision: "APPROVE" | "REJECT"
  ) {
    if (!user || !applicationId) return;

    const form = forms[order.id] ?? {
      name: "",
      reg: "",
      reason: REJECT_REASONS[0],
    };

    setError("");
    setSuccess("");
    setBusyId(order.id);

    try {
      await vendorApi(user, "/api/vendors/prescriptions/review", {
        applicationId,
        orderId: order.id,
        decision,
        pharmacistName: form.name,
        registrationNo: form.reg,
        reason: form.reason,
      });

      setSuccess(
        decision === "APPROVE"
          ? `Prescription approved for order ${order.orderNumber}. You can now accept the order.`
          : `Prescription rejected and order ${order.orderNumber} cancelled.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to review this prescription."
      );
    } finally {
      setBusyId(null);
    }
  }

  function statusClass(status: string) {
    if (status === "APPROVED") return "approved";
    if (status === "REJECTED") return "rejected";
    return "pending";
  }

  return (
    <main className="prescriptions-page">
      <style jsx>{`
        .prescriptions-page {
          min-height: 100%;
          padding: 28px;
          color: #07152d;
          background: #f5f7fb;
        }

        .back-link {
          display: inline-block;
          margin-bottom: 13px;
          color: #f47719;
          font-size: 12px;
          font-weight: 750;
          text-decoration: none;
        }

        .back-link:hover {
          text-decoration: underline;
        }

        .hero {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 26px;
          margin-bottom: 20px;
          border-radius: 17px;
          color: #fff;
          background: linear-gradient(115deg, #07152d, #17365f);
        }

        .eyebrow {
          color: #ffad70;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.4px;
          text-transform: uppercase;
        }

        .hero h1 {
          margin: 8px 0;
          font-size: clamp(25px, 4vw, 32px);
          font-weight: 800;
        }

        .hero p {
          max-width: 700px;
          margin: 0;
          color: #d5deeb;
          font-size: 13px;
          line-height: 1.7;
        }

        .hero-icon {
          display: grid;
          place-items: center;
          width: 62px;
          height: 62px;
          flex-shrink: 0;
          border-radius: 16px;
          color: #ff9b50;
          background: rgba(255, 255, 255, 0.12);
          font-size: 29px;
        }

        .notice {
          padding: 14px 16px;
          margin-bottom: 20px;
          border: 1px solid #f2d5ae;
          border-radius: 10px;
          color: #825016;
          background: #fff8e9;
          font-size: 12px;
          line-height: 1.7;
        }

        .message {
          padding: 12px 14px;
          margin-bottom: 14px;
          border-radius: 9px;
          font-size: 13px;
          line-height: 1.6;
        }

        .error {
          border: 1px solid #f0c3c3;
          color: #992525;
          background: #fff0f0;
        }

        .success {
          border: 1px solid #bfe5cd;
          color: #216c3f;
          background: #edfbf2;
        }

        .stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 22px;
        }

        .stat-card {
          padding: 18px;
          border: 1px solid #e4eaf2;
          border-radius: 13px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.035);
        }

        .stat-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .stat-label {
          color: #718096;
          font-size: 12px;
          font-weight: 600;
        }

        .stat-icon {
          display: grid;
          place-items: center;
          width: 35px;
          height: 35px;
          border-radius: 10px;
          color: #f47719;
          background: #fff0e5;
          font-size: 17px;
        }

        .stat-value {
          margin: 10px 0 0;
          color: #07152d;
          font-size: 27px;
          font-weight: 800;
        }

        .stat-note {
          margin-top: 3px;
          color: #8792a3;
          font-size: 11px;
        }

        .panel {
          padding: 22px;
          margin-bottom: 18px;
          border: 1px solid #e4eaf2;
          border-radius: 15px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.035);
        }

        .panel-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 17px;
        }

        .panel-title {
          margin: 0;
          color: #07152d;
          font-size: 18px;
          font-weight: 800;
        }

        .panel-description {
          margin: 5px 0 0;
          color: #7b8798;
          font-size: 12px;
          line-height: 1.6;
        }

        .tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-bottom: 20px;
        }

        .tab {
          min-height: 39px;
          padding: 9px 15px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          color: #536178;
          background: #fff;
          cursor: pointer;
          font-size: 12px;
          font-weight: 750;
        }

        .tab.active {
          border-color: #07152d;
          color: #fff;
          background: #07152d;
        }

        .tab-count {
          margin-left: 5px;
          opacity: 0.8;
        }

        .order-card {
          padding: 20px;
          margin-bottom: 16px;
          border: 1px solid #e4eaf2;
          border-radius: 13px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(7, 21, 45, 0.035);
        }

        .order-card:last-child {
          margin-bottom: 0;
        }

        .order-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          padding-bottom: 15px;
          border-bottom: 1px solid #edf0f5;
        }

        .order-number {
          color: #07152d;
          font-size: 15px;
          font-weight: 800;
        }

        .order-meta {
          margin-top: 6px;
          color: #718096;
          font-size: 12px;
          line-height: 1.7;
        }

        .pill {
          display: inline-flex;
          align-items: center;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 800;
          white-space: nowrap;
        }

        .pending {
          color: #8b5a12;
          background: #fff4d9;
        }

        .approved {
          color: #237a43;
          background: #e9f9ee;
        }

        .rejected {
          color: #9c2525;
          background: #fff0f0;
        }

        .order-status {
          color: #4e6078;
          background: #edf2f8;
        }

        .items-box {
          padding: 12px 14px;
          margin-top: 14px;
          border-radius: 9px;
          background: #f8fafd;
        }

        .items-label {
          display: block;
          margin-bottom: 5px;
          color: #8792a3;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }

        .items-text {
          color: #34445c;
          font-size: 12px;
          line-height: 1.7;
        }

        .image-section {
          margin-top: 18px;
        }

        .section-label {
          margin-bottom: 10px;
          color: #34445c;
          font-size: 12px;
          font-weight: 800;
        }

        .image-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }

        .image-link {
          display: block;
          width: 112px;
          height: 112px;
          overflow: hidden;
          border: 1px solid #e0e6ef;
          border-radius: 10px;
          background: #f8fafd;
        }

        .prescription-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.2s ease;
        }

        .image-link:hover .prescription-image {
          transform: scale(1.05);
        }

        .no-image {
          padding: 13px;
          border: 1px dashed #dce3ed;
          border-radius: 9px;
          color: #8792a3;
          background: #fbfcfe;
          font-size: 12px;
        }

        .review-section {
          padding: 18px;
          margin-top: 18px;
          border: 1px solid #e4eaf2;
          border-radius: 11px;
          background: #f9fbfe;
        }

        .review-title {
          margin: 0 0 14px;
          color: #07152d;
          font-size: 14px;
          font-weight: 800;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 7px;
          min-width: 0;
        }

        .field.full {
          grid-column: 1 / -1;
        }

        .field label {
          color: #34445c;
          font-size: 11px;
          font-weight: 750;
        }

        .field input,
        .field select {
          box-sizing: border-box;
          width: 100%;
          min-height: 42px;
          padding: 10px 12px;
          border: 1px solid #dce3ed;
          border-radius: 8px;
          outline: none;
          color: #07152d;
          background: #fff;
          font: inherit;
          font-size: 12px;
        }

        .field input:focus,
        .field select:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.12);
        }

        .review-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 17px;
        }

        .button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 40px;
          padding: 10px 16px;
          border: 0;
          border-radius: 8px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 800;
        }

        .button:disabled {
          cursor: not-allowed;
          opacity: 0.6;
        }

        .approve {
          color: #fff;
          background: #16834b;
        }

        .approve:hover {
          background: #116d3d;
        }

        .reject {
          color: #fff;
          background: #c43c3c;
        }

        .reject:hover {
          background: #a72d2d;
        }

        .reviewed-note {
          padding: 13px 15px;
          margin-top: 16px;
          border-radius: 9px;
          color: #526178;
          background: #f8fafd;
          font-size: 12px;
          line-height: 1.7;
        }

        .empty {
          padding: 42px 18px;
          border: 1px dashed #dce3ed;
          border-radius: 12px;
          color: #718096;
          background: #fbfcfe;
          text-align: center;
          font-size: 13px;
          line-height: 1.7;
        }

        .empty-icon {
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          margin: 0 auto 12px;
          border-radius: 13px;
          color: #f47719;
          background: #fff0e5;
          font-size: 22px;
        }

        @media (max-width: 850px) {
          .stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 700px) {
          .prescriptions-page {
            padding: 16px;
          }

          .hero {
            padding: 20px;
          }

          .hero-icon {
            display: none;
          }

          .panel {
            padding: 17px;
          }

          .order-card {
            padding: 15px;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .field.full {
            grid-column: auto;
          }
        }

        @media (max-width: 450px) {
          .stats {
            grid-template-columns: 1fr;
          }

          .review-actions .button {
            width: 100%;
          }

          .image-link {
            width: 90px;
            height: 90px;
          }
        }
      `}</style>

      <a href="/pharmacy" className="back-link">
        ← Pharmacy Dashboard
      </a>

      <section className="hero">
        <div>
          <div className="eyebrow">JUONE · PHARMACY / PRESCRIPTIONS</div>
          <h1>Prescription Review</h1>
          <p>
            Review customer-uploaded prescriptions, verify medicine details,
            and record the pharmacist's decision before accepting an order.
          </p>
        </div>
        <div className="hero-icon">Rx</div>
      </section>

      <div className="notice">
        <strong>Pharmacist review required.</strong> A registered pharmacist
        must check the prescription before the order can be accepted.
        Rejecting a prescription cancels the order and flags a refund.
      </div>

      {error && (
        <div className="message error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="message success" role="status">
          {success}
        </div>
      )}

      <section className="stats">
        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Awaiting review</span>
            <span className="stat-icon">◷</span>
          </div>
          <p className="stat-value">{pendingCount}</p>
          <div className="stat-note">Prescriptions to check</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Approved</span>
            <span className="stat-icon">✓</span>
          </div>
          <p className="stat-value">{approvedCount}</p>
          <div className="stat-note">Approved prescriptions</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Rejected</span>
            <span className="stat-icon">×</span>
          </div>
          <p className="stat-value">{rejectedCount}</p>
          <div className="stat-note">Rejected prescriptions</div>
        </article>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2 className="panel-title">Prescription orders</h2>
            <p className="panel-description">
              Select a tab to review pending or previously reviewed
              prescriptions.
            </p>
          </div>
        </div>

        <div className="tabs">
          <button
            type="button"
            className={`tab ${tab === "PENDING" ? "active" : ""}`}
            onClick={() => setTab("PENDING")}
          >
            To review
            <span className="tab-count">({pendingCount})</span>
          </button>

          <button
            type="button"
            className={`tab ${tab === "REVIEWED" ? "active" : ""}`}
            onClick={() => setTab("REVIEWED")}
          >
            Reviewed
          </button>
        </div>

        {loading ? (
          <div className="empty">Loading prescription orders...</div>
        ) : visible.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">Rx</div>
            <strong style={{ color: "#07152d" }}>
              {tab === "PENDING"
                ? "No prescriptions awaiting review"
                : "No reviewed prescriptions yet"}
            </strong>
            <p>
              {tab === "PENDING"
                ? "New prescription orders will appear here."
                : "Approved and rejected prescriptions will appear here."}
            </p>
          </div>
        ) : (
          visible.map((order) => {
            const form = forms[order.id] ?? {
              name: "",
              reg: "",
              reason: REJECT_REASONS[0],
            };

            return (
              <article className="order-card" key={order.id}>
                <div className="order-heading">
                  <div>
                    <div className="order-number">
                      Order #{order.orderNumber}
                    </div>

                    <div className="order-meta">
                      {order.customerName}
                      {order.customerPhone
                        ? ` · ${order.customerPhone}`
                        : ""}
                    </div>

                    <div className="order-meta">
                      Order status:{" "}
                      <span className="pill order-status">
                        {order.orderStatus || "UNKNOWN"}
                      </span>
                    </div>
                  </div>

                  <span className={`pill ${statusClass(order.rxStatus)}`}>
                    {order.rxStatus}
                  </span>
                </div>

                <div className="items-box">
                  <span className="items-label">Medicines ordered</span>
                  <div className="items-text">
                    {order.items || "No medicine details available"}
                  </div>
                </div>

                <div className="image-section">
                  <div className="section-label">
                    Uploaded prescription
                  </div>

                  {order.imageURLs.length === 0 ? (
                    <div className="no-image">
                      No prescription image was uploaded.
                    </div>
                  ) : (
                    <div className="image-grid">
                      {order.imageURLs.map((url, index) => (
                        <a
                          key={`${url}-${index}`}
                          className="image-link"
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          title="Open prescription image"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            className="prescription-image"
                            src={url}
                            alt={`Prescription ${index + 1}`}
                          />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                {order.rxStatus === "PENDING" ? (
                  <div className="review-section">
                    <h3 className="review-title">
                      Pharmacist review details
                    </h3>

                    <div className="form-grid">
                      <div className="field">
                        <label htmlFor={`pharmacist-${order.id}`}>
                          Pharmacist name
                        </label>
                        <input
                          id={`pharmacist-${order.id}`}
                          value={form.name}
                          onChange={(e) =>
                            setField(order.id, { name: e.target.value })
                          }
                          placeholder="Enter pharmacist name"
                        />
                      </div>

                      <div className="field">
                        <label htmlFor={`registration-${order.id}`}>
                          Registration number
                        </label>
                        <input
                          id={`registration-${order.id}`}
                          value={form.reg}
                          onChange={(e) =>
                            setField(order.id, { reg: e.target.value })
                          }
                          placeholder="Enter registration number"
                        />
                      </div>

                      <div className="field full">
                        <label htmlFor={`reason-${order.id}`}>
                          Rejection reason
                        </label>
                        <select
                          id={`reason-${order.id}`}
                          value={form.reason}
                          onChange={(e) =>
                            setField(order.id, { reason: e.target.value })
                          }
                        >
                          {REJECT_REASONS.map((reason) => (
                            <option key={reason} value={reason}>
                              {reason}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="review-actions">
                      <button
                        type="button"
                        className="button approve"
                        disabled={busyId === order.id}
                        onClick={() => void review(order, "APPROVE")}
                      >
                        {busyId === order.id
                          ? "Processing..."
                          : "✓ Approve prescription"}
                      </button>

                      <button
                        type="button"
                        className="button reject"
                        disabled={busyId === order.id}
                        onClick={() => void review(order, "REJECT")}
                      >
                        {busyId === order.id
                          ? "Processing..."
                          : "✕ Reject prescription"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="reviewed-note">
                    {order.rxStatus === "APPROVED"
                      ? `Approved by ${order.pharmacistName || "pharmacist"}.`
                      : `Rejected: ${
                          order.rejectionReason || "No reason recorded"
                        }.`}
                  </div>
                )}
              </article>
            );
          })
        )}
      </section>
    </main>
  );
}
