
// // "use client";

// // import Link from "next/link";
// // import { useRef, useState, type FormEvent } from "react";
// // import { useRouter } from "next/navigation";
// // import {
// //   RecaptchaVerifier,
// //   signInWithPhoneNumber,
// //   type ConfirmationResult,
// // } from "firebase/auth";

// // import { auth } from "@/lib/firebase/config";

// // type AuthIntent = "signin" | "signup";

// // function getFirebaseErrorCode(error: unknown): string {
// //   if (
// //     typeof error === "object" &&
// //     error !== null &&
// //     "code" in error &&
// //     typeof error.code === "string"
// //   ) {
// //     return error.code;
// //   }

// //   return "unknown";
// // }

// // function getAuthErrorMessage(error: unknown): string {
// //   const code = getFirebaseErrorCode(error);

// //   switch (code) {
// //     case "auth/invalid-phone-number":
// //       return "Enter a valid 10-digit Indian mobile number.";

// //     case "auth/too-many-requests":
// //       return "Too many attempts. Please wait before trying again.";

// //     case "auth/quota-exceeded":
// //       return "The SMS quota has been exceeded. Check your Firebase usage and try again later.";

// //     case "auth/captcha-check-failed":
// //     case "auth/invalid-app-credential":
// //       return "Firebase could not verify this request. Check the reCAPTCHA setup and authorized domain.";

// //     case "auth/unauthorized-domain":
// //       return "This domain is not authorized in Firebase Authentication settings.";

// //     case "auth/operation-not-allowed":
// //       return "Phone authentication is disabled. Enable the Phone provider in Firebase.";

// //     case "auth/network-request-failed":
// //       return "Network error. Check your internet connection and try again.";

// //     case "auth/missing-phone-number":
// //       return "Please enter your mobile number.";

// //     case "auth/billing-not-enabled":
// //       return "Firebase requires a billing configuration for this operation. Check your Firebase project settings.";

// //     case "auth/user-disabled":
// //       return "This account has been disabled. Contact the administrator.";

// //     case "auth/app-not-authorized":
// //       return "This app is not authorized to use Firebase Authentication. Check your Firebase app configuration.";

// //     default:
// //       return "Unable to send OTP. Check the Firebase error code below.";
// //   }
// // }

// // export default function LoginPage() {
// //   const router = useRouter();

// //   const [phone, setPhone] = useState("");
// //   const [intent, setIntent] = useState<AuthIntent>("signin");
// //   const [isSending, setIsSending] = useState(false);
// //   const [errorMessage, setErrorMessage] = useState("");
// //   const [successMessage, setSuccessMessage] = useState("");

// //   const recaptchaRef = useRef<RecaptchaVerifier | null>(null);
// //   const confirmationRef = useRef<ConfirmationResult | null>(null);

// //   function resetRecaptcha() {
// //     const verifier = recaptchaRef.current;
// //     recaptchaRef.current = null;

// //     if (verifier) {
// //       try {
// //         verifier.clear();
// //       } catch (error) {
// //         console.warn("Could not clear reCAPTCHA:", error);
// //       }
// //     }
// //   }

// //   function getRecaptchaVerifier(): RecaptchaVerifier {
// //     if (recaptchaRef.current) {
// //       return recaptchaRef.current;
// //     }

// //     const verifier = new RecaptchaVerifier(
// //       auth,
// //       "login-submit-button",
// //       {
// //         size: "invisible",
// //         callback: () => {
// //           // Firebase continues the phone authentication flow.
// //         },
// //         "expired-callback": () => {
// //           setErrorMessage(
// //             "Verification expired. Please try sending the OTP again.",
// //           );
// //         },
// //       },
// //     );

// //     recaptchaRef.current = verifier;
// //     return verifier;
// //   }

// //   async function handleSendOtp(
// //     event: FormEvent<HTMLFormElement>,
// //   ) {
// //     event.preventDefault();

// //     setErrorMessage("");
// //     setSuccessMessage("");

// //     const normalizedPhone = phone.replace(/\D/g, "");

// //     if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
// //       setErrorMessage(
// //         "Enter a valid 10-digit Indian mobile number.",
// //       );
// //       return;
// //     }

// //     if (isSending) return;

// //     setIsSending(true);

// //     try {
// //       if (typeof window === "undefined") {
// //         throw new Error(
// //           "Phone authentication must run in the browser.",
// //         );
// //       }

// //       const fullPhoneNumber = `+91${normalizedPhone}`;
// //       const verifier = getRecaptchaVerifier();

// //       const confirmation = await signInWithPhoneNumber(
// //         auth,
// //         fullPhoneNumber,
// //         verifier,
// //       );

// //       confirmationRef.current = confirmation;

// //       sessionStorage.setItem("juvendor_auth_intent", intent);
// //       sessionStorage.setItem(
// //         "juvendor_auth_phone",
// //         fullPhoneNumber,
// //       );
// //       sessionStorage.setItem(
// //         "juvendor_auth_verification_id",
// //         confirmation.verificationId,
// //       );

// //       setSuccessMessage(
// //         "OTP sent successfully. Redirecting to verification...",
// //       );

// //       router.push("/verify-otp");
// //     } catch (error: unknown) {
// //       const errorCode = getFirebaseErrorCode(error);

// //       console.error("Failed to send JuVendor phone OTP:", {
// //         code: errorCode,
// //         error,
// //       });

// //       setErrorMessage(
// //         `${getAuthErrorMessage(error)} (Error: ${errorCode})`,
// //       );

// //       resetRecaptcha();
// //     } finally {
// //       setIsSending(false);
// //     }
// //   }

// //   function changeIntent(nextIntent: AuthIntent) {
// //     setIntent(nextIntent);
// //     setErrorMessage("");
// //     setSuccessMessage("");
// //   }

// //   return (
// //     <main className="ju-login-page">
// //       <style jsx global>{`
// //         .ju-login-page,
// //         .ju-login-page * {
// //           box-sizing: border-box;
// //         }

// //         .ju-login-page {
// //           min-height: 100vh;
// //           display: flex;
// //           align-items: center;
// //           justify-content: center;
// //           padding: 32px 20px;
// //           background:
// //             radial-gradient(
// //               ellipse at top left,
// //               rgba(255, 237, 213, 0.38),
// //               transparent 43%
// //             ),
// //             #ffffff;
// //           color: #172033;
// //           font-family: Arial, Helvetica, sans-serif;
// //         }

// //         .ju-login-shell {
// //           width: 100%;
// //           max-width: 490px;
// //           margin: auto;
// //         }

// //         .ju-login-brand {
// //           display: flex;
// //           align-items: center;
// //           justify-content: center;
// //           gap: 11px;
// //           margin-bottom: 25px;
// //         }

// //         .ju-login-brand-mark {
// //           display: flex;
// //           width: 62px;
// //           height: 62px;
// //           flex-shrink: 0;
// //           align-items: center;
// //           justify-content: center;
// //           border-radius: 18px;
// //           background: linear-gradient(145deg, #ff8b32, #f26512);
// //           box-shadow: 0 7px 16px rgba(242, 101, 18, 0.18);
// //           color: #ffffff;
// //           font-size: 31px;
// //           font-weight: 800;
// //         }

// //         .ju-login-brand-copy {
// //           display: flex;
// //           flex-direction: column;
// //           gap: 4px;
// //         }

// //         .ju-login-brand-name {
// //           color: #172033;
// //           font-size: 29px;
// //           font-weight: 800;
// //           letter-spacing: -0.8px;
// //         }

// //         .ju-login-brand-subtitle {
// //           color: #8993a5;
// //           font-size: 11px;
// //           font-weight: 800;
// //           letter-spacing: 2.5px;
// //         }

// //         .ju-login-card {
// //           width: 100%;
// //           overflow: hidden;
// //           border: 1px solid #e8ebf0;
// //           border-radius: 20px;
// //           background: #ffffff;
// //           box-shadow: 0 12px 40px rgba(23, 32, 51, 0.07);
// //         }

// //         .ju-login-card-top {
// //           height: 5px;
// //           background: linear-gradient(90deg, #ff9a45, #f97316);
// //         }

// //         .ju-login-content {
// //           padding: 42px 36px 32px;
// //         }

// //         .ju-login-eyebrow {
// //           margin: 0 0 12px;
// //           color: #e76517;
// //           font-size: 13px;
// //           font-weight: 800;
// //           letter-spacing: 1.6px;
// //           text-align: center;
// //         }

// //         .ju-login-heading {
// //           margin: 0;
// //           color: #172033;
// //           font-size: 35px;
// //           font-weight: 800;
// //           letter-spacing: -1px;
// //           line-height: 1.25;
// //           text-align: center;
// //         }

// //         .ju-login-description {
// //           margin: 15px 0 36px;
// //           color: #718096;
// //           font-size: 16px;
// //           line-height: 1.75;
// //           text-align: center;
// //         }

// //         .ju-login-label {
// //           display: block;
// //           margin-bottom: 12px;
// //           color: #273449;
// //           font-size: 14px;
// //           font-weight: 700;
// //         }

// //         .ju-login-input-row {
// //           display: flex;
// //           min-height: 62px;
// //           overflow: hidden;
// //           border: 1px solid #dfe4eb;
// //           border-radius: 11px;
// //           background: #ffffff;
// //           transition: border-color 0.2s, box-shadow 0.2s;
// //         }

// //         .ju-login-input-row:focus-within {
// //           border-color: #f58232;
// //           box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
// //         }

// //         .ju-login-prefix {
// //           display: flex;
// //           flex-shrink: 0;
// //           align-items: center;
// //           justify-content: center;
// //           padding: 0 16px;
// //           border-right: 1px solid #e8ebf0;
// //           background: #f8fafc;
// //           color: #344054;
// //           font-size: 14px;
// //           font-weight: 700;
// //         }

// //         .ju-login-input {
// //           width: 100%;
// //           min-width: 0;
// //           padding: 14px 17px;
// //           border: 0;
// //           outline: none;
// //           background: transparent;
// //           color: #172033;
// //           font-size: 14px;
// //         }

// //         .ju-login-input::placeholder {
// //           color: #a0a9b7;
// //         }

// //         .ju-login-help {
// //           margin: 10px 0 0;
// //           color: #8792a3;
// //           font-size: 13px;
// //           line-height: 1.6;
// //         }

// //         .ju-login-submit {
// //           display: flex;
// //           width: 100%;
// //           min-height: 61px;
// //           align-items: center;
// //           justify-content: center;
// //           gap: 10px;
// //           margin-top: 27px;
// //           border: 1px solid #f97316;
// //           border-radius: 11px;
// //           background: #f97316;
// //           color: #ffffff;
// //           font-size: 14px;
// //           font-weight: 800;
// //           cursor: pointer;
// //           box-shadow: 0 5px 12px rgba(249, 115, 22, 0.13);
// //           transition:
// //             background 0.2s,
// //             box-shadow 0.2s,
// //             transform 0.2s;
// //         }

// //         .ju-login-submit:hover:not(:disabled) {
// //           background: #ea650b;
// //           box-shadow: 0 7px 17px rgba(249, 115, 22, 0.2);
// //         }

// //         .ju-login-submit:active:not(:disabled) {
// //           transform: translateY(1px);
// //         }

// //         .ju-login-submit:disabled {
// //           cursor: not-allowed;
// //           opacity: 0.65;
// //         }

// //         .ju-login-error,
// //         .ju-login-success {
// //           margin-top: 14px;
// //           padding: 12px 14px;
// //           border-radius: 8px;
// //           font-size: 13px;
// //           line-height: 1.6;
// //           overflow-wrap: anywhere;
// //         }

// //         .ju-login-error {
// //           border: 1px solid #fecaca;
// //           background: #fef2f2;
// //           color: #b91c1c;
// //         }

// //         .ju-login-success {
// //           border: 1px solid #bbf7d0;
// //           background: #f0fdf4;
// //           color: #166534;
// //         }

// //         .ju-login-divider {
// //           display: flex;
// //           align-items: center;
// //           gap: 12px;
// //           margin: 28px 0 23px;
// //           color: #9aa3b1;
// //           font-size: 13px;
// //         }

// //         .ju-login-divider::before,
// //         .ju-login-divider::after {
// //           height: 1px;
// //           flex: 1;
// //           background: #edf0f4;
// //           content: "";
// //         }

// //         .ju-login-switch {
// //           margin: 0;
// //           color: #758094;
// //           font-size: 14px;
// //           line-height: 1.8;
// //           text-align: center;
// //         }

// //         .ju-login-switch button {
// //           padding: 0;
// //           border: 0;
// //           background: transparent;
// //           color: #e76517;
// //           font-size: inherit;
// //           font-weight: 800;
// //           cursor: pointer;
// //         }

// //         .ju-login-switch button:hover {
// //           text-decoration: underline;
// //         }

// //         .ju-login-security {
// //           display: flex;
// //           align-items: flex-start;
// //           gap: 9px;
// //           margin-top: 18px;
// //           padding: 13px 15px;
// //           border: 1px solid #edf0f4;
// //           border-radius: 10px;
// //           background: #fafbfc;
// //           color: #788396;
// //           font-size: 11px;
// //           line-height: 1.7;
// //         }

// //         .ju-login-security-icon {
// //           display: flex;
// //           width: 22px;
// //           height: 22px;
// //           flex-shrink: 0;
// //           align-items: center;
// //           justify-content: center;
// //           border-radius: 7px;
// //           background: #eafaf0;
// //           color: #17864b;
// //           font-size: 12px;
// //           font-weight: 800;
// //         }

// //         .ju-login-footer {
// //           margin-top: 23px;
// //           color: #9aa3b1;
// //           font-size: 11px;
// //           line-height: 1.7;
// //           text-align: center;
// //         }

// //         .ju-login-footer a {
// //           color: #667085;
// //           font-weight: 700;
// //           text-decoration: none;
// //         }

// //         .ju-login-footer a:hover {
// //           color: #e76517;
// //         }

// //         @media (max-width: 480px) {
// //           .ju-login-page {
// //             padding: 25px 17px;
// //           }

// //           .ju-login-content {
// //             padding: 30px 22px 25px;
// //           }

// //           .ju-login-heading {
// //             font-size: 28px;
// //           }

// //           .ju-login-description {
// //             font-size: 14px;
// //           }

// //           .ju-login-brand-mark {
// //             width: 52px;
// //             height: 52px;
// //             border-radius: 15px;
// //             font-size: 27px;
// //           }

// //           .ju-login-brand-name {
// //             font-size: 25px;
// //           }
// //         }

// //         @media (max-height: 650px) and (min-width: 481px) {
// //           .ju-login-page {
// //             align-items: flex-start;
// //           }
// //         }
// //       `}</style>

// //       <div className="ju-login-shell">
// //         <header className="ju-login-brand">
// //           <span className="ju-login-brand-mark">J</span>

// //           <span className="ju-login-brand-copy">
// //             <span className="ju-login-brand-name">JuVendor</span>
// //             <span className="ju-login-brand-subtitle">
// //               PARTNER PORTAL
// //             </span>
// //           </span>
// //         </header>

// //         <section className="ju-login-card">
// //           <div className="ju-login-card-top" />

// //           <div className="ju-login-content">
// //             <p className="ju-login-eyebrow">
// //               {intent === "signin"
// //                 ? "WELCOME BACK"
// //                 : "BECOME A PARTNER"}
// //             </p>

// //             <h1 className="ju-login-heading">
// //               {intent === "signin"
// //                 ? "Sign in to JuVendor"
// //                 : "Create your account"}
// //             </h1>

// //             <p className="ju-login-description">
// //               {intent === "signin"
// //                 ? "Enter your registered mobile number and verify it with a one-time password."
// //                 : "Enter your mobile number to start your vendor registration with JuVendor."}
// //             </p>

// //             <form onSubmit={handleSendOtp}>
// //               <label
// //                 className="ju-login-label"
// //                 htmlFor="login-phone"
// //               >
// //                 Mobile number
// //               </label>

// //               <div className="ju-login-input-row">
// //                 <span className="ju-login-prefix">+91</span>

// //                 <input
// //                   id="login-phone"
// //                   className="ju-login-input"
// //                   name="phone"
// //                   type="tel"
// //                   inputMode="numeric"
// //                   autoComplete="tel-national"
// //                   placeholder="Enter 10-digit mobile number"
// //                   value={phone}
// //                   maxLength={10}
// //                   required
// //                   disabled={isSending}
// //                   onChange={(event) => {
// //                     setPhone(
// //                       event.target.value
// //                         .replace(/\D/g, "")
// //                         .slice(0, 10),
// //                     );

// //                     setErrorMessage("");
// //                     setSuccessMessage("");
// //                   }}
// //                 />
// //               </div>

// //               <p className="ju-login-help">
// //                 We will send a verification OTP to this number.
// //               </p>

// //               {errorMessage && (
// //                 <div className="ju-login-error" role="alert">
// //                   {errorMessage}
// //                 </div>
// //               )}

// //               {successMessage && (
// //                 <div className="ju-login-success" role="status">
// //                   {successMessage}
// //                 </div>
// //               )}

// //               <button
// //                 id="login-submit-button"
// //                 className="ju-login-submit"
// //                 type="submit"
// //                 disabled={isSending}
// //               >
// //                 {isSending
// //                   ? "Sending OTP..."
// //                   : intent === "signin"
// //                     ? "Sign in with OTP"
// //                     : "Create account with OTP"}

// //                 {!isSending && (
// //                   <span aria-hidden="true">→</span>
// //                 )}
// //               </button>
// //             </form>

// //             <div className="ju-login-divider">OR</div>

// //             <p className="ju-login-switch">
// //               {intent === "signin"
// //                 ? "New to JuVendor? "
// //                 : "Already have an account? "}

// //               <button
// //                 type="button"
// //                 disabled={isSending}
// //                 onClick={() =>
// //                   changeIntent(
// //                     intent === "signin" ? "signup" : "signin",
// //                   )
// //                 }
// //               >
// //                 {intent === "signin" ? "Create account" : "Sign in"}
// //               </button>
// //             </p>
// //           </div>
// //         </section>

// //         <div className="ju-login-security">
// //           <span
// //             className="ju-login-security-icon"
// //             aria-hidden="true"
// //           >
// //             ✓
// //           </span>

// //           <span>
// //             Your account is protected by phone verification. Vendor
// //             access remains subject to onboarding and manual JuERP
// //             admin approval.
// //           </span>
// //         </div>

// //         <footer className="ju-login-footer">
// //           © {new Date().getFullYear()} JuONE Ecosystem. All rights
// //           reserved.
// //           {" · "}
// //           <Link href="/register">Partner registration</Link>
// //         </footer>
// //       </div>
// //     </main>
// //   );
// // }
















// // "use client";

// // import Link from "next/link";
// // import { useRef, useState, type FormEvent } from "react";
// // import { useRouter } from "next/navigation";
// // import {
// //   RecaptchaVerifier,
// //   signInWithPhoneNumber,
// //   type ConfirmationResult,
// // } from "firebase/auth";

// // import { auth } from "@/lib/firebase/config";

// // type AuthIntent = "signin" | "signup";

// // type DeveloperModule = {
// //   id:
// //     | "FOOD"
// //     | "MART"
// //     | "PHARMACY"
// //     | "SHOPPING"
// //     | "STAY"
// //     | "HOME_SERVICES";
// //   label: string;
// //   route: string;
// //   phone: string;
// //   businessName: string;
// // };

// // const DEVELOPER_MODULES: readonly DeveloperModule[] = [
// //   {
// //     id: "FOOD",
// //     label: "Food",
// //     route: "/food",
// //     phone: "9000000001",
// //     businessName: "Spice Route Kitchen",
// //   },
// //   {
// //     id: "MART",
// //     label: "Mart",
// //     route: "/mart",
// //     phone: "9000000002",
// //     businessName: "Daily Mart",
// //   },
// //   {
// //     id: "PHARMACY",
// //     label: "Pharmacy",
// //     route: "/pharmacy",
// //     phone: "9000000003",
// //     businessName: "CarePlus Pharmacy",
// //   },
// //   {
// //     id: "SHOPPING",
// //     label: "Shopping",
// //     route: "/shopping",
// //     phone: "9000000004",
// //     businessName: "Ju Bazaar",
// //   },
// //   {
// //     id: "STAY",
// //     label: "Stay",
// //     route: "/stay",
// //     phone: "9000000005",
// //     businessName: "Riverfront Stay",
// //   },
// //   {
// //     id: "HOME_SERVICES",
// //     label: "Home Services",
// //     route: "/home-services",
// //     phone: "9000000006",
// //     businessName: "HomeHelp Services",
// //   },
// // ];

// // function formatDummyPhone(phone: string): string {
// //   return `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;
// // }

// // function openDeveloperDashboard(
// //   module: DeveloperModule,
// //   router: ReturnType<typeof useRouter>,
// // ) {
// //   const applicationId = `dev-${module.id.toLowerCase()}`;

// //   sessionStorage.setItem(
// //     "juvendor_dev_preview",
// //     JSON.stringify({
// //       moduleId: module.id,
// //       route: module.route,
// //       phone: `+91${module.phone}`,
// //       businessName: module.businessName,
// //       applicationId,
// //       vendorStatus: "ACTIVE",
// //       accountStatus: "ACTIVE",
// //     }),
// //   );
// //   sessionStorage.setItem("juvendor_selected_module", module.id);
// //   sessionStorage.setItem("juvendor_application_id", applicationId);

// //   router.push(module.route);
// // }

// // function getFirebaseErrorCode(error: unknown): string {
// //   if (
// //     typeof error === "object" &&
// //     error !== null &&
// //     "code" in error &&
// //     typeof error.code === "string"
// //   ) {
// //     return error.code;
// //   }

// //   return "unknown";
// // }

// // function getAuthErrorMessage(error: unknown): string {
// //   const code = getFirebaseErrorCode(error);

// //   switch (code) {
// //     case "auth/invalid-phone-number":
// //       return "Enter a valid 10-digit Indian mobile number.";

// //     case "auth/too-many-requests":
// //       return "Too many attempts. Please wait before trying again.";

// //     case "auth/quota-exceeded":
// //       return "The SMS quota has been exceeded. Check your Firebase usage and try again later.";

// //     case "auth/captcha-check-failed":
// //     case "auth/invalid-app-credential":
// //       return "Firebase could not verify this request. Check the reCAPTCHA setup and authorized domain.";

// //     case "auth/unauthorized-domain":
// //       return "This domain is not authorized in Firebase Authentication settings.";

// //     case "auth/operation-not-allowed":
// //       return "Phone authentication is disabled. Enable the Phone provider in Firebase.";

// //     case "auth/network-request-failed":
// //       return "Network error. Check your internet connection and try again.";

// //     case "auth/missing-phone-number":
// //       return "Please enter your mobile number.";

// //     case "auth/billing-not-enabled":
// //       return "Firebase requires a billing configuration for this operation. Check your Firebase project settings.";

// //     case "auth/user-disabled":
// //       return "This account has been disabled. Contact the administrator.";

// //     case "auth/app-not-authorized":
// //       return "This app is not authorized to use Firebase Authentication. Check your Firebase app configuration.";

// //     default:
// //       return "Unable to send OTP. Check the Firebase error code below.";
// //   }
// // }

// // export default function LoginPage() {
// //   const router = useRouter();

// //   const [phone, setPhone] = useState("");
// //   const [intent, setIntent] = useState<AuthIntent>("signin");
// //   const [isSending, setIsSending] = useState(false);
// //   const [errorMessage, setErrorMessage] = useState("");
// //   const [successMessage, setSuccessMessage] = useState("");

// //   const recaptchaRef = useRef<RecaptchaVerifier | null>(null);
// //   const confirmationRef = useRef<ConfirmationResult | null>(null);

// //   function resetRecaptcha() {
// //     const verifier = recaptchaRef.current;
// //     recaptchaRef.current = null;

// //     if (verifier) {
// //       try {
// //         verifier.clear();
// //       } catch (error) {
// //         console.warn("Could not clear reCAPTCHA:", error);
// //       }
// //     }
// //   }

// //   function getRecaptchaVerifier(): RecaptchaVerifier {
// //     if (recaptchaRef.current) {
// //       return recaptchaRef.current;
// //     }

// //     const verifier = new RecaptchaVerifier(
// //       auth,
// //       "login-submit-button",
// //       {
// //         size: "invisible",
// //         callback: () => {
// //           // Firebase continues the phone authentication flow.
// //         },
// //         "expired-callback": () => {
// //           setErrorMessage(
// //             "Verification expired. Please try sending the OTP again.",
// //           );
// //         },
// //       },
// //     );

// //     recaptchaRef.current = verifier;
// //     return verifier;
// //   }

// //   async function handleSendOtp(
// //     event: FormEvent<HTMLFormElement>,
// //   ) {
// //     event.preventDefault();

// //     setErrorMessage("");
// //     setSuccessMessage("");

// //     const normalizedPhone = phone.replace(/\D/g, "");

// //     if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
// //       setErrorMessage(
// //         "Enter a valid 10-digit Indian mobile number.",
// //       );
// //       return;
// //     }

// //     if (isSending) return;

// //     setIsSending(true);

// //     try {
// //       if (typeof window === "undefined") {
// //         throw new Error(
// //           "Phone authentication must run in the browser.",
// //         );
// //       }

// //       const fullPhoneNumber = `+91${normalizedPhone}`;
// //       const verifier = getRecaptchaVerifier();

// //       const confirmation = await signInWithPhoneNumber(
// //         auth,
// //         fullPhoneNumber,
// //         verifier,
// //       );

// //       confirmationRef.current = confirmation;

// //       sessionStorage.setItem("juvendor_auth_intent", intent);
// //       sessionStorage.setItem(
// //         "juvendor_auth_phone",
// //         fullPhoneNumber,
// //       );
// //       sessionStorage.setItem(
// //         "juvendor_auth_verification_id",
// //         confirmation.verificationId,
// //       );

// //       setSuccessMessage(
// //         "OTP sent successfully. Redirecting to verification...",
// //       );

// //       router.push("/verify-otp");
// //     } catch (error: unknown) {
// //       const errorCode = getFirebaseErrorCode(error);

// //       console.error("Failed to send JuVendor phone OTP:", {
// //         code: errorCode,
// //         error,
// //       });

// //       setErrorMessage(
// //         `${getAuthErrorMessage(error)} (Error: ${errorCode})`,
// //       );

// //       resetRecaptcha();
// //     } finally {
// //       setIsSending(false);
// //     }
// //   }

// //   function changeIntent(nextIntent: AuthIntent) {
// //     setIntent(nextIntent);
// //     setErrorMessage("");
// //     setSuccessMessage("");
// //   }

// //   return (
// //     <main className="ju-login-page">
// //       <style jsx global>{`
// //         .ju-login-page,
// //         .ju-login-page * {
// //           box-sizing: border-box;
// //         }

// //         .ju-login-page {
// //           min-height: 100vh;
// //           display: flex;
// //           align-items: flex-start;
// //           justify-content: center;
// //           padding: 32px 20px 48px;
// //           background:
// //             radial-gradient(
// //               ellipse at top left,
// //               rgba(255, 237, 213, 0.38),
// //               transparent 43%
// //             ),
// //             #ffffff;
// //           color: #172033;
// //           font-family: Arial, Helvetica, sans-serif;
// //         }

// //         .ju-login-shell {
// //           width: 100%;
// //           max-width: 490px;
// //           margin: auto;
// //         }

// //         .ju-login-brand {
// //           display: flex;
// //           align-items: center;
// //           justify-content: center;
// //           gap: 11px;
// //           margin-bottom: 25px;
// //         }

// //         .ju-login-brand-mark {
// //           display: flex;
// //           width: 62px;
// //           height: 62px;
// //           flex-shrink: 0;
// //           align-items: center;
// //           justify-content: center;
// //           border-radius: 18px;
// //           background: linear-gradient(145deg, #ff8b32, #f26512);
// //           box-shadow: 0 7px 16px rgba(242, 101, 18, 0.18);
// //           color: #ffffff;
// //           font-size: 31px;
// //           font-weight: 800;
// //         }

// //         .ju-login-brand-copy {
// //           display: flex;
// //           flex-direction: column;
// //           gap: 4px;
// //         }

// //         .ju-login-brand-name {
// //           color: #172033;
// //           font-size: 29px;
// //           font-weight: 800;
// //           letter-spacing: -0.8px;
// //         }

// //         .ju-login-brand-subtitle {
// //           color: #8993a5;
// //           font-size: 11px;
// //           font-weight: 800;
// //           letter-spacing: 2.5px;
// //         }

// //         .ju-login-card {
// //           width: 100%;
// //           overflow: hidden;
// //           border: 1px solid #e8ebf0;
// //           border-radius: 20px;
// //           background: #ffffff;
// //           box-shadow: 0 12px 40px rgba(23, 32, 51, 0.07);
// //         }

// //         .ju-login-card-top {
// //           height: 5px;
// //           background: linear-gradient(90deg, #ff9a45, #f97316);
// //         }

// //         .ju-login-content {
// //           padding: 42px 36px 32px;
// //         }

// //         .ju-login-eyebrow {
// //           margin: 0 0 12px;
// //           color: #e76517;
// //           font-size: 13px;
// //           font-weight: 800;
// //           letter-spacing: 1.6px;
// //           text-align: center;
// //         }

// //         .ju-login-heading {
// //           margin: 0;
// //           color: #172033;
// //           font-size: 35px;
// //           font-weight: 800;
// //           letter-spacing: -1px;
// //           line-height: 1.25;
// //           text-align: center;
// //         }

// //         .ju-login-description {
// //           margin: 15px 0 36px;
// //           color: #718096;
// //           font-size: 16px;
// //           line-height: 1.75;
// //           text-align: center;
// //         }

// //         .ju-login-label {
// //           display: block;
// //           margin-bottom: 12px;
// //           color: #273449;
// //           font-size: 14px;
// //           font-weight: 700;
// //         }

// //         .ju-login-input-row {
// //           display: flex;
// //           min-height: 62px;
// //           overflow: hidden;
// //           border: 1px solid #dfe4eb;
// //           border-radius: 11px;
// //           background: #ffffff;
// //           transition: border-color 0.2s, box-shadow 0.2s;
// //         }

// //         .ju-login-input-row:focus-within {
// //           border-color: #f58232;
// //           box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
// //         }

// //         .ju-login-prefix {
// //           display: flex;
// //           flex-shrink: 0;
// //           align-items: center;
// //           justify-content: center;
// //           padding: 0 16px;
// //           border-right: 1px solid #e8ebf0;
// //           background: #f8fafc;
// //           color: #344054;
// //           font-size: 14px;
// //           font-weight: 700;
// //         }

// //         .ju-login-input {
// //           width: 100%;
// //           min-width: 0;
// //           padding: 14px 17px;
// //           border: 0;
// //           outline: none;
// //           background: transparent;
// //           color: #172033;
// //           font-size: 14px;
// //         }

// //         .ju-login-input::placeholder {
// //           color: #a0a9b7;
// //         }

// //         .ju-login-help {
// //           margin: 10px 0 0;
// //           color: #8792a3;
// //           font-size: 13px;
// //           line-height: 1.6;
// //         }

// //         .ju-login-submit {
// //           display: flex;
// //           width: 100%;
// //           min-height: 61px;
// //           align-items: center;
// //           justify-content: center;
// //           gap: 10px;
// //           margin-top: 27px;
// //           border: 1px solid #f97316;
// //           border-radius: 11px;
// //           background: #f97316;
// //           color: #ffffff;
// //           font-size: 14px;
// //           font-weight: 800;
// //           cursor: pointer;
// //           box-shadow: 0 5px 12px rgba(249, 115, 22, 0.13);
// //           transition:
// //             background 0.2s,
// //             box-shadow 0.2s,
// //             transform 0.2s;
// //         }

// //         .ju-login-submit:hover:not(:disabled) {
// //           background: #ea650b;
// //           box-shadow: 0 7px 17px rgba(249, 115, 22, 0.2);
// //         }

// //         .ju-login-submit:active:not(:disabled) {
// //           transform: translateY(1px);
// //         }

// //         .ju-login-submit:disabled {
// //           cursor: not-allowed;
// //           opacity: 0.65;
// //         }

// //         .ju-login-error,
// //         .ju-login-success {
// //           margin-top: 14px;
// //           padding: 12px 14px;
// //           border-radius: 8px;
// //           font-size: 13px;
// //           line-height: 1.6;
// //           overflow-wrap: anywhere;
// //         }

// //         .ju-login-error {
// //           border: 1px solid #fecaca;
// //           background: #fef2f2;
// //           color: #b91c1c;
// //         }

// //         .ju-login-success {
// //           border: 1px solid #bbf7d0;
// //           background: #f0fdf4;
// //           color: #166534;
// //         }

// //         .ju-login-divider {
// //           display: flex;
// //           align-items: center;
// //           gap: 12px;
// //           margin: 28px 0 23px;
// //           color: #9aa3b1;
// //           font-size: 13px;
// //         }

// //         .ju-login-divider::before,
// //         .ju-login-divider::after {
// //           height: 1px;
// //           flex: 1;
// //           background: #edf0f4;
// //           content: "";
// //         }

// //         .ju-login-switch {
// //           margin: 0;
// //           color: #758094;
// //           font-size: 14px;
// //           line-height: 1.8;
// //           text-align: center;
// //         }

// //         .ju-login-switch button {
// //           padding: 0;
// //           border: 0;
// //           background: transparent;
// //           color: #e76517;
// //           font-size: inherit;
// //           font-weight: 800;
// //           cursor: pointer;
// //         }

// //         .ju-login-switch button:hover {
// //           text-decoration: underline;
// //         }

// //         .ju-dev-block {
// //           margin-top: 8px;
// //         }

// //         .ju-dev-note {
// //           margin: 0 0 14px;
// //           color: #8792a3;
// //           font-size: 12px;
// //           line-height: 1.6;
// //           text-align: center;
// //         }

// //         .ju-dev-list {
// //           display: flex;
// //           flex-direction: column;
// //           gap: 14px;
// //         }

// //         .ju-dev-item {
// //           display: flex;
// //           flex-direction: column;
// //           align-items: center;
// //           gap: 4px;
// //         }

// //         .ju-dev-link {
// //           padding: 0;
// //           border: 0;
// //           background: transparent;
// //           color: #e76517;
// //           font-size: 15px;
// //           font-weight: 800;
// //           line-height: 1.4;
// //           cursor: pointer;
// //         }

// //         .ju-dev-link:hover {
// //           text-decoration: underline;
// //         }

// //         .ju-dev-meta {
// //           margin: 0;
// //           color: #8792a3;
// //           font-size: 12px;
// //           line-height: 1.5;
// //           text-align: center;
// //         }

// //         .ju-login-security {
// //           display: flex;
// //           align-items: flex-start;
// //           gap: 9px;
// //           margin-top: 18px;
// //           padding: 13px 15px;
// //           border: 1px solid #edf0f4;
// //           border-radius: 10px;
// //           background: #fafbfc;
// //           color: #788396;
// //           font-size: 11px;
// //           line-height: 1.7;
// //         }

// //         .ju-login-security-icon {
// //           display: flex;
// //           width: 22px;
// //           height: 22px;
// //           flex-shrink: 0;
// //           align-items: center;
// //           justify-content: center;
// //           border-radius: 7px;
// //           background: #eafaf0;
// //           color: #17864b;
// //           font-size: 12px;
// //           font-weight: 800;
// //         }

// //         .ju-login-footer {
// //           margin-top: 23px;
// //           color: #9aa3b1;
// //           font-size: 11px;
// //           line-height: 1.7;
// //           text-align: center;
// //         }

// //         .ju-login-footer a {
// //           color: #667085;
// //           font-weight: 700;
// //           text-decoration: none;
// //         }

// //         .ju-login-footer a:hover {
// //           color: #e76517;
// //         }

// //         @media (max-width: 480px) {
// //           .ju-login-page {
// //             padding: 25px 17px 36px;
// //           }

// //           .ju-login-content {
// //             padding: 30px 22px 25px;
// //           }

// //           .ju-login-heading {
// //             font-size: 28px;
// //           }

// //           .ju-login-description {
// //             font-size: 14px;
// //           }

// //           .ju-login-brand-mark {
// //             width: 52px;
// //             height: 52px;
// //             border-radius: 15px;
// //             font-size: 27px;
// //           }

// //           .ju-login-brand-name {
// //             font-size: 25px;
// //           }
// //         }
// //       `}</style>

// //       <div className="ju-login-shell">
// //         <header className="ju-login-brand">
// //           <span className="ju-login-brand-mark">J</span>

// //           <span className="ju-login-brand-copy">
// //             <span className="ju-login-brand-name">JuVendor</span>
// //             <span className="ju-login-brand-subtitle">
// //               PARTNER PORTAL
// //             </span>
// //           </span>
// //         </header>

// //         <section className="ju-login-card">
// //           <div className="ju-login-card-top" />

// //           <div className="ju-login-content">
// //             <p className="ju-login-eyebrow">
// //               {intent === "signin"
// //                 ? "WELCOME BACK"
// //                 : "BECOME A PARTNER"}
// //             </p>

// //             <h1 className="ju-login-heading">
// //               {intent === "signin"
// //                 ? "Sign in to JuVendor"
// //                 : "Create your account"}
// //             </h1>

// //             <p className="ju-login-description">
// //               {intent === "signin"
// //                 ? "Enter your registered mobile number and verify it with a one-time password."
// //                 : "Enter your mobile number to start your vendor registration with JuVendor."}
// //             </p>

// //             <form onSubmit={handleSendOtp}>
// //               <label
// //                 className="ju-login-label"
// //                 htmlFor="login-phone"
// //               >
// //                 Mobile number
// //               </label>

// //               <div className="ju-login-input-row">
// //                 <span className="ju-login-prefix">+91</span>

// //                 <input
// //                   id="login-phone"
// //                   className="ju-login-input"
// //                   name="phone"
// //                   type="tel"
// //                   inputMode="numeric"
// //                   autoComplete="tel-national"
// //                   placeholder="Enter 10-digit mobile number"
// //                   value={phone}
// //                   maxLength={10}
// //                   required
// //                   disabled={isSending}
// //                   onChange={(event) => {
// //                     setPhone(
// //                       event.target.value
// //                         .replace(/\D/g, "")
// //                         .slice(0, 10),
// //                     );

// //                     setErrorMessage("");
// //                     setSuccessMessage("");
// //                   }}
// //                 />
// //               </div>

// //               <p className="ju-login-help">
// //                 We will send a verification OTP to this number.
// //               </p>

// //               {errorMessage && (
// //                 <div className="ju-login-error" role="alert">
// //                   {errorMessage}
// //                 </div>
// //               )}

// //               {successMessage && (
// //                 <div className="ju-login-success" role="status">
// //                   {successMessage}
// //                 </div>
// //               )}

// //               <button
// //                 id="login-submit-button"
// //                 className="ju-login-submit"
// //                 type="submit"
// //                 disabled={isSending}
// //               >
// //                 {isSending
// //                   ? "Sending OTP..."
// //                   : intent === "signin"
// //                     ? "Sign in with OTP"
// //                     : "Create account with OTP"}

// //                 {!isSending && (
// //                   <span aria-hidden="true">→</span>
// //                 )}
// //               </button>
// //             </form>

// //             <div className="ju-login-divider">OR</div>

// //             <p className="ju-login-switch">
// //               {intent === "signin"
// //                 ? "New to JuVendor? "
// //                 : "Already have an account? "}

// //               <button
// //                 type="button"
// //                 disabled={isSending}
// //                 onClick={() =>
// //                   changeIntent(
// //                     intent === "signin" ? "signup" : "signin",
// //                   )
// //                 }
// //               >
// //                 {intent === "signin" ? "Create account" : "Sign in"}
// //               </button>
// //             </p>

// //             <div className="ju-login-divider">DEVELOPER MODE</div>

// //             <div className="ju-dev-block">
// //               <p className="ju-dev-note">
// //                 Open a module dashboard with dummy credentials.
// //                 This does not sign in or send the application to JuERP.
// //               </p>

// //               <div className="ju-dev-list">
// //                 {DEVELOPER_MODULES.map((module) => (
// //                   <div className="ju-dev-item" key={module.id}>
// //                     <button
// //                       type="button"
// //                       className="ju-dev-link"
// //                       onClick={() =>
// //                         openDeveloperDashboard(module, router)
// //                       }
// //                     >
// //                       {module.label}
// //                     </button>

// //                     <p className="ju-dev-meta">
// //                       {formatDummyPhone(module.phone)}
// //                       {" · "}
// //                       {module.businessName}
// //                     </p>
// //                   </div>
// //                 ))}
// //               </div>
// //             </div>
// //           </div>
// //         </section>

// //         <div className="ju-login-security">
// //           <span
// //             className="ju-login-security-icon"
// //             aria-hidden="true"
// //           >
// //             ✓
// //           </span>

// //           <span>
// //             Your account is protected by phone verification. Vendor
// //             access remains subject to onboarding and manual JuERP
// //             admin approval.
// //           </span>
// //         </div>

// //         <footer className="ju-login-footer">
// //           © {new Date().getFullYear()} JuONE Ecosystem. All rights
// //           reserved.
// //           {" · "}
// //           <Link href="/register">Partner registration</Link>
// //         </footer>
// //       </div>
// //     </main>
// //   );
// // }

























// "use client";

// import { useRef, useState, type FormEvent } from "react";
// import { useRouter } from "next/navigation";
// import {
//   RecaptchaVerifier,
//   signInWithPhoneNumber,
// } from "firebase/auth";

// import { auth } from "@/lib/firebase/config";

// type AuthIntent = "signin" | "signup";

// type DeveloperModule = {
//   id:
//     | "FOOD"
//     | "MART"
//     | "PHARMACY"
//     | "SHOPPING"
//     | "STAY"
//     | "HOME_SERVICES";
//   label: string;
//   route: string;
//   phone: string;
//   businessName: string;
// };

// const DEVELOPER_MODULES: readonly DeveloperModule[] = [
//   {
//     id: "FOOD",
//     label: "Food",
//     route: "/food",
//     phone: "9000000001",
//     businessName: "Spice Route Kitchen",
//   },
//   {
//     id: "MART",
//     label: "Mart",
//     route: "/mart",
//     phone: "9000000002",
//     businessName: "Daily Mart",
//   },
//   {
//     id: "PHARMACY",
//     label: "Pharmacy",
//     route: "/pharmacy",
//     phone: "9000000003",
//     businessName: "CarePlus Pharmacy",
//   },
//   {
//     id: "SHOPPING",
//     label: "Shopping",
//     route: "/shopping",
//     phone: "9000000004",
//     businessName: "Ju Bazaar",
//   },
//   {
//     id: "STAY",
//     label: "Stay",
//     route: "/stay",
//     phone: "9000000005",
//     businessName: "Riverfront Stay",
//   },
//   {
//     id: "HOME_SERVICES",
//     label: "Home Services",
//     route: "/home-services",
//     phone: "9000000006",
//     businessName: "HomeHelp Services",
//   },
// ];

// function formatDummyPhone(phone: string): string {
//   return `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;
// }

// function openDeveloperDashboard(
//   module: DeveloperModule,
//   router: ReturnType<typeof useRouter>,
// ) {
//   const applicationId = `dev-${module.id.toLowerCase()}`;

//   sessionStorage.setItem(
//     "juvendor_dev_preview",
//     JSON.stringify({
//       moduleId: module.id,
//       route: module.route,
//       phone: `+91${module.phone}`,
//       businessName: module.businessName,
//       applicationId,
//       vendorStatus: "ACTIVE",
//       accountStatus: "ACTIVE",
//     }),
//   );
//   sessionStorage.setItem("juvendor_selected_module", module.id);
//   sessionStorage.setItem("juvendor_application_id", applicationId);

//   router.push(module.route);
// }

// function getFirebaseErrorCode(error: unknown): string {
//   if (
//     typeof error === "object" &&
//     error !== null &&
//     "code" in error &&
//     typeof error.code === "string"
//   ) {
//     return error.code;
//   }

//   return "unknown";
// }

// function getAuthErrorMessage(error: unknown): string {
//   const code = getFirebaseErrorCode(error);

//   switch (code) {
//     case "auth/invalid-phone-number":
//       return "Enter a valid 10-digit Indian mobile number.";
//     case "auth/too-many-requests":
//       return "Too many attempts. Please wait before trying again.";
//     case "auth/quota-exceeded":
//       return "The SMS quota has been exceeded. Try again later.";
//     case "auth/captcha-check-failed":
//     case "auth/invalid-app-credential":
//       return "Firebase could not verify this request. Check the authorized domain.";
//     case "auth/unauthorized-domain":
//       return "This domain is not authorized in Firebase Authentication.";
//     case "auth/operation-not-allowed":
//       return "Phone authentication is disabled in Firebase.";
//     case "auth/network-request-failed":
//       return "Network error. Check your connection and try again.";
//     case "auth/missing-phone-number":
//       return "Enter your mobile number.";
//     case "auth/billing-not-enabled":
//       return "Firebase billing is required for phone sign-in.";
//     case "auth/user-disabled":
//       return "This account has been disabled.";
//     case "auth/app-not-authorized":
//       return "This app is not authorized for Firebase Authentication.";
//     default:
//       return "Unable to send the OTP.";
//   }
// }

// export default function LoginPage() {
//   const router = useRouter();

//   const [phone, setPhone] = useState("");
//   const [intent, setIntent] = useState<AuthIntent>("signin");
//   const [isSending, setIsSending] = useState(false);
//   const [errorMessage, setErrorMessage] = useState("");
//   const [successMessage, setSuccessMessage] = useState("");

//   const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

//   function resetRecaptcha() {
//     const verifier = recaptchaRef.current;
//     recaptchaRef.current = null;

//     if (verifier) {
//       try {
//         verifier.clear();
//       } catch (error) {
//         console.warn("Could not clear reCAPTCHA:", error);
//       }
//     }
//   }

//   function getRecaptchaVerifier(): RecaptchaVerifier {
//     if (recaptchaRef.current) {
//       return recaptchaRef.current;
//     }

//     const verifier = new RecaptchaVerifier(auth, "login-submit-button", {
//       size: "invisible",
//       callback: () => undefined,
//       "expired-callback": () => {
//         setErrorMessage("Verification expired. Send the OTP again.");
//       },
//     });

//     recaptchaRef.current = verifier;
//     return verifier;
//   }

//   async function handleSendOtp(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     setErrorMessage("");
//     setSuccessMessage("");

//     const normalizedPhone = phone.replace(/\D/g, "");

//     if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
//       setErrorMessage("Enter a valid 10-digit Indian mobile number.");
//       return;
//     }

//     if (isSending) return;

//     setIsSending(true);

//     try {
//       const fullPhoneNumber = `+91${normalizedPhone}`;
//       const confirmation = await signInWithPhoneNumber(
//         auth,
//         fullPhoneNumber,
//         getRecaptchaVerifier(),
//       );

//       sessionStorage.setItem("juvendor_auth_intent", intent);
//       sessionStorage.setItem("juvendor_auth_phone", fullPhoneNumber);
//       sessionStorage.setItem(
//         "juvendor_auth_verification_id",
//         confirmation.verificationId,
//       );

//       setSuccessMessage("OTP sent. Opening verification.");
//       router.push("/verify-otp");
//     } catch (error: unknown) {
//       const errorCode = getFirebaseErrorCode(error);
//       console.error("Failed to send JuVendor phone OTP:", {
//         code: errorCode,
//         error,
//       });
//       setErrorMessage(`${getAuthErrorMessage(error)} (${errorCode})`);
//       resetRecaptcha();
//     } finally {
//       setIsSending(false);
//     }
//   }

//   const isSignIn = intent === "signin";

//   return (
//     <main className="login">
//       <section className="card">
//         <header className="brand">
//           <span className="mark">JU</span>
//           <span>
//             <strong>JuVendor</strong>
//             <small>Partner portal</small>
//           </span>
//         </header>

//         <p className="eyebrow">{isSignIn ? "Sign in" : "Create account"}</p>
//         <h1>{isSignIn ? "Welcome back" : "Register your business"}</h1>
//         <p className="lead">
//           {isSignIn
//             ? "Use the mobile number registered with JuVendor."
//             : "Verify your mobile number to start onboarding."}
//         </p>

//         <form onSubmit={handleSendOtp}>
//           <label htmlFor="login-phone">Mobile number</label>
//           <div className="phone">
//             <span>+91</span>
//             <input
//               id="login-phone"
//               name="phone"
//               type="tel"
//               inputMode="numeric"
//               autoComplete="tel-national"
//               placeholder="10-digit mobile number"
//               value={phone}
//               maxLength={10}
//               required
//               disabled={isSending}
//               onChange={(event) => {
//                 setPhone(event.target.value.replace(/\D/g, "").slice(0, 10));
//                 setErrorMessage("");
//                 setSuccessMessage("");
//               }}
//             />
//           </div>

//           {errorMessage ? (
//             <p className="message error" role="alert">
//               {errorMessage}
//             </p>
//           ) : null}
//           {successMessage ? (
//             <p className="message success" role="status">
//               {successMessage}
//             </p>
//           ) : null}

//           <button id="login-submit-button" type="submit" disabled={isSending}>
//             {isSending
//               ? "Sending OTP..."
//               : isSignIn
//                 ? "Continue"
//                 : "Create account"}
//           </button>
//         </form>

//         <p className="switch">
//           {isSignIn ? "New partner?" : "Already registered?"}{" "}
//           <button
//             type="button"
//             disabled={isSending}
//             onClick={() => {
//               setIntent(isSignIn ? "signup" : "signin");
//               setErrorMessage("");
//               setSuccessMessage("");
//             }}
//           >
//             {isSignIn ? "Create an account" : "Sign in"}
//           </button>
//         </p>

//         <section className="dev" aria-label="Developer dashboards">
//           <p>Developer dashboards</p>
//           <ul>
//             {DEVELOPER_MODULES.map((module) => (
//               <li key={module.id}>
//                 <button
//                   type="button"
//                   onClick={() => openDeveloperDashboard(module, router)}
//                 >
//                   <strong>{module.label}</strong>
//                   <span>
//                     {formatDummyPhone(module.phone)} · {module.businessName}
//                   </span>
//                 </button>
//               </li>
//             ))}
//           </ul>
//         </section>
//       </section>

//       <style jsx>{`
//         .login {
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
//           max-width: 420px;
//           padding: 28px 24px 22px;
//           border: 1px solid #efe7df;
//           border-radius: 16px;
//           background: #ffffff;
//           box-shadow: 0 12px 32px rgba(28, 25, 23, 0.05);
//         }

//         .brand {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           margin-bottom: 28px;
//         }

//         .mark {
//           display: grid;
//           width: 40px;
//           height: 40px;
//           place-items: center;
//           border-radius: 10px;
//           background: #f97316;
//           color: #ffffff;
//           font-size: 13px;
//           font-weight: 800;
//         }

//         .brand strong {
//           display: block;
//           font-size: 15px;
//         }

//         .brand small {
//           color: #a8a29e;
//           font-size: 12px;
//         }

//         .eyebrow {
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
//           line-height: 1.2;
//           letter-spacing: -0.03em;
//         }

//         .lead {
//           margin: 8px 0 22px;
//           color: #78716c;
//           font-size: 14px;
//           line-height: 1.5;
//         }

//         label {
//           display: block;
//           margin-bottom: 8px;
//           font-size: 13px;
//           font-weight: 700;
//         }

//         .phone {
//           display: flex;
//           overflow: hidden;
//           border: 1px solid #e7e5e4;
//           border-radius: 10px;
//           background: #ffffff;
//         }

//         .phone:focus-within {
//           border-color: #fdba74;
//           box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.15);
//         }

//         .phone span {
//           display: grid;
//           place-items: center;
//           padding: 0 12px;
//           border-right: 1px solid #e7e5e4;
//           background: #fafaf9;
//           color: #57534e;
//           font-size: 14px;
//           font-weight: 700;
//         }

//         input {
//           width: 100%;
//           min-width: 0;
//           padding: 13px 12px;
//           border: 0;
//           outline: none;
//           color: #1c1917;
//           font: inherit;
//           font-size: 14px;
//         }

//         .message {
//           margin: 12px 0 0;
//           padding: 10px 12px;
//           border-radius: 8px;
//           font-size: 13px;
//           line-height: 1.45;
//         }

//         .error {
//           background: #fef2f2;
//           color: #b91c1c;
//         }

//         .success {
//           background: #f0fdf4;
//           color: #166534;
//         }

//         form button {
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

//         form button:disabled {
//           opacity: 0.6;
//           cursor: not-allowed;
//         }

//         .switch {
//           margin: 16px 0 0;
//           color: #78716c;
//           font-size: 13px;
//           text-align: center;
//         }

//         .switch button {
//           padding: 0;
//           border: 0;
//           background: transparent;
//           color: #c2410c;
//           font: inherit;
//           font-weight: 700;
//           cursor: pointer;
//         }

//         .dev {
//           margin-top: 22px;
//           padding-top: 16px;
//           border-top: 1px solid #f5f5f4;
//         }

//         .dev > p {
//           margin: 0 0 8px;
//           color: #a8a29e;
//           font-size: 11px;
//           font-weight: 700;
//           letter-spacing: 0.04em;
//           text-transform: uppercase;
//         }

//         ul {
//           margin: 0;
//           padding: 0;
//           list-style: none;
//         }

//         li + li {
//           border-top: 1px solid #f5f5f4;
//         }

//         .dev button {
//           display: flex;
//           width: 100%;
//           align-items: baseline;
//           justify-content: space-between;
//           gap: 12px;
//           padding: 10px 0;
//           border: 0;
//           background: transparent;
//           text-align: left;
//           cursor: pointer;
//         }

//         .dev strong {
//           color: #44403c;
//           font-size: 13px;
//         }

//         .dev span {
//           color: #a8a29e;
//           font-size: 11px;
//           text-align: right;
//         }

//         .dev button:hover strong {
//           color: #c2410c;
//         }

//         @media (max-width: 480px) {
//           .dev button {
//             flex-direction: column;
//             align-items: flex-start;
//             gap: 2px;
//           }

//           .dev span {
//             text-align: left;
//           }
//         }
//       `}</style>
//     </main>
//   );
// }















"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  onAuthStateChanged,
  RecaptchaVerifier,
  signInWithPhoneNumber,
} from "firebase/auth";
import { isNativeApp, sendNativeOtp } from "@/lib/native/phoneAuth";
import { auth } from "@/lib/firebase/config";
import {
  DEVELOPER_MODULES,
  SHOW_DEVELOPER_LOGIN,
  openDeveloperPreview,
} from "@/lib/developer-mode";

type AuthIntent = "signin" | "signup";

function formatDummyPhone(phone: string): string {
  return `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;
}

function getFirebaseErrorCode(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code;
  }

  return "unknown";
}

function getAuthErrorMessage(error: unknown): string {
  const code = getFirebaseErrorCode(error);

  switch (code) {
    case "auth/invalid-phone-number":
      return "Enter a valid 10-digit Indian mobile number.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait before trying again.";
    case "auth/quota-exceeded":
      return "The SMS quota has been exceeded. Try again later.";
    case "auth/captcha-check-failed":
    case "auth/invalid-app-credential":
      return "Firebase could not verify this request. Check the authorized domain.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized in Firebase Authentication.";
    case "auth/operation-not-allowed":
      return "Phone authentication is disabled in Firebase.";
    case "auth/network-request-failed":
      return "Network error. Check your connection and try again.";
    case "auth/missing-phone-number":
      return "Enter your mobile number.";
    case "auth/billing-not-enabled":
      return "Firebase billing is required for phone sign-in.";
    case "auth/user-disabled":
      return "This account has been disabled.";
    case "auth/app-not-authorized":
      return "This app is not authorized for Firebase Authentication.";
    default:
      return "Unable to send the OTP.";
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [intent, setIntent] = useState<AuthIntent>("signin");
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    return onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) router.replace("/dashboard");
    });
  }, [router]);

  function resetRecaptcha() {
    const verifier = recaptchaRef.current;
    recaptchaRef.current = null;

    if (verifier) {
      try {
        verifier.clear();
      } catch (error) {
        console.warn("Could not clear reCAPTCHA:", error);
      }
    }
  }

  function getRecaptchaVerifier(): RecaptchaVerifier {
    if (recaptchaRef.current) {
      return recaptchaRef.current;
    }

    const verifier = new RecaptchaVerifier(auth, "login-submit-button", {
      size: "invisible",
      callback: () => undefined,
      "expired-callback": () => {
        setErrorMessage("Verification expired. Send the OTP again.");
      },
    });

    recaptchaRef.current = verifier;
    return verifier;
  }

  async function handleSendOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const normalizedPhone = phone.replace(/\D/g, "");

    if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
      setErrorMessage("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (isSending) return;

    setIsSending(true);

    try {
      const fullPhoneNumber = `+91${normalizedPhone}`;

      let verificationId: string;

      if (isNativeApp()) {
        verificationId = await sendNativeOtp(fullPhoneNumber);
      } else {
        const confirmation = await signInWithPhoneNumber(
          auth,
          fullPhoneNumber,
          getRecaptchaVerifier(),
        );
        verificationId = confirmation.verificationId;
      }

      sessionStorage.setItem("juvendor_auth_phone", fullPhoneNumber);
      sessionStorage.setItem("juvendor_auth_verification_id", verificationId);

      setSuccessMessage("OTP sent. Opening verification.");
      router.push("/verify-otp");
    } catch (error: unknown) {
      const errorCode = getFirebaseErrorCode(error);

      console.error("Failed to send JuVendor phone OTP:", {
        code: errorCode,
        error,
      });

      setErrorMessage(`${getAuthErrorMessage(error)} (${errorCode})`);
      resetRecaptcha();
    } finally {
      setIsSending(false);
    }
  }

  const isSignIn = intent === "signin";

  return (
    <main className="login">
      <section className="card">
        <header className="brand">
          <span className="mark">JU</span>
          <span>
            <strong>JuVendor</strong>
            <small>Partner portal</small>
          </span>
        </header>

        <p className="eyebrow">{isSignIn ? "Sign in" : "Create account"}</p>
        <h1>{isSignIn ? "Welcome back" : "Register your business"}</h1>
        <p className="lead">
          {isSignIn
            ? "Use the mobile number registered with JuVendor."
            : "Verify your mobile number to start onboarding."}
        </p>

        <form onSubmit={handleSendOtp}>
          <label htmlFor="login-phone">Mobile number</label>

          <div className="phone">
            <span>+91</span>
            <input
              id="login-phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="10-digit mobile number"
              value={phone}
              maxLength={10}
              required
              disabled={isSending}
              onChange={(event) => {
                setPhone(event.target.value.replace(/\D/g, "").slice(0, 10));
                setErrorMessage("");
                setSuccessMessage("");
              }}
            />
          </div>

          {errorMessage ? (
            <p className="message error" role="alert">
              {errorMessage}
            </p>
          ) : null}

          {successMessage ? (
            <p className="message success" role="status">
              {successMessage}
            </p>
          ) : null}

          <button id="login-submit-button" type="submit" disabled={isSending}>
            {isSending
              ? "Sending OTP..."
              : isSignIn
                ? "Continue"
                : "Create account"}
          </button>
        </form>

        <p className="switch">
          {isSignIn ? "New partner?" : "Already registered?"}{" "}
          <button
            type="button"
            disabled={isSending}
            onClick={() => {
              setIntent(isSignIn ? "signup" : "signin");
              setErrorMessage("");
              setSuccessMessage("");
            }}
          >
            {isSignIn ? "Create an account" : "Sign in"}
          </button>
        </p>

        {SHOW_DEVELOPER_LOGIN ? (
          <section className="dev" aria-label="Developer dashboards">
            <p>Developer dashboards</p>

            <ul>
              {DEVELOPER_MODULES.map((module) => (
                <li key={module.id}>
                  <button
                    type="button"
                    onClick={() => router.push(openDeveloperPreview(module))}
                  >
                    <strong>{module.label}</strong>
                    <span>
                      {formatDummyPhone(module.phone)} · {module.businessName}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </section>

      <style jsx>{`
        .login {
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
          max-width: 420px;
          padding: 28px 24px 22px;
          border: 1px solid #efe7df;
          border-radius: 16px;
          background: #ffffff;
          box-shadow: 0 12px 32px rgba(28, 25, 23, 0.05);
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 28px;
        }

        .mark {
          display: grid;
          width: 40px;
          height: 40px;
          place-items: center;
          border-radius: 10px;
          background: #f97316;
          color: #ffffff;
          font-size: 13px;
          font-weight: 800;
        }

        .brand strong {
          display: block;
          font-size: 15px;
        }

        .brand small {
          color: #a8a29e;
          font-size: 12px;
        }

        .eyebrow {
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
          line-height: 1.2;
          letter-spacing: -0.03em;
        }

        .lead {
          margin: 8px 0 22px;
          color: #78716c;
          font-size: 14px;
          line-height: 1.5;
        }

        label {
          display: block;
          margin-bottom: 8px;
          font-size: 13px;
          font-weight: 700;
        }

        .phone {
          display: flex;
          overflow: hidden;
          border: 1px solid #e7e5e4;
          border-radius: 10px;
          background: #ffffff;
        }

        .phone:focus-within {
          border-color: #fdba74;
          box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.15);
        }

        .phone span {
          display: grid;
          place-items: center;
          padding: 0 12px;
          border-right: 1px solid #e7e5e4;
          background: #fafaf9;
          color: #57534e;
          font-size: 14px;
          font-weight: 700;
        }

        input {
          width: 100%;
          min-width: 0;
          padding: 13px 12px;
          border: 0;
          outline: none;
          color: #1c1917;
          font: inherit;
          font-size: 14px;
        }

        .message {
          margin: 12px 0 0;
          padding: 10px 12px;
          border-radius: 8px;
          font-size: 13px;
          line-height: 1.45;
        }

        .error {
          background: #fef2f2;
          color: #b91c1c;
        }

        .success {
          background: #f0fdf4;
          color: #166534;
        }

        form button {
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

        form button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .switch {
          margin: 16px 0 0;
          color: #78716c;
          font-size: 13px;
          text-align: center;
        }

        .switch button {
          padding: 0;
          border: 0;
          background: transparent;
          color: #c2410c;
          font: inherit;
          font-weight: 700;
          cursor: pointer;
        }

        .dev {
          margin-top: 22px;
          padding-top: 16px;
          border-top: 1px solid #f5f5f4;
        }

        .dev > p {
          margin: 0 0 8px;
          color: #a8a29e;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        ul {
          margin: 0;
          padding: 0;
          list-style: none;
        }

        li + li {
          border-top: 1px solid #f5f5f4;
        }

        .dev button {
          display: flex;
          width: 100%;
          align-items: baseline;
          justify-content: space-between;
          gap: 12px;
          padding: 10px 0;
          border: 0;
          background: transparent;
          text-align: left;
          cursor: pointer;
        }

        .dev strong {
          color: #44403c;
          font-size: 13px;
        }

        .dev span {
          color: #a8a29e;
          font-size: 11px;
          text-align: right;
        }

        .dev button:hover strong {
          color: #c2410c;
        }

        @media (max-width: 480px) {
          .dev button {
            flex-direction: column;
            align-items: flex-start;
            gap: 2px;
          }

          .dev span {
            text-align: left;
          }
        }
      `}</style>
    </main>
  );
}