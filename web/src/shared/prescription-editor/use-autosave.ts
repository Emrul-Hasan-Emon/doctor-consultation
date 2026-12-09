"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "@/shared/lib/api";
import { useRxPortal } from "./portal";
import type { Draft } from "@/shared/prescription/editor-types";

const DELAY = 1200;

export type SaveState = "saved" | "pending" | "saving" | "error";

const body = (d: Draft) => ({
  items: d.items,
  medicines: d.medicines,
  followUpDay: d.followUpDay,
  followUpComment: d.followUpComment || null,
  patientDetails: d.patientDetails,
});

/**
 * Saves the draft shortly after it stops changing. Saves run one at a time, so
 * an older one can never land after a newer one.
 */
export function useAutosave(id: number, draft: Draft) {
  const { api, diagnosis } = useRxPortal();
  const [state, setState] = useState<SaveState>("saved");
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(draft);
  const stored = useRef(draft);
  const queue = useRef<Promise<boolean>>(Promise.resolve(true));

  /** Writes anything not yet written. False when the server refused it. */
  const flush = useCallback(() => {
    queue.current = queue.current.then(async () => {
      const next = latest.current;
      if (next === stored.current) return true;
      setState("saving");
      try {
        await api(`${diagnosis}/${id}`, {
          method: "PUT",
          body: body(next),
        });
        stored.current = next;
        setError(null);
        setState(latest.current === next ? "saved" : "pending");
        return true;
      } catch (e) {
        setError(errorMessage(e));
        setState("error");
        return false;
      }
    });
    return queue.current;
  }, [api, diagnosis, id]);

  useEffect(() => {
    latest.current = draft;
    if (draft === stored.current) return;
    setState((s) => (s === "saving" ? s : "pending"));
    const timer = setTimeout(flush, DELAY);
    return () => clearTimeout(timer);
  }, [draft, flush]);

  // Leaving the page inside the delay must not lose the last change.
  useEffect(() => () => void flush(), [flush]);

  useEffect(() => {
    if (state === "saved") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [state]);

  return { state, error, flush };
}
