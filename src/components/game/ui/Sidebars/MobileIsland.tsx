"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, type LucideIcon } from "lucide-react";
import { useCommunicationSummary } from "~/components/game/communication/useCommunication";
import { NewQuestsDot } from "~/components/game/settlements/NewQuestsDot";
import {
  ISLAND_HREFS,
  isLinkSelected,
  type NavigationGroup,
} from "./navigation-links";

const tabClass =
  "relative grid h-11 w-12 place-items-center rounded-full text-sidebar-foreground/80 transition-colors duration-150 active:scale-95 aria-[current=page]:text-primary aria-[current=page]:after:absolute aria-[current=page]:after:bottom-1 aria-[current=page]:after:h-1 aria-[current=page]:after:w-1 aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-primary";

function TabFace({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <>
      <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </>
  );
}

/**
 * The phone's navigation: a slim floating pill over the bottom edge with the
 * main destinations, search in the middle and the full menu at the end.
 */
export function MobileIsland({
  groups,
  onSearch,
  onMenu,
}: {
  groups: NavigationGroup[];
  onSearch: () => void;
  onMenu: () => void;
}) {
  const pathname = usePathname();
  const summary = useCommunicationSummary();
  const unread =
    summary.notifications + summary.messages + summary.waiting + summary.friendRequests;
  const links = groups.flatMap((group) => group.links);
  const tabs = ISLAND_HREFS.flatMap(
    (href) => links.find((link) => link.href === href) ?? [],
  );

  const tab = (link: (typeof tabs)[number]) => (
    <Link
      key={link.href}
      href={link.href}
      title={link.label}
      className={tabClass}
      aria-current={isLinkSelected(link, pathname) ? "page" : undefined}
    >
      <TabFace icon={link.icon} label={link.label} />
      {link.href === "/region" ? <NewQuestsDot className="right-0.5 top-0.5" /> : null}
    </Link>
  );

  return (
    <nav
      aria-label="Main"
      className="fixed bottom-[max(14px,env(safe-area-inset-bottom))] left-1/2 z-[var(--z-navigation)] flex -translate-x-1/2 items-center gap-0.5 rounded-full bg-sidebar/80 p-1 shadow-[0_10px_28px_-6px_rgb(0_0_0/0.75),inset_0_1px_0_rgb(255_255_255/0.07)] backdrop-blur-xl md:hidden"
    >
      {tabs.slice(0, 2).map(tab)}
      <button
        type="button"
        onClick={onSearch}
        className="mx-1 grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-primary transition-[transform,background-color] duration-150 active:scale-95 active:bg-primary/20"
        aria-label="Search"
      >
        <Search size={17} strokeWidth={1.9} aria-hidden="true" />
      </button>
      {tabs.slice(2).map(tab)}
      <button type="button" onClick={onMenu} title="Menu" className={tabClass}>
        <TabFace icon={Menu} label={unread > 0 ? `Menu (${unread} new)` : "Menu"} />
        {unread > 0 ? (
          <span
            className="absolute right-3 top-2.5 h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_6px_hsl(var(--primary)/0.8)]"
            aria-hidden="true"
          />
        ) : null}
      </button>
    </nav>
  );
}
