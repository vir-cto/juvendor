
// "use client";

// import { create } from "zustand";
// import {
//   VENDOR_MODULES,
//   isVendorModuleId,
//   type VendorModuleId,
//   type VendorModuleConfig,
// } from "@/lib/constants/modules";

// interface ActiveModuleState {
//   activeModule: VendorModuleId | null;
//   isLoadingModule: boolean;
//   moduleError: string | null;

//   setActiveModule: (moduleId: VendorModuleId) => void;
//   setModuleFromUnknown: (moduleId: unknown) => boolean;
//   setLoading: (value: boolean) => void;
//   setModuleError: (error: string | null) => void;
//   clearActiveModule: () => void;

//   getActiveModuleConfig: () => VendorModuleConfig | null;
//   getActiveModuleRoute: () => string | null;
// }

// export const useActiveModuleStore = create<ActiveModuleState>(
//   (set, get) => ({
//     activeModule: null,
//     isLoadingModule: false,
//     moduleError: null,

//     setActiveModule: (moduleId) => {
//       if (!isVendorModuleId(moduleId)) {
//         set({ moduleError: "Invalid vendor module." });
//         return;
//       }

//       set({
//         activeModule: moduleId,
//         isLoadingModule: false,
//         moduleError: null,
//       });
//     },

//     setModuleFromUnknown: (moduleId) => {
//       if (!isVendorModuleId(moduleId)) {
//         set({
//           activeModule: null,
//           moduleError: "The saved vendor module is invalid.",
//           isLoadingModule: false,
//         });

//         return false;
//       }

//       set({
//         activeModule: moduleId,
//         moduleError: null,
//         isLoadingModule: false,
//       });

//       return true;
//     },

//     setLoading: (value) => {
//       set({ isLoadingModule: value });
//     },

//     setModuleError: (error) => {
//       set({ moduleError: error });
//     },

//     clearActiveModule: () => {
//       set({
//         activeModule: null,
//         isLoadingModule: false,
//         moduleError: null,
//       });
//     },

//     getActiveModuleConfig: () => {
//       const moduleId = get().activeModule;

//       if (!moduleId) {
//         return null;
//       }

//       return VENDOR_MODULES[moduleId];
//     },

//     getActiveModuleRoute: () => {
//       const moduleId = get().activeModule;

//       if (!moduleId) {
//         return null;
//       }

//       return VENDOR_MODULES[moduleId].dashboardRoute;
//     },
//   }),
// );

// /**
//  * Selects the module associated with the loaded vendor application.
//  *
//  * Call this after loading the authoritative application document.
//  * Do not treat this client-side selection as permission to access
//  * another module or application.
//  */
// export function setVendorApplicationModule(
//   moduleId: unknown,
// ): boolean {
//   return useActiveModuleStore
//     .getState()
//     .setModuleFromUnknown(moduleId);
// }

// /**
//  * Returns the currently selected module ID.
//  */
// export function getActiveVendorModule(): VendorModuleId | null {
//   return useActiveModuleStore.getState().activeModule;
// }















"use client";

import { create } from "zustand";

interface OrderTerminalState {
  pendingCount: number;
  lastAlertAt: number | null;
  setPendingCount: (count: number) => void;
  markAlerted: () => void;
  reset: () => void;
}

export const useOrderTerminalStore = create<OrderTerminalState>((set) => ({
  pendingCount: 0,
  lastAlertAt: null,
  setPendingCount: (count) => set({ pendingCount: Math.max(0, count) }),
  markAlerted: () => set({ lastAlertAt: Date.now() }),
  reset: () => set({ pendingCount: 0, lastAlertAt: null }),
}));