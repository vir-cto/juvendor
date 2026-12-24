// "use client";

// import { useCallback, useEffect, useState } from "react";
// import {
//   doc,
//   getDoc,
//   onSnapshot,
//   updateDoc,
//   serverTimestamp,
// } from "firebase/firestore";
// import { onAuthStateChanged } from "firebase/auth";
// import { auth, db } from "@/lib/firebase/config";

// export type OnboardingStep =
//   | "PROFILE"
//   | "BUSINESS"
//   | "BANKING"
//   | "DOCUMENTS"
//   | "FEE_PAYMENT"
//   | "REVIEW"
//   | "SUBMITTED"
//   | "APPLICATION_STATUS";

// type OnboardingApplication = {
//   id: string;
//   ownerUid: string;
//   selectedModule?: string;
//   moduleId?: string;
//   onboardingStep?: OnboardingStep | string;
//   vendorStatus?: string;
//   accountStatus?: string;
//   businessName?: string;
//   [key: string]: unknown;
// };

// type UseOnboardingReturn = {
//   application: OnboardingApplication | null;
//   applicationId: string | null;
//   loading: boolean;
//   saving: boolean;
//   error: string | null;
//   saveStep: (
//     step: OnboardingStep,
//     fields?: Record<string, unknown>,
//   ) => Promise<void>;
//   refresh: () => Promise<void>;
// };

// const ALLOWED_FORM_FIELDS = new Set([
//   "fullName",
//   "phone",
//   "businessName",
//   "businessType",
//   "description",
//   "address",
//   "city",
//   "stateName",
//   "pincode",
//   "accountHolderName",
//   "bankName",
//   "branch",
//   "ifscCode",
//   "accountLast4",
//   "bankDetailsSubmitted",
// ]);

// const ALLOWED_STEPS = new Set<OnboardingStep>([
//   "PROFILE",
//   "BUSINESS",
//   "BANKING",
//   "DOCUMENTS",
//   "FEE_PAYMENT",
//   "REVIEW",
//   "SUBMITTED",
//   "APPLICATION_STATUS",
// ]);

// export function useOnboarding(
//   explicitApplicationId?: string,
// ): UseOnboardingReturn {
//   const [application, setApplication] =
//     useState<OnboardingApplication | null>(null);
//   const [applicationId, setApplicationId] = useState<string | null>(
//     explicitApplicationId ?? null,
//   );
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [refreshKey, setRefreshKey] = useState(0);

//   useEffect(() => {
//     if (explicitApplicationId) {
//       setApplicationId(explicitApplicationId);
//     }
//   }, [explicitApplicationId]);

//   useEffect(() => {
//     let unsubscribeApplication: (() => void) | undefined;
//     let cancelled = false;

//     const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
//       unsubscribeApplication?.();
//       unsubscribeApplication = undefined;

//       if (cancelled) return;

//       if (!user) {
//         setApplication(null);
//         setError("Please sign in to continue onboarding.");
//         setLoading(false);
//         return;
//       }

//       let id = explicitApplicationId ?? null;

//       if (!id && typeof window !== "undefined") {
//         id =
//           window.sessionStorage.getItem("vendorApplicationId") ||
//           window.sessionStorage.getItem("applicationId");
//       }

//       if (!id) {
//         setApplication(null);
//         setApplicationId(null);
//         setError("No onboarding application was selected.");
//         setLoading(false);
//         return;
//       }

//       setApplicationId(id);
//       setLoading(true);
//       setError(null);

//       unsubscribeApplication = onSnapshot(
//         doc(db, "vendors", id),
//         (snapshot) => {
//           if (cancelled) return;

//           if (!snapshot.exists()) {
//             setApplication(null);
//             setError("Onboarding application not found.");
//             setLoading(false);
//             return;
//           }

//           const data = snapshot.data();

//           if (data.ownerUid !== user.uid) {
//             setApplication(null);
//             setError("You do not have access to this application.");
//             setLoading(false);
//             return;
//           }

//           setApplication({
//             ...data,
//             id: snapshot.id,
//             ownerUid: user.uid,
//           } as OnboardingApplication);

//           setError(null);
//           setLoading(false);
//         },
//         (snapshotError) => {
//           if (cancelled) return;
//           setApplication(null);
//           setError(snapshotError.message);
//           setLoading(false);
//         },
//       );
//     });

//     return () => {
//       cancelled = true;
//       unsubscribeAuth();
//       unsubscribeApplication?.();
//     };
//   }, [explicitApplicationId, refreshKey]);

//   const saveStep = useCallback(
//     async (
//       step: OnboardingStep,
//       fields: Record<string, unknown> = {},
//     ) => {
//       const user = auth.currentUser;

//       if (!user) throw new Error("Please sign in to continue.");
//       if (!applicationId) throw new Error("Application ID is missing.");
//       if (!ALLOWED_STEPS.has(step)) {
//         throw new Error("Invalid onboarding step.");
//       }

//       const sanitizedFields: Record<string, unknown> = {};

//       for (const [key, value] of Object.entries(fields)) {
//         if (!ALLOWED_FORM_FIELDS.has(key)) {
//           throw new Error(`The field "${key}" cannot be edited here.`);
//         }

//         sanitizedFields[key] = value;
//       }

//       setSaving(true);
//       setError(null);

//       try {
//         const applicationRef = doc(db, "vendors", applicationId);
//         const snapshot = await getDoc(applicationRef);

//         if (!snapshot.exists()) {
//           throw new Error("Onboarding application not found.");
//         }

//         if (snapshot.data().ownerUid !== user.uid) {
//           throw new Error("You cannot edit this application.");
//         }

//         const currentStatus = String(
//           snapshot.data().vendorStatus ?? "DRAFT",
//         ).toUpperCase();

//         if (
//           currentStatus === "ACTIVE" ||
//           currentStatus === "APPROVED" ||
//           currentStatus === "SUSPENDED" ||
//           currentStatus === "REJECTED"
//         ) {
//           throw new Error(
//             "This application is no longer editable through onboarding.",
//           );
//         }

//         await updateDoc(applicationRef, {
//           ...sanitizedFields,
//           onboardingStep: step,
//           updatedAt: serverTimestamp(),
//         });
//       } catch (saveError) {
//         const message =
//           saveError instanceof Error
//             ? saveError.message
//             : "Unable to save onboarding details.";

//         setError(message);
//         throw saveError;
//       } finally {
//         setSaving(false);
//       }
//     },
//     [applicationId],
//   );

//   const refresh = useCallback(async () => {
//     setRefreshKey((value) => value + 1);
//   }, []);

//   return {
//     application,
//     applicationId,
//     loading,
//     saving,
//     error,
//     saveStep,
//     refresh,
//   };
// }

// export default useOnboarding;

















"use client";

import { useCallback, useEffect, useState } from "react";
import {
  doc,
  getDoc,
  onSnapshot,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "@/lib/firebase/config";
import { SESSION_KEYS, waitForUser } from "@/lib/onboarding/flow";

export type OnboardingStep =
  | "PROFILE"
  | "BUSINESS"
  | "BANKING"
  | "DOCUMENTS"
  | "FEE_PAYMENT"
  | "PAYMENT_STATUS"
  | "REVIEW"
  | "SUBMITTED"
  | "APPLICATION_STATUS";

type OnboardingApplication = {
  id: string;
  ownerUid: string;
  selectedModule?: string;
  moduleId?: string;
  onboardingStep?: OnboardingStep | string;
  vendorStatus?: string;
  accountStatus?: string;
  businessName?: string;
  [key: string]: unknown;
};

type UseOnboardingReturn = {
  application: OnboardingApplication | null;
  applicationId: string | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
  saveStep: (
    step: OnboardingStep,
    fields?: Record<string, unknown>,
  ) => Promise<void>;
  refresh: () => Promise<void>;
};

// Field names match what the onboarding pages write to the vendor document.
const ALLOWED_FORM_FIELDS = new Set([
  "fullName",
  "phone",
  "email",
  "businessName",
  "businessType",
  "description",
  "address",
  "city",
  "stateName",
  "pincode",
  "latitude",
  "longitude",
  "servicePincodes",
  "bankAccountHolder",
  "bankName",
  "bankBranch",
  "bankIfsc",
  "bankAccountLast4",
  "bankDetailsSubmitted",
  "documentsSubmitted",
  "documentTypesSubmitted",
]);

const ALLOWED_STEPS = new Set<OnboardingStep>([
  "PROFILE",
  "BUSINESS",
  "BANKING",
  "DOCUMENTS",
  "FEE_PAYMENT",
  "PAYMENT_STATUS",
  "REVIEW",
  "SUBMITTED",
  "APPLICATION_STATUS",
]);

// A vendor may edit while the application is a draft or after a rejection.
const EDITABLE_STATUSES = new Set(["DRAFT", "REJECTED"]);

export function useOnboarding(
  explicitApplicationId?: string,
): UseOnboardingReturn {
  const [application, setApplication] =
    useState<OnboardingApplication | null>(null);
  const [applicationId, setApplicationId] = useState<string | null>(
    explicitApplicationId ?? null,
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (explicitApplicationId) {
      setApplicationId(explicitApplicationId);
    }
  }, [explicitApplicationId]);

  useEffect(() => {
    let unsubscribeApplication: (() => void) | undefined;
    let cancelled = false;

    async function start() {
      const user = await waitForUser();

      if (cancelled) return;

      if (!user) {
        setApplication(null);
        setError("Please sign in to continue onboarding.");
        setLoading(false);
        return;
      }

      let id = explicitApplicationId ?? null;

      if (!id && typeof window !== "undefined") {
        id = window.sessionStorage.getItem(SESSION_KEYS.applicationId);
      }

      if (!id) {
        setApplication(null);
        setApplicationId(null);
        setError("No onboarding application was selected.");
        setLoading(false);
        return;
      }

      setApplicationId(id);
      setLoading(true);
      setError(null);

      unsubscribeApplication = onSnapshot(
        doc(db, "vendors", id),
        (snapshot) => {
          if (cancelled) return;

          if (!snapshot.exists()) {
            setApplication(null);
            setError("Onboarding application not found.");
            setLoading(false);
            return;
          }

          const data = snapshot.data();

          if (data.ownerUid !== user.uid) {
            setApplication(null);
            setError("You do not have access to this application.");
            setLoading(false);
            return;
          }

          setApplication({
            ...data,
            id: snapshot.id,
            ownerUid: user.uid,
          } as OnboardingApplication);

          setError(null);
          setLoading(false);
        },
        (snapshotError) => {
          if (cancelled) return;
          setApplication(null);
          setError(snapshotError.message);
          setLoading(false);
        },
      );
    }

    void start();

    return () => {
      cancelled = true;
      unsubscribeApplication?.();
    };
  }, [explicitApplicationId, refreshKey]);

  const saveStep = useCallback(
    async (
      step: OnboardingStep,
      fields: Record<string, unknown> = {},
    ) => {
      const user = auth.currentUser;

      if (!user) throw new Error("Please sign in to continue.");
      if (!applicationId) throw new Error("Application ID is missing.");
      if (!ALLOWED_STEPS.has(step)) {
        throw new Error("Invalid onboarding step.");
      }

      const sanitizedFields: Record<string, unknown> = {};

      for (const [key, value] of Object.entries(fields)) {
        if (!ALLOWED_FORM_FIELDS.has(key)) {
          throw new Error(`The field "${key}" cannot be edited here.`);
        }

        sanitizedFields[key] = value;
      }

      setSaving(true);
      setError(null);

      try {
        const applicationRef = doc(db, "vendors", applicationId);
        const snapshot = await getDoc(applicationRef);

        if (!snapshot.exists()) {
          throw new Error("Onboarding application not found.");
        }

        if (snapshot.data().ownerUid !== user.uid) {
          throw new Error("You cannot edit this application.");
        }

        const currentStatus = String(
          snapshot.data().vendorStatus ?? "DRAFT",
        ).toUpperCase();

        if (!EDITABLE_STATUSES.has(currentStatus)) {
          throw new Error(
            "This application is no longer editable through onboarding.",
          );
        }

        await updateDoc(applicationRef, {
          ...sanitizedFields,
          onboardingStep: step,
          updatedAt: serverTimestamp(),
        });
      } catch (saveError) {
        const message =
          saveError instanceof Error
            ? saveError.message
            : "Unable to save onboarding details.";

        setError(message);
        throw saveError;
      } finally {
        setSaving(false);
      }
    },
    [applicationId],
  );

  const refresh = useCallback(async () => {
    setRefreshKey((value) => value + 1);
  }, []);

  return {
    application,
    applicationId,
    loading,
    saving,
    error,
    saveStep,
    refresh,
  };
}

export default useOnboarding;