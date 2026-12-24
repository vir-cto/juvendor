"use client";

import {
  useEffect,
  type ReactNode,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: number | string;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
};

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  width = 560,
  closeOnBackdrop = true,
  closeOnEscape = true,
}: ModalProps) {
  useEffect(() => {
    if (!open || !closeOnEscape) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closeOnEscape, onClose]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      style={styles.backdrop}
      onMouseDown={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="juone-modal-title"
        aria-describedby={description ? "juone-modal-description" : undefined}
        style={{
          ...styles.modal,
          width: typeof width === "number" ? `${width}px` : width,
        }}
      >
        <header style={styles.header}>
          <div style={styles.heading}>
            <h2 id="juone-modal-title" style={styles.title}>
              {title}
            </h2>

            {description && (
              <p id="juone-modal-description" style={styles.description}>
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            style={styles.closeButton}
          >
            ×
          </button>
        </header>

        <div style={styles.body}>{children}</div>

        {footer && <footer style={styles.footer}>{footer}</footer>}
      </section>
    </div>,
    document.body,
  );
}

const styles: Record<string, CSSProperties> = {
  backdrop: {
    position: "fixed",
    inset: 0,
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 18,
    background: "rgba(17, 24, 39, 0.48)",
    backdropFilter: "blur(3px)",
  },
  modal: {
    display: "flex",
    flexDirection: "column",
    maxWidth: "100%",
    maxHeight: "min(90vh, 900px)",
    overflow: "hidden",
    borderRadius: 18,
    background: "#fff",
    color: "#1f2937",
    border: "1px solid #f3f4f6",
    boxShadow: "0 24px 70px rgba(17, 24, 39, 0.22)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 16,
    padding: "22px 24px",
    borderBottom: "1px solid #f3f4f6",
  },
  heading: {
    minWidth: 0,
  },
  title: {
    margin: 0,
    color: "#111827",
    fontSize: 20,
    fontWeight: 750,
    lineHeight: 1.4,
  },
  description: {
    margin: "6px 0 0",
    color: "#6b7280",
    fontSize: 13,
    lineHeight: 1.6,
  },
  closeButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    width: 34,
    height: 34,
    border: "1px solid #e5e7eb",
    borderRadius: 9,
    background: "#fff",
    color: "#6b7280",
    fontSize: 24,
    lineHeight: 1,
    cursor: "pointer",
  },
  body: {
    padding: 24,
    overflowY: "auto",
    minHeight: 0,
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    padding: "16px 24px",
    borderTop: "1px solid #f3f4f6",
    background: "#fff",
  },
};