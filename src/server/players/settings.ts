import "server-only";

import { compare, hash } from "bcryptjs";
import { prisma } from "~/lib/prisma";
import { PASSWORD_BCRYPT_ROUNDS, newPasswordSchema } from "~/lib/auth-rules";

export const PRIVACY_KEYS = [
  "appearOffline",
  "showInNearby",
  "allowFriendRequests",
  "allowProfileComments",
  "messagesFriendsOnly",
] as const;
export type PrivacyKey = (typeof PRIVACY_KEYS)[number];
export type PrivacySettings = Record<PrivacyKey, boolean>;

export type AccountSettings = {
  name: string;
  email: string | null;
  hasPassword: boolean;
  discordLinked: boolean;
  privacy: PrivacySettings;
};

const PRIVACY_SELECT = Object.fromEntries(
  PRIVACY_KEYS.map((key) => [key, true]),
) as Record<PrivacyKey, true>;

export async function getAccountSettings(
  userId: string,
): Promise<AccountSettings | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      email: true,
      password: true,
      accounts: { where: { provider: "discord" }, select: { id: true } },
      ...PRIVACY_SELECT,
    },
  });
  if (!user) return null;
  const { name, email, password, accounts, ...privacy } = user;
  return {
    name,
    email,
    hasPassword: Boolean(password),
    discordLinked: accounts.length > 0,
    privacy,
  };
}

/** Saves the privacy switches that were sent; anything else is refused. */
export async function updatePrivacy(
  userId: string,
  input: unknown,
): Promise<PrivacySettings> {
  if (typeof input !== "object" || input === null) {
    throw new Error("Nothing to save");
  }
  const data: Partial<PrivacySettings> = {};
  for (const [key, value] of Object.entries(input)) {
    if (!PRIVACY_KEYS.includes(key as PrivacyKey) || typeof value !== "boolean") {
      throw new Error("Unknown setting");
    }
    data[key as PrivacyKey] = value;
  }
  return prisma.user.update({
    where: { id: userId },
    data,
    select: PRIVACY_SELECT,
  });
}

/** Changes a password account's password; the current one must match. */
export async function changePassword(
  userId: string,
  current: string,
  next: string,
) {
  const parsed = newPasswordSchema.safeParse(next);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Choose another password");
  }
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { password: true },
  });
  if (!user?.password) throw new Error("This account signs in with Discord");
  if (!(await compare(current, user.password))) {
    throw new Error("Your current password is wrong");
  }
  await prisma.user.update({
    where: { id: userId },
    data: { password: await hash(parsed.data, PASSWORD_BCRYPT_ROUNDS) },
    select: { id: true },
  });
}
