"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/shared/ui/button";
import {
  BadgeCheck,
  Copy,
  Home,
  Image as ImageIcon,
  KeyRound,
  MapPin,
  RefreshCw,
  Wallet,
} from "lucide-react";
import { Avatar } from "@/shared/ui/avatar";
import { PanelCard } from "@/shared/ui/panel-card";
import { StickyActions } from "@/shared/forms/form-section";
import { DescriptionList } from "@/shared/ui/description-list";
import { EmptyState, ErrorState } from "@/shared/ui/empty-state";
import { Field } from "@/shared/ui/field";
import { Input, Textarea } from "@/shared/ui/input";
import { PageHeader } from "@/shared/ui/page-header";
import { ConfirmDialog } from "@/shared/ui/modal";
import { Spinner } from "@/shared/ui/spinner";
import { useToast } from "@/shared/ui/toast";
import { BilingualRow } from "@/shared/forms/bilingual-fields";
import { FormError } from "@/shared/forms/form-error";
import {
  geoId,
  GeoFields,
  toGeoValue,
  type GeoOptions,
  type GeoValue,
} from "@/shared/forms/geo-fields";
import {
  ImageField,
  NO_CHANGE,
  type ImageChange,
} from "@/shared/forms/image-field";
import type { Ref } from "@/shared/lib/types";
import { api, errorMessage, uploadImage } from "@/apps/doctor/lib/api";
import { useProfile, useSession } from "@/apps/doctor/lib/queries";
import type { DoctorProfile } from "@/apps/doctor/lib/types";
import { ChangePassword } from "./change-password";

function useLevel(level: string, parent: string, parentId: string) {
  return useQuery({
    queryKey: ["geo", level, parentId],
    queryFn: () =>
      api<Ref[]>(`doctor/geo/${level}/options`, {
        query: parent ? { [parent]: parentId } : undefined,
      }),
    enabled: !parent || !!parentId,
  }).data;
}

export function useDoctorGeo(value: GeoValue): GeoOptions {
  return {
    divisionId: useLevel("division", "", ""),
    districtId: useLevel("district", "divisionId", value.divisionId),
    areaId: useLevel("area", "districtId", value.districtId),
    subAreaId: useLevel("sub-area", "areaId", value.areaId),
  };
}

const TEXT = [
  "nameBN",
  "biography",
  "biographyBN",
  "workingAt",
  "workingAtBN",
] as const;

const NUMBERS = [
  { key: "fee", label: "Consultation fee (৳)", required: true },
  { key: "followupFee", label: "Follow-up fee (৳)", required: true },
  {
    key: "consultationDurationMinutes",
    label: "Minutes per visit",
    required: true,
  },
  { key: "experience", label: "Experience (years)", required: false },
] as const;

type TextKey = (typeof TEXT)[number];
type NumberKey = (typeof NUMBERS)[number]["key"];

const initial = (p: DoctorProfile) => ({
  text: Object.fromEntries(TEXT.map((k) => [k, p[k] ?? ""])) as Record<
    TextKey,
    string
  >,
  numbers: Object.fromEntries(
    NUMBERS.map((n) => [n.key, p[n.key] === null ? "" : String(p[n.key])]),
  ) as Record<NumberKey, string>,
  present: toGeoValue({
    divisionId: p.presentDivisionId,
    districtId: p.presentDistrictId,
    areaId: p.presentAreaId,
    subAreaId: p.presentSubAreaId,
  }),
  presentAddress: p.presentAddress ?? "",
  permanent: toGeoValue({
    divisionId: p.permanentDivisionId,
    districtId: p.permanentDistrictId,
    areaId: p.permanentAreaId,
    subAreaId: p.permanentSubAreaId,
  }),
  permanentAddress: p.permanentAddress ?? "",
});

const geoBody = (prefix: "present" | "permanent", v: GeoValue) => ({
  [`${prefix}DivisionId`]: geoId(v.divisionId),
  [`${prefix}DistrictId`]: geoId(v.districtId),
  [`${prefix}AreaId`]: geoId(v.areaId),
  [`${prefix}SubAreaId`]: geoId(v.subAreaId),
});

function useSaved() {
  const queryClient = useQueryClient();
  return (profile: DoctorProfile) => {
    queryClient.setQueryData(["profile"], profile);
    // Fees and visit length feed the schedule and the chamber editor.
    return queryClient.invalidateQueries({ queryKey: ["doctor-schedule"] });
  };
}

function Images({ profile }: { profile: DoctorProfile }) {
  const toast = useToast();
  const saved = useSaved();
  const queryClient = useQueryClient();
  const [photo, setPhoto] = useState<ImageChange>(NO_CHANGE);
  const [signature, setSignature] = useState<ImageChange>(NO_CHANGE);
  const changed =
    !!photo.file || photo.remove || !!signature.file || signature.remove;

  const apply = async (path: string, change: ImageChange) => {
    if (change.file) {
      return uploadImage<DoctorProfile>(path, change.file);
    }
    if (change.remove) {
      return api<DoctorProfile>(path, { method: "DELETE" });
    }
    return null;
  };
  const save = useMutation({
    mutationFn: async () => {
      const first = await apply("doctor/doctor/profile-pic", photo);
      if (first) setPhoto(NO_CHANGE);
      const second = await apply("doctor/doctor/signature", signature);
      if (second) setSignature(NO_CHANGE);
      return second ?? first;
    },
    onSuccess: async (next) => {
      if (next) await saved(next);
      toast.success("Images saved");
    },
    // One may have been saved before the other failed.
    onError: () => queryClient.invalidateQueries({ queryKey: ["profile"] }),
  });

  return (
    <PanelCard
      icon={ImageIcon}
      title="Photo and signature"
      description="The signature is printed on your completed prescriptions."
      bodyClassName="space-y-4 p-5"
      actions={
        <Button
          disabled={!changed}
          loading={save.isPending}
          onClick={() => save.mutate()}
        >
          Save images
        </Button>
      }
    >
      <>
        <div className="flex flex-wrap gap-10">
          <ImageField
            label="Profile picture"
            currentUrl={profile.profilePicUrl}
            value={photo}
            onChange={setPhoto}
          />
          <ImageField
            label="Signature"
            wide
            currentUrl={profile.signatureUrl}
            value={signature}
            onChange={setSignature}
          />
        </div>
        <FormError error={save.error} />
      </>
    </PanelCard>
  );
}

function Details({ profile }: { profile: DoctorProfile }) {
  const toast = useToast();
  const saved = useSaved();
  const [form, setForm] = useState(() => initial(profile));
  const missing = NUMBERS.some((n) => n.required && form.numbers[n.key] === "");

  const save = useMutation({
    mutationFn: () =>
      api<DoctorProfile>("doctor/doctor/profile", {
        method: "PATCH",
        body: {
          ...Object.fromEntries(
            TEXT.map((k) => [k, form.text[k].trim() || null]),
          ),
          ...Object.fromEntries(
            NUMBERS.map((n) => [
              n.key,
              form.numbers[n.key] === "" ? null : Number(form.numbers[n.key]),
            ]),
          ),
          ...geoBody("present", form.present),
          presentAddress: form.presentAddress.trim() || null,
          ...geoBody("permanent", form.permanent),
          permanentAddress: form.permanentAddress.trim() || null,
        },
      }),
    onSuccess: async (next) => {
      await saved(next);
      toast.success("Profile saved");
    },
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    save.mutate();
  };
  const text = (key: TextKey, label: string, long = false) => {
    const props = {
      value: form.text[key],
      onChange: (e: { target: { value: string } }) =>
        setForm({
          ...form,
          text: { ...form.text, [key]: e.target.value },
        }),
    };
    return (
      <Field label={label}>
        {long ? <Textarea {...props} /> : <Input {...props} />}
      </Field>
    );
  };
  const address = (prefix: "present" | "permanent", title: string) => (
    <PanelCard
      icon={prefix === "present" ? MapPin : Home}
      title={title}
      bodyClassName="space-y-4 p-5"
    >
      <>
        <GeoFields
          useOptions={useDoctorGeo}
          value={form[prefix]}
          onChange={(value) => setForm({ ...form, [prefix]: value })}
        />
        <Field label="Address">
          <Textarea
            maxLength={1000}
            value={form[`${prefix}Address`]}
            onChange={(e) =>
              setForm({ ...form, [`${prefix}Address`]: e.target.value })
            }
          />
        </Field>
      </>
    </PanelCard>
  );

  return (
    <form onSubmit={submit} className="space-y-6">
      <PanelCard
        icon={Wallet}
        title="Practice"
        description="Fees, visit length and how you describe yourself."
        bodyClassName="space-y-4 p-5"
      >
        <>
          <div className="grid gap-4 sm:grid-cols-4">
            {NUMBERS.map((n) => (
              <Field key={n.key} label={n.label} required={n.required}>
                <Input
                  type="number"
                  min={n.key === "consultationDurationMinutes" ? 1 : 0}
                  max={
                    n.key === "consultationDurationMinutes" ? 240 : undefined
                  }
                  step={1}
                  value={form.numbers[n.key]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      numbers: { ...form.numbers, [n.key]: e.target.value },
                    })
                  }
                />
              </Field>
            ))}
          </div>
          <p className="text-[13px] text-zinc-500">
            These fees and the visit length are used for new chambers and turns.
            Change the fee of an existing chamber on its own page.
          </p>
          {text("nameBN", "Name (Bangla)")}
          <BilingualRow
            en={text("workingAt", "Working at")}
            bn={text("workingAtBN", "Working at (Bangla)")}
          />
          <BilingualRow
            en={text("biography", "About you", true)}
            bn={text("biographyBN", "About you (Bangla)", true)}
          />
        </>
      </PanelCard>
      <div className="grid gap-6 xl:grid-cols-2">
        {address("present", "Present address")}
        {address("permanent", "Permanent address")}
      </div>
      <FormError error={save.error} />
      <StickyActions>
        <Button type="submit" disabled={missing} loading={save.isPending}>
          Save profile
        </Button>
      </StickyActions>
    </form>
  );
}

/** Photo, name and the key patients type in their app to ask to join. */
function ProfileHero({ profile }: { profile: DoctorProfile }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [confirm, setConfirm] = useState(false);
  const value = profile.accessKey;
  const renew = useMutation({
    mutationFn: () =>
      api<{ accessKey: string }>("doctor/doctor/access-key", {
        method: "POST",
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("New key made. The old one no longer works.");
      setConfirm(false);
    },
    onError: (e) => {
      toast.error(errorMessage(e));
      setConfirm(false);
    },
  });
  return (
    <section className="flex flex-wrap items-center justify-between gap-6 overflow-hidden rounded-2xl bg-linear-to-br from-ink-900 via-ink-800 to-ink-700 p-6 shadow-lift sm:p-8">
      <div className="flex min-w-0 items-center gap-5">
        <Avatar
          name={profile.name}
          src={profile.profilePicUrl}
          className="size-20 rounded-2xl text-2xl ring-4 ring-white/15"
        />
        <div className="min-w-0">
          <h2 className="text-2xl font-bold tracking-tight text-white">
            {profile.name}
          </h2>
          <p className="mt-1 text-sm text-teal-100/80">
            {profile.specialities.map((s) => s.name).join(" · ") ||
              "No speciality yet"}
          </p>
          <p className="mt-0.5 text-sm text-white/60">
            {[profile.mobile, profile.email].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 ring-1 ring-white/15">
        <KeyRound className="size-4 text-teal-300" aria-hidden />
        <div className="leading-tight">
          <p className="text-[10px] font-bold uppercase tracking-widest text-teal-200/80">
            Your patient key
          </p>
          <p className="font-mono text-lg font-bold tracking-[0.25em] text-white">
            {value ?? "------"}
          </p>
        </div>
        <button
          type="button"
          aria-label="Copy the key"
          disabled={!value}
          className="ml-1 cursor-pointer rounded-md p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
          onClick={async () => {
            if (!value) return;
            await navigator.clipboard.writeText(value);
            toast.success("Key copied");
          }}
        >
          <Copy className="size-4" aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Make a new key"
          className="cursor-pointer rounded-md p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
          onClick={() => setConfirm(true)}
        >
          <RefreshCw className="size-4" aria-hidden />
        </button>
      </div>
      <p className="w-full text-[13px] text-white/60">
        Give the key to a patient. They enter it in the app and you accept them
        from Join requests.
      </p>
      <ConfirmDialog
        open={confirm}
        title="Make a new key"
        confirmLabel="Make new key"
        loading={renew.isPending}
        message="The old key stops working at once. Patients already with you stay with you."
        onConfirm={() => renew.mutate()}
        onClose={() => setConfirm(false)}
      />
    </section>
  );
}

export function ProfileView() {
  const { data, error, refetch } = useProfile();
  const { data: session } = useSession();
  if (session?.type === "DOCTOR_STAFF")
    return <EmptyState title="Only the doctor can change the profile" />;
  if (error && !data)
    return (
      <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
    );
  if (!data || !session) return <Spinner />;

  return (
    <>
      <PageHeader title="Profile" description="How you appear to patients." />
      <div className="space-y-6">
        <ProfileHero profile={data} />
        <PanelCard
          icon={BadgeCheck}
          title="Registration"
          description="Verified by the administrator. Ask them to change it."
          bodyClassName="p-5"
        >
          <>
            <DescriptionList
              items={[
                { label: "Name", value: data.name },
                { label: "Mobile", value: data.mobile },
                { label: "Email", value: data.email },
                { label: "BMDC code", value: data.bmdcCode },
                {
                  label: "Specialities",
                  value: data.specialities.map((s) => s.name).join(", "),
                },
                {
                  label: "Degrees",
                  value: data.degrees.map((d) => d.name).join(", "),
                },
                {
                  label: "Status",
                  value:
                    data.status === "APPROVED"
                      ? "Approved"
                      : "Waiting for approval",
                },
              ]}
            />
          </>
        </PanelCard>
        <Images profile={data} />
        <Details profile={data} />
        <ChangePassword />
      </div>
    </>
  );
}
