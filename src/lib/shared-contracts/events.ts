
/**
 * JUONE Shared Contracts
 * File: src/lib/shared-contracts/events.ts
 *
 * Shared event names and payload interfaces.
 *
 * These declarations describe event contracts. They do not implement
 * a message broker, webhook processor, or event dispatcher.
 */

export const EVENT_NAMES = {
  // Vendor onboarding
  VENDOR_APPLICATION_CREATED: "vendor.application.created",
  VENDOR_PROFILE_UPDATED: "vendor.profile.updated",
  VENDOR_DOCUMENT_UPLOADED: "vendor.document.uploaded",
  VENDOR_APPLICATION_SUBMITTED: "vendor.application.submitted",
  VENDOR_APPLICATION_APPROVED: "vendor.application.approved",
  VENDOR_APPLICATION_REJECTED: "vendor.application.rejected",
  VENDOR_APPLICATION_SUSPENDED: "vendor.application.suspended",
  VENDOR_ACCOUNT_ACTIVATED: "vendor.account.activated",

  // Payments
  VENDOR_JOINING_PAYMENT_CREATED: "vendor.joining_payment.created",
  VENDOR_JOINING_PAYMENT_PENDING: "vendor.joining_payment.pending",
  VENDOR_JOINING_PAYMENT_SUCCEEDED: "vendor.joining_payment.succeeded",
  VENDOR_JOINING_PAYMENT_FAILED: "vendor.joining_payment.failed",
  VENDOR_JOINING_PAYMENT_EXPIRED: "vendor.joining_payment.expired",
  PAYMENT_REFUNDED: "payment.refunded",

  // Document review
  DOCUMENT_REVIEW_STARTED: "document.review.started",
  DOCUMENT_REVIEW_APPROVED: "document.review.approved",
  DOCUMENT_REVIEW_REJECTED: "document.review.rejected",
  DOCUMENT_RESUBMISSION_REQUESTED: "document.resubmission.requested",

  // Catalog
  CATALOG_ITEM_CREATED: "catalog.item.created",
  CATALOG_ITEM_UPDATED: "catalog.item.updated",
  CATALOG_ITEM_DELETED: "catalog.item.deleted",
  CATALOG_STOCK_UPDATED: "catalog.stock.updated",
  CATALOG_AVAILABILITY_CHANGED: "catalog.availability.changed",

  // Orders
  ORDER_PLACED: "order.placed",
  ORDER_ACCEPTED: "order.accepted",
  ORDER_REJECTED: "order.rejected",
  ORDER_PREPARING: "order.preparing",
  ORDER_READY: "order.ready",
  ORDER_OUT_FOR_DELIVERY: "order.out_for_delivery",
  ORDER_COMPLETED: "order.completed",
  ORDER_CANCELLED: "order.cancelled",

  // Bookings and appointments
  BOOKING_REQUESTED: "booking.requested",
  BOOKING_CONFIRMED: "booking.confirmed",
  BOOKING_REJECTED: "booking.rejected",
  BOOKING_IN_PROGRESS: "booking.in_progress",
  BOOKING_COMPLETED: "booking.completed",
  BOOKING_CANCELLED: "booking.cancelled",
  APPOINTMENT_CREATED: "appointment.created",
  APPOINTMENT_UPDATED: "appointment.updated",

  // Finance
  COMMISSION_CALCULATED: "commission.calculated",
  SETTLEMENT_REQUESTED: "settlement.requested",
  SETTLEMENT_PROCESSING: "settlement.processing",
  SETTLEMENT_PAID: "settlement.paid",
  SETTLEMENT_FAILED: "settlement.failed",
  SETTLEMENT_ON_HOLD: "settlement.on_hold",

  // Support and audit
  SUPPORT_TICKET_CREATED: "support.ticket.created",
  SUPPORT_TICKET_UPDATED: "support.ticket.updated",
  SUPPORT_MESSAGE_CREATED: "support.message.created",
  AUDIT_EVENT_RECORDED: "audit.event.recorded",
} as const;

export type EventName =
  (typeof EVENT_NAMES)[keyof typeof EVENT_NAMES];

export type EventActorType =
  | "VENDOR"
  | "ADMIN"
  | "SYSTEM"
  | "CUSTOMER"
  | "PAYMENT_PROVIDER";

export interface EventActor {
  type: EventActorType;
  uid?: string;
  service?: string;
}

export interface EventMetadata {
  eventId: string;
  eventName: EventName;
  occurredAt: string;
  schemaVersion: string;
  actor: EventActor;
  correlationId?: string;
  causationId?: string;
  idempotencyKey?: string;
}

export interface EventEnvelope<TPayload> {
  metadata: EventMetadata;
  payload: TPayload;
}

export interface VendorApplicationEventPayload {
  applicationId: string;
  ownerUid: string;
  moduleId:
    | "FOOD"
    | "MART"
    | "PHARMACY"
    | "SHOPPING"
    | "STAY"
    | "HOME_SERVICES";
  vendorStatus?: string;
  accountStatus?: string;
  reason?: string;
}

export interface VendorDocumentEventPayload {
  applicationId: string;
  documentId: string;
  documentType: string;
  documentStatus?: string;
  reviewComment?: string;
}

export interface VendorPaymentEventPayload {
  applicationId: string;
  orderId: string;
  amountPaise: number;
  currency: "INR";
  paymentStatus: string;
  provider?: "CASHFREE";
  providerPaymentId?: string;
}

export interface CatalogEventPayload {
  applicationId: string;
  moduleId: string;
  itemId: string;
  itemType: string;
  name?: string;
  available?: boolean;
}

export interface OrderEventPayload {
  orderId: string;
  applicationId: string;
  orderStatus: string;
  previousStatus?: string;
  totalAmountPaise?: number;
  currency?: string;
  reason?: string;
}

export interface BookingEventPayload {
  bookingId: string;
  applicationId: string;
  bookingStatus: string;
  previousStatus?: string;
  scheduledAt?: string;
  reason?: string;
}

export interface SettlementEventPayload {
  settlementId: string;
  applicationId: string;
  amountPaise: number;
  currency: "INR";
  settlementStatus: string;
  referenceNumber?: string;
  reason?: string;
}

export interface SupportTicketEventPayload {
  ticketId: string;
  applicationId: string;
  status: string;
  category?: string;
  priority?: string;
}

export interface AuditEventPayload {
  applicationId?: string;
  action: string;
  resourceType?: string;
  resourceId?: string;
  outcome: "SUCCESS" | "FAILURE" | "REQUESTED";
  details?: Record<string, string | number | boolean | null>;
}

export function isEventName(value: unknown): value is EventName {
  return (
    typeof value === "string" &&
    Object.values(EVENT_NAMES).includes(value as EventName)
  );
}

/**
 * Creates an event envelope from metadata and a payload.
 *
 * The caller must generate trustworthy IDs and timestamps on the server
 * for authoritative business events.
 */
export function createEventEnvelope<TPayload>(
  metadata: EventMetadata,
  payload: TPayload,
): EventEnvelope<TPayload> {
  if (!metadata.eventId.trim()) {
    throw new Error("Event ID is required.");
  }

  if (!isEventName(metadata.eventName)) {
    throw new Error("Unknown event name.");
  }

  if (!metadata.schemaVersion.trim()) {
    throw new Error("Schema version is required.");
  }

  if (!metadata.occurredAt.trim() ||
      Number.isNaN(Date.parse(metadata.occurredAt))) {
    throw new Error("A valid event timestamp is required.");
  }

  if (!metadata.actor || !metadata.actor.type) {
    throw new Error("Event actor information is required.");
  }

  return {
    metadata,
    payload,
  };
}
