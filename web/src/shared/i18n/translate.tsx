"use client";

import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { BN } from "./bn";

export type Lang = "en" | "bn";
export type Translate = (
  text: string,
  vars?: Record<string, string | number>,
) => string;

const KEY = "language";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

const read = (): Lang =>
  window.localStorage.getItem(KEY) === "bn" ? "bn" : "en";

function fill(text: string, vars?: Record<string, string | number>) {
  return vars
    ? text.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? ""))
    : text;
}

interface Value {
  lang: Lang;
  t: Translate;
  setLang: (lang: Lang) => void;
}

/** Outside a provider (the doctor and admin portals) text stays English. */
const Context = createContext<Value>({
  lang: "en",
  t: (text, vars) => fill(text, vars),
  setLang: () => undefined,
});

/**
 * English or Bangla, remembered in the browser. The English words are the
 * keys: a text with no Bangla yet simply stays English.
 */
export function LanguageProvider({ children }: { children: ReactNode }) {
  // The server and the first paint are English; the saved choice follows.
  const lang = useSyncExternalStore(subscribe, read, () => "en" as Lang);
  const setLang = useCallback((next: Lang) => {
    window.localStorage.setItem(KEY, next);
    listeners.forEach((l) => l());
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const value = useMemo<Value>(
    () => ({
      lang,
      setLang,
      t: (text, vars) => fill(lang === "bn" ? (BN[text] ?? text) : text, vars),
    }),
    [lang, setLang],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const useT = (): Translate => useContext(Context).t;
export const useLanguage = () => {
  const { lang, setLang } = useContext(Context);
  return { lang, setLang };
};

/** A text in the chosen language. Usable where a hook is not (server markup). */
export function T({
  children,
  vars,
}: {
  children: string;
  vars?: Record<string, string | number>;
}) {
  return <>{useT()(children, vars)}</>;
}

/** Translates the plain-text pieces of its children, leaves the rest alone. */
export function Tr({ children }: { children?: ReactNode }) {
  const t = useT();
  const walk = (node: ReactNode): ReactNode =>
    typeof node === "string"
      ? t(node)
      : Array.isArray(node)
        ? node.map((n, i) => <Fragment key={i}>{walk(n)}</Fragment>)
        : node;
  return <>{walk(children)}</>;
}
