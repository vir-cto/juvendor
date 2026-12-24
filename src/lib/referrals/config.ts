export type ReferralConfig = {
  enabled: boolean;
  defaultRewardPaise: number;
  moduleRewards: Record<string, number>;
  qualification: { minDaysLive: number; minFulfilledOrders: number; countStatuses: string[] };
  holdDays: number;
  expiryDays: number;
  maxRewardsPerReferrer: number; // 0 = no limit
  codePrefix: string;
};

function whole(value: unknown, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.trunc(n) : fallback;
}

export function parseReferralConfig(raw: unknown): ReferralConfig {
  const d = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const q = (d.qualification && typeof d.qualification === "object" ? d.qualification : {}) as Record<string, unknown>;
  const rewards = (d.moduleRewards && typeof d.moduleRewards === "object" ? d.moduleRewards : {}) as Record<string, unknown>;

  const moduleRewards: Record<string, number> = {};
  for (const [key, value] of Object.entries(rewards)) {
    const n = Number(value);
    if (Number.isFinite(n) && n >= 0) moduleRewards[key] = Math.trunc(n);
  }

  const statuses = Array.isArray(q.countStatuses)
    ? q.countStatuses.filter((s): s is string => typeof s === "string")
    : [];

  return {
    enabled: d.enabled === true,
    defaultRewardPaise: whole(d.defaultRewardPaise, 0),
    moduleRewards,
    qualification: {
      minDaysLive: whole(q.minDaysLive, 28),
      minFulfilledOrders: whole(q.minFulfilledOrders, 12),
      countStatuses: statuses.length > 0 ? statuses : ["DELIVERED", "COMPLETED"],
    },
    holdDays: whole(d.holdDays, 7),
    expiryDays: whole(d.expiryDays, 120),
    maxRewardsPerReferrer: whole(d.maxRewardsPerReferrer, 0),
    codePrefix: typeof d.codePrefix === "string" && d.codePrefix.trim() ? d.codePrefix.trim().toUpperCase().slice(0, 4) : "JU",
  };
}

export function rewardFor(config: ReferralConfig, moduleId: string): number {
  return config.moduleRewards[moduleId] ?? config.defaultRewardPaise;
}

export function describeRequirement(config: ReferralConfig): string {
  const q = config.qualification;
  return `The business must be approved, stay live for ${q.minDaysLive} days and complete ${q.minFulfilledOrders} orders or bookings. The reward is paid ${config.holdDays} days after that.`;
}