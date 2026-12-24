"use client";

import type { ReactNode, CSSProperties } from "react";

type StatCardProps = {
  title: string;
  value: string | number;
  icon?: ReactNode;
  description?: string;
  trend?: {
    value: string;
    direction: "up" | "down" | "neutral";
    label?: string;
  };
  accentColor?: string;
  onClick?: () => void;
  loading?: boolean;
};

export default function StatCard({
  title,
  value,
  icon,
  description,
  trend,
  accentColor = "#F47B20",
  onClick,
  loading = false,
}: StatCardProps) {
  const clickable = typeof onClick === "function";

  const trendColor =
    trend?.direction === "up"
      ? "#15803d"
      : trend?.direction === "down"
        ? "#dc2626"
        : "#6b7280";

  return (
    <article
      onClick={onClick}
      onKeyDown={(event) => {
        if (
          clickable &&
          (event.key === "Enter" || event.key === " ")
        ) {
          event.preventDefault();
          onClick?.();
        }
      }}
      tabIndex={clickable ? 0 : undefined}
      role={clickable ? "button" : undefined}
      aria-label={clickable ? `${title}: ${value}. Open details` : undefined}
      style={{
        ...styles.card,
        ...(clickable ? styles.clickable : {}),
        borderTop: `3px solid ${accentColor}`,
      }}
    >
      <div style={styles.topRow}>
        <div style={styles.textGroup}>
          <p style={styles.title}>{title}</p>

          {loading ? (
            <div style={styles.valueSkeleton} aria-label="Loading statistic" />
          ) : (
            <p style={styles.value}>{value}</p>
          )}
        </div>

        <div
          style={{
            ...styles.iconBox,
            color: accentColor,
            background: `${accentColor}15`,
          }}
          aria-hidden="true"
        >
          {icon ?? (
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
          )}
        </div>
      </div>

      {(description || trend) && (
        <div style={styles.bottomRow}>
          {trend && (
            <span
              style={{
                ...styles.trend,
                color: trendColor,
                background:
                  trend.direction === "up"
                    ? "#f0fdf4"
                    : trend.direction === "down"
                      ? "#fef2f2"
                      : "#f3f4f6",
              }}
            >
              {trend.direction === "up"
                ? "↑"
                : trend.direction === "down"
                  ? "↓"
                  : "→"}{" "}
              {trend.value}
            </span>
          )}

          {description && (
            <span style={styles.description}>{description}</span>
          )}

          {trend?.label && (
            <span style={styles.trendLabel}>{trend.label}</span>
          )}
        </div>
      )}
    </article>
  );
}

const styles: Record<string, CSSProperties> = {
  card: {
    minWidth: 0,
    padding: 20,
    background: "#fff",
    border: "1px solid #f0f0f0",
    borderRadius: 15,
    boxShadow: "0 4px 14px rgba(17, 24, 39, 0.035)",
    color: "#1f2937",
    transition: "box-shadow 150ms ease, transform 150ms ease",
  },
  clickable: {
    cursor: "pointer",
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  textGroup: {
    minWidth: 0,
  },
  title: {
    margin: "0 0 12px",
    color: "#6b7280",
    fontSize: 13,
    fontWeight: 600,
    lineHeight: 1.5,
  },
  value: {
    margin: 0,
    color: "#111827",
    fontSize: 29,
    fontWeight: 800,
    letterSpacing: "-0.7px",
    lineHeight: 1.2,
    overflowWrap: "anywhere",
  },
  valueSkeleton: {
    height: 34,
    width: 90,
    borderRadius: 7,
    background: "#f3f4f6",
  },
  iconBox: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 46,
    height: 46,
    flexShrink: 0,
    borderRadius: 13,
  },
  bottomRow: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 16,
  },
  trend: {
    display: "inline-flex",
    alignItems: "center",
    padding: "4px 7px",
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 750,
  },
  description: {
    color: "#6b7280",
    fontSize: 11,
    lineHeight: 1.5,
  },
  trendLabel: {
    color: "#9ca3af",
    fontSize: 11,
  },
};