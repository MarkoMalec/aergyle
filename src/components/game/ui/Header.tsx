"use client";

import Image from "next/image";
import Link from "next/link";
import { Compass } from "lucide-react";
import PlayerIsland from "./PlayerIsland";
import ActiveActionHeaderWidget from "~/components/game/actions/ActiveActionHeaderWidget";
import ActiveEffectHeaderWidget from "~/components/game/actions/ActiveEffectHeaderWidget";
import { useLevelContext } from "~/context/levelContext";
import { useUserContext } from "~/context/userContext";
import { playerProfileHref } from "~/game/players";
import {
  DEFAULT_PLAYER_AVATAR,
  getPlayerAvatarBySrc,
} from "~/lib/player-avatars";

/** On a phone the rail is gone, so the bar carries who you are. */
function MobileIdentity() {
  const { user } = useUserContext();
  const { levelData } = useLevelContext();
  const avatar = getPlayerAvatarBySrc(user?.image) ?? DEFAULT_PLAYER_AVATAR;
  return (
    <Link
      href={playerProfileHref(user?.name ?? "")}
      className="flex min-w-0 shrink-0 items-center gap-2 md:hidden"
    >
      <Image
        src={avatar.src}
        alt=""
        width={88}
        height={88}
        className="h-10 w-10 shrink-0 rounded-xl bg-secondary/40 object-contain"
      />
      <span className="grid leading-none">
        <span className="max-w-[96px] truncate text-sm font-semibold">
          {user?.name ?? "Wayfarer"}
        </span>
        <span className="mt-1 text-[11px] text-muted-foreground">
          Lv. {levelData?.level ?? user?.level ?? 1}
        </span>
      </span>
    </Link>
  );
}

export default function GameHeader() {
  return (
    <header className="game-topbar">
      <MobileIdentity />
      <div className="hidden shrink-0 items-center gap-2 text-xs text-muted-foreground lg:flex">
        <Compass size={16} className="text-primary" aria-hidden="true" />
        Wayfarer’s atlas
      </div>
      {/* One row at every width: below xl the widgets collapse to icons and
          the activity bar takes the room that is left. */}
      <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-1.5 xl:gap-2">
        <ActiveActionHeaderWidget />
        <ActiveEffectHeaderWidget />
        <PlayerIsland />
      </div>
    </header>
  );
}
