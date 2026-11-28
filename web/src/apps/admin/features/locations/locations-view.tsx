"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  EMPTY_GEO,
  geoId,
  GeoFields,
  toGeoValue,
  type GeoValue,
} from "@/apps/admin/components/geo-fields";
import { BilingualRow } from "@/shared/forms/bilingual-fields";
import { FormError } from "@/shared/forms/form-error";
import { ActiveBadge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { Field } from "@/shared/ui/field";
import { Input, Select } from "@/shared/ui/input";
import { ConfirmDialog, Modal } from "@/shared/ui/modal";
import { PageHeader } from "@/shared/ui/page-header";
import { Pagination } from "@/shared/ui/pagination";
import { SearchInput } from "@/shared/ui/search-input";
import { Tabs } from "@/shared/ui/tabs";
import { useToast } from "@/shared/ui/toast";
import { api, errorMessage } from "@/apps/admin/lib/api";
import { bilingual } from "@/shared/lib/format";
import { useListParams } from "@/shared/lib/use-list-params";
import type { GeoItem, GeoLevel, Paginated } from "@/apps/admin/lib/types";

const LEVELS: {
  key: GeoLevel;
  tab: string;
  one: string;
  /** Number of levels above this one. */
  depth: 0 | 1 | 2 | 3;
}[] = [
  { key: "division", tab: "Divisions", one: "division", depth: 0 },
  { key: "district", tab: "Districts", one: "district", depth: 1 },
  { key: "area", tab: "Areas", one: "area", depth: 2 },
  { key: "sub-area", tab: "Sub areas", one: "sub area", depth: 3 },
];

const PARENTS = ["divisionId", "districtId", "areaId"] as const;
const PARENT_NAMES = ["division", "district", "area"] as const;

function GeoForm({
  level,
  item,
  onDone,
}: {
  level: (typeof LEVELS)[number];
  item: GeoItem | null;
  onDone: () => void;
}) {
  const qc = useQueryClient();
  const toast = useToast();
  const [name, setName] = useState(item?.name ?? "");
  const [nameBN, setNameBN] = useState(item?.nameBN ?? "");
  const [isActive, setActive] = useState(item?.isActive ?? true);
  const [geo, setGeo] = useState<GeoValue>(item ? toGeoValue(item) : EMPTY_GEO);
  const [touched, setTouched] = useState(false);

  const parentKey = level.depth ? PARENTS[level.depth - 1] : null;
  const parentMissing = !!parentKey && !geo[parentKey];

  const save = useMutation({
    mutationFn: () => {
      const body = {
        name: name.trim(),
        nameBN: nameBN.trim() || null,
        isActive,
        // Only the direct parent is sent; the API fills in the rest.
        ...(parentKey ? { [parentKey]: geoId(geo[parentKey]) } : {}),
      };
      return item
        ? api(`admin/geo/${level.key}/${item.id}`, { method: "PATCH", body })
        : api(`admin/geo/${level.key}`, { method: "POST", body });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["geo"] });
      toast.success(item ? "Saved" : "Created");
      onDone();
    },
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (name.trim() && !parentMissing) save.mutate();
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      {level.depth > 0 && (
        <GeoFields
          value={geo}
          onChange={setGeo}
          depth={level.depth as 1 | 2 | 3}
          required={level.depth}
          saved={{
            divisionId: item?.division,
            districtId: item?.district,
            areaId: item?.area,
          }}
          errors={
            touched && parentMissing && parentKey
              ? { [parentKey]: "Required" }
              : undefined
          }
        />
      )}
      <BilingualRow
        en={
          <Field
            label="Name"
            required
            error={touched && !name.trim() ? "Name is required" : undefined}
          >
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
        }
        bn={
          <Field label="Name (Bangla)">
            <Input
              lang="bn"
              value={nameBN}
              onChange={(e) => setNameBN(e.target.value)}
            />
          </Field>
        }
      />
      <label className="flex items-center gap-2 text-sm text-zinc-700">
        <input
          type="checkbox"
          className="size-4 accent-teal-600"
          checked={isActive}
          onChange={(e) => setActive(e.target.checked)}
        />
        Active (offered in address pickers)
      </label>
      <FormError error={save.error} />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onDone} disabled={save.isPending}>
          Cancel
        </Button>
        <Button type="submit" loading={save.isPending}>
          {item ? "Save changes" : "Create"}
        </Button>
      </div>
    </form>
  );
}

export function LocationsView() {
  const p = useListParams();
  const qc = useQueryClient();
  const toast = useToast();
  const level = LEVELS.find((l) => l.key === p.get("level")) ?? LEVELS[0];
  const search = p.get("search");
  const isActive = p.get("isActive");
  const filter = toGeoValue({
    divisionId: Number(p.get("divisionId")) || null,
    districtId: Number(p.get("districtId")) || null,
    areaId: Number(p.get("areaId")) || null,
  });

  const [editing, setEditing] = useState<GeoItem | "new" | null>(null);
  const [deleting, setDeleting] = useState<GeoItem | null>(null);

  const params = {
    page: p.page,
    limit: 20,
    search,
    isActive,
    ...Object.fromEntries(
      PARENTS.slice(0, level.depth).map((k) => [k, filter[k]]),
    ),
  };
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["geo", "list", level.key, params],
    queryFn: () =>
      api<Paginated<GeoItem>>(`admin/geo/${level.key}`, { query: params }),
  });

  const remove = useMutation({
    mutationFn: (item: GeoItem) =>
      api(`admin/geo/${level.key}/${item.id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["geo"] });
      toast.success("Deleted");
      setDeleting(null);
    },
  });

  const columns: Column<GeoItem>[] = [
    {
      header: "Name",
      cell: (g) => (
        <span>
          <span className="block font-semibold text-zinc-900">{g.name}</span>
          {g.nameBN && (
            <span className="block text-xs text-zinc-500">{g.nameBN}</span>
          )}
        </span>
      ),
    },
    ...PARENT_NAMES.slice(0, level.depth).map((key) => ({
      header: key[0].toUpperCase() + key.slice(1),
      cell: (g: GeoItem) => bilingual(g[key]?.name, g[key]?.nameBN),
    })),
    { header: "Status", cell: (g) => <ActiveBadge active={g.isActive} /> },
    {
      header: "",
      className: "text-right",
      cell: (g) => (
        <span className="flex justify-end gap-1">
          <Button
            size="sm"
            variant="ghost"
            aria-label={`Edit ${g.name}`}
            onClick={() => setEditing(g)}
          >
            <Pencil className="size-4" aria-hidden />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            aria-label={`Delete ${g.name}`}
            onClick={() => {
              remove.reset();
              setDeleting(g);
            }}
          >
            <Trash2 className="size-4 text-red-600" aria-hidden />
          </Button>
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Locations"
        description="Divisions, districts, areas and sub areas used in addresses"
        actions={
          <Button onClick={() => setEditing("new")}>
            <Plus className="size-4" aria-hidden />
            New {level.one}
          </Button>
        }
      />
      <Tabs
        active={level.key}
        onChange={(key) =>
          p.set({
            level: key,
            search: null,
            divisionId: null,
            districtId: null,
            areaId: null,
          })
        }
        items={LEVELS.map((l) => ({ key: l.key, label: l.tab }))}
      />
      <Card>
        <div className="flex flex-col gap-3 border-b border-zinc-200 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <SearchInput
              value={search}
              onChange={(v) => p.set({ search: v })}
              placeholder={`Search ${level.tab.toLowerCase()}`}
            />
            <Select
              aria-label="Status"
              className="w-36"
              value={isActive}
              onChange={(e) => p.set({ isActive: e.target.value })}
            >
              <option value="">All statuses</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </Select>
          </div>
          {level.depth > 0 && (
            <div className="max-w-2xl">
              <GeoFields
                depth={level.depth as 1 | 2 | 3}
                value={filter}
                onChange={(v) =>
                  p.set({
                    divisionId: v.divisionId,
                    districtId: v.districtId,
                    areaId: v.areaId,
                  })
                }
              />
            </div>
          )}
        </div>
        <DataTable
          columns={columns}
          rows={data?.items}
          rowKey={(g) => g.id}
          loading={isLoading || isFetching}
          error={error ? errorMessage(error) : null}
          onRetry={() => refetch()}
          empty={{
            title: `No ${level.tab.toLowerCase()} found`,
            description: "Change the filters or add one.",
          }}
        />
        {data && (
          <Pagination meta={data.meta} onPage={(page) => p.set({ page })} />
        )}
      </Card>

      <Modal
        open={editing !== null}
        title={`${editing === "new" ? "New" : "Edit"} ${level.one}`}
        onClose={() => setEditing(null)}
      >
        {editing !== null && (
          <GeoForm
            level={level}
            item={editing === "new" ? null : editing}
            onDone={() => setEditing(null)}
          />
        )}
      </Modal>
      <ConfirmDialog
        open={!!deleting}
        title={`Delete ${level.one}`}
        danger
        confirmLabel="Delete"
        loading={remove.isPending}
        message={
          <>
            <p className="mb-3">
              Delete {deleting?.name}? This cannot be undone.
            </p>
            <FormError error={remove.error} />
          </>
        }
        onConfirm={() => deleting && remove.mutate(deleting)}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
