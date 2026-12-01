import { useCallback, useRef, useState } from "react";

const LIMIT = 100;
/** Changes closer together than this are undone as one. */
const MERGE_MS = 400;

interface History<T> {
  past: T[];
  present: T;
  future: T[];
}

/** A value with undo and redo. */
export function useHistory<T>(initial: T) {
  const [state, setState] = useState<History<T>>({
    past: [],
    present: initial,
    future: [],
  });
  const last = useRef(0);

  /** Remembers the present, so the changes that follow can be undone. */
  const mark = useCallback(() => {
    last.current = 0;
    setState((s) => ({
      past: [...s.past, s.present].slice(-LIMIT),
      present: s.present,
      future: [],
    }));
  }, []);

  /** Changes without a step of its own, as after `mark` while dragging. */
  const replace = useCallback((next: (value: T) => T) => {
    setState((s) => ({ ...s, present: next(s.present) }));
  }, []);

  const change = useCallback((next: T) => {
    const now = Date.now();
    const merged = now - last.current < MERGE_MS;
    last.current = now;
    setState((s) => ({
      past:
        merged && s.past.length ? s.past : [...s.past, s.present].slice(-LIMIT),
      present: next,
      future: [],
    }));
  }, []);

  const undo = useCallback(() => {
    last.current = 0;
    setState((s) =>
      s.past.length
        ? {
            past: s.past.slice(0, -1),
            present: s.past[s.past.length - 1],
            future: [s.present, ...s.future],
          }
        : s,
    );
  }, []);

  const redo = useCallback(() => {
    last.current = 0;
    setState((s) =>
      s.future.length
        ? {
            past: [...s.past, s.present],
            present: s.future[0],
            future: s.future.slice(1),
          }
        : s,
    );
  }, []);

  const reset = useCallback((value: T) => {
    last.current = 0;
    setState({ past: [], present: value, future: [] });
  }, []);

  return {
    value: state.present,
    change,
    mark,
    replace,
    undo,
    redo,
    reset,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  };
}
