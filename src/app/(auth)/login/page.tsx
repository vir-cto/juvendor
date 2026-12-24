"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  onAuthStateChanged,
  RecaptchaVerifier,
  signInWithPhoneNumber,
} from "firebase/auth";
import { auth } from "@/lib/firebase/config";
import {
  findOwnedApplications,
  getRouteForApplication,
  pickPrimaryApplication,
  rememberApplication,
} from "@/lib/onboarding/flow";

type AuthIntent = "signin" | "signup";
type CardTab = "auth" | "plans";

interface OnboardingPlan {
  id: string;
  name: string;
  tag: string;
  fee: string;
}

const LOGO_SRC = "/logo.png";
const WORDMARK_SRC = "/logo-wordmark.png";

const VENDOR_PLANS: OnboardingPlan[] = [
  { id: "jucart-food", name: "JuCart Food", tag: "Restaurants & kitchens", fee: "₹999" },
  { id: "jucart-mart", name: "JuCart Mart", tag: "Groceries & daily essentials", fee: "₹999" },
  { id: "jucart-pharmacy", name: "JuCart Pharmacy", tag: "Medicines & health", fee: "₹999" },
  { id: "juhomeservices", name: "JuHomeServices", tag: "Home repairs & care", fee: "₹999" },
  { id: "justay", name: "JuStay", tag: "Hotels & stays", fee: "₹999" },
  { id: "jushopping", name: "JuShopping", tag: "Retail marketplace", fee: "₹999" },
];

const LEGAL_LINKS = [
  { label: "About Us", href: "/about-us" },
  { label: "Contact Us", href: "/contact-us" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
  { label: "Refund Policy", href: "/refund" },
];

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
      return "This app is not authorized for Firebase Authentication. Check SHA-1/SHA-256 and package name in Firebase Console.";
    case "auth/missing-client-identifier":
      return "Play Integrity / reCAPTCHA verification failed for this app build. Check SHA-1/SHA-256 in Firebase Console.";
    case "auth/internal-error": {
      const detail =
        error instanceof Error && error.message ? `: ${error.message}` : "";
      return `Firebase authentication internal error${detail}`;
    }
    default: {
      const detail =
        error instanceof Error && error.message ? `: ${error.message}` : "";
      return `Unable to send the OTP${detail}`;
    }
  }
}

export default function LoginPage() {
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [intent, setIntent] = useState<AuthIntent>("signin");
  const [activeTab, setActiveTab] = useState<CardTab>("auth");
  const [selectedPlanId, setSelectedPlanId] = useState<string>(VENDOR_PLANS[0].id);
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    return onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) return;
      try {
        const primary = pickPrimaryApplication(
          await findOwnedApplications(currentUser.uid)
        );
        if (!primary) return;
        rememberApplication(primary.id, String(primary.data.selectedModule ?? ""));
        router.replace(getRouteForApplication(primary.data));
      } catch (error) {
        console.error("Could not restore the vendor session.", error);
      }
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

      const confirmation = await signInWithPhoneNumber(
        auth,
        fullPhoneNumber,
        getRecaptchaVerifier()
      );

      sessionStorage.setItem("juvendor_auth_phone", fullPhoneNumber);
      sessionStorage.setItem(
        "juvendor_auth_verification_id",
        confirmation.verificationId
      );
      sessionStorage.setItem("juvendor_selected_plan", selectedPlanId);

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
  const selectedPlan =
    VENDOR_PLANS.find((plan) => plan.id === selectedPlanId) ?? VENDOR_PLANS[0];

  return (
    <main className="login">
      <div className="shell">
        <section className="hero" aria-hidden="true">
          <img src={WORDMARK_SRC} alt="" className="heroLogo" />

          <h2>Partner Portal</h2>

          <h3>
            Grow your business
            <br />
            with JUOne Vendor
          </h3>

          <ul className="features">
            <li>
              <span>✓</span>
              Manage your services
            </li>
            <li>
              <span>✓</span>
              Track orders &amp; payments
            </li>
            <li>
              <span>✓</span>
              Grow with real-time insights
            </li>
          </ul>

          <svg
            className="store"
            viewBox="0 0 200 150"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M20 40h160l12 30H8l12-30Z" fill="#fff" fillOpacity=".25" />
            <rect x="22" y="70" width="156" height="75" fill="#fff" fillOpacity=".18" />
            <rect x="40" y="90" width="50" height="55" fill="#fff" fillOpacity=".22" />
            <rect x="105" y="90" width="55" height="35" fill="#fff" fillOpacity=".22" />
          </svg>
        </section>

        <section className="panel">
          <div className="card">
            <header className="brand">
              <img src={LOGO_SRC} alt="JUOne Vendor" className="cardLogo" />
              <span className="brandText">Partner Portal</span>
            </header>

            <div className="tabRow" role="tablist" aria-label="Portal tabs">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "auth"}
                className={`tabPill${activeTab === "auth" ? " active" : ""}`}
                onClick={() => {
                  setActiveTab("auth");
                  setErrorMessage("");
                }}
              >
                {isSignIn ? "Sign in" : "Create account"}
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "plans"}
                className={`tabPill${activeTab === "plans" ? " active" : ""}`}
                onClick={() => {
                  setActiveTab("plans");
                  setErrorMessage("");
                }}
              >
                Plans · ₹999
              </button>
            </div>

            {activeTab === "auth" ? (
              <>
                <h1>{isSignIn ? "Welcome back" : "Register your business"}</h1>

                <p className="lead">
                  {isSignIn
                    ? "Use the mobile number registered with JUOne Vendor."
                    : `Verify your mobile number to onboard on ${selectedPlan.name} (${selectedPlan.fee}).`}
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
                        : `Create account (${selectedPlan.fee})`}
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
              </>
            ) : (
              <>
                <h1>Onboarding plans</h1>

                <p className="lead">
                  One-time ₹999 joining fee per category. Select a plan to continue.
                </p>

                <div className="plansGrid">
                  {VENDOR_PLANS.map((plan) => {
                    const active = plan.id === selectedPlanId;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        className={`planItem${active ? " active" : ""}`}
                        onClick={() => {
                          setSelectedPlanId(plan.id);
                          setIntent("signup");
                          setActiveTab("auth");
                        }}
                      >
                        <div>
                          <strong>{plan.name}</strong>
                          <small>{plan.tag}</small>
                        </div>
                        <span className="planFee">{plan.fee}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            <footer className="legalFooter" aria-label="Policies and support">
              <p className="legalName">Legal name: JU ONE</p>
              <p className="legalMeta">
                No.4, Building No:13-6-759, Bus Stop Road, K Layout, Tirupati, Andhra Pradesh 517501
              </p>
              <p className="legalMeta">
                Email: juone.india@gmail.com · Phone: +91 9701289900
              </p>
              <div className="legalLinks">
                {LEGAL_LINKS.map((link) => (
                  <a key={link.href} href={link.href}>
                    {link.label}
                  </a>
                ))}
              </div>
              <p className="copy">© 2026 JU ONE. All rights reserved.</p>
            </footer>
          </div>
        </section>
      </div>

      <style jsx>{`
        .login {
          position: fixed;
          inset: 0;
          z-index: 100;
          overflow-y: auto;
          color: #07152d;
          font-family: Inter, Poppins, Arial, Helvetica, sans-serif;
          background:
            radial-gradient(circle at 5% 8%, rgba(244, 119, 25, 0.45), transparent 32%),
            radial-gradient(circle at 95% 95%, rgba(10, 92, 255, 0.4), transparent 40%),
            #07152d;
        }
        .shell {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: minmax(0, 480px) minmax(380px, 440px);
          justify-content: center;
          align-items: center;
          column-gap: clamp(32px, 5vw, 80px);
          max-width: 1240px;
          min-height: 100vh;
          margin: 0 auto;
          padding: 0 clamp(20px, 4vw, 48px);
        }
        .hero {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-self: stretch;
          padding: 48px 0 150px;
          color: #ffffff;
        }
        .heroLogo {
          display: block;
          width: min(330px, 80%);
          height: auto;
          margin-bottom: 40px;
        }
        .hero h2 { margin: 0 0 20px; font-size: 32px; font-weight: 800; }
        .hero h3 {
          margin: 0 0 28px;
          color: #e8eef8;
          font-size: 24px;
          font-weight: 500;
          line-height: 1.4;
        }
        .features {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .features li {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #e8eef8;
          font-size: 15px;
        }
        .features li span {
          display: grid;
          width: 24px;
          height: 24px;
          flex: 0 0 24px;
          place-items: center;
          border-radius: 50%;
          background: #f47719;
          color: #ffffff;
          font-size: 13px;
          font-weight: 800;
        }
        .store {
          position: absolute;
          right: 0;
          bottom: 24px;
          width: 190px;
          opacity: 0.8;
        }
        .panel { display: grid; place-items: center; padding: 24px 0; }
        .card {
          width: 100%;
          max-width: 440px;
          padding: 28px 26px 22px;
          border: 1px solid #efe7df;
          border-radius: 20px;
          background: #ffffff;
          box-shadow: 0 16px 40px rgba(7, 21, 45, 0.08);
        }
        .brand {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          margin-bottom: 20px;
        }
        .cardLogo {
          display: block;
          width: 80px;
          height: 80px;
          border-radius: 20px;
          object-fit: cover;
          box-shadow: 0 8px 20px rgba(7, 21, 45, 0.2);
        }
        .brandText { color: #07152d; font-size: 15px; font-weight: 600; }
        .tabRow { display: flex; align-items: center; gap: 8px; margin: 0 0 14px; }
        .tabPill {
          display: inline-block;
          padding: 5px 13px;
          border: 1px solid #e2e8f0;
          border-radius: 999px;
          background: #f8fafc;
          color: #64748b;
          font: inherit;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          cursor: pointer;
        }
        .tabPill.active { border-color: #fcd9b8; background: #fff1e6; color: #d96510; }
        h1 { margin: 0; font-size: 27px; font-weight: 800; line-height: 1.2; }
        .lead { margin: 8px 0 20px; color: #64748b; font-size: 14px; line-height: 1.5; }
        label { display: block; margin-bottom: 8px; font-size: 13px; font-weight: 700; }
        .phone {
          display: flex;
          overflow: hidden;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: #ffffff;
        }
        .phone:focus-within {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.18);
        }
        .phone span {
          display: grid;
          place-items: center;
          padding: 0 14px;
          border-right: 1px solid #e2e8f0;
          background: #f8fafc;
          font-size: 15px;
          font-weight: 700;
        }
        input {
          width: 100%;
          min-width: 0;
          padding: 14px 12px;
          border: 0;
          outline: none;
          color: #07152d;
          font: inherit;
          font-size: 16px;
        }
        .message { margin: 12px 0 0; padding: 10px 12px; border-radius: 8px; font-size: 13px; }
        .error { background: #fef2f2; color: #b91c1c; }
        .success { background: #f0fdf4; color: #166534; }
        form button {
          width: 100%;
          min-height: 50px;
          margin-top: 16px;
          padding: 13px 16px;
          border: 0;
          border-radius: 12px;
          background: linear-gradient(135deg, #ff8a00, #f4601a);
          color: #ffffff;
          font: inherit;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
        }
        form button:disabled { opacity: 0.6; cursor: not-allowed; }
        .switch { margin: 16px 0 0; color: #64748b; font-size: 13px; text-align: center; }
        .switch button {
          padding: 0;
          border: 0;
          background: transparent;
          color: #d96510;
          font: inherit;
          font-weight: 700;
          cursor: pointer;
        }
        .plansGrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        .planItem {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 10px 12px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: #fffaf5;
          text-align: left;
          cursor: pointer;
        }
        .planItem.active { border-color: #f47719; background: #fff1e6; }
        .planItem strong { display: block; color: #07152d; font-size: 12.5px; }
        .planItem small { display: block; color: #64748b; font-size: 11px; }
        .planFee {
          padding: 4px 8px;
          border-radius: 999px;
          background: #d96510;
          color: #ffffff;
          font-size: 11.5px;
          font-weight: 700;
        }
        .legalFooter {
          margin-top: 20px;
          padding-top: 16px;
          border-top: 1px solid #f1f5f9;
          text-align: center;
        }
        .legalName { margin: 0 0 6px; color: #07152d; font-size: 13px; font-weight: 800; }
        .legalMeta { margin: 0 0 4px; color: #64748b; font-size: 11px; line-height: 1.45; }
        .legalLinks {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 6px 14px;
          margin-top: 10px;
        }
        .legalLinks a { color: #d96510; font-size: 12px; font-weight: 600; text-decoration: none; }
        .copy { margin: 10px 0 0; color: #94a3b8; font-size: 11px; }
        @media (max-width: 900px) {
          .login { background: #fff9f3; }
          .shell { display: block; padding: 0; }
          .hero { display: none; }
          .panel {
            min-height: 100vh;
            padding: max(24px, env(safe-area-inset-top)) 16px max(24px, env(safe-area-inset-bottom));
          }
          .card { border: 0; background: transparent; box-shadow: none; }
          .plansGrid { grid-template-columns: 1fr; }
        }
      `}</style>
    </main>
  );
}








// // // "use client";

// // // import { useEffect, useRef, useState, type FormEvent } from "react";
// // // import { useRouter } from "next/navigation";
// // // import {
// // //   onAuthStateChanged,
// // //   RecaptchaVerifier,
// // //   signInWithPhoneNumber,
// // // } from "firebase/auth";
// // // import { auth } from "@/lib/firebase/config";
// // // import {
// // //   findOwnedApplications,
// // //   getRouteForApplication,
// // //   pickPrimaryApplication,
// // //   rememberApplication,
// // // } from "@/lib/onboarding/flow";

// // // type AuthIntent = "signin" | "signup";

// // // const LOGO_SRC = "/logo.png";
// // // const WORDMARK_SRC = "/logo-wordmark.png";

// // // function getFirebaseErrorCode(error: unknown): string {
// // //   if (
// // //     typeof error === "object" &&
// // //     error !== null &&
// // //     "code" in error &&
// // //     typeof error.code === "string"
// // //   ) {
// // //     return error.code;
// // //   }
// // //   return "unknown";
// // // }

// // // function getAuthErrorMessage(error: unknown): string {
// // //   const code = getFirebaseErrorCode(error);

// // //   switch (code) {
// // //     case "auth/invalid-phone-number":
// // //       return "Enter a valid 10-digit Indian mobile number.";
// // //     case "auth/too-many-requests":
// // //       return "Too many attempts. Please wait before trying again.";
// // //     case "auth/quota-exceeded":
// // //       return "The SMS quota has been exceeded. Try again later.";
// // //     case "auth/captcha-check-failed":
// // //     case "auth/invalid-app-credential":
// // //       return "Firebase could not verify this request. Check the authorized domain.";
// // //     case "auth/unauthorized-domain":
// // //       return "This domain is not authorized in Firebase Authentication.";
// // //     case "auth/operation-not-allowed":
// // //       return "Phone authentication is disabled in Firebase.";
// // //     case "auth/network-request-failed":
// // //       return "Network error. Check your connection and try again.";
// // //     case "auth/missing-phone-number":
// // //       return "Enter your mobile number.";
// // //     case "auth/billing-not-enabled":
// // //       return "Firebase billing is required for phone sign-in.";
// // //     case "auth/user-disabled":
// // //       return "This account has been disabled.";
// // //     case "auth/app-not-authorized":
// // //       return "This app is not authorized for Firebase Authentication. Check SHA-1/SHA-256 and package name in Firebase Console.";
// // //     case "auth/missing-client-identifier":
// // //       return "Play Integrity / reCAPTCHA verification failed for this app build. Check SHA-1/SHA-256 in Firebase Console.";
// // //     case "auth/internal-error": {
// // //       const detail =
// // //         error instanceof Error && error.message ? `: ${error.message}` : "";
// // //       return `Firebase authentication internal error${detail}`;
// // //     }
// // //     default: {
// // //       const detail =
// // //         error instanceof Error && error.message ? `: ${error.message}` : "";
// // //       return `Unable to send the OTP${detail}`;
// // //     }
// // //   }
// // // }

// // // export default function LoginPage() {
// // //   const router = useRouter();

// // //   const [phone, setPhone] = useState("");
// // //   const [intent, setIntent] = useState<AuthIntent>("signin");
// // //   const [isSending, setIsSending] = useState(false);
// // //   const [errorMessage, setErrorMessage] = useState("");
// // //   const [successMessage, setSuccessMessage] = useState("");

// // //   const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

// // //   useEffect(() => {
// // //     return onAuthStateChanged(auth, async (currentUser) => {
// // //       if (!currentUser) return;
// // //       try {
// // //         const primary = pickPrimaryApplication(
// // //           await findOwnedApplications(currentUser.uid)
// // //         );
// // //         if (!primary) return;
// // //         rememberApplication(primary.id, String(primary.data.selectedModule ?? ""));
// // //         router.replace(getRouteForApplication(primary.data));
// // //       } catch (error) {
// // //         console.error("Could not restore the vendor session.", error);
// // //       }
// // //     });
// // //   }, [router]);

// // //   function resetRecaptcha() {
// // //     const verifier = recaptchaRef.current;
// // //     recaptchaRef.current = null;

// // //     if (verifier) {
// // //       try {
// // //         verifier.clear();
// // //       } catch (error) {
// // //         console.warn("Could not clear reCAPTCHA:", error);
// // //       }
// // //     }
// // //   }

// // //   function getRecaptchaVerifier(): RecaptchaVerifier {
// // //     if (recaptchaRef.current) {
// // //       return recaptchaRef.current;
// // //     }

// // //     const verifier = new RecaptchaVerifier(auth, "login-submit-button", {
// // //       size: "invisible",
// // //       callback: () => undefined,
// // //       "expired-callback": () => {
// // //         setErrorMessage("Verification expired. Send the OTP again.");
// // //       },
// // //     });

// // //     recaptchaRef.current = verifier;
// // //     return verifier;
// // //   }

// // //   async function handleSendOtp(event: FormEvent<HTMLFormElement>) {
// // //     event.preventDefault();
// // //     setErrorMessage("");
// // //     setSuccessMessage("");

// // //     const normalizedPhone = phone.replace(/\D/g, "");

// // //     if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
// // //       setErrorMessage("Enter a valid 10-digit Indian mobile number.");
// // //       return;
// // //     }

// // //     if (isSending) return;

// // //     setIsSending(true);

// // //     try {
// // //       const fullPhoneNumber = `+91${normalizedPhone}`;

// // //       const confirmation = await signInWithPhoneNumber(
// // //         auth,
// // //         fullPhoneNumber,
// // //         getRecaptchaVerifier()
// // //       );

// // //       sessionStorage.setItem("juvendor_auth_phone", fullPhoneNumber);
// // //       sessionStorage.setItem(
// // //         "juvendor_auth_verification_id",
// // //         confirmation.verificationId
// // //       );

// // //       setSuccessMessage("OTP sent. Opening verification.");
// // //       router.push("/verify-otp");
// // //     } catch (error: unknown) {
// // //       const errorCode = getFirebaseErrorCode(error);

// // //       console.error("Failed to send JuVendor phone OTP:", {
// // //         code: errorCode,
// // //         error,
// // //       });

// // //       setErrorMessage(`${getAuthErrorMessage(error)} (${errorCode})`);
// // //       resetRecaptcha();
// // //     } finally {
// // //       setIsSending(false);
// // //     }
// // //   }

// // //   const isSignIn = intent === "signin";

// // //   return (
// // //     <main className="login">
// // //       <div className="shell">
// // //         {/* Left branding section */}
// // //         <section className="hero" aria-hidden="true">
// // //           <img src={WORDMARK_SRC} alt="" className="heroLogo" />

// // //           <h2>Partner Portal</h2>

// // //           <h3>
// // //             Grow your business
// // //             <br />
// // //             with JUOne Vendor
// // //           </h3>

// // //           <ul className="features">
// // //             <li>
// // //               <span>✓</span>
// // //               Manage your services
// // //             </li>
// // //             <li>
// // //               <span>✓</span>
// // //               Track orders &amp; payments
// // //             </li>
// // //             <li>
// // //               <span>✓</span>
// // //               Grow with real-time insights
// // //             </li>
// // //           </ul>

// // //           <svg
// // //             className="store"
// // //             viewBox="0 0 200 150"
// // //             fill="none"
// // //             xmlns="http://www.w3.org/2000/svg"
// // //           >
// // //             <path
// // //               d="M20 40h160l12 30H8l12-30Z"
// // //               fill="#fff"
// // //               fillOpacity=".25"
// // //             />
// // //             <rect
// // //               x="22"
// // //               y="70"
// // //               width="156"
// // //               height="75"
// // //               fill="#fff"
// // //               fillOpacity=".18"
// // //             />
// // //             <rect
// // //               x="40"
// // //               y="90"
// // //               width="50"
// // //               height="55"
// // //               fill="#fff"
// // //               fillOpacity=".22"
// // //             />
// // //             <rect
// // //               x="105"
// // //               y="90"
// // //               width="55"
// // //               height="35"
// // //               fill="#fff"
// // //               fillOpacity=".22"
// // //             />
// // //           </svg>
// // //         </section>

// // //         {/* Right login section */}
// // //         <section className="panel">
// // //           <div className="card">
// // //             <header className="brand">
// // //               <img
// // //                 src={LOGO_SRC}
// // //                 alt="JUOne Vendor"
// // //                 className="cardLogo"
// // //               />
// // //               <span className="brandText">Partner Portal</span>
// // //             </header>

// // //             <p className="eyebrow">
// // //               {isSignIn ? "Sign in" : "Create account"}
// // //             </p>

// // //             <h1>
// // //               {isSignIn ? "Welcome back" : "Register your business"}
// // //             </h1>

// // //             <p className="lead">
// // //               {isSignIn
// // //                 ? "Use the mobile number registered with JUOne Vendor."
// // //                 : "Verify your mobile number to start onboarding."}
// // //             </p>

// // //             <form onSubmit={handleSendOtp}>
// // //               <label htmlFor="login-phone">Mobile number</label>

// // //               <div className="phone">
// // //                 <span>+91</span>

// // //                 <input
// // //                   id="login-phone"
// // //                   name="phone"
// // //                   type="tel"
// // //                   inputMode="numeric"
// // //                   autoComplete="tel-national"
// // //                   placeholder="10-digit mobile number"
// // //                   value={phone}
// // //                   maxLength={10}
// // //                   required
// // //                   disabled={isSending}
// // //                   onChange={(event) => {
// // //                     setPhone(
// // //                       event.target.value.replace(/\D/g, "").slice(0, 10)
// // //                     );
// // //                     setErrorMessage("");
// // //                     setSuccessMessage("");
// // //                   }}
// // //                 />
// // //               </div>

// // //               {errorMessage ? (
// // //                 <p className="message error" role="alert">
// // //                   {errorMessage}
// // //                 </p>
// // //               ) : null}

// // //               {successMessage ? (
// // //                 <p className="message success" role="status">
// // //                   {successMessage}
// // //                 </p>
// // //               ) : null}

// // //               <button
// // //                 id="login-submit-button"
// // //                 type="submit"
// // //                 disabled={isSending}
// // //               >
// // //                 {isSending
// // //                   ? "Sending OTP..."
// // //                   : isSignIn
// // //                     ? "Continue"
// // //                     : "Create account"}
// // //               </button>
// // //             </form>

// // //             <p className="switch">
// // //               {isSignIn ? "New partner?" : "Already registered?"}{" "}
// // //               <button
// // //                 type="button"
// // //                 disabled={isSending}
// // //                 onClick={() => {
// // //                   setIntent(isSignIn ? "signup" : "signin");
// // //                   setErrorMessage("");
// // //                   setSuccessMessage("");
// // //                 }}
// // //               >
// // //                 {isSignIn ? "Create an account" : "Sign in"}
// // //               </button>
// // //             </p>
// // //           </div>
// // //         </section>
// // //       </div>

// // //       <style jsx>{`
// // //         .login {
// // //           position: fixed;
// // //           inset: 0;
// // //           z-index: 100;
// // //           overflow-y: auto;
// // //           color: #07152d;
// // //           font-family: Inter, Poppins, Arial, Helvetica, sans-serif;
// // //           background:
// // //             radial-gradient(
// // //               circle at 5% 8%,
// // //               rgba(244, 119, 25, 0.45),
// // //               transparent 32%
// // //             ),
// // //             radial-gradient(
// // //               circle at 95% 95%,
// // //               rgba(10, 92, 255, 0.4),
// // //               transparent 40%
// // //             ),
// // //             #07152d;
// // //         }

// // //         .shell {
// // //           position: relative;
// // //           z-index: 1;
// // //           display: grid;
// // //           grid-template-columns: minmax(0, 480px) minmax(380px, 440px);
// // //           justify-content: center;
// // //           align-items: center;
// // //           column-gap: clamp(32px, 5vw, 80px);
// // //           max-width: 1240px;
// // //           min-height: 100vh;
// // //           margin: 0 auto;
// // //           padding: 0 clamp(20px, 4vw, 48px);
// // //         }

// // //         .hero {
// // //           position: relative;
// // //           display: flex;
// // //           flex-direction: column;
// // //           justify-content: center;
// // //           align-self: stretch;
// // //           padding: 48px 0 150px;
// // //           color: #ffffff;
// // //         }

// // //         .heroLogo {
// // //           display: block;
// // //           width: min(330px, 80%);
// // //           height: auto;
// // //           margin-bottom: 40px;
// // //         }

// // //         .hero h2 {
// // //           margin: 0 0 20px;
// // //           font-size: 32px;
// // //           font-weight: 800;
// // //         }

// // //         .hero h3 {
// // //           margin: 0 0 28px;
// // //           color: #e8eef8;
// // //           font-size: 24px;
// // //           font-weight: 500;
// // //           line-height: 1.4;
// // //         }

// // //         .features {
// // //           display: flex;
// // //           flex-direction: column;
// // //           gap: 16px;
// // //           margin: 0;
// // //           padding: 0;
// // //           list-style: none;
// // //         }

// // //         .features li {
// // //           display: flex;
// // //           align-items: center;
// // //           gap: 12px;
// // //           color: #e8eef8;
// // //           font-size: 15px;
// // //         }

// // //         .features li span {
// // //           display: grid;
// // //           width: 24px;
// // //           height: 24px;
// // //           flex: 0 0 24px;
// // //           place-items: center;
// // //           border-radius: 50%;
// // //           background: #f47719;
// // //           color: #ffffff;
// // //           font-size: 13px;
// // //           font-weight: 800;
// // //         }

// // //         .store {
// // //           position: absolute;
// // //           right: 0;
// // //           bottom: 24px;
// // //           width: 190px;
// // //           opacity: 0.8;
// // //         }

// // //         .panel {
// // //           display: grid;
// // //           place-items: center;
// // //           padding: 24px 0;
// // //         }

// // //         .card {
// // //           width: 100%;
// // //           max-width: 440px;
// // //           padding: 28px 26px 24px;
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
// // //           margin: 0 0 8px;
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

// // //         label {
// // //           display: block;
// // //           margin-bottom: 8px;
// // //           font-size: 13px;
// // //           font-weight: 700;
// // //         }

// // //         .phone {
// // //           display: flex;
// // //           overflow: hidden;
// // //           border: 1px solid #e2e8f0;
// // //           border-radius: 12px;
// // //           background: #ffffff;
// // //         }

// // //         .phone:focus-within {
// // //           border-color: #f47719;
// // //           box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.18);
// // //         }

// // //         .phone span {
// // //           display: grid;
// // //           place-items: center;
// // //           padding: 0 14px;
// // //           border-right: 1px solid #e2e8f0;
// // //           background: #f8fafc;
// // //           color: #07152d;
// // //           font-size: 15px;
// // //           font-weight: 700;
// // //         }

// // //         input {
// // //           width: 100%;
// // //           min-width: 0;
// // //           padding: 14px 12px;
// // //           border: 0;
// // //           outline: none;
// // //           color: #07152d;
// // //           font: inherit;
// // //           font-size: 16px;
// // //         }

// // //         .message {
// // //           margin: 12px 0 0;
// // //           padding: 10px 12px;
// // //           border-radius: 8px;
// // //           font-size: 13px;
// // //           line-height: 1.45;
// // //         }

// // //         .error {
// // //           background: #fef2f2;
// // //           color: #b91c1c;
// // //         }

// // //         .success {
// // //           background: #f0fdf4;
// // //           color: #166534;
// // //         }

// // //         form button {
// // //           width: 100%;
// // //           min-height: 50px;
// // //           margin-top: 16px;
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

// // //         form button:disabled {
// // //           opacity: 0.6;
// // //           cursor: not-allowed;
// // //         }

// // //         .switch {
// // //           margin: 16px 0 0;
// // //           color: #64748b;
// // //           font-size: 13px;
// // //           text-align: center;
// // //         }

// // //         .switch button {
// // //           padding: 0;
// // //           border: 0;
// // //           background: transparent;
// // //           color: #d96510;
// // //           font: inherit;
// // //           font-weight: 700;
// // //           cursor: pointer;
// // //         }

// // //         @media (max-width: 900px) {
// // //           .login {
// // //             background: #fff9f3;
// // //           }

// // //           .shell {
// // //             display: block;
// // //             max-width: none;
// // //             padding: 0;
// // //           }

// // //           .hero {
// // //             display: none;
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

// // import { useEffect, useRef, useState, type FormEvent } from "react";
// // import { useRouter } from "next/navigation";
// // import {
// //   onAuthStateChanged,
// //   RecaptchaVerifier,
// //   signInWithPhoneNumber,
// // } from "firebase/auth";
// // import { auth } from "@/lib/firebase/config";
// // import {
// //   findOwnedApplications,
// //   getRouteForApplication,
// //   pickPrimaryApplication,
// //   rememberApplication,
// // } from "@/lib/onboarding/flow";

// // type AuthIntent = "signin" | "signup";

// // const LOGO_SRC = "/logo.png";
// // const WORDMARK_SRC = "/logo-wordmark.png";

// // const LEGAL_LINKS = [
// //   { label: "About Us", href: "https://juone.in/about-us" },
// //   { label: "Contact Us", href: "https://juone.in/contact-us" },
// //   { label: "Privacy Policy", href: "https://juone.in/privacy-policy" },
// //   {
// //     label: "Terms & Conditions",
// //     href: "https://juone.in/terms-and-conditions",
// //   },
// //   { label: "Refund Policy", href: "https://juone.in/refund" },
// // ];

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
// //       return "The SMS quota has been exceeded. Try again later.";
// //     case "auth/captcha-check-failed":
// //     case "auth/invalid-app-credential":
// //       return "Firebase could not verify this request. Check the authorized domain.";
// //     case "auth/unauthorized-domain":
// //       return "This domain is not authorized in Firebase Authentication.";
// //     case "auth/operation-not-allowed":
// //       return "Phone authentication is disabled in Firebase.";
// //     case "auth/network-request-failed":
// //       return "Network error. Check your connection and try again.";
// //     case "auth/missing-phone-number":
// //       return "Enter your mobile number.";
// //     case "auth/billing-not-enabled":
// //       return "Firebase billing is required for phone sign-in.";
// //     case "auth/user-disabled":
// //       return "This account has been disabled.";
// //     case "auth/app-not-authorized":
// //       return "This app is not authorized for Firebase Authentication. Check SHA-1/SHA-256 and package name in Firebase Console.";
// //     case "auth/missing-client-identifier":
// //       return "Play Integrity / reCAPTCHA verification failed for this app build. Check SHA-1/SHA-256 in Firebase Console.";
// //     case "auth/internal-error": {
// //       const detail =
// //         error instanceof Error && error.message ? `: ${error.message}` : "";
// //       return `Firebase authentication internal error${detail}`;
// //     }
// //     default: {
// //       const detail =
// //         error instanceof Error && error.message ? `: ${error.message}` : "";
// //       return `Unable to send the OTP${detail}`;
// //     }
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

// //   useEffect(() => {
// //     return onAuthStateChanged(auth, async (currentUser) => {
// //       if (!currentUser) return;
// //       try {
// //         const primary = pickPrimaryApplication(
// //           await findOwnedApplications(currentUser.uid)
// //         );
// //         if (!primary) return;
// //         rememberApplication(
// //           primary.id,
// //           String(primary.data.selectedModule ?? "")
// //         );
// //         router.replace(getRouteForApplication(primary.data));
// //       } catch (error) {
// //         console.error("Could not restore the vendor session.", error);
// //       }
// //     });
// //   }, [router]);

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

// //     const verifier = new RecaptchaVerifier(auth, "login-submit-button", {
// //       size: "invisible",
// //       callback: () => undefined,
// //       "expired-callback": () => {
// //         setErrorMessage("Verification expired. Send the OTP again.");
// //       },
// //     });

// //     recaptchaRef.current = verifier;
// //     return verifier;
// //   }

// //   async function handleSendOtp(event: FormEvent<HTMLFormElement>) {
// //     event.preventDefault();
// //     setErrorMessage("");
// //     setSuccessMessage("");

// //     const normalizedPhone = phone.replace(/\D/g, "");

// //     if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
// //       setErrorMessage("Enter a valid 10-digit Indian mobile number.");
// //       return;
// //     }

// //     if (isSending) return;

// //     setIsSending(true);

// //     try {
// //       const fullPhoneNumber = `+91${normalizedPhone}`;

// //       const confirmation = await signInWithPhoneNumber(
// //         auth,
// //         fullPhoneNumber,
// //         getRecaptchaVerifier()
// //       );

// //       sessionStorage.setItem("juvendor_auth_phone", fullPhoneNumber);
// //       sessionStorage.setItem(
// //         "juvendor_auth_verification_id",
// //         confirmation.verificationId
// //       );

// //       setSuccessMessage("OTP sent. Opening verification.");
// //       router.push("/verify-otp");
// //     } catch (error: unknown) {
// //       const errorCode = getFirebaseErrorCode(error);

// //       console.error("Failed to send JuVendor phone OTP:", {
// //         code: errorCode,
// //         error,
// //       });

// //       setErrorMessage(`${getAuthErrorMessage(error)} (${errorCode})`);
// //       resetRecaptcha();
// //     } finally {
// //       setIsSending(false);
// //     }
// //   }

// //   const isSignIn = intent === "signin";

// //   return (
// //     <main className="login">
// //       <div className="shell">
// //         {/* Left branding section */}
// //         <section className="hero" aria-hidden="true">
// //           <img src={WORDMARK_SRC} alt="" className="heroLogo" />

// //           <h2>Partner Portal</h2>

// //           <h3>
// //             Grow your business
// //             <br />
// //             with JUOne Vendor
// //           </h3>

// //           <ul className="features">
// //             <li>
// //               <span>✓</span>
// //               Manage your services
// //             </li>
// //             <li>
// //               <span>✓</span>
// //               Track orders &amp; payments
// //             </li>
// //             <li>
// //               <span>✓</span>
// //               Grow with real-time insights
// //             </li>
// //           </ul>

// //           <svg
// //             className="store"
// //             viewBox="0 0 200 150"
// //             fill="none"
// //             xmlns="http://www.w3.org/2000/svg"
// //           >
// //             <path
// //               d="M20 40h160l12 30H8l12-30Z"
// //               fill="#fff"
// //               fillOpacity=".25"
// //             />
// //             <rect
// //               x="22"
// //               y="70"
// //               width="156"
// //               height="75"
// //               fill="#fff"
// //               fillOpacity=".18"
// //             />
// //             <rect
// //               x="40"
// //               y="90"
// //               width="50"
// //               height="55"
// //               fill="#fff"
// //               fillOpacity=".22"
// //             />
// //             <rect
// //               x="105"
// //               y="90"
// //               width="55"
// //               height="35"
// //               fill="#fff"
// //               fillOpacity=".22"
// //             />
// //           </svg>
// //         </section>

// //         {/* Right login section */}
// //         <section className="panel">
// //           <div className="card">
// //             <header className="brand">
// //               <img
// //                 src={LOGO_SRC}
// //                 alt="JUOne Vendor"
// //                 className="cardLogo"
// //               />
// //               <span className="brandText">Partner Portal</span>
// //             </header>

// //             <p className="eyebrow">
// //               {isSignIn ? "Sign in" : "Create account"}
// //             </p>

// //             <h1>
// //               {isSignIn ? "Welcome back" : "Register your business"}
// //             </h1>

// //             <p className="lead">
// //               {isSignIn
// //                 ? "Use the mobile number registered with JUOne Vendor."
// //                 : "Verify your mobile number to start onboarding."}
// //             </p>

// //             <form onSubmit={handleSendOtp}>
// //               <label htmlFor="login-phone">Mobile number</label>

// //               <div className="phone">
// //                 <span>+91</span>

// //                 <input
// //                   id="login-phone"
// //                   name="phone"
// //                   type="tel"
// //                   inputMode="numeric"
// //                   autoComplete="tel-national"
// //                   placeholder="10-digit mobile number"
// //                   value={phone}
// //                   maxLength={10}
// //                   required
// //                   disabled={isSending}
// //                   onChange={(event) => {
// //                     setPhone(
// //                       event.target.value.replace(/\D/g, "").slice(0, 10)
// //                     );
// //                     setErrorMessage("");
// //                     setSuccessMessage("");
// //                   }}
// //                 />
// //               </div>

// //               {errorMessage ? (
// //                 <p className="message error" role="alert">
// //                   {errorMessage}
// //                 </p>
// //               ) : null}

// //               {successMessage ? (
// //                 <p className="message success" role="status">
// //                   {successMessage}
// //                 </p>
// //               ) : null}

// //               <button
// //                 id="login-submit-button"
// //                 type="submit"
// //                 disabled={isSending}
// //               >
// //                 {isSending
// //                   ? "Sending OTP..."
// //                   : isSignIn
// //                     ? "Continue"
// //                     : "Create account"}
// //               </button>
// //             </form>

// //             <p className="switch">
// //               {isSignIn ? "New partner?" : "Already registered?"}{" "}
// //               <button
// //                 type="button"
// //                 disabled={isSending}
// //                 onClick={() => {
// //                   setIntent(isSignIn ? "signup" : "signin");
// //                   setErrorMessage("");
// //                   setSuccessMessage("");
// //                 }}
// //               >
// //                 {isSignIn ? "Create an account" : "Sign in"}
// //               </button>
// //             </p>

// //             <footer className="legalFooter" aria-label="Policies and support">
// //               {LEGAL_LINKS.map((link) => (
// //                 <a
// //                   key={link.href}
// //                   href={link.href}
// //                   target="_blank"
// //                   rel="noopener noreferrer"
// //                 >
// //                   {link.label}
// //                 </a>
// //               ))}
// //             </footer>
// //           </div>
// //         </section>
// //       </div>

// //       <style jsx>{`
// //         .login {
// //           position: fixed;
// //           inset: 0;
// //           z-index: 100;
// //           overflow-y: auto;
// //           color: #07152d;
// //           font-family: Inter, Poppins, Arial, Helvetica, sans-serif;
// //           background:
// //             radial-gradient(
// //               circle at 5% 8%,
// //               rgba(244, 119, 25, 0.45),
// //               transparent 32%
// //             ),
// //             radial-gradient(
// //               circle at 95% 95%,
// //               rgba(10, 92, 255, 0.4),
// //               transparent 40%
// //             ),
// //             #07152d;
// //         }

// //         .shell {
// //           position: relative;
// //           z-index: 1;
// //           display: grid;
// //           grid-template-columns: minmax(0, 480px) minmax(380px, 440px);
// //           justify-content: center;
// //           align-items: center;
// //           column-gap: clamp(32px, 5vw, 80px);
// //           max-width: 1240px;
// //           min-height: 100vh;
// //           margin: 0 auto;
// //           padding: 0 clamp(20px, 4vw, 48px);
// //         }

// //         .hero {
// //           position: relative;
// //           display: flex;
// //           flex-direction: column;
// //           justify-content: center;
// //           align-self: stretch;
// //           padding: 48px 0 150px;
// //           color: #ffffff;
// //         }

// //         .heroLogo {
// //           display: block;
// //           width: min(330px, 80%);
// //           height: auto;
// //           margin-bottom: 40px;
// //         }

// //         .hero h2 {
// //           margin: 0 0 20px;
// //           font-size: 32px;
// //           font-weight: 800;
// //         }

// //         .hero h3 {
// //           margin: 0 0 28px;
// //           color: #e8eef8;
// //           font-size: 24px;
// //           font-weight: 500;
// //           line-height: 1.4;
// //         }

// //         .features {
// //           display: flex;
// //           flex-direction: column;
// //           gap: 16px;
// //           margin: 0;
// //           padding: 0;
// //           list-style: none;
// //         }

// //         .features li {
// //           display: flex;
// //           align-items: center;
// //           gap: 12px;
// //           color: #e8eef8;
// //           font-size: 15px;
// //         }

// //         .features li span {
// //           display: grid;
// //           width: 24px;
// //           height: 24px;
// //           flex: 0 0 24px;
// //           place-items: center;
// //           border-radius: 50%;
// //           background: #f47719;
// //           color: #ffffff;
// //           font-size: 13px;
// //           font-weight: 800;
// //         }

// //         .store {
// //           position: absolute;
// //           right: 0;
// //           bottom: 24px;
// //           width: 190px;
// //           opacity: 0.8;
// //         }

// //         .panel {
// //           display: grid;
// //           place-items: center;
// //           padding: 24px 0;
// //         }

// //         .card {
// //           width: 100%;
// //           max-width: 440px;
// //           padding: 28px 26px 22px;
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

// //         .brandText {
// //           color: #07152d;
// //           font-size: 15px;
// //           font-weight: 600;
// //         }

// //         .eyebrow {
// //           display: inline-block;
// //           margin: 0 0 8px;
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

// //         h1 {
// //           margin: 0;
// //           font-size: 28px;
// //           font-weight: 800;
// //           line-height: 1.2;
// //           letter-spacing: -0.02em;
// //         }

// //         .lead {
// //           margin: 8px 0 22px;
// //           color: #64748b;
// //           font-size: 14px;
// //           line-height: 1.5;
// //         }

// //         label {
// //           display: block;
// //           margin-bottom: 8px;
// //           font-size: 13px;
// //           font-weight: 700;
// //         }

// //         .phone {
// //           display: flex;
// //           overflow: hidden;
// //           border: 1px solid #e2e8f0;
// //           border-radius: 12px;
// //           background: #ffffff;
// //         }

// //         .phone:focus-within {
// //           border-color: #f47719;
// //           box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.18);
// //         }

// //         .phone span {
// //           display: grid;
// //           place-items: center;
// //           padding: 0 14px;
// //           border-right: 1px solid #e2e8f0;
// //           background: #f8fafc;
// //           color: #07152d;
// //           font-size: 15px;
// //           font-weight: 700;
// //         }

// //         input {
// //           width: 100%;
// //           min-width: 0;
// //           padding: 14px 12px;
// //           border: 0;
// //           outline: none;
// //           color: #07152d;
// //           font: inherit;
// //           font-size: 16px;
// //         }

// //         .message {
// //           margin: 12px 0 0;
// //           padding: 10px 12px;
// //           border-radius: 8px;
// //           font-size: 13px;
// //           line-height: 1.45;
// //         }

// //         .error {
// //           background: #fef2f2;
// //           color: #b91c1c;
// //         }

// //         .success {
// //           background: #f0fdf4;
// //           color: #166534;
// //         }

// //         form button {
// //           width: 100%;
// //           min-height: 50px;
// //           margin-top: 16px;
// //           padding: 13px 16px;
// //           border: 0;
// //           border-radius: 12px;
// //           background: linear-gradient(135deg, #ff8a00, #f4601a);
// //           color: #ffffff;
// //           font: inherit;
// //           font-size: 15px;
// //           font-weight: 700;
// //           cursor: pointer;
// //           box-shadow: 0 8px 18px rgba(244, 119, 25, 0.3);
// //         }

// //         form button:disabled {
// //           opacity: 0.6;
// //           cursor: not-allowed;
// //         }

// //         .switch {
// //           margin: 16px 0 0;
// //           color: #64748b;
// //           font-size: 13px;
// //           text-align: center;
// //         }

// //         .switch button {
// //           padding: 0;
// //           border: 0;
// //           background: transparent;
// //           color: #d96510;
// //           font: inherit;
// //           font-weight: 700;
// //           cursor: pointer;
// //         }

// //         .legalFooter {
// //           display: flex;
// //           flex-wrap: wrap;
// //           justify-content: center;
// //           align-items: center;
// //           gap: 6px 14px;
// //           margin-top: 20px;
// //           padding-top: 16px;
// //           border-top: 1px solid #f1f5f9;
// //         }

// //         .legalFooter a {
// //           color: #d96510;
// //           font-size: 12px;
// //           font-weight: 600;
// //           text-decoration: none;
// //           transition: color 0.2s ease;
// //         }

// //         .legalFooter a:hover {
// //           color: #f4601a;
// //           text-decoration: underline;
// //         }

// //         @media (max-width: 900px) {
// //           .login {
// //             background: #fff9f3;
// //           }

// //           .shell {
// //             display: block;
// //             max-width: none;
// //             padding: 0;
// //           }

// //           .hero {
// //             display: none;
// //           }

// //           .panel {
// //             align-items: start;
// //             min-height: 100vh;
// //             padding: max(24px, env(safe-area-inset-top)) 16px
// //               max(24px, env(safe-area-inset-bottom));
// //           }

// //           .card {
// //             max-width: 480px;
// //             padding: 8px 4px 16px;
// //             border: 0;
// //             background: transparent;
// //             box-shadow: none;
// //           }

// //           .cardLogo {
// //             width: 76px;
// //             height: 76px;
// //           }

// //           h1 {
// //             font-size: 26px;
// //           }

// //           .legalFooter {
// //             border-top-color: #f1e3d6;
// //           }
// //         }
// //       `}</style>
// //     </main>
// //   );
// // }






















// "use client";

// import { useEffect, useRef, useState, type FormEvent } from "react";
// import { useRouter } from "next/navigation";
// import {
//   onAuthStateChanged,
//   RecaptchaVerifier,
//   signInWithPhoneNumber,
// } from "firebase/auth";
// import { auth } from "@/lib/firebase/config";
// import {
//   findOwnedApplications,
//   getRouteForApplication,
//   pickPrimaryApplication,
//   rememberApplication,
// } from "@/lib/onboarding/flow";

// type AuthIntent = "signin" | "signup";
// type CardTab = "auth" | "plans";

// interface OnboardingPlan {
//   id: string;
//   name: string;
//   tag: string;
//   fee: string;
// }

// const LOGO_SRC = "/logo.png";
// const WORDMARK_SRC = "/logo-wordmark.png";

// const VENDOR_PLANS: OnboardingPlan[] = [
//   { id: "jucart-food", name: "JuCart Food", tag: "Restaurants & kitchens", fee: "₹999" },
//   { id: "jucart-mart", name: "JuCart Mart", tag: "Groceries & daily essentials", fee: "₹999" },
//   { id: "jucart-pharmacy", name: "JuCart Pharmacy", tag: "Medicines & health", fee: "₹999" },
//   { id: "juhomeservices", name: "JuHomeServices", tag: "Home repairs & care", fee: "₹999" },
//   { id: "justay", name: "JuStay", tag: "Hotels & stays", fee: "₹999" },
//   { id: "jushopping", name: "JuShopping", tag: "Retail marketplace", fee: "₹999" },
// ];

// const LEGAL_LINKS = [
//   { label: "About Us", href: "https://juone.in/about-us" },
//   { label: "Contact Us", href: "https://juone.in/contact-us" },
//   { label: "Privacy Policy", href: "https://juone.in/privacy-policy" },
//   { label: "Terms & Conditions", href: "https://juone.in/terms-and-conditions" },
//   { label: "Refund Policy", href: "https://juone.in/refund" },
// ];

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
//       return "This app is not authorized for Firebase Authentication. Check SHA-1/SHA-256 and package name in Firebase Console.";
//     case "auth/missing-client-identifier":
//       return "Play Integrity / reCAPTCHA verification failed for this app build. Check SHA-1/SHA-256 in Firebase Console.";
//     case "auth/internal-error": {
//       const detail =
//         error instanceof Error && error.message ? `: ${error.message}` : "";
//       return `Firebase authentication internal error${detail}`;
//     }
//     default: {
//       const detail =
//         error instanceof Error && error.message ? `: ${error.message}` : "";
//       return `Unable to send the OTP${detail}`;
//     }
//   }
// }

// export default function LoginPage() {
//   const router = useRouter();

//   const [phone, setPhone] = useState("");
//   const [intent, setIntent] = useState<AuthIntent>("signin");
//   const [activeTab, setActiveTab] = useState<CardTab>("auth");
//   const [selectedPlanId, setSelectedPlanId] = useState<string>(VENDOR_PLANS[0].id);
//   const [isSending, setIsSending] = useState(false);
//   const [errorMessage, setErrorMessage] = useState("");
//   const [successMessage, setSuccessMessage] = useState("");

//   const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

//   useEffect(() => {
//     return onAuthStateChanged(auth, async (currentUser) => {
//       if (!currentUser) return;
//       try {
//         const primary = pickPrimaryApplication(
//           await findOwnedApplications(currentUser.uid)
//         );
//         if (!primary) return;
//         rememberApplication(primary.id, String(primary.data.selectedModule ?? ""));
//         router.replace(getRouteForApplication(primary.data));
//       } catch (error) {
//         console.error("Could not restore the vendor session.", error);
//       }
//     });
//   }, [router]);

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
//         getRecaptchaVerifier()
//       );

//       sessionStorage.setItem("juvendor_auth_phone", fullPhoneNumber);
//       sessionStorage.setItem(
//         "juvendor_auth_verification_id",
//         confirmation.verificationId
//       );
//       sessionStorage.setItem("juvendor_selected_plan", selectedPlanId);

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
//   const selectedPlan =
//     VENDOR_PLANS.find((plan) => plan.id === selectedPlanId) ?? VENDOR_PLANS[0];

//   return (
//     <main className="login">
//       <div className="shell">
//         {/* Left branding section */}
//         <section className="hero" aria-hidden="true">
//           <img src={WORDMARK_SRC} alt="" className="heroLogo" />

//           <h2>Partner Portal</h2>

//           <h3>
//             Grow your business
//             <br />
//             with JUOne Vendor
//           </h3>

//           <ul className="features">
//             <li>
//               <span>✓</span>
//               Manage your services
//             </li>
//             <li>
//               <span>✓</span>
//               Track orders &amp; payments
//             </li>
//             <li>
//               <span>✓</span>
//               Grow with real-time insights
//             </li>
//           </ul>

//           <svg
//             className="store"
//             viewBox="0 0 200 150"
//             fill="none"
//             xmlns="http://www.w3.org/2000/svg"
//           >
//             <path
//               d="M20 40h160l12 30H8l12-30Z"
//               fill="#fff"
//               fillOpacity=".25"
//             />
//             <rect
//               x="22"
//               y="70"
//               width="156"
//               height="75"
//               fill="#fff"
//               fillOpacity=".18"
//             />
//             <rect
//               x="40"
//               y="90"
//               width="50"
//               height="55"
//               fill="#fff"
//               fillOpacity=".22"
//             />
//             <rect
//               x="105"
//               y="90"
//               width="55"
//               height="35"
//               fill="#fff"
//               fillOpacity=".22"
//             />
//           </svg>
//         </section>

//         {/* Right login card */}
//         <section className="panel">
//           <div className="card">
//             <header className="brand">
//               <img src={LOGO_SRC} alt="JUOne Vendor" className="cardLogo" />
//               <span className="brandText">Partner Portal</span>
//             </header>

//             {/* Sign In & Plans side-by-side tabs */}
//             <div className="tabRow" role="tablist" aria-label="Portal tabs">
//               <button
//                 type="button"
//                 role="tab"
//                 aria-selected={activeTab === "auth"}
//                 className={`tabPill${activeTab === "auth" ? " active" : ""}`}
//                 onClick={() => {
//                   setActiveTab("auth");
//                   setErrorMessage("");
//                 }}
//               >
//                 {isSignIn ? "Sign in" : "Create account"}
//               </button>

//               <button
//                 type="button"
//                 role="tab"
//                 aria-selected={activeTab === "plans"}
//                 className={`tabPill${activeTab === "plans" ? " active" : ""}`}
//                 onClick={() => {
//                   setActiveTab("plans");
//                   setErrorMessage("");
//                 }}
//               >
//                 Plans · ₹999
//               </button>
//             </div>

//             {activeTab === "auth" ? (
//               <>
//                 <h1>{isSignIn ? "Welcome back" : "Register your business"}</h1>

//                 <p className="lead">
//                   {isSignIn
//                     ? "Use the mobile number registered with JUOne Vendor."
//                     : `Verify your mobile number to onboard on ${selectedPlan.name} (${selectedPlan.fee}).`}
//                 </p>

//                 <form onSubmit={handleSendOtp}>
//                   <label htmlFor="login-phone">Mobile number</label>

//                   <div className="phone">
//                     <span>+91</span>

//                     <input
//                       id="login-phone"
//                       name="phone"
//                       type="tel"
//                       inputMode="numeric"
//                       autoComplete="tel-national"
//                       placeholder="10-digit mobile number"
//                       value={phone}
//                       maxLength={10}
//                       required
//                       disabled={isSending}
//                       onChange={(event) => {
//                         setPhone(event.target.value.replace(/\D/g, "").slice(0, 10));
//                         setErrorMessage("");
//                         setSuccessMessage("");
//                       }}
//                     />
//                   </div>

//                   {errorMessage ? (
//                     <p className="message error" role="alert">
//                       {errorMessage}
//                     </p>
//                   ) : null}

//                   {successMessage ? (
//                     <p className="message success" role="status">
//                       {successMessage}
//                     </p>
//                   ) : null}

//                   <button id="login-submit-button" type="submit" disabled={isSending}>
//                     {isSending
//                       ? "Sending OTP..."
//                       : isSignIn
//                         ? "Continue"
//                         : `Create account (${selectedPlan.fee})`}
//                   </button>
//                 </form>

//                 <p className="switch">
//                   {isSignIn ? "New partner?" : "Already registered?"}{" "}
//                   <button
//                     type="button"
//                     disabled={isSending}
//                     onClick={() => {
//                       setIntent(isSignIn ? "signup" : "signin");
//                       setErrorMessage("");
//                       setSuccessMessage("");
//                     }}
//                   >
//                     {isSignIn ? "Create an account" : "Sign in"}
//                   </button>
//                 </p>
//               </>
//             ) : (
//               <>
//                 <h1>Onboarding plans</h1>

//                 <p className="lead">
//                   One-time ₹999 joining fee per category. Select a plan to continue.
//                 </p>

//                 <div className="plansGrid">
//                   {VENDOR_PLANS.map((plan) => {
//                     const active = plan.id === selectedPlanId;
//                     return (
//                       <button
//                         key={plan.id}
//                         type="button"
//                         className={`planItem${active ? " active" : ""}`}
//                         onClick={() => {
//                           setSelectedPlanId(plan.id);
//                           setIntent("signup");
//                           setActiveTab("auth");
//                         }}
//                       >
//                         <div>
//                           <strong>{plan.name}</strong>
//                           <small>{plan.tag}</small>
//                         </div>
//                         <span className="planFee">{plan.fee}</span>
//                       </button>
//                     );
//                   })}
//                 </div>
//               </>
//             )}

//             <footer className="legalFooter" aria-label="Policies and support">
//               {LEGAL_LINKS.map((link) => (
//                 <a
//                   key={link.href}
//                   href={link.href}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                 >
//                   {link.label}
//                 </a>
//               ))}
//             </footer>
//           </div>
//         </section>
//       </div>

//       <style jsx>{`
//         .login {
//           position: fixed;
//           inset: 0;
//           z-index: 100;
//           overflow-y: auto;
//           color: #07152d;
//           font-family: Inter, Poppins, Arial, Helvetica, sans-serif;
//           background:
//             radial-gradient(
//               circle at 5% 8%,
//               rgba(244, 119, 25, 0.45),
//               transparent 32%
//             ),
//             radial-gradient(
//               circle at 95% 95%,
//               rgba(10, 92, 255, 0.4),
//               transparent 40%
//             ),
//             #07152d;
//         }

//         .shell {
//           position: relative;
//           z-index: 1;
//           display: grid;
//           grid-template-columns: minmax(0, 480px) minmax(380px, 440px);
//           justify-content: center;
//           align-items: center;
//           column-gap: clamp(32px, 5vw, 80px);
//           max-width: 1240px;
//           min-height: 100vh;
//           margin: 0 auto;
//           padding: 0 clamp(20px, 4vw, 48px);
//         }

//         .hero {
//           position: relative;
//           display: flex;
//           flex-direction: column;
//           justify-content: center;
//           align-self: stretch;
//           padding: 48px 0 150px;
//           color: #ffffff;
//         }

//         .heroLogo {
//           display: block;
//           width: min(330px, 80%);
//           height: auto;
//           margin-bottom: 40px;
//         }

//         .hero h2 {
//           margin: 0 0 20px;
//           font-size: 32px;
//           font-weight: 800;
//         }

//         .hero h3 {
//           margin: 0 0 28px;
//           color: #e8eef8;
//           font-size: 24px;
//           font-weight: 500;
//           line-height: 1.4;
//         }

//         .features {
//           display: flex;
//           flex-direction: column;
//           gap: 16px;
//           margin: 0;
//           padding: 0;
//           list-style: none;
//         }

//         .features li {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           color: #e8eef8;
//           font-size: 15px;
//         }

//         .features li span {
//           display: grid;
//           width: 24px;
//           height: 24px;
//           flex: 0 0 24px;
//           place-items: center;
//           border-radius: 50%;
//           background: #f47719;
//           color: #ffffff;
//           font-size: 13px;
//           font-weight: 800;
//         }

//         .store {
//           position: absolute;
//           right: 0;
//           bottom: 24px;
//           width: 190px;
//           opacity: 0.8;
//         }

//         .panel {
//           display: grid;
//           place-items: center;
//           padding: 24px 0;
//         }

//         .card {
//           width: 100%;
//           max-width: 440px;
//           padding: 28px 26px 22px;
//           border: 1px solid #efe7df;
//           border-radius: 20px;
//           background: #ffffff;
//           box-shadow: 0 16px 40px rgba(7, 21, 45, 0.08);
//         }

//         .brand {
//           display: flex;
//           flex-direction: column;
//           align-items: center;
//           gap: 8px;
//           margin-bottom: 20px;
//         }

//         .cardLogo {
//           display: block;
//           width: 80px;
//           height: 80px;
//           border-radius: 20px;
//           object-fit: cover;
//           box-shadow: 0 8px 20px rgba(7, 21, 45, 0.2);
//         }

//         .brandText {
//           color: #07152d;
//           font-size: 15px;
//           font-weight: 600;
//         }

//         .tabRow {
//           display: flex;
//           align-items: center;
//           gap: 8px;
//           margin: 0 0 14px;
//         }

//         .tabPill {
//           display: inline-block;
//           padding: 5px 13px;
//           border: 1px solid #e2e8f0;
//           border-radius: 999px;
//           background: #f8fafc;
//           color: #64748b;
//           font: inherit;
//           font-size: 12px;
//           font-weight: 700;
//           letter-spacing: 0.04em;
//           text-transform: uppercase;
//           cursor: pointer;
//           transition: all 0.15s ease;
//         }

//         .tabPill:hover {
//           border-color: #fcd9b8;
//           color: #d96510;
//         }

//         .tabPill.active {
//           border-color: #fcd9b8;
//           background: #fff1e6;
//           color: #d96510;
//         }

//         h1 {
//           margin: 0;
//           font-size: 27px;
//           font-weight: 800;
//           line-height: 1.2;
//           letter-spacing: -0.02em;
//         }

//         .lead {
//           margin: 8px 0 20px;
//           color: #64748b;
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
//           border: 1px solid #e2e8f0;
//           border-radius: 12px;
//           background: #ffffff;
//         }

//         .phone:focus-within {
//           border-color: #f47719;
//           box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.18);
//         }

//         .phone span {
//           display: grid;
//           place-items: center;
//           padding: 0 14px;
//           border-right: 1px solid #e2e8f0;
//           background: #f8fafc;
//           color: #07152d;
//           font-size: 15px;
//           font-weight: 700;
//         }

//         input {
//           width: 100%;
//           min-width: 0;
//           padding: 14px 12px;
//           border: 0;
//           outline: none;
//           color: #07152d;
//           font: inherit;
//           font-size: 16px;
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
//           min-height: 50px;
//           margin-top: 16px;
//           padding: 13px 16px;
//           border: 0;
//           border-radius: 12px;
//           background: linear-gradient(135deg, #ff8a00, #f4601a);
//           color: #ffffff;
//           font: inherit;
//           font-size: 15px;
//           font-weight: 700;
//           cursor: pointer;
//           box-shadow: 0 8px 18px rgba(244, 119, 25, 0.3);
//         }

//         form button:disabled {
//           opacity: 0.6;
//           cursor: not-allowed;
//         }

//         .switch {
//           margin: 16px 0 0;
//           color: #64748b;
//           font-size: 13px;
//           text-align: center;
//         }

//         .switch button {
//           padding: 0;
//           border: 0;
//           background: transparent;
//           color: #d96510;
//           font: inherit;
//           font-weight: 700;
//           cursor: pointer;
//         }

//         .plansGrid {
//           display: grid;
//           grid-template-columns: repeat(2, minmax(0, 1fr));
//           gap: 10px;
//         }

//         .planItem {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 8px;
//           padding: 10px 12px;
//           border: 1px solid #e2e8f0;
//           border-radius: 12px;
//           background: #fffaf5;
//           text-align: left;
//           cursor: pointer;
//           transition: border-color 0.15s ease, background 0.15s ease;
//         }

//         .planItem:hover {
//           border-color: #f47719;
//         }

//         .planItem.active {
//           border-color: #f47719;
//           background: #fff1e6;
//         }

//         .planItem strong {
//           display: block;
//           color: #07152d;
//           font-size: 12.5px;
//           font-weight: 700;
//           line-height: 1.2;
//         }

//         .planItem small {
//           display: block;
//           color: #64748b;
//           font-size: 11px;
//           line-height: 1.3;
//           margin-top: 2px;
//         }

//         .planFee {
//           flex: 0 0 auto;
//           padding: 4px 8px;
//           border-radius: 999px;
//           background: #d96510;
//           color: #ffffff;
//           font-size: 11.5px;
//           font-weight: 700;
//         }

//         .legalFooter {
//           display: flex;
//           flex-wrap: wrap;
//           justify-content: center;
//           align-items: center;
//           gap: 6px 14px;
//           margin-top: 20px;
//           padding-top: 16px;
//           border-top: 1px solid #f1f5f9;
//         }

//         .legalFooter a {
//           color: #d96510;
//           font-size: 12px;
//           font-weight: 600;
//           text-decoration: none;
//           transition: color 0.2s ease;
//         }

//         .legalFooter a:hover {
//           color: #f4601a;
//           text-decoration: underline;
//         }

//         @media (max-width: 900px) {
//           .login {
//             background: #fff9f3;
//           }

//           .shell {
//             display: block;
//             max-width: none;
//             padding: 0;
//           }

//           .hero {
//             display: none;
//           }

//           .panel {
//             align-items: start;
//             min-height: 100vh;
//             padding: max(24px, env(safe-area-inset-top)) 16px
//               max(24px, env(safe-area-inset-bottom));
//           }

//           .card {
//             max-width: 480px;
//             padding: 8px 4px 16px;
//             border: 0;
//             background: transparent;
//             box-shadow: none;
//           }

//           .cardLogo {
//             width: 76px;
//             height: 76px;
//           }

//           h1 {
//             font-size: 26px;
//           }

//           .plansGrid {
//             grid-template-columns: 1fr;
//           }

//           .legalFooter {
//             border-top-color: #f1e3d6;
//           }
//         }
//       `}</style>
//     </main>
//   );
// }
