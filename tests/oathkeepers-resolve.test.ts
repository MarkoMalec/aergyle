import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { armorSetRequirementsForCraft } from "../prisma/content/armorSets";
import {
  OATHKEEPERS_RESOLVE_BLUEPRINTS,
  OATHKEEPERS_RESOLVE_GEAR,
} from "../prisma/content/oathkeepersResolve";
import { COMPONENT_CRAFTS } from "../prisma/content/componentExpansion";
import { shippedCraftConflict } from "./shippedSkillItemRules";

test("Oathkeeper's Resolve fills every slot with blueprint-gated blacksmithing recipes", () => {
  assert.equal(OATHKEEPERS_RESOLVE_GEAR.length, 8);
  assert.equal(OATHKEEPERS_RESOLVE_BLUEPRINTS.length, 8);
  assert.deepEqual(
    new Set(OATHKEEPERS_RESOLVE_GEAR.map((item) => item.equipTo)),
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
  for (const gear of OATHKEEPERS_RESOLVE_GEAR) {
    assert.equal(
      OATHKEEPERS_RESOLVE_BLUEPRINTS.find(
        (item) => item.requiredForItemName === gear.name,
      )?.name,
      gear.requiredBlueprintName,
    );
    assert.deepEqual(
      armorSetRequirementsForCraft(gear).map((item) => item.itemName),
      [gear.requiredBlueprintName, "Iron Ingot", "Hardened Leather"],
    );
    assert.equal(
      shippedCraftConflict({
        actionType: gear.actionType,
        outputType: gear.itemType,
        inputTypes: ["BLUEPRINT", "INGOT", "HIDE"],
      }),
      null,
    );
  }
  assert.ok(
    COMPONENT_CRAFTS.find(
      (craft) => craft.outputItemName === "Hardened Leather",
    ),
  );
  for (const item of [
    ...OATHKEEPERS_RESOLVE_GEAR,
    ...OATHKEEPERS_RESOLVE_BLUEPRINTS,
  ]) {
    const png = readFileSync(`public${item.sprite}`);
    assert.equal(png.toString("hex", 0, 8), "89504e470d0a1a0a");
    assert.equal(png.readUInt32BE(16), 256);
    assert.equal(png.readUInt32BE(20), 256);
    assert.equal(png[25], 6);
  }
});
