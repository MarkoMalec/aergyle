import { correctedArmorSprite } from "./armorArtCorrections";
import type {
  ItemEquipTo,
  ItemRarity,
  ItemType,
  StatType,
} from "../../src/generated/prisma/enums";
import { budgetItemStats, MATERIAL } from "../../src/game/balance/budget";
import { DEFAULT_COMBAT_CONFIG } from "../../src/server/combat/rules";
import { getDefaultStatGrowthRules } from "../../src/utils/stats";
import type {
  ArmorSetBlueprintDefinition,
  ArmorSetGearDefinition,
  ArmorSetItemDefinition,
} from "./armorSets";

type Material = keyof typeof MATERIAL;
type CollectionSet = {
  slug: string;
  name: string;
  rarity: ItemRarity;
  level: number;
  material: Material;
  identity: string;
  stats: Partial<Record<StatType, number>>;
  craft?: {
    actionType: "TAILORING" | "BLACKSMITHING";
    inputs: readonly [string, string];
  };
};

// Crafted components intentionally reuse existing cross-vocation production chains.
export const COLLECTION_SETS: readonly CollectionSet[] = [
  {
    slug: "ashensong",
    name: "Ashensong",
    rarity: "UNCOMMON",
    level: 28,
    material: "light",
    identity: "a travelling spellcaster who coaxes warmth from old songs",
    stats: { MAGIC_DAMAGE_MIN: 2, MAGIC_RESIST: 1 },
    craft: {
      actionType: "TAILORING",
      inputs: ["Mossweave Bolt", "Wool Fabric"],
    },
  },
  {
    slug: "thornward",
    name: "Thornward",
    rarity: "RARE",
    level: 70,
    material: "medium",
    identity:
      "a patient bow or dagger fighter who survives by staying out of reach",
    stats: { ACCURACY: 2, EVASION_MELEE: 1, CRITICAL_CHANCE: 1 },
    craft: {
      actionType: "TAILORING",
      inputs: ["Frostscale Leather", "Frostsilver Wire"],
    },
  },
  {
    slug: "starfall-vigil",
    name: "Starfall Vigil",
    rarity: "EXQUISITE",
    level: 110,
    material: "light",
    identity: "an arcane scholar who trades heavy protection for spellcraft",
    stats: { MAGIC_DAMAGE_MIN: 2, MAGIC_RESIST: 1, CRITICAL_CHANCE: 1 },
    craft: {
      actionType: "TAILORING",
      inputs: ["Cindercloth Bolt", "Frostsilver Wire"],
    },
  },
  {
    slug: "last-bastion",
    name: "Last Bastion",
    rarity: "EXQUISITE",
    level: 120,
    material: "heavy",
    identity: "a shield bearer who remains when the line breaks",
    stats: { HEALTH: 2, BLOCK_CHANCE: 1, MAGIC_RESIST: 1 },
    craft: {
      actionType: "BLACKSMITHING",
      inputs: ["Doomsteel Links", "Frostsilver Ingot"],
    },
  },
  {
    slug: "roadward",
    name: "Roadward",
    rarity: "COMMON",
    level: 8,
    material: "heavy",
    identity: "a novice shield bearer guarding the roads",
    stats: { HEALTH: 2, BLOCK_CHANCE: 1 },
  },
  {
    slug: "hedgerunner",
    name: "Hedgerunner",
    rarity: "COMMON",
    level: 12,
    material: "medium",
    identity: "a nimble novice with a bow or short blade",
    stats: { ACCURACY: 1, EVASION_RANGED: 1 },
  },
  {
    slug: "quiet-prayer",
    name: "Quiet Prayer",
    rarity: "COMMON",
    level: 18,
    material: "medium",
    identity: "a pilgrim defending fellow travellers with spear and shield",
    stats: { HEALTH: 1, BLOCK_CHANCE: 1 },
  },
  {
    slug: "gloam-pact",
    name: "Gloam Pact",
    rarity: "EPIC",
    level: 135,
    material: "light",
    identity: "an occult caster balancing destructive magic and resistance",
    stats: { MAGIC_DAMAGE_MIN: 2, MAGIC_RESIST: 1, CRITICAL_DAMAGE: 1 },
  },
  {
    slug: "hunters-moon",
    name: "Hunter's Moon",
    rarity: "EPIC",
    level: 150,
    material: "medium",
    identity: "an archer who turns precise shots into decisive blows",
    stats: { ACCURACY: 2, CRITICAL_CHANCE: 1, CRITICAL_DAMAGE: 1 },
  },
  {
    slug: "unbroken-vow",
    name: "Unbroken Vow",
    rarity: "ELITE",
    level: 200,
    material: "heavy",
    identity: "a shield and mace guardian who holds the front",
    stats: { HEALTH: 2, BLOCK_CHANCE: 1, MAGIC_RESIST: 1 },
  },
  {
    slug: "veil-of-the-last-dawn",
    name: "Veil of the Last Dawn",
    rarity: "UNIQUE",
    level: 260,
    material: "medium",
    identity: "a dagger fighter who relies on evasion and precision",
    stats: { EVASION_MELEE: 1, CRITICAL_CHANCE: 1, CRITICAL_DAMAGE: 2 },
  },
];

const slots: readonly {
  slug: string;
  type: ItemType;
  equip: ItemEquipTo;
  heavy: string;
  medium: string;
  light: string;
  amount: number;
}[] = [
  {
    slug: "head",
    type: "HELMET",
    equip: "head",
    heavy: "Helm",
    medium: "Hood",
    light: "Cowl",
    amount: 2,
  },
  {
    slug: "chest",
    type: "CHESTPLATE",
    equip: "chest",
    heavy: "Cuirass",
    medium: "Jerkin",
    light: "Robe",
    amount: 4,
  },
  {
    slug: "pauldrons",
    type: "PAULDRONS",
    equip: "pauldrons",
    heavy: "Pauldrons",
    medium: "Shoulderguards",
    light: "Mantle",
    amount: 2,
  },
  {
    slug: "bracers",
    type: "BRACERS",
    equip: "bracers",
    heavy: "Bracers",
    medium: "Bracers",
    light: "Wristwraps",
    amount: 1,
  },
  {
    slug: "gloves",
    type: "GLOVES",
    equip: "gloves",
    heavy: "Gauntlets",
    medium: "Gloves",
    light: "Gloves",
    amount: 1,
  },
  {
    slug: "greaves",
    type: "GREAVES",
    equip: "greaves",
    heavy: "Greaves",
    medium: "Leggings",
    light: "Skirt",
    amount: 3,
  },
  {
    slug: "boots",
    type: "BOOTS",
    equip: "boots",
    heavy: "Sabatons",
    medium: "Boots",
    light: "Boots",
    amount: 2,
  },
  {
    slug: "belt",
    type: "BELT",
    equip: "belt",
    heavy: "Girdle",
    medium: "Belt",
    light: "Sash",
    amount: 1,
  },
];

const context = {
  combat: DEFAULT_COMBAT_CONFIG,
  growth: getDefaultStatGrowthRules(),
};
export type CollectionGear = ArmorSetItemDefinition & {
  set: string;
  equipTo: ItemEquipTo;
  requiredLevel: number;
  stats: Partial<Record<StatType, number>>;
  craft?: ArmorSetGearDefinition;
};
export const COLLECTION_GEAR: readonly CollectionGear[] =
  COLLECTION_SETS.flatMap((set) =>
    slots.map((slot) => {
      const name = `${set.name} ${slot[set.material]}`;
      const stats = Object.fromEntries(
        budgetItemStats(
          {
            level: set.level,
            equipTo: slot.equip,
            itemType: slot.type,
            twoHanded: false,
            material: MATERIAL[set.material],
            stats: set.stats,
          },
          context,
        ).map((stat) => [stat.statType, stat.value]),
      ) as Partial<Record<StatType, number>>;
      const base = {
        set: set.slug,
        slug: `${set.slug}-${slot.slug}`,
        name,
        description: `Made for ${set.identity}.`,
        itemType: slot.type,
        equipTo: slot.equip,
        rarity: set.rarity,
        requiredLevel: set.level,
        price: Math.round(((25 + set.level * 5) * slot.amount) / 2),
        sprite: correctedArmorSprite(
          `/assets/items/armor/${set.slug}/${slot.slug}-${set.slug === "quiet-prayer" ? "v2" : "v1"}.png`,
        ),
        stats,
      };
      const craft = set.craft
        ? ({
            ...base,
            actionType: set.craft.actionType,
            requiredSkillLevel: set.level,
            defaultSeconds: 30 + set.level + slot.amount * 12,
            xpPerUnit: 8 + Math.round(set.level / 2) + slot.amount * 4,
            requiredBlueprintName: `Blueprint: ${name}`,
            requirements: [
              { itemName: set.craft.inputs[0], quantityPerUnit: slot.amount },
              {
                itemName: set.craft.inputs[1],
                quantityPerUnit: Math.max(1, Math.ceil(slot.amount / 2)),
              },
            ],
          } satisfies ArmorSetGearDefinition)
        : undefined;
      return { ...base, craft };
    }),
  );
export const COLLECTION_CRAFTED = COLLECTION_GEAR.flatMap((item) =>
  item.craft ? [item.craft] : [],
);
export const COLLECTION_BLUEPRINTS: readonly ArmorSetBlueprintDefinition[] =
  COLLECTION_CRAFTED.map((item) => ({
    slug: `${item.slug}-blueprint`,
    name: item.requiredBlueprintName,
    description: `A consumable pattern for ${item.name}.`,
    itemType: "BLUEPRINT",
    rarity: item.rarity,
    price: Math.round(item.price / 2),
    sprite: correctedArmorSprite(
      item.sprite
        .replace("/armor/", "/resources/blueprints/")
        .replace(/-v\d+\.png$/, "-v1.png"),
    ),
    requiredForItemName: item.name,
  }));
