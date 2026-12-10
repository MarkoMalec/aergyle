import { prisma } from "~/lib/prisma";
import {
  DEFAULT_REWARD_SCALING,
  REWARD_ACTIVITIES,
  REWARD_SCALING_KEYS,
  type RewardActivity,
  type RewardScaling,
} from "./rewards";

const select = Object.fromEntries(
  REWARD_SCALING_KEYS.map((key) => [key, true]),
) as Record<keyof RewardScaling, true>;

/** One activity's saved reward scaling, or the defaults before it is saved. */
export async function getRewardScaling(
  activity: RewardActivity,
): Promise<RewardScaling> {
  const row = await prisma.expeditionRewardConfig.findUnique({
    where: { activity },
    select,
  });
  return row ?? DEFAULT_REWARD_SCALING;
}

/** Every activity's reward scaling, for admin pages. */
export async function getAllRewardScaling(): Promise<
  Record<RewardActivity, RewardScaling>
> {
  const rows = await prisma.expeditionRewardConfig.findMany({
    select: { activity: true, ...select },
  });
  return Object.fromEntries(
    REWARD_ACTIVITIES.map((activity) => {
      const row = rows.find((entry) => entry.activity === activity);
      const scaling = row
        ? Object.fromEntries(REWARD_SCALING_KEYS.map((key) => [key, row[key]]))
        : DEFAULT_REWARD_SCALING;
      return [activity, scaling];
    }),
  ) as Record<RewardActivity, RewardScaling>;
}
