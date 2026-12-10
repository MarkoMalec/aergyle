"use client";

import React, { useCallback, useState } from "react";
import { useVocationalActiveActionContext } from "~/components/game/actions/VocationalActiveActionProvider";
import ResourceStartDialog from "./ResourceStartDialog";
import type {
  ItemRarity,
  ItemType,
  VocationalActionType,
} from "~/generated/prisma/enums";
import { useSkillProgress } from "~/components/game/skills/SkillProgressContext";
import { getCraftingRule } from "~/game/crafting";
import CraftingResourceCatalog, {
  CraftingResourceCard,
} from "./CraftingResourceCatalog";

export type SkillVocationalResource = {
  id: number;
  actionType: VocationalActionType;
  name: string;
  requiredSkillLevel: number;
  defaultSeconds: number;
  effectiveSeconds: number;
  appliedEfficiency: number;
  yieldPerUnit: number;
  xpPerUnit: number;
  rarity: ItemRarity;
  item: { id: number; sprite: string; itemType: ItemType | null };
  requirements: {
    quantityPerUnit: number;
    item: {
      id: number;
      name: string;
      sprite: string;
      itemType: ItemType | null;
      rarity: ItemRarity;
    };
  }[];
};

export default function SkillVocationalResources(props: {
  resources: SkillVocationalResource[];
  actionType: VocationalActionType;
  maxDurationSeconds: number;
}) {
  const { resources, actionType } = props;
  const skillProgressState = useSkillProgress();
  const { activeResourceId } = useVocationalActiveActionContext();
  const userLevel = skillProgressState?.skillProgress?.level ?? null;
  const progressLoading = skillProgressState?.progressLoading ?? false;
  const craftingRule = getCraftingRule(actionType);

  const [selectedResource, setSelectedResource] =
    useState<SkillVocationalResource | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const openResourceDialog = useCallback(
    (resource: SkillVocationalResource) => {
      setSelectedResource(resource);
      setDialogOpen(true);
    },
    [],
  );

  return (
    <>
      {craftingRule ? (
        <CraftingResourceCatalog
          resources={resources}
          rule={craftingRule}
          activeResourceId={activeResourceId}
          userLevel={userLevel}
          progressLoading={progressLoading}
          onSelect={openResourceDialog}
        />
      ) : (
        <div className="grid gap-3">
          {resources.length ? (
            resources.map((resource) => (
              <CraftingResourceCard
                key={resource.id}
                resource={resource}
                isActive={activeResourceId === resource.id}
                isLockedByLevel={
                  !progressLoading &&
                  userLevel !== null &&
                  userLevel < resource.requiredSkillLevel
                }
                onSelect={openResourceDialog}
              />
            ))
          ) : (
            <div className="game-empty-state col-span-full">
              No resources are available here. Check the world atlas for another
              location.
            </div>
          )}
        </div>
      )}
      <ResourceStartDialog
        resource={selectedResource}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        maxDurationSeconds={props.maxDurationSeconds}
      />
    </>
  );
}
