import { RewardScalingDesigner } from "~/components/admin/balance/RewardScalingDesigner";
import { DEFAULT_CURVE_DESIGNS, parseCurveDesign } from "~/game/balance/curve";
import { prisma } from "~/lib/prisma";
import { requireAdminPageAccess } from "~/server/admin/auth";
import { getAllRewardScaling } from "~/server/expeditions/config";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminRewardScalingPage() {
  await requireAdminPageAccess();
  const [scaling, skillCurve] = await Promise.all([
    getAllRewardScaling(),
    prisma.levelCurveDesign.findUnique({ where: { curve: "SKILL" } }),
  ]);
  const maxSkillLevel = parseCurveDesign(
    skillCurve?.design,
    DEFAULT_CURVE_DESIGNS.SKILL,
  ).maxLevel;
  return (
    <RewardScalingDesigner initial={scaling} maxSkillLevel={maxSkillLevel} />
  );
}
