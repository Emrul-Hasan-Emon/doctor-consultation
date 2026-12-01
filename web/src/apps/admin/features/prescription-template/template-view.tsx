"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Plus, Redo2, Undo2 } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { ErrorState } from "@/shared/ui/empty-state";
import { Field } from "@/shared/ui/field";
import { Select } from "@/shared/ui/input";
import { ConfirmDialog } from "@/shared/ui/modal";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { useToast } from "@/shared/ui/toast";
import { FormError } from "@/shared/forms/form-error";
import {
  ImageField,
  NO_CHANGE,
  type ImageChange,
} from "@/shared/forms/image-field";
import { chamberLabel } from "@/shared/lib/chamber";
import { cn } from "@/shared/lib/cn";
import { PrescriptionPages } from "@/shared/prescription/pages";
import {
  FIELD_LABELS,
  SECTION_TITLES,
  type FieldKey,
  type Layout,
  type SectionKey,
} from "@/shared/prescription/types";
import { api, errorMessage, uploadImage } from "@/apps/admin/lib/api";
import type {
  ChamberListItem,
  Doctor,
  Paginated,
} from "@/apps/admin/lib/types";
import { PageBoxes, type Selection } from "./canvas";
import { CopyDialog } from "./copy-dialog";
import { ColumnForm, FieldForm, PageForm, SectionForm } from "./layout-forms";
import {
  addSection,
  findSection,
  MAX_COLUMNS,
  removeSection,
  updateSection,
  usedSections,
} from "./sections";
import { sampleData } from "./sample";
import type { Loaded } from "./types";
import { useHistory } from "./use-history";

const SOURCE = {
  default: "Using the built-in design. Saving creates one for this scope.",
  doctor: "Using the doctor's design.",
  chamber: "Using this chamber's own design.",
};

/** The server may send the same design with its keys in another order. */
const canonical = (value: unknown) =>
  JSON.stringify(value, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)),
        )
      : v,
  );

const without = (layout: Layout, target: NonNullable<Selection>): Layout => {
  if (target.kind === "section") return removeSection(layout, target.key);
  return target.kind === "field"
    ? { ...layout, fields: layout.fields.filter((_, i) => i !== target.index) }
    : {
        ...layout,
        columns: layout.columns.filter((_, i) => i !== target.index),
      };
};

const idOf = (s: NonNullable<Selection>) =>
  s.kind === "section" ? s.key : `${s.kind}-${s.index}`;

/** Everything on the page, to add to it and to pick what is hard to click. */
function Items({
  layout,
  selection,
  onSelect,
  onAdd,
}: {
  layout: Layout;
  selection: Selection;
  onSelect: (selection: Selection) => void;
  onAdd: (layout: Layout, selection: Selection) => void;
}) {
  const used = usedSections(layout);
  const unused = (Object.keys(SECTION_TITLES) as SectionKey[]).filter(
    (key) => !used.has(key),
  );
  const chip = (target: NonNullable<Selection>, label: string) => (
    <button
      key={idOf(target)}
      type="button"
      aria-pressed={!!selection && idOf(selection) === idOf(target)}
      onClick={() => onSelect(target)}
      className={cn(
        "cursor-pointer rounded-md border border-zinc-200 px-2 py-1 text-xs hover:border-teal-600",
        "aria-pressed:border-teal-600 aria-pressed:bg-teal-50 aria-pressed:text-teal-900",
      )}
    >
      {label}
    </button>
  );

  return (
    <Card>
      <CardHeader
        title="On the page"
        description="Drag them on the page, or pick one here"
      />
      <CardBody className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {layout.columns.flatMap((c) =>
            c.sections.map((s) =>
              chip(
                { kind: "section", key: s.key },
                s.title || SECTION_TITLES[s.key],
              ),
            ),
          )}
          {/* A column of one is picked through its section. */}
          {layout.columns.map((c, index) =>
            c.sections.length === 1
              ? null
              : chip({ kind: "column", index }, `Column ${index + 1}`),
          )}
          {layout.fields.map((f, index) =>
            chip(
              { kind: "field", index },
              f.key === "text" && f.text ? f.text : FIELD_LABELS[f.key],
            ),
          )}
        </div>
        <div className="flex gap-2">
          <Select
            aria-label="Add an item"
            value=""
            disabled={layout.fields.length >= 60}
            onChange={(e) => {
              if (e.target.value.startsWith("section:")) {
                const section = e.target.value.slice(8) as SectionKey;
                onAdd(addSection(layout, section), {
                  kind: "section",
                  key: section,
                });
                return;
              }
              const key = e.target.value as FieldKey;
              onAdd(
                {
                  ...layout,
                  fields: [
                    ...layout.fields,
                    {
                      key,
                      x: 20,
                      y: 20,
                      w: 60,
                      fontSize: 10,
                      pages: "first",
                      ...(key === "text" ? { text: "Your text" } : {}),
                    },
                  ],
                },
                { kind: "field", index: layout.fields.length },
              );
            }}
          >
            <option value="">Add an item...</option>
            {Object.entries(FIELD_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
            {unused.length > 0 && (
              <optgroup label="Sections">
                {unused.map((key) => (
                  <option key={key} value={`section:${key}`}>
                    {SECTION_TITLES[key]}
                  </option>
                ))}
              </optgroup>
            )}
          </Select>
          <Button
            variant="secondary"
            className="shrink-0"
            disabled={layout.columns.length >= MAX_COLUMNS}
            onClick={() =>
              onAdd(
                {
                  ...layout,
                  columns: [
                    ...layout.columns,
                    {
                      x: 12,
                      y: 60,
                      w: 60,
                      h: 150,
                      fontSize: 10,
                      sections: [],
                    },
                  ],
                },
                { kind: "column", index: layout.columns.length },
              )
            }
          >
            <Plus className="size-4" aria-hidden />
            Column
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}

function Designer({
  doctor,
  chamberId,
  saved,
  onSaved,
  onReload,
  onDirty,
}: {
  doctor: Doctor;
  chamberId: number | null;
  /** What the server holds now. */
  saved: Loaded;
  onSaved: (next: Loaded) => void;
  /** Starts the editor again from what the server holds. */
  onReload: () => Promise<void>;
  onDirty: (dirty: boolean) => void;
}) {
  const toast = useToast();
  const path = `admin/prescription-template/${doctor.id}`;
  const query = chamberId ? `?chamberId=${chamberId}` : "";
  const history = useHistory<Layout>(saved.layout);
  const layout = history.value;
  const { undo, redo } = history;
  const [printBackground, setPrintBackground] = useState(saved.printBackground);
  const [selected, setSelected] = useState<Selection>(null);
  const [boxes, setBoxes] = useState(true);
  const [long, setLong] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [copying, setCopying] = useState(false);

  // Undo may take the selected item away.
  const found =
    selected?.kind === "section" ? findSection(layout, selected.key) : null;
  const selection =
    selected &&
    (selected.kind === "section"
      ? found
      : selected.index <
        (selected.kind === "field" ? layout.fields : layout.columns).length)
      ? selected
      : null;
  const field =
    selection?.kind === "field" ? layout.fields[selection.index] : null;
  const column =
    selection?.kind === "column" ? layout.columns[selection.index] : null;

  const dirty =
    printBackground !== saved.printBackground ||
    canonical(layout) !== canonical(saved.layout);
  const own = chamberId ? "chamber" : "doctor";

  useEffect(() => {
    onDirty(dirty);
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, onDirty]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest(
        "input, textarea, select",
      );
      if (typing || !(e.ctrlKey || e.metaKey)) return;
      const letter = e.key.toLowerCase();
      if (letter === "z" && !e.shiftKey) undo();
      else if (letter === "y" || (letter === "z" && e.shiftKey)) redo();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [undo, redo]);

  const remove = (target: NonNullable<Selection>) => {
    history.change(without(layout, target));
    setSelected(null);
  };

  const save = useMutation({
    mutationFn: () =>
      api<Loaded>(`${path}${query}`, {
        method: "PUT",
        body: { layout, printBackground },
      }),
    onSuccess: (next) => {
      onSaved(next);
      // The server's copy is what later changes are compared with.
      history.replace(() => next.layout);
      toast.success("Design saved");
    },
  });

  // A background is stored at once; unsaved positions stay on screen.
  const background = useMutation({
    mutationFn: ({
      page,
      change,
    }: {
      page: "first" | "next";
      change: ImageChange;
    }) => {
      const url = `${path}/background?page=${page}${
        chamberId ? `&chamberId=${chamberId}` : ""
      }`;
      return change.file
        ? uploadImage<Loaded>(url, change.file)
        : api<Loaded>(url, { method: "DELETE" });
    },
    onSuccess: (next) => {
      onSaved(next);
      toast.success("Background saved");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const removeDesign = useMutation({
    mutationFn: () => api<void>(`${path}${query}`, { method: "DELETE" }),
    onSuccess: async () => {
      await onReload();
      toast.success("Design removed");
    },
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => setRemoving(false),
  });

  const data = useMemo(
    () =>
      sampleData(
        {
          name: doctor.name,
          nameBN: doctor.nameBN ?? null,
          degrees: doctor.degrees.map((d) => d.name).join(", "),
          specialities: doctor.specialities.map((s) => s.name).join(", "),
          bmdc: doctor.bmdcCode ?? null,
          signatureUrl: doctor.signatureUrl ?? null,
        },
        long,
      ),
    [doctor, long],
  );
  const template = useMemo(
    () => ({ ...saved, layout, printBackground }),
    [saved, layout, printBackground],
  );

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
      <div className="order-2 space-y-4 xl:order-1">
        <Card>
          <CardBody>
            {found && selection ? (
              <SectionForm
                key={`section-${found.section.key}-${found.columnIndex}`}
                section={found.section}
                column={found.column}
                onChange={(next) => history.change(updateSection(layout, next))}
                onColumn={(next) =>
                  history.change({
                    ...layout,
                    columns: layout.columns.map((c, i) =>
                      i === found.columnIndex ? next : c,
                    ),
                  })
                }
                onRemove={() => remove(selection)}
              />
            ) : field && selection?.kind === "field" ? (
              <FieldForm
                // Half typed boxes must not pass to another item.
                key={`field-${selection.index}-${layout.fields.length}`}
                field={field}
                onChange={(next) =>
                  history.change({
                    ...layout,
                    fields: layout.fields.map((f, i) =>
                      i === selection.index ? next : f,
                    ),
                  })
                }
                onRemove={() => remove(selection)}
              />
            ) : column && selection?.kind === "column" ? (
              <ColumnForm
                key={`column-${selection.index}-${layout.columns.length}`}
                index={selection.index}
                column={column}
                used={
                  new Set(
                    layout.columns.flatMap((c) => c.sections.map((s) => s.key)),
                  )
                }
                onChange={(next) =>
                  history.change({
                    ...layout,
                    columns: layout.columns.map((c, i) =>
                      i === selection.index ? next : c,
                    ),
                  })
                }
                onRemove={() => remove(selection)}
              />
            ) : (
              <p className="text-sm text-zinc-500">
                Click something on the page to change it. Drag to move, pull the
                square to resize. Arrow keys move it by half a millimetre, with
                Shift by five.
              </p>
            )}
          </CardBody>
        </Card>
        <Items
          layout={layout}
          selection={selection}
          onSelect={setSelected}
          onAdd={(next, added) => {
            history.change(next);
            setSelected(added);
          }}
        />
        <Card>
          <CardHeader
            title="Background"
            description="The doctor's own pad as a flat image of the whole page"
          />
          <CardBody className="space-y-4">
            <ImageField
              label="First page"
              currentUrl={saved.backgroundUrl}
              value={NO_CHANGE}
              onChange={(change) =>
                background.mutate({ page: "first", change })
              }
            />
            <ImageField
              label="Later pages (optional)"
              currentUrl={saved.nextBackgroundUrl}
              value={NO_CHANGE}
              onChange={(change) => background.mutate({ page: "next", change })}
            />
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 size-4 accent-teal-600"
                checked={printBackground}
                onChange={(e) => setPrintBackground(e.target.checked)}
              />
              <span>
                Print the background
                <span className="block text-xs text-zinc-500">
                  Switch off for pre-printed paper.
                </span>
              </span>
            </label>
          </CardBody>
        </Card>
        <PageForm layout={layout} onChange={history.change} />
      </div>

      <div className="order-1 space-y-3 xl:sticky xl:top-20 xl:order-2">
        <p className="text-sm text-zinc-600">
          {SOURCE[saved.source]} Completed prescriptions keep the design they
          were completed with.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            loading={save.isPending}
            disabled={!dirty && saved.source === own}
            onClick={() => save.mutate()}
          >
            Save design
          </Button>
          <Button
            variant="secondary"
            aria-label="Undo"
            title="Undo (Ctrl+Z)"
            disabled={!history.canUndo}
            onClick={undo}
          >
            <Undo2 className="size-4" aria-hidden />
          </Button>
          <Button
            variant="secondary"
            aria-label="Redo"
            title="Redo (Ctrl+Y)"
            disabled={!history.canRedo}
            onClick={redo}
          >
            <Redo2 className="size-4" aria-hidden />
          </Button>
          <Button
            variant="secondary"
            disabled={!dirty}
            onClick={() => {
              history.reset(saved.layout);
              setPrintBackground(saved.printBackground);
            }}
          >
            Discard
          </Button>
          <Button
            variant="secondary"
            disabled={dirty}
            title={dirty ? "Save or discard your changes first" : undefined}
            onClick={() => setCopying(true)}
          >
            <Copy className="size-4" aria-hidden />
            Copy from
          </Button>
          {saved.source === own && (
            <Button variant="danger" onClick={() => setRemoving(true)}>
              Remove design
            </Button>
          )}
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              className="size-4 accent-teal-600"
              checked={boxes}
              onChange={(e) => setBoxes(e.target.checked)}
            />
            Show boxes
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              className="size-4 accent-teal-600"
              checked={long}
              onChange={(e) => setLong(e.target.checked)}
            />
            Preview a long prescription
          </label>
        </div>
        <FormError error={save.error} />
        <div
          className="max-h-[calc(100vh-15rem)] overflow-y-auto rounded-lg bg-zinc-200/60 p-3"
          onPointerDown={() => setSelected(null)}
        >
          <PrescriptionPages
            data={data}
            template={template}
            overlay={
              boxes
                ? (page, count) => (
                    <PageBoxes
                      layout={layout}
                      page={page}
                      count={count}
                      hasSignature={!!data.doctor.signatureUrl}
                      selection={selection}
                      onSelect={setSelected}
                      onStart={history.mark}
                      onChange={history.replace}
                      onNudge={history.change}
                      onRemove={remove}
                    />
                  )
                : undefined
            }
          />
        </div>
      </div>

      <ConfirmDialog
        open={removing}
        title="Remove design"
        danger
        confirmLabel="Remove"
        loading={removeDesign.isPending}
        message={
          chamberId
            ? "This chamber goes back to the doctor's design."
            : "The doctor goes back to the built-in design. Chambers with their own keep it."
        }
        onConfirm={() => removeDesign.mutate()}
        onClose={() => setRemoving(false)}
      />
      {copying && (
        <CopyDialog
          path={path}
          query={query}
          onClose={() => setCopying(false)}
          onCopied={(next) => {
            onSaved(next);
            history.reset(next.layout);
            setPrintBackground(next.printBackground);
            setSelected(null);
            setCopying(false);
            toast.success("Design copied");
          }}
        />
      )}
    </div>
  );
}

export function TemplateDesignView({ doctorId }: { doctorId: number }) {
  const queryClient = useQueryClient();
  const [chamberId, setChamberId] = useState<number | null>(null);
  // Starts the editor over after a design is removed.
  const [version, setVersion] = useState(0);
  const [dirty, setDirty] = useState(false);

  const doctor = useQuery({
    queryKey: ["doctor", doctorId],
    queryFn: () => api<Doctor>(`admin/doctor/${doctorId}`),
  });
  const chambers = useQuery({
    queryKey: ["chambers", "design", doctorId],
    queryFn: () =>
      api<Paginated<ChamberListItem>>("admin/chamber", {
        query: { doctorId, limit: 100 },
      }),
  });
  const key = ["prescription-template", doctorId, chamberId];
  const template = useQuery({
    queryKey: key,
    queryFn: () =>
      api<Loaded>(`admin/prescription-template/${doctorId}`, {
        query: { chamberId },
      }),
    // Never a copy from before: the editor starts from what it is given.
    gcTime: 0,
    refetchOnWindowFocus: false,
  });

  const error = doctor.error ?? template.error;
  const header = (
    <PageHeader
      title="Prescription design"
      description={doctor.data?.name}
      back={{ href: `/admin/doctors/${doctorId}`, label: "Doctor" }}
    />
  );
  if (error)
    return (
      <>
        {header}
        <ErrorState
          message={errorMessage(error)}
          onRetry={() => {
            void doctor.refetch();
            void template.refetch();
          }}
        />
      </>
    );

  return (
    <>
      {header}
      <Field
        label="Design for"
        className="mb-4 max-w-md"
        hint={dirty ? "Save or discard your changes to switch" : undefined}
      >
        <Select
          disabled={dirty}
          value={chamberId ?? ""}
          onChange={(e) => setChamberId(Number(e.target.value) || null)}
        >
          <option value="">All chambers without their own</option>
          {chambers.data?.items.map((c) => (
            <option key={c.id} value={c.id}>
              {chamberLabel(c)}
              {c.hospital ? `, ${c.hospital.name}` : ""}
            </option>
          ))}
        </Select>
      </Field>
      {!doctor.data || !template.data ? (
        <Spinner />
      ) : (
        <Designer
          key={`${chamberId}-${version}`}
          doctor={doctor.data}
          chamberId={chamberId}
          saved={template.data}
          onSaved={(next) => queryClient.setQueryData(key, next)}
          onReload={async () => {
            await template.refetch();
            setVersion((v) => v + 1);
          }}
          onDirty={setDirty}
        />
      )}
    </>
  );
}
