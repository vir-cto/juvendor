
// "use client";

// import { useEffect, useState, type FormEvent } from "react";
// import { useRouter } from "next/navigation";
// import {
//   doc,
//   getDoc,
//   updateDoc,
//   serverTimestamp,
// } from "firebase/firestore";

// import { auth, db } from "@/lib/firebase/config";

// export default function OnboardingProfilePage() {
//   const router = useRouter();

//   const [applicationId, setApplicationId] = useState("");
//   const [fullName, setFullName] = useState("");
//   const [email, setEmail] = useState("");
//   const [phone, setPhone] = useState("");

//   const [loading, setLoading] = useState(false);
//   const [ready, setReady] = useState(false);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     let cancelled = false;

//     async function loadProfile() {
//       // Validate session values before using them in Firebase calls.
//       const id = sessionStorage.getItem("juvendor_application_id");
//       const selectedModule = sessionStorage.getItem(
//         "juvendor_selected_module"
//       );

//       if (!id || !selectedModule) {
//         router.replace("/onboarding/modules");
//         return;
//       }

//       try {
//         const user = auth.currentUser;

//         if (!user) {
//           router.replace("/login");
//           return;
//         }

//         const vendorRef = doc(db, "vendors", id);
//         const snapshot = await getDoc(vendorRef);

//         if (cancelled) return;

//         if (!snapshot.exists()) {
//           router.replace("/onboarding/modules");
//           return;
//         }

//         const data = snapshot.data();

//         // Only the authenticated application owner may continue.
//         if (data.ownerUid !== user.uid) {
//           router.replace("/onboarding/modules");
//           return;
//         }

//         setApplicationId(id);
//         setFullName(
//           typeof data.fullName === "string" ? data.fullName : ""
//         );
//         setEmail(
//           typeof data.email === "string"
//             ? data.email
//             : user.email ?? ""
//         );
//         setPhone(
//           typeof data.phone === "string"
//             ? data.phone
//             : user.phoneNumber ?? ""
//         );

//         setReady(true);
//       } catch (err) {
//         console.error("Unable to load vendor profile:", err);

//         if (!cancelled) {
//           setError("Unable to load your application. Please try again.");
//           setReady(true);
//         }
//       }
//     }

//     void loadProfile();

//     return () => {
//       cancelled = true;
//     };
//   }, [router]);

//   async function submit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     setError("");

//     if (!applicationId) {
//       setError("Your application could not be identified. Please try again.");
//       return;
//     }

//     const normalizedName = fullName.trim();
//     const normalizedEmail = email.trim().toLowerCase();
//     const normalizedPhone = phone.trim();

//     if (!normalizedName) {
//       setError("Please enter your full name.");
//       return;
//     }

//     if (!normalizedPhone) {
//       setError("Please enter your mobile number.");
//       return;
//     }

//     setLoading(true);

//     try {
//       const user = auth.currentUser;

//       if (!user) {
//         router.replace("/login");
//         return;
//       }

//       // Recheck ownership before updating the application.
//       const vendorRef = doc(db, "vendors", applicationId);
//       const snapshot = await getDoc(vendorRef);

//       if (
//         !snapshot.exists() ||
//         snapshot.data().ownerUid !== user.uid
//       ) {
//         setError(
//           "We could not verify your application. Please sign in again."
//         );
//         return;
//       }

//       await updateDoc(vendorRef, {
//         fullName: normalizedName,
//         email: normalizedEmail,
//         phone: normalizedPhone,
//         onboardingStep: "BUSINESS",
//         updatedAt: serverTimestamp(),
//       });

//       router.push("/onboarding/business");
//     } catch (err) {
//       console.error("Could not save vendor profile:", err);
//       setError("Could not save your profile. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   if (!ready) {
//     return (
//       <main className="form-page">
//         <section className="form-card">
//           Loading your application...
//         </section>
//       </main>
//     );
//   }

//   return (
//     <main className="form-page">
//       <section className="form-card">
//         <span className="auth-card-kicker">
//           STEP 2 OF ONBOARDING
//         </span>

//         <h1>Your profile</h1>

//         <p className="form-description">
//           Enter the primary contact details for your vendor account.
//         </p>

//         <form onSubmit={submit}>
//           <div className="form-field">
//             <label htmlFor="fullName">Full name *</label>
//             <input
//               id="fullName"
//               value={fullName}
//               onChange={(event) => setFullName(event.target.value)}
//               required
//               maxLength={100}
//               autoComplete="name"
//             />
//           </div>

//           <div className="form-field">
//             <label htmlFor="phone">Mobile number *</label>
//             <input
//               id="phone"
//               type="tel"
//               value={phone}
//               onChange={(event) => setPhone(event.target.value)}
//               required
//               maxLength={20}
//               autoComplete="tel"
//             />
//           </div>

//           <div className="form-field">
//             <label htmlFor="email">Email address</label>
//             <input
//               id="email"
//               type="email"
//               value={email}
//               onChange={(event) => setEmail(event.target.value)}
//               maxLength={254}
//               autoComplete="email"
//             />
//           </div>

//           {error && (
//             <p className="form-error" role="alert">
//               {error}
//             </p>
//           )}

//           <button
//             className="auth-submit"
//             type="submit"
//             disabled={loading}
//           >
//             {loading ? "Saving..." : "Save and continue →"}
//           </button>
//         </form>
//       </section>
//     </main>
//   );
// }











"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import ReferralCodeInput from "@/components/onboarding/ReferralCodeInput";
import { auth } from "@/lib/firebase/config";
import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
import { loadDraft, saveDraft } from "@/lib/onboarding/draft";

const LOGO_SRC = "/logo.png";

export default function OnboardingProfilePage() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneLocked, setPhoneLocked] = useState(false);

  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    function loadProfile() {
      const draft = loadDraft();
      if (!draft?.moduleId) {
        router.replace(ONBOARDING_ROUTES.MODULES);
        return;
      }

      if (cancelled) return;

      const user = auth.currentUser;
      const verifiedPhone = user?.phoneNumber ?? "";

      setFullName(typeof draft.fullName === "string" ? draft.fullName : "");
      setEmail(
        typeof draft.email === "string" ? draft.email : user?.email ?? "",
      );
      setPhone(
        verifiedPhone ||
          (typeof draft.phone === "string" ? draft.phone : ""),
      );
      setPhoneLocked(Boolean(verifiedPhone));
      setReady(true);
    }

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const normalizedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = (auth.currentUser?.phoneNumber ?? phone).trim();

    if (!normalizedName) {
      setError("Please enter your full name.");
      return;
    }

    if (!normalizedPhone) {
      setError("Please enter your mobile number.");
      return;
    }

    if (
      normalizedEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      setError("Enter a valid email address or leave it empty.");
      return;
    }

    setLoading(true);

    try {
      saveDraft({
        fullName: normalizedName,
        email: normalizedEmail,
        phone: normalizedPhone,
      });

      router.push(ONBOARDING_ROUTES.BUSINESS);
    } catch (err) {
      console.error("Could not save vendor profile:", err);
      setError("Could not save your profile. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="profile">
      <div className="shell">
        <section className="panel">
          <div className="card">
            <header className="brand">
              <img src={LOGO_SRC} alt="JUOne Vendor" className="cardLogo" />
              <span className="brandText">Partner Portal</span>
            </header>

            {!ready ? (
              <div role="status">
                <p className="eyebrow">Step 2 of 6</p>
                <h1>Loading your application</h1>
                <p className="lead">Please wait a moment.</p>
              </div>
            ) : (
              <>
                <p className="eyebrow">Step 2 of 6</p>
                <div className="progress" aria-hidden="true">
                  <span style={{ width: "33.33%" }} />
                </div>

                <h1>Your profile</h1>
                <p className="lead">
                  Enter the primary contact details for your vendor account.
                </p>

                <form onSubmit={submit}>
                  <div className="field">
                    <label htmlFor="fullName">Full name *</label>
                    <input
                      id="fullName"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      required
                      maxLength={100}
                      autoComplete="name"
                      placeholder="Your full name"
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="phone">Mobile number *</label>
                    <div className={phoneLocked ? "inputWrap locked" : "inputWrap"}>
                      <input
                        id="phone"
                        type="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        required
                        readOnly={phoneLocked}
                        maxLength={20}
                        autoComplete="tel"
                      />
                      {phoneLocked ? (
                        <span className="verified">✓ Verified</span>
                      ) : null}
                    </div>
                    {phoneLocked ? (
                      <p className="help">
                        This is the number you verified with OTP.
                      </p>
                    ) : null}
                  </div>

                  <div className="field">
                    <label htmlFor="email">Email address (optional)</label>
                    <div className="inputWrap">
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        maxLength={254}
                        autoComplete="email"
                        placeholder="you@example.com"
                      />
                    </div>
                  </div>

                  {error ? (
                    <p className="message error" role="alert">
                      {error}
                    </p>
                  ) : null}

                  <button className="submit" type="submit" disabled={loading}>
                    {loading ? "Saving..." : "Save and continue"}
                  </button>
                </form>

                <div className="referral">
                  <ReferralCodeInput />
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      <style jsx>{`
        /* ---------- page background (navy + orange slope) ---------- */
        .profile {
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

        .profile::after {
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

        /* ---------- centered layout ---------- */
        .shell {
          position: relative;
          z-index: 1;
          display: grid;
          place-items: center;
          min-height: 100vh;
          padding: 0 clamp(16px, 4vw, 48px);
        }

        .panel {
          display: grid;
          width: 100%;
          place-items: center;
          padding: 24px 0;
        }

        .card {
          width: 100%;
          max-width: 480px;
          padding: 32px 30px 28px;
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
          margin: 0 0 10px;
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

        .progress {
          height: 4px;
          margin: 0 0 16px;
          overflow: hidden;
          border-radius: 999px;
          background: #f1f5f9;
        }

        .progress span {
          display: block;
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(135deg, #ff8a00, #f4601a);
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

        /* ---------- form ---------- */
        .field {
          margin-bottom: 16px;
        }

        label {
          display: block;
          margin-bottom: 8px;
          font-size: 13px;
          font-weight: 700;
        }

        input {
          box-sizing: border-box;
          width: 100%;
          min-width: 0;
          padding: 14px 14px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          outline: none;
          background: #ffffff;
          color: #07152d;
          font: inherit;
          font-size: 16px;
        }

        input::placeholder {
          color: #94a3b8;
        }

        input:focus {
          border-color: #f47719;
          box-shadow: 0 0 0 3px rgba(244, 119, 25, 0.18);
        }

        .inputWrap {
          position: relative;
        }

        .inputWrap input {
          display: block;
        }

        .inputWrap.locked input {
          padding-right: 104px;
          border-color: #e2e8f0;
          background: #f8fafc;
          box-shadow: none;
          font-weight: 700;
        }

        .verified {
          position: absolute;
          top: 50%;
          right: 10px;
          padding: 4px 10px;
          border-radius: 999px;
          background: #f0fdf4;
          color: #166534;
          font-size: 12px;
          font-weight: 700;
          transform: translateY(-50%);
          pointer-events: none;
        }

        .help {
          margin: 8px 0 0;
          color: #64748b;
          font-size: 12px;
          line-height: 1.5;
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
          margin-top: 8px;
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
          opacity: 0.6;
          cursor: not-allowed;
        }

        .referral {
          margin-top: 20px;
          padding-top: 18px;
          border-top: 1px solid #f1f5f9;
        }

        /* ---------- mobile ---------- */
        @media (max-width: 900px) {
          .profile {
            background: #fff9f3;
          }

          .profile::after {
            display: none;
          }

          .shell {
            display: block;
            padding: 0;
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
        }
      `}</style>
    </main>
  );
}










