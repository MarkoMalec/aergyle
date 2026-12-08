"use client";

import { useParams } from "next/navigation";
import {
  CraftingSkeleton,
  ExpeditionToolbarSkeleton,
  GardenSkeleton,
  GatheringSkeleton,
  HuntingSkeleton,
  ResourceListSkeleton,
} from "~/components/game/skills/SkillPageSkeletons";
import { getCraftingRule } from "~/game/crafting";
import { toVocationalActionTypeFromSkillName } from "~/utils/vocations";

// Only the page slot: the layout already renders the header and side column.
export default function SkillLoading() {
  const { name } = useParams<{ name: string }>();
  const actionType = toVocationalActionTypeFromSkillName(name);

  if (actionType === "GARDENING") return <GardenSkeleton />;
  if (actionType === "GATHERING" || actionType === "HUNTING") {
    return (
      <div className="space-y-6">
        <ExpeditionToolbarSkeleton />
        {actionType === "HUNTING" ? <HuntingSkeleton /> : <GatheringSkeleton />}
      </div>
    );
  }
  if (actionType && getCraftingRule(actionType)) return <CraftingSkeleton />;
  return <ResourceListSkeleton />;
}
