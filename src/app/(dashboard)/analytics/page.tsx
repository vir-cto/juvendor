
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useVendorDashboard } from "@/components/dashboard/VendorDashboardContext";

type AnalyticsOrder = {
  id: string;
  applicationId: string;
  ownerUid: string;
  orderReference: string;
  orderStatus: string;
  paymentStatus: string;
  totalAmountPaise: number;
  createdAt: unknown;
  completedAt: unknown;
  currency: string;
};

function numberValue(value: unknown): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function timestamp(value: unknown): number {
  if (
    typeof value === "object" &&
    value !== null &&
    "toMillis" in value &&
    typeof value.toMillis === "function"
  ) {
    return value.toMillis();
  }

  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value).getTime();
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

function currency(value: number, code = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: code || "INR",
    maximumFractionDigits: 2,
  }).format(value / 100);
}

function normalise(value: unknown): string {
  return String(value ?? "PENDING").trim().toUpperCase();
}

function isPaid(status: string): boolean {
  return ["PAID", "SUCCESS", "COMPLETED", "CAPTURED"].includes(status);
}

function isCompleted(status: string): boolean {
  return ["COMPLETED", "DELIVERED", "FULFILLED"].includes(status);
}

function dateLabel(value: number, includeYear = false): string {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    ...(includeYear ? { year: "numeric" } : {}),
  });
}

export default function AnalyticsPage() {
  const { user, applicationId } = useVendorDashboard();

  const [orders, setOrders] = useState<AnalyticsOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("30_DAYS");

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
        const records: AnalyticsOrder[] = snapshot.docs.map((document) => {
          const data = document.data();

          return {
            id: document.id,
            applicationId: String(data.applicationId ?? ""),
            ownerUid: String(data.ownerUid ?? ""),
            orderReference: String(
              data.orderReference ?? data.orderNumber ?? document.id
            ),
            orderStatus: normalise(data.orderStatus ?? data.status),
            paymentStatus: normalise(data.paymentStatus),
            totalAmountPaise: numberValue(
              data.totalAmountPaise ??
                data.totalPaise ??
                data.amountPaise
            ),
            createdAt: data.createdAt ?? null,
            completedAt: data.completedAt ?? data.deliveredAt ?? null,
            currency: String(data.currency ?? "INR"),
          };
        });

        setOrders(records);
        setLoading(false);
      },
      () => {
        setError(
          "Unable to load analytics. Check Firestore permissions and confirm the orders schema."
        );
        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  const periodStart = useMemo(() => {
    const now = new Date();
    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();

    if (period === "TODAY") return today;
    if (period === "7_DAYS") return today - 6 * 24 * 60 * 60 * 1000;
    if (period === "30_DAYS") return today - 29 * 24 * 60 * 60 * 1000;
    if (period === "90_DAYS") return today - 89 * 24 * 60 * 60 * 1000;

    return 0;
  }, [period]);

  const filteredOrders = useMemo(
    () =>
      orders.filter(
        (order) => timestamp(order.createdAt) >= periodStart
      ),
    [orders, periodStart]
  );

  const metrics = useMemo(() => {
    const completedPaid = filteredOrders.filter(
      (order) =>
        isCompleted(order.orderStatus) && isPaid(order.paymentStatus)
    );

    const paidOrders = filteredOrders.filter((order) =>
      isPaid(order.paymentStatus)
    );

    const cancelled = filteredOrders.filter((order) =>
      ["CANCELLED", "REJECTED"].includes(order.orderStatus)
    );

    const active = filteredOrders.filter((order) =>
      [
        "PENDING",
        "CONFIRMED",
        "ACCEPTED",
        "PREPARING",
        "PROCESSING",
        "READY",
        "OUT_FOR_DELIVERY",
      ].includes(order.orderStatus)
    );

    const grossCompleted = completedPaid.reduce(
      (sum, order) => sum + order.totalAmountPaise,
      0
    );

    const paidValue = paidOrders.reduce(
      (sum, order) => sum + order.totalAmountPaise,
      0
    );

    const averageOrderValue =
      completedPaid.length > 0
        ? Math.round(grossCompleted / completedPaid.length)
        : 0;

    return {
      totalOrders: filteredOrders.length,
      completedOrders: completedPaid.length,
      activeOrders: active.length,
      cancelledOrders: cancelled.length,
      grossCompleted,
      paidValue,
      averageOrderValue,
      completionRate:
        filteredOrders.length > 0
          ? (completedPaid.length / filteredOrders.length) * 100
          : 0,
    };
  }, [filteredOrders]);

  const dailyData = useMemo(() => {
    const days =
      period === "TODAY"
        ? 1
        : period === "7_DAYS"
          ? 7
          : period === "90_DAYS"
            ? 30
            : 30;

    const now = new Date();
    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    return Array.from({ length: days }, (_, index) => {
      const day = new Date(today);
      day.setDate(today.getDate() - (days - index - 1));

      const start = day.getTime();
      const end = start + 24 * 60 * 60 * 1000;

      const dayOrders = filteredOrders.filter((order) => {
        const created = timestamp(order.createdAt);
        return created >= start && created < end;
      });

      const completed = dayOrders.filter(
        (order) =>
          isCompleted(order.orderStatus) && isPaid(order.paymentStatus)
      );

      return {
        label: dateLabel(start),
        orders: dayOrders.length,
        revenue: completed.reduce(
          (sum, order) => sum + order.totalAmountPaise,
          0
        ),
      };
    });
  }, [filteredOrders, period]);

  const maxDailyOrders = Math.max(
    1,
    ...dailyData.map((item) => item.orders)
  );

  const maxDailyRevenue = Math.max(
    1,
    ...dailyData.map((item) => item.revenue)
  );

  const statusCounts = useMemo(() => {
    const counts = new Map<string, number>();

    filteredOrders.forEach((order) => {
      counts.set(
        order.orderStatus,
        (counts.get(order.orderStatus) ?? 0) + 1
      );
    });

    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [filteredOrders]);

  const recentOrders = useMemo(
    () =>
      [...filteredOrders]
        .sort(
          (a, b) => timestamp(b.createdAt) - timestamp(a.createdAt)
        )
        .slice(0, 8),
    [filteredOrders]
  );

  const metricCards = [
    {
      label: "Total Orders",
      value: loading ? "—" : metrics.totalOrders,
      hint: "Orders created in selected period",
      icon: "🛍️",
      color: "orange",
    },
    {
      label: "Completed Paid Orders",
      value: loading ? "—" : metrics.completedOrders,
      hint: "Completed or delivered and paid",
      icon: "✓",
      color: "green",
    },
    {
      label: "Completed Order Value",
      value: loading ? "—" : currency(metrics.grossCompleted),
      hint: "Before commission and settlement adjustments",
      icon: "₹",
      color: "blue",
    },
    {
      label: "Average Order Value",
      value: loading ? "—" : currency(metrics.averageOrderValue),
      hint: "Completed paid order average",
      icon: "↗",
      color: "purple",
    },
    {
      label: "Active Orders",
      value: loading ? "—" : metrics.activeOrders,
      hint: "Orders currently in progress",
      icon: "⏳",
      color: "blue",
    },
    {
      label: "Cancelled / Rejected",
      value: loading ? "—" : metrics.cancelledOrders,
      hint: "Cancelled or rejected records",
      icon: "×",
      color: "red",
    },
  ];

  return (
    <main className="analytics-page">
      <style jsx>{`
        .analytics-page {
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
          margin-bottom: 22px;
        }

        .back-link {
          display: inline-block;
          margin-bottom: 12px;
          color: #f47719;
          font-size: 12px;
          font-weight: 800;
          text-decoration: none;
        }

        .eyebrow {
          margin: 0 0 7px;
          color: #f47719;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        h1 {
          margin: 0;
          color: #07152d;
          font-size: clamp(25px, 4vw, 34px);
          font-weight: 800;
        }

        .subtitle {
          max-width: 680px;
          margin: 9px 0 0;
          color: #718096;
          font-size: 13px;
          line-height: 1.7;
        }

        .period-select {
          min-height: 43px;
          padding: 10px 14px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          color: #17243a;
          background: white;
          font-size: 12px;
          font-weight: 700;
          outline: none;
        }

        .period-select:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.1);
        }

        .banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 22px;
          padding: 27px 30px;
          border-radius: 16px;
          color: white;
          background: linear-gradient(115deg, #07152d, #163761);
          box-shadow: 0 8px 24px rgba(7, 21, 45, 0.1);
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
          max-width: 650px;
          margin: 0;
          color: #d7e1ef;
          font-size: 13px;
          line-height: 1.8;
        }

        .banner-icon {
          display: grid;
          place-items: center;
          width: 76px;
          height: 76px;
          flex-shrink: 0;
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 20px;
          background: rgba(255, 255, 255, 0.1);
          font-size: 34px;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 20px;
        }

        .metric-card {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          min-width: 0;
          padding: 18px;
          border: 1px solid #e8edf4;
          border-radius: 13px;
          background: white;
          box-shadow: 0 4px 15px rgba(7, 21, 45, 0.035);
        }

        .metric-icon {
          display: grid;
          place-items: center;
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          border-radius: 12px;
          font-size: 19px;
          font-weight: 800;
        }

        .orange { background: #fff0e4; color: #d96510; }
        .green { background: #e8f8ef; color: #237a43; }
        .blue { background: #e9f1ff; color: #285aa5; }
        .purple { background: #f1edff; color: #7052b7; }
        .red { background: #fff0f0; color: #b42318; }

        .metric-copy {
          min-width: 0;
        }

        .metric-label {
          margin: 0 0 7px;
          color: #718096;
          font-size: 11px;
          font-weight: 700;
        }

        .metric-value {
          margin: 0;
          color: #07152d;
          font-size: clamp(20px, 2.5vw, 25px);
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .metric-hint {
          margin: 6px 0 0;
          color: #8995a6;
          font-size: 10px;
          line-height: 1.6;
        }

        .notice {
          margin-bottom: 20px;
          padding: 16px 18px;
          border: 1px solid #f5d8ad;
          border-radius: 11px;
          color: #865516;
          background: #fff8eb;
          font-size: 12px;
          line-height: 1.7;
        }

        .notice strong {
          color: #74420d;
        }

        .chart-grid,
        .lower-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 17px;
        }

        .card,
        .table-card {
          min-width: 0;
          padding: 19px;
          border: 1px solid #e8edf4;
          border-radius: 14px;
          background: white;
          box-shadow: 0 4px 15px rgba(7, 21, 45, 0.025);
        }

        .section-title {
          margin: 0;
          color: #07152d;
          font-size: 16px;
          font-weight: 800;
        }

        .card-subtitle {
          margin: 6px 0 0;
          color: #8490a1;
          font-size: 11px;
          line-height: 1.6;
        }

        .bar-chart {
          display: flex;
          align-items: stretch;
          gap: 5px;
          height: 205px;
          overflow-x: auto;
          padding: 14px 3px 0;
        }

        .bar-column {
          display: flex;
          flex: 1 0 18px;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          min-width: 18px;
        }

        .bar-value {
          height: 12px;
          color: #718096;
          font-size: 9px;
          white-space: nowrap;
        }

        .bar-area {
          display: flex;
          flex: 1;
          align-items: flex-end;
          width: 100%;
          overflow: hidden;
          border-radius: 5px 5px 0 0;
          background: #f3f6fa;
        }

        .order-bar,
        .revenue-bar {
          width: 100%;
          min-height: 0;
          border-radius: 5px 5px 0 0;
        }

        .order-bar {
          background: #f47719;
        }

        .revenue-bar {
          background: #254f83;
        }

        .bar-label {
          margin-top: 7px;
          color: #8490a1;
          font-size: 9px;
          white-space: nowrap;
          transform: rotate(-35deg);
          transform-origin: top center;
        }

        .chart-legend {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 24px;
          color: #8490a1;
          font-size: 10px;
        }

        .legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #254f83;
        }

        .status-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-top: 19px;
        }

        .status-header {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 7px;
        }

        .status-name {
          color: #435169;
          font-size: 11px;
          overflow-wrap: anywhere;
        }

        .status-count {
          color: #07152d;
          font-size: 11px;
        }

        .status-track {
          height: 7px;
          overflow: hidden;
          border-radius: 10px;
          background: #edf1f6;
        }

        .status-fill {
          height: 100%;
          border-radius: 10px;
          background: #f47719;
        }

        .status-percentage {
          margin-top: 4px;
          color: #8995a6;
          font-size: 9px;
          text-align: right;
        }

        .summary-list {
          margin-top: 17px;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 0;
          border-bottom: 1px solid #edf0f5;
        }

        .summary-label {
          color: #718096;
          font-size: 11px;
        }

        .summary-value {
          color: #07152d;
          font-size: 12px;
          text-align: right;
          overflow-wrap: anywhere;
        }

        .action-link {
          display: block;
          margin-top: 15px;
          color: #e66d12;
          font-size: 11px;
          font-weight: 800;
          text-decoration: none;
        }

        .action-link:hover {
          text-decoration: underline;
        }

        .table-card {
          padding: 0;
          overflow: hidden;
        }

        .table-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          padding: 18px 19px;
          border-bottom: 1px solid #edf0f5;
        }

        .table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          min-width: 650px;
          border-collapse: collapse;
          text-align: left;
          font-size: 12px;
          white-space: nowrap;
        }

        th {
          padding: 13px 15px;
          border-bottom: 1px solid #e8edf4;
          color: #64748b;
          background: #f8fafd;
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
        }

        td {
          padding: 14px 15px;
          border-bottom: 1px solid #edf0f5;
          color: #435169;
          vertical-align: middle;
        }

        tbody tr:last-child td {
          border-bottom: 0;
        }

        .empty {
          padding: 35px 15px;
          color: #8490a1;
          font-size: 12px;
          text-align: center;
        }

        .error {
          margin-bottom: 15px;
          padding: 13px 15px;
          border: 1px solid #f2c6c6;
          border-radius: 9px;
          color: #9b2525;
          background: #fff0f0;
          font-size: 12px;
          line-height: 1.6;
        }

        .footer-note {
          margin: 16px 0 0;
          color: #8490a1;
          font-size: 11px;
          line-height: 1.7;
        }

        @media (max-width: 1050px) {
          .stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .chart-grid,
          .lower-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 650px) {
          .analytics-page {
            padding: 17px;
          }

          .stats-grid {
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

          .period-select {
            width: 100%;
          }

          .card {
            padding: 16px;
          }
        }
      `}</style>

      <header className="header">
        <div>
          <Link href="/dashboard" className="back-link">
            ← Dashboard
          </Link>
          <p className="eyebrow">JUONE Vendor Portal</p>
          <h1>Analytics</h1>
          <p className="subtitle">
            Track order volume, completed paid order value and operational
            activity for your vendor application.
          </p>
        </div>

        <select
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
          className="period-select"
          aria-label="Select analytics period"
        >
          <option value="TODAY">Today</option>
          <option value="7_DAYS">Last 7 days</option>
          <option value="30_DAYS">Last 30 days</option>
          <option value="90_DAYS">Last 90 days</option>
          <option value="ALL">All available records</option>
        </select>
      </header>

      {error && <div className="error">{error}</div>}

      <section className="banner">
        <div>
          <div className="banner-label">BUSINESS INTELLIGENCE</div>
          <h2 className="banner-title">
            Understand your <span>business performance</span>
          </h2>
          <p className="banner-text">
            Monitor orders, completed paid order value and customer activity.
            Use the selected period to understand how your business is performing.
          </p>
        </div>
        <div className="banner-icon">📈</div>
      </section>

      <section className="stats-grid">
        {metricCards.map((item) => (
          <MetricCard
            key={item.label}
            label={item.label}
            value={item.value}
            hint={item.hint}
            icon={item.icon}
            color={item.color}
          />
        ))}
      </section>

      <section className="notice">
        <strong>Understanding your analytics</strong>
        <p style={{ margin: "7px 0 0", lineHeight: 1.7 }}>
          Revenue in this view means the total value of completed paid orders,
          not your final earnings or bank payout. Commissions, taxes, refunds,
          and settlement adjustments are shown in Financials and Settlements.
          All amounts depend on the values stored in your order documents.
        </p>
      </section>

      <section className="chart-grid">
        <article className="card">
          <h2 className="section-title">Daily Order Volume</h2>
          <p className="card-subtitle">
            Number of orders created per day
          </p>

          {loading ? (
            <div className="empty">Loading chart...</div>
          ) : (
            <div className="bar-chart">
              {dailyData.map((item, index) => (
                <div
                  key={`${item.label}-${index}`}
                  className="bar-column"
                >
                  <span className="bar-value">{item.orders}</span>
                  <div className="bar-area">
                    <div
                      className="order-bar"
                      style={{
                        height: `${Math.max(
                          item.orders > 0 ? 5 : 0,
                          (item.orders / maxDailyOrders) * 100
                        )}%`,
                      }}
                      title={`${item.label}: ${item.orders} orders`}
                    />
                  </div>
                  <span className="bar-label">{item.label}</span>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="card">
          <h2 className="section-title">Completed Order Value</h2>
          <p className="card-subtitle">
            Value of completed and paid orders per day
          </p>

          {loading ? (
            <div className="empty">Loading chart...</div>
          ) : (
            <div className="bar-chart">
              {dailyData.map((item, index) => (
                <div
                  key={`${item.label}-${index}`}
                  className="bar-column"
                >
                  <span className="bar-value">
                    {item.revenue > 0
                      ? new Intl.NumberFormat("en-IN", {
                          notation: "compact",
                          maximumFractionDigits: 1,
                        }).format(item.revenue / 100)
                      : "0"}
                  </span>
                  <div className="bar-area">
                    <div
                      className="revenue-bar"
                      style={{
                        height: `${Math.max(
                          item.revenue > 0 ? 5 : 0,
                          (item.revenue / maxDailyRevenue) * 100
                        )}%`,
                      }}
                      title={`${item.label}: ${currency(item.revenue)}`}
                    />
                  </div>
                  <span className="bar-label">{item.label}</span>
                </div>
              ))}
            </div>
          )}

          <div className="chart-legend">
            <span className="legend-dot" />
            <span>Completed paid order value</span>
          </div>
        </article>
      </section>

      <section className="lower-grid">
        <article className="card">
          <h2 className="section-title">Order Status Breakdown</h2>
          <p className="card-subtitle">
            Distribution of orders in the selected period
          </p>

          {loading ? (
            <div className="empty">Loading status data...</div>
          ) : statusCounts.length === 0 ? (
            <div className="empty">No orders in this period.</div>
          ) : (
            <div className="status-list">
              {statusCounts.map(([status, count]) => {
                const percentage =
                  metrics.totalOrders > 0
                    ? (count / metrics.totalOrders) * 100
                    : 0;

                return (
                  <div key={status}>
                    <div className="status-header">
                      <span className="status-name">
                        {status.replaceAll("_", " ")}
                      </span>
                      <strong className="status-count">{count}</strong>
                    </div>
                    <div className="status-track">
                      <div
                        className="status-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <div className="status-percentage">
                      {percentage.toFixed(1)}%
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>

        <article className="card">
          <h2 className="section-title">Operational Summary</h2>
          <p className="card-subtitle">
            Key figures for the selected period
          </p>

          <div className="summary-list">
            <SummaryRow
              label="Total orders"
              value={loading ? "—" : String(metrics.totalOrders)}
            />
            <SummaryRow
              label="Completed and paid"
              value={loading ? "—" : String(metrics.completedOrders)}
            />
            <SummaryRow
              label="Orders in progress"
              value={loading ? "—" : String(metrics.activeOrders)}
            />
            <SummaryRow
              label="Cancelled or rejected"
              value={loading ? "—" : String(metrics.cancelledOrders)}
            />
            <SummaryRow
              label="Paid order value"
              value={loading ? "—" : currency(metrics.paidValue)}
            />
            <SummaryRow
              label="Completion rate"
              value={
                loading ? "—" : `${metrics.completionRate.toFixed(1)}%`
              }
            />
          </div>

          <Link href="/earnings" className="action-link">
            View earnings breakdown →
          </Link>
          <Link href="/settlements" className="action-link">
            View settlement history →
          </Link>
        </article>
      </section>

      <section className="table-card">
        <div className="table-header">
          <div>
            <h2 className="section-title">Recent Orders</h2>
            <p className="card-subtitle">
              Latest orders in the selected period
            </p>
          </div>
          <Link href="/orders/history" className="action-link">
            View order history →
          </Link>
        </div>

        {loading ? (
          <div className="empty">Loading recent orders...</div>
        ) : recentOrders.length === 0 ? (
          <div className="empty">No orders available.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order Reference</th>
                  <th>Created</th>
                  <th>Order Status</th>
                  <th>Payment Status</th>
                  <th>Order Value</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td><strong>{order.orderReference}</strong></td>
                    <td>{dateLabel(timestamp(order.createdAt), true)}</td>
                    <td><StatusPill value={order.orderStatus} /></td>
                    <td><StatusPill value={order.paymentStatus} /></td>
                    <td>{currency(order.totalAmountPaise, order.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="footer-note">
        Analytics are informational and depend on the order records available
        to your account. For audited financial figures, use server-generated
        settlement and ledger records.
      </p>
    </main>
  );
}

function MetricCard({
  label,
  value,
  hint,
  icon,
  color,
}: {
  label: string;
  value: string | number;
  hint: string;
  icon: string;
  color: string;
}) {
  return (
    <article className="metric-card">
      <div className={`metric-icon ${color}`}>{icon}</div>
      <div className="metric-copy">
        <p className="metric-label">{label}</p>
        <p className="metric-value">{value}</p>
        <p className="metric-hint">{hint}</p>
      </div>
    </article>
  );
}

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="summary-row">
      <span className="summary-label">{label}</span>
      <strong className="summary-value">{value}</strong>
    </div>
  );
}

function StatusPill({ value }: { value: string }) {
  const status = value.toUpperCase();

  let color = "#A9510C";
  let background = "#FFF1E4";

  if (
    ["COMPLETED", "DELIVERED", "PAID", "SUCCESS", "CAPTURED"].includes(status)
  ) {
    color = "#237A43";
    background = "#E9F9EE";
  } else if (
    ["CANCELLED", "REJECTED", "FAILED", "REFUNDED"].includes(status)
  ) {
    color = "#B42318";
    background = "#FFF0F0";
  } else if (
    ["PENDING", "PROCESSING", "CONFIRMED", "ACCEPTED"].includes(status)
  ) {
    color = "#A9510C";
    background = "#FFF1E4";
  }

  return (
    <span
      style={{
        display: "inline-block",
        padding: "5px 9px",
        borderRadius: 20,
        fontSize: 10,
        fontWeight: 800,
        color,
        background,
      }}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}
