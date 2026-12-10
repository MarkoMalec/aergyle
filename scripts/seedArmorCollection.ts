import "dotenv/config";
import { readFile } from "node:fs/promises";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";
import {
  armorSetItemCreateData,
  armorSetRequirementsForCraft,
} from "../prisma/content/armorSets";
import {
  COLLECTION_BLUEPRINTS,
  COLLECTION_CRAFTED,
  COLLECTION_GEAR,
} from "../prisma/content/armorCollection";
import {
  WAYFARERS_PROMISE_BLUEPRINTS,
  WAYFARERS_PROMISE_GEAR,
} from "../prisma/content/wayfarersPromise";
import {
  OATHKEEPERS_RESOLVE_BLUEPRINTS,
  OATHKEEPERS_RESOLVE_GEAR,
} from "../prisma/content/oathkeepersResolve";
import { sameRequirements, changedFields } from "./seedHelpers";

const mode = process.argv[2] ?? "--check";
if (
  !["--check", "--apply", "--verify"].includes(mode) ||
  process.argv.length > 3
)
  throw new Error(
    "Usage: node --import tsx scripts/seedArmorCollection.ts [--check|--apply|--verify]",
  );
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(process.env.DATABASE_URL),
});
const gear = [
  ...WAYFARERS_PROMISE_GEAR,
  ...OATHKEEPERS_RESOLVE_GEAR,
  ...COLLECTION_GEAR,
];
const crafts = [
  ...WAYFARERS_PROMISE_GEAR,
  ...OATHKEEPERS_RESOLVE_GEAR,
  ...COLLECTION_CRAFTED,
];
const blueprints = [
  ...WAYFARERS_PROMISE_BLUEPRINTS,
  ...OATHKEEPERS_RESOLVE_BLUEPRINTS,
  ...COLLECTION_BLUEPRINTS,
];
const items = [...gear, ...blueprints];
const dependencyTypes = {
  "Cured Leather": "HIDE",
  "Cloth Scraps": "MATERIAL",
  "Iron Ingot": "INGOT",
  "Hardened Leather": "HIDE",
  "Mossweave Bolt": "MATERIAL",
  "Wool Fabric": "MATERIAL",
  "Frostscale Leather": "HIDE",
  "Frostsilver Wire": "MATERIAL",
  "Cindercloth Bolt": "MATERIAL",
  "Doomsteel Links": "MATERIAL",
  "Frostsilver Ingot": "INGOT",
} as const;

async function main() {
  if (
    gear.length !== 104 ||
    crafts.length !== 48 ||
    blueprints.length !== 48 ||
    new Set(items.map((item) => item.name)).size !== items.length ||
    new Set(items.map((item) => item.sprite)).size !== items.length
  )
    throw new Error("Invalid armor collection definitions");
  for (const item of items) {
    const png = await readFile(
      new URL(`../public${item.sprite}`, import.meta.url),
    );
    if (
      png.toString("hex", 0, 8) !== "89504e470d0a1a0a" ||
      png.readUInt32BE(16) !== 256 ||
      png.readUInt32BE(20) !== 256 ||
      png[24] !== 8 ||
      png[25] !== 6
    )
      throw new Error(`${item.sprite}: expected a 256×256 RGBA PNG`);
  }
  await prisma.$transaction(
    async (tx) => {
      const ids = new Map<string, number>();
      const dependencies = await tx.item.findMany({
        where: { name: { in: Object.keys(dependencyTypes) } },
      });
      for (const [name, type] of Object.entries(dependencyTypes)) {
        const matches = dependencies.filter((item) => item.name === name);
        if (matches.length !== 1 || matches[0]!.itemType !== type)
          throw new Error(`${name}: expected one existing ${type} item`);
        ids.set(name, matches[0]!.id);
      }
      const craftedDependencies = Object.keys(dependencyTypes).filter(
        (name) => name !== "Cloth Scraps",
      );
      const ingredientRecipes = await tx.vocationalResource.findMany({
        where: {
          itemId: { in: craftedDependencies.map((name) => ids.get(name)!) },
        },
        include: {
          locations: { where: { enabled: true }, select: { id: true } },
        },
      });
      for (const name of craftedDependencies) {
        const recipe = ingredientRecipes.find(
          (row) => row.itemId === ids.get(name),
        );
        if (!recipe || recipe.locations.length === 0)
          throw new Error(
            `${name}: prerequisite craft is missing or unavailable; seed its content pack first`,
          );
      }
      const locations = await tx.location.findMany({ select: { id: true } });
      const vendors = await tx.npc.findMany({
        where: { enabled: true, settlementId: { not: null } },
        select: { id: true, profession: { select: { name: true } } },
      });
      if (!locations.length || !vendors.length)
        throw new Error(
          "At least one location and one enabled settlement vendor are required",
        );
      const existing = await tx.item.findMany({
        where: {
          OR: [
            { name: { in: items.map((item) => item.name) } },
            { sprite: { in: items.map((item) => item.sprite) } },
          ],
        },
        include: { stats: true },
      });
      for (const item of items) {
        const matches = existing.filter(
          (found) => found.name === item.name || found.sprite === item.sprite,
        );
        if (
          matches.length > 1 ||
          (matches[0] &&
            (matches[0].name !== item.name ||
              matches[0].sprite !== item.sprite))
        )
          throw new Error(`Conflicting item: ${item.name}`);
        const found = matches[0];
        const data = armorSetItemCreateData(item);
        const { stats: _stats, ...scalars } = data;
        if (found) {
          const differences = changedFields(
            found as unknown as Record<string, unknown>,
            scalars as unknown as Record<string, unknown>,
          );
          const expectedStats =
            "stats" in item ? Object.entries(item.stats) : [];
          if (
            differences.length ||
            found.stats.length !== expectedStats.length ||
            expectedStats.some(
              ([type, value]) =>
                !found.stats.some(
                  (stat) => stat.statType === type && stat.value === value,
                ),
            )
          )
            throw new Error(
              `${item.name}: existing item differs; refusing to overwrite`,
            );
          ids.set(item.name, found.id);
        } else if (mode === "--verify")
          throw new Error(`Missing item: ${item.name}`);
        else if (mode === "--apply")
          ids.set(item.name, (await tx.item.create({ data })).id);
      }
      for (const craft of crafts) {
        const itemId = ids.get(craft.name);
        const requirements = armorSetRequirementsForCraft(craft).map((req) => ({
          itemId: ids.get(req.itemName),
          quantityPerUnit: req.quantityPerUnit,
        }));
        if (!itemId || requirements.some((req) => !req.itemId)) {
          if (mode === "--check") continue;
          throw new Error(`${craft.name}: missing recipe inputs`);
        }
        const rows = requirements.map((req) => ({
          itemId: req.itemId!,
          quantityPerUnit: req.quantityPerUnit,
        }));
        const found = await tx.vocationalResource.findUnique({
          where: { itemId },
          include: { requirements: true, locations: true },
        });
        const expected = {
          actionType: craft.actionType,
          name: craft.name,
          itemId,
          requiredRecipeItemId: null,
          requiredSkillLevel: craft.requiredSkillLevel,
          defaultSeconds: craft.defaultSeconds,
          xpPerUnit: craft.xpPerUnit,
          yieldPerUnit: 1,
        };
        if (
          found &&
          (changedFields(found as unknown as Record<string, unknown>, expected)
            .length ||
            !sameRequirements(found.requirements, rows))
        )
          throw new Error(
            `${craft.name}: existing recipe differs; refusing to overwrite`,
          );
        if (!found && mode === "--verify")
          throw new Error(`${craft.name}: recipe missing`);
        if (!found && mode === "--apply")
          await tx.vocationalResource.create({
            data: {
              ...expected,
              requirements: { create: rows },
              locations: {
                create: locations.map((location) => ({
                  locationId: location.id,
                  enabled: true,
                })),
              },
            },
          });
        if (
          found &&
          mode === "--verify" &&
          locations.some(
            (location) =>
              !found.locations.some(
                (row) => row.locationId === location.id && row.enabled,
              ),
          )
        )
          throw new Error(`${craft.name}: recipe unavailable at a location`);
        if (found && mode === "--apply")
          for (const location of locations) {
            const row = found.locations.find(
              (entry) => entry.locationId === location.id,
            );
            if (!row)
              await tx.locationVocationalResource.create({
                data: {
                  locationId: location.id,
                  resourceId: found.id,
                  enabled: true,
                },
              });
            else if (!row.enabled)
              throw new Error(
                `${craft.name}: recipe is disabled at a location`,
              );
          }
      }
      for (const blueprint of blueprints) {
        const itemId = ids.get(blueprint.name);
        if (!itemId) continue;
        const craft = crafts.find(
          (item) => item.name === blueprint.requiredForItemName,
        )!;
        const profession =
          craft.actionType === "TAILORING" ? "tailor" : "blacksmith";
        const specialists = vendors.filter(
          (vendor) => vendor.profession?.name.toLowerCase() === profession,
        );
        const sellers = specialists.length ? specialists : vendors;
        const offers = await tx.npcOffer.findMany({
          where: {
            itemId,
            npcId: { in: sellers.map((vendor) => vendor.id) },
            enabled: true,
            availableFrom: null,
            availableUntil: null,
            requiredStageId: null,
          },
        });
        for (const seller of sellers) {
          if (!offers.some((offer) => offer.npcId === seller.id)) {
            if (mode === "--verify")
              throw new Error(`${blueprint.name}: vendor offer missing`);
            if (mode === "--apply")
              await tx.npcOffer.create({
                data: {
                  npcId: seller.id,
                  itemId,
                  price: blueprint.price,
                  enabled: true,
                },
              });
          }
        }
      }
    },
    { maxWait: 10000, timeout: 180000 },
  );
  console.log(
    `${mode}: 13 sets, 104 armor pieces, 48 blueprints and 48 recipes; seven drop sets have no loot assignment yet.`,
  );
}
try {
  await main();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
