"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { Field } from "@/shared/ui/field";
import { Input, Select } from "@/shared/ui/input";
import {
  FIELD_LABELS,
  FONTS,
  PAGE_MM,
  SECTION_TITLES,
  type FontKey,
  type Layout,
  type LayoutColumn,
  type LayoutField,
  type LayoutSection,
  type PageSize,
  type SectionKey,
} from "@/shared/prescription/types";

type Change = (layout: Layout) => void;

/**
 * A number that may be half typed: the layout only changes once what is in the
 * box is a number inside the limits the API accepts.
 */
export function NumberInput({
  label,
  value,
  onChange,
  min = 0,
  max = 420,
  step = 0.5,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  const [typed, setTyped] = useState<string | null>(null);
  return (
    <Input
      type="number"
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={typed ?? value}
      onChange={(e) => {
        setTyped(e.target.value);
        const n = Number(e.target.value);
        if (e.target.value !== "" && n >= min && n <= max) {
          // The API takes one or two decimals.
          onChange(Math.round(n * 10) / 10);
        }
      }}
      onBlur={() => setTyped(null)}
    />
  );
}

function FontSelect({
  value,
  onChange,
}: {
  value: FontKey | undefined;
  onChange: (value: FontKey | undefined) => void;
}) {
  return (
    <Field label="Typeface">
      <Select
        value={value ?? ""}
        onChange={(e) => onChange((e.target.value as FontKey) || undefined)}
      >
        <option value="">As the page</option>
        {Object.entries(FONTS).map(([key, font]) => (
          <option key={key} value={key}>
            {font.label}
          </option>
        ))}
      </Select>
    </Field>
  );
}

/** A colour that can also be left as usual. */
function ColourInput({
  label,
  value,
  usual,
  onChange,
}: {
  label: string;
  value: string | undefined;
  /** Shown while none is chosen. */
  usual: string;
  onChange: (value: string | undefined) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <Field label={label}>
        <Input
          type="color"
          value={value ?? usual}
          onChange={(e) => onChange(e.target.value)}
        />
      </Field>
      {value && (
        <button
          type="button"
          onClick={() => onChange(undefined)}
          className="cursor-pointer self-start text-xs text-teal-700 hover:underline"
        >
          Use the usual
        </button>
      )}
    </div>
  );
}

/** Moves everything in proportion when the paper size changes. */
export function resize(layout: Layout, size: PageSize): Layout {
  const ratio = PAGE_MM[size].width / PAGE_MM[layout.page.size].width;
  const mm = (n: number) => Math.round(n * ratio * 10) / 10;
  const pt = (n: number) => Math.max(5, Math.round(n * ratio * 10) / 10);
  return {
    page: { ...layout.page, size },
    next: {
      top: mm(layout.next.top),
      height: Math.max(20, mm(layout.next.height)),
    },
    fields: layout.fields.map((f) => ({
      ...f,
      x: mm(f.x),
      y: mm(f.y),
      w: Math.max(1, mm(f.w)),
      fontSize: pt(f.fontSize),
    })),
    columns: layout.columns.map((c) => ({
      ...c,
      x: mm(c.x),
      y: mm(c.y),
      w: Math.max(15, mm(c.w)),
      h: Math.max(20, mm(c.h)),
      fontSize: pt(c.fontSize),
    })),
  };
}

export function PageForm({
  layout,
  onChange,
}: {
  layout: Layout;
  onChange: Change;
}) {
  const page = (values: Partial<Layout["page"]>) =>
    onChange({ ...layout, page: { ...layout.page, ...values } });
  const next = (values: Partial<Layout["next"]>) =>
    onChange({ ...layout, next: { ...layout.next, ...values } });

  return (
    <Card>
      <CardHeader title="Paper" description="All lengths are in millimetres" />
      <CardBody className="grid gap-3 sm:grid-cols-3">
        <Field label="Size">
          <Select
            value={layout.page.size}
            onChange={(e) =>
              onChange(resize(layout, e.target.value as PageSize))
            }
          >
            {Object.keys(PAGE_MM).map((size) => (
              <option key={size}>{size}</option>
            ))}
          </Select>
        </Field>
        <Field label="Printer shift right" hint="Negative moves left">
          <NumberInput
            label="Printer shift right"
            value={layout.page.offsetX}
            onChange={(offsetX) => page({ offsetX })}
            min={-30}
            max={30}
          />
        </Field>
        <Field label="Printer shift down" hint="Negative moves up">
          <NumberInput
            label="Printer shift down"
            value={layout.page.offsetY}
            onChange={(offsetY) => page({ offsetY })}
            min={-30}
            max={30}
          />
        </Field>
        <Field label="Later pages: text starts at">
          <NumberInput
            label="Later pages start"
            value={layout.next.top}
            onChange={(top) => next({ top })}
          />
        </Field>
        <Field label="Later pages: text height">
          <NumberInput
            label="Later pages height"
            value={layout.next.height}
            onChange={(height) => next({ height })}
            min={20}
          />
        </Field>
      </CardBody>
    </Card>
  );
}

export function ColumnForm({
  index,
  column,
  used,
  onChange,
  onRemove,
}: {
  index: number;
  column: LayoutColumn;
  /** Sections already placed in some column. */
  used: Set<SectionKey>;
  onChange: (column: LayoutColumn) => void;
  onRemove: () => void;
}) {
  const name = `Column ${index + 1}`;
  const move = (from: number, by: number) => {
    const sections = [...column.sections];
    const [moved] = sections.splice(from, 1);
    sections.splice(from + by, 0, moved);
    onChange({ ...column, sections });
  };
  const free = (Object.keys(SECTION_TITLES) as SectionKey[]).filter(
    (key) => !used.has(key),
  );

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-bold">{name}</h3>
        <Button size="sm" variant="ghost" onClick={onRemove}>
          Remove column
        </Button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            ["x", "Left", 0],
            ["y", "Top", 0],
            ["w", "Width", 15],
            ["h", "Height", 20],
            ["fontSize", "Font", 5],
          ] as const
        ).map(([key, label, min]) => (
          <Field key={key} label={label}>
            <NumberInput
              label={`${name} ${label}`}
              value={column[key]}
              min={min}
              max={key === "fontSize" ? 48 : 420}
              onChange={(value) => onChange({ ...column, [key]: value })}
            />
          </Field>
        ))}
        <FontSelect
          value={column.font}
          onChange={(font) => onChange({ ...column, font })}
        />
        <ColourInput
          label="Text colour"
          value={column.color}
          usual="#27272a"
          onChange={(color) => onChange({ ...column, color })}
        />
        <ColourInput
          label="Heading colour"
          value={column.headingColor}
          usual="#71717a"
          onChange={(headingColor) => onChange({ ...column, headingColor })}
        />
      </div>
      <ul className="mt-3 space-y-1.5">
        {column.sections.map((section, i) => (
          <li key={section.key} className="flex items-center gap-2">
            <span className="w-24 shrink-0 text-xs font-semibold">
              {SECTION_TITLES[section.key]}
            </span>
            <Input
              aria-label={`${SECTION_TITLES[section.key]} heading`}
              placeholder="Heading as usual"
              maxLength={100}
              value={section.title ?? ""}
              onChange={(e) =>
                onChange({
                  ...column,
                  sections: column.sections.map((s, n) =>
                    n === i ? { ...s, title: e.target.value || undefined } : s,
                  ),
                })
              }
            />
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Move ${SECTION_TITLES[section.key]} up`}
              disabled={i === 0}
              onClick={() => move(i, -1)}
            >
              <ArrowUp className="size-4" aria-hidden />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Move ${SECTION_TITLES[section.key]} down`}
              disabled={i === column.sections.length - 1}
              onClick={() => move(i, 1)}
            >
              <ArrowDown className="size-4" aria-hidden />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Remove ${SECTION_TITLES[section.key]}`}
              onClick={() =>
                onChange({
                  ...column,
                  sections: column.sections.filter((_, n) => n !== i),
                })
              }
            >
              <Trash2 className="size-4 text-red-600" aria-hidden />
            </Button>
          </li>
        ))}
      </ul>
      {free.length > 0 && (
        <Select
          aria-label={`Add a section to ${name}`}
          className="mt-2"
          value=""
          onChange={(e) =>
            onChange({
              ...column,
              sections: [
                ...column.sections,
                { key: e.target.value as SectionKey },
              ],
            })
          }
        >
          <option value="">Add a section...</option>
          {free.map((key) => (
            <option key={key} value={key}>
              {SECTION_TITLES[key]}
            </option>
          ))}
        </Select>
      )}
    </div>
  );
}

export function SectionForm({
  section,
  column,
  onChange,
  onColumn,
  onRemove,
}: {
  section: LayoutSection;
  /** The column it is in. */
  column: LayoutColumn;
  onChange: (section: LayoutSection) => void;
  onColumn: (column: LayoutColumn) => void;
  onRemove: () => void;
}) {
  const name = SECTION_TITLES[section.key];
  const set = (values: Partial<LayoutSection>) =>
    onChange({ ...section, ...values });
  const alone = column.sections.length === 1;

  return (
    <div>
      <h3 className="mb-2 text-sm font-bold">{name}</h3>
      <div className="grid grid-cols-3 gap-2">
        <Field label="Heading" className="col-span-3">
          <Input
            maxLength={100}
            placeholder={name}
            disabled={section.hideTitle}
            value={section.title ?? ""}
            onChange={(e) => set({ title: e.target.value || undefined })}
          />
        </Field>
        <label className="col-span-3 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-teal-600"
            checked={!section.hideTitle}
            onChange={(e) => set({ hideTitle: !e.target.checked || undefined })}
          />
          Show the heading
        </label>
        <Field label="Font">
          <NumberInput
            label={`${name} Font`}
            value={section.fontSize ?? column.fontSize}
            min={5}
            max={48}
            onChange={(fontSize) => set({ fontSize })}
          />
        </Field>
        <FontSelect value={section.font} onChange={(font) => set({ font })} />
        <div />
        <ColourInput
          label="Text colour"
          value={section.color}
          usual={column.color ?? "#27272a"}
          onChange={(color) => set({ color })}
        />
        <ColourInput
          label="Heading colour"
          value={section.headingColor}
          usual={column.headingColor ?? "#71717a"}
          onChange={(headingColor) => set({ headingColor })}
        />
        <div />
        {alone &&
          (
            [
              ["x", "Left", 0],
              ["y", "Top", 0],
              ["w", "Width", 15],
              ["h", "Height", 20],
            ] as const
          ).map(([key, label, min]) => (
            <Field key={key} label={label}>
              <NumberInput
                label={`${name} ${label}`}
                value={column[key]}
                min={min}
                onChange={(value) => onColumn({ ...column, [key]: value })}
              />
            </Field>
          ))}
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        {alone
          ? "It has a spot of its own."
          : "It stacks with other sections and moves up when they are empty. Drag it to give it a spot of its own."}
      </p>
      <Button size="sm" variant="ghost" className="mt-2" onClick={onRemove}>
        <Trash2 className="size-4 text-red-600" aria-hidden />
        Remove
      </Button>
    </div>
  );
}

export function FieldForm({
  field,
  onChange,
  onRemove,
}: {
  field: LayoutField;
  onChange: (field: LayoutField) => void;
  onRemove: () => void;
}) {
  const name = FIELD_LABELS[field.key];
  const set = (values: Partial<LayoutField>) =>
    onChange({ ...field, ...values });

  return (
    <div>
      <h3 className="mb-2 text-sm font-bold">{name}</h3>
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            ["x", "Left", 0, 420],
            ["y", "Top", 0, 420],
            ["w", "Width", 1, 420],
            ["fontSize", "Font", 5, 48],
          ] as const
        ).map(([key, label, min, max]) => (
          <Field key={key} label={label}>
            <NumberInput
              label={`${name} ${label}`}
              value={field[key]}
              min={min}
              max={max}
              onChange={(value) => set({ [key]: value })}
            />
          </Field>
        ))}
        <Field label="On pages">
          <Select
            value={field.pages}
            onChange={(e) =>
              set({ pages: e.target.value as LayoutField["pages"] })
            }
          >
            <option value="first">First</option>
            <option value="every">Every</option>
            <option value="last">Last</option>
          </Select>
        </Field>
        <Field label="Align">
          <Select
            value={field.align ?? "left"}
            onChange={(e) =>
              set({ align: e.target.value as LayoutField["align"] })
            }
          >
            <option value="left">Left</option>
            <option value="center">Centre</option>
            <option value="right">Right</option>
          </Select>
        </Field>
        <FontSelect value={field.font} onChange={(font) => set({ font })} />
        <ColourInput
          label="Colour"
          value={field.color}
          usual="#27272a"
          onChange={(color) => set({ color })}
        />
        <label className="flex items-center gap-2 self-end pb-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-teal-600"
            checked={!!field.bold}
            onChange={(e) => set({ bold: e.target.checked })}
          />
          Bold
        </label>
        {field.key !== "line" && field.key !== "signature" && (
          <Field
            label={field.key === "text" ? "Words" : "Label before it"}
            className="col-span-3"
          >
            <Input
              maxLength={500}
              value={field.text ?? ""}
              onChange={(e) => set({ text: e.target.value || undefined })}
            />
          </Field>
        )}
      </div>
      <Button size="sm" variant="ghost" className="mt-2" onClick={onRemove}>
        <Trash2 className="size-4 text-red-600" aria-hidden />
        Remove
      </Button>
    </div>
  );
}
