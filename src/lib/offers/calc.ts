export type OfferFunding = "VENDOR" | "PLATFORM" | "SHARED";

export type Offer = {
  id: string;
  title: string;
  createdBy: "VENDOR" | "ERP";
  fundedBy: OfferFunding;
  vendorSharePercent: number;      // 100 VENDOR, 0 PLATFORM, 1-99 SHARED
  applicationId: string | null;    // null = platform-wide ERP offer
  moduleId: string;
  type: "FLAT" | "PERCENT";
  value: number;                   // paise if FLAT, percent if PERCENT
  minOrderPaise: number;
  maxDiscountPaise: number | null;
  startsAtMs: number;
  endsAtMs: number;
  isActive: boolean;
  vendorApproval: "NOT_REQUIRED" | "PENDING" | "ACCEPTED" | "DECLINED";
  totalUsageLimit: number | null;
  perUserLimit: number;
  usedCount: number;
  firstOrderOnly: boolean;
  autoApply: boolean;
};

export type OfferResult = {
  discountPaise: number;
  vendorFundedPaise: number;
  platformFundedPaise: number;
};

export type OfferContext = {
  subtotalPaise: number;
  isFirstOrder: boolean;
  now?: number;
};

export function calcOffer(offer: Offer, ctx: OfferContext): OfferResult | null {
  const now = ctx.now ?? Date.now();

  if (!offer.isActive) return null;
  if (offer.vendorApproval === "PENDING" || offer.vendorApproval === "DECLINED") return null;
  if (now < offer.startsAtMs || now > offer.endsAtMs) return null;
  if (offer.totalUsageLimit !== null && offer.usedCount >= offer.totalUsageLimit) return null;
  if (offer.firstOrderOnly && !ctx.isFirstOrder) return null;
  if (ctx.subtotalPaise < offer.minOrderPaise) return null;

  const raw =
    offer.type === "FLAT" ? offer.value : Math.floor((ctx.subtotalPaise * offer.value) / 100);
  const capped = offer.maxDiscountPaise ? Math.min(raw, offer.maxDiscountPaise) : raw;
  const discountPaise = Math.min(capped, ctx.subtotalPaise);
  if (discountPaise <= 0) return null;

  const vendorFundedPaise = Math.round((discountPaise * offer.vendorSharePercent) / 100);
  return { discountPaise, vendorFundedPaise, platformFundedPaise: discountPaise - vendorFundedPaise };
}

// For the customer app: pick the offer that saves the customer the most.
export function bestOffer(offers: Offer[], ctx: OfferContext): { offer: Offer; result: OfferResult } | null {
  let best: { offer: Offer; result: OfferResult } | null = null;
  for (const offer of offers) {
    const result = calcOffer(offer, ctx);
    if (result && (!best || result.discountPaise > best.result.discountPaise)) best = { offer, result };
  }
  return best;
}