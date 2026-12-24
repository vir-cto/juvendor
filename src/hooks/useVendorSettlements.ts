// "use client";

// import { useCallback, useEffect, useState } from "react";
// import { onAuthStateChanged } from "firebase/auth";
// import { auth } from "@/lib/firebase/config";

// export type VendorSettlement = {
//   id: string;
//   applicationId?: string;
//   settlementNumber?: string;
//   periodStart?: string;
//   periodEnd?: string;
//   grossAmount?: number;
//   commissionAmount?: number;
//   taxAmount?: number;
//   adjustmentAmount?: number;
//   netAmount?: number;
//   currency?: string;
//   status?: string;
//   payoutReference?: string;
//   createdAt?: string;
//   paidAt?: string | null;
//   [key: string]: unknown;
// };

// type SettlementSummary = {
//   totalGross: number;
//   totalCommission: number;
//   totalNet: number;
//   pendingAmount: number;
//   paidAmount: number;
//   currency: string;
// };

// type SettlementResponse = {
//   settlements: VendorSettlement[];
//   summary?: Partial<SettlementSummary>;
// };

// type UseVendorSettlementsReturn = {
//   settlements: VendorSettlement[];
//   summary: SettlementSummary;
//   loading: boolean;
//   error: string | null;
//   refresh: () => Promise<void>;
// };

// const EMPTY_SUMMARY: SettlementSummary = {
//   totalGross: 0,
//   totalCommission: 0,
//   totalNet: 0,
//   pendingAmount: 0,
//   paidAmount: 0,
//   currency: "INR",
// };

// export function useVendorSettlements(
//   explicitApplicationId?: string,
// ): UseVendorSettlementsReturn {
//   const [settlements, setSettlements] = useState<VendorSettlement[]>([]);
//   const [summary, setSummary] =
//     useState<SettlementSummary>(EMPTY_SUMMARY);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [refreshKey, setRefreshKey] = useState(0);

//   const refresh = useCallback(async () => {
//     setRefreshKey((value) => value + 1);
//   }, []);

//   useEffect(() => {
//     let cancelled = false;
//     let requestController: AbortController | null = null;

//     const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
//       requestController?.abort();
//       requestController = null;

//       if (cancelled) return;

//       if (!user) {
//         setSettlements([]);
//         setSummary(EMPTY_SUMMARY);
//         setError("Please sign in to view settlement information.");
//         setLoading(false);
//         return;
//       }

//       let applicationId = explicitApplicationId ?? null;

//       if (!applicationId && typeof window !== "undefined") {
//         applicationId =
//           window.sessionStorage.getItem("vendorApplicationId") ||
//           window.sessionStorage.getItem("applicationId");
//       }

//       if (!applicationId) {
//         setSettlements([]);
//         setSummary(EMPTY_SUMMARY);
//         setError("Vendor application ID is missing.");
//         setLoading(false);
//         return;
//       }

//       requestController = new AbortController();
//       const controller = requestController;

//       setLoading(true);
//       setError(null);

//       try {
//         const idToken = await user.getIdToken();

//         const response = await fetch(
//           `/api/vendor/settlements?applicationId=${encodeURIComponent(
//             applicationId,
//           )}`,
//           {
//             method: "GET",
//             headers: {
//               Authorization: `Bearer ${idToken}`,
//               Accept: "application/json",
//             },
//             cache: "no-store",
//             signal: controller.signal,
//           },
//         );

//         const result = (await response.json().catch(() => ({}))) as
//           | SettlementResponse
//           | { error?: string; message?: string };

//         if (!response.ok) {
//           const message =
//             "error" in result
//               ? result.error
//               : "message" in result
//                 ? result.message
//                 : undefined;

//           throw new Error(
//             message || "Unable to load settlement information.",
//           );
//         }

//         if (cancelled || controller.signal.aborted) return;

//         const responseData = result as SettlementResponse;
//         const records = Array.isArray(responseData.settlements)
//           ? responseData.settlements
//           : [];

//         setSettlements(records);

//         const apiSummary = responseData.summary ?? {};

//         setSummary({
//           totalGross: Number(apiSummary.totalGross ?? 0),
//           totalCommission: Number(apiSummary.totalCommission ?? 0),
//           totalNet: Number(apiSummary.totalNet ?? 0),
//           pendingAmount: Number(apiSummary.pendingAmount ?? 0),
//           paidAmount: Number(apiSummary.paidAmount ?? 0),
//           currency: apiSummary.currency ?? "INR",
//         });

//         setError(null);
//       } catch (requestError) {
//         if (
//           cancelled ||
//           (requestError instanceof Error &&
//             requestError.name === "AbortError")
//         ) {
//           return;
//         }

//         setSettlements([]);
//         setSummary(EMPTY_SUMMARY);
//         setError(
//           requestError instanceof Error
//             ? requestError.message
//             : "Unable to load settlement information.",
//         );
//       } finally {
//         if (!cancelled && !controller.signal.aborted) {
//           setLoading(false);
//         }
//       }
//     });

//     return () => {
//       cancelled = true;
//       requestController?.abort();
//       unsubscribeAuth();
//     };
//   }, [explicitApplicationId, refreshKey]);

//   return {
//     settlements,
//     summary,
//     loading,
//     error,
//     refresh,
//   };
// }

// export default useVendorSettlements;











"use client";

import { useCallback, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";

import { auth } from "@/lib/firebase/config";
import { getStoredApplicationId } from "@/lib/firebase/firestore";

export type VendorSettlement = {
  id: string;
  applicationId?: string;
  settlementNumber?: string;
  periodStart?: string;
  periodEnd?: string;
  grossAmount?: number;
  commissionAmount?: number;
  taxAmount?: number;
  adjustmentAmount?: number;
  netAmount?: number;
  currency?: string;
  status?: string;
  payoutReference?: string;
  createdAt?: string;
  paidAt?: string | null;
  [key: string]: unknown;
};

type SettlementSummary = {
  totalGross: number;
  totalCommission: number;
  totalNet: number;
  pendingAmount: number;
  paidAmount: number;
  currency: string;
};

type SettlementResponse = {
  settlements: VendorSettlement[];
  summary?: Partial<SettlementSummary>;
};

type UseVendorSettlementsReturn = {
  settlements: VendorSettlement[];
  summary: SettlementSummary;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

const EMPTY_SUMMARY: SettlementSummary = {
  totalGross: 0,
  totalCommission: 0,
  totalNet: 0,
  pendingAmount: 0,
  paidAmount: 0,
  currency: "INR",
};

export function useVendorSettlements(
  explicitApplicationId?: string,
): UseVendorSettlementsReturn {
  const [settlements, setSettlements] = useState<VendorSettlement[]>([]);
  const [summary, setSummary] =
    useState<SettlementSummary>(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(async () => {
    setRefreshKey((value) => value + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let requestController: AbortController | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      requestController?.abort();
      requestController = null;

      if (cancelled) return;

      if (!user) {
        setSettlements([]);
        setSummary(EMPTY_SUMMARY);
        setError("Please sign in to view settlement information.");
        setLoading(false);
        return;
      }

      const applicationId =
        explicitApplicationId ?? getStoredApplicationId();

      if (!applicationId) {
        setSettlements([]);
        setSummary(EMPTY_SUMMARY);
        setError("Vendor application ID is missing.");
        setLoading(false);
        return;
      }

      requestController = new AbortController();
      const controller = requestController;

      setLoading(true);
      setError(null);

      try {
        const idToken = await user.getIdToken();

        const response = await fetch(
          `/api/vendors/settlements?applicationId=${encodeURIComponent(
            applicationId,
          )}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${idToken}`,
              Accept: "application/json",
            },
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const result = (await response.json().catch(() => ({}))) as
          | SettlementResponse
          | { error?: string; message?: string };

        if (!response.ok) {
          const message =
            "error" in result
              ? result.error
              : "message" in result
                ? result.message
                : undefined;

          throw new Error(
            message || "Unable to load settlement information.",
          );
        }

        if (cancelled || controller.signal.aborted) return;

        const responseData = result as SettlementResponse;
        const records = Array.isArray(responseData.settlements)
          ? responseData.settlements
          : [];

        setSettlements(records);

        const apiSummary = responseData.summary ?? {};

        setSummary({
          totalGross: Number(apiSummary.totalGross ?? 0),
          totalCommission: Number(apiSummary.totalCommission ?? 0),
          totalNet: Number(apiSummary.totalNet ?? 0),
          pendingAmount: Number(apiSummary.pendingAmount ?? 0),
          paidAmount: Number(apiSummary.paidAmount ?? 0),
          currency: apiSummary.currency ?? "INR",
        });

        setError(null);
      } catch (requestError) {
        if (
          cancelled ||
          (requestError instanceof Error &&
            requestError.name === "AbortError")
        ) {
          return;
        }

        setSettlements([]);
        setSummary(EMPTY_SUMMARY);
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load settlement information.",
        );
      } finally {
        if (!cancelled && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    });

    return () => {
      cancelled = true;
      requestController?.abort();
      unsubscribeAuth();
    };
  }, [explicitApplicationId, refreshKey]);

  return {
    settlements,
    summary,
    loading,
    error,
    refresh,
  };
}

export default useVendorSettlements;