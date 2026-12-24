"use client";

import { useMemo, useState } from "react";

export type DataTableColumn<T> = {
  key: keyof T | string;
  title: string;
  render?: (row: T, index: number) => React.ReactNode;
  align?: "left" | "center" | "right";
  width?: string | number;
  sortable?: boolean;
};

type DataTableProps<T extends { id?: string }> = {
  columns: DataTableColumn<T>[];
  data: T[];
  loading?: boolean;
  emptyTitle?: string;
  emptyMessage?: string;
  rowKey?: (row: T, index: number) => string;
  onRowClick?: (row: T) => void;
  pageSize?: number;
  searchable?: boolean;
  searchPlaceholder?: string;
  searchKeys?: (keyof T)[];
};

export default function DataTable<T extends { id?: string }>({
  columns,
  data,
  loading = false,
  emptyTitle = "No records found",
  emptyMessage = "There are no records to display right now.",
  rowKey,
  onRowClick,
  pageSize = 10,
  searchable = false,
  searchPlaceholder = "Search records...",
  searchKeys,
}: DataTableProps<T>) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const filteredData = useMemo(() => {
    const term = search.trim().toLowerCase();

    let result = data.filter((row) => {
      if (!term || !searchable) return true;

      const keys = searchKeys ?? (Object.keys(row) as (keyof T)[]);

      return keys.some((key) => {
        const value = row[key];

        if (value === null || value === undefined) return false;

        if (
          typeof value === "string" ||
          typeof value === "number" ||
          typeof value === "boolean"
        ) {
          return String(value).toLowerCase().includes(term);
        }

        return false;
      });
    });

    if (sortKey) {
      result = [...result].sort((a, b) => {
        const aValue = (a as Record<string, unknown>)[sortKey];
        const bValue = (b as Record<string, unknown>)[sortKey];

        const comparison = String(aValue ?? "").localeCompare(
          String(bValue ?? ""),
          undefined,
          { numeric: true, sensitivity: "base" },
        );

        return sortDirection === "asc" ? comparison : -comparison;
      });
    }

    return result;
  }, [data, search, searchable, searchKeys, sortKey, sortDirection]);

  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(filteredData.length / safePageSize));
  const currentPage = Math.min(page, totalPages);

  const pageData = filteredData.slice(
    (currentPage - 1) * safePageSize,
    currentPage * safePageSize,
  );

  function toggleSort(key: string) {
    if (sortKey === key) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }

    setPage(1);
  }

  function getCellValue(row: T, key: keyof T | string): React.ReactNode {
    const value = (row as Record<string, unknown>)[String(key)];

    if (value === null || value === undefined || value === "") {
      return <span style={styles.dash}>—</span>;
    }

    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      return String(value);
    }

    return <span style={styles.dash}>—</span>;
  }

  return (
    <section style={styles.container}>
      {searchable && (
        <div style={styles.toolbar}>
          <div style={styles.searchWrap}>
            <span style={styles.searchIcon} aria-hidden="true">
              ⌕
            </span>
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              aria-label="Search table"
              style={styles.searchInput}
            />
          </div>

          <span style={styles.resultCount}>
            {filteredData.length}{" "}
            {filteredData.length === 1 ? "record" : "records"}
          </span>
        </div>
      )}

      <div style={styles.tableScroller}>
        <table style={styles.table}>
          <thead>
            <tr>
              {columns.map((column) => {
                const key = String(column.key);
                const isSorted = sortKey === key;

                return (
                  <th
                    key={key}
                    scope="col"
                    style={{
                      ...styles.th,
                      textAlign: column.align ?? "left",
                      width: column.width,
                    }}
                  >
                    {column.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(key)}
                        style={{
                          ...styles.sortButton,
                          justifyContent:
                            column.align === "right"
                              ? "flex-end"
                              : column.align === "center"
                                ? "center"
                                : "flex-start",
                        }}
                      >
                        {column.title}
                        <span style={styles.sortIcon} aria-hidden="true">
                          {isSorted
                            ? sortDirection === "asc"
                              ? "↑"
                              : "↓"
                            : "↕"}
                        </span>
                      </button>
                    ) : (
                      column.title
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length} style={styles.stateCell}>
                  <span style={styles.loader} aria-hidden="true" />
                  <span>Loading records...</span>
                </td>
              </tr>
            ) : pageData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={styles.stateCell}>
                  <div style={styles.emptyIcon} aria-hidden="true">
                    ◫
                  </div>
                  <strong style={styles.emptyTitle}>{emptyTitle}</strong>
                  <p style={styles.emptyMessage}>{emptyMessage}</p>
                </td>
              </tr>
            ) : (
              pageData.map((row, index) => (
                <tr
                  key={
                    rowKey
                      ? rowKey(row, index)
                      : row.id ?? `${currentPage}-${index}`
                  }
                  onClick={() => onRowClick?.(row)}
                  onKeyDown={(event) => {
                    if (
                      onRowClick &&
                      (event.key === "Enter" || event.key === " ")
                    ) {
                      event.preventDefault();
                      onRowClick(row);
                    }
                  }}
                  tabIndex={onRowClick ? 0 : undefined}
                  style={{
                    ...styles.tr,
                    cursor: onRowClick ? "pointer" : "default",
                  }}
                >
                  {columns.map((column) => (
                    <td
                      key={String(column.key)}
                      style={{
                        ...styles.td,
                        textAlign: column.align ?? "left",
                      }}
                    >
                      {column.render
                        ? column.render(row, index)
                        : getCellValue(row, column.key)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && filteredData.length > 0 && (
        <div style={styles.pagination}>
          <span style={styles.paginationInfo}>
            Showing {(currentPage - 1) * safePageSize + 1}–
            {Math.min(currentPage * safePageSize, filteredData.length)} of{" "}
            {filteredData.length}
          </span>

          <div style={styles.paginationButtons}>
            <button
              type="button"
              style={{
                ...styles.pageButton,
                ...(currentPage === 1 ? styles.disabledButton : {}),
              }}
              disabled={currentPage === 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              Previous
            </button>

            <span style={styles.pageNumber}>
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              style={{
                ...styles.pageButton,
                ...(currentPage === totalPages ? styles.disabledButton : {}),
              }}
              disabled={currentPage === totalPages}
              onClick={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    width: "100%",
    background: "#fff",
    border: "1px solid #f0f0f0",
    borderRadius: 14,
    overflow: "hidden",
    color: "#1f2937",
  },
  toolbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: 16,
    flexWrap: "wrap",
    borderBottom: "1px solid #f3f4f6",
  },
  searchWrap: {
    position: "relative",
    width: "min(100%, 340px)",
  },
  searchIcon: {
    position: "absolute",
    left: 12,
    top: "50%",
    transform: "translateY(-50%)",
    fontSize: 21,
    color: "#9ca3af",
  },
  searchInput: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #e5e7eb",
    borderRadius: 9,
    padding: "10px 12px 10px 38px",
    fontSize: 13,
    color: "#1f2937",
    background: "#fff",
    outline: "none",
  },
  resultCount: {
    color: "#6b7280",
    fontSize: 12,
    fontWeight: 600,
  },
  tableScroller: {
    width: "100%",
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 13,
  },
  th: {
    padding: "14px 16px",
    background: "#fff7ed",
    color: "#9a3412",
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: "0.4px",
    whiteSpace: "nowrap",
    borderBottom: "1px solid #fed7aa",
  },
  sortButton: {
    display: "flex",
    alignItems: "center",
    gap: 7,
    width: "100%",
    border: 0,
    padding: 0,
    background: "transparent",
    color: "inherit",
    font: "inherit",
    cursor: "pointer",
  },
  sortIcon: {
    color: "#ea580c",
    fontSize: 13,
  },
  tr: {
    borderBottom: "1px solid #f3f4f6",
    outlineOffset: -2,
  },
  td: {
    padding: "14px 16px",
    color: "#374151",
    verticalAlign: "middle",
    lineHeight: 1.5,
  },
  dash: {
    color: "#9ca3af",
  },
  stateCell: {
    padding: "44px 18px",
    textAlign: "center",
    color: "#6b7280",
  },
  loader: {
    display: "inline-block",
    width: 15,
    height: 15,
    border: "2px solid #fed7aa",
    borderTopColor: "#f97316",
    borderRadius: "50%",
    marginRight: 9,
    verticalAlign: "middle",
  },
  emptyIcon: {
    fontSize: 28,
    color: "#fdba74",
    marginBottom: 8,
  },
  emptyTitle: {
    display: "block",
    fontSize: 14,
    color: "#374151",
  },
  emptyMessage: {
    margin: "7px 0 0",
    fontSize: 12,
    color: "#9ca3af",
  },
  pagination: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
    padding: "13px 16px",
    borderTop: "1px solid #f3f4f6",
  },
  paginationInfo: {
    fontSize: 12,
    color: "#6b7280",
  },
  paginationButtons: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  pageButton: {
    padding: "8px 11px",
    border: "1px solid #e5e7eb",
    borderRadius: 8,
    background: "#fff",
    color: "#374151",
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
  },
  disabledButton: {
    opacity: 0.45,
    cursor: "not-allowed",
  },
  pageNumber: {
    fontSize: 12,
    color: "#6b7280",
    whiteSpace: "nowrap",
  },
};