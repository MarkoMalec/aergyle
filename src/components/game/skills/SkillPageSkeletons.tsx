import { Skeleton } from "~/components/ui/skeleton";

const range = (length: number) => Array.from({ length }, (_, i) => i);

function BadgeRow() {
  return (
    <div className="flex gap-1">
      <Skeleton className="h-5 w-12" />
      <Skeleton className="h-5 w-14" />
      <Skeleton className="h-5 w-12" />
    </div>
  );
}

/** Woodcutting, mining, fishing: one row per resource. */
export function ResourceListSkeleton() {
  return (
    <div className="space-y-3">
      {range(5).map((i) => (
        <div
          key={i}
          className="flex items-center gap-4 rounded-xl bg-card px-5 py-2.5"
        >
          <Skeleton className="h-12 w-12 shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-36" />
            <BadgeRow />
          </div>
          <Skeleton className="h-5 w-5 shrink-0" />
        </div>
      ))}
    </div>
  );
}

/** Crafting skills: toolbar plus a grid of recipe cards. */
export function CraftingSkeleton() {
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2.5 rounded-[14px] bg-card p-2.5 sm:flex-row">
        <Skeleton className="h-11 sm:w-56" />
        <Skeleton className="h-11 flex-1" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {range(6).map((i) => (
          <div key={i} className="space-y-3 rounded-[14px] bg-card p-3.5">
            <div className="flex items-center gap-3">
              <Skeleton className="h-14 w-14 shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-2/3" />
                <BadgeRow />
              </div>
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-7 w-12" />
              <Skeleton className="h-7 w-12" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SectionTitle() {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-3 w-16" />
    </div>
  );
}

/** Gathering and hunting share the planner: picks, durations, facts, footer, stats. */
function ExpeditionPlannerSkeleton({ hunting }: { hunting: boolean }) {
  return (
    <div className="space-y-6">
      {hunting ? (
        <div>
          <SectionTitle />
          <div className="grid gap-2 sm:grid-cols-2">
            {range(4).map((i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-[12px] bg-card p-3"
              >
                <Skeleton className="h-10 w-10 shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-[14px] bg-card">
        <div className="space-y-6 p-5 sm:p-6">
          {hunting ? (
            <div className="space-y-3">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-7 w-56" />
              <Skeleton className="h-4 w-full max-w-md" />
            </div>
          ) : (
            <div>
              <SectionTitle />
              <div className="grid gap-2 sm:grid-cols-4">
                {range(4).map((i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-[12px] bg-surface-inset/50 p-2 pr-3"
                  >
                    <Skeleton className="h-12 w-12 shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <SectionTitle />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {range(4).map((i) => (
                <div
                  key={i}
                  className="space-y-1.5 rounded-[10px] bg-surface-inset/60 px-3 py-2.5"
                >
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-3 w-16" />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {range(3).map((i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>

          {hunting ? (
            <div>
              <SectionTitle />
              <div className="grid gap-2 sm:grid-cols-2">
                {range(4).map((i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-[12px] bg-surface-inset/50 p-2"
                  >
                    <Skeleton className="h-14 w-14 shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
        <div className="flex flex-col gap-3 bg-surface-inset/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-9 sm:w-[184px]" />
        </div>
      </div>

      <div className="rounded-[14px] bg-card p-4">
        <SectionTitle />
        <div className="grid gap-1.5 sm:grid-cols-2 sm:gap-x-3">
          {range(4).map((i) => (
            <Skeleton key={i} className="h-9" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function GatheringSkeleton() {
  return <ExpeditionPlannerSkeleton hunting={false} />;
}

export function HuntingSkeleton() {
  return <ExpeditionPlannerSkeleton hunting />;
}

/** The toolbar row above the expedition planners (location chip + journal). */
export function ExpeditionToolbarSkeleton() {
  return (
    <div className="flex items-center justify-between gap-3">
      <Skeleton className="h-8 w-36" />
      <Skeleton className="h-9 w-28" />
    </div>
  );
}

/** Garden: heading with plot counts, satchel/actions row, 6×6 plot grid. */
export function GardenSkeleton() {
  return (
    <div className="overflow-hidden rounded-[14px] bg-card">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 px-4 pb-3 pt-4 sm:px-5 sm:pt-5">
        <div className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-6 w-32" />
        </div>
        <div className="flex gap-1.5">
          {range(3).map((i) => (
            <Skeleton key={i} className="h-6 w-20" />
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 px-4 pb-3 sm:px-5">
        <Skeleton className="h-12 w-40" />
        <div className="ml-auto flex gap-2 max-sm:w-full">
          <Skeleton className="h-9 w-24 max-sm:flex-1" />
          <Skeleton className="h-9 w-28 max-sm:flex-1" />
        </div>
      </div>
      <div className="px-3 pb-4 sm:px-5 sm:pb-5">
        <div className="mx-auto grid max-w-[980px] grid-cols-6 gap-[3px] sm:gap-[7px]">
          {range(36).map((i) => (
            <Skeleton key={i} className="aspect-square rounded-[10px]" />
          ))}
        </div>
      </div>
    </div>
  );
}
