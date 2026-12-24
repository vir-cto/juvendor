"use client";

type StatusBadgeProps = {
  status: string | null | undefined;
  label?: string;
  size?: "sm" | "md" | "lg";
  showDot?: boolean;
};

type StatusStyle = {
  background: string;
  color: string;
  border: string;
  dot: string;
  label: string;
};

const STATUS_STYLES: Record<string, StatusStyle> = {
  ACTIVE: {
    background: "#dcfce7",
    color: "#166534",
    border: "#bbf7d0",
    dot: "#16a34a",
    label: "Active",
  },
  APPROVED: {
    background: "#dcfce7",
    color: "#166534",
    border: "#bbf7d0",
    dot: "#16a34a",
    label: "Approved",
  },
  COMPLETED: {
    background: "#dcfce7",
    color: "#166534",
    border: "#bbf7d0",
    dot: "#16a34a",
    label: "Completed",
  },
  DELIVERED: {
    background: "#dcfce7",
    color: "#166534",
    border: "#bbf7d0",
    dot: "#16a34a",
    label: "Delivered",
  },
  PAID: {
    background: "#dcfce7",
    color: "#166534",
    border: "#bbf7d0",
    dot: "#16a34a",
    label: "Paid",
  },
  SUCCESS: {
    background: "#dcfce7",
    color: "#166534",
    border: "#bbf7d0",
    dot: "#16a34a",
    label: "Success",
  },
  AVAILABLE: {
    background: "#dcfce7",
    color: "#166534",
    border: "#bbf7d0",
    dot: "#16a34a",
    label: "Available",
  },
  PUBLISHED: {
    background: "#dcfce7",
    color: "#166534",
    border: "#bbf7d0",
    dot: "#16a34a",
    label: "Published",
  },

  PENDING: {
    background: "#fef3c7",
    color: "#92400e",
    border: "#fde68a",
    dot: "#d97706",
    label: "Pending",
  },
  SUBMITTED: {
    background: "#fef3c7",
    color: "#92400e",
    border: "#fde68a",
    dot: "#d97706",
    label: "Submitted",
  },
  UNDER_REVIEW: {
    background: "#fef3c7",
    color: "#92400e",
    border: "#fde68a",
    dot: "#d97706",
    label: "Under review",
  },
  PROCESSING: {
    background: "#dbeafe",
    color: "#1d4ed8",
    border: "#bfdbfe",
    dot: "#2563eb",
    label: "Processing",
  },
  CONFIRMED: {
    background: "#dbeafe",
    color: "#1d4ed8",
    border: "#bfdbfe",
    dot: "#2563eb",
    label: "Confirmed",
  },
  ACCEPTED: {
    background: "#dbeafe",
    color: "#1d4ed8",
    border: "#bfdbfe",
    dot: "#2563eb",
    label: "Accepted",
  },
  IN_PROGRESS: {
    background: "#dbeafe",
    color: "#1d4ed8",
    border: "#bfdbfe",
    dot: "#2563eb",
    label: "In progress",
  },
  ASSIGNED: {
    background: "#dbeafe",
    color: "#1d4ed8",
    border: "#bfdbfe",
    dot: "#2563eb",
    label: "Assigned",
  },
  OPEN: {
    background: "#dbeafe",
    color: "#1d4ed8",
    border: "#bfdbfe",
    dot: "#2563eb",
    label: "Open",
  },

  DRAFT: {
    background: "#f3f4f6",
    color: "#4b5563",
    border: "#e5e7eb",
    dot: "#9ca3af",
    label: "Draft",
  },
  INACTIVE: {
    background: "#f3f4f6",
    color: "#4b5563",
    border: "#e5e7eb",
    dot: "#9ca3af",
    label: "Inactive",
  },
  UNAVAILABLE: {
    background: "#f3f4f6",
    color: "#4b5563",
    border: "#e5e7eb",
    dot: "#9ca3af",
    label: "Unavailable",
  },
  CLOSED: {
    background: "#f3f4f6",
    color: "#4b5563",
    border: "#e5e7eb",
    dot: "#6b7280",
    label: "Closed",
  },
  RESOLVED: {
    background: "#f3f4f6",
    color: "#4b5563",
    border: "#e5e7eb",
    dot: "#6b7280",
    label: "Resolved",
  },
  EXPIRED: {
    background: "#f3f4f6",
    color: "#4b5563",
    border: "#e5e7eb",
    dot: "#6b7280",
    label: "Expired",
  },

  REJECTED: {
    background: "#fee2e2",
    color: "#991b1b",
    border: "#fecaca",
    dot: "#dc2626",
    label: "Rejected",
  },
  FAILED: {
    background: "#fee2e2",
    color: "#991b1b",
    border: "#fecaca",
    dot: "#dc2626",
    label: "Failed",
  },
  CANCELLED: {
    background: "#fee2e2",
    color: "#991b1b",
    border: "#fecaca",
    dot: "#dc2626",
    label: "Cancelled",
  },
  CANCELED: {
    background: "#fee2e2",
    color: "#991b1b",
    border: "#fecaca",
    dot: "#dc2626",
    label: "Canceled",
  },
  SUSPENDED: {
    background: "#fee2e2",
    color: "#991b1b",
    border: "#fecaca",
    dot: "#dc2626",
    label: "Suspended",
  },
  OUT_OF_STOCK: {
    background: "#fee2e2",
    color: "#991b1b",
    border: "#fecaca",
    dot: "#dc2626",
    label: "Out of stock",
  },
};

function normalizeStatus(status: string | null | undefined): string {
  return (status ?? "UNKNOWN")
    .trim()
    .replace(/([a-z])([A-Z])/g, "$1_$2")
    .replace(/[\s-]+/g, "_")
    .toUpperCase();
}

function formatUnknownStatus(status: string): string {
  return status
    .toLowerCase()
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function StatusBadge({
  status,
  label,
  size = "md",
  showDot = true,
}: StatusBadgeProps) {
  const normalizedStatus = normalizeStatus(status);

  const statusStyle: StatusStyle = STATUS_STYLES[normalizedStatus] ?? {
    background: "#f3f4f6",
    color: "#4b5563",
    border: "#e5e7eb",
    dot: "#9ca3af",
    label: formatUnknownStatus(normalizedStatus),
  };

  const sizeStyles: Record<
    NonNullable<StatusBadgeProps["size"]>,
    React.CSSProperties
  > = {
    sm: {
      padding: "3px 7px",
      fontSize: 10,
      gap: 5,
      minHeight: 19,
    },
    md: {
      padding: "5px 9px",
      fontSize: 11,
      gap: 6,
      minHeight: 23,
    },
    lg: {
      padding: "7px 11px",
      fontSize: 12,
      gap: 7,
      minHeight: 27,
    },
  };

  const dotSize =
    size === "sm" ? 5 : size === "lg" ? 7 : 6;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        whiteSpace: "nowrap",
        borderRadius: 999,
        border: `1px solid ${statusStyle.border}`,
        background: statusStyle.background,
        color: statusStyle.color,
        fontWeight: 750,
        lineHeight: 1.3,
        ...sizeStyles[size],
      }}
      title={status ?? "Unknown status"}
    >
      {showDot && (
        <span
          aria-hidden="true"
          style={{
            width: dotSize,
            height: dotSize,
            borderRadius: "50%",
            flexShrink: 0,
            background: statusStyle.dot,
          }}
        />
      )}

      {label ?? statusStyle.label}
    </span>
  );
}