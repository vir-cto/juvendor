
// export type VendorModuleId =
//   | "FOOD"
//   | "MART"
//   | "PHARMACY"
//   | "SHOPPING"
//   | "STAY"
//   | "HOME_SERVICES";

// export interface VendorModuleConfig {
//   id: VendorModuleId;
//   name: string;
//   shortName: string;
//   description: string;
//   icon: string;
//   dashboardRoute: string;
//   catalogLabel: string;
//   categoryLabel: string;
//   inventoryLabel: string;
//   requiredDocuments: string[];
//   optionalDocuments: string[];
// }

// export const VENDOR_MODULES: Record<
//   VendorModuleId,
//   VendorModuleConfig
// > = {
//   FOOD: {
//     id: "FOOD",
//     name: "Food & Restaurants",
//     shortName: "Food",
//     description:
//       "Manage restaurants, menus, food orders, add-ons, and stock.",
//     icon: "utensils",
//     dashboardRoute: "/food",
//     catalogLabel: "Menu",
//     categoryLabel: "Menu Categories",
//     inventoryLabel: "Stock",
//     requiredDocuments: [
//       "FSSAI_LICENSE",
//       "PAN_CARD",
//       "BANK_PROOF",
//     ],
//     optionalDocuments: [
//       "GSTIN_CERTIFICATE",
//       "TRADE_LICENSE",
//     ],
//   },

//   MART: {
//     id: "MART",
//     name: "Grocery & Daily Needs",
//     shortName: "Mart",
//     description:
//       "Manage grocery products, daily essentials, categories, and inventory.",
//     icon: "shopping-basket",
//     dashboardRoute: "/mart",
//     catalogLabel: "Products",
//     categoryLabel: "Categories",
//     inventoryLabel: "Inventory",
//     requiredDocuments: [
//       "GSTIN_CERTIFICATE",
//       "PAN_CARD",
//       "BANK_PROOF",
//     ],
//     optionalDocuments: [
//       "FSSAI_LICENSE",
//     ],
//   },

//   PHARMACY: {
//     id: "PHARMACY",
//     name: "Pharmacy",
//     shortName: "Pharmacy",
//     description:
//       "Manage medicines, pharmacy categories, stock, and availability.",
//     icon: "pill",
//     dashboardRoute: "/pharmacy",
//     catalogLabel: "Medicines",
//     categoryLabel: "Medicine Categories",
//     inventoryLabel: "Medicine Inventory",
//     requiredDocuments: [
//       "DRUG_LICENSE",
//       "PAN_CARD",
//       "BANK_PROOF",
//     ],
//     optionalDocuments: [
//       "GSTIN_CERTIFICATE",
//     ],
//   },

//   SHOPPING: {
//     id: "SHOPPING",
//     name: "Shopping & Retail",
//     shortName: "Shopping",
//     description:
//       "Manage retail products, categories, product availability, and stock.",
//     icon: "shopping-bag",
//     dashboardRoute: "/shopping",
//     catalogLabel: "Products",
//     categoryLabel: "Categories",
//     inventoryLabel: "Inventory",
//     requiredDocuments: [
//       "GSTIN_CERTIFICATE",
//       "PAN_CARD",
//       "BANK_PROOF",
//     ],
//     optionalDocuments: [],
//   },

//   STAY: {
//     id: "STAY",
//     name: "Stay & Accommodation",
//     shortName: "Stay",
//     description:
//       "Manage properties, accommodation packages, availability, and bookings.",
//     icon: "building-2",
//     dashboardRoute: "/stay",
//     catalogLabel: "Properties",
//     categoryLabel: "Property Categories",
//     inventoryLabel: "Availability",
//     requiredDocuments: [
//       "PROPERTY_PROOF",
//       "PAN_CARD",
//       "BANK_PROOF",
//     ],
//     optionalDocuments: [
//       "LOCAL_PERMIT",
//     ],
//   },

//   HOME_SERVICES: {
//     id: "HOME_SERVICES",
//     name: "Home Services",
//     shortName: "Home Services",
//     description:
//       "Manage service offerings, appointments, service areas, and availability.",
//     icon: "house",
//     dashboardRoute: "/home-services",
//     catalogLabel: "Services",
//     categoryLabel: "Service Categories",
//     inventoryLabel: "Availability",
//     requiredDocuments: [
//       "IDENTITY_PROOF",
//       "PAN_CARD",
//       "BANK_PROOF",
//     ],
//     optionalDocuments: [
//       "SKILL_CERTIFICATE",
//     ],
//   },
// };

// export const VENDOR_MODULE_LIST: VendorModuleConfig[] =
//   Object.values(VENDOR_MODULES);

// export const VENDOR_MODULE_IDS: VendorModuleId[] =
//   Object.keys(VENDOR_MODULES) as VendorModuleId[];

// export function isVendorModuleId(
//   value: unknown,
// ): value is VendorModuleId {
//   return (
//     typeof value === "string" &&
//     VENDOR_MODULE_IDS.includes(value as VendorModuleId)
//   );
// }

// export function getVendorModule(
//   moduleId: VendorModuleId,
// ): VendorModuleConfig {
//   return VENDOR_MODULES[moduleId];
// }

// export function getVendorModuleName(
//   moduleId: VendorModuleId,
// ): string {
//   return VENDOR_MODULES[moduleId].name;
// }

// export function getVendorModuleRoute(
//   moduleId: VendorModuleId,
// ): string {
//   return VENDOR_MODULES[moduleId].dashboardRoute;
// }

// export function getModuleDocumentRequirements(
//   moduleId: VendorModuleId,
// ): {
//   required: string[];
//   optional: string[];
// } {
//   const module = VENDOR_MODULES[moduleId];

//   return {
//     required: [...module.requiredDocuments],
//     optional: [...module.optionalDocuments],
//   };
// }




















import { getDocumentRequirements } from "./documents";

export type VendorModuleId =
  | "FOOD"
  | "MART"
  | "PHARMACY"
  | "SHOPPING"
  | "STAY"
  | "HOME_SERVICES";

export interface VendorModuleConfig {
  id: VendorModuleId;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  dashboardRoute: string;
  catalogLabel: string;
  categoryLabel: string;
  inventoryLabel: string;
  requiredDocuments: string[];
  optionalDocuments: string[];
}

type ModuleBase = Omit<
  VendorModuleConfig,
  "requiredDocuments" | "optionalDocuments"
>;

const MODULE_BASES: Record<VendorModuleId, ModuleBase> = {
  FOOD: {
    id: "FOOD",
    name: "Food & Restaurants",
    shortName: "Food",
    description: "Manage restaurants, menus, food orders, add-ons, and stock.",
    icon: "utensils",
    dashboardRoute: "/food",
    catalogLabel: "Menu",
    categoryLabel: "Menu Categories",
    inventoryLabel: "Stock",
  },
  MART: {
    id: "MART",
    name: "Grocery & Daily Needs",
    shortName: "Mart",
    description:
      "Manage grocery products, daily essentials, categories, and inventory.",
    icon: "shopping-basket",
    dashboardRoute: "/mart",
    catalogLabel: "Products",
    categoryLabel: "Categories",
    inventoryLabel: "Inventory",
  },
  PHARMACY: {
    id: "PHARMACY",
    name: "Pharmacy",
    shortName: "Pharmacy",
    description:
      "Manage medicines, pharmacy categories, stock, and availability.",
    icon: "pill",
    dashboardRoute: "/pharmacy",
    catalogLabel: "Medicines",
    categoryLabel: "Medicine Categories",
    inventoryLabel: "Medicine Inventory",
  },
  SHOPPING: {
    id: "SHOPPING",
    name: "Shopping & Retail",
    shortName: "Shopping",
    description:
      "Manage retail products, categories, product availability, and stock.",
    icon: "shopping-bag",
    dashboardRoute: "/shopping",
    catalogLabel: "Products",
    categoryLabel: "Categories",
    inventoryLabel: "Inventory",
  },
  STAY: {
    id: "STAY",
    name: "Stay & Accommodation",
    shortName: "Stay",
    description:
      "Manage properties, accommodation packages, availability, and bookings.",
    icon: "building-2",
    dashboardRoute: "/stay",
    catalogLabel: "Properties",
    categoryLabel: "Property Categories",
    inventoryLabel: "Availability",
  },
  HOME_SERVICES: {
    id: "HOME_SERVICES",
    name: "Home Services",
    shortName: "Home Services",
    description:
      "Manage service offerings, appointments, service areas, and availability.",
    icon: "house",
    dashboardRoute: "/home-services",
    catalogLabel: "Services",
    categoryLabel: "Service Categories",
    inventoryLabel: "Availability",
  },
};

// The document lists come from constants/documents.ts, the single source.
function withDocuments(base: ModuleBase): VendorModuleConfig {
  const requirements = getDocumentRequirements(base.id) ?? [];

  return {
    ...base,
    requiredDocuments: requirements
      .filter((item) => item.required)
      .map((item) => item.id),
    optionalDocuments: requirements
      .filter((item) => !item.required)
      .map((item) => item.id),
  };
}

export const VENDOR_MODULES: Record<VendorModuleId, VendorModuleConfig> = {
  FOOD: withDocuments(MODULE_BASES.FOOD),
  MART: withDocuments(MODULE_BASES.MART),
  PHARMACY: withDocuments(MODULE_BASES.PHARMACY),
  SHOPPING: withDocuments(MODULE_BASES.SHOPPING),
  STAY: withDocuments(MODULE_BASES.STAY),
  HOME_SERVICES: withDocuments(MODULE_BASES.HOME_SERVICES),
};

export const VENDOR_MODULE_LIST: VendorModuleConfig[] =
  Object.values(VENDOR_MODULES);

export const VENDOR_MODULE_IDS: VendorModuleId[] = Object.keys(
  VENDOR_MODULES,
) as VendorModuleId[];

export function isVendorModuleId(value: unknown): value is VendorModuleId {
  return (
    typeof value === "string" &&
    VENDOR_MODULE_IDS.includes(value as VendorModuleId)
  );
}

export function getVendorModule(moduleId: VendorModuleId): VendorModuleConfig {
  return VENDOR_MODULES[moduleId];
}

export function getVendorModuleName(moduleId: VendorModuleId): string {
  return VENDOR_MODULES[moduleId].name;
}

export function getVendorModuleRoute(moduleId: VendorModuleId): string {
  return VENDOR_MODULES[moduleId].dashboardRoute;
}

export function getModuleDocumentRequirements(moduleId: VendorModuleId): {
  required: string[];
  optional: string[];
} {
  const moduleConfig = VENDOR_MODULES[moduleId];

  return {
    required: [...moduleConfig.requiredDocuments],
    optional: [...moduleConfig.optionalDocuments],
  };
}