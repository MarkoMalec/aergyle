# Armor collection

Each set has eight pieces. The six crafted sets consume a separate physical blueprint per piece; blueprints are sold by an enabled settlement tailor or blacksmith, with other enabled settlement merchants used as a fallback when a specialist is absent. Crafting recipes appear at locations. Blueprints are consumed on use.

| Acquisition | Set                   | Rarity    | Level | Role                                          | Production                           |
| ----------- | --------------------- | --------- | ----: | --------------------------------------------- | ------------------------------------ |
| Craft       | Wayfarer's Promise    | Common    |    15 | Leather, bow and agile melee                  | Cured Leather, Cloth Scraps          |
| Craft       | Oathkeeper's Resolve  | Uncommon  |    35 | Heavy, shield and melee                       | Iron Ingot, Hardened Leather         |
| Craft       | Ashensong             | Uncommon  |    28 | Light robe, spell damage and magic resistance | Mossweave Bolt, Wool Fabric          |
| Craft       | Thornward             | Rare      |    70 | Leather, bow or dagger precision and evasion  | Frostscale Leather, Frostsilver Wire |
| Craft       | Starfall Vigil        | Exquisite |   110 | Light robe, spell damage and critical strikes | Cindercloth Bolt, Frostsilver Wire   |
| Craft       | Last Bastion          | Exquisite |   120 | Heavy, shield and durability                  | Doomsteel Links, Frostsilver Ingot   |
| Future drop | Roadward              | Common    |     8 | Heavy, beginner guardian                      | —                                    |
| Future drop | Hedgerunner           | Common    |    12 | Leather, beginner archer                      | —                                    |
| Future drop | Quiet Prayer          | Common    |    18 | Leather, spear and shield pilgrim             | —                                    |
| Future drop | Gloam Pact            | Epic      |   135 | Light robe, offensive caster                  | —                                    |
| Future drop | Hunter's Moon         | Epic      |   150 | Leather, critical archer                      | —                                    |
| Future drop | Unbroken Vow          | Elite     |   200 | Heavy, shield and mace guardian               | —                                    |
| Future drop | Veil of the Last Dawn | Unique    |   260 | Leather, evasive dagger fighter               | —                                    |

The component chains are defined by the existing tailoring, component-expansion and armor-set packs. For example, Mossweave Bolt combines scraps, silk, sinew and alchemical Verdant Dye; Frostscale Leather combines fishing, fur and Winter Tannin; Cindercloth combines gathered fiber, silk, alchemical dye and blacksmith-forged links. Prerequisite packs must already be seeded before this pack is applied.

Run `npm run db:seed:armor-collection -- --check` to validate artwork and database prerequisites, `--apply` to insert missing content, or `--verify` to validate an existing import. The importer refuses to overwrite conflicting items or recipes. It creates drop-only item templates but deliberately does not assign the seven drop sets to any monster or dungeon. No set bonuses are implied.
