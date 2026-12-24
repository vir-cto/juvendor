
// "use client";

// import { useCallback, useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import { doc, getDoc } from "firebase/firestore";
// import { auth, db } from "@/lib/firebase/config";

// type ApplicationStatus =
//   | "DRAFT"
//   | "SUBMITTED"
//   | "PENDING"
//   | "ACTIVE"
//   | "REJECTED"
//   | "UNKNOWN";

// type ApplicationData = {
//   selectedModule?: string;
//   vendorStatus?: string;
//   accountStatus?: string;
//   rejectionReason?: string;
//   businessName?: string;
//   updatedAt?: { toDate?: () => Date };
// };

// const STATUS_CONTENT: Record<
//   ApplicationStatus,
//   { title: string; description: string; color: string; background: string }
// > = {
//   DRAFT: {
//     title: "Application in progress",
//     description: "Complete the remaining onboarding steps before submitting your application.",
//     color: "#9A3412",
//     background: "#FFFAF6",
//   },
//   SUBMITTED: {
//     title: "Application submitted",
//     description: "Your application has been submitted and is awaiting administrative review.",
//     color: "#9A3412",
//     background: "#FFFAF6",
//   },
//   PENDING: {
//     title: "Under review",
//     description: "JuERP administrators are reviewing your application and documents.",
//     color: "#9A3412",
//     background: "#FFFAF6",
//   },
//   ACTIVE: {
//     title: "Application approved",
//     description: "Your vendor application is approved. Your access will be checked before entering the module.",
//     color: "#166534",
//     background: "#F0FDF4",
//   },
//   REJECTED: {
//     title: "Application requires attention",
//     description: "Your application was rejected. Review the administrator's feedback and follow the available resubmission process.",
//     color: "#B91C1C",
//     background: "#FEF2F2",
//   },
//   UNKNOWN: {
//     title: "Status unavailable",
//     description: "We could not determine the current application status. Refresh the status or contact support.",
//     color: "#475569",
//     background: "#F8FAFC",
//   },
// };

// function normalizeStatus(value: unknown): ApplicationStatus {
//   if (
//     value === "DRAFT" ||
//     value === "SUBMITTED" ||
//     value === "PENDING" ||
//     value === "ACTIVE" ||
//     value === "REJECTED"
//   ) {
//     return value;
//   }
//   return "UNKNOWN";
// }

// export default function ApplicationStatusPage() {
//   const router = useRouter();
//   const [applicationId, setApplicationId] = useState("");
//   const [application, setApplication] = useState<ApplicationData | null>(null);
//   const [status, setStatus] = useState<ApplicationStatus>("UNKNOWN");
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const refreshStatus = useCallback(async () => {
//     const id = sessionStorage.getItem("juvendor_application_id");

//     if (!id) {
//       router.replace("/onboarding/modules");
//       return;
//     }

//     const user = auth.currentUser;
//     if (!user) {
//       router.replace("/login");
//       return;
//     }

//     setLoading(true);
//     setError("");

//     try {
//       const snapshot = await getDoc(doc(db, "vendors", id));

//       if (!snapshot.exists() || snapshot.data().ownerUid !== user.uid) {
//         setError("This application could not be found for your account.");
//         setApplication(null);
//         setStatus("UNKNOWN");
//         return;
//       }

//       const data = snapshot.data() as ApplicationData & { ownerUid?: string };

//       setApplicationId(id);
//       setApplication(data);
//       setStatus(normalizeStatus(data.vendorStatus));
//     } catch {
//       setError("Unable to retrieve application status. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   }, [router]);

//   useEffect(() => {
//     void refreshStatus();
//   }, [refreshStatus]);

//   const content = STATUS_CONTENT[status];

//   return (
//     <main className="form-page">
//       <section className="form-card">
//         <span className="auth-card-kicker">APPLICATION STATUS</span>

//         {loading ? (
//           <>
//             <h1>Checking your status</h1>
//             <p className="form-description">Retrieving your latest application details...</p>
//           </>
//         ) : (
//           <>
//             <div style={{
//               padding: 20,
//               marginBottom: 22,
//               border: `1px solid ${content.color}25`,
//               borderRadius: 14,
//               background: content.background,
//             }}>
//               <span style={{ color: content.color, fontSize: 11, fontWeight: 800, letterSpacing: 1 }}>
//                 {status.replaceAll("_", " ")}
//               </span>
//               <h1 style={{ marginTop: 9, marginBottom: 10, fontSize: 26 }}>
//                 {content.title}
//               </h1>
//               <p style={{ marginBottom: 0, color: "#475569", fontSize: 13, lineHeight: 1.8 }}>
//                 {content.description}
//               </p>
//             </div>

//             {application && (
//               <div style={{ marginBottom: 22 }}>
//                 <div style={{ marginBottom: 14 }}>
//                   <p className="form-help">Business name</p>
//                   <strong>{application.businessName || "Not yet provided"}</strong>
//                 </div>
//                 <div style={{ marginBottom: 14 }}>
//                   <p className="form-help">Selected module</p>
//                   <strong>{application.selectedModule?.replaceAll("_", " ") || "Not selected"}</strong>
//                 </div>
//                 <div style={{ marginBottom: 14 }}>
//                   <p className="form-help">Application reference</p>
//                   <strong style={{ fontSize: 11, overflowWrap: "anywhere" }}>{applicationId}</strong>
//                 </div>
//                 {application.updatedAt?.toDate && (
//                   <div>
//                     <p className="form-help">Last updated</p>
//                     <strong>{application.updatedAt.toDate().toLocaleString("en-IN")}</strong>
//                   </div>
//                 )}
//               </div>
//             )}

//             {status === "REJECTED" && application?.rejectionReason && (
//               <div className="auth-error" style={{ marginBottom: 18 }}>
//                 <strong>Administrator feedback:</strong> {application.rejectionReason}
//               </div>
//             )}

//             {error && <p className="form-error" role="alert">{error}</p>}

//             {status === "ACTIVE" && (
//               <button className="auth-submit" type="button" onClick={() => router.push("/dashboard")}>
//                 Continue to vendor dashboard →
//               </button>
//             )}

//             {status === "DRAFT" && (
//               <button className="auth-submit" type="button" onClick={() => router.push("/onboarding/profile")}>
//                 Continue onboarding →
//               </button>
//             )}

//             {status === "REJECTED" && (
//               <button className="auth-submit" type="button" onClick={() => router.push("/onboarding/review")}>
//                 Review application details →
//               </button>
//             )}

//             {(status === "SUBMITTED" || status === "PENDING" || status === "UNKNOWN") && (
//               <button className="auth-submit" type="button" onClick={refreshStatus}>
//                 Refresh application status
//               </button>
//             )}

//             <button
//               className="button button-secondary button-full"
//               type="button"
//               style={{ marginTop: 12 }}
//               onClick={() => router.push("/onboarding/profile")}
//             >
//               View onboarding details
//             </button>
//           </>
//         )}
//       </section>
//     </main>
//   );
// }











"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, onSnapshot } from "firebase/firestore";
import { signOut } from "firebase/auth";

import { auth, db } from "@/lib/firebase/config";
import { ONBOARDING_ROUTES } from "@/lib/constants/routes";
import {
  SESSION_KEYS,
  clearApplicationSession,
  findOwnedApplications,
  getRouteForApplication,
  pickPrimaryApplication,
  rememberApplication,
  waitForUser,
} from "@/lib/onboarding/flow";

const LOGO_SRC = "/logo.png";

type ApplicationStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "PENDING"
  | "ACTIVE"
  | "REJECTED"
  | "SUSPENDED"
  | "UNKNOWN";

type ApplicationData = {
  selectedModule?: string;
  vendorStatus?: string;
  accountStatus?: string;
  onboardingStep?: string;
  joiningFeeStatus?: string;
  rejectionReason?: string;
  businessName?: string;
  updatedAt?: { toDate?: () => Date };
};

type Tone = "warm" | "good" | "bad" | "neutral";

const STATUS_CONTENT: Record<
  ApplicationStatus,
  { title: string; description: string; tone: Tone; icon: string }
> = {
  DRAFT: {
    title: "Application in progress",
    description:
      "Complete the remaining onboarding steps before submitting your application.",
    tone: "warm",
    icon: "✎",
  },
  SUBMITTED: {
    title: "Application submitted",
    description:
      "Your application has been submitted and is awaiting administrative review.",
    tone: "warm",
    icon: "✓",
  },
  PENDING: {
    title: "Under review",
    description:
      "JuERP administrators are reviewing your application and documents.",
    tone: "warm",
    icon: "…",
  },
  ACTIVE: {
    title: "Application approved",
    description:
      "Your vendor application is approved. Your access will be checked before entering the module.",
    tone: "good",
    icon: "✓",
  },
  REJECTED: {
    title: "Application requires attention",
    description:
      "Your application was rejected. Review the administrator's feedback, update your details, and submit again.",
    tone: "bad",
    icon: "!",
  },
  SUSPENDED: {
    title: "Account suspended",
    description:
      "This vendor account is suspended. Contact JuONE support for help.",
    tone: "bad",
    icon: "!",
  },
  UNKNOWN: {
    title: "Status unavailable",
    description:
      "We could not determine the current application status. Contact support if this continues.",
    tone: "neutral",
    icon: "?",
  },
};

const TRACKER_STEPS = ["Submitted", "Under review", "Approved"];

// How many tracker steps are finished for each status. Only shown for the
// statuses that belong to the review journey.
const TRACKER_DONE: Partial<Record<ApplicationStatus, number>> = {
  SUBMITTED: 1,
  PENDING: 1,
  ACTIVE: 3,
};

function normalizeStatus(value: unknown): ApplicationStatus {
  if (
    value === "DRAFT" ||
    value === "SUBMITTED" ||
    value === "PENDING" ||
    value === "ACTIVE" ||
    value === "REJECTED" ||
    value === "SUSPENDED"
  ) {
    return value;
  }

  return "UNKNOWN";
}

export default function ApplicationStatusPage() {
  const router = useRouter();
  const [applicationId, setApplicationId] = useState("");
  const [application, setApplication] = useState<ApplicationData | null>(null);
  const [status, setStatus] = useState<ApplicationStatus>("UNKNOWN");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    async function start() {
      try {
        const user = await waitForUser();

        if (cancelled) return;

        if (!user) {
          router.replace("/login");
          return;
        }

        let id = sessionStorage.getItem(SESSION_KEYS.applicationId);

        if (!id) {
          const primary = pickPrimaryApplication(
            await findOwnedApplications(user.uid),
          );

          if (cancelled) return;

          if (!primary) {
            router.replace(ONBOARDING_ROUTES.MODULES);
            return;
          }

          id = primary.id;
          rememberApplication(
            primary.id,
            String(primary.data.selectedModule ?? ""),
          );
        }

        const resolvedId: string = id;

        unsubscribe = onSnapshot(
          doc(db, "vendors", resolvedId),
          (snapshot) => {
            if (cancelled) return;

            if (!snapshot.exists() || snapshot.data().ownerUid !== user.uid) {
              setError("This application could not be found for your account.");
              setApplication(null);
              setStatus("UNKNOWN");
              setLoading(false);
              return;
            }

            const data = snapshot.data() as ApplicationData;

            setApplicationId(resolvedId);
            setApplication(data);
            setStatus(normalizeStatus(data.vendorStatus));
            setError("");
            setLoading(false);
          },
          (snapshotError) => {
            if (cancelled) return;

            console.error("Application status listener failed:", snapshotError);
            setError("Unable to retrieve application status. Please try again.");
            setLoading(false);
          },
        );
      } catch (err) {
        console.error("Unable to start the status listener:", err);

        if (!cancelled) {
          setError("Unable to retrieve application status. Please try again.");
          setLoading(false);
        }
      }
    }

    void start();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [router]);

  async function handleSignOut() {
    try {
      await signOut(auth);
    } finally {
      clearApplicationSession();
      router.replace("/login");
    }
  }

  const content = STATUS_CONTENT[status];
  const isWaiting = status === "SUBMITTED" || status === "PENDING";
  const trackerDone = TRACKER_DONE[status];

  return (
    <main className="statusPage">
      <div className="shell">
        <section className="panel">
          <div className="card">
            <header className="brand">
              <img src={LOGO_SRC} alt="JUOne Vendor" className="cardLogo" />
              <span className="brandText">Partner Portal</span>
            </header>

            <p className="eyebrow">Application status</p>

            {loading ? (
              <div role="status">
                <h1>Checking your status</h1>
                <p className="lead">
                  Retrieving your latest application details...
                </p>
              </div>
            ) : (
              <>
                <div className={`banner ${content.tone}`}>
                  <span className="bannerIcon" aria-hidden="true">
                    {content.icon}
                  </span>
                  <div className="bannerText">
                    <span className="bannerTag">
                      {status.replaceAll("_", " ")}
                    </span>
                    <h1>{content.title}</h1>
                    <p>{content.description}</p>
                  </div>
                </div>

                {trackerDone !== undefined ? (
                  <ol className="tracker" aria-label="Review progress">
                    {TRACKER_STEPS.map((label, index) => {
                      const done = index < trackerDone;
                      const current = index === trackerDone;

                      return (
                        <li
                          key={label}
                          className={
                            done ? "step done" : current ? "step current" : "step"
                          }
                        >
                          <span className="dot">{done ? "✓" : index + 1}</span>
                          <span className="stepLabel">{label}</span>
                        </li>
                      );
                    })}
                  </ol>
                ) : null}

                {application && (
                  <div className="details">
                    <div className="detail">
                      <span>Business name</span>
                      <strong>
                        {application.businessName || "Not yet provided"}
                      </strong>
                    </div>
                    <div className="detail">
                      <span>Selected module</span>
                      <strong>
                        {application.selectedModule?.replaceAll("_", " ") ||
                          "Not selected"}
                      </strong>
                    </div>
                    {application.joiningFeeStatus === "PAID" && (
                      <div className="detail">
                        <span>Registration fee</span>
                        <strong className="paid">Paid</strong>
                      </div>
                    )}
                    <div className="detail">
                      <span>Application reference</span>
                      <strong className="ref">{applicationId}</strong>
                    </div>
                    {application.updatedAt?.toDate && (
                      <div className="detail">
                        <span>Last updated</span>
                        <strong>
                          {application.updatedAt
                            .toDate()
                            .toLocaleString("en-IN")}
                        </strong>
                      </div>
                    )}
                  </div>
                )}

                {status === "REJECTED" && application?.rejectionReason && (
                  <div className="message error feedback">
                    <strong>Administrator feedback:</strong>{" "}
                    {application.rejectionReason}
                  </div>
                )}

                {error && (
                  <p className="message error" role="alert">
                    {error}
                  </p>
                )}

                {isWaiting && (
                  <p className="note">
                    This page updates by itself when JuERP reviews your
                    application.
                  </p>
                )}

                {status === "ACTIVE" && (
                  <button
                    className="submit"
                    type="button"
                    onClick={() => router.push("/dashboard")}
                  >
                    Continue to vendor dashboard
                  </button>
                )}

                {status === "DRAFT" && application && (
                  <button
                    className="submit"
                    type="button"
                    onClick={() =>
                      router.push(
                        getRouteForApplication({
                          ...application,
                          vendorStatus: "DRAFT",
                        }),
                      )
                    }
                  >
                    Continue onboarding
                  </button>
                )}

                {status === "REJECTED" && (
                  <button
                    className="submit"
                    type="button"
                    onClick={() => router.push(ONBOARDING_ROUTES.PROFILE)}
                  >
                    Edit and resubmit
                  </button>
                )}

                <button
                  className="signout"
                  type="button"
                  onClick={handleSignOut}
                >
                  Sign out
                </button>
              </>
            )}
          </div>
        </section>
      </div>

      <style jsx>{`
        /* ---------- page background (navy + orange slope) ---------- */
        .statusPage {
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

        .statusPage::after {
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
          max-width: 520px;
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
          margin: 0 0 14px;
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
          font-size: 24px;
          font-weight: 800;
          line-height: 1.2;
          letter-spacing: -0.02em;
        }

        .lead {
          margin: 8px 0 0;
          color: #64748b;
          font-size: 14px;
          line-height: 1.5;
        }

        /* ---------- status banner ---------- */
        .banner {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          margin-bottom: 18px;
          padding: 18px;
          border: 1px solid transparent;
          border-radius: 14px;
        }

        .bannerIcon {
          display: grid;
          width: 40px;
          height: 40px;
          flex: 0 0 40px;
          place-items: center;
          border-radius: 12px;
          font-size: 18px;
          font-weight: 800;
        }

        .bannerText {
          min-width: 0;
        }

        .bannerTag {
          display: block;
          margin-bottom: 4px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.08em;
        }

        .bannerText p {
          margin: 8px 0 0;
          color: #475569;
          font-size: 13px;
          line-height: 1.6;
        }

        .banner.warm {
          border-color: #fcd9b8;
          background: #fff9f3;
        }

        .banner.warm .bannerIcon {
          background: #ffe2c8;
          color: #d96510;
        }

        .banner.warm .bannerTag {
          color: #d96510;
        }

        .banner.good {
          border-color: #bbf7d0;
          background: #f0fdf4;
        }

        .banner.good .bannerIcon {
          background: #dcfce7;
          color: #166534;
        }

        .banner.good .bannerTag {
          color: #166534;
        }

        .banner.bad {
          border-color: #fecaca;
          background: #fef2f2;
        }

        .banner.bad .bannerIcon {
          background: #fee2e2;
          color: #b91c1c;
        }

        .banner.bad .bannerTag {
          color: #b91c1c;
        }

        .banner.neutral {
          border-color: #e2e8f0;
          background: #f8fafc;
        }

        .banner.neutral .bannerIcon {
          background: #e2e8f0;
          color: #475569;
        }

        .banner.neutral .bannerTag {
          color: #475569;
        }

        /* ---------- review tracker ---------- */
        .tracker {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          margin: 0 0 20px;
          padding: 0;
          list-style: none;
        }

        .step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          color: #94a3b8;
          font-size: 12px;
          font-weight: 700;
          text-align: center;
        }

        .dot {
          display: grid;
          width: 28px;
          height: 28px;
          place-items: center;
          border: 1.5px solid #e2e8f0;
          border-radius: 50%;
          background: #ffffff;
          font-size: 12px;
          font-weight: 800;
        }

        .step.done {
          color: #166534;
        }

        .step.done .dot {
          border-color: #16a34a;
          background: #16a34a;
          color: #ffffff;
        }

        .step.current {
          color: #d96510;
        }

        .step.current .dot {
          border-color: #f47719;
          background: #fff1e6;
          color: #d96510;
        }

        /* ---------- details ---------- */
        .details {
          margin-bottom: 18px;
          overflow: hidden;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
        }

        .detail {
          display: grid;
          grid-template-columns: minmax(110px, 0.8fr) minmax(0, 1.2fr);
          gap: 12px;
          padding: 11px 14px;
          border-bottom: 1px solid #f1f5f9;
        }

        .detail:last-child {
          border-bottom: 0;
        }

        .detail span {
          color: #64748b;
          font-size: 13px;
        }

        .detail strong {
          overflow-wrap: anywhere;
          color: #07152d;
          font-size: 13px;
          font-weight: 700;
        }

        .detail .paid {
          color: #166534;
        }

        .detail .ref {
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 11px;
          font-weight: 600;
        }

        /* ---------- messages and buttons ---------- */
        .message {
          margin: 0 0 14px;
          padding: 10px 12px;
          border-radius: 8px;
          font-size: 13px;
          line-height: 1.45;
        }

        .error {
          background: #fef2f2;
          color: #b91c1c;
        }

        .note {
          margin: 0 0 4px;
          padding: 11px 13px;
          border: 1px solid #ffedd5;
          border-radius: 10px;
          background: #fffaf6;
          color: #78716c;
          font-size: 12px;
          line-height: 1.6;
        }

        .submit {
          width: 100%;
          min-height: 50px;
          margin-top: 6px;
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

        .signout {
          display: block;
          width: 100%;
          min-height: 46px;
          margin-top: 12px;
          padding: 11px 16px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: #ffffff;
          color: #475569;
          font: inherit;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
        }

        .signout:hover {
          border-color: #fcd9b8;
          background: #fffaf6;
          color: #d96510;
        }

        /* ---------- mobile ---------- */
        @media (max-width: 900px) {
          .statusPage {
            background: #fff9f3;
          }

          .statusPage::after {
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
            max-width: 520px;
            padding: 8px 4px 16px;
            border: 0;
            background: transparent;
            box-shadow: none;
          }

          .cardLogo {
            width: 76px;
            height: 76px;
          }

          .details {
            background: #ffffff;
          }
        }
      `}</style>
    </main>
  );
}