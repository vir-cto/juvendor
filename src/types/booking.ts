
import type { VendorModuleId } from "./vendor";

export type BookingStatus =
  | "REQUESTED"
  | "CONFIRMED"
  | "CHECKED_IN"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "REJECTED";

export type AppointmentStatus = BookingStatus;

export interface BookingCustomer {
  customerId?: string;
  name: string;
  phone?: string;
  email?: string;
}

export interface BookingSchedule {
  startAt: string;
  endAt?: string;
  timeZone?: string;
  durationMinutes?: number;
}

export interface BookingAddress {
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  stateName?: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
}

export interface VendorBooking {
  id: string;
  bookingNumber?: string;

  applicationId: string;
  ownerUid?: string;
  moduleId: VendorModuleId;

  customer: BookingCustomer;
  bookingStatus: BookingStatus;
  schedule: BookingSchedule;

  serviceId?: string;
  serviceName?: string;
  propertyId?: string;
  propertyName?: string;

  address?: BookingAddress;
  guestCount?: number;
  specialRequests?: string;

  totalAmountPaise?: number;
  currency?: "INR";
  paymentStatus?: "PENDING" | "PAID" | "FAILED" | "REFUNDED";

  cancellationReason?: string;
  vendorNotes?: string;

  createdAt?: unknown;
  updatedAt?: unknown;
  confirmedAt?: unknown;
  completedAt?: unknown;

  schemaVersion?: string;
}

export interface UpdateBookingStatusRequest {
  bookingId: string;
  applicationId: string;
  nextStatus: BookingStatus;
  note?: string;
}

export interface UpdateBookingStatusResponse {
  success: boolean;
  bookingId: string;
  bookingStatus: BookingStatus;
  message?: string;
}

export interface BookingListFilters {
  applicationId: string;
  status?: BookingStatus;
  startDate?: string;
  endDate?: string;
  search?: string;
  limit?: number;
  cursor?: string;
}

export interface BookingListResult {
  bookings: VendorBooking[];
  nextCursor?: string;
  hasMore: boolean;
}

export interface VendorAvailabilitySlot {
  id: string;
  applicationId: string;
  startAt: string;
  endAt: string;
  isAvailable: boolean;
  capacity?: number;
  reservedCount?: number;
}

export interface CreateAvailabilitySlotInput {
  applicationId: string;
  startAt: string;
  endAt: string;
  capacity?: number;
}
