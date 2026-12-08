"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Home,
  IdCard,
  ImageIcon,
  MapPin,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { EmptyState, ErrorState } from "@/shared/ui/empty-state";
import { Field } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { useToast } from "@/shared/ui/toast";
import { FormError } from "@/shared/forms/form-error";
import {
  FormLayout,
  FormSection,
  sectionId,
  StickyActions,
} from "@/shared/forms/form-section";
import {
  extrasBody,
  initialExtras,
  missingNid,
  saveExtras,
  StaffExtrasFields,
  type StaffDocument,
} from "@/shared/staff/staff-extras";
import { useDoctorGeo } from "@/apps/doctor/features/profile/profile-view";
import { api, errorMessage } from "@/apps/doctor/lib/api";
import { useSession } from "@/apps/doctor/lib/queries";
import type { StaffMember } from "@/apps/doctor/lib/types";
import { PasswordForm } from "./staff-view";

const PATH = "doctor/doctor-staff";

const SECTIONS = [
  { title: "Staff details", icon: UserCog },
  { title: "Photo and signature", icon: ImageIcon },
  { title: "Present address", icon: MapPin },
  { title: "Permanent address", icon: Home },
  { title: "Documents", icon: IdCard },
];

function StaffForm({ member }: { member: StaffMember | null }) {
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [resetOpen, setResetOpen] = useState(false);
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
        // The staff member exists: finish the files from the edit page.
        toast.error(`Saved, but ${errorMessage(e)}`);
        await queryClient.invalidateQueries({ queryKey: ["staff"] });
        router.push(`/doctor/staff/${saved.id}/edit`);
        return false;
      }
      return true;
    },
    onSuccess: async (complete) => {
      await queryClient.invalidateQueries({ queryKey: ["staff"] });
      await queryClient.invalidateQueries({ queryKey: ["staff-item"] });
      if (!complete) return;
      toast.success(member ? "Saved" : "Staff added");
      router.push("/doctor/staff");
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
    <form onSubmit={submit} className="flex flex-col gap-6">
      <section className="flex flex-wrap items-center gap-5 overflow-hidden rounded-2xl bg-linear-to-br from-ink-900 via-ink-800 to-ink-700 p-6 shadow-lift">
        <Avatar
          name={form.name || "New staff"}
          src={member?.profilePicUrl}
          className="size-16 rounded-2xl text-xl ring-4 ring-white/15"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-teal-300">
            {member ? "Editing staff" : "New staff"}
          </p>
          <h2 className="truncate text-xl font-bold tracking-tight text-white">
            {form.name.trim() || "Name not entered yet"}
          </h2>
          <p className="text-sm text-white/60">
            {member
              ? "Changes apply as soon as you save."
              : "Staff sign in with the mobile number and the password set here."}
          </p>
        </div>
        {member && (
          <Button variant="secondary" onClick={() => setResetOpen(true)}>
            <ShieldCheck className="size-4" aria-hidden />
            Reset password
          </Button>
        )}
      </section>
      <FormLayout sections={SECTIONS}>
        <FormSection
          id={sectionId("Staff details")}
          title="Staff details"
          description="Who they are and how they sign in."
          icon={UserCog}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" required>
              <Input {...text("name")} required maxLength={255} />
            </Field>
            <Field label="Name (Bangla)">
              <Input {...text("nameBN")} lang="bn" maxLength={255} />
            </Field>
            <Field label="Mobile" required hint="They sign in with it">
              <Input {...text("mobile")} required inputMode="tel" />
            </Field>
            <Field label="Email">
              <Input {...text("email")} type="email" maxLength={255} />
            </Field>
            {!member && (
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
          </div>
          {member && (
            <label className="flex items-center gap-2 text-sm text-zinc-700">
              <input
                type="checkbox"
                className="size-4 accent-teal-600"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
              />
              Can sign in
            </label>
          )}
        </FormSection>
        <StaffExtrasFields
          value={extras}
          onChange={setExtras}
          source={member ?? undefined}
          useOptions={useDoctorGeo}
          documentError={documentError}
          onRemoveDocument={member ? removeDocument : undefined}
        />
        <FormError error={save.error} />
        <StickyActions>
          <Link href="/doctor/staff">
            <Button variant="secondary">Cancel</Button>
          </Link>
          <Button type="submit" loading={save.isPending}>
            {member ? "Save changes" : "Add staff"}
          </Button>
        </StickyActions>
      </FormLayout>
      {member && resetOpen && (
        <PasswordForm member={member} onClose={() => setResetOpen(false)} />
      )}
    </form>
  );
}

/** Only the doctor manages staff; staff accounts get a short notice. */
function useDoctorOnly() {
  const { data: session, error, refetch } = useSession();
  if (error)
    return (
      <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
    );
  if (!session) return <Spinner />;
  if (session.type === "DOCTOR_STAFF")
    return <EmptyState title="Only the doctor manages staff" />;
  return null;
}

export function StaffCreateView() {
  const blocked = useDoctorOnly();
  return (
    <>
      <PageHeader
        title="Add staff"
        back={{ href: "/doctor/staff", label: "Staff" }}
      />
      {blocked ?? <StaffForm member={null} />}
    </>
  );
}

export function StaffEditView({ id }: { id: number }) {
  const blocked = useDoctorOnly();
  const { data, error, refetch } = useQuery({
    queryKey: ["staff-item", id],
    queryFn: () => api<StaffMember>(`${PATH}/${id}`),
    enabled: !blocked,
  });
  return (
    <>
      <PageHeader
        title="Edit staff"
        description={data?.name}
        back={{ href: "/doctor/staff", label: "Staff" }}
      />
      {blocked ??
        (error ? (
          <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
        ) : data ? (
          <StaffForm member={data} />
        ) : (
          <Spinner />
        ))}
    </>
  );
}
