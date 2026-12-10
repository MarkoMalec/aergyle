import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(process.env.DATABASE_URL),
});
const apply = process.argv[2] === "--apply";
if (
  process.argv.length > 3 ||
  (process.argv[2] && !["--check", "--apply"].includes(process.argv[2]))
) {
  throw new Error(
    "Usage: node --import tsx scripts/seedPickaxes.ts [--check|--apply]",
  );
}

try {
  await prisma.$transaction(
    async (tx) => {
      async function uniqueItem(name: string) {
        const items = await tx.item.findMany({ where: { name } });
        if (items.length !== 1)
          throw new Error(
            `Expected exactly one ${name}; found ${items.length}`,
          );
        return items[0]!;
      }
      const iron = await uniqueItem("Iron Pickaxe");
      const ironRecipe = await tx.vocationalResource.findUnique({
        where: { itemId: iron.id },
      });
      if (
        iron.itemType !== "PICKAXE" ||
        !ironRecipe ||
        ironRecipe.actionType !== "BLACKSMITHING"
      ) {
        throw new Error(
          "Iron Pickaxe must have an existing blacksmithing recipe",
        );
      }
      const steelIngot = await uniqueItem("Steel Ingot");
      const handle = await uniqueItem("Wooden Handle");
      if (steelIngot.itemType !== "INGOT" || handle.itemType !== "MATERIAL")
        throw new Error("Unexpected material types");
      const locations = await tx.location.findMany({ select: { id: true } });
      if (!locations.length) throw new Error("No crafting locations found");
      const definitions = [
        {
          name: "Simple Pickaxe",
          description: "A plain, serviceable pickaxe for novice miners.",
          price: 5,
          sprite: "/assets/items/tools/pickaxe/simple-pickaxe.png",
          requiredLevel: 1,
          efficiency: 3,
        },
        {
          name: "Steel Pickaxe",
          description: "A sturdy steel pickaxe made for demanding mining work.",
          price: 75,
          sprite: "/assets/items/tools/pickaxes/steel-pickaxe-v1.png",
          requiredLevel: 1,
          efficiency: 10,
        },
      ] as const;
      for (const { efficiency, ...data } of definitions) {
        const matches = await tx.item.findMany({
          where: { OR: [{ name: data.name }, { sprite: data.sprite }] },
        });
        if (
          matches.length > 1 ||
          (matches[0] &&
            (matches[0].name !== data.name ||
              matches[0].itemType !== "PICKAXE"))
        )
          throw new Error(`Conflicting item for ${data.name}`);
        if (!apply) {
          console.log(
            `${data.name}: ${matches.length ? "would update" : "would create"}`,
          );
          continue;
        }
        const itemData = {
          ...data,
          itemType: "PICKAXE" as const,
          equipTo: "pickaxe" as const,
          rarity: "COMMON" as const,
          stackable: false,
          maxStackSize: 1,
        };
        const item = matches[0]
          ? await tx.item.update({
              where: { id: matches[0].id },
              data: itemData,
            })
          : await tx.item.create({ data: itemData });
        await tx.toolEfficiency.upsert({
          where: {
            itemId_actionType: { itemId: item.id, actionType: "MINING" },
          },
          create: {
            itemId: item.id,
            actionType: "MINING",
            baseEfficiency: efficiency,
          },
          update: { baseEfficiency: efficiency },
        });
        if (data.name === "Steel Pickaxe") {
          const existing = await tx.vocationalResource.findUnique({
            where: { itemId: item.id },
          });
          if (existing && existing.actionType !== "BLACKSMITHING")
            throw new Error("Steel Pickaxe has a conflicting recipe");
          const recipeData = {
            actionType: "BLACKSMITHING" as const,
            name: data.name,
            requiredSkillLevel: 40,
            defaultSeconds: 240,
            yieldPerUnit: 1,
            xpPerUnit: 70,
            requiredRecipeItemId: null,
          };
          const recipe = await tx.vocationalResource.upsert({
            where: { itemId: item.id },
            create: { ...recipeData, itemId: item.id, sortOrder: 180 },
            update: recipeData,
          });
          await tx.vocationalRequirement.deleteMany({
            where: { resourceId: recipe.id },
          });
          await tx.vocationalRequirement.createMany({
            data: [
              { itemId: steelIngot.id, quantityPerUnit: 2 },
              { itemId: handle.id, quantityPerUnit: 1 },
            ].map((requirement) => ({ ...requirement, resourceId: recipe.id })),
          });
          for (const location of locations)
            await tx.locationVocationalResource.upsert({
              where: {
                locationId_resourceId: {
                  locationId: location.id,
                  resourceId: recipe.id,
                },
              },
              create: {
                locationId: location.id,
                resourceId: recipe.id,
                enabled: true,
              },
              update: { enabled: true },
            });
        } else if (
          await tx.vocationalResource.findUnique({ where: { itemId: item.id } })
        )
          throw new Error("Simple Pickaxe must not have a crafting recipe");
        console.log(`${data.name}: configured`);
      }
      if (apply)
        await tx.vocationalResource.update({
          where: { id: ironRecipe.id },
          data: { name: "Iron Pickaxe" },
        });
      console.log(
        `Iron Pickaxe recipe: ${apply ? "named" : "would be named"} correctly`,
      );
    },
    { timeout: 120_000 },
  );
} finally {
  await prisma.$disconnect();
}
