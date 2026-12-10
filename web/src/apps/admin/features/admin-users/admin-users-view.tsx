"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { KeyRound, Plus } from "lucide-react";
import { ActiveBadge, Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { Select } from "@/shared/ui/input";
import { ConfirmDialog } from "@/shared/ui/modal";
import { PageHeader } from "@/shared/ui/page-header";
import { Pagination } from "@/shared/ui/pagination";
import { SearchInput } from "@/shared/ui/search-input";
import { useToast } from "@/shared/ui/toast";
import { Person } from "@/shared/ui/avatar";
import { formatDateTime } from "@/shared/lib/format";
import { useListParams } from "@/shared/lib/use-list-params";
import { api, errorMessage } from "@/apps/admin/lib/api";
import type { AdminMe, AdminUser, Paginated } from "@/apps/admin/lib/types";
import { ResetPasswordModal } from "@/apps/admin/features/doctors/reset-password-modal";
import { AdminUserModal } from "./admin-user-modal";

const roleBadge = (role: AdminUser["role"]) => (
  <Badge tone={role === "SUPER_ADMIN" ? "violet" : "blue"}>
    {role === "SUPER_ADMIN" ? "Super admin" : "Admin"}
  </Badge>
);

/** Everyone who can sign in to this portal. Super admins only. */
export function AdminUsersView() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const p = useListParams();
  const search = p.get("search");
  const role = p.get("role");
  const isActive = p.get("isActive");
  const [editing, setEditing] = useState<AdminUser | "new" | null>(null);
  const [resetting, setResetting] = useState<AdminUser | null>(null);
  const [removing, setRemoving] = useState<AdminUser | null>(null);

  const { data: me } = useQuery({
    queryKey: ["me"],
    queryFn: () => api<AdminMe>("auth/admin/me"),
  });
  const params = { page: p.page, limit: 20, search, role, isActive };
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["admin-users", params],
    queryFn: () =>
      api<Paginated<AdminUser>>("admin/admin-user", { query: params }),
    placeholderData: (prev) => prev,
  });
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["admin-users"] });

  const toggle = useMutation({
    mutationFn: (a: AdminUser) =>
      api<AdminUser>(`admin/admin-user/${a.id}`, {
        method: "PATCH",
        body: { isActive: !a.isActive },
      }),
    onSuccess: async (a) => {
      toast.success(
        a.isActive ? "Account switched on" : "Account switched off",
      );
      await refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: (a: AdminUser) =>
      api<void>(`admin/admin-user/${a.id}`, { method: "DELETE" }),
    onSuccess: async () => {
      toast.success("Admin deleted");
      await refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => setRemoving(null),
  });

  const columns: Column<AdminUser>[] = [
    {
      header: "Name",
      cell: (a) => (
        <Person
          name={a.name}
          sub={a.id === me?.profileId ? "You" : undefined}
        />
      ),
    },
    { header: "Mobile", cell: (a) => a.mobile },
    { header: "Email", cell: (a) => a.email ?? "" },
    { header: "Role", cell: (a) => roleBadge(a.role) },
    { header: "Status", cell: (a) => <ActiveBadge active={a.isActive} /> },
    {
      header: "Last sign-in",
      cell: (a) => (a.lastLoginAt ? formatDateTime(a.lastLoginAt) : "Never"),
    },
    {
      header: "",
      className: "text-right",
      cell: (a) => {
        const self = a.id === me?.profileId;
        return (
          <div
            className="flex justify-end gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            <Button size="sm" variant="ghost" onClick={() => setResetting(a)}>
              <KeyRound className="size-3.5" aria-hidden />
              Password
            </Button>
            {!self && (
              <>
                <Button
                  size="sm"
                  variant="ghost"
                  loading={toggle.isPending && toggle.variables?.id === a.id}
                  onClick={() => toggle.mutate(a)}
                >
                  {a.isActive ? "Switch off" : "Switch on"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setRemoving(a)}
                >
                  Delete
                </Button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <PageHeader
        title="Admin team"
        description="Who can sign in to this portal, and what they may do"
        actions={
          <Button onClick={() => setEditing("new")}>
            <Plus className="size-4" aria-hidden />
            Add admin
          </Button>
        }
      />
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 p-4">
          <SearchInput
            value={search}
            onChange={(v) => p.set({ search: v })}
            placeholder="Name, mobile or email"
          />
          <Select
            aria-label="Role"
            className="w-40"
            value={role}
            onChange={(e) => p.set({ role: e.target.value })}
          >
            <option value="">All roles</option>
            <option value="SUPER_ADMIN">Super admin</option>
            <option value="ADMIN">Admin</option>
          </Select>
          <Select
            aria-label="Status"
            className="w-36"
            value={isActive}
            onChange={(e) => p.set({ isActive: e.target.value })}
          >
            <option value="">All statuses</option>
            <option value="true">Active</option>
            <option value="false">Switched off</option>
          </Select>
        </div>
        <DataTable
          columns={columns}
          rows={data?.items}
          rowKey={(a) => a.id}
          loading={isLoading || isFetching}
          error={error ? errorMessage(error) : null}
          onRetry={() => refetch()}
          onRowClick={(a) => setEditing(a)}
          empty={{ title: "No admins found" }}
        />
        {data && (
          <Pagination meta={data.meta} onPage={(page) => p.set({ page })} />
        )}
      </Card>

      <AdminUserModal
        admin={editing}
        isSelf={editing !== "new" && editing?.id === me?.profileId}
        onClose={() => setEditing(null)}
        onSaved={refresh}
      />
      <ResetPasswordModal
        open={resetting !== null}
        onClose={() => setResetting(null)}
        path={`admin/admin-user/${resetting?.id}/reset-password`}
        subject={resetting?.name ?? ""}
        strong
      />
      <ConfirmDialog
        open={removing !== null}
        title="Delete this admin?"
        message={`${removing?.name ?? "This admin"} will no longer be able to sign in. Their past actions stay in the activity log.`}
        confirmLabel="Delete"
        loading={remove.isPending}
        onConfirm={() => removing && remove.mutate(removing)}
        onClose={() => setRemoving(null)}
      />
    </>
  );
}
