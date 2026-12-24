
// "use client";

// import { useEffect, useState, useCallback } from "react";
// import { useRouter } from "next/navigation";
// import { auth } from "@/lib/firebase/config";

// type PaymentState =
//   | "checking"
//   | "paid"
//   | "pending"
//   | "failed"
//   | "error";

// type PaymentStatusResponse = {
//   status?: string;
//   error?: string;
// };

// export default function PaymentStatusPage() {
//   const router = useRouter();

//   const [status, setStatus] = useState<PaymentState>("checking");
//   const [message, setMessage] = useState(
//     "Checking your payment with the server..."
//   );
//   const [orderId, setOrderId] = useState("");

//   const checkPaymentStatus = useCallback(async () => {
//     setStatus("checking");
//     setMessage("Checking your payment with the server...");

//     // Validate the saved order ID before encoding or using it.
//     const savedOrderId = sessionStorage.getItem(
//       "juvendor_cashfree_order_id"
//     );

//     if (!savedOrderId || !savedOrderId.trim()) {
//       setStatus("error");
//       setMessage(
//         "No payment order was found. Return to the joining-fee page to try again."
//       );
//       return;
//     }

//     setOrderId(savedOrderId);

//     const user = auth.currentUser;

//     if (!user) {
//       router.replace("/login");
//       return;
//     }

//     try {
//       const response = await fetch(
//         `/api/payments/vendor-joining-status?orderId=${encodeURIComponent(
//           savedOrderId
//         )}`,
//         {
//           headers: {
//             Authorization: `Bearer ${await user.getIdToken()}`,
//           },
//           cache: "no-store",
//         }
//       );

//       const result =
//         (await response.json()) as PaymentStatusResponse;

//       if (!response.ok) {
//         throw new Error(
//           result.error ?? "Could not verify payment status."
//         );
//       }

//       if (result.status === "PAID") {
//         setStatus("paid");
//         setMessage(
//           "Payment confirmed by the server. Continue to review your application."
//         );
//       } else if (result.status === "FAILED") {
//         setStatus("failed");
//         setMessage(
//           "The payment was not completed. You can return and retry."
//         );
//       } else {
//         setStatus("pending");
//         setMessage(
//           "Your payment is still being processed. Check again shortly."
//         );
//       }
//     } catch (err) {
//       console.error("Unable to verify payment status:", err);

//       setStatus("error");
//       setMessage(
//         "We could not verify the payment right now. Please try again."
//       );
//     }
//   }, [router]);

//   useEffect(() => {
//     let cancelled = false;

//     async function initialCheck() {
//       const savedOrderId = sessionStorage.getItem(
//         "juvendor_cashfree_order_id"
//       );

//       if (!savedOrderId || !savedOrderId.trim()) {
//         setStatus("error");
//         setMessage(
//           "No payment order was found. Return to the joining-fee page to try again."
//         );
//         return;
//       }

//       setOrderId(savedOrderId);

//       try {
//         const user = auth.currentUser;

//         if (!user) {
//           router.replace("/login");
//           return;
//         }

//         const response = await fetch(
//           `/api/payments/vendor-joining-status?orderId=${encodeURIComponent(
//             savedOrderId
//           )}`,
//           {
//             headers: {
//               Authorization: `Bearer ${await user.getIdToken()}`,
//             },
//             cache: "no-store",
//           }
//         );

//         const result =
//           (await response.json()) as PaymentStatusResponse;

//         if (!response.ok) {
//           throw new Error(
//             result.error ?? "Could not verify payment status."
//           );
//         }

//         if (cancelled) return;

//         if (result.status === "PAID") {
//           setStatus("paid");
//           setMessage(
//             "Payment confirmed by the server. Continue to review your application."
//           );
//         } else if (result.status === "FAILED") {
//           setStatus("failed");
//           setMessage(
//             "The payment was not completed. You can return and retry."
//           );
//         } else {
//           setStatus("pending");
//           setMessage(
//             "Your payment is still being processed. Check again shortly."
//           );
//         }
//       } catch (err) {
//         console.error("Unable to verify payment status:", err);

//         if (cancelled) return;

//         setStatus("error");
//         setMessage(
//           "We could not verify the payment right now. Please try again."
//         );
//       }
//     }

//     void initialCheck();

//     return () => {
//       cancelled = true;
//     };
//   }, [router]);

//   const color =
//     status === "paid"
//       ? "#15803D"
//       : status === "failed" || status === "error"
//         ? "#B91C1C"
//         : "#C2410C";

//   return (
//     <main className="form-page">
//       <section
//         className="form-card"
//         style={{ textAlign: "center" }}
//       >
//         <span className="auth-card-kicker">
//           PAYMENT STATUS
//         </span>

//         <div
//           style={{
//             display: "flex",
//             width: 74,
//             height: 74,
//             alignItems: "center",
//             justifyContent: "center",
//             margin: "0 auto 20px",
//             borderRadius: "50%",
//             background:
//               status === "paid"
//                 ? "#ECFDF3"
//                 : status === "failed" || status === "error"
//                   ? "#FEF2F2"
//                   : "#FFF7ED",
//             color,
//             fontSize: 31,
//             fontWeight: 900,
//           }}
//         >
//           {status === "paid"
//             ? "✓"
//             : status === "failed" || status === "error"
//               ? "!"
//               : "…"}
//         </div>

//         <h1 style={{ fontSize: 27 }}>
//           {status === "checking"
//             ? "Checking payment"
//             : status === "paid"
//               ? "Payment confirmed"
//               : status === "failed"
//                 ? "Payment failed"
//                 : status === "pending"
//                   ? "Payment pending"
//                   : "Unable to verify"}
//         </h1>

//         <p className="form-description">{message}</p>

//         {orderId && (
//           <p
//             className="form-help"
//             style={{ overflowWrap: "anywhere" }}
//           >
//             Order reference: {orderId}
//           </p>
//         )}

//         {status === "paid" && (
//           <button
//             className="auth-submit"
//             type="button"
//             onClick={() => router.push("/onboarding/review")}
//           >
//             Continue to application review →
//           </button>
//         )}

//         {(status === "pending" ||
//           status === "error" ||
//           status === "checking") && (
//           <button
//             className="auth-submit"
//             type="button"
//             onClick={checkPaymentStatus}
//             disabled={status === "checking"}
//           >
//             {status === "checking"
//               ? "Checking..."
//               : "Check payment again"}
//           </button>
//         )}

//         {status === "failed" && (
//           <button
//             className="auth-submit"
//             type="button"
//             onClick={() =>
//               router.push("/onboarding/fee-payment")
//             }
//           >
//             Return to payment
//           </button>
//         )}

//         <button
//           className="button button-secondary button-full"
//           type="button"
//           style={{ marginTop: 12 }}
//           onClick={() =>
//             router.push("/onboarding/application-status")
//           }
//         >
//           View application status
//         </button>
//       </section>
//     </main>
//   );
// }









"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
import { PaymentService } from "@/lib/services/PaymentService";
import { SESSION_KEYS, loadEditableApplication } from "@/lib/onboarding/flow";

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
    "Checking your payment with the server...",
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
          "Payment confirmed by the server. Continue to review your application.",
        );
        return;
      }

      // Cashfree sends the vendor back with the order in the link.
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
          "No payment order was found. Return to the joining-fee page to try again.",
        );
        return;
      }

      sessionStorage.setItem(SESSION_KEYS.paymentOrderId, savedOrderId);
      setOrderId(savedOrderId);

      for (let attempt = 0; attempt < MAX_CHECKS; attempt += 1) {
        const payment = await PaymentService.getJoiningFeeStatus(savedOrderId);

        if (cancelledRef.current) return;

        if (payment.status === "PAID") {
          setStatus("paid");
          setMessage(
            "Payment confirmed by the server. Continue to review your application.",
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
            "The payment was not completed. You can return and retry.",
          );
          return;
        }

        setStatus("pending");
        setMessage(
          "Your payment is still being processed. This page checks again by itself.",
        );

        await wait(CHECK_INTERVAL_MS);

        if (cancelledRef.current) return;
      }

      setStatus("pending");
      setMessage(
        "Your payment is still being processed. Check again in a moment.",
      );
    } catch (err) {
      console.error("Unable to verify payment status:", err);

      if (!cancelledRef.current) {
        setStatus("error");
        setMessage("We could not verify the payment right now. Please try again.");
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
        : "#FFF7ED";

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
    <main className="form-page">
      <section className="form-card" style={{ textAlign: "center" }}>
        <span className="auth-card-kicker">PAYMENT STATUS</span>

        <div
          style={{
            display: "flex",
            width: 74,
            height: 74,
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 20px",
            borderRadius: "50%",
            background: iconBackground,
            color,
            fontSize: 31,
            fontWeight: 900,
          }}
        >
          {icon}
        </div>

        <h1 style={{ fontSize: 27 }}>{title}</h1>

        <p className="form-description">{message}</p>

        {orderId && (
          <p className="form-help" style={{ overflowWrap: "anywhere" }}>
            Order reference: {orderId}
          </p>
        )}

        {status === "paid" && (
          <button
            className="auth-submit"
            type="button"
            onClick={() => router.push(ONBOARDING_ROUTES.REVIEW)}
          >
            Continue to application review →
          </button>
        )}

        {(status === "pending" || status === "error") && (
          <button
            className="auth-submit"
            type="button"
            onClick={() => void runCheck()}
          >
            Check payment again
          </button>
        )}

        {status === "failed" && (
          <button
            className="auth-submit"
            type="button"
            onClick={() => router.push(ONBOARDING_ROUTES.FEE_PAYMENT)}
          >
            Return to payment
          </button>
        )}

        <button
          className="button button-secondary button-full"
          type="button"
          style={{ marginTop: 12 }}
          onClick={() => router.push(ONBOARDING_ROUTES.APPLICATION_STATUS)}
        >
          View application status
        </button>
      </section>
    </main>
  );
}