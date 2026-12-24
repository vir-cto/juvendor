
/**
 * JUONE Shared Contracts
 * File: src/lib/shared-contracts/collections.ts
 *
 * Canonical Firestore collection names.
 * Import these constants instead of hardcoding collection names.
 */

export const COLLECTIONS = {
  VENDORS: "vendors",
  VENDOR_DOCUMENTS: "vendor_documents",
  VENDOR_NOTIFICATION_PREFERENCES: "vendor_notification_preferences",
  VENDOR_REVIEWS: "vendor_reviews",
  VENDOR_AUDIT_LOGS: "vendor_audit_logs",

  CATEGORIES: "categories",
  FOOD_CATEGORIES: "food_categories",
  MART_CATEGORIES: "mart_categories",
  PHARMACY_CATEGORIES: "pharmacy_categories",
  SHOPPING_CATEGORIES: "shopping_categories",
  STAY_CATEGORIES: "stay_categories",
  HOME_SERVICE_CATEGORIES: "home_service_categories",

  USERS: "users",

  ORDERS: "vendor_orders",
  BOOKINGS: "bookings",
  APPOINTMENTS: "appointments",

  SUPPORT_TICKETS: "support_tickets",

  PAYMENTS: "payments",
  PAYMENT_ORDERS: "payment_orders",
  JOINING_FEE_CONFIG: "vendor_joining_fee_config", // Deprecated – fee now comes only from ERP

  COMMISSION_RECORDS: "commission_records",
  SETTLEMENTS: "settlements",
  SETTLEMENT_REQUESTS: "settlement_requests",
  LEDGER_ENTRIES: "ledger_entries",

  //FOOD_CATEGORIES: "food_categories",
  FOOD_MENU_ITEMS: "food_menu_items",
  FOOD_ADD_ONS: "food_add_ons",
  FOOD_STOCK: "food_stock",

  MART_PRODUCTS: "mart_products",
  //MART_CATEGORIES: "mart_categories",
  MART_INVENTORY: "mart_inventory",

  PHARMACY_MEDICINES: "pharmacy_medicines",
  //PHARMACY_CATEGORIES: "pharmacy_categories",
  PHARMACY_INVENTORY: "pharmacy_inventory",

  SHOPPING_PRODUCTS: "shopping_products",
  //SHOPPING_CATEGORIES: "shopping_categories",
  SHOPPING_INVENTORY: "shopping_inventory",

  STAY_PROPERTIES: "stay_properties",
  STAY_PACKAGES: "stay_packages",
  //STAY_CATEGORIES: "stay_categories",
  STAY_INVENTORY: "stay_inventory",

  HOME_SERVICE_ITEMS: "home_service_items",
  // HOME_SERVICE_CATEGORIES: "home_service_categories",
  HOME_SERVICE_INVENTORY: "home_service_inventory",

  NOTIFICATIONS: "notifications",

  SYSTEM_CONFIG: "system_config",
} as const;

export function categoryCollection(moduleId: string): string {
  const id = moduleId.trim().toUpperCase();
  if (!["FOOD", "MART", "PHARMACY", "SHOPPING", "STAY", "TOURISM", "HOME_SERVICES"].includes(id)) {    throw new Error("Unknown module.");
  }
  return "categories";
}

export type CollectionName =
  (typeof COLLECTIONS)[keyof typeof COLLECTIONS];

export const SUBCOLLECTIONS = {
  SUPPORT_MESSAGES: "messages",
  ORDER_ITEMS: "items",
  BOOKING_ITEMS: "items",
  AUDIT_EVENTS: "events",
} as const;

export type SubcollectionName =
  (typeof SUBCOLLECTIONS)[keyof typeof SUBCOLLECTIONS];

/**
 * Module-to-collection mapping.
 *
 * Keep these names synchronized with existing module pages and
 * Firestore security rules before deploying.
 */
// export const MODULE_COLLECTIONS = {
//   FOOD: {
//     CATALOG: COLLECTIONS.FOOD_MENU_ITEMS,
//     CATEGORIES: COLLECTIONS.FOOD_CATEGORIES,
//     ADD_ONS: COLLECTIONS.FOOD_ADD_ONS,
//     INVENTORY: COLLECTIONS.FOOD_STOCK,
//   },

//   MART: {
//     CATALOG: COLLECTIONS.MART_PRODUCTS,
//     CATEGORIES: COLLECTIONS.MART_CATEGORIES,
//     INVENTORY: COLLECTIONS.MART_INVENTORY,
//   },

//   PHARMACY: {
//     CATALOG: COLLECTIONS.PHARMACY_MEDICINES,
//     CATEGORIES: COLLECTIONS.PHARMACY_CATEGORIES,
//     INVENTORY: COLLECTIONS.PHARMACY_INVENTORY,
//   },

//   SHOPPING: {
//     CATALOG: COLLECTIONS.SHOPPING_PRODUCTS,
//     CATEGORIES: COLLECTIONS.SHOPPING_CATEGORIES,
//     INVENTORY: COLLECTIONS.SHOPPING_INVENTORY,
//   },

//   STAY: {
//     CATALOG: COLLECTIONS.STAY_PROPERTIES,
//     PACKAGES: COLLECTIONS.STAY_PACKAGES,
//     CATEGORIES: COLLECTIONS.STAY_CATEGORIES,
//     INVENTORY: COLLECTIONS.STAY_INVENTORY,
//   },

//   HOME_SERVICES: {
//     CATALOG: COLLECTIONS.HOME_SERVICE_ITEMS,
//     CATEGORIES: COLLECTIONS.HOME_SERVICE_CATEGORIES,
//     INVENTORY: COLLECTIONS.HOME_SERVICE_INVENTORY,
//   },
// } as const;


export const MODULE_COLLECTIONS = {
  FOOD: {
    CATALOG: COLLECTIONS.FOOD_MENU_ITEMS,
    ADD_ONS: COLLECTIONS.FOOD_ADD_ONS,
    INVENTORY: COLLECTIONS.FOOD_STOCK,
  },

  MART: {
    CATALOG: COLLECTIONS.MART_PRODUCTS,
    INVENTORY: COLLECTIONS.MART_INVENTORY,
  },

  PHARMACY: {
    CATALOG: COLLECTIONS.PHARMACY_MEDICINES,
    INVENTORY: COLLECTIONS.PHARMACY_INVENTORY,
  },

  SHOPPING: {
    CATALOG: COLLECTIONS.SHOPPING_PRODUCTS,
    INVENTORY: COLLECTIONS.SHOPPING_INVENTORY,
  },

  STAY: {
    CATALOG: COLLECTIONS.STAY_PROPERTIES,
    PACKAGES: COLLECTIONS.STAY_PACKAGES,
    INVENTORY: COLLECTIONS.STAY_INVENTORY,
  },

  HOME_SERVICES: {
    CATALOG: COLLECTIONS.HOME_SERVICE_ITEMS,
    INVENTORY: COLLECTIONS.HOME_SERVICE_INVENTORY,
  },
} as const;

/**
 * Collections whose authoritative writes should be restricted
 * to trusted backend services or authorized JuERP administrators.
 *
 * This list is descriptive. Actual enforcement belongs in
 * Firestore security rules and backend authorization.
 */
export const SERVER_CONTROLLED_COLLECTIONS = [
  COLLECTIONS.PAYMENTS,
  COLLECTIONS.PAYMENT_ORDERS,
  COLLECTIONS.COMMISSION_RECORDS,
  COLLECTIONS.SETTLEMENTS,
  COLLECTIONS.SETTLEMENT_REQUESTS,
  COLLECTIONS.LEDGER_ENTRIES,
  COLLECTIONS.VENDOR_AUDIT_LOGS,
  COLLECTIONS.JOINING_FEE_CONFIG,
] as const;

/**
 * Collections containing documents that require careful access control.
 */
export const SENSITIVE_COLLECTIONS = [
  COLLECTIONS.VENDORS,
  COLLECTIONS.VENDOR_DOCUMENTS,
  COLLECTIONS.PAYMENTS,
  COLLECTIONS.PAYMENT_ORDERS,
  COLLECTIONS.SETTLEMENTS,
  COLLECTIONS.SETTLEMENT_REQUESTS,
  COLLECTIONS.LEDGER_ENTRIES,
  COLLECTIONS.VENDOR_AUDIT_LOGS,
] as const;

/**
 * Creates a stable vendor application document ID.
 *
 * The server must still verify ownership and module authorization.
 */
export function getVendorApplicationDocumentId(
  ownerUid: string,
  moduleId: string,
): string {
  if (!ownerUid.trim()) {
    throw new Error("Owner UID is required.");
  }

  if (!moduleId.trim()) {
    throw new Error("Module ID is required.");
  }

  return `${ownerUid}_${moduleId}`;
}

/**
 * Returns a typed collection name.
 */
export function getCollectionName<K extends keyof typeof COLLECTIONS>(
  key: K,
): (typeof COLLECTIONS)[K] {
  return COLLECTIONS[key];
}

/**
 * Checks whether a value matches one of the canonical collection names.
 */
export function isCollectionName(
  value: unknown,
): value is CollectionName {
  return (
    typeof value === "string" &&
    Object.values(COLLECTIONS).includes(value as CollectionName)
  );
}
