import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { COMPONENT_CRAFTS } from "../prisma/content/componentExpansion";
import { shippedCraftConflict } from "./shippedSkillItemRules";
import { armorSetRequirementsForCraft } from "../prisma/content/armorSets";
import {
  WAYFARERS_PROMISE_BLUEPRINTS,
  WAYFARERS_PROMISE_GEAR,
} from "../prisma/content/wayfarersPromise";

test("Wayfarer's Promise has eight distinct slots, recipes, blueprints and artwork", () => {
  assert.equal(WAYFARERS_PROMISE_GEAR.length, 8);
  assert.equal(WAYFARERS_PROMISE_BLUEPRINTS.length, 8);
  assert.deepEqual(
    new Set(WAYFARERS_PROMISE_GEAR.map((item) => item.equipTo)),
    new Set([
      "head",
      "chest",
      "pauldrons",
      "bracers",
      "gloves",
      "greaves",
      "boots",
      "belt",
    ]),
  );
  for (const gear of WAYFARERS_PROMISE_GEAR) {
    const blueprint = WAYFARERS_PROMISE_BLUEPRINTS.find(
      (item) => item.requiredForItemName === gear.name,
    );
    assert.equal(blueprint?.name, gear.requiredBlueprintName);
    assert.deepEqual(
      armorSetRequirementsForCraft(gear).map((item) => item.itemName),
      [gear.requiredBlueprintName, "Cured Leather", "Cloth Scraps"],
    );
  }
  for (const item of [
    ...WAYFARERS_PROMISE_GEAR,
    ...WAYFARERS_PROMISE_BLUEPRINTS,
  ]) {
    const png = readFileSync(`public${item.sprite}`);
    assert.equal(png.toString("hex", 0, 8), "89504e470d0a1a0a");
    assert.equal(png.readUInt32BE(16), 256);
    assert.equal(png.readUInt32BE(20), 256);
    assert.equal(png[25], 6);
  }
});

test("the scout set uses a supported recipe and a multi-step leather chain", () => {
  const leather = COMPONENT_CRAFTS.find(
    (craft) => craft.outputItemName === "Cured Leather",
  );
  assert.ok(leather);
  assert.deepEqual(
    leather.requirements.map((input) => input.itemName),
    ["Raw Hide", "Tempering Resin"],
  );
  for (const gear of WAYFARERS_PROMISE_GEAR) {
    assert.equal(
      shippedCraftConflict({
        actionType: gear.actionType,
        outputType: gear.itemType,
        inputTypes: ["BLUEPRINT", "HIDE", "MATERIAL"],
      }),
      null,
    );
  }
});
