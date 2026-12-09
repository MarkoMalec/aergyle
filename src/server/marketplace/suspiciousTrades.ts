import type { ItemRarity } from "~/generated/prisma/enums";
import { prisma } from "~/lib/prisma";

export type SuspiciousTradeFilter = {
  days: number;
  /** Flag a sale at this many times the item's base price or more. */
  multiple: number;
  minGold: number;
};

export type SuspiciousTrade = {
  id: number;
  executedAt: Date;
  itemName: string;
  rarity: ItemRarity;
  enchantLevel: number;
  quantity: number;
  unitPrice: number;
  basePrice: number;
  grossAmount: number;
  buyerId: string | null;
  buyerName: string | null;
  sellerId: string | null;
  sellerName: string | null;
};

type Row = Omit<SuspiciousTrade, "unitPrice" | "grossAmount"> & {
  unitPrice: unknown;
  grossAmount: unknown;
};

/**
 * Sales far above the item's base (NPC) price: the shape of gold being moved
 * between accounts by listing junk at a fortune. A lead to review, not proof.
 */
export async function findSuspiciousTrades(
  filter: SuspiciousTradeFilter,
): Promise<SuspiciousTrade[]> {
  const since = new Date(Date.now() - filter.days * 24 * 60 * 60 * 1000);
  const rows = await prisma.$queryRaw<Row[]>`
    SELECT t.id, t.executedAt, i.name AS itemName, t.rarity, t.enchantLevel,
           t.quantity, t.unitPrice, i.price AS basePrice, t.grossAmount,
           t.buyerId, b.name AS buyerName, t.sellerId, s.name AS sellerName
    FROM MarketTransaction t
    JOIN Item i ON i.id = t.itemId
    LEFT JOIN User b ON b.id = t.buyerId
    LEFT JOIN User s ON s.id = t.sellerId
    WHERE t.executedAt >= ${since}
      AND t.grossAmount >= ${filter.minGold}
      AND t.unitPrice >= ${filter.multiple} * GREATEST(i.price, 1)
    ORDER BY t.grossAmount DESC
    LIMIT 200`;
  return rows.map((row) => ({
    ...row,
    unitPrice: Number(row.unitPrice),
    grossAmount: Number(row.grossAmount),
  }));
}
