import "server-only";

import type { Prisma, VocationalActionType } from "@prisma/client";
import { NEARBY_FACES, NEARBY_OVERFLOW_CAP } from "~/game/players";
import { prisma } from "~/lib/prisma";

export type NearbyPlayer = {
  id: string;
  name: string;
  image: string | null;
  friend: boolean;
};

const LIMIT = NEARBY_FACES + NEARBY_OVERFLOW_CAP;

/** Skills that run in their own activity table, not UserVocationalActivity. */
function ownActivity(
  skill: VocationalActionType,
  running: { endsAt: { gt: Date } },
): Prisma.UserWhereInput | null {
  const open = { ...running, claimedAt: null };
  if (skill === "GARDENING") return { gardenHarvestActivity: { is: running } };
  if (skill === "GATHERING") return { gatheringExpedition: { is: open } };
  if (skill === "HUNTING") return { huntingExpedition: { is: open } };
  return null;
}

/**
 * Other players at this player's location who are running this skill right
 * now, friends first. Finished but unclaimed runs don't count, like on the
 * public profile (see ./activity).
 */
export async function listNearbyPlayers(
  userId: string,
  skill: VocationalActionType,
  now = new Date(),
): Promise<NearbyPlayer[]> {
  const me = await prisma.user.findUnique({
    where: { id: userId },
    select: { currentLocationId: true },
  });
  if (me?.currentLocationId == null) return [];

  const running = { endsAt: { gt: now } };
  const vocation = {
    vocationalActivity: { is: { actionType: skill, ...running } },
  };
  const own = ownActivity(skill, running);
  const where: Prisma.UserWhereInput = {
    id: { not: userId },
    bannedAt: null,
    showInNearby: true,
    currentLocationId: me.currentLocationId,
    ...(own ? { OR: [vocation, own] } : vocation),
  };

  // Two indexed reads instead of sorting on friendship in SQL.
  const read = (friend: boolean) =>
    prisma.user
      .findMany({
        where: {
          ...where,
          friendOf: friend ? { some: { userId } } : { none: { userId } },
        },
        select: { id: true, name: true, image: true },
        orderBy: { last_online: "desc" },
        take: LIMIT,
      })
      .then((rows) => rows.map((row) => ({ ...row, friend })));

  const [friends, others] = await Promise.all([read(true), read(false)]);
  return [...friends, ...others].slice(0, LIMIT);
}
