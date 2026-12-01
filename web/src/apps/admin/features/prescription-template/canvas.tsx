"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { cn } from "@/shared/lib/cn";
import {
  FIELD_LABELS,
  PAGE_MM,
  SECTION_TITLES,
  type Layout,
  type LayoutField,
  type SectionKey,
} from "@/shared/prescription/types";
import { findSection, placeSection, usedSections } from "./sections";

export type Selection =
  | { kind: "field" | "column"; index: number }
  | { kind: "section"; key: SectionKey }
  | null;

type Indexed = { kind: "field" | "column"; index: number };

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const snap = (mm: number) => Math.round(mm * 2) / 2;
const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

/** Where a box is after being moved, kept on the page and within the limits. */
function moved(layout: Layout, rect: Rect, dx: number, dy: number) {
  const page = PAGE_MM[layout.page.size];
  return {
    x: clamp(snap(rect.x + dx), 0, page.width - 1),
    y: clamp(snap(rect.y + dy), 0, page.height - 1),
  };
}

/** The layout with one item moved or resized from where the drag began. */
export function applyDrag(
  layout: Layout,
  target: Indexed,
  /** The drag is on a second or later page. */
  later: boolean,
  mode: "move" | "resize",
  origin: Rect,
  dx: number,
  dy: number,
): Layout {
  const page = PAGE_MM[layout.page.size];

  if (target.kind === "field") {
    const values =
      mode === "move"
        ? moved(layout, origin, dx, dy)
        : { w: clamp(snap(origin.w + dx), 1, page.width) };
    return {
      ...layout,
      fields: layout.fields.map((f, i) =>
        i === target.index ? { ...f, ...values } : f,
      ),
    };
  }

  // On later pages the up and down part belongs to all columns together.
  const across =
    mode === "move"
      ? { x: moved(layout, origin, dx, dy).x }
      : { w: clamp(snap(origin.w + dx), 15, page.width) };
  const down =
    mode === "move"
      ? { y: moved(layout, origin, dx, dy).y }
      : { h: clamp(snap(origin.h + dy), 20, page.height) };
  return {
    ...layout,
    next: later
      ? {
          top: down.y ?? layout.next.top,
          height: down.h ?? layout.next.height,
        }
      : layout.next,
    columns: layout.columns.map((c, i) =>
      i === target.index ? { ...c, ...across, ...(later ? {} : down) } : c,
    ),
  };
}

/** A field has no height of its own: roughly one line of its text. */
function fieldHeight(field: LayoutField, hasSignature: boolean) {
  if (field.key === "line") return 2;
  if (field.key === "signature") return hasSignature ? 20 : 7;
  return Math.max(3, field.fontSize * 0.3528 * 1.35);
}

function Box({
  rect,
  label,
  selected,
  tall,
  pageWidth,
  onSelect,
  onStart,
  onDrag,
  onNudge,
  onRemove,
}: {
  rect: Rect;
  label: string;
  selected: boolean;
  /** A column, which also resizes downwards. */
  tall?: boolean;
  /** Of the paper, to turn pointer movement into millimetres. */
  pageWidth: number;
  onSelect: () => void;
  onStart: () => void;
  onDrag: (
    mode: "move" | "resize",
    origin: Rect,
    dx: number,
    dy: number,
  ) => void;
  onNudge: (dx: number, dy: number) => void;
  onRemove: () => void;
}) {
  const drag = useRef<{
    mode: "move" | "resize";
    x: number;
    y: number;
    pxPerMm: number;
    origin: Rect;
    started: boolean;
  } | null>(null);

  // The resize square says so itself, so one handler serves both.
  const down = (e: PointerEvent<HTMLElement>) => {
    const mode = e.currentTarget.dataset.resize ? "resize" : "move";
    const page = e.currentTarget.closest(".rx-page");
    if (e.button !== 0 || !page) return;
    e.preventDefault();
    e.stopPropagation();
    onSelect();
    // Stopping the default also stops focus, which the arrow keys need.
    e.currentTarget
      .closest<HTMLElement>('[role="button"]')
      ?.focus({ preventScroll: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      mode,
      x: e.clientX,
      y: e.clientY,
      // The page on screen is shrunk to fit.
      pxPerMm: page.getBoundingClientRect().width / pageWidth,
      origin: rect,
      started: false,
    };
  };

  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    // A click that shakes a little is not a drag.
    if (!d.started && Math.hypot(dx, dy) < 3) return;
    if (!d.started) {
      d.started = true;
      onStart();
    }
    onDrag(d.mode, d.origin, dx / d.pxPerMm, dy / d.pxPerMm);
  };

  const up = () => {
    drag.current = null;
  };

  const key = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 5 : 0.5;
    const arrows: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    if (arrows[e.key]) {
      e.preventDefault();
      onNudge(...arrows[e.key]);
    } else if (e.key === "Delete") {
      e.preventDefault();
      onRemove();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={selected}
      title={label}
      onFocus={onSelect}
      onKeyDown={key}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      className={cn(
        "absolute cursor-move touch-none outline-none",
        selected
          ? "z-10 border-2 border-teal-600 bg-teal-500/10"
          : "border border-dashed border-sky-500/60 hover:bg-sky-500/10",
      )}
      style={{
        left: `${rect.x}mm`,
        top: `${rect.y}mm`,
        width: `${rect.w}mm`,
        height: `${rect.h}mm`,
      }}
    >
      {selected && (
        <span
          aria-hidden
          data-resize="true"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className={cn(
            "absolute -right-1.5 size-3 touch-none rounded-sm border border-white bg-teal-600",
            tall
              ? "-bottom-1.5 cursor-nwse-resize"
              : "top-1/2 -translate-y-1/2 cursor-ew-resize",
          )}
        />
      )}
    </div>
  );
}

/** Where a dragged or nudged section ends up. */
function movedSection(
  layout: Layout,
  key: SectionKey,
  mode: "move" | "resize",
  origin: Rect,
  dx: number,
  dy: number,
) {
  const page = PAGE_MM[layout.page.size];
  const spot =
    mode === "move"
      ? { ...moved(layout, origin, dx, dy), w: snap(origin.w) }
      : {
          x: snap(origin.x),
          y: snap(origin.y),
          w: clamp(snap(origin.w + dx), 15, page.width),
        };
  return placeSection(layout, key, spot);
}

/**
 * A box over every section. Sections have no position of their own in the
 * layout, so they are found where the page drew them.
 */
function SectionBoxes({
  layout,
  later,
  selection,
  onSelect,
  onStart,
  onChange,
  onNudge,
  onRemove,
}: {
  layout: Layout;
  /** On later pages sections can be picked, not dragged. */
  later: boolean;
  selection: Selection;
  onSelect: (selection: Selection) => void;
  onStart: () => void;
  onChange: (next: (layout: Layout) => Layout) => void;
  onNudge: (next: Layout) => void;
  onRemove: (selection: NonNullable<Selection>) => void;
}) {
  const anchor = useRef<HTMLDivElement>(null);
  const [rects, setRects] = useState<[SectionKey, Rect][]>([]);

  // After every render: the page may have been shrunk or flowed again.
  // Setting the same rectangles again is a no-op, so this settles.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const page = anchor.current?.closest(".rx-page");
    if (!anchor.current || !page) return;
    const origin = anchor.current.getBoundingClientRect();
    const pxPerMm =
      page.getBoundingClientRect().width / PAGE_MM[layout.page.size].width;
    const mm = (px: number) => Math.round((px / pxPerMm) * 10) / 10;
    const found: [SectionKey, Rect][] = [];
    for (const key of usedSections(layout)) {
      const parts = Array.from(
        page.querySelectorAll(`[data-section="${key}"]`),
        (part) => part.getBoundingClientRect(),
      );
      if (!parts.length) continue;
      const top = Math.min(...parts.map((p) => p.top));
      found.push([
        key,
        {
          x: mm(parts[0].left - origin.left),
          y: mm(top - origin.top),
          w: mm(parts[0].width),
          h: mm(Math.max(...parts.map((p) => p.bottom)) - top),
        },
      ]);
    }
    setRects((current) =>
      JSON.stringify(current) === JSON.stringify(found) ? current : found,
    );
  });

  return (
    <>
      <div ref={anchor} className="absolute top-0 left-0" />
      {rects.map(([key, rect]) => (
        <Box
          // By section, so a drag survives it leaving its column.
          key={key}
          rect={rect}
          label={findSection(layout, key)?.section.title || SECTION_TITLES[key]}
          selected={selection?.kind === "section" && selection.key === key}
          pageWidth={PAGE_MM[layout.page.size].width}
          onSelect={() => onSelect({ kind: "section", key })}
          onStart={onStart}
          onDrag={(mode, origin, dx, dy) => {
            if (later) return;
            onChange((current) =>
              movedSection(current, key, mode, origin, dx, dy),
            );
          }}
          onNudge={(dx, dy) => {
            if (!later) {
              onNudge(movedSection(layout, key, "move", rect, dx, dy));
            }
          }}
          onRemove={() => onRemove({ kind: "section", key })}
        />
      ))}
    </>
  );
}

/** The boxes drawn over one page, for `PrescriptionPages`. */
export function PageBoxes({
  layout,
  page,
  count,
  hasSignature,
  selection,
  onSelect,
  onStart,
  onChange,
  onNudge,
  onRemove,
}: {
  layout: Layout;
  page: number;
  count: number;
  hasSignature: boolean;
  selection: Selection;
  onSelect: (selection: Selection) => void;
  onStart: () => void;
  /** Applies to the layout as it is while dragging. */
  onChange: (next: (layout: Layout) => Layout) => void;
  onNudge: (next: Layout) => void;
  onRemove: (selection: NonNullable<Selection>) => void;
}) {
  const later = page > 0;

  const box = (target: Indexed, rect: Rect, label: string) => (
    <Box
      key={`${target.kind}-${target.index}`}
      rect={rect}
      label={label}
      tall={target.kind === "column"}
      selected={
        selection?.kind === target.kind && selection.index === target.index
      }
      pageWidth={PAGE_MM[layout.page.size].width}
      onSelect={() => onSelect(target)}
      onStart={onStart}
      onDrag={(mode, origin, dx, dy) =>
        onChange((current) =>
          applyDrag(current, target, later, mode, origin, dx, dy),
        )
      }
      onNudge={(dx, dy) =>
        onNudge(applyDrag(layout, target, later, "move", rect, dx, dy))
      }
      onRemove={() => onRemove(target)}
    />
  );

  return (
    <>
      {layout.columns.map((c, index) =>
        box(
          { kind: "column", index },
          {
            x: c.x,
            y: later ? layout.next.top : c.y,
            w: c.w,
            h: later ? layout.next.height : c.h,
          },
          `Column ${index + 1}`,
        ),
      )}
      <SectionBoxes
        layout={layout}
        later={later}
        selection={selection}
        onSelect={onSelect}
        onStart={onStart}
        onChange={onChange}
        onNudge={onNudge}
        onRemove={onRemove}
      />
      {layout.fields.map((f, index) => {
        const shown =
          f.pages === "every" ||
          (f.pages === "first" && page === 0) ||
          (f.pages === "last" && page === count - 1);
        return shown
          ? box(
              { kind: "field", index },
              {
                x: f.x,
                y: f.y,
                w: f.w,
                h: fieldHeight(f, hasSignature),
              },
              FIELD_LABELS[f.key],
            )
          : null;
      })}
    </>
  );
}
