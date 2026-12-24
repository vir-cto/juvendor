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

// export type VendorBooking = {
//   id: string;
//   applicationId?: string;
//   ownerUid?: string;
//   bookingNumber?: string;
//   customerName?: string;
//   customerPhone?: string;
//   serviceName?: string;
//   propertyName?: string;
//   checkIn?: unknown;
//   checkOut?: unknown;
//   bookingDate?: unknown;
//   bookingStatus?: string;
//   status?: string;
//   totalAmount?: number;
//   paymentStatus?: string;
//   createdAt?: unknown;
//   updatedAt?: unknown;
//   [key: string]: unknown;
// };

// type UseBookingsReturn = {
//   bookings: VendorBooking[];
//   upcomingBookings: VendorBooking[];
//   pendingBookings: VendorBooking[];
//   completedBookings: VendorBooking[];
//   loading: boolean;
//   error: string | null;
//   counts: {
//     total: number;
//     upcoming: number;
//     pending: number;
//     completed: number;
//     cancelled: number;
//   };
// };

// function bookingStatus(booking: VendorBooking): string {
//   return String(
//     booking.bookingStatus ?? booking.status ?? "PENDING",
//   )
//     .trim()
//     .toUpperCase()
//     .replace(/[\s-]+/g, "_");
// }

// function mapBooking(
//   id: string,
//   data: DocumentData,
// ): VendorBooking {
//   return {
//     ...data,
//     id,
//   } as VendorBooking;
// }

// export function useBookings(
//   explicitApplicationId?: string,
// ): UseBookingsReturn {
//   const [bookings, setBookings] = useState<VendorBooking[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     let unsubscribeBookings: (() => void) | undefined;
//     let cancelled = false;

//     const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
//       unsubscribeBookings?.();
//       unsubscribeBookings = undefined;

//       if (cancelled) return;

//       if (!user) {
//         setBookings([]);
//         setError("Please sign in to view bookings.");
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
//         setBookings([]);
//         setError("Vendor application ID is missing.");
//         setLoading(false);
//         return;
//       }

//       setLoading(true);
//       setError(null);

//       const bookingsQuery = query(
//         collection(db, "bookings"),
//         where("applicationId", "==", applicationId),
//       );

//       unsubscribeBookings = onSnapshot(
//         bookingsQuery,
//         (snapshot) => {
//           if (cancelled) return;

//           const records = snapshot.docs
//             .map((item) => mapBooking(item.id, item.data()))
//             .filter(
//               (booking) =>
//                 !booking.ownerUid || booking.ownerUid === user.uid,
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

//           setBookings(records);
//           setLoading(false);
//           setError(null);
//         },
//         (snapshotError) => {
//           if (cancelled) return;
//           setBookings([]);
//           setError(snapshotError.message);
//           setLoading(false);
//         },
//       );
//     });

//     return () => {
//       cancelled = true;
//       unsubscribeAuth();
//       unsubscribeBookings?.();
//     };
//   }, [explicitApplicationId]);

//   const upcomingBookings = useMemo(
//     () =>
//       bookings.filter((booking) =>
//         ["CONFIRMED", "ACCEPTED", "UPCOMING"].includes(
//           bookingStatus(booking),
//         ),
//       ),
//     [bookings],
//   );

//   const pendingBookings = useMemo(
//     () =>
//       bookings.filter((booking) =>
//         ["PENDING", "NEW", "REQUESTED"].includes(
//           bookingStatus(booking),
//         ),
//       ),
//     [bookings],
//   );

//   const completedBookings = useMemo(
//     () =>
//       bookings.filter((booking) =>
//         ["COMPLETED", "CHECKED_OUT", "FULFILLED"].includes(
//           bookingStatus(booking),
//         ),
//       ),
//     [bookings],
//   );

//   const cancelledCount = useMemo(
//     () =>
//       bookings.filter((booking) =>
//         ["CANCELLED", "CANCELED"].includes(bookingStatus(booking)),
//       ).length,
//     [bookings],
//   );

//   return {
//     bookings,
//     upcomingBookings,
//     pendingBookings,
//     completedBookings,
//     loading,
//     error,
//     counts: {
//       total: bookings.length,
//       upcoming: upcomingBookings.length,
//       pending: pendingBookings.length,
//       completed: completedBookings.length,
//       cancelled: cancelledCount,
//     },
//   };
// }

// export default useBookings;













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

export type VendorBooking = {
  id: string;
  applicationId?: string;
  ownerUid?: string;
  bookingNumber?: string;
  customerName?: string;
  customerPhone?: string;
  serviceName?: string;
  propertyName?: string;
  checkIn?: unknown;
  checkOut?: unknown;
  bookingDate?: unknown;
  bookingStatus?: string;
  status?: string;
  totalAmount?: number;
  paymentStatus?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  [key: string]: unknown;
};

type UseBookingsReturn = {
  bookings: VendorBooking[];
  upcomingBookings: VendorBooking[];
  pendingBookings: VendorBooking[];
  completedBookings: VendorBooking[];
  loading: boolean;
  error: string | null;
  counts: {
    total: number;
    upcoming: number;
    pending: number;
    completed: number;
    cancelled: number;
  };
};

function bookingStatus(booking: VendorBooking): string {
  return String(booking.bookingStatus ?? booking.status ?? "PENDING")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
}

function mapBooking(id: string, data: DocumentData): VendorBooking {
  return {
    ...data,
    id,
  } as VendorBooking;
}

export function useBookings(
  explicitApplicationId?: string,
): UseBookingsReturn {
  const [bookings, setBookings] = useState<VendorBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribeBookings: (() => void) | undefined;
    let cancelled = false;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      unsubscribeBookings?.();
      unsubscribeBookings = undefined;

      if (cancelled) return;

      if (!user) {
        setBookings([]);
        setError("Please sign in to view bookings.");
        setLoading(false);
        return;
      }

      const applicationId =
        explicitApplicationId ?? getStoredApplicationId();

      if (!applicationId) {
        setBookings([]);
        setError("Vendor application ID is missing.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      const bookingsQuery = query(
        collection(db, "bookings"),
        where("applicationId", "==", applicationId),
      );

      unsubscribeBookings = onSnapshot(
        bookingsQuery,
        (snapshot) => {
          if (cancelled) return;

          const records = snapshot.docs
            .map((item) => mapBooking(item.id, item.data()))
            .filter(
              (booking) =>
                !booking.ownerUid || booking.ownerUid === user.uid,
            );

          records.sort((a, b) => {
            const aTime =
              typeof (a.createdAt as { toDate?: () => Date })?.toDate ===
              "function"
                ? (a.createdAt as { toDate: () => Date }).toDate().getTime()
                : 0;

            const bTime =
              typeof (b.createdAt as { toDate?: () => Date })?.toDate ===
              "function"
                ? (b.createdAt as { toDate: () => Date }).toDate().getTime()
                : 0;

            return bTime - aTime;
          });

          setBookings(records);
          setLoading(false);
          setError(null);
        },
        (snapshotError) => {
          if (cancelled) return;
          setBookings([]);
          setError(snapshotError.message);
          setLoading(false);
        },
      );
    });

    return () => {
      cancelled = true;
      unsubscribeAuth();
      unsubscribeBookings?.();
    };
  }, [explicitApplicationId]);

  const upcomingBookings = useMemo(
    () =>
      bookings.filter((booking) =>
        ["CONFIRMED", "ACCEPTED", "UPCOMING"].includes(
          bookingStatus(booking),
        ),
      ),
    [bookings],
  );

  const pendingBookings = useMemo(
    () =>
      bookings.filter((booking) =>
        ["PENDING", "NEW", "REQUESTED"].includes(bookingStatus(booking)),
      ),
    [bookings],
  );

  const completedBookings = useMemo(
    () =>
      bookings.filter((booking) =>
        ["COMPLETED", "CHECKED_OUT", "FULFILLED"].includes(
          bookingStatus(booking),
        ),
      ),
    [bookings],
  );

  const cancelledCount = useMemo(
    () =>
      bookings.filter((booking) =>
        ["CANCELLED", "CANCELED"].includes(bookingStatus(booking)),
      ).length,
    [bookings],
  );

  return {
    bookings,
    upcomingBookings,
    pendingBookings,
    completedBookings,
    loading,
    error,
    counts: {
      total: bookings.length,
      upcoming: upcomingBookings.length,
      pending: pendingBookings.length,
      completed: completedBookings.length,
      cancelled: cancelledCount,
    },
  };
}

export default useBookings;