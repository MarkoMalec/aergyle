"use client";

import React, { useMemo, useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import toast from "react-hot-toast";
import { adminRequest } from "~/components/admin/fields";
import { Button } from "~/components/ui/button";
import {
  calculateExpeditionEffectiveFindChance,
  calculateExpeditionRewardModifiers,
  REWARD_SCALING_KEYS,
  type RewardActivity,
  type RewardScaling,
} from "~/server/expeditions/rewards";
import { LineChart, REFERENCE_COLOR, SERIES_COLORS, type ChartSeries } from "./LineChart";
import { Segmented, SliderField, StatTile } from "./ui";

type Character = { level: number; luck: number; efficiency: number };

const ACTIVITIES: Record<
  RewardActivity,
  { label: string; level: string | null; efficiency: string | null }
> = {
  GATHERING: { label: "Gathering", level: "Gathering level", efficiency: "Gathering Efficiency" },
  HUNTING: { label: "Hunting", level: "Hunting level", efficiency: "Hunting Efficiency" },
  // Dungeon loot only reads Luck.
  DUNGEON: { label: "Dungeons", level: null, efficiency: null },
};

const BASE_CHANCES = [0.01, 0.05, 0.1, 0.25, 0.5];
const FIND_COLOR = SERIES_COLORS[0];
const QUANTITY_COLOR = SERIES_COLORS[2];

const signed = (value: number) => `${value >= 0 ? "+" : ""}${Number(value.toFixed(1))}%`;
const percent = (value: number) => `${Number((value * 100).toFixed(2))}%`;
const sameScaling = (a: RewardScaling, b: RewardScaling) =>
  REWARD_SCALING_KEYS.every((key) => a[key] === b[key]);

function modifiersFor(scaling: RewardScaling, character: Character) {
  return calculateExpeditionRewardModifiers({
    skillLevel: character.level,
    luck: character.luck,
    efficiency: character.efficiency,
    quantityMultiplier: 1,
    scaling,
  });
}

/** Find and Quantity bonus across one input, the other two held at the test character. */
function sweep(
  scaling: RewardScaling,
  character: Character,
  input: keyof Character,
  from: number,
  to: number,
) {
  const step = Math.max(1, Math.ceil((to - from) / 400));
  const find: Array<[number, number]> = [];
  const quantity: Array<[number, number]> = [];
  for (let x = from; x <= to; x += step) {
    const modifiers = modifiersFor(scaling, { ...character, [input]: x });
    find.push([x, modifiers.findModifierPercent]);
    quantity.push([x, modifiers.quantityModifierPercent]);
  }
  return { find, quantity };
}

/** The level where the find bonus reaches its cap for this character, or null if never. */
function findCapLevel(scaling: RewardScaling, character: Character) {
  if (scaling.findPerLevel <= 0) return null;
  const fromStats = character.luck * scaling.findPerLuck + character.efficiency * scaling.findPerEfficiency;
  return Math.max(1, Math.ceil((scaling.findMaxPercent - fromStats) / scaling.findPerLevel) + 1);
}

function BonusChart(props: {
  label: string;
  xLabel: string;
  draft: ReturnType<typeof sweep>;
  saved: ReturnType<typeof sweep> | null;
  at: number;
  compact?: boolean;
}) {
  // Saved lines first, so a matching draft line is drawn on top of them.
  const series: ChartSeries[] = [
    ...(props.saved
      ? [
          { id: "find-saved", label: "Find (saved)", color: REFERENCE_COLOR, points: props.saved.find },
          { id: "quantity-saved", label: "Quantity (saved)", color: REFERENCE_COLOR, points: props.saved.quantity },
        ]
      : []),
    { id: "find", label: "Find bonus", color: FIND_COLOR, points: props.draft.find },
    { id: "quantity", label: "Quantity bonus", color: QUANTITY_COLOR, points: props.draft.quantity },
  ];
  return (
    <LineChart
      label={props.label}
      series={series}
      xLabel={props.xLabel}
      yLabel="Bonus"
      formatY={(y) => `${y}%`}
      rules={[{ x: props.at, label: "" }]}
      compact={props.compact}
    />
  );
}

/** Tunes how skill level, Luck and efficiency turn into Find and Quantity bonuses, per activity. */
export function RewardScalingDesigner(props: {
  initial: Record<RewardActivity, RewardScaling>;
  maxSkillLevel: number;
}) {
  const [saved, setSaved] = useState(props.initial);
  const [drafts, setDrafts] = useState(props.initial);
  const [activity, setActivity] = useState<RewardActivity>("GATHERING");
  const [character, setCharacter] = useState<Character>({ level: 200, luck: 0, efficiency: 0 });
  const [saving, setSaving] = useState(false);

  const meta = ACTIVITIES[activity];
  const draft = drafts[activity];
  const savedScaling = saved[activity];
  const dirty = !sameScaling(draft, savedScaling);
  // Dungeons ignore level and efficiency, so the test character drops them there.
  const tested = useMemo<Character>(
    () => (meta.level ? character : { level: 1, luck: character.luck, efficiency: 0 }),
    [meta.level, character],
  );

  const set = (patch: Partial<RewardScaling>) =>
    setDrafts((current) => ({ ...current, [activity]: { ...current[activity], ...patch } }));
  const setTest = (patch: Partial<Character>) => setCharacter((current) => ({ ...current, ...patch }));

  const charts = useMemo(() => {
    const luckMax = Math.max(250, tested.luck * 2);
    const efficiencyMax = Math.max(250, tested.efficiency * 2);
    const both = (scaling: RewardScaling) => ({
      level: sweep(scaling, tested, "level", 1, props.maxSkillLevel),
      luck: sweep(scaling, tested, "luck", 0, luckMax),
      efficiency: sweep(scaling, tested, "efficiency", 0, efficiencyMax),
    });
    return { draft: both(draft), saved: dirty ? both(savedScaling) : null };
  }, [draft, savedScaling, dirty, tested, props.maxSkillLevel]);

  const now = modifiersFor(draft, tested);
  const before = modifiersFor(savedScaling, tested);
  const capLevel = findCapLevel(draft, tested);

  const save = async () => {
    setSaving(true);
    try {
      await adminRequest("/api/admin/reward-scaling", "PATCH", { activity, ...draft });
      setSaved((current) => ({ ...current, [activity]: draft }));
      toast.success(`${meta.label} reward scaling saved`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save");
    } finally {
      setSaving(false);
    }
  };

  const rate = (key: keyof RewardScaling, label: string, hint?: string) => (
    <SliderField label={label} hint={hint} value={draft[key]} min={0} max={3} step={0.01} suffix="%" onChange={(value) => set({ [key]: value })} />
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Reward scaling</h1>
          <p className="mt-1 max-w-3xl text-sm text-white/60">
            How skill level, Luck and efficiency raise rewards. <b className="text-white/80">Find</b> multiplies every
            drop&apos;s chance, <b className="text-white/80">Quantity</b> multiplies every stack. Saved changes apply from
            the next claim.
          </p>
        </div>
        <Segmented
          label="Activity"
          value={activity}
          onChange={setActivity}
          options={(Object.keys(ACTIVITIES) as RewardActivity[]).map((value) => ({
            value,
            label: `${ACTIVITIES[value].label}${sameScaling(drafts[value], saved[value]) ? "" : " •"}`,
          }))}
        />
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(18rem,24rem)_minmax(0,1fr)]">
        <section className="space-y-5 rounded-xl bg-gray-950/45 p-5">
          <div className="space-y-4">
            <h2 className="font-semibold" style={{ color: FIND_COLOR }}>Find bonus</h2>
            {meta.level ? rate("findPerLevel", "Per skill level", "Added for every level above 1.") : null}
            {rate("findPerLuck", "Per Luck point", "Negative Luck lowers the bonus.")}
            {meta.efficiency ? rate("findPerEfficiency", `Per ${meta.efficiency} point`) : null}
            <SliderField label="Lowest bonus" hint="Floor for heavy negative Luck." value={draft.findMinPercent} min={-100} max={0} step={1} suffix="%" onChange={(findMinPercent) => set({ findMinPercent })} />
            <SliderField label="Highest bonus" hint="The bonus stops growing here." value={draft.findMaxPercent} min={1} max={2_000} step={1} logarithmic suffix="%" onChange={(findMaxPercent) => set({ findMaxPercent })} />
            <SliderField label="Highest drop chance" hint="No single drop is ever found more often." value={draft.maxFindChancePercent} min={1} max={100} step={1} suffix="%" onChange={(maxFindChancePercent) => set({ maxFindChancePercent })} />
          </div>
          <div className="space-y-4">
            <h2 className="font-semibold" style={{ color: QUANTITY_COLOR }}>Quantity bonus</h2>
            {meta.level ? rate("quantityPerLevel", "Per skill level", "Added for every level above 1.") : null}
            {rate("quantityPerLuck", "Per Luck point", "Only positive Luck counts.")}
            {meta.efficiency ? rate("quantityPerEfficiency", `Per ${meta.efficiency} point`) : null}
            <SliderField label="Highest bonus" hint="The bonus stops growing here." value={draft.quantityMaxPercent} min={1} max={2_000} step={1} logarithmic suffix="%" onChange={(quantityMaxPercent) => set({ quantityMaxPercent })} />
          </div>
          <div className="flex gap-2">
            <Button onClick={() => void save()} disabled={saving || !dirty}>
              <Save className="mr-2 h-4 w-4" />
              {saving ? "Saving…" : `Save ${meta.label}`}
            </Button>
            <Button variant="secondary" onClick={() => set(savedScaling)} disabled={!dirty}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Revert
            </Button>
          </div>
        </section>

        <section className="min-w-0 space-y-5 rounded-xl bg-gray-950/45 p-5">
          <div className="grid gap-4 sm:grid-cols-3">
            {meta.level ? (
              <SliderField label={meta.level} value={character.level} min={1} max={props.maxSkillLevel} step={1} onChange={(level) => setTest({ level })} />
            ) : null}
            <SliderField label="Total Luck" value={character.luck} min={-100} max={500} step={1} onChange={(luck) => setTest({ luck })} />
            {meta.efficiency ? (
              <SliderField label={meta.efficiency} value={character.efficiency} min={0} max={500} step={1} onChange={(efficiency) => setTest({ efficiency })} />
            ) : null}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <StatTile label="Find bonus" value={<span style={{ color: FIND_COLOR }}>{signed(now.findModifierPercent)}</span>} hint={dirty ? `Saved: ${signed(before.findModifierPercent)}` : undefined} />
            <StatTile label="Quantity bonus" value={<span style={{ color: QUANTITY_COLOR }}>{signed(now.quantityModifierPercent)}</span>} hint={dirty ? `Saved: ${signed(before.quantityModifierPercent)}` : undefined} />
            {meta.level ? (
              <StatTile
                label="Find bonus maxes out at"
                value={capLevel === null ? "Never" : capLevel > props.maxSkillLevel ? `Past ${props.maxSkillLevel}` : `Level ${capLevel}`}
                hint="With this Luck and efficiency."
              />
            ) : null}
          </div>

          {meta.level ? (
            <BonusChart label="Bonus by skill level" xLabel={meta.level} draft={charts.draft.level} saved={charts.saved?.level ?? null} at={tested.level} />
          ) : null}
          <div className={meta.efficiency ? "grid gap-5 lg:grid-cols-2" : ""}>
            <div>
              <h3 className="mb-1 text-xs font-medium text-white/60">By Total Luck</h3>
              <BonusChart label="Bonus by Luck" xLabel="Luck" draft={charts.draft.luck} saved={charts.saved?.luck ?? null} at={tested.luck} compact={Boolean(meta.efficiency)} />
            </div>
            {meta.efficiency ? (
              <div>
                <h3 className="mb-1 text-xs font-medium text-white/60">By {meta.efficiency}</h3>
                <BonusChart label={`Bonus by ${meta.efficiency}`} xLabel={meta.efficiency} draft={charts.draft.efficiency} saved={charts.saved?.efficiency ?? null} at={tested.efficiency} compact />
              </div>
            ) : null}
          </div>

          <div>
            <h3 className="mb-2 text-xs font-medium text-white/60">What the test character actually gets</h3>
            <table className="w-full text-sm tabular-nums">
              <thead className="text-left text-xs text-white/45">
                <tr>
                  <th className="py-1 font-normal">Drop set to</th>
                  {dirty ? <th className="py-1 font-normal">Saved</th> : null}
                  <th className="py-1 font-normal">{dirty ? "Draft" : "Found at"}</th>
                </tr>
              </thead>
              <tbody>
                {BASE_CHANCES.map((base) => (
                  <tr key={base} className="odd:bg-white/[0.03]">
                    <td className="px-1 py-1.5 text-white/60">{percent(base)}</td>
                    {dirty ? <td className="py-1.5 text-white/50">{percent(calculateExpeditionEffectiveFindChance(base, before))}</td> : null}
                    <td className="py-1.5 text-white">{percent(calculateExpeditionEffectiveFindChance(base, now))}</td>
                  </tr>
                ))}
                <tr>
                  <td className="px-1 py-1.5 text-white/60">Stack of 10</td>
                  {dirty ? <td className="py-1.5 text-white/50">{Number((10 * before.quantityScale).toFixed(1))}</td> : null}
                  <td className="py-1.5 text-white">{Number((10 * now.quantityScale).toFixed(1))}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
