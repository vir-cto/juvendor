export type TaxMode = "EXCLUSIVE" | "INCLUSIVE";

export type PricingConfigView = {
  gstRatePercent: number;
  taxMode: TaxMode;
  platformFeePaise: number;
  commissionPercent: number | null;
  advancePercent: number | null;
};

export const toPaise = (rupees: number) =>
  Math.round((Number.isFinite(rupees) ? rupees : 0) * 100);

export const formatPaise = (paise: number) =>
  `₹${(paise / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

/** Discount is always derived from MRP and selling price, so it can never disagree with them. */
export function discountPercentOf(mrp: number, sellingPrice: number): number {
  if (!(mrp > 0) || !(sellingPrice >= 0) || sellingPrice > mrp) return 0;
  return Math.round(((mrp - sellingPrice) / mrp) * 10000) / 100;
}

export type Breakdown = {
  itemPaise: number;
  packingPaise: number;
  taxablePaise: number;
  gstPaise: number;
  gstIncluded: boolean;
  platformFeePaise: number;
  customerPaysPaise: number;
  commissionPaise: number | null;
  vendorEarningPaise: number | null;
  advancePaise: number | null;
  balancePaise: number | null;
};

export function computeBreakdown(input: {
  sellingPrice: number;
  packingCharge?: number;
  quantity?: number;
  config: PricingConfigView;
}): Breakdown {
  const quantity = Math.max(1, Math.trunc(input.quantity ?? 1));
  const itemPaise = toPaise(input.sellingPrice) * quantity;
  const packingPaise = toPaise(input.packingCharge ?? 0) * quantity;
  const taxablePaise = itemPaise + packingPaise;

  const { gstRatePercent, taxMode, platformFeePaise, commissionPercent, advancePercent } =
    input.config;
  const gstIncluded = taxMode === "INCLUSIVE";
  const gstPaise = gstIncluded
    ? Math.round(taxablePaise - taxablePaise / (1 + gstRatePercent / 100))
    : Math.round((taxablePaise * gstRatePercent) / 100);

  const customerPaysPaise =
    taxablePaise + (gstIncluded ? 0 : gstPaise) + platformFeePaise;

  // Assumption: commission is charged on item + packing. Shown only when the ERP provides a rate.
  const commissionPaise =
    commissionPercent === null
      ? null
      : Math.round((taxablePaise * commissionPercent) / 100);
  const advancePaise =
    advancePercent === null
      ? null
      : Math.ceil((customerPaysPaise * advancePercent) / 100);

  return {
    itemPaise,
    packingPaise,
    taxablePaise,
    gstPaise,
    gstIncluded,
    platformFeePaise,
    customerPaysPaise,
    commissionPaise,
    vendorEarningPaise: commissionPaise === null ? null : taxablePaise - commissionPaise,
    advancePaise,
    balancePaise: advancePaise === null ? null : customerPaysPaise - advancePaise,
  };
}