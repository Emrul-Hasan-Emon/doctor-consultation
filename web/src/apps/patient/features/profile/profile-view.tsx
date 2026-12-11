"use client";

import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, Trash2 } from "lucide-react";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { Field } from "@/shared/ui/field";
import { Input, Select, Textarea } from "@/shared/ui/input";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { useToast } from "@/shared/ui/toast";
import { FormError } from "@/shared/forms/form-error";
import { bilingual } from "@/shared/lib/format";
import type { Ref } from "@/shared/lib/types";
import { api, errorMessage } from "@/apps/patient/lib/api";
import { useProfile } from "@/apps/patient/lib/queries";
import type { PatientProfile } from "@/apps/patient/lib/types";
import { useT } from "@/shared/i18n/translate";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const PHOTO_MAX = 2 * 1024 * 1024;

interface Form {
  name: string;
  nameBN: string;
  gender: string;
  dateOfBirth: string;
  heightCm: string;
  weightKg: string;
  bloodGroup: string;
  divisionId: string;
  districtId: string;
  address: string;
  addressBN: string;
}

const toForm = (p: PatientProfile): Form => ({
  name: p.name,
  nameBN: p.nameBN ?? "",
  gender: p.gender ?? "",
  dateOfBirth: p.dateOfBirth ?? "",
  heightCm: p.heightCm === null ? "" : String(p.heightCm),
  weightKg: p.weightKg === null ? "" : String(p.weightKg),
  bloodGroup: p.bloodGroup ?? "",
  divisionId: p.divisionId ? String(p.divisionId) : "",
  districtId: p.districtId ? String(p.districtId) : "",
  address: p.address ?? "",
  addressBN: p.addressBN ?? "",
});

const orNull = (v: string) => (v.trim() ? v.trim() : null);
const numOrNull = (v: string) => (v.trim() ? Number(v) : null);

/** The patient's own details: change them, and the profile picture. */
export function ProfileView() {
  const { data } = useProfile();
  if (!data) return <Spinner />;
  return <ProfileForm key={data.id} initial={toForm(data)} />;
}

function ProfileForm({ initial }: { initial: Form }) {
  const t = useT();
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data } = useProfile();
  const photo = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<Form>(initial);

  const divisions = useQuery({
    queryKey: ["geo", "division"],
    queryFn: () => api<Ref[]>("patient/geo/division/options"),
  });
  const districts = useQuery({
    queryKey: ["geo", "district", form.divisionId],
    queryFn: () =>
      api<Ref[]>("patient/geo/district/options", {
        query: { divisionId: form.divisionId },
      }),
    enabled: !!form.divisionId,
  });

  const done = async (updated: PatientProfile) => {
    queryClient.setQueryData(["profile"], updated);
    await queryClient.invalidateQueries({ queryKey: ["session"] });
  };
  const save = useMutation({
    mutationFn: (f: Form) =>
      api<PatientProfile>("patient/patient/profile", {
        method: "PUT",
        body: {
          name: f.name.trim(),
          nameBN: orNull(f.nameBN),
          gender: f.gender || null,
          dateOfBirth: f.dateOfBirth || null,
          heightCm: numOrNull(f.heightCm),
          weightKg: numOrNull(f.weightKg),
          bloodGroup: f.bloodGroup || null,
          divisionId: f.divisionId ? Number(f.divisionId) : null,
          districtId: f.districtId ? Number(f.districtId) : null,
          address: orNull(f.address),
          addressBN: orNull(f.addressBN),
        },
      }),
    onSuccess: async (updated) => {
      await done(updated);
      toast.success(t("Profile saved"));
    },
  });
  const upload = useMutation({
    mutationFn: (file: File) => {
      const body = new FormData();
      body.append("file", file);
      return api<PatientProfile>("patient/patient/photo", {
        method: "POST",
        body,
      });
    },
    onSuccess: async (updated) => {
      await done(updated);
      toast.success(t("Picture changed"));
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const removePhoto = useMutation({
    mutationFn: () =>
      api<PatientProfile>("patient/patient/photo", { method: "DELETE" }),
    onSuccess: async (updated) => {
      await done(updated);
      toast.success(t("Picture removed"));
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (!data) return <Spinner />;
  const set = (patch: Partial<Form>) => setForm({ ...form, ...patch });

  const pick = (file: File | undefined) => {
    if (photo.current) photo.current.value = "";
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type))
      toast.error(t("Choose a JPG, PNG or WebP picture."));
    else if (file.size > PHOTO_MAX)
      toast.error(t("This picture is larger than 2 MB. Choose a smaller one."));
    else upload.mutate(file);
  };

  return (
    <>
      <PageHeader
        title="Profile"
        description="Keep your details up to date. Your mobile number can only be changed by the clinic."
      />
      <Card className="mb-6">
        <CardBody className="flex flex-wrap items-center gap-5">
          <Avatar
            name={data.name}
            src={data.profilePicUrl}
            className="size-20 text-xl"
          />
          <div className="min-w-0 flex-1">
            <p className="text-lg font-bold text-zinc-900">
              {bilingual(data.name, data.nameBN)}
            </p>
            <p className="text-sm text-zinc-500">{data.mobile}</p>
          </div>
          <input
            ref={photo}
            type="file"
            hidden
            accept={PHOTO_TYPES.join(",")}
            onChange={(e) => pick(e.target.files?.[0])}
          />
          <Button
            variant="secondary"
            loading={upload.isPending}
            onClick={() => photo.current?.click()}
          >
            <Camera className="size-4" aria-hidden />
            {data.profilePicUrl ? "Change picture" : "Add picture"}
          </Button>
          {data.profilePicUrl && (
            <Button
              variant="ghost"
              loading={removePhoto.isPending}
              onClick={() => removePhoto.mutate()}
            >
              <Trash2 className="size-4" aria-hidden />
              Remove
            </Button>
          )}
        </CardBody>
      </Card>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate(form);
        }}
      >
        <Card>
          <CardHeader title="Your details" />
          <CardBody className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" required>
                <Input
                  value={form.name}
                  maxLength={255}
                  required
                  onChange={(e) => set({ name: e.target.value })}
                />
              </Field>
              <Field label="Name (Bangla)">
                <Input
                  value={form.nameBN}
                  maxLength={255}
                  onChange={(e) => set({ nameBN: e.target.value })}
                />
              </Field>
              <Field label="Gender">
                <Select
                  value={form.gender}
                  onChange={(e) => set({ gender: e.target.value })}
                >
                  <option value="">{t("Not said")}</option>
                  <option value="MALE">{t("Male")}</option>
                  <option value="FEMALE">{t("Female")}</option>
                  <option value="OTHER">{t("Other")}</option>
                </Select>
              </Field>
              <Field label="Date of birth">
                <Input
                  type="date"
                  value={form.dateOfBirth}
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => set({ dateOfBirth: e.target.value })}
                />
              </Field>
              <Field label="Height (cm)">
                <Input
                  type="number"
                  step="0.1"
                  min={30}
                  max={260}
                  value={form.heightCm}
                  onChange={(e) => set({ heightCm: e.target.value })}
                />
              </Field>
              <Field label="Weight (kg)">
                <Input
                  type="number"
                  step="0.1"
                  min={1}
                  max={500}
                  value={form.weightKg}
                  onChange={(e) => set({ weightKg: e.target.value })}
                />
              </Field>
              <Field label="Blood group">
                <Select
                  value={form.bloodGroup}
                  onChange={(e) => set({ bloodGroup: e.target.value })}
                >
                  <option value="">{t("Not said")}</option>
                  {BLOOD_GROUPS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Division">
                <Select
                  value={form.divisionId}
                  onChange={(e) =>
                    set({ divisionId: e.target.value, districtId: "" })
                  }
                >
                  <option value="">{t("Select division")}</option>
                  {divisions.data?.map((o) => (
                    <option key={o.id} value={o.id}>
                      {bilingual(o.name, o.nameBN)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="District">
                <Select
                  value={form.districtId}
                  disabled={!form.divisionId}
                  onChange={(e) => set({ districtId: e.target.value })}
                >
                  <option value="">{t("Select district")}</option>
                  {districts.data?.map((o) => (
                    <option key={o.id} value={o.id}>
                      {bilingual(o.name, o.nameBN)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Address">
                <Textarea
                  value={form.address}
                  onChange={(e) => set({ address: e.target.value })}
                />
              </Field>
              <Field label="Address (Bangla)">
                <Textarea
                  value={form.addressBN}
                  onChange={(e) => set({ addressBN: e.target.value })}
                />
              </Field>
            </div>
            <FormError error={save.error} />
            <div className="flex justify-end">
              <Button type="submit" loading={save.isPending}>
                Save changes
              </Button>
            </div>
          </CardBody>
        </Card>
      </form>
    </>
  );
}
