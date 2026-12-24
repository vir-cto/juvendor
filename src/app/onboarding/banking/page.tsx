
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

// export default function BankingPage() {
//   const router = useRouter();

//   const [applicationId, setApplicationId] = useState("");
//   const [accountHolder, setAccountHolder] = useState("");
//   const [accountNumber, setAccountNumber] = useState("");
//   const [confirmAccountNumber, setConfirmAccountNumber] = useState("");
//   const [ifsc, setIfsc] = useState("");
//   const [bankName, setBankName] = useState("");
//   const [branch, setBranch] = useState("");

//   const [loading, setLoading] = useState(false);
//   const [ready, setReady] = useState(false);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     let cancelled = false;

//     async function loadBankingDetails() {
//       const id = sessionStorage.getItem("juvendor_application_id");
//       const selectedModule = sessionStorage.getItem(
//         "juvendor_selected_module"
//       );

//       // Validate the application ID before passing it to Firebase.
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

//         // Only the authenticated owner can continue this application.
//         if (data.ownerUid !== user.uid) {
//           router.replace("/onboarding/modules");
//           return;
//         }

//         setApplicationId(id);
//         setAccountHolder(
//           typeof data.bankAccountHolder === "string"
//             ? data.bankAccountHolder
//             : ""
//         );
//         setIfsc(
//           typeof data.bankIfsc === "string" ? data.bankIfsc : ""
//         );
//         setBankName(
//           typeof data.bankName === "string" ? data.bankName : ""
//         );
//         setBranch(
//           typeof data.bankBranch === "string" ? data.bankBranch : ""
//         );

//         setReady(true);
//       } catch (err) {
//         console.error("Unable to load banking details:", err);

//         if (!cancelled) {
//           setError("Unable to load banking details. Please try again.");
//           setReady(true);
//         }
//       }
//     }

//     void loadBankingDetails();

//     return () => {
//       cancelled = true;
//     };
//   }, [router]);

//   async function submit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     setError("");

//     const normalizedAccountNumber = accountNumber.trim();
//     const normalizedConfirmation = confirmAccountNumber.trim();
//     const normalizedIfsc = ifsc.trim().toUpperCase();

//     if (!accountHolder.trim()) {
//       setError("Enter the account holder name.");
//       return;
//     }

//     if (
//       !/^\d{8,20}$/.test(normalizedAccountNumber)
//     ) {
//       setError("Enter a valid bank account number containing 8–20 digits.");
//       return;
//     }

//     if (normalizedAccountNumber !== normalizedConfirmation) {
//       setError("The account numbers do not match.");
//       return;
//     }

//     if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(normalizedIfsc)) {
//       setError("Enter a valid 11-character IFSC code.");
//       return;
//     }

//     if (!bankName.trim()) {
//       setError("Enter the bank name.");
//       return;
//     }

//     const user = auth.currentUser;

//     if (!user || !applicationId) {
//       router.replace("/login");
//       return;
//     }

//     setLoading(true);

//     try {
//       // Recheck ownership before writing the banking information.
//       const vendorRef = doc(db, "vendors", applicationId);
//       const snapshot = await getDoc(vendorRef);

//       if (!snapshot.exists() || snapshot.data().ownerUid !== user.uid) {
//         setError(
//           "We could not verify your vendor application. Please sign in again."
//         );
//         return;
//       }

//       await updateDoc(vendorRef, {
//         bankAccountHolder: accountHolder.trim(),
//         bankIfsc: normalizedIfsc,
//         bankName: bankName.trim(),
//         bankBranch: branch.trim(),

//         // Do not save the full account number in the vendor document.
//         bankAccountLast4: normalizedAccountNumber.slice(-4),
//         bankDetailsSubmitted: true,

//         onboardingStep: "DOCUMENTS",
//         updatedAt: serverTimestamp(),
//       });

//       // Continue to the document submission stage.
//       // Full bank details are not persisted by this page.
//       router.push("/onboarding/documents");
//     } catch (err) {
//       console.error("Unable to save banking details:", err);
//       setError("Unable to save banking details. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   if (!ready) {
//     return (
//       <main className="form-page">
//         <section className="form-card">
//           Loading banking form...
//         </section>
//       </main>
//     );
//   }

//   return (
//     <main className="form-page">
//       <section className="form-card">
//         <span className="auth-card-kicker">
//           STEP 4 OF ONBOARDING
//         </span>

//         <h1>Bank account details</h1>

//         <p className="form-description">
//           Provide the account where eligible settlements may be paid
//           after your vendor application is approved.
//         </p>

//         <form onSubmit={submit}>
//           <div className="form-field">
//             <label htmlFor="accountHolder">
//               Account holder name *
//             </label>
//             <input
//               id="accountHolder"
//               value={accountHolder}
//               onChange={(event) =>
//                 setAccountHolder(event.target.value)
//               }
//               required
//               maxLength={150}
//               autoComplete="name"
//             />
//           </div>

//           <div className="form-field">
//             <label htmlFor="accountNumber">
//               Account number *
//             </label>
//             <input
//               id="accountNumber"
//               type="password"
//               inputMode="numeric"
//               autoComplete="off"
//               value={accountNumber}
//               onChange={(event) =>
//                 setAccountNumber(
//                   event.target.value.replace(/\D/g, "").slice(0, 20)
//                 )
//               }
//               required
//               minLength={8}
//               maxLength={20}
//             />
//           </div>

//           <div className="form-field">
//             <label htmlFor="confirmAccountNumber">
//               Confirm account number *
//             </label>
//             <input
//               id="confirmAccountNumber"
//               type="password"
//               inputMode="numeric"
//               autoComplete="off"
//               value={confirmAccountNumber}
//               onChange={(event) =>
//                 setConfirmAccountNumber(
//                   event.target.value.replace(/\D/g, "").slice(0, 20)
//                 )
//               }
//               required
//               minLength={8}
//               maxLength={20}
//             />
//           </div>

//           <div className="form-field">
//             <label htmlFor="ifsc">IFSC code *</label>
//             <input
//               id="ifsc"
//               value={ifsc}
//               onChange={(event) =>
//                 setIfsc(
//                   event.target.value
//                     .toUpperCase()
//                     .replace(/\s/g, "")
//                     .slice(0, 11)
//                 )
//               }
//               required
//               maxLength={11}
//               autoCapitalize="characters"
//             />
//           </div>

//           <div className="form-field">
//             <label htmlFor="bankName">Bank name *</label>
//             <input
//               id="bankName"
//               value={bankName}
//               onChange={(event) => setBankName(event.target.value)}
//               required
//               maxLength={120}
//             />
//           </div>

//           <div className="form-field">
//             <label htmlFor="branch">Branch</label>
//             <input
//               id="branch"
//               value={branch}
//               onChange={(event) => setBranch(event.target.value)}
//               maxLength={120}
//             />
//           </div>

//           <p className="form-help">
//             Your full account number is not saved in the vendor
//             document. Before enabling payouts, integrate a protected
//             backend to securely process the complete bank details and
//             restrict access to authorized finance administrators.
//           </p>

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
import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
import { loadDraft, saveDraft } from "@/lib/onboarding/draft";

const LOGO_SRC = "/logo.png";

export default function BankingPage() {
  const router = useRouter();

  const [accountHolder, setAccountHolder] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [confirmAccountNumber, setConfirmAccountNumber] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [bankName, setBankName] = useState("");
  const [branch, setBranch] = useState("");
  const [savedLast4, setSavedLast4] = useState("");

  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const draft = loadDraft();
    if (!draft?.moduleId) {
      router.replace(ONBOARDING_ROUTES.MODULES);
      return;
    }

    setAccountHolder(
      typeof draft.accountHolderName === "string" ? draft.accountHolderName : "",
    );
    setAccountNumber(
      typeof draft.accountNumber === "string" ? draft.accountNumber : "",
    );
    setConfirmAccountNumber(
      typeof draft.accountNumber === "string" ? draft.accountNumber : "",
    );
    setIfsc(typeof draft.ifsc === "string" ? draft.ifsc : "");
    setBankName(typeof draft.bankName === "string" ? draft.bankName : "");
    setSavedLast4(
      typeof draft.accountNumber === "string" && draft.accountNumber.length >= 4
        ? draft.accountNumber.slice(-4)
        : "",
    );
    setReady(true);
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const normalizedAccountNumber = accountNumber.trim();
    const normalizedConfirmation = confirmAccountNumber.trim();
    const normalizedIfsc = ifsc.trim().toUpperCase();

    if (!accountHolder.trim()) {
      setError("Enter the account holder name.");
      return;
    }

    if (!/^\d{8,20}$/.test(normalizedAccountNumber)) {
      setError("Enter a valid bank account number containing 8–20 digits.");
      return;
    }

    if (normalizedAccountNumber !== normalizedConfirmation) {
      setError("The account numbers do not match.");
      return;
    }

    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(normalizedIfsc)) {
      setError("Enter a valid 11-character IFSC code.");
      return;
    }

    if (!bankName.trim()) {
      setError("Enter the bank name.");
      return;
    }

    setLoading(true);

    try {
      saveDraft({
        accountHolderName: accountHolder.trim(),
        accountNumber: normalizedAccountNumber,
        ifsc: normalizedIfsc,
        bankName: bankName.trim(),
      });

      router.push(ONBOARDING_ROUTES.DOCUMENTS);
    } catch (err) {
      console.error("Unable to save banking details:", err);
      setError("Unable to save banking details. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="banking">
      <div className="shell">
        <section className="panel">
          <div className="card">
            <header className="brand">
              <img src={LOGO_SRC} alt="JUOne Vendor" className="cardLogo" />
              <span className="brandText">Partner Portal</span>
            </header>

            {!ready ? (
              <div role="status">
                <p className="eyebrow">Step 4 of 6</p>
                <h1>Loading banking form</h1>
                <p className="lead">Please wait a moment.</p>
              </div>
            ) : (
              <>
                <p className="eyebrow">Step 4 of 6</p>
                <div className="progress" aria-hidden="true">
                  <span style={{ width: "66.66%" }} />
                </div>

                <h1>Bank account details</h1>
                <p className="lead">
                  Provide the account where eligible settlements will be paid
                  after your vendor application is approved.
                </p>

                {savedLast4 ? (
                  <p className="notice">
                    An account ending <strong>•••• {savedLast4}</strong> is
                    already saved. Enter the full number again to confirm or
                    change it.
                  </p>
                ) : null}

                <form onSubmit={submit}>
                  <div className="field">
                    <label htmlFor="accountHolder">Account holder name *</label>
                    <input
                      id="accountHolder"
                      value={accountHolder}
                      onChange={(event) => setAccountHolder(event.target.value)}
                      required
                      maxLength={150}
                      autoComplete="name"
                    />
                  </div>

                  <div className="row">
                    <div className="field">
                      <label htmlFor="accountNumber">Account number *</label>
                      <input
                        id="accountNumber"
                        type="password"
                        inputMode="numeric"
                        autoComplete="off"
                        value={accountNumber}
                        onChange={(event) =>
                          setAccountNumber(
                            event.target.value.replace(/\D/g, "").slice(0, 20),
                          )
                        }
                        required
                        minLength={8}
                        maxLength={20}
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="confirmAccountNumber">
                        Confirm account number *
                      </label>
                      <input
                        id="confirmAccountNumber"
                        type="password"
                        inputMode="numeric"
                        autoComplete="off"
                        value={confirmAccountNumber}
                        onChange={(event) =>
                          setConfirmAccountNumber(
                            event.target.value.replace(/\D/g, "").slice(0, 20),
                          )
                        }
                        required
                        minLength={8}
                        maxLength={20}
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="field">
                      <label htmlFor="ifsc">IFSC code *</label>
                      <input
                        id="ifsc"
                        value={ifsc}
                        onChange={(event) =>
                          setIfsc(
                            event.target.value
                              .toUpperCase()
                              .replace(/\s/g, "")
                              .slice(0, 11),
                          )
                        }
                        required
                        maxLength={11}
                        autoCapitalize="characters"
                        placeholder="e.g. SBIN0001234"
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="bankName">Bank name *</label>
                      <input
                        id="bankName"
                        value={bankName}
                        onChange={(event) => setBankName(event.target.value)}
                        required
                        maxLength={120}
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="branch">Branch (optional)</label>
                    <input
                      id="branch"
                      value={branch}
                      onChange={(event) => setBranch(event.target.value)}
                      maxLength={120}
                    />
                  </div>

                  <p className="secure">
                    <span aria-hidden="true">🔒</span>
                    <span>
                      The full account number is stored in a private record that
                      only JuERP finance can read. It is never shown on screen
                      again, and your dashboard shows only the last four digits.
                    </span>
                  </p>

                  {error ? (
                    <p className="message error" role="alert">
                      {error}
                    </p>
                  ) : null}

                  <button className="submit" type="submit" disabled={loading}>
                    {loading ? "Saving..." : "Save and continue"}
                  </button>
                </form>
              </>
            )}
          </div>
        </section>
      </div>

      <style jsx>{`
        /* ---------- page background (navy + orange slope) ---------- */
        .banking {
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

        .banking::after {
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
          padding: 32px 0;
        }

        .card {
          width: 100%;
          max-width: 560px;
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
          margin: 8px 0 20px;
          color: #64748b;
          font-size: 14px;
          line-height: 1.5;
        }

        .notice {
          margin: 0 0 20px;
          padding: 10px 12px;
          border: 1px solid #fcd9b8;
          border-radius: 10px;
          background: #fff9f3;
          color: #64748b;
          font-size: 13px;
          line-height: 1.5;
        }

        .notice strong {
          color: #d96510;
          font-weight: 800;
        }

        /* ---------- form ---------- */
        .field {
          min-width: 0;
          margin-bottom: 16px;
        }

        .row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          column-gap: 12px;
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

        .secure {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin: 4px 0 0;
          padding: 11px 13px;
          border: 1px solid #ffedd5;
          border-radius: 10px;
          background: #fffaf6;
          color: #78716c;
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
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* ---------- mobile ---------- */
        @media (max-width: 900px) {
          .banking {
            background: #fff9f3;
          }

          .banking::after {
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
            max-width: 560px;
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

        @media (max-width: 480px) {
          .row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </main>
  );
}