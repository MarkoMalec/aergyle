import "dotenv/config";
import { readFile } from "node:fs/promises";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";
import {
  COLLECTION_GEAR,
  COLLECTION_BLUEPRINTS,
} from "../prisma/content/armorCollection";
import {
  OATHKEEPERS_RESOLVE_GEAR,
  OATHKEEPERS_RESOLVE_BLUEPRINTS,
} from "../prisma/content/oathkeepersResolve";

const mode = process.argv[2] ?? "--check";
if (
  !["--check", "--apply", "--verify"].includes(mode) ||
  process.argv.length > 3
)
  throw new Error(
    "Usage: node --import tsx scripts/fixArmorCollectionArt.ts [--check|--apply|--verify]",
  );
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(process.env.DATABASE_URL),
});
const revisions = [
  ...COLLECTION_GEAR,
  ...COLLECTION_BLUEPRINTS,
  ...OATHKEEPERS_RESOLVE_GEAR,
  ...OATHKEEPERS_RESOLVE_BLUEPRINTS,
].filter((item) => /-v[34]\.png$/.test(item.sprite));

async function main() {
  for (const item of revisions) {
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
      const existing = await tx.item.findMany({
        where: {
          OR: [
            { name: { in: revisions.map((item) => item.name) } },
            { sprite: { in: revisions.map((item) => item.sprite) } },
          ],
        },
        select: { id: true, name: true, sprite: true },
      });
      for (const item of revisions) {
        const matches = existing.filter(
          (row) => row.name === item.name || row.sprite === item.sprite,
        );
        if (matches.length !== 1 || matches[0]!.name !== item.name)
          throw new Error(`${item.name}: missing or conflicting item`);
        const found = matches[0]!;
        const oldVersion = item.sprite.includes("/armor/quiet-prayer/")
          ? "v2"
          : "v1";
        const previous = item.sprite.replace(
          /-v[34]\.png$/,
          `-${oldVersion}.png`,
        );
        if (found.sprite !== previous && found.sprite !== item.sprite)
          throw new Error(
            `${item.name}: unexpected existing sprite ${found.sprite}`,
          );
        if (mode === "--verify" && found.sprite !== item.sprite)
          throw new Error(`${item.name}: artwork not updated`);
        if (mode === "--apply" && found.sprite === previous)
          await tx.item.update({
            where: { id: found.id },
            data: { sprite: item.sprite },
          });
      }
    },
    { timeout: 60000 },
  );
  console.log(
    `${mode}: ${revisions.length} armor and blueprint artwork corrections`,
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
