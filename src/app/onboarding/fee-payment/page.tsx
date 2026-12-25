

// // // "use client";

// // // import { useEffect, useState } from "react";
// // // import { useRouter } from "next/navigation";
// // // import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
// // // import { auth, db } from "@/lib/firebase/config";
// // // import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
// // // import { PaymentService } from "@/lib/services/PaymentService";
// // // import type { VendorModule } from "@/lib/services/VendorService";
// // // import { SESSION_KEYS, loadEditableApplication } from "@/lib/onboarding/flow";

// // // const LOGO_SRC = "/logo.png";

// // // const MODULE_NAMES: Record<string, string> = {
// // //   FOOD: "Food",
// // //   MART: "Mart",
// // //   PHARMACY: "Pharmacy",
// // //   SHOPPING: "Shopping",
// // //   STAY: "Stay",
// // //   HOME_SERVICES: "Home Services",
// // // };

// // // const CASHFREE_SDK_URL = "https://sdk.cashfree.com/js/v3/cashfree.js";

// // // type CashfreeInstance = {
// // //   checkout: (options: {
// // //     paymentSessionId: string;
// // //     redirectTarget?: "_self" | "_blank" | "_top" | "_modal";
// // //   }) => Promise<unknown>;
// // // };

// // // type CashfreeFactory = (config: {
// // //   mode: "sandbox" | "production";
// // // }) => CashfreeInstance;

// // // declare global {
// // //   interface Window {
// // //     Cashfree?: CashfreeFactory;
// // //   }
// // // }

// // // function formatInr(amountPaise: number): string {
// // //   return new Intl.NumberFormat("en-IN", {
// // //     style: "currency",
// // //     currency: "INR",
// // //     maximumFractionDigits: 2,
// // //   }).format(amountPaise / 100);
// // // }

// // // function loadCashfreeSdk(): Promise<CashfreeFactory> {
// // //   return new Promise((resolve, reject) => {
// // //     if (typeof window === "undefined") {
// // //       reject(new Error("Payment is only available in the browser."));
// // //       return;
// // //     }
// // //     if (window.Cashfree) {
// // //       resolve(window.Cashfree);
// // //       return;
// // //     }
// // //     const existing = document.querySelector<HTMLScriptElement>(
// // //       `script[src="${CASHFREE_SDK_URL}"]`,
// // //     );
// // //     const script = existing ?? document.createElement("script");
// // //     function handleLoad() {
// // //       if (window.Cashfree) resolve(window.Cashfree);
// // //       else reject(new Error("The Cashfree checkout could not be loaded."));
// // //     }
// // //     function handleError() {
// // //       reject(new Error("The Cashfree checkout could not be loaded."));
// // //     }
// // //     script.addEventListener("load", handleLoad, { once: true });
// // //     script.addEventListener("error", handleError, { once: true });
// // //     if (!existing) {
// // //       script.src = CASHFREE_SDK_URL;
// // //       script.async = true;
// // //       document.head.appendChild(script);
// // //     }
// // //   });
// // // }

// // // function readAmountPaise(payload: unknown): number {
// // //   if (!payload || typeof payload !== "object") return 0;
// // //   const record = payload as Record<string, unknown>;
// // //   const nested =
// // //     record.data && typeof record.data === "object"
// // //       ? (record.data as Record<string, unknown>)
// // //       : record;
// // //   const raw =
// // //     nested.amountPaise ??
// // //     nested.joiningFeePaise ??
// // //     nested.feePaise ??
// // //     nested.amount_in_paise ??
// // //     record.amountPaise;
// // //   const amount = typeof raw === "string" ? Number(raw) : raw;
// // //   if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) return 0;
// // //   return Math.trunc(amount);
// // // }

// // // async function skipFee(applicationId: string) {
// // //   const user = auth.currentUser;
// // //   if (!user) throw new Error("Please sign in to continue.");
// // //   await updateDoc(doc(db, "vendors", applicationId), {
// // //     joiningFeeStatus: "WAIVED",
// // //     joiningFeeAmountPaise: 0,
// // //     onboardingStep: "REVIEW",
// // //     updatedAt: serverTimestamp(),
// // //   });
// // // }

// // // export default function JoiningFeePage() {
// // //   const router = useRouter();
// // //   const [applicationId, setApplicationId] = useState("");
// // //   const [moduleId, setModuleId] = useState("");
// // //   const [amountPaise, setAmountPaise] = useState<number | null>(null);
// // //   const [loading, setLoading] = useState(false);
// // //   const [ready, setReady] = useState(false);
// // //   const [error, setError] = useState("");
// // //   const isFree = amountPaise === 0;

// // //   useEffect(() => {
// // //     let cancelled = false;

// // //     async function loadJoiningFee() {
// // //       try {
// // //         const result = await loadEditableApplication();
// // //         if (cancelled) return;
// // //         if (!result.ok) {
// // //           router.replace(result.redirectTo);
// // //           return;
// // //         }
// // //         if (
// // //           result.data.joiningFeeStatus === "PAID" ||
// // //           result.data.joiningFeeStatus === "WAIVED"
// // //         ) {
// // //           router.replace(ONBOARDING_ROUTES.REVIEW);
// // //           return;
// // //         }
// // //         if (result.data.documentsSubmitted !== true) {
// // //           router.replace(ONBOARDING_ROUTES.DOCUMENTS);
// // //           return;
// // //         }
// // //         if (!result.applicationId) {
// // //           router.replace(ONBOARDING_ROUTES.DOCUMENTS);
// // //           return;
// // //         }
// // //         if (!MODULE_NAMES[result.moduleId]) {
// // //           router.replace(ONBOARDING_ROUTES.MODULES);
// // //           return;
// // //         }
// // //         if (!auth.currentUser) {
// // //           router.replace("/login");
// // //           return;
// // //         }

// // //         setApplicationId(result.applicationId);
// // //         setModuleId(result.moduleId);

// // //         let amount = 0;
// // //         try {
// // //           const token = await auth.currentUser.getIdToken();
// // //           const response = await fetch(
// // //             `/api/vendor-joining-fee?moduleId=${encodeURIComponent(result.moduleId)}`,
// // //             { headers: { Authorization: `Bearer ${token}` } },
// // //           );
// // //           if (response.ok) {
// // //             amount = readAmountPaise(await response.json().catch(() => null));
// // //           }
// // //         } catch (feeError) {
// // //           console.error("Joining fee lookup failed, skipping payment:", feeError);
// // //           amount = 0;
// // //         }

// // //         if (cancelled) return;

// // //         if (amount <= 0) {
// // //           await skipFee(result.applicationId);
// // //           router.replace(ONBOARDING_ROUTES.REVIEW);
// // //           return;
// // //         }

// // //         setAmountPaise(amount);
// // //         setReady(true);
// // //       } catch (caughtError) {
// // //         console.error("Unable to load joining fee:", caughtError);
// // //         if (!cancelled) {
// // //           setAmountPaise(0);
// // //           setError(
// // //             caughtError instanceof Error
// // //               ? caughtError.message
// // //               : "Unable to continue without a registration fee.",
// // //           );
// // //           setReady(true);
// // //         }
// // //       }
// // //     }

// // //     void loadJoiningFee();
// // //     return () => {
// // //       cancelled = true;
// // //     };
// // //   }, [router]);

// // //   async function startPayment() {
// // //     const order = await PaymentService.createCheckoutOrder({
// // //       applicationId,
// // //       moduleId: moduleId as VendorModule,
// // //       idempotencyKey: `joining_fee_${applicationId}`,
// // //     });
// // //     if (order.status === "PAID" || order.status === "WAIVED" || order.amountPaise === 0) {
// // //       router.push(ONBOARDING_ROUTES.REVIEW);
// // //       return;
// // //     }
// // //     if (order.paymentSessionId) {
// // //       sessionStorage.setItem(SESSION_KEYS.paymentSession, order.paymentSessionId);
// // //       sessionStorage.setItem(SESSION_KEYS.paymentOrderId, order.orderId);
// // //       const Cashfree = await loadCashfreeSdk();
// // //       const cashfree = Cashfree({
// // //         mode:
// // //           process.env.NEXT_PUBLIC_CASHFREE_MODE === "production"
// // //             ? "production"
// // //             : "sandbox",
// // //       });
// // //       await cashfree.checkout({
// // //         paymentSessionId: order.paymentSessionId,
// // //         redirectTarget: "_self",
// // //       });
// // //       return;
// // //     }
// // //     throw new Error("Cashfree did not return a checkout session.");
// // //   }

// // //   async function handleContinue() {
// // //     if (loading || !ready || amountPaise === null) return;
// // //     setError("");
// // //     setLoading(true);
// // //     try {
// // //       const check = await loadEditableApplication();
// // //       if (!check.ok) {
// // //         router.replace(check.redirectTo);
// // //         return;
// // //       }
// // //       if (!applicationId || !moduleId) {
// // //         throw new Error("The application is unavailable.");
// // //       }
// // //       if (isFree) {
// // //         await skipFee(applicationId);
// // //         router.push(ONBOARDING_ROUTES.REVIEW);
// // //         return;
// // //       }
// // //       await startPayment();
// // //     } catch (caughtError) {
// // //       console.error("Unable to continue from the fee step:", caughtError);
// // //       setError(
// // //         caughtError instanceof Error
// // //           ? caughtError.message
// // //           : "Could not continue. Please try again.",
// // //       );
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   }

// // //   return (
// // //     <main className="fee">
// // //       <div className="shell">
// // //         <section className="panel">
// // //           <div className="card">
// // //             <header className="brand">
// // //               <img src={LOGO_SRC} alt="JUOne Vendor" className="cardLogo" />
// // //               <span className="brandText">Partner Portal</span>
// // //             </header>

// // //             <p className="eyebrow">Step 6 of 6</p>
// // //             <div className="progress" aria-hidden="true">
// // //               <span style={{ width: "100%" }} />
// // //             </div>

// // //             <h1>Registration fee</h1>
// // //             <p className="lead">
// // //               {isFree
// // //                 ? "JuERP has not set a registration fee for this module, so you can continue without payment."
// // //                 : "JuERP sets this fee. Payment does not open the dashboard. Your application goes to JuERP after Cashfree confirms the payment."}
// // //             </p>

// // //             <div className="summary">
// // //               <div className="line">
// // //                 <span>Module</span>
// // //                 <strong>{MODULE_NAMES[moduleId] ?? "Loading..."}</strong>
// // //               </div>

// // //               <div className="total">
// // //                 <span>Fee</span>
// // //                 <b>
// // //                   {amountPaise === null
// // //                     ? "—"
// // //                     : isFree
// // //                       ? "Free"
// // //                       : formatInr(amountPaise)}
// // //                 </b>
// // //               </div>
// // //             </div>

// // //             {!isFree && amountPaise !== null ? (
// // //               <p className="secure">
// // //                 <span aria-hidden="true">🔒</span>
// // //                 <span>Payment is processed securely by Cashfree.</span>
// // //               </p>
// // //             ) : null}

// // //             {error ? (
// // //               <p className="message error" role="alert">
// // //                 {error}
// // //               </p>
// // //             ) : null}

// // //             <button
// // //               type="button"
// // //               className="submit"
// // //               onClick={handleContinue}
// // //               disabled={!ready || loading || amountPaise === null}
// // //             >
// // //               {loading
// // //                 ? isFree
// // //                   ? "Continuing..."
// // //                   : "Opening payment..."
// // //                 : isFree
// // //                   ? "Continue to review"
// // //                   : "Pay with Cashfree"}
// // //             </button>

// // //             <button
// // //               type="button"
// // //               className="back"
// // //               onClick={() => router.push(ONBOARDING_ROUTES.DOCUMENTS)}
// // //               disabled={loading}
// // //             >
// // //               <span aria-hidden="true">←</span> Back to documents
// // //             </button>
// // //           </div>
// // //         </section>
// // //       </div>

// // //       <style jsx>{`
// // //         /* ---------- page background (navy + orange slope) ---------- */
// // //         .fee {
// // //           position: fixed;
// // //           inset: 0;
// // //           z-index: 100;
// // //           overflow-y: auto;
// // //           color: #07152d;
// // //           font-family: Inter, Poppins, Arial, Helvetica, sans-serif;
// // //           background:
// // //             radial-gradient(circle at 5% 8%, rgba(244, 119, 25, 0.45), transparent 32%),
// // //             radial-gradient(circle at 95% 95%, rgba(10, 92, 255, 0.4), transparent 40%),
// // //             #07152d;
// // //         }

// // //         .fee::after {
// // //           content: "";
// // //           position: fixed;
// // //           z-index: 0;
// // //           left: -10%;
// // //           bottom: -90px;
// // //           width: 120%;
// // //           height: 190px;
// // //           border-radius: 50% 50% 0 0;
// // //           background: linear-gradient(135deg, #f47719, #f9a04b);
// // //           transform: rotate(-3deg);
// // //           pointer-events: none;
// // //         }

// // //         /* ---------- centered layout ---------- */
// // //         .shell {
// // //           position: relative;
// // //           z-index: 1;
// // //           display: grid;
// // //           place-items: center;
// // //           min-height: 100vh;
// // //           padding: 0 clamp(16px, 4vw, 48px);
// // //         }

// // //         .panel {
// // //           display: grid;
// // //           width: 100%;
// // //           place-items: center;
// // //           padding: 32px 0;
// // //         }

// // //         .card {
// // //           width: 100%;
// // //           max-width: 480px;
// // //           padding: 32px 30px 28px;
// // //           border: 1px solid #efe7df;
// // //           border-radius: 20px;
// // //           background: #ffffff;
// // //           box-shadow: 0 16px 40px rgba(7, 21, 45, 0.08);
// // //         }

// // //         .brand {
// // //           display: flex;
// // //           flex-direction: column;
// // //           align-items: center;
// // //           gap: 8px;
// // //           margin-bottom: 22px;
// // //         }

// // //         .cardLogo {
// // //           display: block;
// // //           width: 84px;
// // //           height: 84px;
// // //           border-radius: 20px;
// // //           object-fit: cover;
// // //           box-shadow: 0 8px 20px rgba(7, 21, 45, 0.2);
// // //         }

// // //         .brandText {
// // //           color: #07152d;
// // //           font-size: 15px;
// // //           font-weight: 600;
// // //         }

// // //         .eyebrow {
// // //           display: inline-block;
// // //           margin: 0 0 10px;
// // //           padding: 5px 12px;
// // //           border: 1px solid #fcd9b8;
// // //           border-radius: 999px;
// // //           background: #fff1e6;
// // //           color: #d96510;
// // //           font-size: 12px;
// // //           font-weight: 700;
// // //           letter-spacing: 0.04em;
// // //           text-transform: uppercase;
// // //         }

// // //         .progress {
// // //           height: 4px;
// // //           margin: 0 0 16px;
// // //           overflow: hidden;
// // //           border-radius: 999px;
// // //           background: #f1f5f9;
// // //         }

// // //         .progress span {
// // //           display: block;
// // //           height: 100%;
// // //           border-radius: 999px;
// // //           background: linear-gradient(135deg, #ff8a00, #f4601a);
// // //         }

// // //         h1 {
// // //           margin: 0;
// // //           font-size: 28px;
// // //           font-weight: 800;
// // //           line-height: 1.2;
// // //           letter-spacing: -0.02em;
// // //         }

// // //         .lead {
// // //           margin: 8px 0 22px;
// // //           color: #64748b;
// // //           font-size: 14px;
// // //           line-height: 1.5;
// // //         }

// // //         /* ---------- fee summary ---------- */
// // //         .summary {
// // //           border: 1px solid #fcd9b8;
// // //           border-radius: 14px;
// // //           background: #fff9f3;
// // //         }

// // //         .line,
// // //         .total {
// // //           display: flex;
// // //           align-items: baseline;
// // //           justify-content: space-between;
// // //           gap: 12px;
// // //           padding: 14px 16px;
// // //         }

// // //         .line {
// // //           border-bottom: 1px dashed #fcd9b8;
// // //         }

// // //         .line span,
// // //         .total span {
// // //           color: #64748b;
// // //           font-size: 13px;
// // //         }

// // //         .line strong {
// // //           color: #07152d;
// // //           font-size: 16px;
// // //           font-weight: 700;
// // //         }

// // //         .total b {
// // //           color: #d96510;
// // //           font-size: 30px;
// // //           font-weight: 800;
// // //           letter-spacing: -0.03em;
// // //         }

// // //         .secure {
// // //           display: flex;
// // //           align-items: center;
// // //           gap: 8px;
// // //           margin: 14px 0 0;
// // //           color: #64748b;
// // //           font-size: 12px;
// // //         }

// // //         .message {
// // //           margin: 14px 0 0;
// // //           padding: 10px 12px;
// // //           border-radius: 8px;
// // //           font-size: 13px;
// // //           line-height: 1.45;
// // //         }

// // //         .error {
// // //           background: #fef2f2;
// // //           color: #b91c1c;
// // //         }

// // //         .submit {
// // //           width: 100%;
// // //           min-height: 50px;
// // //           margin-top: 18px;
// // //           padding: 13px 16px;
// // //           border: 0;
// // //           border-radius: 12px;
// // //           background: linear-gradient(135deg, #ff8a00, #f4601a);
// // //           color: #ffffff;
// // //           font: inherit;
// // //           font-size: 15px;
// // //           font-weight: 700;
// // //           cursor: pointer;
// // //           box-shadow: 0 8px 18px rgba(244, 119, 25, 0.3);
// // //         }

// // //         .back {
// // //           display: block;
// // //           margin: 14px auto 0;
// // //           padding: 6px 8px;
// // //           border: 0;
// // //           background: transparent;
// // //           color: #d96510;
// // //           font: inherit;
// // //           font-size: 13px;
// // //           font-weight: 700;
// // //           cursor: pointer;
// // //         }

// // //         .submit:disabled,
// // //         .back:disabled {
// // //           opacity: 0.6;
// // //           cursor: not-allowed;
// // //         }

// // //         /* ---------- mobile ---------- */
// // //         @media (max-width: 900px) {
// // //           .fee {
// // //             background: #fff9f3;
// // //           }

// // //           .fee::after {
// // //             display: none;
// // //           }

// // //           .shell {
// // //             display: block;
// // //             padding: 0;
// // //           }

// // //           .panel {
// // //             align-items: start;
// // //             min-height: 100vh;
// // //             padding: max(24px, env(safe-area-inset-top)) 16px
// // //               max(24px, env(safe-area-inset-bottom));
// // //           }

// // //           .card {
// // //             max-width: 480px;
// // //             padding: 8px 4px 16px;
// // //             border: 0;
// // //             background: transparent;
// // //             box-shadow: none;
// // //           }

// // //           .cardLogo {
// // //             width: 76px;
// // //             height: 76px;
// // //           }

// // //           h1 {
// // //             font-size: 26px;
// // //           }
// // //         }
// // //       `}</style>
// // //     </main>
// // //   );
// // // }

















// // "use client";

// // import { useEffect, useState } from "react";
// // import { useRouter } from "next/navigation";
// // import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
// // import { auth, db } from "@/lib/firebase/config";
// // import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
// // import { PaymentService } from "@/lib/services/PaymentService";
// // import type { VendorModule } from "@/lib/services/VendorService";
// // import { SESSION_KEYS, loadEditableApplication } from "@/lib/onboarding/flow";

// // const LOGO_SRC = "/logo.png";

// // const MODULE_NAMES: Record<string, string> = {
// //   FOOD: "Food",
// //   MART: "Mart",
// //   PHARMACY: "Pharmacy",
// //   SHOPPING: "Shopping",
// //   STAY: "Stay",
// //   HOME_SERVICES: "Home Services",
// // };

// // declare global {
// //   interface Window {
// //     Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
// //   }
// // }

// // function formatInr(amountPaise: number): string {
// //   return new Intl.NumberFormat("en-IN", {
// //     style: "currency",
// //     currency: "INR",
// //     maximumFractionDigits: 2,
// //   }).format(amountPaise / 100);
// // }

// // function loadRazorpay() {
// //   return new Promise<void>((resolve, reject) => {
// //     if (window.Razorpay) {
// //       resolve();
// //       return;
// //     }
// //     const script = document.createElement("script");
// //     script.src = "https://checkout.razorpay.com/v1/checkout.js";
// //     script.onload = () => resolve();
// //     script.onerror = () => reject(new Error("Could not load Razorpay."));
// //     document.body.appendChild(script);
// //   });
// // }

// // async function openRazorpay(order: {
// //   keyId: string;
// //   razorpayOrderId: string;
// //   amountPaise: number;
// // }) {
// //   await loadRazorpay();
// //   if (!window.Razorpay) throw new Error("Could not load Razorpay.");
// //   const Razorpay = window.Razorpay;
// //   await new Promise<void>((resolve, reject) => {
// //     const checkout = new Razorpay({
// //       key: order.keyId,
// //       amount: order.amountPaise,
// //       currency: "INR",
// //       name: "JU ONE",
// //       description: "Vendor joining fee",
// //       order_id: order.razorpayOrderId,
// //       handler() {
// //         resolve();
// //       },
// //       modal: {
// //         ondismiss() {
// //           reject(new Error("Payment was closed."));
// //         },
// //       },
// //     });
// //     checkout.open();
// //   });
// // }

// // function readAmountPaise(payload: unknown): number {
// //   if (!payload || typeof payload !== "object") return 0;
// //   const record = payload as Record<string, unknown>;
// //   const nested =
// //     record.data && typeof record.data === "object"
// //       ? (record.data as Record<string, unknown>)
// //       : record;
// //   const raw =
// //     nested.amountPaise ??
// //     nested.joiningFeePaise ??
// //     nested.feePaise ??
// //     nested.amount_in_paise ??
// //     record.amountPaise;
// //   const amount = typeof raw === "string" ? Number(raw) : raw;
// //   if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) return 0;
// //   return Math.trunc(amount);
// // }

// // async function skipFee(applicationId: string) {
// //   const user = auth.currentUser;
// //   if (!user) throw new Error("Please sign in to continue.");
// //   await updateDoc(doc(db, "vendors", applicationId), {
// //     joiningFeeStatus: "WAIVED",
// //     joiningFeeAmountPaise: 0,
// //     onboardingStep: "REVIEW",
// //     updatedAt: serverTimestamp(),
// //   });
// // }

// // export default function JoiningFeePage() {
// //   const router = useRouter();
// //   const [applicationId, setApplicationId] = useState("");
// //   const [moduleId, setModuleId] = useState("");
// //   const [amountPaise, setAmountPaise] = useState<number | null>(null);
// //   const [loading, setLoading] = useState(false);
// //   const [ready, setReady] = useState(false);
// //   const [error, setError] = useState("");
// //   const isFree = amountPaise === 0;

// //   useEffect(() => {
// //     let cancelled = false;

// //     async function loadJoiningFee() {
// //       try {
// //         const result = await loadEditableApplication();
// //         if (cancelled) return;
// //         if (!result.ok) {
// //           router.replace(result.redirectTo);
// //           return;
// //         }
// //         if (
// //           result.data.joiningFeeStatus === "PAID" ||
// //           result.data.joiningFeeStatus === "WAIVED"
// //         ) {
// //           router.replace(ONBOARDING_ROUTES.REVIEW);
// //           return;
// //         }
// //         if (result.data.documentsSubmitted !== true) {
// //           router.replace(ONBOARDING_ROUTES.DOCUMENTS);
// //           return;
// //         }
// //         if (!result.applicationId) {
// //           router.replace(ONBOARDING_ROUTES.DOCUMENTS);
// //           return;
// //         }
// //         if (!MODULE_NAMES[result.moduleId]) {
// //           router.replace(ONBOARDING_ROUTES.MODULES);
// //           return;
// //         }
// //         if (!auth.currentUser) {
// //           router.replace("/login");
// //           return;
// //         }

// //         setApplicationId(result.applicationId);
// //         setModuleId(result.moduleId);

// //         let amount = 0;
// //         try {
// //           const token = await auth.currentUser.getIdToken();
// //           const response = await fetch(
// //             `/api/vendor-joining-fee?moduleId=${encodeURIComponent(result.moduleId)}`,
// //             { headers: { Authorization: `Bearer ${token}` } },
// //           );
// //           if (response.ok) {
// //             amount = readAmountPaise(await response.json().catch(() => null));
// //           }
// //         } catch (feeError) {
// //           console.error("Joining fee lookup failed, skipping payment:", feeError);
// //           amount = 0;
// //         }

// //         if (cancelled) return;

// //         if (amount <= 0) {
// //           await skipFee(result.applicationId);
// //           router.replace(ONBOARDING_ROUTES.REVIEW);
// //           return;
// //         }

// //         setAmountPaise(amount);
// //         setReady(true);
// //       } catch (caughtError) {
// //         console.error("Unable to load joining fee:", caughtError);
// //         if (!cancelled) {
// //           setAmountPaise(0);
// //           setError(
// //             caughtError instanceof Error
// //               ? caughtError.message
// //               : "Unable to continue without a registration fee.",
// //           );
// //           setReady(true);
// //         }
// //       }
// //     }

// //     void loadJoiningFee();
// //     return () => {
// //       cancelled = true;
// //     };
// //   }, [router]);

// //   async function startPayment() {
// //     const order = (await PaymentService.createCheckoutOrder({
// //       applicationId,
// //       moduleId: moduleId as VendorModule,
// //       idempotencyKey: `joining_fee_${applicationId}`,
// //     })) as {
// //       status?: string;
// //       amountPaise?: number;
// //       orderId?: string;
// //       keyId?: string;
// //       razorpayOrderId?: string;
// //     };

// //     if (order.status === "PAID" || order.status === "WAIVED" || order.amountPaise === 0) {
// //       router.push(ONBOARDING_ROUTES.REVIEW);
// //       return;
// //     }
// //     if (!order.keyId || !order.razorpayOrderId || !order.orderId) {
// //       throw new Error("Razorpay did not return a checkout order.");
// //     }

// //     sessionStorage.setItem(SESSION_KEYS.paymentOrderId, order.orderId);
// //     await openRazorpay({
// //       keyId: order.keyId,
// //       razorpayOrderId: order.razorpayOrderId,
// //       amountPaise: order.amountPaise ?? amountPaise ?? 0,
// //     });
// //     router.push(ONBOARDING_ROUTES.REVIEW);
// //   }

// //   async function handleContinue() {
// //     if (loading || !ready || amountPaise === null) return;
// //     setError("");
// //     setLoading(true);
// //     try {
// //       const check = await loadEditableApplication();
// //       if (!check.ok) {
// //         router.replace(check.redirectTo);
// //         return;
// //       }
// //       if (!applicationId || !moduleId) {
// //         throw new Error("The application is unavailable.");
// //       }
// //       if (isFree) {
// //         await skipFee(applicationId);
// //         router.push(ONBOARDING_ROUTES.REVIEW);
// //         return;
// //       }
// //       await startPayment();
// //     } catch (caughtError) {
// //       console.error("Unable to continue from the fee step:", caughtError);
// //       setError(
// //         caughtError instanceof Error
// //           ? caughtError.message
// //           : "Could not continue. Please try again.",
// //       );
// //     } finally {
// //       setLoading(false);
// //     }
// //   }

// //   return (
// //     <main className="fee">
// //       <div className="shell">
// //         <section className="panel">
// //           <div className="card">
// //             <header className="brand">
// //               <img src={LOGO_SRC} alt="JUOne Vendor" className="cardLogo" />
// //               <span className="brandText">Partner Portal</span>
// //             </header>

// //             <p className="eyebrow">Step 6 of 6</p>
// //             <div className="progress" aria-hidden="true">
// //               <span style={{ width: "100%" }} />
// //             </div>

// //             <h1>Registration fee</h1>
// //             <p className="lead">
// //               {isFree
// //                 ? "JuERP has not set a registration fee for this module, so you can continue without payment."
// //                 : "JuERP sets this fee. Payment does not open the dashboard. Your application goes to JuERP after Razorpay confirms the payment."}
// //             </p>

// //             <div className="summary">
// //               <div className="line">
// //                 <span>Module</span>
// //                 <strong>{MODULE_NAMES[moduleId] ?? "Loading..."}</strong>
// //               </div>

// //               <div className="total">
// //                 <span>Fee</span>
// //                 <b>
// //                   {amountPaise === null
// //                     ? "—"
// //                     : isFree
// //                       ? "Free"
// //                       : formatInr(amountPaise)}
// //                 </b>
// //               </div>
// //             </div>

// //             {!isFree && amountPaise !== null ? (
// //               <p className="secure">
// //                 <span aria-hidden="true">🔒</span>
// //                 <span>Payment is processed securely by Razorpay.</span>
// //               </p>
// //             ) : null}

// //             {error ? (
// //               <p className="message error" role="alert">
// //                 {error}
// //               </p>
// //             ) : null}

// //             <button
// //               type="button"
// //               className="submit"
// //               onClick={handleContinue}
// //               disabled={!ready || loading || amountPaise === null}
// //             >
// //               {loading
// //                 ? isFree
// //                   ? "Continuing..."
// //                   : "Opening payment..."
// //                 : isFree
// //                   ? "Continue to review"
// //                   : "Pay with Razorpay"}
// //             </button>

// //             <button
// //               type="button"
// //               className="back"
// //               onClick={() => router.push(ONBOARDING_ROUTES.DOCUMENTS)}
// //               disabled={loading}
// //             >
// //               <span aria-hidden="true">←</span> Back to documents
// //             </button>
// //           </div>
// //         </section>
// //       </div>

// //       <style jsx>{`
// //         .fee {
// //           position: fixed;
// //           inset: 0;
// //           z-index: 100;
// //           overflow-y: auto;
// //           color: #07152d;
// //           font-family: Inter, Poppins, Arial, Helvetica, sans-serif;
// //           background:
// //             radial-gradient(circle at 5% 8%, rgba(244, 119, 25, 0.45), transparent 32%),
// //             radial-gradient(circle at 95% 95%, rgba(10, 92, 255, 0.4), transparent 40%),
// //             #07152d;
// //         }
// //         .fee::after {
// //           content: "";
// //           position: fixed;
// //           z-index: 0;
// //           left: -10%;
// //           bottom: -90px;
// //           width: 120%;
// //           height: 190px;
// //           border-radius: 50% 50% 0 0;
// //           background: linear-gradient(135deg, #f47719, #f9a04b);
// //           transform: rotate(-3deg);
// //           pointer-events: none;
// //         }
// //         .shell {
// //           position: relative;
// //           z-index: 1;
// //           display: grid;
// //           place-items: center;
// //           min-height: 100vh;
// //           padding: 0 clamp(16px, 4vw, 48px);
// //         }
// //         .panel {
// //           display: grid;
// //           width: 100%;
// //           place-items: center;
// //           padding: 32px 0;
// //         }
// //         .card {
// //           width: 100%;
// //           max-width: 480px;
// //           padding: 32px 30px 28px;
// //           border: 1px solid #efe7df;
// //           border-radius: 20px;
// //           background: #ffffff;
// //           box-shadow: 0 16px 40px rgba(7, 21, 45, 0.08);
// //         }
// //         .brand {
// //           display: flex;
// //           flex-direction: column;
// //           align-items: center;
// //           gap: 8px;
// //           margin-bottom: 22px;
// //         }
// //         .cardLogo {
// //           display: block;
// //           width: 84px;
// //           height: 84px;
// //           border-radius: 20px;
// //           object-fit: cover;
// //           box-shadow: 0 8px 20px rgba(7, 21, 45, 0.2);
// //         }
// //         .brandText { color: #07152d; font-size: 15px; font-weight: 600; }
// //         .eyebrow {
// //           display: inline-block;
// //           margin: 0 0 10px;
// //           padding: 5px 12px;
// //           border: 1px solid #fcd9b8;
// //           border-radius: 999px;
// //           background: #fff1e6;
// //           color: #d96510;
// //           font-size: 12px;
// //           font-weight: 700;
// //           letter-spacing: 0.04em;
// //           text-transform: uppercase;
// //         }
// //         .progress {
// //           height: 4px;
// //           margin: 0 0 16px;
// //           overflow: hidden;
// //           border-radius: 999px;
// //           background: #f1f5f9;
// //         }
// //         .progress span {
// //           display: block;
// //           height: 100%;
// //           border-radius: 999px;
// //           background: linear-gradient(135deg, #ff8a00, #f4601a);
// //         }
// //         h1 { margin: 0; font-size: 28px; font-weight: 800; line-height: 1.2; }
// //         .lead { margin: 8px 0 22px; color: #64748b; font-size: 14px; line-height: 1.5; }
// //         .summary { border: 1px solid #fcd9b8; border-radius: 14px; background: #fff9f3; }
// //         .line, .total {
// //           display: flex;
// //           align-items: baseline;
// //           justify-content: space-between;
// //           gap: 12px;
// //           padding: 14px 16px;
// //         }
// //         .line { border-bottom: 1px dashed #fcd9b8; }
// //         .line span, .total span { color: #64748b; font-size: 13px; }
// //         .line strong { color: #07152d; font-size: 16px; font-weight: 700; }
// //         .total b { color: #d96510; font-size: 30px; font-weight: 800; }
// //         .secure { display: flex; align-items: center; gap: 8px; margin: 14px 0 0; color: #64748b; font-size: 12px; }
// //         .message { margin: 14px 0 0; padding: 10px 12px; border-radius: 8px; font-size: 13px; }
// //         .error { background: #fef2f2; color: #b91c1c; }
// //         .submit {
// //           width: 100%;
// //           min-height: 50px;
// //           margin-top: 18px;
// //           padding: 13px 16px;
// //           border: 0;
// //           border-radius: 12px;
// //           background: linear-gradient(135deg, #ff8a00, #f4601a);
// //           color: #ffffff;
// //           font: inherit;
// //           font-size: 15px;
// //           font-weight: 700;
// //           cursor: pointer;
// //         }
// //         .back {
// //           display: block;
// //           margin: 14px auto 0;
// //           padding: 6px 8px;
// //           border: 0;
// //           background: transparent;
// //           color: #d96510;
// //           font: inherit;
// //           font-size: 13px;
// //           font-weight: 700;
// //           cursor: pointer;
// //         }
// //         .submit:disabled, .back:disabled { opacity: 0.6; cursor: not-allowed; }
// //         @media (max-width: 900px) {
// //           .fee { background: #fff9f3; }
// //           .fee::after { display: none; }
// //           .shell { display: block; padding: 0; }
// //           .panel {
// //             align-items: start;
// //             min-height: 100vh;
// //             padding: max(24px, env(safe-area-inset-top)) 16px max(24px, env(safe-area-inset-bottom));
// //           }
// //           .card { max-width: 480px; padding: 8px 4px 16px; border: 0; background: transparent; box-shadow: none; }
// //           .cardLogo { width: 76px; height: 76px; }
// //           h1 { font-size: 26px; }
// //         }
// //       `}</style>
// //     </main>
// //   );
// // }
































// "use client";
// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
// import { auth, db } from "@/lib/firebase/config";
// import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
// import { PaymentService } from "@/lib/services/PaymentService";
// import type { VendorModule } from "@/lib/services/VendorService";
// import { SESSION_KEYS, loadEditableApplication } from "@/lib/onboarding/flow";

// const LOGO_SRC = "/logo.png";
// const MODULE_NAMES: Record<string, string> = {
//   FOOD: "Food",
//   MART: "Mart",
//   PHARMACY: "Pharmacy",
//   SHOPPING: "Shopping",
//   STAY: "Stay",
//   HOME_SERVICES: "Home Services",
// };

// declare global {
//   interface Window {
//     Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
//   }
// }

// function formatInr(amountPaise: number): string {
//   return new Intl.NumberFormat("en-IN", {
//     style: "currency",
//     currency: "INR",
//     maximumFractionDigits: 2,
//   }).format(amountPaise / 100);
// }

// function loadRazorpay() {
//   return new Promise<void>((resolve, reject) => {
//     if (window.Razorpay) return resolve();
//     const script = document.createElement("script");
//     script.src = "https://checkout.razorpay.com/v1/checkout.js";
//     script.onload = () => resolve();
//     script.onerror = () => reject(new Error("Could not load Razorpay."));
//     document.body.appendChild(script);
//   });
// }

// async function openRazorpay(order: { keyId: string; razorpayOrderId: string; amountPaise: number }) {
//   await loadRazorpay();
//   if (!window.Razorpay) throw new Error("Could not load Razorpay.");
//   const Razorpay = window.Razorpay;
//   await new Promise<void>((resolve, reject) => {
//     const checkout = new Razorpay({
//       key: order.keyId,
//       amount: order.amountPaise,
//       currency: "INR",
//       name: "JU ONE",
//       description: "Vendor joining fee",
//       order_id: order.razorpayOrderId,
//       handler() { resolve(); },
//       modal: { ondismiss() { reject(new Error("Payment was closed.")); } },
//     });
//     checkout.open();
//   });
// }

// function readAmountPaise(payload: unknown): number {
//   if (!payload || typeof payload !== "object") return 0;
//   const record = payload as Record<string, unknown>;
//   const amount = Number(record.amountPaise);
//   return Number.isFinite(amount) ? Math.trunc(amount) : 0;
// }

// export default function JoiningFeePage() {
//   const router = useRouter();
//   const [applicationId, setApplicationId] = useState("");
//   const [moduleId, setModuleId] = useState("");
//   const [amountPaise, setAmountPaise] = useState<number | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [ready, setReady] = useState(false);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     let cancelled = false;
//     async function loadJoiningFee() {
//       try {
//         const result = await loadEditableApplication();
//         if (cancelled) return;
//         if (!result.ok) {
//           router.replace(result.redirectTo);
//           return;
//         }
//         if (result.data.joiningFeeStatus === "PAID") {
//           router.replace(ONBOARDING_ROUTES.REVIEW);
//           return;
//         }
//         if (result.data.documentsSubmitted !== true) {
//           router.replace(ONBOARDING_ROUTES.DOCUMENTS);
//           return;
//         }
//         if (!result.applicationId || !MODULE_NAMES[result.moduleId]) {
//           router.replace(ONBOARDING_ROUTES.DOCUMENTS);
//           return;
//         }
//         if (!auth.currentUser) {
//           router.replace("/login");
//           return;
//         }
//         setApplicationId(result.applicationId);
//         setModuleId(result.moduleId);
//         const token = await auth.currentUser.getIdToken();
//         const response = await fetch(
//           `/api/vendor-joining-fee?moduleId=${encodeURIComponent(result.moduleId)}`,
//           { headers: { Authorization: `Bearer ${token}` } },
//         );
//         const payload = await response.json().catch(() => null);
//         if (!response.ok) {
//           const message = payload && typeof payload === "object" && "error" in payload
//             ? String(payload.error)
//             : "The joining fee could not be loaded.";
//           throw new Error(message);
//         }
//         const amount = readAmountPaise(payload);
//         if (amount < 100) throw new Error("The joining fee is not configured for this module.");
//         if (cancelled) return;
//         setAmountPaise(amount);
//         setReady(true);
//       } catch (caughtError) {
//         if (!cancelled) {
//           setError(caughtError instanceof Error ? caughtError.message : "The joining fee could not be loaded.");
//           setReady(false);
//         }
//       }
//     }
//     void loadJoiningFee();
//     return () => { cancelled = true; };
//   }, [router]);

//   async function handleContinue() {
//     if (loading || !ready || amountPaise === null) return;
//     setError("");
//     setLoading(true);
//     try {
//       const order = await PaymentService.createCheckoutOrder({
//         applicationId,
//         moduleId: moduleId as VendorModule,
//         idempotencyKey: `joining_fee_${applicationId}_${Date.now()}`,
//       });
//       if (order.status === "PAID") {
//         router.push(ONBOARDING_ROUTES.REVIEW);
//         return;
//       }
//       if (!order.keyId || !order.razorpayOrderId) {
//         throw new Error("Razorpay did not return a checkout order.");
//       }
//       sessionStorage.setItem(SESSION_KEYS.paymentOrderId, order.orderId);
//       await openRazorpay({
//         keyId: order.keyId,
//         razorpayOrderId: order.razorpayOrderId,
//         amountPaise: order.amountPaise,
//       });
//       await updateDoc(doc(db, "vendors", applicationId), {
//         joiningFeeStatus: "PAID",
//         joiningFeeAmountPaise: order.amountPaise,
//         joiningFeePaidAt: serverTimestamp(),
//         onboardingStep: "REVIEW",
//         updatedAt: serverTimestamp(),
//       });
//       router.push(ONBOARDING_ROUTES.REVIEW);
//     } catch (caughtError) {
//       setError(caughtError instanceof Error ? caughtError.message : "Could not continue. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <main className="fee">
//       <div className="shell">
//         <section className="panel">
//           <div className="card">
//             <header className="brand">
//               <img src={LOGO_SRC} alt="JUOne Vendor" className="cardLogo" />
//               <span className="brandText">Partner Portal</span>
//             </header>
//             <p className="eyebrow">Step 6 of 6</p>
//             <div className="progress" aria-hidden="true"><span style={{ width: "100%" }} /></div>
//             <h1>Registration fee</h1>
//             <p className="lead">JuERP sets this fee. Pay it to continue to review.</p>
//             <div className="summary">
//               <div className="line">
//                 <span>Module</span>
//                 <strong>{MODULE_NAMES[moduleId] ?? "Loading..."}</strong>
//               </div>
//               <div className="total">
//                 <span>Fee</span>
//                 <b>{amountPaise === null ? "—" : formatInr(amountPaise)}</b>
//               </div>
//             </div>
//             {error ? <p className="message error" role="alert">{error}</p> : null}
//             <button type="button" className="submit" onClick={() => void handleContinue()} disabled={!ready || loading || amountPaise === null}>
//               {loading ? "Opening payment..." : "Pay with Razorpay"}
//             </button>
//             <button type="button" className="back" onClick={() => router.push(ONBOARDING_ROUTES.DOCUMENTS)} disabled={loading}>
//               <span aria-hidden="true">←</span> Back to documents
//             </button>
//           </div>
//         </section>
//       </div>
//       <style jsx>{`
//         .fee { position: fixed; inset: 0; z-index: 100; overflow-y: auto; color: #07152d; font-family: Inter, Arial, sans-serif; background: radial-gradient(circle at 5% 8%, rgba(244, 119, 25, 0.45), transparent 32%), radial-gradient(circle at 95% 95%, rgba(10, 92, 255, 0.4), transparent 40%), #07152d; }
//         .shell { position: relative; z-index: 1; display: grid; place-items: center; min-height: 100vh; padding: 32px 16px; }
//         .card { width: 100%; max-width: 480px; padding: 32px 30px; border: 1px solid #efe7df; border-radius: 20px; background: #fff; }
//         .brand { display: flex; flex-direction: column; align-items: center; gap: 8px; margin-bottom: 22px; }
//         .cardLogo { width: 84px; height: 84px; border-radius: 20px; object-fit: cover; }
//         .eyebrow { display: inline-block; margin: 0 0 10px; padding: 5px 12px; border-radius: 999px; background: #fff1e6; color: #d96510; font-size: 12px; font-weight: 700; }
//         .progress { height: 4px; margin: 0 0 16px; border-radius: 999px; background: #f1f5f9; }
//         .progress span { display: block; height: 100%; border-radius: 999px; background: linear-gradient(135deg, #ff8a00, #f4601a); }
//         h1 { margin: 0; font-size: 28px; }
//         .lead { margin: 8px 0 22px; color: #64748b; font-size: 14px; }
//         .summary { border: 1px solid #fcd9b8; border-radius: 14px; background: #fff9f3; }
//         .line, .total { display: flex; justify-content: space-between; padding: 14px 16px; }
//         .line { border-bottom: 1px dashed #fcd9b8; }
//         .total b { color: #d96510; font-size: 30px; }
//         .message { margin: 14px 0 0; padding: 10px 12px; border-radius: 8px; font-size: 13px; }
//         .error { background: #fef2f2; color: #b91c1c; }
//         .submit { width: 100%; min-height: 50px; margin-top: 18px; border: 0; border-radius: 12px; background: linear-gradient(135deg, #ff8a00, #f4601a); color: #fff; font-weight: 700; }
//         .back { display: block; margin: 14px auto 0; border: 0; background: transparent; color: #d96510; font-weight: 700; }
//         .submit:disabled, .back:disabled { opacity: 0.6; }
//       `}</style>
//     </main>
//   );
// }





























"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/config";
import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
import { PaymentService } from "@/lib/services/PaymentService";
import type { VendorModule } from "@/lib/services/VendorService";
import { SESSION_KEYS, loadEditableApplication } from "@/lib/onboarding/flow";

const LOGO_SRC = "/logo.png";
const MODULE_NAMES: Record<string, string> = {
  FOOD: "Food",
  MART: "Mart",
  PHARMACY: "Pharmacy",
  SHOPPING: "Shopping",
  STAY: "Stay",
  HOME_SERVICES: "Home Services",
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function formatInr(amountPaise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amountPaise / 100);
}

function loadRazorpay() {
  return new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load Razorpay."));
    document.body.appendChild(script);
  });
}

async function openRazorpay(order: { keyId: string; razorpayOrderId: string; amountPaise: number }) {
  await loadRazorpay();
  if (!window.Razorpay) throw new Error("Could not load Razorpay.");
  const Razorpay = window.Razorpay;
  await new Promise<void>((resolve, reject) => {
    const checkout = new Razorpay({
      key: order.keyId,
      amount: order.amountPaise,
      currency: "INR",
      name: "JU ONE",
      description: "Vendor joining fee",
      order_id: order.razorpayOrderId,
      webview_intent: true,
      handler() { resolve(); },
      modal: { ondismiss() { reject(new Error("Payment was closed.")); } },
    });
    checkout.open();
  });
}

function readAmountPaise(payload: unknown): number {
  if (!payload || typeof payload !== "object") return 0;
  const record = payload as Record<string, unknown>;
  const amount = Number(record.amountPaise);
  return Number.isFinite(amount) ? Math.trunc(amount) : 0;
}

export default function JoiningFeePage() {
  const router = useRouter();
  const [applicationId, setApplicationId] = useState("");
  const [moduleId, setModuleId] = useState("");
  const [amountPaise, setAmountPaise] = useState<number | null>(null);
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
        if (result.data.joiningFeeStatus === "PAID") {
          router.replace(ONBOARDING_ROUTES.REVIEW);
          return;
        }
        if (result.data.documentsSubmitted !== true) {
          router.replace(ONBOARDING_ROUTES.DOCUMENTS);
          return;
        }
        if (!result.applicationId || !MODULE_NAMES[result.moduleId]) {
          router.replace(ONBOARDING_ROUTES.DOCUMENTS);
          return;
        }
        if (!auth.currentUser) {
          router.replace("/login");
          return;
        }
        setApplicationId(result.applicationId);
        setModuleId(result.moduleId);
        const token = await auth.currentUser.getIdToken();
        const response = await fetch(
          `/api/vendor-joining-fee?moduleId=${encodeURIComponent(result.moduleId)}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        const payload = await response.json().catch(() => null);
        if (!response.ok) {
          const message = payload && typeof payload === "object" && "error" in payload
            ? String(payload.error)
            : "The joining fee could not be loaded.";
          throw new Error(message);
        }
        const amount = readAmountPaise(payload);
        if (amount < 100) throw new Error("The joining fee is not configured for this module.");
        if (cancelled) return;
        setAmountPaise(amount);
        setReady(true);
      } catch (caughtError) {
        if (!cancelled) {
          setError(caughtError instanceof Error ? caughtError.message : "The joining fee could not be loaded.");
          setReady(false);
        }
      }
    }
    void loadJoiningFee();
    return () => { cancelled = true; };
  }, [router]);

  async function handleContinue() {
    if (loading || !ready || amountPaise === null) return;
    setError("");
    setLoading(true);
    try {
      const order = await PaymentService.createCheckoutOrder({
        applicationId,
        moduleId: moduleId as VendorModule,
        idempotencyKey: `joining_fee_${applicationId}_${Date.now()}`,
      });
      if (order.status === "PAID") {
        router.push(ONBOARDING_ROUTES.REVIEW);
        return;
      }
      if (!order.keyId || !order.razorpayOrderId) {
        throw new Error("Razorpay did not return a checkout order.");
      }
      sessionStorage.setItem(SESSION_KEYS.paymentOrderId, order.orderId);
      await openRazorpay({
        keyId: order.keyId,
        razorpayOrderId: order.razorpayOrderId,
        amountPaise: order.amountPaise,
      });
      await updateDoc(doc(db, "vendors", applicationId), {
        joiningFeeStatus: "PAID",
        joiningFeeAmountPaise: order.amountPaise,
        joiningFeePaidAt: serverTimestamp(),
        onboardingStep: "REVIEW",
        updatedAt: serverTimestamp(),
      });
      router.push(ONBOARDING_ROUTES.REVIEW);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Could not continue. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="fee">
      <div className="shell">
        <section className="panel">
          <div className="card">
            <header className="brand">
              <img src={LOGO_SRC} alt="JUOne Vendor" className="cardLogo" />
              <span className="brandText">Partner Portal</span>
            </header>
            <p className="eyebrow">Step 6 of 6</p>
            <div className="progress" aria-hidden="true"><span style={{ width: "100%" }} /></div>
            <h1>Registration fee</h1>
            <p className="lead">JuERP sets this fee. Pay it to continue to review.</p>
            <div className="summary">
              <div className="line">
                <span>Module</span>
                <strong>{MODULE_NAMES[moduleId] ?? "Loading..."}</strong>
              </div>
              <div className="total">
                <span>Fee</span>
                <b>{amountPaise === null ? "—" : formatInr(amountPaise)}</b>
              </div>
            </div>
            {error ? <p className="message error" role="alert">{error}</p> : null}
            <button type="button" className="submit" onClick={() => void handleContinue()} disabled={!ready || loading || amountPaise === null}>
              {loading ? "Opening payment..." : "Pay with Razorpay"}
            </button>
            <button type="button" className="back" onClick={() => router.push(ONBOARDING_ROUTES.DOCUMENTS)} disabled={loading}>
              <span aria-hidden="true">←</span> Back to documents
            </button>
          </div>
        </section>
      </div>
      <style jsx>{`
        .fee { position: fixed; inset: 0; z-index: 100; overflow-y: auto; color: #07152d; font-family: Inter, Arial, sans-serif; background: radial-gradient(circle at 5% 8%, rgba(244, 119, 25, 0.45), transparent 32%), radial-gradient(circle at 95% 95%, rgba(10, 92, 255, 0.4), transparent 40%), #07152d; }
        .shell { position: relative; z-index: 1; display: grid; place-items: center; min-height: 100vh; padding: 32px 16px; }
        .card { width: 100%; max-width: 480px; padding: 32px 30px; border: 1px solid #efe7df; border-radius: 20px; background: #fff; }
        .brand { display: flex; flex-direction: column; align-items: center; gap: 8px; margin-bottom: 22px; }
        .cardLogo { width: 84px; height: 84px; border-radius: 20px; object-fit: cover; }
        .eyebrow { display: inline-block; margin: 0 0 10px; padding: 5px 12px; border-radius: 999px; background: #fff1e6; color: #d96510; font-size: 12px; font-weight: 700; }
        .progress { height: 4px; margin: 0 0 16px; border-radius: 999px; background: #f1f5f9; }
        .progress span { display: block; height: 100%; border-radius: 999px; background: linear-gradient(135deg, #ff8a00, #f4601a); }
        h1 { margin: 0; font-size: 28px; }
        .lead { margin: 8px 0 22px; color: #64748b; font-size: 14px; }
        .summary { border: 1px solid #fcd9b8; border-radius: 14px; background: #fff9f3; }
        .line, .total { display: flex; justify-content: space-between; padding: 14px 16px; }
        .line { border-bottom: 1px dashed #fcd9b8; }
        .total b { color: #d96510; font-size: 30px; }
        .message { margin: 14px 0 0; padding: 10px 12px; border-radius: 8px; font-size: 13px; }
        .error { background: #fef2f2; color: #b91c1c; }
        .submit { width: 100%; min-height: 50px; margin-top: 18px; border: 0; border-radius: 12px; background: linear-gradient(135deg, #ff8a00, #f4601a); color: #fff; font-weight: 700; }
        .back { display: block; margin: 14px auto 0; border: 0; background: transparent; color: #d96510; font-weight: 700; }
        .submit:disabled, .back:disabled { opacity: 0.6; }
      `}</style>
    </main>
  );
}
