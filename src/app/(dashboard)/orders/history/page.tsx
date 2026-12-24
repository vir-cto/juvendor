"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type OrderItem = {
  id: string;
  name: string;
  quantity: number;
  unitPricePaise: number;
  totalPricePaise: number;
};

type OrderRecord = {
  id: string;
  applicationId: string;
  ownerUid: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  orderType: string;
  items: OrderItem[];
  orderStatus: string;
  paymentStatus: string;
  totalAmountPaise: number;
  currency: string;
  createdAt: unknown;
  completedAt: unknown;
};

const HISTORY_STATUSES = [
  "ALL",
  "DELIVERED",
  "RETURNED",
  "AUTO_REJECTED",
  "EXPIRED",
  "CANCELLED",
  "REJECTED",
  "REFUNDED",
  "FAILED",
  "COMPLETED",
];

const PAYMENT_STATUSES = [
  "ALL",
  "PAID",
  "PENDING",
  "FAILED",
  "REFUNDED",
  "PARTIALLY_REFUNDED",
];

function normaliseStatus(value: unknown) {
  return String(value ?? "PENDING").trim().toUpperCase();
}

function humanise(value: string) {
  const text = value.replaceAll("_", " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatAmount(amountPaise: number, currency = "INR") {
  const amount = Number.isFinite(amountPaise) ? amountPaise / 100 : 0;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `₹${amount.toLocaleString("en-IN")}`;
  }
}

function timestampToMillis(value: unknown): number {
  if (
    typeof value === "object" &&
    value !== null &&
    "toMillis" in value &&
    typeof (value as { toMillis: () => number }).toMillis === "function"
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }

  if (typeof value === "string" || typeof value === "number") {
    const result = new Date(value).getTime();
    return Number.isFinite(result) ? result : 0;
  }

  return 0;
}

function formatDate(value: unknown) {
  const millis = timestampToMillis(value);
  if (!millis) return "—";

  return new Date(millis).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function parseItems(value: unknown): OrderItem[] {
  if (!Array.isArray(value)) return [];

  return value.map((raw, index) => {
    const item =
      typeof raw === "object" && raw !== null
        ? (raw as Record<string, unknown>)
        : {};

    const quantity = Math.max(0, Number(item.quantity ?? 0));
    const unitPricePaise = Math.max(
      0,
      Number(item.unitPricePaise ?? item.pricePaise ?? 0)
    );

    return {
      id: String(item.id ?? item.productId ?? index),
      name: String(item.name ?? item.productName ?? "Item"),
      quantity,
      unitPricePaise,
      totalPricePaise: Number(
        item.totalPricePaise ?? quantity * unitPricePaise
      ),
    };
  });
}

function statusClass(status: string) {
  const value = normaliseStatus(status);
  if (["COMPLETED", "PAID"].includes(value)) return "status status-green";
  if (["CANCELLED", "REJECTED", "FAILED", "REFUNDED"].includes(value))
    return "status status-red";
  if (["PENDING", "PLACED"].includes(value)) return "status status-orange";
  return "status status-grey";
}

function typeClass(type: string) {
  switch (normaliseStatus(type)) {
    case "FOOD":
      return "type-pill type-food";
    case "MART":
      return "type-pill type-mart";
    case "PHARMACY":
      return "type-pill type-pharmacy";
    case "SHOPPING":
      return "type-pill type-shopping";
    default:
      return "type-pill";
  }
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
      <path d="M7.5 3v4M16.5 3v4M4 9.5h16" />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3.5 12a8.5 8.5 0 1 0 2.4-5.9L3.5 8.5" />
      <path d="M3.5 3.8v4.7h4.7M12 7.5V12l3.2 2" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.2 2.6 2.6 5.5-5.6" />
    </svg>
  );
}

function CancelIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="m9 9 6 6m0-6-6 6" />
    </svg>
  );
}

function RefundIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 8a8 8 0 1 1-.2 7M4 4v4h4" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function AmountIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M7 9h.01M17 15h.01M9 12h6" />
    </svg>
  );
}

function StatCard({
  label,
  value,
  tone,
  icon,
}: {
  label: string;
  value: string | number;
  tone: "orange" | "green" | "red" | "navy";
  icon: React.ReactNode;
}) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-copy">
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{value}</strong>
      </div>
    </article>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="detail-item">
      <span>{label}</span>
      <strong>{value || "—"}</strong>
    </div>
  );
}

export default function OrderHistoryPage() {
  const { user, applicationId } = useVendorDashboard();

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const ordersQuery = query(
      collection(db, "vendor_orders"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", user.uid)
    );

    return onSnapshot(
      ordersQuery,
      (snapshot) => {
        const parsed: OrderRecord[] = snapshot.docs.map((item) => {
          const data = item.data();

          return {
            id: item.id,
            applicationId: String(data.applicationId ?? ""),
            ownerUid: String(data.ownerUid ?? ""),
            orderNumber: String(
              data.orderNumber ?? data.orderReference ?? item.id
            ),
            customerName: String(
              data.customerName ?? data.customer?.name ?? "Customer"
            ),
            customerPhone: String(
              data.customerPhone ?? data.customer?.phone ?? ""
            ),
            orderType: String(data.orderType ?? data.moduleId ?? "ORDER"),
            items: parseItems(data.items ?? data.orderItems),
            orderStatus: normaliseStatus(data.orderStatus ?? data.status),
            paymentStatus: normaliseStatus(data.paymentStatus),
            totalAmountPaise: Number(
              data.totalAmountPaise ??
                data.totalPaise ??
                data.amountPaise ??
                0
            ),
            currency: String(data.currency ?? "INR"),
            createdAt: data.createdAt ?? data.placedAt ?? null,
            completedAt: data.completedAt ?? data.closedAt ?? null,
          };
        });

        setOrders(
          parsed
            .filter((order) =>
              [
                "DELIVERED",
                "RETURNED",
                "AUTO_REJECTED",
                "EXPIRED",
                "COMPLETED",
                "CANCELLED",
                "REJECTED",
                "REFUNDED",
                "FAILED",
              ].includes(order.orderStatus)
            )
            .sort((a, b) => {
              const aDate = timestampToMillis(a.completedAt || a.createdAt);
              const bDate = timestampToMillis(b.completedAt || b.createdAt);
              return bDate - aDate;
            })
        );

        setLoading(false);
      },
      () => {
        setError(
          "Unable to load order history. Please refresh and try again."
        );
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !term ||
        order.orderNumber.toLowerCase().includes(term) ||
        order.customerName.toLowerCase().includes(term) ||
        order.customerPhone.toLowerCase().includes(term) ||
        order.items.some((item) => item.name.toLowerCase().includes(term));

      const matchesStatus =
        statusFilter === "ALL" || order.orderStatus === statusFilter;

      const matchesPayment =
        paymentFilter === "ALL" || order.paymentStatus === paymentFilter;

      const orderDate = timestampToMillis(
        order.completedAt || order.createdAt
      );
      const day = orderDate
        ? new Date(orderDate).toISOString().slice(0, 10)
        : "";

      const matchesStart = !startDate || (day !== "" && day >= startDate);
      const matchesEnd = !endDate || (day !== "" && day <= endDate);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPayment &&
        matchesStart &&
        matchesEnd
      );
    });
  }, [orders, search, statusFilter, paymentFilter, startDate, endDate]);

  const completedCount = orders.filter(
    (order) => order.orderStatus === "DELIVERED" || order.orderStatus === "COMPLETED"
  ).length;

  const cancelledCount = orders.filter((order) =>
    ["CANCELLED", "REJECTED"].includes(order.orderStatus)
  ).length;

  const refundedCount = orders.filter(
    (order) =>
      order.orderStatus === "REFUNDED" ||
      order.paymentStatus === "REFUNDED"
  ).length;

  const completedPaidTotal = orders
    .filter(
      (order) =>
        (order.orderStatus === "DELIVERED" || order.orderStatus === "COMPLETED") &&
        order.paymentStatus === "PAID"
    )
    .reduce((sum, order) => sum + order.totalAmountPaise, 0);

  const hasFilters =
    Boolean(search || startDate || endDate) ||
    statusFilter !== "ALL" ||
    paymentFilter !== "ALL";

  function resetFilters() {
    setSearch("");
    setStatusFilter("ALL");
    setPaymentFilter("ALL");
    setStartDate("");
    setEndDate("");
  }

  return (
    <main className="oh-page">
      <div className="oh-shell">
        <header className="oh-header">
          <div className="header-copy">
            <Link href="/orders/live" className="back-link">
              <span aria-hidden="true">←</span> Live orders
            </Link>
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              ORDER MANAGEMENT
            </div>
            <h1>Order history</h1>
            <p className="page-subtitle">
              Keep track of completed orders, cancellations and refunds in one
              place.
            </p>
          </div>

          <div className="header-actions">
            <div className="header-icon" aria-hidden="true">
              <HistoryIcon />
            </div>
            <div>
              <span className="header-meta-label">YOUR RECORDS</span>
              <strong>{loading ? "Loading..." : `${orders.length} orders`}</strong>
            </div>
          </div>
        </header>

        {error && <div className="alert alert-error">{error}</div>}
        {!user && (
          <div className="alert alert-warn">Sign in to view order history.</div>
        )}
        {user && !applicationId && (
          <div className="alert alert-warn">
            Your vendor application could not be identified.
          </div>
        )}

        <section className="stats-grid" aria-label="Order history summary">
          <StatCard
            tone="navy"
            label="Closed orders"
            value={loading ? "—" : orders.length}
            icon={<HistoryIcon />}
          />
          <StatCard
            tone="green"
            label="Completed orders"
            value={loading ? "—" : completedCount}
            icon={<CheckIcon />}
          />
          <StatCard
            tone="red"
            label="Cancelled / rejected"
            value={loading ? "—" : cancelledCount}
            icon={<CancelIcon />}
          />
          <StatCard
            tone="orange"
            label="Refunded orders"
            value={loading ? "—" : refundedCount}
            icon={<RefundIcon />}
          />
          <StatCard
            tone="navy"
            label="Completed & paid"
            value={loading ? "—" : formatAmount(completedPaidTotal)}
            icon={<AmountIcon />}
          />
        </section>

        <section className="history-panel">
          <div className="panel-heading">
            <div>
              <h2>Past orders</h2>
              <p>Search and filter your previous transactions.</p>
            </div>
            <span className="result-count">
              {loading ? "…" : `${filteredOrders.length} results`}
            </span>
          </div>

          <div className="filters">
            <label className="search-box">
              <SearchIcon />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search order, customer, phone or item"
                aria-label="Search order history"
              />
            </label>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by order status"
            >
              {HISTORY_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status === "ALL" ? "All order statuses" : humanise(status)}
                </option>
              ))}
            </select>

            <select
              value={paymentFilter}
              onChange={(event) => setPaymentFilter(event.target.value)}
              aria-label="Filter by payment status"
            >
              {PAYMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status === "ALL"
                    ? "All payment statuses"
                    : humanise(status)}
                </option>
              ))}
            </select>

            <label className="date-field">
              <CalendarIcon />
              <input
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                aria-label="Start date"
              />
            </label>

            <label className="date-field">
              <CalendarIcon />
              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(event) => setEndDate(event.target.value)}
                aria-label="End date"
              />
            </label>

            {hasFilters && (
              <button type="button" className="reset-button" onClick={resetFilters}>
                Clear filters
              </button>
            )}
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="loader" />
              <strong>Loading your order history</strong>
              <span>Please wait a moment...</span>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <HistoryIcon />
              </div>
              <h3>
                {orders.length === 0
                  ? "No order history yet"
                  : "No matching orders"}
              </h3>
              <p>
                {orders.length === 0
                  ? "Completed and closed orders will appear here."
                  : "Try adjusting your search or filters to find an order."}
              </p>
              {hasFilters && (
                <button type="button" className="primary-button" onClick={resetFilters}>
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="desktop-table-wrap">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>ORDER</th>
                      <th>CUSTOMER</th>
                      <th>ITEMS</th>
                      <th>AMOUNT</th>
                      <th>ORDER STATUS</th>
                      <th>PAYMENT</th>
                      <th>DATE</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order) => (
                      <tr key={order.id}>
                        <td>
                          <strong className="order-number">
                            {order.orderNumber}
                          </strong>
                          <span className={typeClass(order.orderType)}>
                            {humanise(order.orderType)}
                          </span>
                        </td>
                        <td>
                          <strong className="customer-name">
                            {order.customerName}
                          </strong>
                          <small>{order.customerPhone || "Phone not provided"}</small>
                        </td>
                        <td>
                          <strong>
                            {order.items.length}{" "}
                            {order.items.length === 1 ? "item type" : "item types"}
                          </strong>
                          <small className="item-summary">
                            {order.items
                              .slice(0, 2)
                              .map((item) => `${item.name} × ${item.quantity}`)
                              .join(", ") || "Item details unavailable"}
                          </small>
                        </td>
                        <td className="amount-cell">
                          {formatAmount(order.totalAmountPaise, order.currency)}
                        </td>
                        <td>
                          <span className={statusClass(order.orderStatus)}>
                            {humanise(order.orderStatus)}
                          </span>
                        </td>
                        <td>
                          <span className={statusClass(order.paymentStatus)}>
                            {humanise(order.paymentStatus)}
                          </span>
                        </td>
                        <td className="date-cell">
                          {formatDate(order.completedAt || order.createdAt)}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="view-button"
                            onClick={() => setSelectedOrder(order)}
                          >
                            View details <span aria-hidden="true">→</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mobile-order-list">
                {filteredOrders.map((order) => (
                  <article className="mobile-order-card" key={order.id}>
                    <div className="mobile-card-top">
                      <div>
                        <strong className="order-number">{order.orderNumber}</strong>
                        <span className={typeClass(order.orderType)}>
                          {humanise(order.orderType)}
                        </span>
                      </div>
                      <span className={statusClass(order.orderStatus)}>
                        {humanise(order.orderStatus)}
                      </span>
                    </div>
                    <div className="mobile-customer">
                      <strong>{order.customerName}</strong>
                      <small>{order.customerPhone || "Phone not provided"}</small>
                    </div>
                    <div className="mobile-order-info">
                      <div>
                        <span>Amount</span>
                        <strong>
                          {formatAmount(order.totalAmountPaise, order.currency)}
                        </strong>
                      </div>
                      <div>
                        <span>Payment</span>
                        <span className={statusClass(order.paymentStatus)}>
                          {humanise(order.paymentStatus)}
                        </span>
                      </div>
                    </div>
                    <div className="mobile-card-bottom">
                      <small>{formatDate(order.completedAt || order.createdAt)}</small>
                      <button
                        type="button"
                        className="view-button"
                        onClick={() => setSelectedOrder(order)}
                      >
                        View details <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>

        <p className="footer-note">
          <span className="note-mark">i</span>
          Financial totals are calculated from order records marked PAID. They
          are not settlement or payout statements; use the authorised financials
          module for accounting and reconciliation.
        </p>
      </div>

      {selectedOrder && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedOrder(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="history-order-dialog-title"
            className="order-modal"
          >
            <div className="modal-header">
              <div>
                <span className="modal-eyebrow">ORDER DETAILS</span>
                <h2 id="history-order-dialog-title">
                  {selectedOrder.orderNumber}
                </h2>
                <span className={typeClass(selectedOrder.orderType)}>
                  {humanise(selectedOrder.orderType)}
                </span>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                ×
              </button>
            </div>

            <div className="modal-status-row">
              <span className={statusClass(selectedOrder.orderStatus)}>
                {humanise(selectedOrder.orderStatus)}
              </span>
              <span className={statusClass(selectedOrder.paymentStatus)}>
                {humanise(selectedOrder.paymentStatus)}
              </span>
            </div>

            <div className="detail-grid">
              <Detail label="Customer" value={selectedOrder.customerName} />
              <Detail label="Phone" value={selectedOrder.customerPhone || "—"} />
              <Detail label="Order type" value={humanise(selectedOrder.orderType)} />
              <Detail label="Order status" value={humanise(selectedOrder.orderStatus)} />
              <Detail label="Payment status" value={humanise(selectedOrder.paymentStatus)} />
              <Detail label="Placed at" value={formatDate(selectedOrder.createdAt)} />
              <Detail
                label="Completed / closed at"
                value={formatDate(selectedOrder.completedAt)}
              />
            </div>

            <div className="modal-section-title">
              <h3>Order items</h3>
              <span>
                {selectedOrder.items.length}{" "}
                {selectedOrder.items.length === 1 ? "item type" : "item types"}
              </span>
            </div>

            {selectedOrder.items.length === 0 ? (
              <p className="no-items">No item details available.</p>
            ) : (
              <div className="modal-items">
                {selectedOrder.items.map((item, index) => (
                  <div className="modal-item-row" key={`${item.id}-${index}`}>
                    <div className="modal-item-main">
                      <strong>{item.name}</strong>
                      <small>
                        Qty: {item.quantity} ×{" "}
                        {formatAmount(item.unitPricePaise, selectedOrder.currency)}
                      </small>
                    </div>
                    <strong>
                      {formatAmount(item.totalPricePaise, selectedOrder.currency)}
                    </strong>
                  </div>
                ))}
              </div>
            )}

            <div className="modal-total">
              <span>Total recorded amount</span>
              <strong>
                {formatAmount(
                  selectedOrder.totalAmountPaise,
                  selectedOrder.currency
                )}
              </strong>
            </div>

            <div className="modal-actions">
              <Link
                href={`/orders/${encodeURIComponent(selectedOrder.id)}`}
                className="primary-button"
              >
                Open full order
              </Link>
              <button
                type="button"
                className="secondary-button"
                onClick={() => setSelectedOrder(null)}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}

      <style jsx global>{`
        .oh-page {
          min-height: 100%;
          padding: 30px;
          color: #14213a;
          background: #f6f8fc;
        }
        .oh-shell {
          width: 100%;
          max-width: 1600px;
          margin: 0 auto;
        }
        .oh-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 24px;
          margin-bottom: 26px;
        }
        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 17px;
          color: #f47719;
          font-size: 13px;
          font-weight: 750;
          text-decoration: none;
        }
        .back-link:hover { color: #d95e08; }
        .back-link span { font-size: 19px; line-height: 1; }
        .eyebrow, .modal-eyebrow {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #e96c12;
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 1.45px;
        }
        .eyebrow-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #f47719;
          box-shadow: 0 0 0 4px #fff0e4;
        }
        .oh-header h1 {
          margin: 8px 0 7px;
          color: #07152d;
          font-size: clamp(27px, 3vw, 34px);
          line-height: 1.15;
          font-weight: 850;
          letter-spacing: -1px;
        }
        .page-subtitle {
          max-width: 680px;
          margin: 0;
          color: #68758a;
          font-size: 13px;
          line-height: 1.7;
        }
        .header-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border: 1px solid #e8edf5;
          border-radius: 13px;
          background: #fff;
          box-shadow: 0 4px 14px rgba(7, 21, 45, .04);
        }
        .header-icon {
          display: grid;
          width: 42px;
          height: 42px;
          place-items: center;
          border-radius: 12px;
          color: #f47719;
          background: #fff1e6;
        }
        .header-icon svg { width: 21px; height: 21px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        .header-meta-label {
          display: block;
          margin-bottom: 4px;
          color: #8a96a8;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1px;
        }
        .header-actions strong { color: #07152d; font-size: 13px; }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 23px;
        }
        .stat-card {
          display: flex;
          min-width: 0;
          align-items: center;
          gap: 13px;
          padding: 17px 16px;
          border: 1px solid #e8edf4;
          border-radius: 15px;
          background: #fff;
          box-shadow: 0 4px 13px rgba(7, 21, 45, .035);
          transition: transform .18s ease, box-shadow .18s ease;
        }
        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(7, 21, 45, .07);
        }
        .stat-icon {
          display: grid;
          flex: 0 0 45px;
          width: 45px;
          height: 45px;
          place-items: center;
          border-radius: 13px;
        }
        .stat-icon svg { width: 23px; height: 23px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
        .stat-orange .stat-icon { color: #e8790d; background: #fff2e5; }
        .stat-green .stat-icon { color: #198443; background: #eaf8ee; }
        .stat-red .stat-icon { color: #c33b35; background: #fff0ef; }
        .stat-navy .stat-icon { color: #183d70; background: #edf3fb; }
        .stat-copy { min-width: 0; }
        .stat-label {
          display: block;
          color: #748096;
          font-size: 11px;
          line-height: 1.45;
          font-weight: 650;
        }
        .stat-value {
          display: block;
          overflow-wrap: anywhere;
          margin-top: 5px;
          color: #07152d;
          font-size: 25px;
          line-height: 1.1;
          font-weight: 850;
          letter-spacing: -.5px;
        }
        .stat-orange .stat-value { color: #e96c12; }
        .stat-green .stat-value { color: #198443; }
        .stat-red .stat-value { color: #c33b35; }
        .stat-navy:last-child .stat-value { font-size: 18px; }
        .history-panel {
          padding: 21px;
          border: 1px solid #e7ecf3;
          border-radius: 17px;
          background: #fff;
          box-shadow: 0 5px 18px rgba(7, 21, 45, .04);
        }
        .panel-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          margin-bottom: 18px;
        }
        .panel-heading h2 {
          margin: 0 0 5px;
          color: #07152d;
          font-size: 17px;
          font-weight: 800;
          letter-spacing: -.25px;
        }
        .panel-heading p { margin: 0; color: #8792a4; font-size: 11px; }
        .result-count {
          flex: 0 0 auto;
          padding: 7px 10px;
          border: 1px solid #f5dfcf;
          border-radius: 30px;
          color: #bd5b13;
          background: #fff8f2;
          font-size: 10px;
          font-weight: 800;
        }
        .filters {
          display: grid;
          grid-template-columns: minmax(220px, 1.7fr) repeat(2, minmax(145px, 1fr)) repeat(2, minmax(145px, .9fr)) auto;
          gap: 10px;
          align-items: center;
          margin-bottom: 18px;
        }
        .search-box, .date-field, .filters select {
          display: flex;
          width: 100%;
          min-width: 0;
          height: 43px;
          align-items: center;
          gap: 9px;
          padding: 0 12px;
          border: 1px solid #dfe5ee;
          border-radius: 9px;
          background: #fff;
          color: #27364e;
          transition: border-color .15s ease, box-shadow .15s ease;
        }
        .search-box:focus-within, .date-field:focus-within, .filters select:focus {
          outline: none;
          border-color: #f49a5a;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, .10);
        }
        .search-box svg, .date-field svg {
          flex: 0 0 17px;
          width: 17px;
          height: 17px;
          fill: none;
          stroke: #7d899b;
          stroke-width: 1.8;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .search-box input, .date-field input {
          width: 100%;
          min-width: 0;
          border: 0;
          outline: 0;
          color: #27364e;
          background: transparent;
          font: inherit;
          font-size: 11px;
        }
        .search-box input::placeholder { color: #9aa4b3; }
        .date-field input { color: #66748a; }
        .filters select {
          appearance: auto;
          font-size: 11px;
          cursor: pointer;
        }
        .reset-button, .secondary-button {
          min-height: 40px;
          padding: 0 13px;
          border: 1px solid #f2c9ad;
          border-radius: 9px;
          color: #bd5b13;
          background: #fff;
          font-size: 11px;
          font-weight: 750;
          cursor: pointer;
          transition: background .15s ease, border-color .15s ease;
        }
        .reset-button:hover, .secondary-button:hover {
          border-color: #f47719;
          background: #fff7f1;
        }
        .desktop-table-wrap {
          overflow-x: auto;
          border: 1px solid #e8edf3;
          border-radius: 12px;
        }
        .history-table {
          width: 100%;
          min-width: 1030px;
          border-collapse: separate;
          border-spacing: 0;
          text-align: left;
        }
        .history-table th {
          padding: 13px 14px;
          color: #66748a;
          background: #f7f9fc;
          border-bottom: 1px solid #e8edf3;
          font-size: 9px;
          font-weight: 850;
          letter-spacing: .7px;
          white-space: nowrap;
        }
        .history-table td {
          padding: 14px;
          border-bottom: 1px solid #edf0f5;
          color: #26354c;
          font-size: 11px;
          vertical-align: middle;
        }
        .history-table tbody tr:last-child td { border-bottom: 0; }
        .history-table tbody tr { transition: background .15s ease; }
        .history-table tbody tr:hover { background: #fffaf6; }
        .history-table td strong { display: block; color: #17253d; font-size: 11px; }
        .history-table td small {
          display: block;
          max-width: 190px;
          margin-top: 5px;
          overflow: hidden;
          color: #8994a5;
          font-size: 10px;
          line-height: 1.45;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .history-table .order-number { margin-bottom: 7px; color: #07152d; font-size: 12px; font-weight: 850; }
        .history-table .amount-cell { color: #07152d; font-size: 12px; font-weight: 850; white-space: nowrap; }
        .history-table .date-cell { min-width: 130px; color: #69768a; font-size: 10px; line-height: 1.5; }
        .type-pill, .status {
          display: inline-flex;
          width: fit-content;
          align-items: center;
          justify-content: center;
          padding: 5px 8px;
          border-radius: 20px;
          font-size: 9px;
          line-height: 1.2;
          font-weight: 850;
          white-space: nowrap;
        }
        .type-food { color: #b9570c; background: #fff0e3; }
        .type-mart { color: #17763d; background: #e9f8ed; }
        .type-pharmacy { color: #6c35b6; background: #f2eaff; }
        .type-shopping { color: #245eaa; background: #eaf2ff; }
        .type-pill:not(.type-food):not(.type-mart):not(.type-pharmacy):not(.type-shopping) { color: #59677c; background: #eef1f5; }
        .status-green { color: #18783e; background: #e8f7ec; }
        .status-red { color: #b52d2d; background: #ffeded; }
        .status-orange { color: #b65a0b; background: #fff1e3; }
        .status-grey { color: #59677c; background: #eef1f5; }
        .view-button {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 8px 10px;
          border: 1px solid #f1c7a8;
          border-radius: 8px;
          color: #c35e12;
          background: #fff;
          font-size: 10px;
          font-weight: 800;
          white-space: nowrap;
          cursor: pointer;
          transition: color .15s ease, background .15s ease, border-color .15s ease;
        }
        .view-button:hover { color: #fff; border-color: #f47719; background: #f47719; }
        .view-button span { font-size: 14px; line-height: 10px; }
        .mobile-order-list { display: none; }
        .loading-state, .empty-state {
          display: flex;
          min-height: 245px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 30px 18px;
          border: 1px dashed #dfe5ee;
          border-radius: 12px;
          background: #fbfcfe;
          text-align: center;
        }
        .loader {
          width: 29px;
          height: 29px;
          margin-bottom: 14px;
          border: 3px solid #ffe3d0;
          border-top-color: #f47719;
          border-radius: 50%;
          animation: oh-spin .8s linear infinite;
        }
        @keyframes oh-spin { to { transform: rotate(360deg); } }
        .loading-state strong { color: #1b2b44; font-size: 13px; }
        .loading-state span { margin-top: 6px; color: #8a96a8; font-size: 11px; }
        .empty-icon {
          display: grid;
          width: 58px;
          height: 58px;
          place-items: center;
          margin-bottom: 13px;
          border-radius: 18px;
          color: #e87518;
          background: #fff0e4;
        }
        .empty-icon svg { width: 28px; height: 28px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
        .empty-state h3 { margin: 0; color: #14213a; font-size: 15px; }
        .empty-state p { max-width: 360px; margin: 7px 0 15px; color: #8490a2; font-size: 11px; line-height: 1.6; }
        .primary-button {
          display: inline-flex;
          min-height: 40px;
          align-items: center;
          justify-content: center;
          padding: 0 16px;
          border: 1px solid #f47719;
          border-radius: 9px;
          color: #fff;
          background: #f47719;
          font-size: 11px;
          font-weight: 800;
          text-decoration: none;
          cursor: pointer;
          transition: background .15s ease, transform .15s ease;
        }
        .primary-button:hover { transform: translateY(-1px); background: #df650e; }
        .footer-note {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          margin: 15px 2px 0;
          color: #8994a5;
          font-size: 10px;
          line-height: 1.65;
        }
        .note-mark {
          display: grid;
          flex: 0 0 16px;
          width: 16px;
          height: 16px;
          place-items: center;
          margin-top: 1px;
          border-radius: 50%;
          color: #60718b;
          background: #e9eef5;
          font-size: 10px;
          font-weight: 850;
        }
        .alert {
          margin-bottom: 15px;
          padding: 12px 14px;
          border-radius: 10px;
          font-size: 12px;
        }
        .alert-error { color: #a52b2b; border: 1px solid #f5d0d0; background: #fff2f2; }
        .alert-warn { color: #9a520f; border: 1px solid #f4d8bc; background: #fff7ed; }
        .modal-backdrop {
          position: fixed;
          z-index: 1000;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(5, 17, 37, .58);
          backdrop-filter: blur(4px);
        }
        .order-modal {
          width: 100%;
          max-width: 690px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 25px;
          border: 1px solid rgba(255,255,255,.7);
          border-radius: 19px;
          background: #fff;
          box-shadow: 0 25px 80px rgba(3, 15, 34, .25);
          animation: oh-modal-in .18s ease-out;
        }
        @keyframes oh-modal-in { from { opacity: 0; transform: translateY(8px) scale(.99); } to { opacity: 1; transform: translateY(0) scale(1); } }
        .modal-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
        .modal-header h2 { margin: 7px 0 10px; color: #07152d; font-size: 22px; font-weight: 850; }
        .modal-close {
          display: grid;
          flex: 0 0 35px;
          width: 35px;
          height: 35px;
          place-items: center;
          border: 1px solid #e6ebf2;
          border-radius: 10px;
          color: #526078;
          background: #fff;
          font-size: 23px;
          cursor: pointer;
        }
        .modal-close:hover { color: #c65d13; border-color: #f4c9aa; background: #fff8f2; }
        .modal-status-row { display: flex; flex-wrap: wrap; gap: 8px; margin: 17px 0; }
        .detail-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        .detail-item {
          min-width: 0;
          padding: 12px 13px;
          border: 1px solid #e9edf3;
          border-radius: 10px;
          background: #fbfcfe;
        }
        .detail-item span { display: block; margin-bottom: 6px; color: #8a96a8; font-size: 9px; font-weight: 750; text-transform: uppercase; letter-spacing: .55px; }
        .detail-item strong { display: block; overflow-wrap: anywhere; color: #1a2941; font-size: 12px; }
        .modal-section-title { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 22px 0 10px; }
        .modal-section-title h3 { margin: 0; color: #14213a; font-size: 14px; }
        .modal-section-title span { color: #8a96a8; font-size: 10px; }
        .modal-items { overflow: hidden; border: 1px solid #e9edf3; border-radius: 11px; }
        .modal-item-row { display: flex; align-items: center; justify-content: space-between; gap: 15px; padding: 13px 14px; border-bottom: 1px solid #edf0f5; }
        .modal-item-row:last-child { border-bottom: 0; }
        .modal-item-main { min-width: 0; }
        .modal-item-main strong { display: block; color: #1a2941; font-size: 12px; }
        .modal-item-main small { display: block; margin-top: 5px; color: #8a96a8; font-size: 10px; }
        .modal-item-row > strong { color: #07152d; font-size: 12px; white-space: nowrap; }
        .no-items { color: #8994a5; font-size: 11px; }
        .modal-total { display: flex; align-items: center; justify-content: space-between; gap: 15px; padding: 17px 2px; border-bottom: 1px solid #e9edf3; color: #526078; font-size: 12px; }
        .modal-total strong { color: #07152d; font-size: 18px; font-weight: 850; }
        .modal-actions { display: flex; justify-content: flex-end; gap: 9px; margin-top: 19px; }
        .secondary-button { min-height: 40px; padding: 0 16px; }
        @media (max-width: 1250px) {
          .stats-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
          .filters { grid-template-columns: repeat(3, minmax(0, 1fr)); }
          .search-box { grid-column: span 2; }
        }
        @media (max-width: 760px) {
          .oh-page { padding: 19px 15px 26px; }
          .oh-header { align-items: flex-start; flex-direction: column; gap: 15px; margin-bottom: 19px; }
          .header-actions { width: 100%; }
          .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; margin-bottom: 15px; }
          .stat-card { gap: 9px; padding: 12px 10px; border-radius: 12px; }
          .stat-icon { flex-basis: 37px; width: 37px; height: 37px; border-radius: 10px; }
          .stat-icon svg { width: 19px; height: 19px; }
          .stat-label { font-size: 9px; }
          .stat-value { font-size: 21px; }
          .stat-navy:last-child .stat-value { font-size: 14px; }
          .history-panel { padding: 14px; border-radius: 14px; }
          .panel-heading { align-items: flex-start; }
          .filters { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
          .search-box { grid-column: 1 / -1; }
          .filters select, .date-field { height: 41px; }
          .reset-button { grid-column: 1 / -1; }
          .desktop-table-wrap { display: none; }
          .mobile-order-list { display: grid; gap: 10px; }
          .mobile-order-card { padding: 14px; border: 1px solid #e8edf3; border-radius: 12px; background: #fff; }
          .mobile-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 9px; }
          .mobile-card-top > div { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; }
          .mobile-order-card .order-number { color: #07152d; font-size: 12px; font-weight: 850; }
          .mobile-customer { display: flex; flex-direction: column; gap: 3px; margin-top: 12px; }
          .mobile-customer strong { color: #24334b; font-size: 11px; }
          .mobile-customer small { color: #8994a5; font-size: 10px; }
          .mobile-order-info { display: flex; justify-content: space-between; gap: 12px; margin-top: 13px; padding: 11px 0; border-top: 1px solid #edf0f5; border-bottom: 1px solid #edf0f5; }
          .mobile-order-info > div { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
          .mobile-order-info > div > span:first-child { color: #8994a5; font-size: 9px; }
          .mobile-order-info strong { color: #07152d; font-size: 12px; }
          .mobile-card-bottom { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 11px; }
          .mobile-card-bottom small { color: #8994a5; font-size: 9px; }
          .footer-note { font-size: 9px; }
          .order-modal { padding: 19px; border-radius: 15px; }
        }
        @media (max-width: 420px) {
          .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .stat-card { align-items: flex-start; flex-direction: column; }
          .filters { grid-template-columns: 1fr; }
          .search-box, .reset-button { grid-column: auto; }
          .detail-grid { grid-template-columns: 1fr; }
          .modal-actions { flex-direction: column-reverse; }
          .modal-actions > * { width: 100%; }
          .mobile-card-bottom { align-items: flex-start; flex-direction: column; }
        }
      `}</style>
    </main>
  );
}
