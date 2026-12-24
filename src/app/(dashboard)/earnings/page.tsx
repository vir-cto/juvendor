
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

type EarningRecord = {
  id: string;
  applicationId: string;
  ownerUid: string;
  orderReference: string;
  orderStatus: string;
  paymentStatus: string;
  grossAmountPaise: number;
  itemsPaise: number;
  packingPaise: number;
  courierPaise: number;
  commissionPaise: number;
  taxPaise: number;
  refundPaise: number;
  adjustmentPaise: number;
  netAmountPaise: number | null;
  currency: string;
  createdAt: unknown;
  completedAt: unknown;
};

function numeric(value: unknown): number {
  const result = Number(value ?? 0);
  return Number.isFinite(result) ? result : 0;
}

function money(paise: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency || "INR",
    maximumFractionDigits: 2,
  }).format(paise / 100);
}

function timeOf(value: unknown): number {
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

function dateOf(value: unknown): string {
  const timestamp = timeOf(value);

  if (!timestamp) {
    return "—";
  }

  return new Date(timestamp).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function normalise(value: unknown): string {
  return String(value ?? "PENDING").trim().toUpperCase();
}

function isCompleted(status: string): boolean {
  return ["COMPLETED", "DELIVERED", "FULFILLED"].includes(status);
}

function isPaid(status: string): boolean {
  return ["PAID", "SUCCESS", "COMPLETED", "CAPTURED"].includes(status);
}

export default function EarningsPage() {
  const { user, applicationId } = useVendorDashboard();

  const [orders, setOrders] = useState<EarningRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [periodFilter, setPeriodFilter] = useState("30_DAYS");

  useEffect(() => {
    if (!user?.uid || !applicationId) {
      setOrders([]);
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
        const records: EarningRecord[] = snapshot.docs.map((document) => {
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
            itemsPaise: numeric(
              data.itemsTotalPaise ?? data.itemPaise ?? data.subtotalPaise
            ),
            packingPaise: numeric(data.packingPaise),
            courierPaise: numeric(data.courierChargePaise),
            grossAmountPaise: numeric(
              data.grossAmountPaise ??
                data.subtotalPaise ??
                data.totalAmountPaise
            ),
            commissionPaise: numeric(data.commissionPaise),
            taxPaise: numeric(data.commissionTaxPaise),
            refundPaise: numeric(
              data.refundPaise ?? data.refundedAmountPaise
            ),
            adjustmentPaise: numeric(data.adjustmentPaise),
            netAmountPaise:
              data.netAmountPaise == null
                ? null
                : numeric(data.netAmountPaise),
            currency: String(data.currency ?? "INR"),
            createdAt: data.createdAt ?? null,
            completedAt: data.completedAt ?? data.deliveredAt ?? null,
          };
        });

        records.sort(
          (a, b) =>
            timeOf(b.completedAt ?? b.createdAt) -
            timeOf(a.completedAt ?? a.createdAt)
        );

        setOrders(records);
        setLoading(false);
      },
      (snapshotError) => {
        console.error("Unable to load earnings:", snapshotError);

        setError(
          "Unable to load earnings. Check Firestore permissions and the orders schema."
        );

        setLoading(false);
      }
    );
  }, [user?.uid, applicationId]);

  const filteredOrders = useMemo(() => {
    const now = new Date();

    const startToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();

    const startWeek = startToday - 6 * 24 * 60 * 60 * 1000;
    const startMonth = startToday - 29 * 24 * 60 * 60 * 1000;
    const term = search.trim().toLowerCase();

    return orders.filter((order) => {
      const timestamp = timeOf(order.completedAt ?? order.createdAt);

      const matchesPeriod =
        periodFilter === "ALL" ||
        (periodFilter === "TODAY" &&
          timestamp >= startToday &&
          timestamp < startToday + 24 * 60 * 60 * 1000) ||
        (periodFilter === "7_DAYS" && timestamp >= startWeek) ||
        (periodFilter === "30_DAYS" && timestamp >= startMonth);

      const matchesStatus =
        statusFilter === "ALL" ||
        order.orderStatus === statusFilter ||
        order.paymentStatus === statusFilter;

      const matchesSearch =
        !term ||
        order.orderReference.toLowerCase().includes(term) ||
        order.orderStatus.toLowerCase().includes(term) ||
        order.paymentStatus.toLowerCase().includes(term);

      return matchesPeriod && matchesStatus && matchesSearch;
    });
  }, [orders, periodFilter, statusFilter, search]);

  const totals = useMemo(() => {
    return filteredOrders.reduce(
      (result, order) => {
        if (
          !isPaid(order.paymentStatus) ||
          !isCompleted(order.orderStatus)
        ) {
          return result;
        }

        result.completedOrders += 1;
        result.gross += order.grossAmountPaise;
        result.commission += order.commissionPaise;
        result.tax += order.taxPaise;
        result.refunds += order.refundPaise;
        result.adjustments += order.adjustmentPaise;

        const base =
          order.itemsPaise + order.packingPaise || order.grossAmountPaise;
        const calculatedNet =
          base -
          order.commissionPaise -
          order.refundPaise -
          order.courierPaise;

        result.net += Math.max(0, calculatedNet);

        return result;
      },
      {
        completedOrders: 0,
        gross: 0,
        commission: 0,
        tax: 0,
        refunds: 0,
        adjustments: 0,
        net: 0,
      }
    );
  }, [filteredOrders]);

  const recentRecords = filteredOrders.slice(0, 100);

  return (
    <main className="juone-earnings-page" style={styles.page}>
      <header style={styles.header}>
        <div>
          <Link href="/dashboard" style={styles.backLink}>
            ← Dashboard
          </Link>

          <div style={styles.eyebrow}>FINANCIAL OVERVIEW</div>

          <h1 style={styles.title}>Earnings</h1>

          <p style={styles.subtitle}>
            Review your completed paid orders, deductions, refunds, and
            estimated net earnings.
          </p>
        </div>

        <Link href="/settlements" style={styles.secondaryButton}>
          View settlements →
        </Link>
      </header>

      {error && <div style={styles.error}>{error}</div>}

      <section style={styles.filters}>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search order reference..."
          style={styles.input}
          aria-label="Search earnings"
        />

        <select
          value={periodFilter}
          onChange={(event) => setPeriodFilter(event.target.value)}
          style={styles.select}
          aria-label="Earnings period"
        >
          <option value="TODAY">Today</option>
          <option value="7_DAYS">Last 7 days</option>
          <option value="30_DAYS">Last 30 days</option>
          <option value="ALL">All available records</option>
        </select>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          style={styles.select}
          aria-label="Order status"
        >
          <option value="ALL">All statuses</option>
          <option value="COMPLETED">Completed</option>
          <option value="DELIVERED">Delivered</option>
          <option value="PAID">Paid</option>
          <option value="REFUNDED">Refunded</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </section>

      <section style={styles.statsGrid}>
        <StatCard
          label="Gross order value"
          value={loading ? "—" : money(totals.gross)}
        />

        <StatCard
          label="Platform commission"
          value={loading ? "—" : money(totals.commission)}
        />

        <StatCard
          label="Commission tax"
          value={loading ? "—" : money(totals.tax)}
        />

        <StatCard
          label="Refunds"
          value={loading ? "—" : money(totals.refunds)}
        />

        <StatCard
          label="Adjustments"
          value={loading ? "—" : money(totals.adjustments)}
        />

        <StatCard
          label="Estimated net earnings"
          value={loading ? "—" : money(totals.net)}
          accent
        />
      </section>

      <section style={styles.notice}>
        <strong>How these figures are calculated</strong>

        <p style={{ margin: "7px 0 0", lineHeight: 1.7 }}>
          This page includes orders marked completed or delivered and paid.
          Net earnings use the server-recorded net amount when available;
          otherwise, the page calculates an estimate from the displayed order
          fields. Final payable amounts are determined by the settlement
          ledger, including platform rules and later adjustments.
        </p>
      </section>

      <section style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <h2 style={styles.sectionTitle}>Order earnings</h2>

          <span style={styles.muted}>
            {loading ? "Loading..." : `${recentRecords.length} record(s)`}
          </span>
        </div>

        {loading ? (
          <div style={styles.empty}>Loading earnings...</div>
        ) : recentRecords.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>₹</div>
            <strong>No earnings records found</strong>
            <p>Completed, paid orders will appear here when available.</p>
          </div>
        ) : (
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Order</th>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Order status</th>
                  <th style={styles.th}>Payment</th>
                  <th style={styles.th}>Gross</th>
                  <th style={styles.th}>Commission</th>
                  <th style={styles.th}>Refund</th>
                  <th style={styles.th}>Net earnings</th>
                </tr>
              </thead>

              <tbody>
                {recentRecords.map((order) => {
                  const eligible =
                    isPaid(order.paymentStatus) &&
                    isCompleted(order.orderStatus);

                  const base =
                    order.itemsPaise + order.packingPaise ||
                    order.grossAmountPaise;
                  const estimatedNet = Math.max(
                    0,
                    base -
                      order.commissionPaise -
                      order.refundPaise -
                      order.courierPaise
                  );

                  return (
                    <tr key={order.id}>
                      <td style={styles.td}>
                        <strong>{order.orderReference}</strong>
                      </td>

                      <td style={styles.td}>
                        {dateOf(order.completedAt ?? order.createdAt)}
                      </td>

                      <td style={styles.td}>{order.orderStatus}</td>

                      <td style={styles.td}>{order.paymentStatus}</td>

                      <td style={styles.td}>
                        {money(order.grossAmountPaise, order.currency)}
                      </td>

                      <td style={styles.td}>
                        {money(order.commissionPaise, order.currency)}
                      </td>

                      <td style={styles.td}>
                        {money(order.refundPaise, order.currency)}
                      </td>

                      <td style={styles.td}>
                        <strong>
                          {eligible
                            ? money(estimatedNet, order.currency)
                            : "—"}
                        </strong>

                        {order.netAmountPaise === null && eligible && (
                          <div style={styles.small}>Estimated</div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p style={styles.footerNote}>
        For authoritative balances and payout reconciliation, use the
        settlement ledger. Do not use browser-calculated totals for accounting
        or payout decisions.
      </p>
      <style jsx global>{`
        .juone-earnings-page {
          min-height: 100%;
          padding: 28px !important;
          color: #10213d !important;
          background: #f5f7fb !important;
        }
        .juone-earnings-page * { box-sizing: border-box; }
        .juone-earnings-page h1,
        .juone-earnings-page h2,
        .juone-earnings-page h3 { color: #07152d; }
        .juone-earnings-page > header {
          padding: 21px 23px;
          margin-bottom: 22px;
          border: 1px solid #e5eaf2;
          border-left: 4px solid #f47719;
          border-radius: 15px;
          background: #fff;
          box-shadow: 0 5px 18px rgba(7, 21, 45, .04);
        }
        .juone-earnings-page > header h1 {
          margin-top: 7px;
          font-size: clamp(25px, 3vw, 32px);
          letter-spacing: -.7px;
        }
        .juone-earnings-page > header a:last-child {
          border-color: #f2c9ad !important;
          color: #bd5b13 !important;
          background: #fff !important;
          transition: all .16s ease;
        }
        .juone-earnings-page > header a:last-child:hover {
          color: #fff !important;
          border-color: #f47719 !important;
          background: #f47719 !important;
        }
        .juone-earnings-page section[style*="grid-template-columns"] {
          gap: 14px !important;
        }
        .juone-earnings-page section[style*="grid-template-columns"] > article {
          position: relative;
          overflow: hidden;
          border: 1px solid #e5eaf2 !important;
          border-radius: 15px !important;
          box-shadow: 0 4px 14px rgba(7, 21, 45, .035);
        }
        .juone-earnings-page section[style*="grid-template-columns"] > article::before {
          position: absolute;
          inset: 0 auto 0 0;
          width: 3px;
          background: #315b91;
          content: "";
        }
        .juone-earnings-page section[style*="grid-template-columns"] > article:nth-child(2)::before,
        .juone-earnings-page section[style*="grid-template-columns"] > article:nth-child(3)::before {
          background: #d99a27;
        }
        .juone-earnings-page section[style*="grid-template-columns"] > article:nth-child(4)::before,
        .juone-earnings-page section[style*="grid-template-columns"] > article:nth-child(5)::before {
          background: #d65c46;
        }
        .juone-earnings-page section[style*="grid-template-columns"] > article:last-child {
          border-color: #f2c9ad !important;
          background: #fff7ef !important;
        }
        .juone-earnings-page section[style*="grid-template-columns"] > article:last-child::before {
          background: #f47719;
        }
        .juone-earnings-page input,
        .juone-earnings-page select {
          min-height: 43px;
          color: #24334b !important;
          border-color: #dce3ed !important;
          border-radius: 9px !important;
          background: #fff !important;
        }
        .juone-earnings-page input:focus,
        .juone-earnings-page select:focus {
          outline: none;
          border-color: #f47719 !important;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, .12);
        }
        .juone-earnings-page section[style*="overflow: hidden"] {
          border-color: #e5eaf2 !important;
          border-radius: 15px !important;
          box-shadow: 0 4px 16px rgba(7, 21, 45, .035);
        }
        .juone-earnings-page table th {
          color: #66748a !important;
          background: #f7f9fc !important;
          border-color: #e8edf3 !important;
          font-size: 10px !important;
          letter-spacing: .35px;
        }
        .juone-earnings-page table td {
          color: #26354c;
          border-color: #edf0f5 !important;
          line-height: 1.55;
        }
        .juone-earnings-page tbody tr:hover { background: #fffaf6; }
        .juone-earnings-page a:focus-visible,
        .juone-earnings-page button:focus-visible,
        .juone-earnings-page input:focus-visible,
        .juone-earnings-page select:focus-visible {
          outline: 3px solid rgba(244, 119, 25, .24);
          outline-offset: 2px;
        }
        @media (max-width: 760px) {
          .juone-earnings-page { padding: 17px !important; }
          .juone-earnings-page > header {
            align-items: flex-start !important;
            flex-direction: column;
            padding: 17px !important;
          }
          .juone-earnings-page > header h1 { font-size: 25px; }
          .juone-earnings-page section[style*="grid-template-columns"] {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
          .juone-earnings-page section[style*="flex-wrap"] {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .juone-earnings-page section[style*="flex-wrap"] input {
            grid-column: 1 / -1;
            width: 100%;
          }
          .juone-earnings-page section[style*="overflow: hidden"] {
            min-width: 0;
          }
          .juone-earnings-page table { min-width: 900px; }
        }
        @media (max-width: 420px) {
          .juone-earnings-page { padding: 12px !important; }
          .juone-earnings-page section[style*="grid-template-columns"] {
            grid-template-columns: minmax(0, 1fr) !important;
          }
          .juone-earnings-page section[style*="flex-wrap"] {
            grid-template-columns: minmax(0, 1fr);
          }
          .juone-earnings-page section[style*="flex-wrap"] input {
            grid-column: auto;
          }
        }
      `}</style>
    </main>
  );
}

function StatCard({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  return (
    <article
      style={{
        ...styles.statCard,
        ...(accent ? styles.accentCard : {}),
      }}
    >
      <div style={styles.statLabel}>{label}</div>
      <div style={styles.statValue}>{value}</div>
    </article>
  );
}

const styles: Record<string, CSSProperties> = {
  page: {
    padding: 28,
    minHeight: "100%",
    background: "#F5F7FB",
    color: "#10213D",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    flexWrap: "wrap",
    marginBottom: 24,
  },
  backLink: {
    display: "inline-block",
    color: "#F47719",
    textDecoration: "none",
    fontSize: 12,
    fontWeight: 700,
    marginBottom: 12,
  },
  eyebrow: {
    color: "#F47719",
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 1.3,
  },
  title: {
    fontSize: 28,
    fontWeight: 800,
    margin: "7px 0",
  },
  subtitle: {
    color: "#68768C",
    fontSize: 13,
    lineHeight: 1.7,
    maxWidth: 720,
    margin: 0,
  },
  secondaryButton: {
    display: "inline-block",
    textDecoration: "none",
    padding: "11px 14px",
    border: "1px solid #E8DCD0",
    borderRadius: 9,
    color: "#35445D",
    background: "#fff",
    fontWeight: 700,
    fontSize: 12,
  },
  filters: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 18,
  },
  input: {
    flex: "1 1 260px",
    minWidth: 0,
    padding: "11px 13px",
    border: "1px solid #DCE3ED",
    borderRadius: 9,
    fontSize: 12,
    background: "#fff",
  },
  select: {
    padding: "11px 12px",
    border: "1px solid #DCE3ED",
    borderRadius: 9,
    fontSize: 12,
    background: "#fff",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
    gap: 14,
    marginBottom: 20,
  },
  statCard: {
    background: "#fff",
    border: "1px solid #E5EAF2",
    borderRadius: 13,
    padding: 18,
    minWidth: 0,
  },
  accentCard: {
    background: "#FFF6ED",
    borderColor: "#F7C59F",
  },
  statLabel: {
    color: "#68768C",
    fontSize: 12,
  },
  statValue: {
    fontSize: 22,
    fontWeight: 800,
    marginTop: 10,
    overflowWrap: "anywhere",
  },
  notice: {
    background: "#FFF4E9",
    border: "1px solid #F4D8BC",
    color: "#9A520F",
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    fontSize: 12,
  },
  tableCard: {
    background: "#fff",
    border: "1px solid #E5EAF2",
    borderRadius: 13,
    overflow: "hidden",
  },
  tableHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    padding: "17px 19px",
    borderBottom: "1px solid #E9EDF4",
  },
  sectionTitle: {
    margin: 0,
    fontSize: 15,
    fontWeight: 800,
  },
  muted: {
    color: "#8290A4",
    fontSize: 11,
  },
  tableWrap: {
    width: "100%",
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
    fontSize: 12,
    whiteSpace: "nowrap",
  },
  th: {
    background: "#F7F9FC",
    color: "#66748A",
    padding: "13px 15px",
    fontSize: 10,
    borderBottom: "1px solid #E5EAF2",
  },
  td: {
    padding: "14px 15px",
    borderBottom: "1px solid #EDF1F6",
    verticalAlign: "top",
  },
  small: {
    fontSize: 10,
    color: "#A95616",
    marginTop: 5,
  },
  empty: {
    padding: 40,
    textAlign: "center",
    color: "#68768C",
    fontSize: 12,
  },
  emptyIcon: {
    fontSize: 32,
    color: "#F47719",
    marginBottom: 10,
  },
  error: {
    background: "#FFF0F0",
    color: "#B42318",
    borderRadius: 9,
    padding: 12,
    marginBottom: 14,
    fontSize: 12,
  },
  footerNote: {
    color: "#8290A4",
    fontSize: 11,
    lineHeight: 1.7,
    marginTop: 16,
  },
};
