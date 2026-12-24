
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
import { PaymentService } from "@/lib/services/PaymentService";
import {
  SESSION_KEYS,
  loadEditableApplication,
} from "@/lib/onboarding/flow";

type PaymentState = "checking" | "paid" | "pending" | "failed" | "error";

const MAX_CHECKS = 12;
const CHECK_INTERVAL_MS = 5000;

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

export default function PaymentStatusPage() {
  const router = useRouter();

  const [status, setStatus] = useState<PaymentState>("checking");
  const [message, setMessage] = useState(
    "Checking your payment with the server..."
  );
  const [orderId, setOrderId] = useState("");

  const cancelledRef = useRef(false);
  const runningRef = useRef(false);

  const runCheck = useCallback(async () => {
    if (runningRef.current) return;

    runningRef.current = true;
    setStatus("checking");
    setMessage("Checking your payment with the server...");

    try {
      const result = await loadEditableApplication();

      if (cancelledRef.current) return;

      if (!result.ok) {
        router.replace(result.redirectTo);
        return;
      }

      if (result.data.joiningFeeStatus === "PAID") {
        setStatus("paid");
        setMessage(
          "Payment confirmed by the server. Continue to review your application."
        );
        return;
      }

      const params = new URLSearchParams(window.location.search);

      const savedOrderId =
        params.get("order_id") ||
        params.get("orderId") ||
        sessionStorage.getItem(SESSION_KEYS.paymentOrderId) ||
        (typeof result.data.joiningFeeOrderId === "string"
          ? result.data.joiningFeeOrderId
          : "");

      if (!savedOrderId.trim()) {
        setStatus("error");
        setMessage(
          "No payment order was found. Return to the joining-fee page to try again."
        );
        return;
      }

      sessionStorage.setItem(SESSION_KEYS.paymentOrderId, savedOrderId);
      setOrderId(savedOrderId);

      for (let attempt = 0; attempt < MAX_CHECKS; attempt += 1) {
        const payment =
          await PaymentService.getJoiningFeeStatus(savedOrderId);

        if (cancelledRef.current) return;

        if (payment.status === "PAID") {
          setStatus("paid");
          setMessage(
            "Payment confirmed by the server. Continue to review your application."
          );
          return;
        }

        if (
          payment.status === "FAILED" ||
          payment.status === "EXPIRED" ||
          payment.status === "CANCELLED"
        ) {
          setStatus("failed");
          setMessage(
            "The payment was not completed. You can return and retry."
          );
          return;
        }

        setStatus("pending");
        setMessage(
          "Your payment is still being processed. This page checks again automatically."
        );

        await wait(CHECK_INTERVAL_MS);

        if (cancelledRef.current) return;
      }

      setStatus("pending");
      setMessage(
        "Your payment is still being processed. Check again in a moment."
      );
    } catch (err) {
      console.error("Unable to verify payment status:", err);

      if (!cancelledRef.current) {
        setStatus("error");
        setMessage(
          "We could not verify the payment right now. Please try again."
        );
      }
    } finally {
      runningRef.current = false;
    }
  }, [router]);

  useEffect(() => {
    cancelledRef.current = false;
    void runCheck();

    return () => {
      cancelledRef.current = true;
    };
  }, [runCheck]);

  const color =
    status === "paid"
      ? "#15803D"
      : status === "failed" || status === "error"
        ? "#B91C1C"
        : "#C2410C";

  const iconBackground =
    status === "paid"
      ? "#ECFDF3"
      : status === "failed" || status === "error"
        ? "#FEF2F2"
        : "#FFF4E8";

  const icon =
    status === "paid"
      ? "✓"
      : status === "failed" || status === "error"
        ? "!"
        : "…";

  const title =
    status === "checking"
      ? "Checking payment"
      : status === "paid"
        ? "Payment confirmed"
        : status === "failed"
          ? "Payment failed"
          : status === "pending"
            ? "Payment pending"
            : "Unable to verify";

  return (
    <main className="payment-page">
      <section className="payment-card">
        <div className="brand">
          <span className="brand-mark">J</span>
          <span>JU<span className="brand-orange">ONE</span></span>
        </div>

        <div className="payment-label">PAYMENT STATUS</div>

        <div
          className="status-icon"
          style={{
            background: iconBackground,
            color,
          }}
        >
          {icon}
        </div>

        <h1>{title}</h1>

        <p className="description">{message}</p>

        {orderId && (
          <div className="order-reference">
            <span>Order reference</span>
            <strong>{orderId}</strong>
          </div>
        )}

        <div className="status-indicator">
          <span
            className="status-dot"
            style={{ background: color }}
          />
          <span style={{ color }}>
            {status === "paid"
              ? "Successful"
              : status === "failed"
                ? "Failed"
                : status === "error"
                  ? "Verification error"
                  : status === "checking"
                    ? "Checking"
                    : "Awaiting confirmation"}
          </span>
        </div>

        {status === "paid" && (
          <button
            className="primary-button"
            type="button"
            onClick={() => router.push(ONBOARDING_ROUTES.REVIEW)}
          >
            Continue to application review →
          </button>
        )}

        {(status === "pending" || status === "error") && (
          <button
  className="primary-button"
  type="button"
  onClick={() => void runCheck()}
>
  Check payment again
</button>
        )}

        {status === "failed" && (
          <button
            className="primary-button"
            type="button"
            onClick={() => router.push(ONBOARDING_ROUTES.FEE_PAYMENT)}
          >
            Return to payment
          </button>
        )}

        <button
          className="secondary-button"
          type="button"
          onClick={() =>
            router.push(ONBOARDING_ROUTES.APPLICATION_STATUS)
          }
        >
          View application status
        </button>

        <p className="footer-note">
          Your payment status is verified securely with the server.
        </p>
      </section>

      <style jsx>{`
        .payment-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background: #f4f6fa;
        }

        .payment-card {
          width: 100%;
          max-width: 480px;
          padding: 36px;
          border: 1px solid #e8edf4;
          border-radius: 20px;
          background: #fff;
          text-align: center;
          box-shadow: 0 12px 40px #07152d0d;
        }

        .brand {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          margin-bottom: 32px;
          color: #07152d;
          font-size: 21px;
          font-weight: 900;
          letter-spacing: -0.7px;
        }

        .brand-mark {
          display: grid;
          width: 34px;
          height: 34px;
          place-items: center;
          border-radius: 9px;
          background: #07152d;
          color: #f47719;
        }

        .brand-orange {
          color: #f47719;
        }

        .payment-label {
          margin-bottom: 24px;
          color: #f47719;
          font-size: 11px;
          font-weight: 850;
          letter-spacing: 1.8px;
        }

        .status-icon {
          display: flex;
          width: 78px;
          height: 78px;
          align-items: center;
          justify-content: center;
          margin: 0 auto 22px;
          border-radius: 50%;
          font-size: 36px;
          font-weight: 900;
        }

        h1 {
          margin: 0 0 12px;
          color: #07152d;
          font-size: 25px;
          font-weight: 850;
        }

        .description {
          margin: 0 auto 22px;
          max-width: 350px;
          color: #718096;
          font-size: 13px;
          line-height: 1.8;
        }

        .order-reference {
          display: flex;
          flex-direction: column;
          gap: 7px;
          margin-bottom: 18px;
          padding: 13px;
          border: 1px solid #e8edf4;
          border-radius: 10px;
          background: #f8fafc;
          overflow-wrap: anywhere;
        }

        .order-reference span {
          color: #718096;
          font-size: 11px;
        }

        .order-reference strong {
          color: #07152d;
          font-size: 12px;
        }

        .status-indicator {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-bottom: 24px;
          font-size: 12px;
          font-weight: 800;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .primary-button,
        .secondary-button {
          width: 100%;
          min-height: 46px;
          padding: 12px 16px;
          border-radius: 9px;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          transition: background 0.2s;
        }

        .primary-button {
          border: none;
          background: #f47719;
          color: #fff;
        }

        .primary-button:hover {
          background: #df650d;
        }

        .primary-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .secondary-button {
          margin-top: 12px;
          border: 1px solid #dce3ed;
          background: #fff;
          color: #07152d;
        }

        .secondary-button:hover {
          background: #f5f7fb;
        }

        .footer-note {
          margin: 24px 0 0;
          color: #94a3b8;
          font-size: 10px;
          line-height: 1.6;
        }

        @media (max-width: 480px) {
          .payment-page {
            padding: 16px;
          }

          .payment-card {
            padding: 26px 20px;
          }

          h1 {
            font-size: 22px;
          }
        }
      `}</style>
    </main>
  );
}
