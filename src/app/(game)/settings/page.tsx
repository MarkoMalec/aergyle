import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { SettingsPage } from "~/components/game/settings/SettingsPage";
import PageHeading from "~/components/game/ui/PageHeading";
import { authOptions } from "~/server/auth";
import { getAccountSettings } from "~/server/players/settings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Settings",
  description: "Your account, privacy and how the game behaves.",
};

export default async function Settings() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/play");
  const settings = await getAccountSettings(session.user.id);
  if (!settings) redirect("/play");

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-4">
      <PageHeading eyebrow="Account" title="Settings" />
      <SettingsPage settings={settings} />
    </div>
  );
}
