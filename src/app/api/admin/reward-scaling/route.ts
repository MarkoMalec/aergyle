import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "~/lib/prisma";
import { requireAdminApiAccess } from "~/server/admin/auth";
import { REWARD_ACTIVITIES } from "~/server/expeditions/rewards";

const rate = z.number().min(0).max(100);
const cap = z.number().min(0).max(100_000);

const schema = z
  .object({
    activity: z.enum(REWARD_ACTIVITIES),
    findPerLevel: rate,
    findPerLuck: rate,
    findPerEfficiency: rate,
    findMinPercent: z.number().min(-100).max(0),
    findMaxPercent: cap,
    quantityPerLevel: rate,
    quantityPerLuck: rate,
    quantityPerEfficiency: rate,
    quantityMaxPercent: cap,
    maxFindChancePercent: z.number().min(1).max(100),
  })
  .strict();

// Applies from the next claim, also to runs already under way.
export async function PATCH(request: NextRequest) {
  const denied = await requireAdminApiAccess(request);
  if (denied) return denied;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message ?? "Invalid request" },
      { status: 400 },
    );
  }
  const { activity, ...scaling } = parsed.data;
  await prisma.expeditionRewardConfig.upsert({
    where: { activity },
    create: { activity, ...scaling },
    update: scaling,
  });
  return NextResponse.json({ ok: true });
}
