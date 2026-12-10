/** Slot artwork revised after reviewing the complete collection. */
export const ARMOR_ART_CORRECTIONS: Readonly<
  Record<string, readonly string[]>
> = {
  ashensong: ["head", "chest", "greaves"],
  thornward: ["chest", "greaves"],
  "starfall-vigil": ["chest", "greaves"],
  "last-bastion": ["belt", "chest", "greaves", "head"],
  "oathkeepers-resolve": ["greaves"],
  roadward: ["chest", "greaves"],
  hedgerunner: ["belt", "head", "chest", "greaves"],
  "quiet-prayer": ["belt", "head", "chest", "greaves"],
  "gloam-pact": ["chest", "greaves"],
  "hunters-moon": ["belt", "chest", "greaves"],
  "unbroken-vow": ["head", "chest", "greaves"],
  "veil-of-the-last-dawn": ["chest", "greaves"],
};

export const BLUEPRINT_ART_CORRECTIONS: Readonly<
  Record<string, readonly string[]>
> = {
  ashensong: ["belt", "chest", "greaves"],
  thornward: ["belt", "chest", "greaves"],
  "starfall-vigil": ["chest", "greaves"],
  "last-bastion": ["belt", "chest", "greaves", "head"],
  "oathkeepers-resolve": ["belt", "greaves"],
};

export function correctedArmorSprite(sprite: string): string {
  const match = sprite.match(
    /^\/assets\/items\/(armor|resources\/blueprints)\/([^/]+)\/([^-]+)-v\d+\.png$/,
  );
  if (!match) return sprite;
  const [, kind, set, slot] = match;
  const corrections =
    kind === "armor" ? ARMOR_ART_CORRECTIONS : BLUEPRINT_ART_CORRECTIONS;
  return corrections[set!]?.includes(slot!)
    ? sprite.replace(/-v\d+\.png$/, kind === "armor" ? "-v3.png" : "-v4.png")
    : sprite;
}
