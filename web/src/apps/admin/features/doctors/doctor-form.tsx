"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AsyncMultiSelect, type Option } from "@/shared/forms/async-select";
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
import {
  BadgeCheck,
  GraduationCap,
  Home,
  MapPin,
  ShieldCheck,
  UserRound,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import {
  FormLayout,
  FormSection,
  sectionId,
  StickyActions,
} from "@/shared/forms/form-section";
import { Avatar } from "@/shared/ui/avatar";
import { ResetPasswordModal } from "./reset-password-modal";
import { Button } from "@/shared/ui/button";
import { ErrorState } from "@/shared/ui/empty-state";
import { Field } from "@/shared/ui/field";
import { Input, Select, Textarea } from "@/shared/ui/input";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { useToast } from "@/shared/ui/toast";
import { api, errorMessage } from "@/apps/admin/lib/api";
import { bilingual, WEEKDAYS } from "@/shared/lib/format";
import type { Doctor, DoctorStatus, Ref } from "@/apps/admin/lib/types";
import { DOCTOR_STATUS } from "./doctor-status";

/** Search the active rows of a `.../options` endpoint. */
const searchRefs =
  (path: string) =>
  async (search: string): Promise<Option[]> => {
    const rows = await api<Ref[]>(path);
    const q = search.trim().toLowerCase();
    return rows
      .filter(
        (r) => !q || bilingual(r.name, r.nameBN).toLowerCase().includes(q),
      )
      .map((r) => ({ id: r.id, label: r.name, sublabel: r.nameBN }));
  };

const specialityOptions = searchRefs("admin/speciality/options");
const degreeOptions = searchRefs("admin/degree/options");
const hospitalOptions = searchRefs("admin/hospital/options");

const toOptions = (refs: Ref[] | undefined): Option[] =>
  (refs ?? []).map((r) => ({ id: r.id, label: r.name }));

const str = (v: string | number | null | undefined) =>
  v === null || v === undefined ? "" : String(v);
const orNull = (v: string) => v.trim() || null;
const numberOrNull = (v: string) => (v.trim() === "" ? null : Number(v));

function textDefaults(d?: Doctor) {
  return {
    name: str(d?.name),
    nameBN: str(d?.nameBN),
    mobile: str(d?.mobile),
    email: str(d?.email),
    password: "",
    experience: str(d?.experience),
    bmdcCode: str(d?.bmdcCode),
    bmdcExpiryDate: str(d?.bmdcExpiryDate).slice(0, 10),
    workingAt: str(d?.workingAt),
    workingAtBN: str(d?.workingAtBN),
    biography: str(d?.biography),
    biographyBN: str(d?.biographyBN),
    consultationDurationMinutes: str(d?.consultationDurationMinutes ?? 15),
    defaultFollowUpDays: str(d?.defaultFollowUpDays),
    fee: str(d?.fee ?? 0),
    followupFee: str(d?.followupFee ?? 0),
    commission: str(d?.commission),
    followupCommission: str(d?.followupCommission ?? 10),
    presentAddress: str(d?.present.address),
    permanentAddress: str(d?.permanent.address),
  };
}
type TextKey = keyof ReturnType<typeof textDefaults>;
type Errors = Partial<Record<TextKey, string>>;

const WHOLE: [TextKey, string, number, number?][] = [
  ["experience", "Experience", 0],
  ["consultationDurationMinutes", "Duration", 1, 240],
  ["defaultFollowUpDays", "Follow-up days", 0],
  ["fee", "Fee", 0],
  ["followupFee", "Follow-up fee", 0],
];

function validate(t: ReturnType<typeof textDefaults>, edit: boolean): Errors {
  const e: Errors = {};
  if (!t.name.trim()) e.name = "Name is required";
  if (!t.mobile.trim()) e.mobile = "Mobile is required";
  if (!edit && t.password.length < 8) {
    e.password = "Password must be at least 8 characters";
  }
  for (const [key, label, min, max] of WHOLE) {
    const v = t[key].trim();
    if (
      v &&
      (!/^\d+$/.test(v) || +v < min || (max !== undefined && +v > max))
    ) {
      e[key] =
        `${label} must be a whole number${max ? ` from ${min} to ${max}` : ""}`;
    }
  }
  if (!t.consultationDurationMinutes.trim()) {
    e.consultationDurationMinutes = "Duration is required";
  }
  for (const key of ["commission", "followupCommission"] as const) {
    const v = t[key].trim();
    if (v && !(Number(v) >= 0 && Number(v) <= 100)) {
      e[key] = "Enter a percentage from 0 to 100";
    }
  }
  return e;
}

const ICONS: Record<string, LucideIcon> = {
  Profile: UserRound,
  Status: BadgeCheck,
  Credentials: GraduationCap,
  "Consultation and fees": Wallet,
  "Present address": MapPin,
  "Permanent address": Home,
};
const SECTIONS = Object.entries(ICONS).map(([title, icon]) => ({
  title,
  icon,
}));

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <FormSection
      id={sectionId(title)}
      title={title}
      description={description}
      icon={ICONS[title]}
    >
      {children}
    </FormSection>
  );
}

function PickList({
  label,
  hint,
  cacheKey,
  fetchOptions,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  cacheKey: string;
  fetchOptions: (search: string) => Promise<Option[]>;
  value: Option[];
  onChange: (v: Option[]) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-medium text-zinc-700">{label}</span>
      <AsyncMultiSelect
        cacheKey={cacheKey}
        fetchOptions={fetchOptions}
        placeholder={`Select ${label.toLowerCase()}`}
        value={value}
        onChange={onChange}
      />
      {hint && <span className="text-xs text-zinc-500">{hint}</span>}
    </div>
  );
}

export function DoctorForm({ doctor }: { doctor?: Doctor }) {
  const edit = !!doctor;
  const router = useRouter();
  const toast = useToast();
  const qc = useQueryClient();

  const [text, setText] = useState(() => textDefaults(doctor));
  const [specialities, setSpecialities] = useState(
    toOptions(doctor?.specialities),
  );
  const [degrees, setDegrees] = useState(toOptions(doctor?.degrees));
  const [hospitals, setHospitals] = useState(toOptions(doctor?.hospitals));
  const [status, setStatus] = useState<DoctorStatus>(
    doctor?.status ?? "PENDING",
  );
  const [isActive, setActive] = useState(doctor?.isActive ?? true);
  const [isVisible, setVisible] = useState(doctor?.isVisible ?? true);
  const [workDays, setWorkDays] = useState<number[]>(doctor?.workDays ?? []);
  const [present, setPresent] = useState<GeoValue>(toGeoValue(doctor?.present));
  const [permanent, setPermanent] = useState<GeoValue>(
    toGeoValue(doctor?.permanent),
  );
  const [same, setSame] = useState(false);
  const [photo, setPhoto] = useState<ImageChange>(NO_CHANGE);
  const [signature, setSignature] = useState<ImageChange>(NO_CHANGE);
  const [touched, setTouched] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const errors = validate(text, edit);
  const shown: Errors = touched ? errors : {};

  const bind = (key: TextKey) => ({
    value: text[key],
    invalid: !!shown[key],
    onChange: (e: { target: { value: string } }) =>
      setText((t) => ({ ...t, [key]: e.target.value })),
  });

  const input = (
    key: TextKey,
    label: string,
    props: React.ComponentProps<typeof Input> = {},
    required = false,
  ) => (
    <Field label={label} required={required} error={shown[key]}>
      <Input {...bind(key)} {...props} />
    </Field>
  );

  const addressBody = (prefix: "present" | "permanent", g: GeoValue) => ({
    [`${prefix}DivisionId`]: geoId(g.divisionId),
    [`${prefix}DistrictId`]: geoId(g.districtId),
    [`${prefix}AreaId`]: geoId(g.areaId),
    [`${prefix}SubAreaId`]: geoId(g.subAreaId),
  });

  const body = () => {
    const out: Record<string, unknown> = {
      name: text.name.trim(),
      nameBN: orNull(text.nameBN),
      mobile: text.mobile.trim(),
      email: orNull(text.email),
      specialityIds: specialities.map((o) => o.id),
      degreeIds: degrees.map((o) => o.id),
      hospitalIds: hospitals.map((o) => o.id),
      status,
      isActive,
      isVisible,
      workDays: workDays.length ? [...workDays].sort((a, b) => a - b) : null,
      experience: numberOrNull(text.experience),
      bmdcCode: orNull(text.bmdcCode),
      bmdcExpiryDate: orNull(text.bmdcExpiryDate),
      workingAt: orNull(text.workingAt),
      workingAtBN: orNull(text.workingAtBN),
      biography: orNull(text.biography),
      biographyBN: orNull(text.biographyBN),
      consultationDurationMinutes: Number(text.consultationDurationMinutes),
      defaultFollowUpDays: numberOrNull(text.defaultFollowUpDays),
      fee: Number(text.fee || 0),
      followupFee: Number(text.followupFee || 0),
      commission: numberOrNull(text.commission),
      followupCommission: Number(text.followupCommission || 0),
      ...addressBody("present", present),
      presentAddress: orNull(text.presentAddress),
      ...addressBody("permanent", same ? present : permanent),
      permanentAddress: orNull(
        same ? text.presentAddress : text.permanentAddress,
      ),
    };
    if (!edit) {
      // Create: omit empty optional values instead of sending null.
      for (const k of Object.keys(out)) if (out[k] === null) delete out[k];
      out.password = text.password;
    }
    return out;
  };

  const save = useMutation({
    mutationFn: async () => {
      const saved = await api<Doctor>(
        doctor ? `admin/doctor/${doctor.id}` : "admin/doctor",
        { method: doctor ? "PATCH" : "POST", body: body() },
      );
      try {
        await saveImage(`admin/doctor/${saved.id}/profile-pic`, photo);
        await saveImage(`admin/doctor/${saved.id}/signature`, signature);
      } catch (error) {
        // The profile is saved: finish the images from the edit page.
        toast.error(`Saved, but an image was not: ${errorMessage(error)}`);
        router.push(`/admin/doctors/${saved.id}/edit`);
        return null;
      }
      return saved;
    },
    onSuccess: async (saved) => {
      await qc.invalidateQueries({ queryKey: ["doctors"] });
      await qc.invalidateQueries({ queryKey: ["doctor"] });
      if (!saved) return;
      toast.success(edit ? "Doctor updated" : "Doctor created");
      router.push(`/admin/doctors/${saved.id}`);
    },
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (Object.keys(errors).length) {
      toast.error(Object.values(errors)[0] ?? "Check the form");
      return;
    }
    save.mutate();
  };

  const check = (
    label: string,
    checked: boolean,
    onChange: (v: boolean) => void,
  ) => (
    <label className="flex items-center gap-2 text-sm text-zinc-700">
      <input
        type="checkbox"
        className="size-4 accent-teal-600"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );

  return (
    <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
      <section className="flex flex-wrap items-center gap-5 overflow-hidden rounded-2xl bg-linear-to-br from-ink-900 via-ink-800 to-ink-700 p-6 shadow-lift">
        <Avatar
          name={text.name || "New doctor"}
          src={doctor?.profilePicUrl}
          className="size-16 rounded-2xl text-xl ring-4 ring-white/15"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-teal-300">
            {edit ? "Editing doctor" : "New doctor"}
          </p>
          <h2 className="truncate text-xl font-bold tracking-tight text-white">
            {text.name.trim() || "Name not entered yet"}
          </h2>
          <p className="text-sm text-white/60">
            {edit
              ? "Changes apply as soon as you save."
              : "The doctor signs in with the mobile number and the password you set here."}
          </p>
        </div>
        {edit && (
          <Button variant="secondary" onClick={() => setResetOpen(true)}>
            <ShieldCheck className="size-4" aria-hidden />
            Reset password
          </Button>
        )}
      </section>
      <FormLayout sections={SECTIONS}>
        <Section title="Profile">
          <div className="flex flex-wrap gap-x-10 gap-y-4">
            <ImageField
              label="Profile picture"
              currentUrl={doctor?.profilePicUrl}
              value={photo}
              onChange={setPhoto}
            />
            <ImageField
              label="Signature"
              wide
              currentUrl={doctor?.signatureUrl}
              value={signature}
              onChange={setSignature}
            />
          </div>
          <BilingualRow
            en={input("name", "Name", {}, true)}
            bn={input("nameBN", "Name (Bangla)", { lang: "bn" })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {input(
              "mobile",
              "Mobile",
              { type: "tel", placeholder: "01XXXXXXXXX" },
              true,
            )}
            {input("email", "Email", { type: "email" })}
            {!edit &&
              input(
                "password",
                "Password",
                { type: "password", autoComplete: "new-password" },
                true,
              )}
          </div>
        </Section>

        <Section
          title="Status"
          description="Patients can see and book a doctor who is approved and active"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Approval status"
              hint="Rejected and suspended doctors cannot sign in"
            >
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value as DoctorStatus)}
              >
                {Object.entries(DOCTOR_STATUS).map(([value, s]) => (
                  <option key={value} value={value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="flex flex-col justify-center gap-2">
              {check("Active (can sign in)", isActive, setActive)}
              {check("Visible in patient lists", isVisible, setVisible)}
            </div>
          </div>
        </Section>

        <Section title="Credentials">
          <PickList
            label="Specialities"
            hint="The first one is the primary speciality"
            cacheKey="doctor-specialities"
            fetchOptions={specialityOptions}
            value={specialities}
            onChange={setSpecialities}
          />
          <PickList
            label="Degrees"
            hint="Shown in the order you add them"
            cacheKey="doctor-degrees"
            fetchOptions={degreeOptions}
            value={degrees}
            onChange={setDegrees}
          />
          <PickList
            label="Hospitals"
            cacheKey="doctor-hospitals"
            fetchOptions={hospitalOptions}
            value={hospitals}
            onChange={setHospitals}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            {input("experience", "Experience (years)", {
              inputMode: "numeric",
            })}
            {input("bmdcCode", "BMDC code")}
            {input("bmdcExpiryDate", "BMDC expiry date", { type: "date" })}
          </div>
          <BilingualRow
            en={input("workingAt", "Working at")}
            bn={input("workingAtBN", "Working at (Bangla)", { lang: "bn" })}
          />
          <BilingualRow
            en={
              <Field label="Biography">
                <Textarea rows={4} {...bind("biography")} />
              </Field>
            }
            bn={
              <Field label="Biography (Bangla)">
                <Textarea lang="bn" rows={4} {...bind("biographyBN")} />
              </Field>
            }
          />
        </Section>

        <Section title="Consultation and fees">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {input("fee", "Consultation fee (৳)", { inputMode: "numeric" })}
            {input("followupFee", "Follow-up fee (৳)", {
              inputMode: "numeric",
            })}
            {input(
              "consultationDurationMinutes",
              "Consultation duration (minutes)",
              { inputMode: "numeric" },
              true,
            )}
            {input("commission", "Commission (%)", { inputMode: "decimal" })}
            {input("followupCommission", "Follow-up commission (%)", {
              inputMode: "decimal",
            })}
            {input("defaultFollowUpDays", "Default follow-up days", {
              inputMode: "numeric",
            })}
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-zinc-700">
              Working days shown on the profile
            </legend>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {WEEKDAYS.map((d) => (
                <span key={d.value}>
                  {check(d.en, workDays.includes(d.value), (on) =>
                    setWorkDays(
                      on
                        ? [...workDays, d.value]
                        : workDays.filter((v) => v !== d.value),
                    ),
                  )}
                </span>
              ))}
            </div>
          </fieldset>
        </Section>

        <Section title="Present address">
          <GeoFields
            value={present}
            onChange={setPresent}
            saved={
              doctor?.present && {
                divisionId: doctor.present.division,
                districtId: doctor.present.district,
                areaId: doctor.present.area,
                subAreaId: doctor.present.subArea,
              }
            }
          />
          <Field label="Address line">
            <Textarea {...bind("presentAddress")} />
          </Field>
        </Section>

        <Section title="Permanent address">
          {check("Same as present address", same, setSame)}
          {!same && (
            <>
              <GeoFields
                value={permanent}
                onChange={setPermanent}
                saved={
                  doctor?.permanent && {
                    divisionId: doctor.permanent.division,
                    districtId: doctor.permanent.district,
                    areaId: doctor.permanent.area,
                    subAreaId: doctor.permanent.subArea,
                  }
                }
              />
              <Field label="Address line">
                <Textarea {...bind("permanentAddress")} />
              </Field>
            </>
          )}
        </Section>

        <FormError error={save.error} />
        <StickyActions>
          <Link href={edit ? `/admin/doctors/${doctor.id}` : "/admin/doctors"}>
            <Button variant="secondary">Cancel</Button>
          </Link>
          <Button type="submit" loading={save.isPending}>
            {edit ? "Save changes" : "Create doctor"}
          </Button>
        </StickyActions>
      </FormLayout>
      {doctor && (
        <ResetPasswordModal
          open={resetOpen}
          onClose={() => setResetOpen(false)}
          path={`admin/doctor/${doctor.id}/reset-password`}
          subject={doctor.name}
        />
      )}
    </form>
  );
}

export function DoctorCreateView() {
  return (
    <>
      <PageHeader
        title="Add doctor"
        back={{ href: "/admin/doctors", label: "Doctors" }}
      />
      <DoctorForm />
    </>
  );
}

export function DoctorEditView({ id }: { id: number }) {
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["doctor", id],
    queryFn: () => api<Doctor>(`admin/doctor/${id}`),
    // A refetch must not reset a half-edited form.
    staleTime: Infinity,
    refetchOnMount: "always",
  });
  return (
    <>
      <PageHeader
        title="Edit doctor"
        description={data ? bilingual(data.name, data.nameBN) : undefined}
        back={{ href: `/admin/doctors/${id}`, label: "Doctor" }}
      />
      {isLoading && <Spinner />}
      {error && (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      )}
      {data && "present" in data && (
        <DoctorForm key={data.updatedAt} doctor={data} />
      )}
    </>
  );
}
