"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BilingualRow } from "@/shared/forms/bilingual-fields";
import { FormError } from "@/shared/forms/form-error";
import {
  geoId,
  GeoFields,
  toGeoValue,
  type GeoValue,
} from "@/apps/admin/components/geo-fields";
import {
  ImageField,
  NO_CHANGE,
  saveImage,
  type ImageChange,
} from "@/apps/admin/components/image-field";
import { Button } from "@/shared/ui/button";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { Field } from "@/shared/ui/field";
import { Input, Textarea } from "@/shared/ui/input";
import { ConfirmDialog } from "@/shared/ui/modal";
import { useToast } from "@/shared/ui/toast";
import { api, errorMessage } from "@/apps/admin/lib/api";
import type { Hospital } from "@/apps/admin/lib/types";

const orNull = (v: string) => v.trim() || null;

export function HospitalForm({ hospital }: { hospital?: Hospital }) {
  const router = useRouter();
  const qc = useQueryClient();
  const toast = useToast();
  const [text, setText] = useState({
    name: hospital?.name ?? "",
    nameBN: hospital?.nameBN ?? "",
    address: hospital?.address ?? "",
    addressBN: hospital?.addressBN ?? "",
    description: hospital?.description ?? "",
    descriptionBN: hospital?.descriptionBN ?? "",
  });
  const [geo, setGeo] = useState<GeoValue>(toGeoValue(hospital));
  const [isActive, setActive] = useState(hospital?.isActive ?? true);
  const [logo, setLogo] = useState<ImageChange>(NO_CHANGE);
  const [touched, setTouched] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const bind = (key: keyof typeof text) => ({
    value: text[key],
    onChange: (e: { target: { value: string } }) =>
      setText((t) => ({ ...t, [key]: e.target.value })),
  });

  const missing = {
    name: text.name.trim() ? undefined : "Name is required",
    divisionId: geo.divisionId ? undefined : "Division is required",
    districtId: geo.districtId ? undefined : "District is required",
  };

  const done = async (message: string) => {
    await qc.invalidateQueries({ queryKey: ["hospitals"] });
    await qc.invalidateQueries({ queryKey: ["hospital"] });
    toast.success(message);
    router.push("/admin/hospitals");
  };

  const save = useMutation({
    mutationFn: async () => {
      const body = {
        name: text.name.trim(),
        nameBN: orNull(text.nameBN),
        address: orNull(text.address),
        addressBN: orNull(text.addressBN),
        description: orNull(text.description),
        descriptionBN: orNull(text.descriptionBN),
        divisionId: Number(geo.divisionId),
        districtId: Number(geo.districtId),
        areaId: geoId(geo.areaId),
        subAreaId: geoId(geo.subAreaId),
        isActive,
      };
      const saved = hospital
        ? await api<Hospital>(`admin/hospital/${hospital.id}`, {
            method: "PATCH",
            body,
          })
        : await api<Hospital>("admin/hospital", { method: "POST", body });
      try {
        await saveImage(`admin/hospital/${saved.id}/logo`, logo);
      } catch (error) {
        // The hospital itself is saved: continue from its edit page.
        toast.error(`Saved, but the logo was not: ${errorMessage(error)}`);
        router.push(`/admin/hospitals/${saved.id}/edit`);
        return false;
      }
      return true;
    },
    onSuccess: async (complete) => {
      if (complete) {
        await done(hospital ? "Hospital updated" : "Hospital created");
      }
    },
  });

  const remove = useMutation({
    mutationFn: () =>
      api(`admin/hospital/${hospital?.id}`, { method: "DELETE" }),
    onSuccess: () => done("Hospital deleted"),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!Object.values(missing).some(Boolean)) save.mutate();
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <Card>
        <CardHeader title="Hospital" />
        <CardBody className="flex flex-col gap-5">
          <ImageField
            label="Logo"
            currentUrl={hospital?.imageUrl}
            value={logo}
            onChange={setLogo}
          />
          <BilingualRow
            en={
              <Field
                label="Name"
                required
                error={touched ? missing.name : undefined}
              >
                <Input {...bind("name")} />
              </Field>
            }
            bn={
              <Field label="Name (Bangla)">
                <Input lang="bn" {...bind("nameBN")} />
              </Field>
            }
          />
          <BilingualRow
            en={
              <Field label="Description">
                <Textarea rows={4} {...bind("description")} />
              </Field>
            }
            bn={
              <Field label="Description (Bangla)">
                <Textarea lang="bn" rows={4} {...bind("descriptionBN")} />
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
            Active (available for chambers and doctors)
          </label>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Location"
          description="Division and district are required"
        />
        <CardBody className="flex flex-col gap-5">
          <GeoFields
            value={geo}
            onChange={setGeo}
            required={2}
            errors={
              touched
                ? {
                    divisionId: missing.divisionId,
                    districtId: missing.districtId,
                  }
                : undefined
            }
            saved={{
              divisionId: hospital?.division,
              districtId: hospital?.district,
              areaId: hospital?.area,
              subAreaId: hospital?.subArea,
            }}
          />
          <BilingualRow
            en={
              <Field label="Address">
                <Textarea {...bind("address")} />
              </Field>
            }
            bn={
              <Field label="Address (Bangla)">
                <Textarea lang="bn" {...bind("addressBN")} />
              </Field>
            }
          />
        </CardBody>
      </Card>

      <FormError error={save.error} />
      <div className="flex flex-wrap justify-end gap-2">
        {hospital && (
          <Button
            variant="ghost"
            className="mr-auto text-red-700"
            onClick={() => {
              remove.reset();
              setConfirmDelete(true);
            }}
          >
            Delete hospital
          </Button>
        )}
        <Button
          variant="secondary"
          onClick={() => router.push("/admin/hospitals")}
          disabled={save.isPending}
        >
          Cancel
        </Button>
        <Button type="submit" loading={save.isPending}>
          {hospital ? "Save changes" : "Create hospital"}
        </Button>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete hospital"
        danger
        confirmLabel="Delete"
        loading={remove.isPending}
        message={
          <>
            <p className="mb-3">
              Delete {hospital?.name}? This cannot be undone. A hospital used by
              doctors or chambers cannot be deleted.
            </p>
            <FormError error={remove.error} />
          </>
        }
        onConfirm={() => remove.mutate()}
        onClose={() => setConfirmDelete(false)}
      />
    </form>
  );
}
