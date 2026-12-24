
// "use client";

// import Link from "next/link";
// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import {
//   PhoneAuthProvider,
//   signInWithCredential,
// } from "firebase/auth";

// import { auth } from "@/lib/firebase/config";

// type AuthIntent = "signin" | "signup";

// function getVerificationErrorMessage(error: unknown): string {
//   const code =
//     typeof error === "object" &&
//     error !== null &&
//     "code" in error &&
//     typeof error.code === "string"
//       ? error.code
//       : "";

//   switch (code) {
//     case "auth/invalid-verification-code":
//       return "The OTP you entered is incorrect. Please try again.";
//     case "auth/code-expired":
//       return "Your OTP has expired. Please request a new one.";
//     case "auth/invalid-verification-id":
//       return "Your verification session has expired. Please request a new OTP.";
//     case "auth/session-expired":
//       return "Your verification session expired. Please start again.";
//     case "auth/too-many-requests":
//       return "Too many attempts. Please wait before trying again.";
//     case "auth/network-request-failed":
//       return "Network error. Check your internet connection and try again.";
//     default:
//       return "We could not verify your OTP. Please try again.";
//   }
// }

// export default function VerifyOtpPage() {
//   const router = useRouter();

//   const [otp, setOtp] = useState("");
//   const [phone, setPhone] = useState("");
//   const [intent, setIntent] = useState<AuthIntent>("signin");
//   const [isReady, setIsReady] = useState(false);
//   const [isVerifying, setIsVerifying] = useState(false);
//   const [errorMessage, setErrorMessage] = useState("");

//   useEffect(() => {
//     const savedPhone = sessionStorage.getItem("juvendor_auth_phone");
//     const savedIntent = sessionStorage.getItem("juvendor_auth_intent");
//     const savedVerificationId = sessionStorage.getItem(
//       "juvendor_auth_verification_id",
//     );

//     if (
//       !savedPhone ||
//       !savedVerificationId ||
//       (savedIntent !== "signin" && savedIntent !== "signup")
//     ) {
//       router.replace("/login");
//       return;
//     }

//     setPhone(savedPhone);
//     setIntent(savedIntent);
//     setIsReady(true);
//   }, [router]);

//   async function handleVerifyOtp(
//     event: React.FormEvent<HTMLFormElement>,
//   ) {
//     event.preventDefault();
//     setErrorMessage("");

//     if (!/^\d{6}$/.test(otp)) {
//       setErrorMessage("Enter the complete six-digit OTP.");
//       return;
//     }

//     const verificationId = sessionStorage.getItem(
//       "juvendor_auth_verification_id",
//     );

//     const savedIntent = sessionStorage.getItem("juvendor_auth_intent");

//     if (!verificationId || !savedIntent) {
//       setErrorMessage("Your verification session expired. Please start again.");
//       return;
//     }

//     setIsVerifying(true);

//     try {
//       const credential = PhoneAuthProvider.credential(
//         verificationId,
//         otp,
//       );

//       const userCredential = await signInWithCredential(auth, credential);

//       // Refresh the Firebase ID token before navigating.
//       await userCredential.user.getIdToken(true);

//       const currentIntent: AuthIntent =
//         savedIntent === "signup" ? "signup" : "signin";

//       sessionStorage.removeItem("juvendor_auth_verification_id");
//       sessionStorage.removeItem("juvendor_auth_phone");
//       sessionStorage.removeItem("juvendor_auth_intent");

//       if (currentIntent === "signup") {
//         router.replace("/onboarding/modules");
//       } else {
//         router.replace("/dashboard");
//       }
//     } catch (error) {
//       console.error("OTP verification failed.");

//       setErrorMessage(getVerificationErrorMessage(error));
//     } finally {
//       setIsVerifying(false);
//     }
//   }

//   if (!isReady) {
//     return (
//       <div className="auth-card" role="status">
//         <div className="auth-card-heading">
//           <span className="auth-card-kicker">SECURE VERIFICATION</span>
//           <h1>Preparing verification</h1>
//           <p>Please wait while we restore your verification session.</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="auth-card">
//       <div className="auth-card-heading">
//         <span className="auth-card-kicker">PHONE VERIFICATION</span>
//         <h1>Enter your OTP</h1>
//         <p>
//           Enter the six-digit verification code sent to{" "}
//           <strong>{phone}</strong>.
//         </p>
//       </div>

//       <form className="auth-form" onSubmit={handleVerifyOtp}>
//         <div className="auth-field">
//           <label htmlFor="verification-otp">Six-digit OTP</label>

//           <input
//             id="verification-otp"
//             className="auth-otp-input"
//             name="otp"
//             type="text"
//             inputMode="numeric"
//             autoComplete="one-time-code"
//             placeholder="000000"
//             value={otp}
//             onChange={(event) => {
//               setOtp(event.target.value.replace(/\D/g, "").slice(0, 6));
//               setErrorMessage("");
//             }}
//             maxLength={6}
//             pattern="[0-9]{6}"
//             required
//             aria-describedby="otp-help"
//           />

//           <p id="otp-help" className="auth-help">
//             Enter the code from your SMS. Do not share it with anyone.
//           </p>
//         </div>

//         {errorMessage && (
//           <div className="auth-error" role="alert">
//             {errorMessage}
//           </div>
//         )}

//         <button
//           className="auth-submit"
//           type="submit"
//           disabled={isVerifying || otp.length !== 6}
//         >
//           {isVerifying ? "Verifying..." : "Verify and continue"}
//           {!isVerifying && <span aria-hidden="true">→</span>}
//         </button>
//       </form>

//       <Link href={intent === "signup" ? "/register" : "/login"} className="auth-back-link">
//         <span aria-hidden="true">←</span>
//         Change mobile number
//       </Link>

//       <div className="auth-security-note">
//         <span className="auth-security-icon" aria-hidden="true">
//           ◈
//         </span>
//         <span>
//           OTP verification confirms your phone number only. Vendor
//           activation remains subject to the required onboarding steps and
//           JuERP's approval.
//         </span>
//       </div>
//     </div>
//   );
// }













"use client";

import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import { PhoneAuthProvider, signInWithCredential } from "firebase/auth";

import { auth } from "@/lib/firebase/config";
import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
import {
  findOwnedApplications,
  getRouteForApplication,
  pickPrimaryApplication,
  rememberApplication,
} from "@/lib/onboarding/flow";

const LOGO_SRC = "/logo.png";
const WORDMARK_SRC = "/logo-wordmark.png";
const OTP_LENGTH = 6;

function getVerificationErrorMessage(error: unknown): string {
  const code =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
      ? error.code
      : "";

  switch (code) {
    case "auth/invalid-verification-code":
      return "The OTP you entered is incorrect. Please try again.";
    case "auth/code-expired":
      return "Your OTP has expired. Please request a new one.";
    case "auth/invalid-verification-id":
      return "Your verification session has expired. Please request a new OTP.";
    case "auth/session-expired":
      return "Your verification session expired. Please start again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait before trying again.";
    case "auth/network-request-failed":
      return "Network error. Check your internet connection and try again.";
    default:
      return "We could not verify your OTP. Please try again.";
  }
}

export default function VerifyOtpPage() {
  const router = useRouter();

  const [digits, setDigits] = useState<string[]>(
    Array.from({ length: OTP_LENGTH }, () => ""),
  );
  const [phone, setPhone] = useState("");
  const [isReady, setIsReady] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const otp = digits.join("");

  useEffect(() => {
    const savedPhone = sessionStorage.getItem("juvendor_auth_phone");
    const savedVerificationId = sessionStorage.getItem(
      "juvendor_auth_verification_id",
    );

    if (!savedPhone || !savedVerificationId) {
      router.replace("/login");
      return;
    }

    setPhone(savedPhone);
    setIsReady(true);
  }, [router]);

  useEffect(() => {
    if (isReady) inputRefs.current[0]?.focus();
  }, [isReady]);

  function focusBox(index: number) {
    inputRefs.current[index]?.focus();
  }

  function handleBoxChange(index: number, rawValue: string) {
    const cleaned = rawValue.replace(/\D/g, "");
    setErrorMessage("");

    if (!cleaned) {
      setDigits((previous) => {
        const next = [...previous];
        next[index] = "";
        return next;
      });
      return;
    }

    setDigits((previous) => {
      const next = [...previous];
      cleaned
        .slice(0, OTP_LENGTH - index)
        .split("")
        .forEach((character, offset) => {
          next[index + offset] = character;
        });
      return next;
    });

    focusBox(Math.min(index + cleaned.length, OTP_LENGTH - 1));
  }

  function handleBoxKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      event.preventDefault();
      setDigits((previous) => {
        const next = [...previous];
        next[index - 1] = "";
        return next;
      });
      focusBox(index - 1);
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      focusBox(index - 1);
    }

    if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      event.preventDefault();
      focusBox(index + 1);
    }
  }

  function handleBoxPaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);

    if (!pasted) return;

    event.preventDefault();
    setErrorMessage("");

    const next = Array.from({ length: OTP_LENGTH }, () => "");
    pasted.split("").forEach((character, index) => {
      next[index] = character;
    });
    setDigits(next);
    focusBox(Math.min(pasted.length, OTP_LENGTH - 1));
  }

  async function handleVerifyOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (!/^\d{6}$/.test(otp)) {
      setErrorMessage("Enter the complete six-digit OTP.");
      return;
    }

    const verificationId = sessionStorage.getItem(
      "juvendor_auth_verification_id",
    );

    if (!verificationId) {
      setErrorMessage("Your verification session expired. Please start again.");
      return;
    }

    setIsVerifying(true);

    try {
      const credential = PhoneAuthProvider.credential(verificationId, otp);

      const userCredential = await signInWithCredential(auth, credential);

      await userCredential.user.getIdToken(true);

      sessionStorage.removeItem("juvendor_auth_verification_id");
      sessionStorage.removeItem("juvendor_auth_phone");
      sessionStorage.removeItem("juvendor_auth_intent");

      // Sign-in and sign-up both land in the right place:
      // an existing application resumes where it stopped,
      // a new vendor starts at module selection.
      let destination: string = ONBOARDING_ROUTES.MODULES;

      try {
        const applications = await findOwnedApplications(
          userCredential.user.uid,
        );
        const primary = pickPrimaryApplication(applications);

        if (primary) {
          rememberApplication(
            primary.id,
            String(primary.data.selectedModule ?? ""),
          );
          destination = getRouteForApplication(primary.data);
        }
      } catch (lookupError) {
        console.error("Could not load existing applications.", lookupError);
      }

      router.replace(destination);
    } catch (error) {
      console.error("OTP verification failed.");

      setErrorMessage(getVerificationErrorMessage(error));
    } finally {
      setIsVerifying(false);
    }
  }

  return (
    <main className="verify">
      <div className="shell">
        {/* ---------- LEFT: brand hero (desktop only) ---------- */}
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
              <span>✓</span> Manage your services
            </li>
            <li>
              <span>✓</span> Track orders &amp; payments
            </li>
            <li>
              <span>✓</span> Grow with real-time insights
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

        {/* ---------- RIGHT: OTP card ---------- */}
        <section className="panel">
          <div className="card">
            <header className="brand">
              <img src={LOGO_SRC} alt="JUOne Vendor" className="cardLogo" />
              <span className="brandText">Partner Portal</span>
            </header>

            {!isReady ? (
              <div role="status">
                <p className="eyebrow">Secure verification</p>
                <h1>Preparing verification</h1>
                <p className="lead">
                  Please wait while we restore your verification session.
                </p>
              </div>
            ) : (
              <>
                <p className="eyebrow">Phone verification</p>
                <h1>Enter your OTP</h1>
                <p className="lead">
                  Enter the six-digit code sent to <strong>{phone}</strong>.
                </p>

                <form onSubmit={handleVerifyOtp}>
                  <label id="otp-label">Six-digit OTP</label>

                  <div
                    className="otpRow"
                    role="group"
                    aria-labelledby="otp-label"
                  >
                    {digits.map((digit, index) => (
                      <input
                        key={index}
                        ref={(element) => {
                          inputRefs.current[index] = element;
                        }}
                        className={digit ? "otpBox filled" : "otpBox"}
                        type="text"
                        inputMode="numeric"
                        autoComplete={index === 0 ? "one-time-code" : "off"}
                        aria-label={`Digit ${index + 1}`}
                        value={digit}
                        disabled={isVerifying}
                        onChange={(event) =>
                          handleBoxChange(index, event.target.value)
                        }
                        onKeyDown={(event) => handleBoxKeyDown(index, event)}
                        onPaste={handleBoxPaste}
                        onFocus={(event) => event.target.select()}
                      />
                    ))}
                  </div>

                  <p className="help">
                    Enter the code from your SMS. Do not share it with anyone.
                  </p>

                  {errorMessage ? (
                    <p className="message error" role="alert">
                      {errorMessage}
                    </p>
                  ) : null}

                  <button
                    className="submit"
                    type="submit"
                    disabled={isVerifying || otp.length !== OTP_LENGTH}
                  >
                    {isVerifying ? "Verifying..." : "Verify and continue"}
                  </button>
                </form>

                <button
                  type="button"
                  className="back"
                  disabled={isVerifying}
                  onClick={() => router.replace("/login")}
                >
                  <span aria-hidden="true">←</span> Change mobile number
                </button>

                <p className="note">
                  OTP verification confirms your phone number only. Vendor
                  activation remains subject to the required onboarding steps
                  and JuERP&apos;s approval.
                </p>
              </>
            )}
          </div>
        </section>
      </div>

      <style jsx>{`
        /* ---------- page background (navy + orange slope) ---------- */
        .verify {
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

        .verify::after {
          content: "";
          position: fixed;
          z-index: 0;
          left: -10%;
          bottom: -90px;
          width: 120%;
          height: 190px;
          border-radius: 50% 50% 0 0;
          background: linear-gradient(135deg, #f47719, #f9a04b);
          transform: rotate(-3deg);
          pointer-events: none;
        }

        /* ---------- centered two-column layout ---------- */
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

        /* ---------- hero ---------- */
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

        .hero h2 {
          margin: 0 0 20px;
          font-size: 32px;
          font-weight: 800;
        }

        .hero h3 {
          margin: 0 0 28px;
          font-size: 24px;
          font-weight: 500;
          line-height: 1.4;
          color: #e8eef8;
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
          font-size: 15px;
          color: #e8eef8;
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

        /* ---------- OTP card ---------- */
        .panel {
          display: grid;
          place-items: center;
          padding: 24px 0;
        }

        .card {
          width: 100%;
          max-width: 440px;
          padding: 28px 26px 24px;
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
          margin-bottom: 22px;
        }

        .cardLogo {
          display: block;
          width: 84px;
          height: 84px;
          border-radius: 20px;
          object-fit: cover;
          box-shadow: 0 8px 20px rgba(7, 21, 45, 0.2);
        }

        .brandText {
          color: #07152d;
          font-size: 15px;
          font-weight: 600;
        }

        .eyebrow {
          display: inline-block;
          margin: 0 0 8px;
          padding: 5px 12px;
          border: 1px solid #fcd9b8;
          border-radius: 999px;
          background: #fff1e6;
          color: #d96510;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        h1 {
          margin: 0;
          font-size: 28px;
          font-weight: 800;
          line-height: 1.2;
          letter-spacing: -0.02em;
        }

        .lead {
          margin: 8px 0 22px;
          color: #64748b;
          font-size: 14px;
          line-height: 1.5;
        }

        .lead strong {
          color: #07152d;
          font-weight: 800;
        }

        label {
          display: block;
          margin-bottom: 10px;
          font-size: 13px;
          font-weight: 700;
        }

        .otpRow {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 10px;
        }

        .otpBox {
          width: 100%;
          height: 56px;
          padding: 0;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          outline: none;
          background: #ffffff;
          color: #07152d;
          font: inherit;
          font-size: 22px;
          font-weight: 800;
          text-align: center;
          caret-color: #f47719;
          transition:
            border-color 160ms ease,
            box-shadow 160ms ease,
            background 160ms ease;
        }

        .otpBox.filled {
          border-color: #fcd9b8;
          background: #fff9f3;
        }

        .otpBox:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.18);
        }

        .otpBox:disabled {
          opacity: 0.6;
        }

        .help {
          margin: 12px 0 0;
          color: #64748b;
          font-size: 12px;
          line-height: 1.6;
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

        .submit {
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
          box-shadow: 0 8px 18px rgba(244, 119, 25, 0.3);
        }

        .submit:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .back {
          display: block;
          margin: 16px auto 0;
          padding: 6px 8px;
          border: 0;
          background: transparent;
          color: #d96510;
          font: inherit;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .back:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .note {
          margin: 16px 0 0;
          padding: 11px 13px;
          border: 1px solid #ffedd5;
          border-radius: 10px;
          background: #fffaf6;
          color: #78716c;
          font-size: 11px;
          line-height: 1.7;
        }

        /* ---------- mobile ---------- */
        @media (max-width: 900px) {
          .verify {
            background: #fff9f3;
          }

          .verify::after {
            display: none;
          }

          .shell {
            display: block;
            max-width: none;
            padding: 0;
          }

          .hero {
            display: none;
          }

          .panel {
            align-items: start;
            min-height: 100vh;
            padding: max(24px, env(safe-area-inset-top)) 16px
              max(24px, env(safe-area-inset-bottom));
          }

          .card {
            max-width: 480px;
            padding: 8px 4px 16px;
            border: 0;
            background: transparent;
            box-shadow: none;
          }

          .cardLogo {
            width: 76px;
            height: 76px;
          }

          h1 {
            font-size: 26px;
          }

          .otpRow {
            gap: 8px;
          }

          .otpBox {
            height: 54px;
            font-size: 20px;
          }
        }
      `}</style>
    </main>
  );
}