"use client";

import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { columnBlocks, FieldContent } from "./blocks";
import { paginate } from "./paginate";
import {
  FONTS,
  PAGE_MM,
  type FontKey,
  type SheetData,
  type TemplateView,
} from "./types";

const PX_PER_MM = 96 / 25.4;

/** Only the pages are printed, at their real size. */
const printStyle = (size: string) => `
  .rx-page { zoom: var(--rx-zoom); }
  @media print {
    @page { size: ${size}; margin: 0; }
    main { padding: 0 !important; margin: 0 !important; max-width: none !important; }
    .min-h-screen { min-height: 0 !important; }
    .rx-pages { gap: 0 !important; }
    .rx-page { zoom: 1; box-shadow: none !important; break-after: page; }
    .rx-page:last-child { break-after: auto; }
    .rx-page { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
`;

const font = (points: number, family?: FontKey): CSSProperties => ({
  fontSize: `${points}pt`,
  lineHeight: 1.35,
  fontFamily: family && FONTS[family].css,
});

const columnStyle = (column: {
  fontSize: number;
  font?: FontKey;
  color?: string;
}): CSSProperties => ({
  ...font(column.fontSize, column.font),
  color: column.color,
});

/**
 * A prescription drawn with a design, as many pages as it needs. The same
 * component serves the preview and the printed page.
 */
export function PrescriptionPages({
  data,
  template,
  overlay,
}: {
  data: SheetData;
  template: TemplateView;
  /** Drawn over a page on screen only, in the same millimetres. */
  overlay?: (page: number, count: number) => ReactNode;
}) {
  const { layout, printBackground } = template;
  const size = PAGE_MM[layout.page.size];
  const blocks = useMemo(
    () => layout.columns.map((column) => columnBlocks(column, data)),
    [layout.columns, data],
  );

  // Blocks are laid out out of sight first, to learn their heights.
  const measure = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<number[][][]>([]);
  useLayoutEffect(() => {
    const run = () => {
      const columns = measure.current?.children;
      if (!columns) return;
      setPages(
        layout.columns.map((column, c) =>
          paginate(
            Array.from(
              columns[c]?.children ?? [],
              (block) => block.getBoundingClientRect().height,
            ),
            column.h * PX_PER_MM,
            layout.next.height * PX_PER_MM,
          ),
        ),
      );
    };
    run();
    // Line breaks change when a web font arrives.
    let current = true;
    void document.fonts?.ready.then(() => current && run());
    return () => {
      current = false;
    };
  }, [blocks, layout]);

  // Shrinks the page to the width of the screen; printing ignores it.
  const holder = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  useLayoutEffect(() => {
    const element = holder.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      if (width) setZoom(Math.min(1, width / (size.width * PX_PER_MM)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [size.width]);

  const count = Math.max(1, ...pages.map((p) => p.length));

  return (
    <div ref={holder} className="w-full text-zinc-800">
      <style>{printStyle(layout.page.size)}</style>

      <div
        ref={measure}
        aria-hidden
        className="invisible fixed top-0 -left-[9999px] print:hidden"
      >
        {layout.columns.map((column, c) => (
          <div
            key={c}
            style={{ width: `${column.w}mm`, ...columnStyle(column) }}
          >
            {blocks[c]}
          </div>
        ))}
      </div>

      <div
        className="rx-pages flex flex-col items-center gap-4"
        style={{ "--rx-zoom": zoom } as CSSProperties}
      >
        {Array.from({ length: count }, (_, page) => {
          const background =
            page === 0 ? template.backgroundUrl : template.nextBackgroundUrl;
          return (
            <section
              key={page}
              aria-label={`Page ${page + 1} of ${count}`}
              className="rx-page relative shrink-0 overflow-hidden bg-white shadow-md"
              style={{
                width: `${size.width}mm`,
                // A hair short of the paper, or rounding adds a blank sheet.
                height: `${size.height - 0.5}mm`,
              }}
            >
              {background && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={background}
                  alt=""
                  className={
                    printBackground
                      ? "absolute top-0 left-0"
                      : "absolute top-0 left-0 print:hidden"
                  }
                  style={{
                    width: `${size.width}mm`,
                    height: `${size.height}mm`,
                  }}
                />
              )}

              <div
                className="absolute inset-0"
                style={{
                  transform: `translate(${layout.page.offsetX}mm, ${layout.page.offsetY}mm)`,
                }}
              >
                {layout.fields.map((field, i) => {
                  const shown =
                    field.pages === "every" ||
                    (field.pages === "first" && page === 0) ||
                    (field.pages === "last" && page === count - 1);
                  return shown ? (
                    <div
                      key={i}
                      className="absolute break-words"
                      style={{
                        left: `${field.x}mm`,
                        top: `${field.y}mm`,
                        width: `${field.w}mm`,
                        textAlign: field.align ?? "left",
                        fontWeight: field.bold ? 700 : undefined,
                        color: field.color,
                        ...font(field.fontSize, field.font),
                      }}
                    >
                      <FieldContent field={field} data={data} />
                    </div>
                  ) : null;
                })}

                {layout.columns.map((column, c) => (
                  <div
                    key={c}
                    className="absolute"
                    style={{
                      left: `${column.x}mm`,
                      top: `${page === 0 ? column.y : layout.next.top}mm`,
                      width: `${column.w}mm`,
                      ...columnStyle(column),
                    }}
                  >
                    {pages[c]?.[page]?.map((index) => blocks[c][index])}
                  </div>
                ))}
              </div>

              {overlay && (
                <div
                  className="absolute inset-0 print:hidden"
                  style={{
                    transform: `translate(${layout.page.offsetX}mm, ${layout.page.offsetY}mm)`,
                  }}
                >
                  {overlay(page, count)}
                </div>
              )}

              {data.draft && (
                <p className="absolute inset-x-0 top-1/2 -rotate-30 text-center text-5xl font-bold tracking-widest text-amber-600/25 uppercase">
                  Draft, not valid
                </p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
