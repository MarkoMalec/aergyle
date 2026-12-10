import "dotenv/config";
import { readFile } from "node:fs/promises";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";
import {
  armorSetItemCreateData,
  armorSetRequirementsForCraft,
} from "../prisma/content/armorSets";
import {
  WAYFARERS_PROMISE_BLUEPRINTS,
  WAYFARERS_PROMISE_GEAR,
} from "../prisma/content/wayfarersPromise";

const mode = process.argv[2] ?? "--check";
if (!["--check", "--apply"].includes(mode) || process.argv.length > 3)
  throw new Error(
    "Usage: node --import tsx scripts/seedWayfarersPromise.ts [--check|--apply]",
  );
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(process.env.DATABASE_URL),
});

async function main() {
  const items = [...WAYFARERS_PROMISE_BLUEPRINTS, ...WAYFARERS_PROMISE_GEAR];
  for (const item of items) {
    const png = await readFile(
      new URL(`../public${item.sprite}`, import.meta.url),
    );
    if (
      png.toString("hex", 0, 8) !== "89504e470d0a1a0a" ||
      png.readUInt32BE(16) !== 256 ||
      png.readUInt32BE(20) !== 256 ||
      png[25] !== 6
    )
      throw new Error(`${item.sprite}: expected a 256×256 RGBA PNG`);
  }
  await prisma.$transaction(
    async (tx) => {
      const dependencies = await tx.item.findMany({
        where: { name: { in: ["Cured Leather", "Cloth Scraps"] } },
      });
      const ids = new Map<string, number>();
      for (const [name, type] of [
        ["Cured Leather", "HIDE"],
        ["Cloth Scraps", "MATERIAL"],
      ] as const) {
        const matches = dependencies.filter(
          (item) => item.name === name && item.itemType === type,
        );
        if (matches.length !== 1)
          throw new Error(`${name}: expected one existing ${type} item`);
        ids.set(name, matches[0]!.id);
      }
      const locations = await tx.location.findMany({ select: { id: true } });
      const vendors = await tx.npc.findMany({
        where: {
          enabled: true,
          settlementId: { not: null },
          profession: { name: "Tailor" },
        },
        select: { id: true },
      });
      if (!locations.length || !vendors.length)
        throw new Error(
          "A location and an enabled Tailor in a settlement are required for recipes and blueprint sales",
        );
      for (const item of items) {
        const matches = await tx.item.findMany({
          where: { OR: [{ name: item.name }, { sprite: item.sprite }] },
        });
        if (
          matches.length > 1 ||
          (matches[0] &&
            (matches[0].name !== item.name ||
              matches[0].sprite !== item.sprite))
        )
          throw new Error(`Conflicting item: ${item.name}`);
        if (matches.length)
          throw new Error(
            `${item.name} already exists; refusing to overwrite an existing item`,
          );
        if (mode === "--apply") {
          const created = await tx.item.create({
            data: armorSetItemCreateData(item),
          });
          ids.set(item.name, created.id);
        }
      }
      if (mode !== "--apply") return;
      for (const blueprint of WAYFARERS_PROMISE_BLUEPRINTS) {
        for (const vendor of vendors)
          await tx.npcOffer.create({
            data: {
              npcId: vendor.id,
              itemId: ids.get(blueprint.name)!,
              price: blueprint.price,
              enabled: true,
            },
          });
      }
      for (const gear of WAYFARERS_PROMISE_GEAR) {
        const resource = await tx.vocationalResource.create({
          data: {
            actionType: gear.actionType,
            name: gear.name,
            itemId: ids.get(gear.name)!,
            requiredSkillLevel: gear.requiredSkillLevel,
            defaultSeconds: gear.defaultSeconds,
            xpPerUnit: gear.xpPerUnit,
            yieldPerUnit: 1,
            requirements: {
              create: armorSetRequirementsForCraft(gear).map((req) => ({
                itemId: ids.get(req.itemName)!,
                quantityPerUnit: req.quantityPerUnit,
              })),
            },
            locations: {
              create: locations.map((location) => ({
                locationId: location.id,
                enabled: true,
              })),
            },
          },
        });
        if (!resource) throw new Error(`Could not create ${gear.name} recipe`);
      }
    },
    { timeout: 90000 },
  );
  console.log(
    mode === "--apply"
      ? "Created Wayfarer's Promise items, recipes and blueprint offers."
      : "Wayfarer's Promise is ready to import.",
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
