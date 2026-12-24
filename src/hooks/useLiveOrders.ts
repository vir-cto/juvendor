// "use client";

// import { useEffect, useMemo, useState } from "react";
// import {
//   collection,
//   onSnapshot,
//   query,
//   where,
//   type DocumentData,
// } from "firebase/firestore";
// import { onAuthStateChanged } from "firebase/auth";
// import { auth, db } from "@/lib/firebase/config";

// export type VendorOrder = {
//   id: string;
//   applicationId?: string;
//   ownerUid?: string;
//   orderNumber?: string;
//   customerName?: string;
//   customerPhone?: string;
//   items?: unknown[];
//   subtotal?: number;
//   deliveryFee?: number;
//   total?: number;
//   paymentStatus?: string;
//   orderStatus?: string;
//   status?: string;
//   createdAt?: unknown;
//   updatedAt?: unknown;
//   [key: string]: unknown;
// };

// type UseLiveOrdersReturn = {
//   orders: VendorOrder[];
//   activeOrders: VendorOrder[];
//   newOrdersCount: number;
//   activeOrdersCount: number;
//   completedOrdersCount: number;
//   loading: boolean;
//   error: string | null;
// };

// const ACTIVE_STATUSES = new Set([
//   "NEW",
//   "PLACED",
//   "ACCEPTED",
//   "CONFIRMED",
//   "PREPARING",
//   "READY",
//   "READY_FOR_PICKUP",
//   "OUT_FOR_DELIVERY",
//   "IN_PROGRESS",
// ]);

// function normalizeStatus(order: VendorOrder): string {
//   return String(order.orderStatus ?? order.status ?? "NEW")
//     .trim()
//     .toUpperCase()
//     .replace(/[\s-]+/g, "_");
// }

// function mapOrder(
//   id: string,
//   data: DocumentData,
// ): VendorOrder {
//   return {
//     ...data,
//     id,
//   } as VendorOrder;
// }

// export function useLiveOrders(
//   explicitApplicationId?: string,
// ): UseLiveOrdersReturn {
//   const [orders, setOrders] = useState<VendorOrder[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     let unsubscribeOrders: (() => void) | undefined;
//     let cancelled = false;

//     const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
//       unsubscribeOrders?.();
//       unsubscribeOrders = undefined;

//       if (cancelled) return;

//       if (!user) {
//         setOrders([]);
//         setError("Please sign in to view orders.");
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
//         setOrders([]);
//         setError("Vendor application ID is missing.");
//         setLoading(false);
//         return;
//       }

//       setLoading(true);
//       setError(null);

//       const ordersQuery = query(
//         collection(db, "orders"),
//         where("applicationId", "==", applicationId),
//       );

//       unsubscribeOrders = onSnapshot(
//         ordersQuery,
//         (snapshot) => {
//           if (cancelled) return;

//           const records = snapshot.docs
//             .map((item) => mapOrder(item.id, item.data()))
//             .filter(
//               (order) =>
//                 !order.ownerUid || order.ownerUid === user.uid,
//             );

//           records.sort((a, b) => {
//             const aTime =
//               typeof (a.createdAt as { toDate?: () => Date })?.toDate ===
//               "function"
//                 ? (
//                     a.createdAt as { toDate: () => Date }
//                   ).toDate().getTime()
//                 : 0;

//             const bTime =
//               typeof (b.createdAt as { toDate?: () => Date })?.toDate ===
//               "function"
//                 ? (
//                     b.createdAt as { toDate: () => Date }
//                   ).toDate().getTime()
//                 : 0;

//             return bTime - aTime;
//           });

//           setOrders(records);
//           setLoading(false);
//           setError(null);
//         },
//         (snapshotError) => {
//           if (cancelled) return;
//           setOrders([]);
//           setError(snapshotError.message);
//           setLoading(false);
//         },
//       );
//     });

//     return () => {
//       cancelled = true;
//       unsubscribeAuth();
//       unsubscribeOrders?.();
//     };
//   }, [explicitApplicationId]);

//   const activeOrders = useMemo(
//     () => orders.filter((order) => ACTIVE_STATUSES.has(normalizeStatus(order))),
//     [orders],
//   );

//   const newOrdersCount = useMemo(
//     () =>
//       orders.filter((order) =>
//         ["NEW", "PLACED"].includes(normalizeStatus(order)),
//       ).length,
//     [orders],
//   );

//   const completedOrdersCount = useMemo(
//     () =>
//       orders.filter((order) =>
//         ["COMPLETED", "DELIVERED"].includes(normalizeStatus(order)),
//       ).length,
//     [orders],
//   );

//   return {
//     orders,
//     activeOrders,
//     newOrdersCount,
//     activeOrdersCount: activeOrders.length,
//     completedOrdersCount,
//     loading,
//     error,
//   };
// }

// export default useLiveOrders;











// "use client";

// import { useEffect, useMemo, useState } from "react";
// import {
//   collection,
//   onSnapshot,
//   query,
//   where,
//   type DocumentData,
// } from "firebase/firestore";
// import { onAuthStateChanged } from "firebase/auth";
// import { auth, db } from "@/lib/firebase/config";

// /**
//  * Vendor-facing order shape.
//  * Financial fields are stored snapshots — never recalculated on the client.
//  */
// export type VendorOrder = {
//   id: string;
//   applicationId?: string;
//   ownerUid?: string;
//   orderNumber?: string;
//   customerName?: string;
//   customerPhone?: string;
//   items?: unknown[];
//   /** Amounts may be in rupees (legacy) or paise — pages should normalise. */
//   subtotal?: number;
//   deliveryFee?: number;
//   total?: number;
//   totalAmountPaise?: number;
//   paymentStatus?: string;
//   orderStatus?: string;
//   status?: string;
//   moduleId?: string;
//   createdAt?: unknown;
//   updatedAt?: unknown;
//   [key: string]: unknown;
// };

// type UseLiveOrdersReturn = {
//   orders: VendorOrder[];
//   activeOrders: VendorOrder[];
//   newOrdersCount: number;
//   activeOrdersCount: number;
//   completedOrdersCount: number;
//   loading: boolean;
//   error: string | null;
// };

// /** Statuses that still need vendor attention (before captain / completion). */
// const ACTIVE_STATUSES = new Set([
//   "PLACED",
//   "PENDING",
//   "PAID",
//   "ACCEPTED",
//   "CONFIRMED",
//   "PREPARING",
//   "READY",
//   "READY_FOR_PICKUP",
//   "IN_PROGRESS",
// ]);

// /** Statuses that count as "new" (awaiting accept). */
// const NEW_STATUSES = new Set(["PLACED", "PENDING", "PAID"]);

// /** Terminal / completed statuses. */
// const COMPLETED_STATUSES = new Set([
//   "COMPLETED",
//   "DELIVERED",
//   "CANCELLED",
//   "REJECTED",
// ]);

// function normalizeStatus(order: VendorOrder): string {
//   return String(order.orderStatus ?? order.status ?? "PLACED")
//     .trim()
//     .toUpperCase()
//     .replace(/[\s-]+/g, "_");
// }

// function toMillis(value: unknown): number {
//   if (
//     typeof value === "object" &&
//     value !== null &&
//     "toMillis" in value &&
//     typeof (value as { toMillis: () => number }).toMillis === "function"
//   ) {
//     return (value as { toMillis: () => number }).toMillis();
//   }

//   if (
//     typeof value === "object" &&
//     value !== null &&
//     "toDate" in value &&
//     typeof (value as { toDate: () => Date }).toDate === "function"
//   ) {
//     return (value as { toDate: () => Date }).toDate().getTime();
//   }

//   if (typeof value === "string" || typeof value === "number") {
//     const ms = new Date(value).getTime();
//     return Number.isFinite(ms) ? ms : 0;
//   }

//   return 0;
// }

// function mapOrder(id: string, data: DocumentData): VendorOrder {
//   return {
//     ...data,
//     id,
//     applicationId: data.applicationId ? String(data.applicationId) : undefined,
//     ownerUid: data.ownerUid ? String(data.ownerUid) : undefined,
//     orderNumber: data.orderNumber
//       ? String(data.orderNumber)
//       : data.orderReference
//         ? String(data.orderReference)
//         : id,
//     customerName: data.customerName
//       ? String(data.customerName)
//       : data.customer?.name
//         ? String(data.customer.name)
//         : undefined,
//     customerPhone: data.customerPhone
//       ? String(data.customerPhone)
//       : data.customer?.phone
//         ? String(data.customer.phone)
//         : undefined,
//     orderStatus: data.orderStatus
//       ? String(data.orderStatus)
//       : data.status
//         ? String(data.status)
//         : "PLACED",
//     paymentStatus: data.paymentStatus
//       ? String(data.paymentStatus)
//       : undefined,
//     moduleId: data.moduleId ? String(data.moduleId) : undefined,
//   } as VendorOrder;
// }

// /**
//  * Real-time orders for the signed-in vendor application.
//  *
//  * Prefer passing `explicitApplicationId` from `useVendorDashboard()`.
//  * Falls back to sessionStorage only for developer-preview sessions.
//  */
// export function useLiveOrders(
//   explicitApplicationId?: string
// ): UseLiveOrdersReturn {
//   const [orders, setOrders] = useState<VendorOrder[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     let unsubscribeOrders: (() => void) | undefined;
//     let cancelled = false;

//     const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
//       unsubscribeOrders?.();
//       unsubscribeOrders = undefined;

//       if (cancelled) return;

//       if (!user) {
//         setOrders([]);
//         setError("Please sign in to view orders.");
//         setLoading(false);
//         return;
//       }

//       let applicationId = explicitApplicationId ?? null;

//       if (!applicationId && typeof window !== "undefined") {
//         applicationId =
//           window.sessionStorage.getItem("vendorApplicationId") ||
//           window.sessionStorage.getItem("applicationId") ||
//           null;
//       }

//       if (!applicationId) {
//         setOrders([]);
//         setError("Vendor application ID is missing.");
//         setLoading(false);
//         return;
//       }

//       setLoading(true);
//       setError(null);

//       // Query by applicationId; ownership is enforced client-side
//       // and must also be enforced by Firestore rules.
//       const ordersQuery = query(
//         collection(db, "orders"),
//         where("applicationId", "==", applicationId)
//       );

//       unsubscribeOrders = onSnapshot(
//         ordersQuery,
//         (snapshot) => {
//           if (cancelled) return;

//           const records = snapshot.docs
//             .map((docSnap) => mapOrder(docSnap.id, docSnap.data()))
//             .filter(
//               (order) => !order.ownerUid || order.ownerUid === user.uid
//             );

//           records.sort(
//             (a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)
//           );

//           setOrders(records);
//           setLoading(false);
//           setError(null);
//         },
//         (snapshotError) => {
//           if (cancelled) return;
//           setOrders([]);
//           setError(snapshotError.message);
//           setLoading(false);
//         }
//       );
//     });

//     return () => {
//       cancelled = true;
//       unsubscribeAuth();
//       unsubscribeOrders?.();
//     };
//   }, [explicitApplicationId]);

//   const activeOrders = useMemo(
//     () =>
//       orders.filter((order) =>
//         ACTIVE_STATUSES.has(normalizeStatus(order))
//       ),
//     [orders]
//   );

//   const newOrdersCount = useMemo(
//     () =>
//       orders.filter((order) =>
//         NEW_STATUSES.has(normalizeStatus(order))
//       ).length,
//     [orders]
//   );

//   const completedOrdersCount = useMemo(
//     () =>
//       orders.filter((order) =>
//         COMPLETED_STATUSES.has(normalizeStatus(order))
//       ).length,
//     [orders]
//   );

//   return {
//     orders,
//     activeOrders,
//     newOrdersCount,
//     activeOrdersCount: activeOrders.length,
//     completedOrdersCount,
//     loading,
//     error,
//   };
// }

// export default useLiveOrders;











"use client";

import { useEffect, useMemo, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
  type DocumentData,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

import { auth, db } from "@/lib/firebase/config";
import { getStoredApplicationId } from "@/lib/firebase/firestore";

/**
 * Vendor-facing order shape.
 * Financial fields are stored snapshots — never recalculated on the client.
 */
export type VendorOrder = {
  id: string;
  applicationId?: string;
  ownerUid?: string;
  orderNumber?: string;
  customerName?: string;
  customerPhone?: string;
  items?: unknown[];
  /** Amounts may be in rupees (legacy) or paise — pages should normalise. */
  subtotal?: number;
  deliveryFee?: number;
  total?: number;
  totalAmountPaise?: number;
  paymentStatus?: string;
  orderStatus?: string;
  status?: string;
  moduleId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  [key: string]: unknown;
};

type UseLiveOrdersReturn = {
  orders: VendorOrder[];
  activeOrders: VendorOrder[];
  newOrdersCount: number;
  activeOrdersCount: number;
  completedOrdersCount: number;
  loading: boolean;
  error: string | null;
};

const ACTIVE_STATUSES = new Set([
  "PLACED",
  "PENDING",
  "PAID",
  "ACCEPTED",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "OUT_FOR_DELIVERY",
  "READY_FOR_PICKUP",
  "PACKED",
  "PICKED_UP",
  "IN_PROGRESS",
]);
const NEW_STATUSES = new Set(["PLACED", "PENDING", "PAID"]);
const COMPLETED_STATUSES = new Set([
  "DELIVERED",
  "RETURNED",
  "AUTO_REJECTED",
  "EXPIRED",
  "CANCELLED",
  "REJECTED",
  "COMPLETED",
]);

function normalizeStatus(order: VendorOrder): string {
  return String(order.orderStatus ?? order.status ?? "PLACED")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
}

function toMillis(value: unknown): number {
  if (
    typeof value === "object" &&
    value !== null &&
    "toMillis" in value &&
    typeof (value as { toMillis: () => number }).toMillis === "function"
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }

  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().getTime();
  }

  if (typeof value === "string" || typeof value === "number") {
    const ms = new Date(value).getTime();
    return Number.isFinite(ms) ? ms : 0;
  }

  return 0;
}

function mapOrder(id: string, data: DocumentData): VendorOrder {
  return {
    ...data,
    id,
    applicationId: data.applicationId
      ? String(data.applicationId)
      : undefined,
    ownerUid: data.ownerUid ? String(data.ownerUid) : undefined,
    orderNumber: data.orderNumber
      ? String(data.orderNumber)
      : data.orderReference
        ? String(data.orderReference)
        : id,
    customerName: data.customerName
      ? String(data.customerName)
      : data.customer?.name
        ? String(data.customer.name)
        : undefined,
    customerPhone: data.customerPhone
      ? String(data.customerPhone)
      : data.customer?.phone
        ? String(data.customer.phone)
        : undefined,
    orderStatus: data.orderStatus
      ? String(data.orderStatus)
      : data.status
        ? String(data.status)
        : "PLACED",
    paymentStatus: data.paymentStatus
      ? String(data.paymentStatus)
      : undefined,
    moduleId: data.moduleId ? String(data.moduleId) : undefined,
  } as VendorOrder;
}

/**
 * Real-time orders for the signed-in vendor application.
 *
 * Prefer passing `explicitApplicationId` from `useVendorDashboard()`.
 * Falls back to getStoredApplicationId() for session continuity.
 */
export function useLiveOrders(
  explicitApplicationId?: string,
): UseLiveOrdersReturn {
  const [orders, setOrders] = useState<VendorOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribeOrders: (() => void) | undefined;
    let cancelled = false;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      unsubscribeOrders?.();
      unsubscribeOrders = undefined;

      if (cancelled) return;

      if (!user) {
        setOrders([]);
        setError("Please sign in to view orders.");
        setLoading(false);
        return;
      }

      const applicationId =
        explicitApplicationId ?? getStoredApplicationId();

      if (!applicationId) {
        setOrders([]);
        setError("Vendor application ID is missing.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      // Query by applicationId; ownership is enforced client-side
      // and must also be enforced by Firestore rules.
      const ordersQuery = query(
        collection(db, "vendor_orders"),
        where("applicationId", "==", applicationId),
      );

      unsubscribeOrders = onSnapshot(
        ordersQuery,
        (snapshot) => {
          if (cancelled) return;

          const records = snapshot.docs
            .map((docSnap) => mapOrder(docSnap.id, docSnap.data()))
            .filter(
              (order) => !order.ownerUid || order.ownerUid === user.uid,
            );

          records.sort(
            (a, b) => toMillis(b.createdAt) - toMillis(a.createdAt),
          );

          setOrders(records);
          setLoading(false);
          setError(null);
        },
        (snapshotError) => {
          if (cancelled) return;
          setOrders([]);
          setError(snapshotError.message);
          setLoading(false);
        },
      );
    });

    return () => {
      cancelled = true;
      unsubscribeAuth();
      unsubscribeOrders?.();
    };
  }, [explicitApplicationId]);

  const activeOrders = useMemo(
    () =>
      orders.filter((order) =>
        ACTIVE_STATUSES.has(normalizeStatus(order)),
      ),
    [orders],
  );

  const newOrdersCount = useMemo(
    () =>
      orders.filter((order) =>
        NEW_STATUSES.has(normalizeStatus(order)),
      ).length,
    [orders],
  );

  const completedOrdersCount = useMemo(
    () =>
      orders.filter((order) =>
        COMPLETED_STATUSES.has(normalizeStatus(order)),
      ).length,
    [orders],
  );

  return {
    orders,
    activeOrders,
    newOrdersCount,
    activeOrdersCount: activeOrders.length,
    completedOrdersCount,
    loading,
    error,
  };
}

export default useLiveOrders;