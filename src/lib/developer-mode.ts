
// // // /**
// // //  * Local UI preview mode for JuVendor.
// // //  *
// // //  * This flag is not an authorization mechanism.
// // //  * Never use it to grant access to protected backend data.
// // //  */
// // // export const DEVELOPER_MODE =
// // //   process.env.NODE_ENV === "development" &&
// // //   process.env.NEXT_PUBLIC_JUVENDOR_DEV_MODE === "true";





// // /**
// //  * Local UI preview for JuVendor dashboards.
// //  *
// //  * This is not an authorization mechanism.
// //  * Never use it to grant access to protected backend data.
// //  */

// // export type DeveloperModuleId =
// //   | "FOOD"
// //   | "MART"
// //   | "PHARMACY"
// //   | "SHOPPING"
// //   | "STAY"
// //   | "HOME_SERVICES";

// // export type DeveloperPreview = {
// //   moduleId: DeveloperModuleId;
// //   route: string;
// //   phone: string;
// //   businessName: string;
// //   applicationId: string;
// //   vendorStatus: "ACTIVE";
// //   accountStatus: "ACTIVE";
// // };

// // export const DEVELOPER_PREVIEW_KEY = "juvendor_dev_preview";

// // const MODULE_KEY = "juvendor_selected_module";
// // const APPLICATION_KEY = "juvendor_application_id";

// // const MODULE_IDS: readonly DeveloperModuleId[] = [
// //   "FOOD",
// //   "MART",
// //   "PHARMACY",
// //   "SHOPPING",
// //   "STAY",
// //   "HOME_SERVICES",
// // ];

// // export const DEVELOPER_MODE =
// //   process.env.NODE_ENV === "development" &&
// //   process.env.NEXT_PUBLIC_JUVENDOR_DEV_MODE === "true";

// // function isModuleId(value: unknown): value is DeveloperModuleId {
// //   return (
// //     typeof value === "string" &&
// //     MODULE_IDS.includes(value as DeveloperModuleId)
// //   );
// // }

// // function isDeveloperPreview(
// //   value: unknown,
// // ): value is DeveloperPreview {
// //   if (!value || typeof value !== "object") {
// //     return false;
// //   }

// //   const preview = value as Partial<DeveloperPreview>;

// //   return (
// //     isModuleId(preview.moduleId) &&
// //     typeof preview.route === "string" &&
// //     preview.route.startsWith("/") &&
// //     typeof preview.phone === "string" &&
// //     typeof preview.businessName === "string" &&
// //     typeof preview.applicationId === "string" &&
// //     preview.vendorStatus === "ACTIVE" &&
// //     preview.accountStatus === "ACTIVE"
// //   );
// // }

// // export function readDeveloperPreview(): DeveloperPreview | null {
// //   if (typeof window === "undefined") {
// //     return null;
// //   }

// //   const raw = window.sessionStorage.getItem(DEVELOPER_PREVIEW_KEY);

// //   if (!raw) {
// //     return null;
// //   }

// //   try {
// //     const parsed: unknown = JSON.parse(raw);

// //     return isDeveloperPreview(parsed) ? parsed : null;
// //   } catch {
// //     return null;
// //   }
// // }

// // export function hasDeveloperPreview(): boolean {
// //   return readDeveloperPreview() !== null;
// // }

// // export function startDeveloperPreview(
// //   preview: DeveloperPreview,
// // ): void {
// //   if (typeof window === "undefined") {
// //     return;
// //   }

// //   window.sessionStorage.setItem(
// //     DEVELOPER_PREVIEW_KEY,
// //     JSON.stringify(preview),
// //   );
// //   window.sessionStorage.setItem(MODULE_KEY, preview.moduleId);
// //   window.sessionStorage.setItem(
// //     APPLICATION_KEY,
// //     preview.applicationId,
// //   );
// // }

// // export function clearDeveloperPreview(): void {
// //   if (typeof window === "undefined") {
// //     return;
// //   }

// //   window.sessionStorage.removeItem(DEVELOPER_PREVIEW_KEY);
// //   window.sessionStorage.removeItem(MODULE_KEY);
// //   window.sessionStorage.removeItem(APPLICATION_KEY);
// // }

















// export type DeveloperModuleId =
//   | "FOOD"
//   | "MART"
//   | "PHARMACY"
//   | "SHOPPING"
//   | "STAY"
//   | "HOME_SERVICES";

// export type DeveloperPreview = {
//   moduleId: DeveloperModuleId;
//   route: string;
//   phone: string;
//   businessName: string;
//   applicationId: string;
//   vendorStatus: "ACTIVE";
//   accountStatus: "ACTIVE";
// };

// export const DEVELOPER_PREVIEW_KEY = "juvendor_dev_preview";

// const MODULE_KEY = "juvendor_selected_module";
// const APPLICATION_KEY = "juvendor_application_id";

// const MODULE_IDS: readonly DeveloperModuleId[] = [
//   "FOOD",
//   "MART",
//   "PHARMACY",
//   "SHOPPING",
//   "STAY",
//   "HOME_SERVICES",
// ];

// export const DEVELOPER_MODE =
//   process.env.NODE_ENV === "development" &&
//   process.env.NEXT_PUBLIC_JUVENDOR_DEV_MODE === "true";

// function isModuleId(value: unknown): value is DeveloperModuleId {
//   return typeof value === "string" && MODULE_IDS.includes(value as DeveloperModuleId);
// }

// function isDeveloperPreview(value: unknown): value is DeveloperPreview {
//   if (!value || typeof value !== "object") {
//     return false;
//   }

//   const preview = value as Partial<DeveloperPreview>;

//   return (
//     isModuleId(preview.moduleId) &&
//     typeof preview.route === "string" &&
//     preview.route.startsWith("/") &&
//     typeof preview.phone === "string" &&
//     typeof preview.businessName === "string" &&
//     typeof preview.applicationId === "string" &&
//     preview.vendorStatus === "ACTIVE" &&
//     preview.accountStatus === "ACTIVE"
//   );
// }

// export function readDeveloperPreview(): DeveloperPreview | null {
//   if (typeof window === "undefined") {
//     return null;
//   }

//   const raw = window.sessionStorage.getItem(DEVELOPER_PREVIEW_KEY);

//   if (!raw) {
//     return null;
//   }

//   try {
//     const parsed: unknown = JSON.parse(raw);
//     return isDeveloperPreview(parsed) ? parsed : null;
//   } catch {
//     return null;
//   }
// }

// export function hasDeveloperPreview(): boolean {
//   return readDeveloperPreview() !== null;
// }

// export function startDeveloperPreview(preview: DeveloperPreview): void {
//   if (typeof window === "undefined") {
//     return;
//   }

//   window.sessionStorage.setItem(DEVELOPER_PREVIEW_KEY, JSON.stringify(preview));
//   window.sessionStorage.setItem(MODULE_KEY, preview.moduleId);
//   window.sessionStorage.setItem(APPLICATION_KEY, preview.applicationId);
// }

// export function clearDeveloperPreview(): void {
//   if (typeof window === "undefined") {
//     return;
//   }

//   window.sessionStorage.removeItem(DEVELOPER_PREVIEW_KEY);
//   window.sessionStorage.removeItem(MODULE_KEY);
//   window.sessionStorage.removeItem(APPLICATION_KEY);
// }















import { MODULE_ROUTES } from "@/lib/constants/routes";

export type DeveloperModuleId =
  | "FOOD"
  | "MART"
  | "PHARMACY"
  | "SHOPPING"
  | "STAY"
  | "HOME_SERVICES";

export type DeveloperModule = {
  id: DeveloperModuleId;
  label: string;
  route: string;
  phone: string;
  businessName: string;
};

export type DeveloperPreview = {
  moduleId: DeveloperModuleId;
  route: string;
  phone: string;
  businessName: string;
  applicationId: string;
  vendorStatus: "ACTIVE";
  accountStatus: "ACTIVE";
};

export const DEVELOPER_MODULES: readonly DeveloperModule[] = [
  {
    id: "FOOD",
    label: "Food",
    route: MODULE_ROUTES.FOOD.HOME,
    phone: "9000000001",
    businessName: "Spice Route Kitchen",
  },
  {
    id: "MART",
    label: "Mart",
    route: MODULE_ROUTES.MART.HOME,
    phone: "9000000002",
    businessName: "Daily Mart",
  },
  {
    id: "PHARMACY",
    label: "Pharmacy",
    route: MODULE_ROUTES.PHARMACY.HOME,
    phone: "9000000003",
    businessName: "CarePlus Pharmacy",
  },
  {
    id: "SHOPPING",
    label: "Shopping",
    route: MODULE_ROUTES.SHOPPING.HOME,
    phone: "9000000004",
    businessName: "Ju Bazaar",
  },
  {
    id: "STAY",
    label: "Stay",
    route: MODULE_ROUTES.STAY.HOME,
    phone: "9000000005",
    businessName: "Riverfront Stay",
  },
  {
    id: "HOME_SERVICES",
    label: "Home Services",
    route: MODULE_ROUTES.HOME_SERVICES.HOME,
    phone: "9000000006",
    businessName: "HomeHelp Services",
  },
];

export const DEVELOPER_PREVIEW_KEY = "juvendor_dev_preview";
const MODULE_KEY = "juvendor_selected_module";
const APPLICATION_KEY = "juvendor_application_id";

// The developer buttons show in development, or in a build that sets
// NEXT_PUBLIC_SHOW_DEV_LOGIN=true. They stay hidden in normal production.
export const SHOW_DEVELOPER_LOGIN =
  process.env.NODE_ENV !== "production" ||
  process.env.NEXT_PUBLIC_SHOW_DEV_LOGIN === "true";

function isModuleId(value: unknown): value is DeveloperModuleId {
  return DEVELOPER_MODULES.some((item) => item.id === value);
}

function isDeveloperPreview(value: unknown): value is DeveloperPreview {
  if (!value || typeof value !== "object") {
    return false;
  }

  const preview = value as Partial<DeveloperPreview>;

  return (
    isModuleId(preview.moduleId) &&
    typeof preview.route === "string" &&
    preview.route.startsWith("/") &&
    typeof preview.phone === "string" &&
    typeof preview.businessName === "string" &&
    typeof preview.applicationId === "string" &&
    preview.vendorStatus === "ACTIVE" &&
    preview.accountStatus === "ACTIVE"
  );
}

export function readDeveloperPreview(): DeveloperPreview | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.sessionStorage.getItem(DEVELOPER_PREVIEW_KEY);

  if (!raw) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    return isDeveloperPreview(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function hasDeveloperPreview(): boolean {
  return readDeveloperPreview() !== null;
}

export function startDeveloperPreview(preview: DeveloperPreview): void {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(DEVELOPER_PREVIEW_KEY, JSON.stringify(preview));
  window.sessionStorage.setItem(MODULE_KEY, preview.moduleId);
  window.sessionStorage.setItem(APPLICATION_KEY, preview.applicationId);
}

export function clearDeveloperPreview(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.removeItem(DEVELOPER_PREVIEW_KEY);
  window.sessionStorage.removeItem(MODULE_KEY);
  window.sessionStorage.removeItem(APPLICATION_KEY);
}

/** Starts a dummy session for one module and returns its dashboard route. */
export function openDeveloperPreview(module: DeveloperModule): string {
  startDeveloperPreview({
    moduleId: module.id,
    route: module.route,
    phone: `+91${module.phone}`,
    businessName: module.businessName,
    applicationId: `dev-${module.id.toLowerCase()}`,
    vendorStatus: "ACTIVE",
    accountStatus: "ACTIVE",
  });

  return module.route;
}