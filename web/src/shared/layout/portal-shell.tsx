"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  HeartPulse,
  LogOut,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import { Avatar } from "@/shared/ui/avatar";
import { cn } from "@/shared/lib/cn";
import { T, useLanguage, useT } from "@/shared/i18n/translate";
import { useDhakaDate } from "@/shared/lib/use-dhaka-now";

export interface NavGroup {
  group: string;
  items: {
    label: string;
    href: string;
    icon: LucideIcon;
    /** A count shown beside the label; hidden when 0. */
    badge?: number;
  }[];
}

interface Portal {
  /** URL prefix, e.g. `/admin`. */
  home: string;
  title: string;
  /** The name above the title; defaults to the product name. */
  brand?: string;
  nav: NavGroup[];
  user: {
    name: string;
    detail?: string | null;
    imageUrl?: string | null;
    /** Where the name leads, for example the account page. */
    href?: string;
  };
  /** The portal's own logout route. */
  logoutEndpoint: string;
}

const isActive = (home: string, pathname: string, href: string) =>
  href === home
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);

function Sidebar({
  portal: { home, title, brand, nav, user },
  pathname,
  onNavigate,
  onLogout,
}: {
  portal: Portal;
  pathname: string;
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  const t = useT();
  return (
    <div className="flex h-full flex-col bg-linear-to-b from-ink-800 to-ink-900">
      <Link
        href={home}
        onClick={onNavigate}
        className="flex items-center gap-3 px-5 py-5"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-teal-300 to-emerald-500 text-ink-900 shadow-lg shadow-teal-500/20">
          <HeartPulse className="size-5" aria-hidden />
        </span>
        <span className="leading-tight">
          <span className="block text-[15px] font-bold tracking-tight text-white">
            <T>{brand ?? "Doctor Consultation"}</T>
          </span>
          <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-teal-300/80">
            <T>{title}</T>
          </span>
        </span>
      </Link>
      <nav aria-label={t("Main")} className="flex-1 overflow-y-auto px-3 pb-4">
        {nav.map(({ group, items }) => (
          <div key={group} className="mt-5 first:mt-1">
            <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">
              <T>{group}</T>
            </p>
            <div className="space-y-0.5">
              {items.map(({ label, href, icon: Icon, badge }) => {
                const active = isActive(home, pathname, href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex items-center gap-3 rounded-md px-3 py-2 text-[13.5px] font-semibold transition-colors",
                      active
                        ? "bg-white/10 text-white before:absolute before:-left-3 before:inset-y-2 before:w-1 before:rounded-r-full before:bg-teal-300"
                        : "text-white/60 hover:bg-white/5 hover:text-white",
                    )}
                  >
                    <Icon
                      className={cn("size-[18px]", active && "text-teal-300")}
                      aria-hidden
                    />
                    <span className="flex-1">
                      <T>{label}</T>
                    </span>
                    {!!badge && (
                      <span className="rounded-full bg-teal-300 px-2 text-[11px] font-bold text-ink-900">
                        {badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="m-3 flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3">
        {(() => {
          const who = (
            <>
              <Avatar name={user.name} src={user.imageUrl} />
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-[13px] font-bold text-white">
                  {user.name}
                </p>
                <p className="truncate text-xs text-white/50">{user.detail}</p>
              </div>
            </>
          );
          return user.href ? (
            <Link
              href={user.href}
              onClick={onNavigate}
              aria-label={t("My account")}
              className="flex min-w-0 flex-1 items-center gap-3 rounded-md hover:opacity-80"
            >
              {who}
            </Link>
          ) : (
            <div className="flex min-w-0 flex-1 items-center gap-3">{who}</div>
          );
        })()}
        <button
          onClick={onLogout}
          aria-label={t("Log out")}
          title={t("Log out")}
          className="cursor-pointer rounded-md p-2 text-white/50 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}

/** Sidebar and header around every signed in page of a portal. */
export function PortalShell({
  action,
  children,
  ...portal
}: Portal & {
  /** Button at the right end of the header. */
  action?: ReactNode;
  children: ReactNode;
}) {
  const t = useT();
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { lang } = useLanguage();
  const today = useDhakaDate(lang === "bn" ? "bn-BD-u-nu-latn" : "en-GB");
  const [menuOpen, setMenuOpen] = useState(false);

  async function logout() {
    await fetch(portal.logoutEndpoint, { method: "POST" });
    router.replace(`${portal.home}/login`);
    // The next person to sign in here must not see cached data.
    queryClient.clear();
  }

  const current = portal.nav
    .flatMap((g) => g.items.map((i) => ({ ...i, group: g.group })))
    .find((i) => isActive(portal.home, pathname, i.href));

  return (
    <div className="flex min-h-screen bg-zinc-50">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block print:hidden">
        <Sidebar portal={portal} pathname={pathname} onLogout={logout} />
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label={t("Close menu")}
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm"
          />
          <div className="relative h-full w-72 max-w-[85%] shadow-pop">
            <Sidebar
              portal={portal}
              pathname={pathname}
              onLogout={logout}
              onNavigate={() => setMenuOpen(false)}
            />
            <button
              aria-label={t("Close menu")}
              onClick={() => setMenuOpen(false)}
              className="absolute right-3 top-3 rounded-md p-2 text-white/60 hover:bg-white/10"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="print:hidden sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-zinc-200/80 bg-white/80 px-4 backdrop-blur-md md:px-8">
          <button
            aria-label={t("Open menu")}
            onClick={() => setMenuOpen(true)}
            className="-ml-1 rounded-md p-2 text-zinc-600 hover:bg-zinc-100 lg:hidden"
          >
            <Menu className="size-5" aria-hidden />
          </button>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              <T>{current?.group ?? portal.title}</T>
            </p>
            <p className="truncate text-sm font-bold text-zinc-900">
              <T>{current?.label ?? portal.title}</T>
            </p>
          </div>
          {today && (
            <span className="hidden items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-[13px] font-semibold text-zinc-600 md:flex">
              <CalendarDays className="size-4 text-teal-600" aria-hidden />
              {today}
            </span>
          )}
          {action}
        </header>
        <main className="mx-auto w-full max-w-[1320px] flex-1 p-4 md:p-8 print:p-0">
          {children}
        </main>
      </div>
    </div>
  );
}
