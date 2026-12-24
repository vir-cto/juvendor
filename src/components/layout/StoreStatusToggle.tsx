
"use client";

import { useCallback, useEffect, useState } from "react";
import { doc, onSnapshot, serverTimestamp, updateDoc } from "firebase/firestore";
import { SESSION_KEYS } from "@/lib/onboarding/flow";
import { db } from "@/lib/firebase/config";
import { useAuth } from "@/components/providers/AuthProvider";

type StoreStatus = "OPEN" | "CLOSED";

type StoreStatusToggleProps = {
  applicationId?: string;
  compact?: boolean;
};

function getStoredApplicationId(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(SESSION_KEYS.applicationId);
}

export default function StoreStatusToggle({
  applicationId: suppliedApplicationId,
  compact = false,
}: StoreStatusToggleProps) {
  const { user } = useAuth();
  const [applicationId, setApplicationId] = useState(
    suppliedApplicationId || ""
  );
  const [status, setStatus] = useState<StoreStatus>("CLOSED");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setLoading(false);
      setApplicationId("");
      return;
    }

    const id = suppliedApplicationId || getStoredApplicationId();

    if (!id) {
      setApplicationId("");
      setError("No vendor application was found.");
      setLoading(false);
      return;
    }

    setApplicationId(id);
    setLoading(true);

    return onSnapshot(
      doc(db, "vendors", id),
      (snapshot) => {
        const data = snapshot.data();

        if (!snapshot.exists() || !data || data.ownerUid !== user.uid) {
          setError("You do not have access to this vendor application.");
          setLoading(false);
          return;
        }

        const vendorStatus = String(data.vendorStatus || "").toUpperCase();
        const accountStatus = String(data.accountStatus || "ACTIVE").toUpperCase();
        const storeStatus = String(data.storeStatus || "").toUpperCase();

        setStatus(
          vendorStatus === "ACTIVE" &&
            accountStatus !== "SUSPENDED" &&
            accountStatus !== "INACTIVE" &&
            storeStatus === "OPEN"
            ? "OPEN"
            : "CLOSED"
        );

        setError("");
        setLoading(false);
      },
      (loadError) => {
        console.error("Could not load store status:", loadError);
        setError("Could not load store status.");
        setLoading(false);
      }
    );
  }, [user, suppliedApplicationId]);

  const updateStoreStatus = useCallback(async () => {
    if (!user || !applicationId || saving || loading) return;

    const nextStatus: StoreStatus = status === "OPEN" ? "CLOSED" : "OPEN";

    setSaving(true);
    setError("");

    try {
      await updateDoc(doc(db, "vendors", applicationId), {
        storeStatus: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setStatus(nextStatus);
    } catch (updateError) {
      console.error("Store status update failed:", updateError);

      setError(
        updateError instanceof Error
          ? updateError.message
          : "Unable to update store status."
      );
    } finally {
      setSaving(false);
    }
  }, [user, applicationId, saving, loading, status]);

  const isOpen = status === "OPEN";
  const statusText = loading
    ? "Checking..."
    : saving
      ? "Updating..."
      : isOpen
        ? "Store Open"
        : "Store Closed";

  const storeIcon = (
    <svg
      viewBox="0 0 24 24"
      width="19"
      height="19"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 10h18l-1.5-6h-15L3 10Z" />
      <path d="M4 10v10h16V10" />
      <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
      <path d="M9 20v-6h6v6" />
    </svg>
  );

  return (
    <>
      {compact ? (
        <button
          type="button"
          className={`ju-store-pill ${isOpen ? "is-open" : "is-closed"}`}
          onClick={updateStoreStatus}
          disabled={loading || saving || !user || !applicationId}
          aria-pressed={isOpen}
          aria-label={`Store status: ${statusText}. Click to ${
            isOpen ? "close" : "open"
          } store`}
          title={error || (isOpen ? "Click to close store" : "Click to open store")}
        >
          {storeIcon}
          <span className="ju-store-pill-dot" />
          <span>{statusText}</span>
        </button>
      ) : (
        <section className="ju-store-status" aria-label="Store availability">
          <div className="ju-store-status-copy">
            <span className="ju-store-status-label">STORE AVAILABILITY</span>

            <div className="ju-store-status-heading">
              <span
                className={`ju-store-status-dot ${
                  isOpen ? "is-open" : "is-closed"
                }`}
              />
              <strong>
                {loading
                  ? "Checking status..."
                  : isOpen
                    ? "Store is open"
                    : "Store is closed"}
              </strong>
            </div>

            <p>
              {isOpen
                ? "Your store is currently available to customers."
                : "Your store is not accepting new orders."}
            </p>

            {error && (
              <p className="ju-store-status-error" role="alert">
                {error}
              </p>
            )}
          </div>

          <button
            type="button"
            className={`ju-store-status-button ${isOpen ? "is-open" : ""}`}
            onClick={updateStoreStatus}
            disabled={loading || saving || !user || !applicationId}
          >
            {saving ? "Updating..." : isOpen ? "Close store" : "Open store"}
          </button>
        </section>
      )}

      <style jsx>{`
        .ju-store-pill {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          flex-shrink: 0;
          min-height: 42px;
          padding: 0 14px;
          border: 1px solid transparent;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 750;
          white-space: nowrap;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .ju-store-pill.is-open {
          color: #15803d;
          background: #dcfce7;
          border-color: #bbf7d0;
        }

        .ju-store-pill.is-closed {
          color: #64748b;
          background: #f1f5f9;
          border-color: #e2e8f0;
        }

        .ju-store-pill:hover:not(:disabled) {
          transform: translateY(-1px);
          filter: brightness(0.97);
        }

        .ju-store-pill-dot {
          width: 8px;
          height: 8px;
          flex-shrink: 0;
          border-radius: 50%;
          background: currentColor;
        }

        .ju-store-pill:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .ju-store-status {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 17px 18px;
          border: 1px solid #f0e8df;
          border-radius: 13px;
          background: #ffffff;
        }

        .ju-store-status-copy {
          min-width: 0;
        }

        .ju-store-status-label {
          display: block;
          margin-bottom: 8px;
          color: #777777;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.1px;
        }

        .ju-store-status-heading {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .ju-store-status-heading strong {
          color: #242424;
          font-size: 13px;
        }

        .ju-store-status-dot {
          width: 8px;
          height: 8px;
          flex-shrink: 0;
          border-radius: 50%;
        }

        .ju-store-status-dot.is-open {
          background: #16a34a;
        }

        .ju-store-status-dot.is-closed {
          background: #777777;
        }

        .ju-store-status-copy p {
          margin: 7px 0 0;
          color: #666666;
          font-size: 11px;
          line-height: 1.5;
        }

        .ju-store-status-copy .ju-store-status-error {
          color: #dc2626;
        }

        .ju-store-status-button {
          flex-shrink: 0;
          min-width: 105px;
          padding: 10px 13px;
          border: 0;
          border-radius: 9px;
          background: #f47719;
          color: #ffffff;
          font-size: 11px;
          font-weight: 750;
          cursor: pointer;
        }

        .ju-store-status-button.is-open {
          border: 1px solid #fed7aa;
          background: #fffaF6;
          color: #d96510;
        }

        .ju-store-status-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @media (max-width: 480px) {
          .ju-store-status {
            align-items: flex-start;
            flex-direction: column;
          }

          .ju-store-status-button {
            width: 100%;
          }

          .ju-store-pill {
            min-height: 38px;
            gap: 7px;
            padding: 0 10px;
            font-size: 11px;
          }

          .ju-store-pill svg {
            width: 17px;
            height: 17px;
          }
        }
      `}</style>
    </>
  );
}
