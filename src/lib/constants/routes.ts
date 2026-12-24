import type { VendorModuleId } from "./modules";

export const PUBLIC_ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  VERIFY_OTP: "/verify-otp",
} as const;

export const ONBOARDING_ROUTES = {
  MODULES: "/onboarding/modules",
  PROFILE: "/onboarding/profile",
  BUSINESS: "/onboarding/business",
  BANKING: "/onboarding/banking",
  DOCUMENTS: "/onboarding/documents",
  FEE_PAYMENT: "/onboarding/fee-payment",
  PAYMENT_STATUS: "/onboarding/payment-status",
  REVIEW: "/onboarding/review",
  APPLICATION_STATUS: "/onboarding/application-status",
} as const;

export const DASHBOARD_ROUTES = {
  HOME: "/dashboard",
  ORDERS: "/orders",
  LIVE_ORDERS: "/orders/live",
  ORDER_HISTORY: "/orders/history",
  BOOKINGS: "/bookings",
  REVIEWS: "/reviews",
  ANALYTICS: "/analytics",
  FINANCIALS: "/financials",
  PAYOUTS: "/financials/payouts",
  LEDGER: "/financials/ledger",
  TAX_INVOICES: "/financials/tax-invoices",
  SETTINGS: "/settings",
  SUPPORT: "/support",
  NOTIFICATIONS: "/notifications",
} as const;

export const SETTINGS_ROUTES = {
  HOME: "/settings",
  PROFILE: "/settings/profile",
  BANKING: "/settings/banking",
  DOCUMENTS: "/settings/documents",
  NOTIFICATIONS: "/settings/notifications",
} as const;

export const MODULE_ROUTES: Record<
  VendorModuleId,
  {
    HOME: string;
    CATALOG: string;
    CATEGORIES: string;
    INVENTORY: string;
  }
> = {
  FOOD: {
    HOME: "/food",
    CATALOG: "/food/menu",
    CATEGORIES: "/food/categories",
    INVENTORY: "/food/stock",
  },
  MART: {
    HOME: "/mart",
    CATALOG: "/mart/products",
    CATEGORIES: "/mart/categories",
    INVENTORY: "/mart/inventory",
  },
  PHARMACY: {
    HOME: "/pharmacy",
    CATALOG: "/pharmacy/medicines",
    CATEGORIES: "/pharmacy/categories",
    INVENTORY: "/pharmacy/inventory",
  },
  SHOPPING: {
    HOME: "/shopping",
    CATALOG: "/shopping/products",
    CATEGORIES: "/shopping/categories",
    INVENTORY: "/shopping/inventory",
  },
  STAY: {
    HOME: "/stay",
    CATALOG: "/stay/properties",
    CATEGORIES: "/stay/packages",
    INVENTORY: "/stay/availability",
  },
  HOME_SERVICES: {
    HOME: "/home-services",
    CATALOG: "/home-services/services",
    CATEGORIES: "/home-services/services",
    INVENTORY: "/home-services/availability",
  },
};

export const DYNAMIC_ROUTES = {
  ORDER_DETAILS: (orderId: string) =>
    `/orders/${encodeURIComponent(orderId)}`,

  BOOKING_DETAILS: (bookingId: string) =>
    `/bookings/${encodeURIComponent(bookingId)}`,

  SUPPORT_TICKET_DETAILS: (ticketId: string) =>
    `/support/${encodeURIComponent(ticketId)}`,
} as const;

export function getModuleHomeRoute(moduleId: VendorModuleId): string {
  return MODULE_ROUTES[moduleId].HOME;
}

export function getModuleCatalogRoute(moduleId: VendorModuleId): string {
  return MODULE_ROUTES[moduleId].CATALOG;
}

export function getModuleCategoriesRoute(moduleId: VendorModuleId): string {
  return MODULE_ROUTES[moduleId].CATEGORIES;
}

export function getModuleInventoryRoute(moduleId: VendorModuleId): string {
  return MODULE_ROUTES[moduleId].INVENTORY;
}

/**
 * Maps a saved onboarding step to its page. This only decides navigation;
 * the server decides whether a step change is allowed.
 */
export function getOnboardingRoute(step?: string): string {
  switch (step) {
    case "MODULE":
      return ONBOARDING_ROUTES.MODULES;
    case "PROFILE":
      return ONBOARDING_ROUTES.PROFILE;
    case "BUSINESS":
      return ONBOARDING_ROUTES.BUSINESS;
    case "BANKING":
      return ONBOARDING_ROUTES.BANKING;
    case "DOCUMENTS":
      return ONBOARDING_ROUTES.DOCUMENTS;
    case "FEE_PAYMENT":
      return ONBOARDING_ROUTES.FEE_PAYMENT;
    case "PAYMENT_STATUS":
      return ONBOARDING_ROUTES.PAYMENT_STATUS;
    case "REVIEW":
      return ONBOARDING_ROUTES.REVIEW;
    case "SUBMITTED":
    case "APPLICATION_STATUS":
      return ONBOARDING_ROUTES.APPLICATION_STATUS;
    case "COMPLETED":
      return DASHBOARD_ROUTES.HOME;
    default:
      return ONBOARDING_ROUTES.MODULES;
  }
}