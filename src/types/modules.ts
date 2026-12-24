import {
  VENDOR_MODULES,
  VENDOR_MODULE_IDS,
  isVendorModuleId,
  type VendorModuleId,
} from "@/lib/constants/modules";

export { VENDOR_MODULE_IDS, isVendorModuleId };
export type { VendorModuleId };

export type ModuleAvailabilityStatus = "ENABLED" | "DISABLED" | "MAINTENANCE";

export interface VendorModuleDefinition {
  id: VendorModuleId;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  dashboardRoute: string;
  catalogLabel: string;
  categoryLabel: string;
  inventoryLabel: string;
  availabilityStatus?: ModuleAvailabilityStatus;
}

export interface ModuleDocumentRequirements {
  required: string[];
  optional: string[];
}

export interface ModuleRegistrationData {
  moduleId: VendorModuleId;
  businessType: string;
  businessName: string;
  description?: string;
}

export interface ModuleDashboardSummary {
  applicationId: string;
  moduleId: VendorModuleId;
  totalCatalogItems: number;
  activeCatalogItems: number;
  pendingOrders: number;
  completedOrders: number;
  pendingBookings: number;
}

export const MODULE_LABELS: Record<VendorModuleId, string> =
  Object.fromEntries(
    VENDOR_MODULE_IDS.map((id) => [id, VENDOR_MODULES[id].name]),
  ) as Record<VendorModuleId, string>;