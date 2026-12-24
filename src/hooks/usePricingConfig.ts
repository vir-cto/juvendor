"use client";

import { useCallback, useEffect, useState } from "react";
import { auth } from "@/lib/firebase/config";
import type { PricingConfigView } from "@/lib/pricing/vendorPricing";

export type PricingConfig = PricingConfigView & {
  moduleId: string;
  juoneExtraPaise: number;
  source: "erp" | "default";
};

const REFRESH_MS = 5 * 60 * 1000;

/** Read-only pricing rules set by the ERP. Refreshes every 5 minutes and when the tab regains focus. */
export function usePricingConfig(
  applicationId?: string | null,
  ownerUid?: string | null
) {
  const [config, setConfig] = useState<PricingConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!applicationId || !auth.currentUser) return;
    try {
      const { doc, getDoc } = await import("firebase/firestore");
      const { db } = await import("@/lib/firebase/config");
      const moduleId = applicationId.split("_").pop() || "FOOD";
      const snap = await getDoc(doc(db, "system_config", "pricing"));
      const row = (snap.data()?.byModule ?? {})[moduleId] ?? {};
      setConfig({
        moduleId,
        gstRatePercent: Number(row.gstPercent ?? row.gstRatePercent ?? 0),
        taxMode: row.taxMode === "INCLUSIVE" ? "INCLUSIVE" : "EXCLUSIVE",
        platformFeePaise: Number(row.platformFeePaise ?? 0),
        commissionPercent: row.commissionPercent == null ? null : Number(row.commissionPercent),
        advancePercent: row.advancePercent == null ? null : Number(row.advancePercent),
        juoneExtraPaise: Number(row.juoneExtraPaise ?? 0),
        source: snap.exists() ? "erp" : "default",
      });
      setError("");
    } catch (caught) {
      console.error("Unable to load pricing rules:", caught);
      setError("Could not load the latest pricing rules.");
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    if (!ownerUid || !applicationId) return;
    void load();
    const timer = window.setInterval(() => void load(), REFRESH_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load, ownerUid, applicationId]);

  return { config, loading, error, reload: load };
}