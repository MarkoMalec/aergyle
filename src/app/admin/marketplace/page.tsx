import Link from "next/link";
import { inputClass, labelClass, Panel } from "~/components/admin/fields";
import { MarketConfigEditor } from "~/components/admin/marketplace/MarketConfigEditor";
import { Button } from "~/components/ui/button";
import { formatGold } from "~/lib/marketplace";
import { requireAdminPageAccess } from "~/server/admin/auth";
import { getMarketConfig } from "~/server/marketplace/config";
import {
  findSuspiciousTrades,
  type SuspiciousTradeFilter,
} from "~/server/marketplace/suspiciousTrades";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const FIELDS: Array<{
  key: keyof SuspiciousTradeFilter;
  label: string;
  fallback: number;
  min: number;
}> = [
  { key: "days", label: "Last days", fallback: 30, min: 1 },
  { key: "multiple", label: "× base price or more", fallback: 20, min: 1 },
  {
    key: "minGold",
    label: "Sale of at least (gold)",
    fallback: 10_000,
    min: 0,
  },
];

function Player(props: { id: string | null; name: string | null }) {
  if (!props.id) return <span className="text-white/40">Deleted</span>;
  return (
    <Link
      href={`/admin/players/${props.id}`}
      className="text-amber-200 hover:underline"
    >
      {props.name ?? props.id}
    </Link>
  );
}

export default async function AdminMarketplacePage(props: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  await requireAdminPageAccess();
  const filter = Object.fromEntries(
    FIELDS.map(({ key, fallback, min }) => {
      const value = Number(props.searchParams[key]);
      return [key, Number.isFinite(value) && value >= min ? value : fallback];
    }),
  ) as SuspiciousTradeFilter;
  const [config, trades] = await Promise.all([
    getMarketConfig(),
    findSuspiciousTrades(filter),
  ]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold">Marketplace</h1>
        <p className="mt-1 max-w-3xl text-sm text-white/70">
          The marketplace rules, and sales that look like gold being moved
          between accounts.
        </p>
      </header>

      <MarketConfigEditor initial={config} />

      <Panel
        title="Suspicious sales"
        description={
          <>
            Sales priced far above the item&apos;s base price, largest first (at
            most 200). Enchanted gear is worth more on purpose, so judge those
            by the enchant level. The same buyer and seller appearing again and
            again is the strongest sign.
          </>
        }
      >
        <form className="flex flex-wrap items-end gap-3">
          {FIELDS.map(({ key, label, min }) => (
            <label key={key} className={labelClass}>
              {label}
              <input
                name={key}
                type="number"
                min={min}
                defaultValue={filter[key]}
                className={`${inputClass} w-36`}
              />
            </label>
          ))}
          <Button type="submit">Apply</Button>
        </form>

        {trades.length === 0 ? (
          <p className="text-sm text-white/50">No sales match.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm tabular-nums">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-white/45">
                  <th className="px-3 py-2 font-medium">When</th>
                  <th className="px-3 py-2 font-medium">Item</th>
                  <th className="px-3 py-2 font-medium">Seller → buyer</th>
                  <th className="px-3 py-2 text-right font-medium">Each</th>
                  <th className="px-3 py-2 text-right font-medium">× base</th>
                  <th className="px-3 py-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((trade) => (
                  <tr key={trade.id} className="odd:bg-white/[0.03]">
                    <td className="whitespace-nowrap rounded-l-lg px-3 py-1.5 text-white/60">
                      {trade.executedAt.toLocaleString()}
                    </td>
                    <td className="px-3 py-1.5">
                      {trade.quantity}× {trade.itemName}
                      {trade.enchantLevel > 0 ? ` +${trade.enchantLevel}` : ""}
                      <span className="ml-1 text-xs text-white/40">
                        {trade.rarity.toLowerCase()}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-1.5">
                      <Player id={trade.sellerId} name={trade.sellerName} /> →{" "}
                      <Player id={trade.buyerId} name={trade.buyerName} />
                    </td>
                    <td className="px-3 py-1.5 text-right">
                      {formatGold(trade.unitPrice)}
                    </td>
                    <td className="px-3 py-1.5 text-right text-amber-200">
                      {formatGold(
                        trade.unitPrice / Math.max(trade.basePrice, 1),
                      )}
                    </td>
                    <td className="rounded-r-lg px-3 py-1.5 text-right">
                      {formatGold(trade.grossAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
