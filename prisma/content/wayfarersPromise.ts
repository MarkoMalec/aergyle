import type {
  ArmorSetGearDefinition,
  ArmorSetBlueprintDefinition,
} from "./armorSets";

// A level-15 leather outfit for bows, crossbows and quick melee weapons.
// Cured Leather is made from hunted Raw Hide and crafted Tempering Resin.
const pieces = [
  {
    slug: "hood",
    name: "Hood",
    itemType: "HELMET",
    equipTo: "head",
    armor: 7,
    stat: { ACCURACY: 2 },
    leather: 2,
    cloth: 1,
  },
  {
    slug: "jerkin",
    name: "Jerkin",
    itemType: "CHESTPLATE",
    equipTo: "chest",
    armor: 14,
    stat: { HEALTH: 12 },
    leather: 4,
    cloth: 2,
  },
  {
    slug: "shoulders",
    name: "Shoulderguards",
    itemType: "PAULDRONS",
    equipTo: "pauldrons",
    armor: 6,
    stat: { EVASION_RANGED: 0.6 },
    leather: 2,
    cloth: 1,
  },
  {
    slug: "bracers",
    name: "Bracers",
    itemType: "BRACERS",
    equipTo: "bracers",
    armor: 4,
    stat: { ACCURACY: 1 },
    leather: 1,
    cloth: 1,
  },
  {
    slug: "gloves",
    name: "Gloves",
    itemType: "GLOVES",
    equipTo: "gloves",
    armor: 4,
    stat: { CRITICAL_CHANCE: 0.5 },
    leather: 1,
    cloth: 1,
  },
  {
    slug: "leggings",
    name: "Leggings",
    itemType: "GREAVES",
    equipTo: "greaves",
    armor: 10,
    stat: { HEALTH: 8 },
    leather: 3,
    cloth: 2,
  },
  {
    slug: "boots",
    name: "Trailboots",
    itemType: "BOOTS",
    equipTo: "boots",
    armor: 5,
    stat: { EVASION_MELEE: 0.5 },
    leather: 2,
    cloth: 1,
  },
  {
    slug: "belt",
    name: "Belt",
    itemType: "BELT",
    equipTo: "belt",
    armor: 4,
    stat: { ACCURACY: 1 },
    leather: 1,
    cloth: 1,
  },
] as const;

export const WAYFARERS_PROMISE_GEAR: readonly ArmorSetGearDefinition[] =
  pieces.map((piece) => {
    const name = `Wayfarer's Promise ${piece.name}`;
    return {
      slug: `wayfarers-promise-${piece.slug}`,
      name,
      description: `Worn brown leather and blue cloth make this ${piece.name.toLowerCase()} a reliable companion on the open road.`,
      itemType: piece.itemType,
      equipTo: piece.equipTo,
      rarity: "COMMON",
      requiredLevel: 15,
      price: 35 + piece.leather * 20,
      sprite: `/assets/items/armor/wayfarers-promise/${piece.slug}-${piece.slug === "boots" ? "v2" : "v1"}.png`,
      actionType: "TAILORING",
      requiredSkillLevel: 15,
      defaultSeconds: 30 + piece.leather * 15,
      xpPerUnit: 8 + piece.leather * 4,
      requiredBlueprintName: `Blueprint: ${name}`,
      requirements: [
        { itemName: "Cured Leather", quantityPerUnit: piece.leather },
        { itemName: "Cloth Scraps", quantityPerUnit: piece.cloth },
      ],
      stats: { ARMOR: piece.armor, ...piece.stat },
    };
  });

export const WAYFARERS_PROMISE_BLUEPRINTS: readonly ArmorSetBlueprintDefinition[] =
  WAYFARERS_PROMISE_GEAR.map((gear, index) => ({
    slug: `${gear.slug}-blueprint`,
    name: gear.requiredBlueprintName,
    description: `A consumable pattern for ${gear.name}.`,
    itemType: "BLUEPRINT",
    rarity: "COMMON",
    price: Math.round(gear.price / 2),
    sprite: `/assets/items/resources/blueprints/wayfarers-promise/${pieces[index]!.slug}-v1.png`,
    requiredForItemName: gear.name,
  }));
