import { correctedArmorSprite } from "./armorArtCorrections";
import type {
  ArmorSetGearDefinition,
  ArmorSetBlueprintDefinition,
} from "./armorSets";

// A level-35 heavy set for shield bearers and melee fighters. Its plates
// depend on smelted iron and its padding on tailored Hardened Leather.
const pieces = [
  {
    slug: "helm",
    name: "Helm",
    itemType: "HELMET",
    equipTo: "head",
    armor: 14,
    stat: { HEALTH: 10 },
    iron: 2,
    leather: 1,
  },
  {
    slug: "cuirass",
    name: "Cuirass",
    itemType: "CHESTPLATE",
    equipTo: "chest",
    armor: 26,
    stat: { HEALTH: 20 },
    iron: 4,
    leather: 2,
  },
  {
    slug: "pauldrons",
    name: "Pauldrons",
    itemType: "PAULDRONS",
    equipTo: "pauldrons",
    armor: 11,
    stat: { BLOCK_CHANCE: 0.6 },
    iron: 2,
    leather: 1,
  },
  {
    slug: "bracers",
    name: "Bracers",
    itemType: "BRACERS",
    equipTo: "bracers",
    armor: 8,
    stat: { HEALTH: 6 },
    iron: 1,
    leather: 1,
  },
  {
    slug: "gauntlets",
    name: "Gauntlets",
    itemType: "GLOVES",
    equipTo: "gloves",
    armor: 8,
    stat: { ACCURACY: 1 },
    iron: 1,
    leather: 1,
  },
  {
    slug: "greaves",
    name: "Greaves",
    itemType: "GREAVES",
    equipTo: "greaves",
    armor: 19,
    stat: { HEALTH: 15 },
    iron: 3,
    leather: 2,
  },
  {
    slug: "boots",
    name: "Sabatons",
    itemType: "BOOTS",
    equipTo: "boots",
    armor: 9,
    stat: { HEALTH: 7 },
    iron: 2,
    leather: 1,
  },
  {
    slug: "belt",
    name: "Girdle",
    itemType: "BELT",
    equipTo: "belt",
    armor: 8,
    stat: { BLOCK_CHANCE: 0.4 },
    iron: 1,
    leather: 1,
  },
] as const;

export const OATHKEEPERS_RESOLVE_GEAR: readonly ArmorSetGearDefinition[] =
  pieces.map((piece) => {
    const name = `Oathkeeper's Resolve ${piece.name}`;
    return {
      slug: `oathkeepers-resolve-${piece.slug}`,
      name,
      description: `Steel and red cloth mark these ${piece.name.toLowerCase()} as the work of a smith who values a promise kept.`,
      itemType: piece.itemType,
      equipTo: piece.equipTo,
      rarity: "UNCOMMON",
      requiredLevel: 35,
      price: 90 + piece.iron * 45,
      sprite: correctedArmorSprite(
        `/assets/items/armor/oathkeepers-resolve/${piece.slug}-v1.png`,
      ),
      actionType: "BLACKSMITHING",
      requiredSkillLevel: 35,
      defaultSeconds: 45 + piece.iron * 20,
      xpPerUnit: 15 + piece.iron * 7,
      requiredBlueprintName: `Blueprint: ${name}`,
      requirements: [
        { itemName: "Iron Ingot", quantityPerUnit: piece.iron },
        { itemName: "Hardened Leather", quantityPerUnit: piece.leather },
      ],
      stats: { ARMOR: piece.armor, ...piece.stat },
    };
  });
export const OATHKEEPERS_RESOLVE_BLUEPRINTS: readonly ArmorSetBlueprintDefinition[] =
  OATHKEEPERS_RESOLVE_GEAR.map((gear, index) => ({
    slug: `${gear.slug}-blueprint`,
    name: gear.requiredBlueprintName,
    description: `A consumable pattern for ${gear.name}.`,
    itemType: "BLUEPRINT",
    rarity: "UNCOMMON",
    price: Math.round(gear.price / 2),
    sprite: correctedArmorSprite(
      `/assets/items/resources/blueprints/oathkeepers-resolve/${pieces[index]!.slug}-v1.png`,
    ),
    requiredForItemName: gear.name,
  }));
