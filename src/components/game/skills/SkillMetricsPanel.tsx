"use client";

import { BarChart3, ChevronDown, Clock, Package, Zap } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "~/components/ui/collapsible";
import { formatInt } from "~/components/game/actions/format";
import { Skeleton } from "~/components/ui/skeleton";
import { useOpenOnDesktop } from "~/hooks/use-mobile";
import type { SkillMetrics } from "~/server/skills/metrics";

/** "1d 0h 5m", the way a player reads time spent on a skill. */
function formatSpan(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  if (seconds < 60) return `${seconds}s`;
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

/** Lifetime totals for the skill the player is looking at. */
export function SkillMetricsPanel({
  metrics,
  loading,
}: {
  metrics: SkillMetrics | null;
  loading: boolean;
}) {
  const { open, onOpenChange, hideOnPhone } = useOpenOnDesktop();
  const rows = [
    {
      icon: Package,
      label: "Items Gathered",
      value: metrics ? formatInt(metrics.itemsGathered) : "—",
    },
    {
      icon: Zap,
      label: "Total Experience",
      value: metrics ? formatInt(metrics.totalExperience) : "—",
    },
    {
      icon: Clock,
      label: "Time Spent",
      value: metrics ? formatSpan(metrics.secondsSpent) : "—",
    },
  ];

  return (
    <Collapsible
      open={open}
      onOpenChange={onOpenChange}
      className="game-panel-flat p-3"
    >
      <CollapsibleTrigger className="flex w-full items-center gap-2 px-1 py-1 text-left text-sm font-semibold text-foreground">
        <BarChart3 size={16} className="text-primary" aria-hidden="true" />
        Metrics
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={`ml-auto shrink-0 text-muted-foreground transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </CollapsibleTrigger>
      <CollapsibleContent className={`grid gap-1.5 pt-2 ${hideOnPhone}`}>
        {rows.map((row) => (
          <div className="game-metric-row" key={row.label}>
            <row.icon
              size={16}
              className="shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="truncate text-[13px] text-text-secondary">
              {row.label}
            </span>
            {loading && !metrics ? (
              <Skeleton className="ml-auto h-4 w-16 shrink-0" />
            ) : (
              <span className="ml-auto shrink-0 text-[13px] font-semibold tabular-nums text-foreground">
                {row.value}
              </span>
            )}
          </div>
        ))}
      </CollapsibleContent>
    </Collapsible>
  );
}
