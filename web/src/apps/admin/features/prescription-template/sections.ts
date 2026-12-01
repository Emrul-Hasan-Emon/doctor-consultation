/*
 * A section lives in a column. Alone in one it behaves like any placed item;
 * with others it stacks under them and moves up when they are empty.
 */
import {
  PAGE_MM,
  type Layout,
  type LayoutColumn,
  type LayoutSection,
  type SectionKey,
} from "@/shared/prescription/types";

export const MAX_COLUMNS = 12;

export function findSection(layout: Layout, key: SectionKey) {
  for (const [columnIndex, column] of layout.columns.entries()) {
    const section = column.sections.find((s) => s.key === key);
    if (section) return { column, columnIndex, section };
  }
  return null;
}

export const usedSections = (layout: Layout) =>
  new Set(layout.columns.flatMap((c) => c.sections.map((s) => s.key)));

const withColumn = (
  layout: Layout,
  index: number,
  column: LayoutColumn,
): Layout => ({
  ...layout,
  columns: layout.columns.map((c, i) => (i === index ? column : c)),
});

export function updateSection(layout: Layout, next: LayoutSection): Layout {
  const found = findSection(layout, next.key);
  if (!found) return layout;
  return withColumn(layout, found.columnIndex, {
    ...found.column,
    sections: found.column.sections.map((s) => (s.key === next.key ? next : s)),
  });
}

/** A column that held nothing else goes with it. */
export function removeSection(layout: Layout, key: SectionKey): Layout {
  const found = findSection(layout, key);
  if (!found) return layout;
  const sections = found.column.sections.filter((s) => s.key !== key);
  return sections.length
    ? withColumn(layout, found.columnIndex, { ...found.column, sections })
    : {
        ...layout,
        columns: layout.columns.filter((_, i) => i !== found.columnIndex),
      };
}

/**
 * Puts a section at a spot of its own. One that shares a column is taken out
 * of it; the new column goes last, so the others keep their numbers.
 */
export function placeSection(
  layout: Layout,
  key: SectionKey,
  spot: { x: number; y: number; w: number },
): Layout {
  const found = findSection(layout, key);
  if (!found) return layout;
  const { column, columnIndex, section } = found;
  if (column.sections.length === 1) {
    return withColumn(layout, columnIndex, { ...column, ...spot });
  }
  if (layout.columns.length >= MAX_COLUMNS) return layout;
  const page = PAGE_MM[layout.page.size];
  // Down to where its old column ended, without leaving the paper.
  const h = Math.max(
    20,
    Math.min(page.height - spot.y, Math.max(40, column.y + column.h - spot.y)),
  );
  const rest = removeSection(layout, key);
  return {
    ...rest,
    columns: [
      ...rest.columns,
      { ...column, ...spot, h: Math.round(h * 2) / 2, sections: [section] },
    ],
  };
}

export function addSection(layout: Layout, key: SectionKey): Layout {
  if (layout.columns.length >= MAX_COLUMNS) return layout;
  return {
    ...layout,
    columns: [
      ...layout.columns,
      { x: 20, y: 70, w: 60, h: 100, fontSize: 10, sections: [{ key }] },
    ],
  };
}
