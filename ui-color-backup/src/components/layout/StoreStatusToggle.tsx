
"use client";

import { useCallback, useEffect, useState } from "react";
import { doc, onSnapshot, getDoc } from "firebase/firestore";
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
      const idToken = await user.getIdToken();

      const response = await fetch("/api/vendors/store-status", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          applicationId,
          storeStatus: nextStatus,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.error ||
            "Unable to change store availability. Please try again."
        );
      }

      const confirmedStatus = String(
        result.storeStatus || nextStatus
      ).toUpperCase();

      if (confirmedStatus !== "OPEN" && confirmedStatus !== "CLOSED") {
        throw new Error("The server returned an invalid store status.");
      }

      setStatus(confirmedStatus as StoreStatus);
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

  return (
    <section
      className={`ju-store-status ${compact ? "ju-store-status-compact" : ""}`}
      aria-label="Store availability"
    >
      <div className="ju-store-status-copy">
        <span className="ju-store-status-label">STORE AVAILABILITY</span>

        <div className="ju-store-status-heading">
          <span
            className={`ju-store-status-dot ${isOpen ? "is-open" : "is-closed"}`}
          />
          <strong>
            {loading
              ? "Checking status..."
              : isOpen
                ? "Store is open"
                : "Store is closed"}
          </strong>
        </div>

        {!compact && (
          <p>
            {isOpen
              ? "Your store is currently available to customers."
              : "Your store is not accepting new orders."}
          </p>
        )}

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
        disabled={
          loading ||
          saving ||
          !user ||
          !applicationId
        }
        aria-pressed={isOpen}
        title={
          !applicationId
            ? "A vendor application is required"
            : isOpen
              ? "Close your store"
              : "Open your store"
        }
      >
        {saving ? "Updating..." : isOpen ? "Close store" : "Open store"}
      </button>

      <style jsx>{`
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
          color: #a8a29e;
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
          color: #292524;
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
          box-shadow: 0 0 0 3px #dcfce7;
        }

        .ju-store-status-dot.is-closed {
          background: #a8a29e;
          box-shadow: 0 0 0 3px #f5f5f4;
        }

        .ju-store-status-copy p {
          margin: 7px 0 0;
          color: #78716c;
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
          background: #f97316;
          color: #ffffff;
          font-size: 11px;
          font-weight: 750;
          cursor: pointer;
          transition: background 0.15s ease;
        }

        .ju-store-status-button:hover:not(:disabled) {
          background: #ea580c;
        }

        .ju-store-status-button.is-open {
          border: 1px solid #fed7aa;
          background: #fff7ed;
          color: #c2410c;
        }

        .ju-store-status-button.is-open:hover:not(:disabled) {
          background: #ffedd5;
        }

        .ju-store-status-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .ju-store-status-compact {
          padding: 10px 12px;
        }

        .ju-store-status-compact .ju-store-status-label {
          margin-bottom: 5px;
          font-size: 8px;
        }

        .ju-store-status-compact .ju-store-status-heading strong {
          font-size: 11px;
        }

        .ju-store-status-compact .ju-store-status-button {
          min-width: 88px;
          padding: 9px;
          font-size: 10px;
        }

        @media (max-width: 480px) {
          .ju-store-status {
            align-items: flex-start;
            flex-direction: column;
          }

          .ju-store-status-button {
            width: 100%;
          }
        }
      `}</style>
    </section>
  );
}
