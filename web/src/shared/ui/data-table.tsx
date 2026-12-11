import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { EmptyState, ErrorState } from "./empty-state";
import { Spinner } from "./spinner";
import { T, useT } from "@/shared/i18n/translate";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

interface Props<T> {
  columns: Column<T>[];
  rows: T[] | undefined;
  rowKey: (row: T) => string | number;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  empty?: { title: string; description?: string; action?: ReactNode };
  onRowClick?: (row: T) => void;
  /** Adds a checkbox column. The keys are those of `rowKey`. */
  selection?: {
    selected: ReadonlySet<string | number>;
    onChange: (next: Set<string | number>) => void;
  };
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading,
  error,
  onRetry,
  empty,
  onRowClick,
  selection,
}: Props<T>) {
  const t = useT();
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (loading && !rows) return <Spinner />;
  if (!rows?.length)
    return (
      <EmptyState
        title={empty?.title ?? "Nothing here yet"}
        description={empty?.description}
        action={empty?.action}
      />
    );

  return (
    <div className={cn("overflow-x-auto", loading && "opacity-60")}>
      <table className="w-full text-left text-sm tabular-nums">
        <thead className="border-b border-zinc-100 bg-zinc-50/70 text-[11px] uppercase tracking-wider text-zinc-500">
          <tr>
            {selection && (
              <th scope="col" className="w-10 py-3 pl-5">
                <input
                  type="checkbox"
                  aria-label={t("Select all on this page")}
                  className="size-4 cursor-pointer accent-teal-600"
                  checked={rows.every((r) => selection.selected.has(rowKey(r)))}
                  onChange={(e) => {
                    const next = new Set(selection.selected);
                    for (const r of rows) {
                      if (e.target.checked) next.add(rowKey(r));
                      else next.delete(rowKey(r));
                    }
                    selection.onChange(next);
                  }}
                />
              </th>
            )}
            {columns.map((c) => (
              <th
                key={c.header}
                scope="col"
                className={cn(
                  "whitespace-nowrap px-5 py-3 font-bold",
                  c.className,
                )}
              >
                <T>{c.header}</T>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                onRowClick &&
                  "cursor-pointer transition-colors hover:bg-teal-50/40",
              )}
            >
              {selection && (
                <td
                  className="w-10 py-3.5 pl-5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="checkbox"
                    aria-label={t("Select row")}
                    className="size-4 cursor-pointer accent-teal-600"
                    checked={selection.selected.has(rowKey(row))}
                    onChange={(e) => {
                      const next = new Set(selection.selected);
                      if (e.target.checked) next.add(rowKey(row));
                      else next.delete(rowKey(row));
                      selection.onChange(next);
                    }}
                  />
                </td>
              )}
              {columns.map((c) => (
                <td
                  key={c.header}
                  className={cn(
                    "px-5 py-3.5 align-middle text-zinc-700",
                    c.className,
                  )}
                >
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
