import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ARMOR_ART_CORRECTIONS,
  BLUEPRINT_ART_CORRECTIONS,
  correctedArmorSprite,
} from "../prisma/content/armorArtCorrections";
import {
  COLLECTION_GEAR,
  COLLECTION_BLUEPRINTS,
} from "../prisma/content/armorCollection";
import {
  OATHKEEPERS_RESOLVE_GEAR,
  OATHKEEPERS_RESOLVE_BLUEPRINTS,
} from "../prisma/content/oathkeepersResolve";

test("the reviewed slot corrections are linked to distinct versioned sprites", () => {
  const expectedArmor = Object.values(ARMOR_ART_CORRECTIONS).flat().length;
  const expectedBlueprints = Object.values(BLUEPRINT_ART_CORRECTIONS).flat()
    .length;
  const gear = [...COLLECTION_GEAR, ...OATHKEEPERS_RESOLVE_GEAR];
  const blueprints = [
    ...COLLECTION_BLUEPRINTS,
    ...OATHKEEPERS_RESOLVE_BLUEPRINTS,
  ];
  assert.equal(
    gear.filter((item) => item.sprite.endsWith("-v3.png")).length,
    expectedArmor,
  );
  assert.equal(
    blueprints.filter((item) => item.sprite.endsWith("-v4.png")).length,
    expectedBlueprints,
  );
  assert.equal(
    new Set([...gear, ...blueprints].map((item) => item.sprite)).size,
    gear.length + blueprints.length,
  );
  assert.equal(
    correctedArmorSprite("/assets/items/armor/ashensong/head-v1.png"),
    "/assets/items/armor/ashensong/head-v3.png",
  );
  assert.equal(
    correctedArmorSprite(
      "/assets/items/resources/blueprints/ashensong/head-v1.png",
    ),
    "/assets/items/resources/blueprints/ashensong/head-v1.png",
  );
  assert.equal(
    correctedArmorSprite("/assets/items/armor/quiet-prayer/boots-v2.png"),
    "/assets/items/armor/quiet-prayer/boots-v2.png",
  );
});
