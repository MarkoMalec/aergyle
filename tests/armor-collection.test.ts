import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  COLLECTION_SETS,
  COLLECTION_GEAR,
  COLLECTION_CRAFTED,
  COLLECTION_BLUEPRINTS,
} from "../prisma/content/armorCollection";
import {
  WAYFARERS_PROMISE_GEAR,
  WAYFARERS_PROMISE_BLUEPRINTS,
} from "../prisma/content/wayfarersPromise";
import {
  OATHKEEPERS_RESOLVE_GEAR,
  OATHKEEPERS_RESOLVE_BLUEPRINTS,
} from "../prisma/content/oathkeepersResolve";
import {
  armorSetRequirementsForCraft,
  ARMOR_SET_COMPONENTS,
} from "../prisma/content/armorSets";
import { COMPONENT_CRAFTS } from "../prisma/content/componentExpansion";
import { TAILORING_TEXTILES } from "../prisma/content/tailoring";
import { shippedCraftConflict } from "./shippedSkillItemRules";
import type { ItemType } from "../src/generated/prisma/enums";

const slots = new Set([
  "head",
  "chest",
  "pauldrons",
  "bracers",
  "gloves",
  "greaves",
  "boots",
  "belt",
]);
const crafted = [
  ...WAYFARERS_PROMISE_GEAR,
  ...OATHKEEPERS_RESOLVE_GEAR,
  ...COLLECTION_CRAFTED,
];
const blueprints = [
  ...WAYFARERS_PROMISE_BLUEPRINTS,
  ...OATHKEEPERS_RESOLVE_BLUEPRINTS,
  ...COLLECTION_BLUEPRINTS,
];
const inputTypes: Record<string, ItemType> = {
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
};

test("eleven new sets fill all slots and preserve the requested rarity mix", () => {
  assert.equal(COLLECTION_SETS.length, 11);
  assert.equal(COLLECTION_GEAR.length, 88);
  for (const set of COLLECTION_SETS) {
    const items = COLLECTION_GEAR.filter((item) => item.set === set.slug);
    assert.equal(items.length, 8);
    assert.deepEqual(new Set(items.map((item) => item.equipTo)), slots);
    assert.ok(
      items.every(
        (item) =>
          item.rarity === set.rarity &&
          item.requiredLevel === set.level &&
          item.stats.ARMOR! > 0,
      ),
    );
  }
  assert.deepEqual(
    COLLECTION_SETS.filter((set) => set.craft).map((set) => set.rarity),
    ["UNCOMMON", "RARE", "EXQUISITE", "EXQUISITE"],
  );
  assert.deepEqual(
    COLLECTION_SETS.filter((set) => !set.craft).map((set) => set.rarity),
    ["COMMON", "COMMON", "COMMON", "EPIC", "EPIC", "ELITE", "UNIQUE"],
  );
  assert.equal(COLLECTION_GEAR.filter((item) => !item.craft).length, 56);
});

test("all 48 crafts use physical blueprints and valid ingredient types", () => {
  assert.equal(crafted.length, 48);
  assert.equal(blueprints.length, 48);
  assert.equal(
    new Set(blueprints.map((item) => item.requiredForItemName)).size,
    48,
  );
  for (const item of crafted) {
    assert.equal(
      blueprints.find(
        (blueprint) => blueprint.requiredForItemName === item.name,
      )?.name,
      item.requiredBlueprintName,
    );
    const requirements = armorSetRequirementsForCraft(item);
    assert.equal(requirements[0]?.itemName, item.requiredBlueprintName);
    assert.equal(
      shippedCraftConflict({
        actionType: item.actionType,
        outputType: item.itemType,
        inputTypes: [
          "BLUEPRINT",
          ...item.requirements.map((input) => inputTypes[input.itemName]),
        ],
      }),
      null,
      item.name,
    );
  }
  for (const item of [
    "Mossweave Bolt",
    "Frostscale Leather",
    "Frostsilver Wire",
    "Cindercloth Bolt",
    "Doomsteel Links",
  ])
    assert.ok(
      ARMOR_SET_COMPONENTS.some((component) => component.name === item),
      item,
    );
  assert.ok(
    COMPONENT_CRAFTS.some((craft) => craft.outputItemName === "Cured Leather"),
  );
  assert.ok(TAILORING_TEXTILES.some((craft) => craft.name === "Wool Fabric"));
});

test("each new item and blueprint has a distinct 256-pixel RGBA sprite", () => {
  const items = [...COLLECTION_GEAR, ...COLLECTION_BLUEPRINTS];
  assert.equal(new Set(items.map((item) => item.sprite)).size, items.length);
  for (const item of items) {
    const png = readFileSync(`public${item.sprite}`);
    assert.equal(png.toString("hex", 0, 8), "89504e470d0a1a0a", item.name);
    assert.equal(png.readUInt32BE(16), 256, item.name);
    assert.equal(png.readUInt32BE(20), 256, item.name);
    assert.equal(png[25], 6, item.name);
  }
});
