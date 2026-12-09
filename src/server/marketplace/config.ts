import type { Prisma } from "~/generated/prisma/client";
import { DEFAULT_MARKET_CONFIG } from "~/lib/marketplace";
import { prisma } from "~/lib/prisma";

export type MarketConfig = typeof DEFAULT_MARKET_CONFIG;

const DAY_MS = 24 * 60 * 60 * 1000;

/** The admin's marketplace rules, or the defaults before any are saved. */
export async function getMarketConfig(): Promise<MarketConfig> {
  const row = await prisma.marketConfig.findUnique({
    where: { id: 1 },
    select: { taxRate: true, maxListings: true, listingDays: true },
  });
  return row ?? DEFAULT_MARKET_CONFIG;
}

export const listingExpiresAt = (listedAt: Date, config: MarketConfig) =>
  new Date(listedAt.getTime() + config.listingDays * DAY_MS);

/** Listings buyers can see and buy: an expired one waits for its seller to withdraw it. */
export function activeListingWhere(
  config: MarketConfig,
): Prisma.UserItemWhereInput {
  return {
    status: "LISTED",
    isTradeable: true,
    listedPrice: { not: null },
    listedAt: { gte: new Date(Date.now() - config.listingDays * DAY_MS) },
  };
}
