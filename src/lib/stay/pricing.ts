export type PricingRule = {
  id: string;
  roomTypeId: string; // "ALL" or a room type id
  label: string;
  kind: "WEEKEND" | "RANGE";
  days: number[]; // 0 = Sunday ... 6 = Saturday (WEEKEND)
  startDate: string; // YYYY-MM-DD (RANGE)
  endDate: string;
  mode: "PERCENT_INCREASE" | "FIXED_PRICE";
  value: number;
  isActive: boolean;
};

export type CancellationTier = { hoursBeforeCheckIn: number; refundPercent: number };

export const CANCELLATION_PRESETS: Record<
  string,
  { label: string; tiers: CancellationTier[]; summary: string }
> = {
  FLEXIBLE: {
    label: "Flexible",
    tiers: [{ hoursBeforeCheckIn: 24, refundPercent: 100 }],
    summary: "Full refund if cancelled 24 hours or more before check-in. No refund after that.",
  },
  MODERATE: {
    label: "Moderate",
    tiers: [
      { hoursBeforeCheckIn: 72, refundPercent: 100 },
      { hoursBeforeCheckIn: 24, refundPercent: 50 },
    ],
    summary: "Full refund 72 hours or more before check-in, 50% from 72 to 24 hours before, none after.",
  },
  STRICT: {
    label: "Strict",
    tiers: [{ hoursBeforeCheckIn: 168, refundPercent: 50 }],
    summary: "50% refund if cancelled 7 days or more before check-in. No refund after that.",
  },
  NON_REFUNDABLE: {
    label: "Non-refundable",
    tiers: [],
    summary: "No refund once the booking is confirmed.",
  },
};

// Use this when a GUEST cancels. If the vendor cancels, the guest always gets a full refund.
export function refundPercentFor(tiers: CancellationTier[], hoursBeforeCheckIn: number): number {
  const sorted = [...tiers].sort((a, b) => b.hoursBeforeCheckIn - a.hoursBeforeCheckIn);
  for (const tier of sorted) {
    if (hoursBeforeCheckIn >= tier.hoursBeforeCheckIn) return tier.refundPercent;
  }
  return 0;
}

function utcDate(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

export function nightlyPrice(
  basePrice: number,
  rules: PricingRule[],
  dateISO: string,
  roomTypeId: string,
): { price: number; ruleLabel: string | null } {
  const weekday = utcDate(dateISO).getUTCDay();

  const applicable = rules.filter(
    (rule) => rule.isActive && (rule.roomTypeId === "ALL" || rule.roomTypeId === roomTypeId)
  );

  // A date-range rule (festival, season) beats a weekend rule.
  const rangeRule = applicable.find(
    (rule) => rule.kind === "RANGE" && dateISO >= rule.startDate && dateISO <= rule.endDate
  );
  const weekendRule = applicable.find((rule) => rule.kind === "WEEKEND" && rule.days.includes(weekday));
  const rule = rangeRule ?? weekendRule;

  if (!rule) return { price: basePrice, ruleLabel: null };

  const price =
    rule.mode === "FIXED_PRICE"
      ? rule.value
      : Math.round(basePrice * (1 + rule.value / 100) * 100) / 100;

  return { price, ruleLabel: rule.label };
}

export function priceStay(
  basePrice: number,
  rules: PricingRule[],
  checkIn: string,
  checkOut: string,
  roomTypeId: string,
): { nights: { date: string; price: number; ruleLabel: string | null }[]; total: number } | null {
  const start = utcDate(checkIn).getTime();
  const end = utcDate(checkOut).getTime();

  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return null;

  const nights: { date: string; price: number; ruleLabel: string | null }[] = [];

  for (let time = start; time < end && nights.length < 60; time += 86_400_000) {
    const date = new Date(time).toISOString().slice(0, 10);
    nights.push({ date, ...nightlyPrice(basePrice, rules, date, roomTypeId) });
  }

  return { nights, total: nights.reduce((sum, n) => sum + n.price, 0) };
}