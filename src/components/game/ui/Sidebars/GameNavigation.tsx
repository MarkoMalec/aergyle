"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { NewQuestsDot } from "~/components/game/settlements/NewQuestsDot";
import { addSkillProgressEventListener } from "~/components/game/skills/skillProgressEvents";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "~/components/ui/collapsible";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "~/components/ui/drawer";
import type { SkillLevels } from "~/server/skills/levels";
import { GameSearch } from "./GameSearch";
import { MobileIsland } from "./MobileIsland";
import { SidebarHeader } from "./SidebarHeader";
import {
  buildNavigationGroups,
  isLinkSelected,
  type NavigationSkill,
} from "./navigation-links";
import { skillQueryKeys } from "~/lib/query-keys";
import { useUserContext } from "~/context/userContext";
import { playerProfileHref } from "~/game/players";

export default function GameNavigation({
  skills,
  initialSkillLevels,
}: {
  skills: NavigationSkill[];
  initialSkillLevels: SkillLevels;
}) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const { user } = useUserContext();
  const profileHref = playerProfileHref(user?.name ?? "");
  const groups = useMemo(
    () => buildNavigationGroups(skills, profileHref),
    [skills, profileHref],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) {
        return;
      }
      event.preventDefault();
      setSearchOpen((wasOpen) => !wasOpen);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // The same event the skill pages use when XP lands, so a level-up shows here.
  useEffect(
    () =>
      addSkillProgressEventListener(() => {
        void queryClient.invalidateQueries({
          queryKey: skillQueryKeys.levels(),
        });
      }),
    [queryClient],
  );

  const levels = useQuery({
    queryKey: skillQueryKeys.levels(),
    queryFn: async (): Promise<SkillLevels> => {
      const response = await fetch("/api/skills/levels", { cache: "no-store" });
      if (!response.ok) throw new Error("Error fetching skill levels");
      return (await response.json()) as SkillLevels;
    },
    initialData: initialSkillLevels,
    staleTime: Infinity,
  });

  const close = () => setOpen(false);

  const contents = (
    <>
      <SidebarHeader
        groups={groups}
        onSearch={() => {
          close();
          setSearchOpen(true);
        }}
        onNavigate={close}
      />
      <nav className="game-nav-scroll" aria-label="Game navigation">
        {groups.map((group) => (
          <Collapsible
            className="game-nav-group"
            key={group.title}
            open={!collapsed[group.title]}
            onOpenChange={(isOpen) =>
              setCollapsed((state) => ({ ...state, [group.title]: !isOpen }))
            }
          >
            <CollapsibleTrigger className="game-nav-label">
              {group.title}
              <ChevronDown aria-hidden="true" />
            </CollapsibleTrigger>
            {/* In the phone menu each group is a grid of tiles. */}
            <CollapsibleContent className="max-md:grid max-md:grid-cols-3 max-md:gap-1.5 max-md:pt-1">
              {group.links.map((link) => {
                const { label, href, icon: Icon, trackKey, image } = link;
                const level = trackKey ? levels.data?.[trackKey] : undefined;
                return (
                  <Link
                    key={href}
                    href={href}
                    className="game-nav-link max-md:isolate max-md:m-0 max-md:overflow-hidden max-md:h-[72px] max-md:flex-col max-md:justify-center max-md:gap-1.5 max-md:bg-secondary/30 max-md:px-1 max-md:text-xs max-md:[&>svg]:h-5 max-md:[&>svg]:w-5"
                    onClick={close}
                    aria-current={
                      isLinkSelected(link, pathname) ? "page" : undefined
                    }
                  >
                    {image ? (
                      // Only the phone tiles show it; hidden + lazy never loads on desktop.
                      <Image
                        src={image}
                        alt=""
                        fill
                        sizes="540px"
                        className="-z-10 object-cover opacity-[0.22] [mask-image:linear-gradient(to_bottom,black_30%,transparent)] md:hidden"
                      />
                    ) : null}
                    <Icon aria-hidden="true" />
                    <span className="game-nav-text">{label}</span>
                    {trackKey ? (
                      <span className="game-nav-level max-md:absolute max-md:right-1 max-md:top-1 max-md:px-1 max-md:text-[9px]">Lv. {level ?? 1}</span>
                    ) : null}
                    {href === "/region" ? <NewQuestsDot /> : null}
                  </Link>
                );
              })}
            </CollapsibleContent>
          </Collapsible>
        ))}
      </nav>
    </>
  );

  return (
    <>
      <aside className="game-sidebar">{contents}</aside>
      <MobileIsland
        groups={groups}
        onSearch={() => setSearchOpen(true)}
        onMenu={() => setOpen(true)}
      />
      <Drawer open={open} onOpenChange={setOpen} shouldScaleBackground={false}>
        <DrawerContent className="h-[88dvh] border-0 bg-sidebar pb-[env(safe-area-inset-bottom)] md:hidden">
          <DrawerTitle className="sr-only">Aergyle navigation</DrawerTitle>
          <DrawerDescription className="sr-only">
            Your character, the world, settlements, dungeons, bestiary,
            vocations and marketplace.
          </DrawerDescription>
          {contents}
        </DrawerContent>
      </Drawer>
      <GameSearch
        groups={groups}
        open={searchOpen}
        onOpenChange={setSearchOpen}
      />
    </>
  );
}
