"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { ActiveBadge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { Select } from "@/shared/ui/input";
import { Modal } from "@/shared/ui/modal";
import { PageHeader } from "@/shared/ui/page-header";
import { Pagination } from "@/shared/ui/pagination";
import { SearchInput } from "@/shared/ui/search-input";
import { api, errorMessage } from "@/apps/admin/lib/api";
import { useListParams } from "@/shared/lib/use-list-params";
import type { Paginated, Degree } from "@/apps/admin/lib/types";
import { DegreeForm } from "./degree-form";

const columns: Column<Degree>[] = [
  {
    header: "Name",
    cell: (s) => (
      <div>
        <p className="font-medium text-zinc-900">{s.name}</p>
        {s.nameBN && <p className="text-xs text-zinc-500">{s.nameBN}</p>}
      </div>
    ),
  },
  { header: "Value", cell: (s) => <code className="text-xs">{s.value}</code> },
  { header: "Status", cell: (s) => <ActiveBadge active={s.isActive} /> },
];

type Editing =
  { mode: "closed" } | { mode: "create" } | { mode: "edit"; item: Degree };

export function DegreeListView() {
  const p = useListParams();
  const search = p.get("search");
  const isActive = p.get("isActive");
  const [editing, setEditing] = useState<Editing>({ mode: "closed" });

  const params = { page: p.page, limit: 20, search, isActive };
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["degrees", params],
    queryFn: () => api<Paginated<Degree>>("admin/degree", { query: params }),
    placeholderData: (prev) => prev,
  });
  const close = () => setEditing({ mode: "closed" });

  return (
    <>
      <PageHeader
        title="Degrees"
        description="Qualifications shown after a doctor's name"
        actions={
          <Button onClick={() => setEditing({ mode: "create" })}>
            <Plus className="size-4" aria-hidden />
            New degree
          </Button>
        }
      />
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 p-4">
          <SearchInput
            value={search}
            onChange={(v) => p.set({ search: v })}
            placeholder="Search degrees"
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
        <DataTable
          columns={columns}
          rows={data?.items}
          rowKey={(s) => s.id}
          loading={isLoading || isFetching}
          error={error ? errorMessage(error) : null}
          onRetry={() => refetch()}
          onRowClick={(item) => setEditing({ mode: "edit", item })}
          empty={{ title: "No degrees found" }}
        />
        {data && (
          <Pagination meta={data.meta} onPage={(page) => p.set({ page })} />
        )}
      </Card>
      <Modal
        open={editing.mode !== "closed"}
        title={editing.mode === "edit" ? "Edit degree" : "New degree"}
        onClose={close}
      >
        {editing.mode !== "closed" && (
          <DegreeForm
            degree={editing.mode === "edit" ? editing.item : null}
            onDone={close}
          />
        )}
      </Modal>
    </>
  );
}
