
// "use client";

// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";

// import { auth } from "@/lib/firebase/config";
// import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
// import { PaymentService } from "@/lib/services/PaymentService";
// import type { VendorModule } from "@/lib/services/VendorService";
// import {
//   SESSION_KEYS,
//   loadEditableApplication,
// } from "@/lib/onboarding/flow";

// const MODULE_NAMES: Record<string, string> = {
//   FOOD: "Food",
//   MART: "Mart",
//   PHARMACY: "Pharmacy",
//   SHOPPING: "Shopping",
//   STAY: "Stay",
//   HOME_SERVICES: "Home Services",
// };

// const CASHFREE_SDK_URL = "https://sdk.cashfree.com/js/v3/cashfree.js";

// type CashfreeInstance = {
//   checkout: (options: {
//     paymentSessionId: string;
//     redirectTarget?: "_self" | "_blank" | "_top" | "_modal";
//   }) => Promise<unknown>;
// };

// type CashfreeFactory = (config: {
//   mode: "sandbox" | "production";
// }) => CashfreeInstance;

// declare global {
//   interface Window {
//     Cashfree?: CashfreeFactory;
//   }
// }

// function formatInr(amountPaise: number): string {
//   return new Intl.NumberFormat("en-IN", {
//     style: "currency",
//     currency: "INR",
//     maximumFractionDigits: 2,
//   }).format(amountPaise / 100);
// }

// function loadCashfreeSdk(): Promise<CashfreeFactory> {
//   return new Promise((resolve, reject) => {
//     if (typeof window === "undefined") {
//       reject(new Error("Payment is only available in the browser."));
//       return;
//     }

//     if (window.Cashfree) {
//       resolve(window.Cashfree);
//       return;
//     }

//     const existing = document.querySelector<HTMLScriptElement>(
//       `script[src="${CASHFREE_SDK_URL}"]`,
//     );

//     const script = existing ?? document.createElement("script");

//     function handleLoad() {
//       if (window.Cashfree) {
//         resolve(window.Cashfree);
//       } else {
//         reject(new Error("The Cashfree checkout could not be loaded."));
//       }
//     }

//     function handleError() {
//       reject(new Error("The Cashfree checkout could not be loaded."));
//     }

//     script.addEventListener("load", handleLoad, { once: true });
//     script.addEventListener("error", handleError, { once: true });

//     if (!existing) {
//       script.src = CASHFREE_SDK_URL;
//       script.async = true;
//       document.head.appendChild(script);
//     }
//   });
// }

// export default function JoiningFeePage() {
//   const router = useRouter();
//   const [applicationId, setApplicationId] = useState("");
//   const [moduleId, setModuleId] = useState("");
//   const [amountPaise, setAmountPaise] = useState<number | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [ready, setReady] = useState(false);
//   const [error, setError] = useState("");

//   const isFree = amountPaise === 0;

//   useEffect(() => {
//     let cancelled = false;

//     async function loadJoiningFee() {
//       try {
//         // Redirects away automatically for ACTIVE, SUBMITTED or PENDING.
//         const result = await loadEditableApplication();

//         if (cancelled) return;

//         if (!result.ok) {
//           router.replace(result.redirectTo);
//           return;
//         }

//         // Someone who already paid must never pay again.
//         if (result.data.joiningFeeStatus === "PAID") {
//           router.replace(ONBOARDING_ROUTES.REVIEW);
//           return;
//         }

//         if (result.data.documentsSubmitted !== true) {
//           router.replace(ONBOARDING_ROUTES.DOCUMENTS);
//           return;
//         }

//         if (!MODULE_NAMES[result.moduleId]) {
//           router.replace(ONBOARDING_ROUTES.MODULES);
//           return;
//         }

//         const user = auth.currentUser;

//         if (!user) {
//           router.replace("/login");
//           return;
//         }

//         setApplicationId(result.applicationId);
//         setModuleId(result.moduleId);

//         const response = await fetch(
//           `/api/vendor-joining-fee?moduleId=${encodeURIComponent(result.moduleId)}`,
//           {
//             headers: {
//               Authorization: `Bearer ${await user.getIdToken()}`,
//             },
//           },
//         );

//         const feeData: unknown = await response.json().catch(() => null);

//         if (!response.ok) {
//           const serverMessage =
//             typeof feeData === "object" &&
//             feeData !== null &&
//             "error" in feeData &&
//             typeof feeData.error === "string"
//               ? feeData.error
//               : "The joining fee is not available.";

//           throw new Error(serverMessage);
//         }

//         if (
//           typeof feeData !== "object" ||
//           feeData === null ||
//           !("amountPaise" in feeData) ||
//           typeof feeData.amountPaise !== "number" ||
//           !Number.isSafeInteger(feeData.amountPaise) ||
//           feeData.amountPaise < 0
//         ) {
//           throw new Error("The joining fee could not be read.");
//         }

//         if (cancelled) return;

//         // The fee was waived earlier and is still zero: nothing to pay.
//         if (
//           result.data.joiningFeeStatus === "WAIVED" &&
//           feeData.amountPaise === 0
//         ) {
//           router.replace(ONBOARDING_ROUTES.REVIEW);
//           return;
//         }

//         setAmountPaise(feeData.amountPaise);
//         setReady(true);
//       } catch (caughtError) {
//         console.error("Unable to load joining fee:", caughtError);

//         if (!cancelled) {
//           setError(
//             caughtError instanceof Error
//               ? caughtError.message
//               : "Unable to load the joining fee.",
//           );
//           setReady(true);
//         }
//       }
//     }

//     void loadJoiningFee();

//     return () => {
//       cancelled = true;
//     };
//   }, [router]);

//   async function continueWithoutFee() {
//     await PaymentService.waiveJoiningFee({
//       applicationId,
//       moduleId: moduleId as VendorModule,
//     });

//     router.push(ONBOARDING_ROUTES.REVIEW);
//   }

//   async function startPayment() {
//     const order = await PaymentService.createCheckoutOrder({
//       applicationId,
//       moduleId: moduleId as VendorModule,
//       idempotencyKey: `joining_fee_${applicationId}`,
//     });

//     if (order.status === "PAID") {
//       router.push(ONBOARDING_ROUTES.REVIEW);
//       return;
//     }
//     if (order.paymentSessionId) {
//       sessionStorage.setItem(
//         SESSION_KEYS.paymentSession,
//         order.paymentSessionId,
//       );

//       const Cashfree = await loadCashfreeSdk();
//       const cashfree = Cashfree({
//         mode:
//           process.env.NEXT_PUBLIC_CASHFREE_MODE === "production"
//             ? "production"
//             : "sandbox",
//       });

//       // Cashfree sends the vendor to the payment-status page afterwards.
//       await cashfree.checkout({
//         paymentSessionId: order.paymentSessionId,
//         redirectTarget: "_self",
//       });
//       return;
//     }

//     if (order.paymentLink) {
//       window.location.assign(order.paymentLink);
//       return;
//     }

//     throw new Error("Cashfree did not return a checkout session.");
//   }

//   async function handleContinue() {
//     if (loading) return;

//     setError("");
//     setLoading(true);

//     try {
//       const check = await loadEditableApplication();

//       if (!check.ok) {
//         router.replace(check.redirectTo);
//         return;
//       }

//       if (!applicationId || !moduleId || amountPaise === null) {
//         throw new Error("The application or fee is unavailable.");
//       }

//       if (isFree) {
//         await continueWithoutFee();
//       } else {
//         await startPayment();
//       }
//     } catch (caughtError) {
//       console.error("Unable to continue from the fee step:", caughtError);
//       setError(
//         caughtError instanceof Error
//           ? caughtError.message
//           : "Could not continue. Please try again.",
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <main className="page">
//       <section className="card">
//         <p className="step">Step 6 of 6</p>
//         <h1>Registration fee</h1>
//         <p className="lead">
//           {isFree
//             ? "There is no registration fee for this module right now."
//             : "JuERP sets this fee. Payment does not open the dashboard. The application goes to JuERP after Cashfree confirms it."}
//         </p>

//         <div className="summary">
//           <p>Module</p>
//           <strong>{MODULE_NAMES[moduleId] ?? "Loading..."}</strong>
//           <p>Fee</p>
//           <b>
//             {amountPaise === null
//               ? "—"
//               : isFree
//                 ? "Free"
//                 : formatInr(amountPaise)}
//           </b>
//         </div>

//         {error ? (
//           <p className="error" role="alert">
//             {error}
//           </p>
//         ) : null}

//         <button
//           type="button"
//           onClick={handleContinue}
//           disabled={!ready || loading || amountPaise === null}
//         >
//           {loading
//             ? isFree
//               ? "Continuing..."
//               : "Opening payment..."
//             : isFree
//               ? "Continue to review"
//               : "Pay with Cashfree"}
//         </button>

//         <button
//           type="button"
//           className="back"
//           onClick={() => router.push(ONBOARDING_ROUTES.DOCUMENTS)}
//           disabled={loading}
//         >
//           Back to documents
//         </button>
//       </section>

//       <style jsx>{`
//         .page {
//           min-height: 100vh;
//           display: grid;
//           place-items: center;
//           padding: 32px 16px;
//           background: #faf7f4;
//           color: #1c1917;
//           font-family: Arial, Helvetica, sans-serif;
//         }

//         .card {
//           width: 100%;
//           max-width: 440px;
//           padding: 28px 24px;
//           border: 1px solid #efe7df;
//           border-radius: 16px;
//           background: #ffffff;
//         }

//         .step {
//           margin: 0 0 6px;
//           color: #c2410c;
//           font-size: 12px;
//           font-weight: 700;
//           letter-spacing: 0.04em;
//           text-transform: uppercase;
//         }

//         h1 {
//           margin: 0;
//           font-size: 26px;
//           letter-spacing: -0.03em;
//         }

//         .lead {
//           margin: 8px 0 20px;
//           color: #78716c;
//           font-size: 14px;
//           line-height: 1.5;
//         }

//         .summary {
//           padding: 16px;
//           border: 1px solid #ffedd5;
//           border-radius: 12px;
//           background: #fffaf5;
//         }

//         .summary p {
//           margin: 12px 0 4px;
//           color: #a8a29e;
//           font-size: 12px;
//         }

//         .summary p:first-child {
//           margin-top: 0;
//         }

//         .summary strong {
//           font-size: 16px;
//         }

//         .summary b {
//           display: block;
//           color: #c2410c;
//           font-size: 28px;
//           letter-spacing: -0.03em;
//         }

//         .error {
//           margin: 14px 0 0;
//           padding: 10px 12px;
//           border-radius: 8px;
//           background: #fef2f2;
//           color: #b91c1c;
//           font-size: 13px;
//         }

//         button {
//           width: 100%;
//           margin-top: 16px;
//           padding: 13px 16px;
//           border: 0;
//           border-radius: 10px;
//           background: #f97316;
//           color: #ffffff;
//           font: inherit;
//           font-size: 14px;
//           font-weight: 700;
//           cursor: pointer;
//         }

//         .back {
//           margin-top: 8px;
//           background: transparent;
//           color: #78716c;
//         }

//         button:disabled {
//           opacity: 0.6;
//           cursor: not-allowed;
//         }
//       `}</style>
//     </main>
//   );
// }


















"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { auth } from "@/lib/firebase/config";
import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
import { PaymentService } from "@/lib/services/PaymentService";
import type { VendorModule } from "@/lib/services/VendorService";
import {
  SESSION_KEYS,
  loadEditableApplication,
} from "@/lib/onboarding/flow";

const MODULE_NAMES: Record<string, string> = {
  FOOD: "Food",
  MART: "Mart",
  PHARMACY: "Pharmacy",
  SHOPPING: "Shopping",
  STAY: "Stay",
  HOME_SERVICES: "Home Services",
};

const CASHFREE_SDK_URL = "https://sdk.cashfree.com/js/v3/cashfree.js";

type CashfreeInstance = {
  checkout: (options: {
    paymentSessionId: string;
    redirectTarget?: "_self" | "_blank" | "_top" | "_modal";
  }) => Promise<unknown>;
};

type CashfreeFactory = (config: {
  mode: "sandbox" | "production";
}) => CashfreeInstance;

declare global {
  interface Window {
    Cashfree?: CashfreeFactory;
  }
}

function formatInr(amountPaise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amountPaise / 100);
}

function loadCashfreeSdk(): Promise<CashfreeFactory> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("Payment is only available in the browser."));
      return;
    }

    if (window.Cashfree) {
      resolve(window.Cashfree);
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${CASHFREE_SDK_URL}"]`,
    );

    const script = existing ?? document.createElement("script");

    function handleLoad() {
      if (window.Cashfree) {
        resolve(window.Cashfree);
      } else {
        reject(new Error("The Cashfree checkout could not be loaded."));
      }
    }

    function handleError() {
      reject(new Error("The Cashfree checkout could not be loaded."));
    }

    script.addEventListener("load", handleLoad, { once: true });
    script.addEventListener("error", handleError, { once: true });

    if (!existing) {
      script.src = CASHFREE_SDK_URL;
      script.async = true;
      document.head.appendChild(script);
    }
  });
}

export default function JoiningFeePage() {
  const router = useRouter();

  const [applicationId, setApplicationId] = useState("");
  const [moduleId, setModuleId] = useState("");
  const [amountPaise, setAmountPaise] = useState<number | null>(null);
  const [required, setRequired] = useState(true);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
  let cancelled = false;

  async function loadJoiningFee() {
    try {
      const result = await loadEditableApplication();

      if (cancelled) return;

      if (!result.ok) {
        router.replace(result.redirectTo);
        return;
      }

      // Already paid or waived → go to review
      if (
        result.data.joiningFeeStatus === "PAID" ||
        result.data.joiningFeeStatus === "WAIVED"
      ) {
        router.replace(ONBOARDING_ROUTES.REVIEW);
        return;
      }

      if (result.data.documentsSubmitted !== true) {
        router.replace(ONBOARDING_ROUTES.DOCUMENTS);
        return;
      }

      if (!MODULE_NAMES[result.moduleId]) {
        router.replace(ONBOARDING_ROUTES.MODULES);
        return;
      }

      const user = auth.currentUser;

      if (!user) {
        router.replace("/login");
        return;
      }

      setApplicationId(result.applicationId);
      setModuleId(result.moduleId);

      const response = await fetch(
        `/api/vendor-joining-fee?moduleId=${encodeURIComponent(result.moduleId)}`,
        {
          headers: {
            Authorization: `Bearer ${await user.getIdToken()}`,
          },
        },
      );

      const feeData: unknown = await response.json().catch(() => null);

      // Temporary rule: if ERP fails or returns invalid data → treat as Free
      if (!response.ok || typeof feeData !== "object" || feeData === null) {
        if (!cancelled) {
          setAmountPaise(0);
          setRequired(false);
          setReady(true);
        }
        return;
      }

      const amount =
        typeof (feeData as any).amountPaise === "number" &&
        Number.isSafeInteger((feeData as any).amountPaise) &&
        (feeData as any).amountPaise >= 0
          ? (feeData as any).amountPaise
          : 0;

      const isRequired = (feeData as any).required !== false && amount > 0;

      if (cancelled) return;

      // No fee required → skip to review
      // No fee required → mark as WAIVED and go to review
if (!isRequired) {
  try {
    const token = await user.getIdToken();
    await fetch("/api/vendors/mark-joining-fee-waived", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        applicationId: result.applicationId,
      }),
    });
  } catch (err) {
    console.error("Failed to mark fee as waived:", err);
  }

  router.replace(ONBOARDING_ROUTES.REVIEW);
  return;
}

      setAmountPaise(amount);
      setRequired(true);
      setReady(true);
    } catch (caughtError) {
      console.error("Unable to load joining fee:", caughtError);

      // Temporary rule: on any error → treat as Free
      if (!cancelled) {
        setAmountPaise(0);
        setRequired(false);
        setReady(true);
      }
    }
  }

  void loadJoiningFee();

  return () => {
    cancelled = true;
  };
}, [router]);

  async function startPayment() {
    const order = await PaymentService.createCheckoutOrder({
      applicationId,
      moduleId: moduleId as VendorModule,
      idempotencyKey: `joining_fee_${applicationId}`,
    });

    if (order.status === "PAID") {
      router.push(ONBOARDING_ROUTES.REVIEW);
      return;
    }

    if (order.paymentSessionId) {
      sessionStorage.setItem(SESSION_KEYS.paymentSession, order.paymentSessionId);
      sessionStorage.setItem(SESSION_KEYS.paymentOrderId, order.orderId);

      const Cashfree = await loadCashfreeSdk();
      const cashfree = Cashfree({
        mode:
          process.env.NEXT_PUBLIC_CASHFREE_MODE === "production"
            ? "production"
            : "sandbox",
      });

      await cashfree.checkout({
        paymentSessionId: order.paymentSessionId,
        redirectTarget: "_self",
      });
      return;
    }

    throw new Error("Cashfree did not return a checkout session.");
  }

  async function handleContinue() {
    if (loading || !ready || amountPaise === null) return;

    setError("");
    setLoading(true);

    try {
      const check = await loadEditableApplication();

      if (!check.ok) {
        router.replace(check.redirectTo);
        return;
      }

      if (!applicationId || !moduleId) {
        throw new Error("The application is unavailable.");
      }

      await startPayment();
    } catch (caughtError) {
      console.error("Unable to continue from the fee step:", caughtError);
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Could not continue. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <section className="card">
        <p className="step">Step 6 of 6</p>
        <h1>Registration fee</h1>
        <p className="lead">
          JuERP sets this fee. Payment does not open the dashboard. Your
          application goes to JuERP after Cashfree confirms the payment.
        </p>

        <div className="summary">
          <p>Module</p>
          <strong>{MODULE_NAMES[moduleId] ?? "Loading..."}</strong>

          <p>Fee</p>
          <b>
            {amountPaise === null ? "—" : formatInr(amountPaise)}
          </b>
        </div>

        {error ? (
          <p className="error" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="button"
          onClick={handleContinue}
          disabled={!ready || loading || amountPaise === null}
        >
          {loading ? "Opening payment..." : "Pay with Cashfree"}
        </button>

        <button
          type="button"
          className="back"
          onClick={() => router.push(ONBOARDING_ROUTES.DOCUMENTS)}
          disabled={loading}
        >
          Back to documents
        </button>
      </section>

      <style jsx>{`
        .page {
          min-height: 100vh;
          display: grid;
          place-items: center;
          padding: 32px 16px;
          background: #faf7f4;
          color: #1c1917;
          font-family: Arial, Helvetica, sans-serif;
        }

        .card {
          width: 100%;
          max-width: 440px;
          padding: 28px 24px;
          border: 1px solid #efe7df;
          border-radius: 16px;
          background: #ffffff;
        }

        .step {
          margin: 0 0 6px;
          color: #c2410c;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        h1 {
          margin: 0;
          font-size: 26px;
          letter-spacing: -0.03em;
        }

        .lead {
          margin: 8px 0 20px;
          color: #78716c;
          font-size: 14px;
          line-height: 1.5;
        }

        .summary {
          padding: 16px;
          border: 1px solid #ffedd5;
          border-radius: 12px;
          background: #fffaf5;
        }

        .summary p {
          margin: 12px 0 4px;
          color: #a8a29e;
          font-size: 12px;
        }

        .summary p:first-child {
          margin-top: 0;
        }

        .summary strong {
          font-size: 16px;
        }

        .summary b {
          display: block;
          color: #c2410c;
          font-size: 28px;
          letter-spacing: -0.03em;
        }

        .error {
          margin: 14px 0 0;
          padding: 10px 12px;
          border-radius: 8px;
          background: #fef2f2;
          color: #b91c1c;
          font-size: 13px;
        }

        button {
          width: 100%;
          margin-top: 16px;
          padding: 13px 16px;
          border: 0;
          border-radius: 10px;
          background: #f97316;
          color: #ffffff;
          font: inherit;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
        }

        .back {
          margin-top: 8px;
          background: transparent;
          color: #78716c;
        }

        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>
    </main>
  );
}