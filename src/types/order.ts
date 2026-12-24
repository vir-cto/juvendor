
import type { VendorModuleId } from "./vendor";

export type OrderStatus =
  | "PLACED"
  | "ACCEPTED"
  | "PREPARING"
  | "READY"
  | "PACKED"
  | "OUT_FOR_DELIVERY"
  | "PICKED_UP"
  | "DELIVERED"
  | "RETURNED"
  | "AUTO_REJECTED"
  | "EXPIRED"
  | "CANCELLED"
  | "REJECTED";

export type OrderPaymentStatus =
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "REFUNDED"
  | "PARTIALLY_REFUNDED";

export interface OrderItem {
  itemId: string;
  name: string;
  quantity: number;
  unitPricePaise: number;
  lineTotalPaise: number;
  sku?: string;
  imageURL?: string;
  addOnIds?: string[];
  notes?: string;
}

export interface OrderAddress {
  name?: string;
  phone?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  stateName: string;
  pincode: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
}

export interface VendorOrder {
  id: string;
  orderNumber?: string;

  applicationId: string;
  ownerUid?: string;
  moduleId: VendorModuleId;

  customerId?: string;
  customerName?: string;
  customerPhone?: string;

  items: OrderItem[];

  subtotalPaise: number;
  taxPaise?: number;
  deliveryFeePaise?: number;
  discountPaise?: number;
  totalAmountPaise: number;
  currency: "INR";

  orderStatus: OrderStatus;
  paymentStatus: OrderPaymentStatus;

  deliveryAddress?: OrderAddress;
  customerNotes?: string;
  vendorNotes?: string;
  cancellationReason?: string;

  createdAt?: unknown;
  updatedAt?: unknown;
  acceptedAt?: unknown;
  completedAt?: unknown;

  schemaVersion?: string;
}

export interface UpdateOrderStatusRequest {
  orderId: string;
  applicationId: string;
  nextStatus: OrderStatus;
  note?: string;
}

export interface UpdateOrderStatusResponse {
  success: boolean;
  orderId: string;
  orderStatus: OrderStatus;
  message?: string;
}

export interface OrderListFilters {
  applicationId: string;
  status?: OrderStatus;
  startDate?: string;
  endDate?: string;
  search?: string;
  limit?: number;
  cursor?: string;
}

export interface OrderListResult {
  orders: VendorOrder[];
  nextCursor?: string;
  hasMore: boolean;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  changedBy: string;
  reason?: string;
  changedAt: unknown;
}
export const ACTIVE_ORDER_STATUSES: OrderStatus[] = [
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "PACKED",
  "PICKED_UP",
  "OUT_FOR_DELIVERY",
];
export const TERMINAL_ORDER_STATUSES: OrderStatus[] = [
  "DELIVERED",
  "RETURNED",
  "AUTO_REJECTED",
  "EXPIRED",
  "CANCELLED",
  "REJECTED",
];