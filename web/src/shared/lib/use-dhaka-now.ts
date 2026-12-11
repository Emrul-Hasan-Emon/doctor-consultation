"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

function useDhaka(options: Intl.DateTimeFormatOptions, locale = "en-GB") {
  return useSyncExternalStore(
    subscribe,
    () =>
      new Intl.DateTimeFormat(locale, {
        timeZone: "Asia/Dhaka",
        ...options,
      }).format(new Date()),
    // The current time is unknown while prerendering.
    () => "",
  );
}

/** "Saturday 28 November" in Dhaka, empty until mounted. */
export const useDhakaDate = (locale?: string) =>
  useDhaka({ weekday: "long", day: "numeric", month: "long" }, locale);

/** "Good morning" and so on, by the hour in Dhaka. */
export function useGreeting() {
  const hour = useDhaka({ hour: "2-digit", hourCycle: "h23" });
  if (!hour) return "Welcome";
  const h = Number(hour);
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}
