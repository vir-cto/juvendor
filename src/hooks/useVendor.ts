// "use client";

// import { useEffect, useState } from "react";
// import {
//   collection,
//   doc,
//   onSnapshot,
//   query,
//   where,
//   limit,
//   orderBy,
//   type DocumentData,
// } from "firebase/firestore";
// import { onAuthStateChanged } from "firebase/auth";
// import { auth, db } from "@/lib/firebase/config";

// export type VendorStatus =
//   | "DRAFT"
//   | "SUBMITTED"
//   | "PENDING"
//   | "UNDER_REVIEW"
//   | "ACTIVE"
//   | "APPROVED"
//   | "REJECTED"
//   | "SUSPENDED"
//   | "INACTIVE"
//   | string;

// export type VendorApplication = {
//   id: string;
//   ownerUid: string;
//   vendorId?: string;
//   selectedModule?: string;
//   moduleId?: string;
//   fullName?: string;
//   email?: string;
//   phone?: string;
//   businessName?: string;
//   businessType?: string;
//   description?: string;
//   address?: string;
//   city?: string;
//   stateName?: string;
//   pincode?: string;
//   vendorStatus?: VendorStatus;
//   accountStatus?: string;
//   verificationStatus?: string;
//   onboardingStep?: string;
//   bankDetailsSubmitted?: boolean;
//   createdAt?: unknown;
//   updatedAt?: unknown;
//   [key: string]: unknown;
// };

// type UseVendorOptions = {
//   applicationId?: string;
// };

// type UseVendorReturn = {
//   vendor: VendorApplication | null;
//   applicationId: string | null;
//   loading: boolean;
//   error: string | null;
//   refresh: () => void;
// };

// function toVendor(
//   id: string,
//   data: DocumentData,
// ): VendorApplication {
//   return {
//     ...data,
//     id,
//     ownerUid: String(data.ownerUid ?? ""),
//   } as VendorApplication;
// }

// export function useVendor(
//   options: UseVendorOptions = {},
// ): UseVendorReturn {
//   const [vendor, setVendor] = useState<VendorApplication | null>(null);
//   const [applicationId, setApplicationId] = useState<string | null>(
//     options.applicationId ?? null,
//   );
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [refreshKey, setRefreshKey] = useState(0);

//   useEffect(() => {
//     if (options.applicationId) {
//       setApplicationId(options.applicationId);
//     }
//   }, [options.applicationId]);

//   useEffect(() => {
//     let unsubscribeVendor: (() => void) | undefined;
//     let unsubscribeApplications: (() => void) | undefined;
//     let cancelled = false;

//     setLoading(true);
//     setError(null);

//     const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
//       unsubscribeVendor?.();
//       unsubscribeApplications?.();
//       unsubscribeVendor = undefined;
//       unsubscribeApplications = undefined;

//       if (cancelled) return;

//       if (!user) {
//         setVendor(null);
//         setApplicationId(null);
//         setError("Please sign in to view your vendor application.");
//         setLoading(false);
//         return;
//       }

//       let selectedId = options.applicationId ?? null;

//       if (!selectedId && typeof window !== "undefined") {
//         selectedId =
//           window.sessionStorage.getItem("vendorApplicationId") ||
//           window.sessionStorage.getItem("applicationId");
//       }

//       if (selectedId) {
//         setApplicationId(selectedId);

//         unsubscribeVendor = onSnapshot(
//           doc(db, "vendors", selectedId),
//           (snapshot) => {
//             if (cancelled) return;

//             if (!snapshot.exists()) {
//               setVendor(null);
//               setError("Vendor application not found.");
//               setLoading(false);
//               return;
//             }

//             const data = snapshot.data();

//             if (data.ownerUid !== user.uid) {
//               setVendor(null);
//               setError("You do not have access to this vendor application.");
//               setLoading(false);
//               return;
//             }

//             setVendor(toVendor(snapshot.id, data));
//             setError(null);
//             setLoading(false);
//           },
//           (snapshotError) => {
//             if (cancelled) return;
//             setVendor(null);
//             setError(snapshotError.message);
//             setLoading(false);
//           },
//         );

//         return;
//       }

//       const applicationsQuery = query(
//         collection(db, "vendors"),
//         where("ownerUid", "==", user.uid),
//         orderBy("updatedAt", "desc"),
//         limit(1),
//       );

//       unsubscribeApplications = onSnapshot(
//         applicationsQuery,
//         (snapshot) => {
//           if (cancelled) return;

//           if (snapshot.empty) {
//             setVendor(null);
//             setApplicationId(null);
//             setError(null);
//             setLoading(false);
//             return;
//           }

//           const first = snapshot.docs[0];
//           const application = toVendor(first.id, first.data());

//           if (application.ownerUid !== user.uid) {
//             setVendor(null);
//             setError("You do not have access to this vendor application.");
//             setLoading(false);
//             return;
//           }

//           setVendor(application);
//           setApplicationId(first.id);

//           if (typeof window !== "undefined") {
//             window.sessionStorage.setItem(
//               "vendorApplicationId",
//               first.id,
//             );
//           }

//           setError(null);
//           setLoading(false);
//         },
//         (snapshotError) => {
//           if (cancelled) return;
//           setVendor(null);
//           setError(snapshotError.message);
//           setLoading(false);
//         },
//       );
//     });

//     return () => {
//       cancelled = true;
//       unsubscribeAuth();
//       unsubscribeVendor?.();
//       unsubscribeApplications?.();
//     };
//   }, [options.applicationId, refreshKey]);

//   return {
//     vendor,
//     applicationId,
//     loading,
//     error,
//     refresh: () => setRefreshKey((value) => value + 1),
//   };
// }

// export default useVendor;













"use client";

import { useEffect, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  limit,
  orderBy,
  type DocumentData,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

import { auth, db } from "@/lib/firebase/config";
import {
  getStoredApplicationId,
  setStoredApplicationId,
} from "@/lib/firebase/firestore";

export type VendorStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "PENDING"
  | "UNDER_REVIEW"
  | "ACTIVE"
  | "APPROVED"
  | "REJECTED"
  | "SUSPENDED"
  | "INACTIVE"
  | string;

export type VendorApplication = {
  id: string;
  ownerUid: string;
  vendorId?: string;
  selectedModule?: string;
  moduleId?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  businessName?: string;
  businessType?: string;
  description?: string;
  address?: string;
  city?: string;
  stateName?: string;
  pincode?: string;
  vendorStatus?: VendorStatus;
  accountStatus?: string;
  verificationStatus?: string;
  onboardingStep?: string;
  bankDetailsSubmitted?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  [key: string]: unknown;
};

type UseVendorOptions = {
  applicationId?: string;
};

type UseVendorReturn = {
  vendor: VendorApplication | null;
  applicationId: string | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
};

function toVendor(id: string, data: DocumentData): VendorApplication {
  return {
    ...data,
    id,
    ownerUid: String(data.ownerUid ?? ""),
  } as VendorApplication;
}

export function useVendor(
  options: UseVendorOptions = {},
): UseVendorReturn {
  const [vendor, setVendor] = useState<VendorApplication | null>(null);
  const [applicationId, setApplicationId] = useState<string | null>(
    options.applicationId ?? null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (options.applicationId) {
      setApplicationId(options.applicationId);
    }
  }, [options.applicationId]);

  useEffect(() => {
    let unsubscribeVendor: (() => void) | undefined;
    let unsubscribeApplications: (() => void) | undefined;
    let cancelled = false;

    setLoading(true);
    setError(null);

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      unsubscribeVendor?.();
      unsubscribeApplications?.();
      unsubscribeVendor = undefined;
      unsubscribeApplications = undefined;

      if (cancelled) return;

      if (!user) {
        setVendor(null);
        setApplicationId(null);
        setError("Please sign in to view your vendor application.");
        setLoading(false);
        return;
      }

      const selectedId =
        options.applicationId ?? getStoredApplicationId();

      if (selectedId) {
        setApplicationId(selectedId);

        unsubscribeVendor = onSnapshot(
          doc(db, "vendors", selectedId),
          (snapshot) => {
            if (cancelled) return;

            if (!snapshot.exists()) {
              setVendor(null);
              setError("Vendor application not found.");
              setLoading(false);
              return;
            }

            const data = snapshot.data();

            if (data.ownerUid !== user.uid) {
              setVendor(null);
              setError(
                "You do not have access to this vendor application.",
              );
              setLoading(false);
              return;
            }

            setVendor(toVendor(snapshot.id, data));
            setError(null);
            setLoading(false);
          },
          (snapshotError) => {
            if (cancelled) return;
            setVendor(null);
            setError(snapshotError.message);
            setLoading(false);
          },
        );

        return;
      }

      const applicationsQuery = query(
        collection(db, "vendors"),
        where("ownerUid", "==", user.uid),
        orderBy("updatedAt", "desc"),
        limit(1),
      );

      unsubscribeApplications = onSnapshot(
        applicationsQuery,
        (snapshot) => {
          if (cancelled) return;

          if (snapshot.empty) {
            setVendor(null);
            setApplicationId(null);
            setError(null);
            setLoading(false);
            return;
          }

          const first = snapshot.docs[0];
          const application = toVendor(first.id, first.data());

          if (application.ownerUid !== user.uid) {
            setVendor(null);
            setError(
              "You do not have access to this vendor application.",
            );
            setLoading(false);
            return;
          }

          setVendor(application);
          setApplicationId(first.id);
          setStoredApplicationId(first.id);

          setError(null);
          setLoading(false);
        },
        (snapshotError) => {
          if (cancelled) return;
          setVendor(null);
          setError(snapshotError.message);
          setLoading(false);
        },
      );
    });

    return () => {
      cancelled = true;
      unsubscribeAuth();
      unsubscribeVendor?.();
      unsubscribeApplications?.();
    };
  }, [options.applicationId, refreshKey]);

  return {
    vendor,
    applicationId,
    loading,
    error,
    refresh: () => setRefreshKey((value) => value + 1),
  };
}

export default useVendor;