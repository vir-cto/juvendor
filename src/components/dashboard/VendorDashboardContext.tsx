"use client";

import { createContext, useContext } from "react";
import type { User } from "firebase/auth";

export type VendorApplication = {
  vendorId?: string;
  ownerUid?: string;
  selectedModule?: string;
  moduleId?: string;
  businessName?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  vendorStatus?: string;
  accountStatus?: string;
  onboardingStep?: string;
};

export type DashboardContextValue = {
  user: User;
  application: VendorApplication;
  applicationId: string;
  moduleId: string;
  refreshApplication: () => Promise<void>;
};

export const DashboardContext = createContext<DashboardContextValue | null>(null);

export function useVendorDashboard() {
  const context = useContext(DashboardContext);

  if (!context) {
    throw new Error("useVendorDashboard must be used inside the dashboard layout.");
  }

  return context;
}