import {
  collection,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  where,
  type Unsubscribe,
} from "firebase/firestore";

import { auth, db } from "@/lib/firebase/config";

export type VendorBookingStatus =
  | "REQUESTED"
  | "CONFIRMED"
  | "CHECKED_IN"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "REJECTED";

export type RemainingPaymentMode = "IN_APP" | "AT_PROPERTY";

export interface VendorBooking {
  id: string;
  applicationId: string;
  ownerUid?: string;
  bookingNumber?: string;
  customerName?: string;
  customerPhone?: string;
  serviceName?: string;
  propertyName?: string;
  scheduledAt?: unknown;
  bookingStatus: VendorBookingStatus;
  totalAmount?: number;
  totalAmountPaise?: number;
  advancePaidPaise?: number;
  balanceDuePaise?: number;
  remainingPaymentMode?: RemainingPaymentMode;
  paymentStatus?: string;
  checkedInAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
  [key: string]: unknown;
}

type BookingDocument = Record<string, unknown>;

const VALID_BOOKING_STATUSES = new Set<VendorBookingStatus>([
  "REQUESTED",
  "CONFIRMED",
  "CHECKED_IN",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
]);

// A vendor can move a booking to these. REQUESTED is a starting state only.
const VENDOR_SETTABLE_STATUSES = new Set<VendorBookingStatus>([
  "CONFIRMED",
  "CHECKED_IN",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
]);

// Older records use other names for the same stage.
const LEGACY_STATUS_MAP: Record<string, VendorBookingStatus> = {
  PENDING: "REQUESTED",
  PENDING_CONFIRMATION: "REQUESTED",
  CHECK_IN_PENDING: "CONFIRMED",
};

function requireUid(): string {
  const uid = auth.currentUser?.uid;

  if (!uid) {
    throw new Error("Please sign in to access bookings.");
  }

  return uid;
}

function normalizeStatus(data: BookingDocument): VendorBookingStatus {
  const raw = data.bookingStatus ?? data.status;

  if (typeof raw !== "string") {
    return "REQUESTED";
  }

  const value = raw.trim().toUpperCase();

  if (VALID_BOOKING_STATUSES.has(value as VendorBookingStatus)) {
    return value as VendorBookingStatus;
  }

  return LEGACY_STATUS_MAP[value] ?? "REQUESTED";
}

function mapBooking(id: string, data: BookingDocument): VendorBooking {
  const rawApplicationId = data.applicationId;

  return {
    ...data,
    id,
    applicationId:
      typeof rawApplicationId === "string" ? rawApplicationId : "",
    bookingStatus: normalizeStatus(data),
  } as VendorBooking;
}

export const BookingService = {
  // Needs a Firestore composite index:
  // bookings: applicationId (asc), ownerUid (asc), createdAt (desc)
  async list(applicationId: string): Promise<VendorBooking[]> {
    const uid = requireUid();

    const snapshot = await getDocs(
      query(
        collection(db, "bookings"),
        where("applicationId", "==", applicationId),
        where("ownerUid", "==", uid),
        orderBy("createdAt", "desc"),
      ),
    );

    return snapshot.docs.map((item) =>
      mapBooking(item.id, item.data() as BookingDocument),
    );
  },

  subscribe(
    applicationId: string,
    callback: (bookings: VendorBooking[]) => void,
    onError?: (error: Error) => void,
  ): Unsubscribe {
    const uid = requireUid();

    const bookingsQuery = query(
      collection(db, "bookings"),
      where("applicationId", "==", applicationId),
      where("ownerUid", "==", uid),
      orderBy("createdAt", "desc"),
    );

    return onSnapshot(
      bookingsQuery,
      (snapshot) => {
        const bookings: VendorBooking[] = snapshot.docs.map((item) =>
          mapBooking(item.id, item.data() as BookingDocument),
        );

        callback(bookings);
      },
      (error) => {
        onError?.(error);
      },
    );
  },

  async updateStatus(
    bookingId: string,
    applicationId: string,
    nextStatus: VendorBookingStatus,
    note?: string,
    options?: { remainingPaymentMode?: RemainingPaymentMode },
  ): Promise<void> {
    const user = auth.currentUser;

    if (!user) {
      throw new Error("Please sign in again.");
    }

    if (!VENDOR_SETTABLE_STATUSES.has(nextStatus)) {
      throw new Error("Invalid booking status.");
    }

    if (nextStatus === "CANCELLED" && !note?.trim()) {
      throw new Error("A cancellation reason is required.");
    }

    const token = await user.getIdToken();

    const response = await fetch("/api/vendors/bookings/update-status", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        bookingId,
        applicationId,
        nextStatus,
        note: note?.trim().slice(0, 300),
        // Needed for a stay check-in when a balance is still due.
        ...(options?.remainingPaymentMode
          ? { remainingPaymentMode: options.remainingPaymentMode }
          : {}),
      }),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.message || result.error || "Unable to update booking status.",
      );
    }
  },
};