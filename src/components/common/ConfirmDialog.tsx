"use client";

import { useEffect, useState } from "react";
import Modal from "./Modal";

type ConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title?: string;
  message: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "warning" | "primary";
  loading?: boolean;
};

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Are you sure?",
  message,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  loading = false,
}: ConfirmDialogProps) {
  const [submitting, setSubmitting] = useState(false);
  const busy = loading || submitting;

  useEffect(() => {
    if (!open) setSubmitting(false);
  }, [open]);

  async function handleConfirm() {
    if (busy) return;

    try {
      setSubmitting(true);
      await onConfirm();
    } finally {
      setSubmitting(false);
    }
  }

  const confirmStyle =
    variant === "danger"
      ? styles.dangerButton
      : variant === "warning"
        ? styles.warningButton
        : styles.primaryButton;

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title={title}
      width={460}
      closeOnBackdrop={!busy}
      closeOnEscape={!busy}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            style={{
              ...styles.cancelButton,
              ...(busy ? styles.disabled : {}),
            }}
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={() => void handleConfirm()}
            disabled={busy}
            style={{
              ...styles.confirmButton,
              ...confirmStyle,
              ...(busy ? styles.disabled : {}),
            }}
          >
            {busy ? "Please wait..." : confirmText}
          </button>
        </>
      }
    >
      <div style={styles.content}>
        <div
          style={{
            ...styles.iconCircle,
            ...(variant === "danger"
              ? styles.dangerIcon
              : variant === "warning"
                ? styles.warningIcon
                : styles.primaryIcon),
          }}
          aria-hidden="true"
        >
          {variant === "danger" ? "!" : variant === "warning" ? "⚠" : "✓"}
        </div>

        <div style={styles.textContent}>
          <p style={styles.message}>{message}</p>

          {description && (
            <p style={styles.description}>{description}</p>
          )}
        </div>
      </div>
    </Modal>
  );
}

const styles: Record<string, React.CSSProperties> = {
  content: {
    display: "flex",
    alignItems: "flex-start",
    gap: 15,
  },
  iconCircle: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    width: 42,
    height: 42,
    borderRadius: "50%",
    fontSize: 21,
    fontWeight: 800,
  },
  dangerIcon: {
    background: "#fee2e2",
    color: "#b91c1c",
  },
  warningIcon: {
    background: "#fef3c7",
    color: "#92400e",
  },
  primaryIcon: {
    background: "#ffedd5",
    color: "#D96510",
  },
  textContent: {
    minWidth: 0,
    paddingTop: 2,
  },
  message: {
    margin: 0,
    color: "#374151",
    fontSize: 14,
    lineHeight: 1.7,
  },
  description: {
    margin: "9px 0 0",
    color: "#6b7280",
    fontSize: 12,
    lineHeight: 1.7,
  },
  cancelButton: {
    border: "1px solid #e5e7eb",
    background: "#fff",
    color: "#374151",
    padding: "10px 15px",
    borderRadius: 9,
    fontSize: 13,
    fontWeight: 650,
    cursor: "pointer",
  },
  confirmButton: {
    border: "none",
    padding: "10px 15px",
    borderRadius: 9,
    fontSize: 13,
    fontWeight: 750,
    cursor: "pointer",
  },
  dangerButton: {
    background: "#dc2626",
    color: "#fff",
  },
  warningButton: {
    background: "#d97706",
    color: "#fff",
  },
  primaryButton: {
    background: "#F47B20",
    color: "#fff",
  },
  disabled: {
    opacity: 0.55,
    cursor: "not-allowed",
  },
};