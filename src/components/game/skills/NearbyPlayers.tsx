"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { communicationFetch } from "~/components/game/communication/useCommunication";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import { Skeleton } from "~/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/components/ui/tooltip";
import {
  NEARBY_FACES,
  NEARBY_OVERFLOW_CAP,
  playerProfileHref,
} from "~/game/players";
import { friendQueryKeys } from "~/lib/query-keys";
import { cn } from "~/lib/utils";
import {
  DEFAULT_PLAYER_AVATAR,
  getPlayerAvatarBySrc,
} from "~/lib/player-avatars";
import type { NearbyPlayer } from "~/server/players";

const CIRCLE = "h-9 w-9 shrink-0 overflow-hidden rounded-full";

/** Other characters at this location working the same skill, friends first. */
export function NearbyPlayers({ skillName }: { skillName: string }) {
  const { data, isPending } = useQuery({
    queryKey: friendQueryKeys.nearby(skillName),
    queryFn: () =>
      communicationFetch<{ players: NearbyPlayer[] }>(
        `/api/skills/nearby?skill=${encodeURIComponent(skillName)}`,
      ),
    refetchInterval: 60_000,
    staleTime: 30_000,
  });

  if (isPending) {
    return (
      <div className="flex justify-center -space-x-2.5" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className={cn(CIRCLE, "ring-2 ring-background")} />
        ))}
      </div>
    );
  }

  const players = data?.players ?? [];
  if (players.length === 0) {
    return (
      <p className="text-center text-xs text-muted-foreground">
        No one else here right now
      </p>
    );
  }

  const faces = players.slice(0, NEARBY_FACES);
  const rest = players.slice(NEARBY_FACES);

  return (
    <TooltipProvider delayDuration={150}>
      <div className="flex items-center justify-center -space-x-2.5">
        {faces.map((player) => (
          <Tooltip key={player.id}>
            <TooltipTrigger asChild>
              <Link
                href={playerProfileHref(player.name)}
                aria-label={player.name}
                className="rounded-full ring-2 ring-background transition-transform hover:z-10 hover:-translate-y-0.5 focus-visible:z-10"
              >
                <Face player={player} className={CIRCLE} />
              </Link>
            </TooltipTrigger>
            <TooltipContent>
              {player.name}
              {player.friend ? (
                <span className="ml-1.5 text-primary">Friend</span>
              ) : null}
            </TooltipContent>
          </Tooltip>
        ))}
        {rest.length > 0 ? (
          <Popover>
            <PopoverTrigger
              aria-label={`${rest.length} more nearby`}
              className={cn(
                CIRCLE,
                "grid w-auto min-w-9 place-items-center bg-secondary px-2 text-[11px] font-semibold text-text-secondary ring-2 ring-background transition-colors hover:bg-primary/15 hover:text-primary",
              )}
            >
              +{Math.min(rest.length, NEARBY_OVERFLOW_CAP)}
            </PopoverTrigger>
            <PopoverContent className="max-h-72 w-56 border-0 p-1.5">
              <ul className="grid gap-0.5">
                {rest.map((player) => (
                  <li key={player.id}>
                    <Link
                      href={playerProfileHref(player.name)}
                      className="flex items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-[13px] font-medium hover:bg-primary/10 hover:text-primary"
                    >
                      <Face
                        player={player}
                        className="h-7 w-7 shrink-0 overflow-hidden rounded-full"
                      />
                      <span className="truncate">{player.name}</span>
                      {player.friend ? (
                        <span className="ml-auto text-[11px] text-primary">
                          Friend
                        </span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </PopoverContent>
          </Popover>
        ) : null}
      </div>
    </TooltipProvider>
  );
}

function Face({
  player,
  className,
}: {
  player: NearbyPlayer;
  className: string;
}) {
  const avatar = getPlayerAvatarBySrc(player.image) ?? DEFAULT_PLAYER_AVATAR;
  return (
    <span
      className={cn("block", className)}
      style={{ background: avatar.backdrop }}
    >
      <Image
        src={avatar.src}
        alt=""
        width={72}
        height={72}
        className="h-full w-full object-cover object-top"
      />
    </span>
  );
}
