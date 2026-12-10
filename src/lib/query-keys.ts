/**
 * Centralized query keys for React Query
 * Prevents typos and makes refactoring easier
 *
 * Usage:
 * - useQuery({ queryKey: userQueryKeys.gold() })
 * - queryClient.invalidateQueries({ queryKey: userQueryKeys.gold() })
 */

export const userQueryKeys = {
  gold: () => ["user-gold"] as const,
  all: () => ["user"] as const,
  level: (userId?: string) => ["user", "level", userId] as const,
} as const;

export const inventoryQueryKeys = {
  all: () => ["inventory"] as const,
  byUser: (userId?: string) => ["inventory", userId] as const,
  // Nested under byUser so every inventory invalidation also refreshes the sell list.
  sellable: (userId?: string) => ["inventory", userId, "sellable"] as const,
} as const;

export const gardenQueryKeys = {
  all: () => ["garden"] as const,
  seedConfig: (seedItemId: number | null) =>
    ["seed-config", seedItemId] as const,
} as const;

export const gatheringQueryKeys = {
  all: () => ["gathering"] as const,
} as const;

export const huntingQueryKeys = {
  all: () => ["hunting"] as const,
} as const;

export const dungeonQueryKeys = {
  all: () => ["dungeons"] as const,
} as const;

export const skillQueryKeys = {
  levels: () => ["skill-levels"] as const,
} as const;

export const searchQueryKeys = {
  results: (search: string) => ["search", search] as const,
} as const;

export const itemQueryKeys = {
  details: (itemId: number, enchantLevel = 0) =>
    ["item-details", itemId, enchantLevel] as const,
} as const;

export const recipeQueryKeys = {
  learned: (userId?: string) => ["recipes", "learned", userId] as const,
} as const;

export const foodEffectQueryKeys = {
  active: (userId?: string) => ["food-effect", "active", userId] as const,
} as const;

export const equipmentQueryKeys = {
  all: () => ["equipment"] as const,
  byUser: (userId?: string) => ["equipment", userId] as const,
} as const;

export const marketplaceQueryKeys = {
  all: () => ["marketplace"] as const,
  listings: (filters?: Record<string, any>) =>
    ["marketplace", filters] as const,
  myListings: (userId?: string) => ["my-listings", userId] as const,
  stats: (itemId: number, rarity: string, enchantLevel = 0) =>
    ["marketplace", "stats", itemId, rarity, enchantLevel] as const,
  detail: (itemId: number, rarity: string, enchantLevel?: number) =>
    ["marketplace", "detail", itemId, rarity, enchantLevel ?? "all"] as const,
  history: (page: number, side: string) =>
    ["marketplace", "history", page, side] as const,
} as const;

export const questQueryKeys = {
  all: () => ["quests"] as const,
  journal: () => ["quests", "journal"] as const,
  // Unseen one-time quests where the player stands (the new-quest dots).
  unseen: () => ["quests", "unseen"] as const,
} as const;

export const communicationQueryKeys = {
  all: () => ["communication"] as const,
  // The unread counts behind the sidebar's bell and envelope.
  summary: () => ["communication", "summary"] as const,
  notifications: (category?: string) =>
    ["communication", "notifications", category ?? "ALL"] as const,
  conversations: () => ["communication", "conversations"] as const,
  conversation: (id: number) => ["communication", "conversation", id] as const,
  players: (query: string) => ["communication", "players", query] as const,
} as const;

export const friendQueryKeys = {
  all: () => ["friends"] as const,
  // Friends plus open requests, for the Friends window.
  list: () => ["friends", "list"] as const,
  search: (term: string) => ["friends", "search", term] as const,
  // Players here running a skill, friends first (skill pages).
  nearby: (skill: string) => ["friends", "nearby", skill] as const,
} as const;

export const enchantQueryKeys = {
  all: () => ["enchanting"] as const,
  preview: (userItemId: number) => ["enchanting", userItemId] as const,
} as const;

export const rarityQueryKeys = {
  colors: () => ["rarity-colors"] as const,
} as const;
