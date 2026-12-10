"use client";

import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { Popover, PopoverTrigger } from "~/components/ui/popover";
import { Skeleton } from "~/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/components/ui/tooltip";
import type { ItemRarity } from "~/generated/prisma/enums";
import { itemQueryKeys } from "~/lib/query-keys";
import { cn } from "~/lib/utils";
import { ItemCompareButton } from "./ItemCompare";
import {
  ItemDetails,
  ItemDetailsPopoverContent,
  type ItemDetailsData,
} from "./ItemDetails";

// Item templates only change through the admin panel, so a loaded card stays good.
const ITEM_DETAILS_STALE_MS = 10 * 60_000;

function itemDetailsQuery(itemId: number, enchantLevel = 0) {
  return queryOptions({
    queryKey: itemQueryKeys.details(itemId, enchantLevel),
    queryFn: async (): Promise<ItemDetailsData> => {
      const response = await fetch(
        enchantLevel > 0
          ? `/api/items/${itemId}?enchantLevel=${enchantLevel}`
          : `/api/items/${itemId}`,
      );
      if (!response.ok) throw new Error("Could not load item details");
      return (await response.json()) as ItemDetailsData;
    },
    staleTime: ITEM_DETAILS_STALE_MS,
  });
}

/**
 * The item's details card, loaded when it is first opened. Exported for the
 * few places that build their own trigger, such as a draggable inventory
 * slot, and want the same card behind it.
 */
export function LoadedItemDetails(props: {
  itemId: number;
  enchantLevel?: number;
}) {
  const query = useQuery(itemDetailsQuery(props.itemId, props.enchantLevel));

  if (query.data) {
    return (
      <>
        <ItemDetails item={query.data} />
        <ItemCompareButton item={query.data} className="mt-5 w-full" />
      </>
    );
  }
  if (query.isError) {
    return (
      <p className="text-sm text-muted-foreground">
        Couldn&apos;t load this item.
      </p>
    );
  }
  return (
    <div className="space-y-3" aria-busy="true">
      <div className="flex items-center gap-4">
        <Skeleton className="h-20 w-20 rounded-[14px]" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-6 w-40" />
        </div>
      </div>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  );
}

/**
 * Makes an item image open its details card on click (the same card as the
 * inventory, without actions), leaving the image's look unchanged. Details load
 * when first opened, are prefetched on hover, and are cached per item.
 */
export function ItemInfoPopover({
  itemId,
  enchantLevel,
  rarity,
  name,
  tooltip,
  className,
  children,
}: {
  /** Item template id. */
  itemId: number;
  /** Shows the card at this enchant level (stats and name); 0 or left out = not enchanted. */
  enchantLevel?: number;
  rarity: ItemRarity;
  name: string;
  /** Hover hint kept alongside the popup (needs a TooltipProvider above). */
  tooltip?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  const queryClient = useQueryClient();
  const prefetch = () =>
    void queryClient.prefetchQuery(itemDetailsQuery(itemId, enchantLevel));

  const trigger = (
    <PopoverTrigger asChild>
      <button
        type="button"
        className={cn("game-item-info-trigger", className)}
        aria-label={`${name}, ${rarity.toLowerCase()}. Item details`}
        onPointerEnter={prefetch}
        onFocus={prefetch}
      >
        {children}
      </button>
    </PopoverTrigger>
  );

  return (
    <Popover>
      {tooltip ? (
        <Tooltip>
          <TooltipTrigger asChild>{trigger}</TooltipTrigger>
          <TooltipContent>{tooltip}</TooltipContent>
        </Tooltip>
      ) : (
        trigger
      )}
      <ItemDetailsPopoverContent name={name} rarity={rarity}>
        <LoadedItemDetails itemId={itemId} enchantLevel={enchantLevel} />
      </ItemDetailsPopoverContent>
    </Popover>
  );
}
