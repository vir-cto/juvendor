"use client";

import { create } from "zustand";

import {
  VENDOR_MODULES,
  isVendorModuleId,
  type VendorModuleId,
  type VendorModuleConfig,
} from "@/lib/constants/modules";

interface ActiveModuleState {
  activeModule: VendorModuleId | null;
  isLoadingModule: boolean;
  moduleError: string | null;
  setActiveModule: (moduleId: VendorModuleId) => void;
  setModuleFromUnknown: (moduleId: unknown) => boolean;
  setLoading: (value: boolean) => void;
  setModuleError: (error: string | null) => void;
  clearActiveModule: () => void;
  getActiveModuleConfig: () => VendorModuleConfig | null;
  getActiveModuleRoute: () => string | null;
}

export const useActiveModuleStore = create<ActiveModuleState>((set, get) => ({
  activeModule: null,
  isLoadingModule: false,
  moduleError: null,

  setActiveModule: (moduleId) => {
    if (!isVendorModuleId(moduleId)) {
      set({ moduleError: "Invalid vendor module." });
      return;
    }

    set({ activeModule: moduleId, isLoadingModule: false, moduleError: null });
  },

  setModuleFromUnknown: (moduleId) => {
    if (!isVendorModuleId(moduleId)) {
      set({
        activeModule: null,
        moduleError: "The saved vendor module is invalid.",
        isLoadingModule: false,
      });
      return false;
    }

    set({ activeModule: moduleId, moduleError: null, isLoadingModule: false });
    return true;
  },

  setLoading: (value) => set({ isLoadingModule: value }),
  setModuleError: (error) => set({ moduleError: error }),

  clearActiveModule: () =>
    set({ activeModule: null, isLoadingModule: false, moduleError: null }),

  getActiveModuleConfig: () => {
    const moduleId = get().activeModule;
    return moduleId ? VENDOR_MODULES[moduleId] : null;
  },

  getActiveModuleRoute: () => {
    const moduleId = get().activeModule;
    return moduleId ? VENDOR_MODULES[moduleId].dashboardRoute : null;
  },
}));

export function setVendorApplicationModule(moduleId: unknown): boolean {
  return useActiveModuleStore.getState().setModuleFromUnknown(moduleId);
}

export function getActiveVendorModule(): VendorModuleId | null {
  return useActiveModuleStore.getState().activeModule;
}