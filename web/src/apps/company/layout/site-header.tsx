"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import type { Words } from "@/apps/company/content";
import { localePath, pageOf, type Lang } from "@/apps/company/content/language";
import { Brand } from "@/apps/company/layout/brand";
import { DOCTOR_SIGN_IN, mainLinks } from "@/apps/company/layout/links";
import { LinkButton } from "@/apps/company/ui/link-button";
import { Container } from "@/apps/company/ui/container";
import { cn } from "@/shared/lib/cn";

// The words arrive as props, so the browser gets one language's header only.
export function SiteHeader({
  lang,
  nav,
  frame,
}: {
  lang: Lang;
  nav: Words["nav"];
  frame: Words["frame"];
}) {
  const pathname = usePathname();
  // The page the phone menu was opened on: moving to another page closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const close = () => setOpenOn(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenOn(null);
      // The focused link may be about to disappear with the menu.
      toggle.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // The same page in the other language.
  const other: Lang = lang === "en" ? "bn" : "en";
  const englishPath = pageOf(pathname);
  const languageSwitch = (
    <Link
      href={localePath(other, englishPath)}
      onClick={close}
      lang={other}
      hrefLang={other}
      className="shrink-0 rounded-full border border-white/15 px-3 py-2 text-sm font-semibold text-zinc-200 transition hover:border-white/30 hover:bg-white/10 hover:text-white"
    >
      {frame.otherLanguage}
    </Link>
  );

  const links = mainLinks(lang, nav).map(({ href, label }) => (
    <li key={href}>
      <Link
        href={href}
        onClick={close}
        aria-current={pathname === href ? "page" : undefined}
        className={cn(
          "block whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold transition",
          pathname === href
            ? "bg-white/10 text-white"
            : "text-zinc-300 hover:bg-white/5 hover:text-white",
        )}
      >
        {label}
      </Link>
    </li>
  ));

  const actions = (
    <>
      <Link
        href={DOCTOR_SIGN_IN}
        onClick={close}
        className="whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold text-zinc-300 hover:text-white"
      >
        {frame.signIn}
      </Link>
      <LinkButton
        href={localePath(lang, "/contact")}
        onClick={close}
        className="h-11"
      >
        {frame.demo}
      </LinkButton>
    </>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-ink-900/80 backdrop-blur-xl">
      <Container className="flex h-18 items-center justify-between gap-3">
        <Brand lang={lang} onClick={close} />
        <nav aria-label={frame.mainNav} className="hidden xl:block">
          <ul className="flex items-center">{links}</ul>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          {languageSwitch}
          <div className="hidden items-center gap-2 xl:flex">{actions}</div>
          <button
            ref={toggle}
            type="button"
            onClick={() => setOpenOn(open ? null : pathname)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? frame.closeMenu : frame.openMenu}
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-200 hover:bg-white/10 xl:hidden"
          >
            {open ? (
              <X className="size-6" aria-hidden />
            ) : (
              <Menu className="size-6" aria-hidden />
            )}
          </button>
        </div>
      </Container>
      <div
        id="site-menu"
        hidden={!open}
        className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-white/10 bg-ink-900 xl:hidden"
      >
        <Container className="py-3">
          <nav aria-label={frame.mainNav}>
            <ul className="grid gap-1">{links}</ul>
          </nav>
          <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-3 pb-2">
            {actions}
          </div>
        </Container>
      </div>
    </header>
  );
}
