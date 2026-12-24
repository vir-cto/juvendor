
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
//     background: "#FFF7ED",
//   },
//   SUBMITTED: {
//     title: "Application submitted",
//     description: "Your application has been submitted and is awaiting administrative review.",
//     color: "#9A3412",
//     background: "#FFF7ED",
//   },
//   PENDING: {
//     title: "Under review",
//     description: "JuERP administrators are reviewing your application and documents.",
//     color: "#9A3412",
//     background: "#FFF7ED",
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

const STATUS_CONTENT: Record<
  ApplicationStatus,
  { title: string; description: string; color: string; background: string }
> = {
  DRAFT: {
    title: "Application in progress",
    description:
      "Complete the remaining onboarding steps before submitting your application.",
    color: "#9A3412",
    background: "#FFF7ED",
  },
  SUBMITTED: {
    title: "Application submitted",
    description:
      "Your application has been submitted and is awaiting administrative review.",
    color: "#9A3412",
    background: "#FFF7ED",
  },
  PENDING: {
    title: "Under review",
    description:
      "JuERP administrators are reviewing your application and documents.",
    color: "#9A3412",
    background: "#FFF7ED",
  },
  ACTIVE: {
    title: "Application approved",
    description:
      "Your vendor application is approved. Your access will be checked before entering the module.",
    color: "#166534",
    background: "#F0FDF4",
  },
  REJECTED: {
    title: "Application requires attention",
    description:
      "Your application was rejected. Review the administrator's feedback, update your details, and submit again.",
    color: "#B91C1C",
    background: "#FEF2F2",
  },
  SUSPENDED: {
    title: "Account suspended",
    description:
      "This vendor account is suspended. Contact JuONE support for help.",
    color: "#B91C1C",
    background: "#FEF2F2",
  },
  UNKNOWN: {
    title: "Status unavailable",
    description:
      "We could not determine the current application status. Contact support if this continues.",
    color: "#475569",
    background: "#F8FAFC",
  },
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

  return (
    <main className="form-page">
      <section className="form-card">
        <span className="auth-card-kicker">APPLICATION STATUS</span>

        {loading ? (
          <>
            <h1>Checking your status</h1>
            <p className="form-description">
              Retrieving your latest application details...
            </p>
          </>
        ) : (
          <>
            <div
              style={{
                padding: 20,
                marginBottom: 22,
                border: `1px solid ${content.color}25`,
                borderRadius: 14,
                background: content.background,
              }}
            >
              <span
                style={{
                  color: content.color,
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: 1,
                }}
              >
                {status.replaceAll("_", " ")}
              </span>
              <h1 style={{ marginTop: 9, marginBottom: 10, fontSize: 26 }}>
                {content.title}
              </h1>
              <p
                style={{
                  marginBottom: 0,
                  color: "#475569",
                  fontSize: 13,
                  lineHeight: 1.8,
                }}
              >
                {content.description}
              </p>
            </div>

            {application && (
              <div style={{ marginBottom: 22 }}>
                <div style={{ marginBottom: 14 }}>
                  <p className="form-help">Business name</p>
                  <strong>
                    {application.businessName || "Not yet provided"}
                  </strong>
                </div>
                <div style={{ marginBottom: 14 }}>
                  <p className="form-help">Selected module</p>
                  <strong>
                    {application.selectedModule?.replaceAll("_", " ") ||
                      "Not selected"}
                  </strong>
                </div>
                {application.joiningFeeStatus === "PAID" && (
                  <div style={{ marginBottom: 14 }}>
                    <p className="form-help">Registration fee</p>
                    <strong>Paid</strong>
                  </div>
                )}
                <div style={{ marginBottom: 14 }}>
                  <p className="form-help">Application reference</p>
                  <strong style={{ fontSize: 11, overflowWrap: "anywhere" }}>
                    {applicationId}
                  </strong>
                </div>
                {application.updatedAt?.toDate && (
                  <div>
                    <p className="form-help">Last updated</p>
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
              <div className="auth-error" style={{ marginBottom: 18 }}>
                <strong>Administrator feedback:</strong>{" "}
                {application.rejectionReason}
              </div>
            )}

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            {isWaiting && (
              <p className="form-help" style={{ marginBottom: 12 }}>
                This page updates by itself when JuERP reviews your
                application.
              </p>
            )}

            {status === "ACTIVE" && (
              <button
                className="auth-submit"
                type="button"
                onClick={() => router.push("/dashboard")}
              >
                Continue to vendor dashboard →
              </button>
            )}

            {status === "DRAFT" && application && (
              <button
                className="auth-submit"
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
                Continue onboarding →
              </button>
            )}

            {status === "REJECTED" && (
              <button
                className="auth-submit"
                type="button"
                onClick={() => router.push(ONBOARDING_ROUTES.PROFILE)}
              >
                Edit and resubmit →
              </button>
            )}

            <button
              className="button button-secondary button-full"
              type="button"
              style={{ marginTop: 12 }}
              onClick={handleSignOut}
            >
              Sign out
            </button>
          </>
        )}
      </section>
    </main>
  );
}