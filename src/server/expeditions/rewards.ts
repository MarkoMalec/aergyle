import { clamp } from "~/lib/utils";

export const REWARD_ACTIVITIES = ["GATHERING", "HUNTING", "DUNGEON"] as const;
export type RewardActivity = (typeof REWARD_ACTIVITIES)[number];

/**
 * How one activity turns skill level, Luck and efficiency into reward bonuses.
 * Every value is in percent: "per" fields add that many percent per point.
 */
export type RewardScaling = {
  findPerLevel: number;
  findPerLuck: number;
  findPerEfficiency: number;
  findMinPercent: number;
  findMaxPercent: number;
  quantityPerLevel: number;
  quantityPerLuck: number;
  quantityPerEfficiency: number;
  quantityMaxPercent: number;
  /** No single drop can be found more often than this. */
  maxFindChancePercent: number;
};

export const REWARD_SCALING_KEYS = [
  "findPerLevel",
  "findPerLuck",
  "findPerEfficiency",
  "findMinPercent",
  "findMaxPercent",
  "quantityPerLevel",
  "quantityPerLuck",
  "quantityPerEfficiency",
  "quantityMaxPercent",
  "maxFindChancePercent",
] as const satisfies ReadonlyArray<keyof RewardScaling>;

/** Used until the admin saves an activity's scaling. */
export const DEFAULT_REWARD_SCALING: RewardScaling = {
  findPerLevel: 0.5,
  findPerLuck: 0.4,
  findPerEfficiency: 1,
  findMinPercent: -50,
  findMaxPercent: 150,
  quantityPerLevel: 0.2,
  quantityPerLuck: 0.1,
  quantityPerEfficiency: 0.5,
  quantityMaxPercent: 100,
  maxFindChancePercent: 95,
};

export type ExpeditionRewardModifiers = {
  findModifierPercent: number;
  quantityModifierPercent: number;
  quantityScale: number;
  /** 0-1 ceiling for any single drop's chance. */
  maxFindChance: number;
};

/** A stored JSON number, or `fallback` when it is missing or not finite. */
export function finiteNumber(value: unknown, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export function round2(value: number) {
  return Math.round(value * 100) / 100;
}

/**
 * Shared Gathering/Hunting/Dungeon reward scaling, tuned per activity on
 * /admin/reward-scaling. Negative Luck can lower the find bonus but never
 * the quantity bonus.
 */
export function calculateExpeditionRewardModifiers(input: {
  skillLevel: number;
  luck: number;
  efficiency: number;
  quantityMultiplier: number;
  scaling: RewardScaling;
}): ExpeditionRewardModifiers {
  const { scaling, luck, efficiency } = input;
  const levels = Math.max(0, Math.floor(input.skillLevel) - 1);

  const findModifierPercent = clamp(
    levels * scaling.findPerLevel +
      luck * scaling.findPerLuck +
      efficiency * scaling.findPerEfficiency,
    scaling.findMinPercent,
    scaling.findMaxPercent,
  );
  const quantityModifierPercent = clamp(
    levels * scaling.quantityPerLevel +
      Math.max(0, luck) * scaling.quantityPerLuck +
      efficiency * scaling.quantityPerEfficiency,
    0,
    scaling.quantityMaxPercent,
  );

  return {
    findModifierPercent,
    quantityModifierPercent,
    quantityScale:
      clamp(input.quantityMultiplier, 0.1, 20) *
      (1 + quantityModifierPercent / 100),
    maxFindChance: scaling.maxFindChancePercent / 100,
  };
}

export function calculateExpeditionEffectiveFindChance(
  baseChance: number,
  modifiers: Pick<ExpeditionRewardModifiers, "findModifierPercent" | "maxFindChance">,
) {
  if (!Number.isFinite(baseChance) || baseChance <= 0) return 0;
  return clamp(
    baseChance * (1 + modifiers.findModifierPercent / 100),
    0.001,
    modifiers.maxFindChance,
  );
}
