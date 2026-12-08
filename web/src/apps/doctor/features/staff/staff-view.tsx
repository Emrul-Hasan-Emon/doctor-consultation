"use client";

import { useState, type FormEvent } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import { Person } from "@/shared/ui/avatar";
import { ActiveBadge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { EmptyState, ErrorState } from "@/shared/ui/empty-state";
import { Spinner } from "@/shared/ui/spinner";
import { Field } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { ConfirmDialog, Modal } from "@/shared/ui/modal";
import { PageHeader } from "@/shared/ui/page-header";
import { Pagination } from "@/shared/ui/pagination";
import { SearchInput } from "@/shared/ui/search-input";
import { useToast } from "@/shared/ui/toast";
import { FormError } from "@/shared/forms/form-error";
import {
  extrasBody,
  initialExtras,
  missingNid,
  saveExtras,
  StaffExtrasFields,
  type StaffDocument,
} from "@/shared/staff/staff-extras";
import { useDoctorGeo } from "@/apps/doctor/features/profile/profile-view";
import type { Paginated } from "@/shared/lib/types";
import { api, errorMessage } from "@/apps/doctor/lib/api";
import { useSession } from "@/apps/doctor/lib/queries";
import type { StaffMember } from "@/apps/doctor/lib/types";

const PATH = "doctor/doctor-staff";

const useRefresh = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["staff"] });
};

/** Edits load the whole record, so documents and addresses are current. */
function StaffForm({
  member,
  onClose,
}: {
  member: StaffMember | null;
  onClose: () => void;
}) {
  const { data, error, refetch } = useQuery({
    queryKey: ["staff-item", member?.id],
    queryFn: () => api<StaffMember>(`${PATH}/${member?.id}`),
    enabled: !!member,
  });
  if (!member) return <StaffFormBody member={null} onClose={onClose} />;
  if (error || !data) {
    return (
      <Modal open title={member.name} onClose={onClose}>
        {error ? (
          <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
        ) : (
          <Spinner />
        )}
      </Modal>
    );
  }
  return <StaffFormBody member={data} onClose={onClose} />;
}

function StaffFormBody({
  member,
  onClose,
}: {
  member: StaffMember | null;
  onClose: () => void;
}) {
  const toast = useToast();
  const refresh = useRefresh();
  const queryClient = useQueryClient();
  const [extras, setExtras] = useState(() =>
    initialExtras(member ?? undefined),
  );
  const [documentError, setDocumentError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: member?.name ?? "",
    nameBN: member?.nameBN ?? "",
    mobile: member?.mobile ?? "",
    email: member?.email ?? "",
    password: "",
    isActive: member?.isActive ?? true,
  });
  const text = (key: "name" | "nameBN" | "mobile" | "email" | "password") => ({
    value: form[key],
    onChange: (e: { target: { value: string } }) =>
      setForm({ ...form, [key]: e.target.value }),
  });

  const save = useMutation({
    mutationFn: async () => {
      const body = {
        name: form.name.trim(),
        nameBN: form.nameBN.trim() || null,
        mobile: form.mobile.trim(),
        email: form.email.trim() || null,
        ...extrasBody(extras),
      };
      const saved = member
        ? await api<StaffMember>(`${PATH}/${member.id}`, {
            method: "PATCH",
            body: { ...body, isActive: form.isActive },
          })
        : await api<StaffMember>(PATH, {
            method: "POST",
            body: {
              ...Object.fromEntries(
                Object.entries(body).filter(([, v]) => v !== null),
              ),
              password: form.password,
            },
          });
      try {
        await saveExtras(api, PATH, saved.id, extras);
      } catch (e) {
        // The staff member exists: the rest can be added by editing them.
        toast.error(`Saved, but ${errorMessage(e)}`);
        return false;
      }
      return true;
    },
    onSuccess: async (complete) => {
      await refresh();
      if (complete) toast.success(member ? "Saved" : "Staff added");
      onClose();
    },
  });

  const removeDocument = async (doc: StaffDocument) => {
    if (!member) return;
    try {
      await api(`${PATH}/${member.id}/media/${doc.id}`, { method: "DELETE" });
      await queryClient.invalidateQueries({
        queryKey: ["staff-item", member.id],
      });
      toast.success("Document removed");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const problem = missingNid(extras, member ?? undefined);
    setDocumentError(problem);
    if (problem) return;
    save.mutate();
  };

  return (
    <Modal
      open
      title={member ? member.name : "Add staff"}
      onClose={onClose}
      size="lg"
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" required>
            <Input {...text("name")} required maxLength={255} />
          </Field>
          <Field label="Name (Bangla)">
            <Input {...text("nameBN")} maxLength={255} />
          </Field>
          <Field label="Mobile" required hint="They sign in with it">
            <Input {...text("mobile")} required inputMode="tel" />
          </Field>
          <Field label="Email">
            <Input {...text("email")} type="email" maxLength={255} />
          </Field>
        </div>
        {member ? (
          <label className="flex items-center gap-2 text-sm text-zinc-700">
            <input
              type="checkbox"
              className="size-4 accent-teal-600"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Can sign in
          </label>
        ) : (
          <Field label="Password" required hint="At least 8 characters">
            <Input
              {...text("password")}
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
            />
          </Field>
        )}
        <StaffExtrasFields
          value={extras}
          onChange={setExtras}
          source={member ?? undefined}
          useOptions={useDoctorGeo}
          documentError={documentError}
          onRemoveDocument={member ? removeDocument : undefined}
        />
        <FormError error={save.error} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={save.isPending}>
            Save
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function PasswordForm({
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
  const [editing, setEditing] = useState<StaffMember | "new" | null>(null);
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
    { header: "Name", cell: (s) => <Person name={s.name} sub={s.nameBN} /> },
    { header: "Mobile", cell: (s) => s.mobile },
    { header: "Email", cell: (s) => s.email },
    { header: "Status", cell: (s) => <ActiveBadge active={s.isActive} /> },
    {
      header: "",
      className: "text-right whitespace-nowrap",
      cell: (s) => (
        <>
          <Button size="sm" variant="ghost" onClick={() => setEditing(s)}>
            Edit
          </Button>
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
      <PageHeader
        title="Staff"
        description="They manage your schedule, bookings and patients. Only you complete prescriptions."
        actions={
          <Button onClick={() => setEditing("new")}>
            <UserPlus className="size-4" aria-hidden />
            Add staff
          </Button>
        }
      />
      <Card className="overflow-hidden">
        <div className="border-b border-zinc-100 px-5 py-4">
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Name or mobile"
          />
        </div>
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
      </Card>
      {editing && (
        <StaffForm
          member={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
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
