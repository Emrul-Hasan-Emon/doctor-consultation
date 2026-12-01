"use client";

import { Fragment, useLayoutEffect, useState, type ReactNode } from "react";

/**
 * Next keeps a left page mounted but hidden, state and typed values included.
 * A create or sign in form must start empty the next time it is opened.
 */
export function FreshOnReturn({ children }: { children: ReactNode }) {
  const [visit, setVisit] = useState(0);
  // Cleanup runs when the page is hidden.
  useLayoutEffect(() => () => setVisit((v) => v + 1), []);
  return <Fragment key={visit}>{children}</Fragment>;
}
