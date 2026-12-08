"use client";

import Link from "next/link";
import { useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { UserCheck, UserCog, UserPlus } from "lucide-react";
import { Person } from "@/shared/ui/avatar";
import { ActiveBadge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { ListCard } from "@/shared/ui/list-card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { EmptyState, ErrorState } from "@/shared/ui/empty-state";
import { Spinner } from "@/shared/ui/spinner";
import { Field } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { ConfirmDialog, Modal } from "@/shared/ui/modal";
import { PageBanner } from "@/shared/ui/page-banner";
import { Pagination } from "@/shared/ui/pagination";
import { SearchInput } from "@/shared/ui/search-input";
import { useToast } from "@/shared/ui/toast";
import { FormError } from "@/shared/forms/form-error";
import type { Paginated } from "@/shared/lib/types";
import { api, errorMessage } from "@/apps/doctor/lib/api";
import { useSession } from "@/apps/doctor/lib/queries";
import type { StaffMember } from "@/apps/doctor/lib/types";

const PATH = "doctor/doctor-staff";

const useRefresh = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["staff"] });
};

export function PasswordForm({
  member,
  onClose,
}: {
  member: StaffMember;
  onClose: () => void;
}) {
  const toast = useToast();
  const [password, setPassword] = useState("");
  const save = useMutation({
    mutationFn: () =>
      api<void>(`${PATH}/${member.id}/reset-password`, {
        method: "POST",
        body: { password },
      }),
    onSuccess: () => {
      toast.success("Password changed");
      onClose();
    },
  });

  return (
    <Modal
      open
      title={`New password for ${member.name}`}
      onClose={onClose}
      size="sm"
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
      >
        <p className="text-sm text-zinc-600">
          They are signed out everywhere and use the new password next time.
        </p>
        <Field label="New password" required hint="At least 8 characters">
          <Input
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <FormError error={save.error} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={save.isPending}>
            Change password
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function StaffList() {
  const toast = useToast();
  const refresh = useRefresh();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [resetting, setResetting] = useState<StaffMember | null>(null);
  const [removing, setRemoving] = useState<StaffMember | null>(null);
  const query = { page, limit: 20, search };

  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ["staff", query],
    queryFn: () => api<Paginated<StaffMember>>(PATH, { query }),
    placeholderData: keepPreviousData,
  });
  const remove = useMutation({
    mutationFn: (id: number) =>
      api<void>(`${PATH}/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await refresh();
      toast.success("Staff removed");
    },
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => setRemoving(null),
  });

  const columns: Column<StaffMember>[] = [
    {
      header: "Name",
      cell: (s) => (
        <Person name={s.name} sub={s.nameBN} src={s.profilePicUrl} />
      ),
    },
    { header: "Mobile", cell: (s) => s.mobile },
    { header: "Email", cell: (s) => s.email },
    { header: "Status", cell: (s) => <ActiveBadge active={s.isActive} /> },
    {
      header: "",
      className: "text-right whitespace-nowrap",
      cell: (s) => (
        <>
          <Link href={`/doctor/staff/${s.id}/edit`}>
            <Button size="sm" variant="ghost">
              Edit
            </Button>
          </Link>
          <Button size="sm" variant="ghost" onClick={() => setResetting(s)}>
            Password
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setRemoving(s)}>
            Remove
          </Button>
        </>
      ),
    },
  ];

  return (
    <>
      <PageBanner
        icon={UserCog}
        title="Staff"
        stats={[
          { icon: UserCog, label: "Staff", value: data?.meta.total },
          {
            icon: UserCheck,
            label: "Can sign in",
            value: data?.items.filter((s) => s.isActive).length,
          },
        ]}
        description="They manage your schedule, bookings and patients. Only you complete prescriptions."
        actions={
          <Link href="/doctor/staff/new">
            <Button>
              <UserPlus className="size-4" aria-hidden />
              Add staff
            </Button>
          </Link>
        }
      />
      <ListCard
        toolbar={
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Name or mobile"
          />
        }
      >
        <DataTable
          columns={columns}
          rows={data?.items}
          rowKey={(s) => s.id}
          loading={isFetching}
          error={error ? errorMessage(error) : null}
          onRetry={() => refetch()}
          empty={{ title: search ? "No staff found" : "No staff yet" }}
        />
        {data && <Pagination meta={data.meta} onPage={setPage} />}
      </ListCard>
      {resetting && (
        <PasswordForm member={resetting} onClose={() => setResetting(null)} />
      )}
      <ConfirmDialog
        open={!!removing}
        title="Remove staff"
        danger
        confirmLabel="Remove"
        loading={remove.isPending}
        message={`${removing?.name ?? ""} can no longer sign in.`}
        onConfirm={() => removing && remove.mutate(removing.id)}
        onClose={() => setRemoving(null)}
      />
    </>
  );
}

export function StaffView() {
  const { data: session, error, refetch } = useSession();
  if (error)
    return (
      <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
    );
  // Staff may not even ask for the list, so wait to know who this is.
  if (!session) return <Spinner />;
  if (session.type === "DOCTOR_STAFF")
    return <EmptyState title="Only the doctor manages staff" />;
  return <StaffList />;
}
