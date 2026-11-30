"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/**
 * False on the server and while hydrating, true afterwards. For parts that
 * must not render from the browser's cache before the server markup is adopted.
 */
export const useHydrated = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
