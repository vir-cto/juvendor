"use client";

import { computeBreakdown, formatPaise } from "@/lib/pricing/vendorPricing";
import type { PricingConfig } from "@/hooks/usePricingConfig";

type Props = {
  sellingPrice: number;
  packingCharge?: number;
  config: PricingConfig | null;
  loading?: boolean;
};

export default function PriceBreakdown({ sellingPrice, packingCharge = 0, config, loading }: Props) {
  if (loading) return <Box><small>Loading pricing rules...</small></Box>;
  if (!config) return <Box><small>Pricing rules are unavailable right now.</small></Box>;
  if (!(sellingPrice > 0)) return <Box><small>Enter a selling price to preview what the customer pays.</small></Box>;

  const b = computeBreakdown({ sellingPrice, packingCharge, config });

  return (
    <Box>
      <strong style={{ fontSize: 12 }}>Customer price preview</strong>
      <Row label="Item price" value={formatPaise(b.itemPaise)} />
      {b.packingPaise > 0 && <Row label="Packing charge" value={formatPaise(b.packingPaise)} />}
      <Row
        label={`GST ${config.gstRatePercent}%${b.gstIncluded ? " (included)" : ""}`}
        value={formatPaise(b.gstPaise)}
      />
      <Row label="Platform fee (set by JuERP)" value={formatPaise(b.platformFeePaise)} />
      <Row label="Customer pays" value={formatPaise(b.customerPaysPaise)} bold />
      {b.vendorEarningPaise !== null && b.commissionPaise !== null && (
        <>
          <Row label={`Commission ${config.commissionPercent}% (set by JuERP)`} value={`- ${formatPaise(b.commissionPaise)}`} />
          <Row label="Estimated earning*" value={formatPaise(b.vendorEarningPaise)} bold />
          <small style={{ color: "#a8a29e" }}>
            *Before settlement adjustments. Final amounts appear in Settlements.
          </small>
        </>
      )}
    </Box>
  );
}

function Box({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: 12, border: "1px solid #eee7e0", borderRadius: 10, background: "#fafaf9", fontSize: 11, color: "#57534e" }}>
      {children}
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontWeight: bold ? 800 : 500, color: bold ? "#292524" : undefined }}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}