import "server-only";
import { COLLECTIONS } from "@/lib/shared-contracts/collections";
import { adminDb } from "./firebase-admin";

export type TaxMode = "EXCLUSIVE" | "INCLUSIVE";

export type ModulePricingConfig = {
  moduleId: string;
  gstRatePercent: number;
  taxMode: TaxMode;
  platformFeePaise: number;
  juoneExtraPaise: number;
  commissionPercent: number | null;
  advancePercent: number | null;
  source: "erp" | "default";
};

const DEFAULT_GST: Record<string, number> = {
  FOOD: 5,
  MART: 5,
  PHARMACY: 5,
  SHOPPING: 18,
  STAY: 18,
  HOME_SERVICES: 18,
};

function num(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

/** Reads system_config/pricing (set by ERP). Optional per-module overrides live under byModule.<MODULE>. */
export async function loadModulePricingConfig(
  moduleId: string
): Promise<ModulePricingConfig> {
  const snapshot = await adminDb()
    .collection(COLLECTIONS.SYSTEM_CONFIG)
    .doc("pricing")
    .get();
  const root = (snapshot.data() ?? {}) as Record<string, unknown>;
  const byModule =
    root.byModule && typeof root.byModule === "object"
      ? (root.byModule as Record<string, Record<string, unknown>>)
      : {};
  const scoped = byModule[moduleId] ?? {};
  const pick = (key: string) => scoped[key] ?? root[key];

  const gst = num(pick("gstRatePercent"));
  const advance = num(pick("advancePercent"));

  return {
    moduleId,
    gstRatePercent: gst ?? DEFAULT_GST[moduleId] ?? 0,
    taxMode:
      String(pick("taxMode") ?? "EXCLUSIVE").toUpperCase() === "INCLUSIVE"
        ? "INCLUSIVE"
        : "EXCLUSIVE",
    platformFeePaise: Math.trunc(num(pick("platformFeePaise")) ?? 0),
    juoneExtraPaise: Math.trunc(num(pick("juoneExtraPaise")) ?? 0),
    commissionPercent: num(pick("commissionPercent")),
    advancePercent: advance !== null && advance <= 100 ? advance : null,
    source: gst !== null ? "erp" : "default",
  };
}