"use client";

import { cn } from "@/shared/lib/cn";
import { useLanguage, useT } from "./translate";

const OPTIONS = [
  { lang: "en", label: "English" },
  { lang: "bn", label: "বাংলা" },
] as const;

/** Two buttons: English and Bangla. */
export function LanguageSwitch({ className }: { className?: string }) {
  const { lang, setLang } = useLanguage();
  const t = useT();
  return (
    <div
      role="group"
      aria-label={t("Language")}
      className={cn(
        "inline-flex rounded-lg border border-zinc-200 bg-white p-0.5 text-xs font-semibold",
        className,
      )}
    >
      {OPTIONS.map((o) => (
        <button
          key={o.lang}
          type="button"
          aria-pressed={lang === o.lang}
          onClick={() => setLang(o.lang)}
          className={cn(
            "cursor-pointer rounded-md px-2.5 py-1 transition-colors",
            lang === o.lang
              ? "bg-teal-600 text-white"
              : "text-zinc-600 hover:bg-zinc-100",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
