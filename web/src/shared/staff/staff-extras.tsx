"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  FileText,
  Film,
  Home,
  IdCard,
  Image as ImageIcon,
  MapPin,
  Paperclip,
  Plus,
  X,
  type LucideIcon,
} from "lucide-react";
import { FormSection, sectionId } from "@/shared/forms/form-section";
import { Field } from "@/shared/ui/field";
import { Textarea } from "@/shared/ui/input";
import { Button } from "@/shared/ui/button";
import {
  GeoFields,
  geoId,
  toGeoValue,
  type GeoOptions,
  type GeoValue,
} from "@/shared/forms/geo-fields";
import {
  ImageField,
  NO_CHANGE,
  type ImageChange,
} from "@/shared/forms/image-field";
import type { Api } from "@/shared/lib/api";
import type { Ref } from "@/shared/lib/types";

/** The kinds of document kept for a staff member. */
export const DOCUMENT_TYPES = [
  { type: "NID", label: "National ID (NID)", required: true },
  { type: "SSC", label: "SSC certificate", required: false },
  { type: "HSC", label: "HSC certificate", required: false },
  { type: "OTHER", label: "Other document", required: false },
] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number]["type"];

const MAX_BYTES = 20 * 1024 * 1024;
const ACCEPT =
  "image/jpeg,image/png,image/webp,application/pdf,.doc,.docx,video/mp4,video/webm";

export interface StaffAddress {
  divisionId: number | null;
  districtId: number | null;
  areaId: number | null;
  subAreaId: number | null;
  address: string | null;
  division: Ref | null;
  district: Ref | null;
  area: Ref | null;
  subArea: Ref | null;
}

export interface StaffDocument {
  id: number;
  type: DocumentType;
  mediaType: "IMAGE" | "VIDEO" | "PDF" | "DOC";
  fileName: string | null;
  url: string | null;
}

/** What the API sends of a staff member beyond name and contact. */
export interface StaffExtrasSource {
  profilePicUrl: string | null;
  signatureUrl: string | null;
  present: StaffAddress;
  permanent: StaffAddress;
  media: StaffDocument[];
  missingDocuments: DocumentType[];
}

export interface StaffExtrasState {
  photo: ImageChange;
  signature: ImageChange;
  present: GeoValue;
  permanent: GeoValue;
  presentAddress: string;
  permanentAddress: string;
  same: boolean;
  /** Files chosen, uploaded when the form is saved. */
  pending: Record<DocumentType, File[]>;
  /** Types added with "Add more", shown even before a file is chosen. */
  more: DocumentType[];
}

const EMPTY_PENDING: StaffExtrasState["pending"] = {
  NID: [],
  SSC: [],
  HSC: [],
  OTHER: [],
};

export const initialExtras = (s?: StaffExtrasSource): StaffExtrasState => ({
  photo: NO_CHANGE,
  signature: NO_CHANGE,
  present: toGeoValue(s?.present),
  permanent: toGeoValue(s?.permanent),
  presentAddress: s?.present.address ?? "",
  permanentAddress: s?.permanent.address ?? "",
  same: false,
  pending: { ...EMPTY_PENDING },
  more: [],
});

const orNull = (v: string) => v.trim() || null;
const geoBody = (prefix: "present" | "permanent", g: GeoValue) => ({
  [`${prefix}DivisionId`]: geoId(g.divisionId),
  [`${prefix}DistrictId`]: geoId(g.districtId),
  [`${prefix}AreaId`]: geoId(g.areaId),
  [`${prefix}SubAreaId`]: geoId(g.subAreaId),
});

/** The part of the create or update body that these fields own. */
export function extrasBody(x: StaffExtrasState): Record<string, unknown> {
  return {
    ...geoBody("present", x.present),
    presentAddress: orNull(x.presentAddress),
    ...geoBody("permanent", x.same ? x.present : x.permanent),
    permanentAddress: orNull(x.same ? x.presentAddress : x.permanentAddress),
  };
}

/** The national ID must be there already or chosen now. */
export function missingNid(
  x: StaffExtrasState,
  source?: StaffExtrasSource,
): string | null {
  const have =
    x.pending.NID.length > 0 || !!source?.media.some((m) => m.type === "NID");
  return have ? null : "Add the national ID (NID)";
}

/**
 * Sends the photo, the signature and the chosen documents once the staff
 * member exists. Stops at the first failure and says which file it was.
 */
export async function saveExtras(
  api: Api,
  base: string,
  id: number,
  x: StaffExtrasState,
): Promise<void> {
  const send = async (path: string, file: File, type?: string) => {
    const body = new FormData();
    if (type) body.append("type", type);
    body.append("file", file);
    try {
      await api(path, { method: "POST", body });
    } catch (error) {
      const reason = error instanceof Error ? error.message : "failed";
      throw new Error(`${file.name}: ${reason}`);
    }
  };
  for (const [key, change] of [
    ["profile-pic", x.photo],
    ["signature", x.signature],
  ] as const) {
    if (change.file) await send(`${base}/${id}/${key}`, change.file);
    else if (change.remove)
      await api(`${base}/${id}/${key}`, { method: "DELETE" });
  }
  for (const { type } of DOCUMENT_TYPES) {
    for (const file of x.pending[type]) {
      await send(`${base}/${id}/media`, file, type);
    }
  }
}

const SECTION_ICONS: Record<string, LucideIcon> = {
  "Photo and signature": ImageIcon,
  "Present address": MapPin,
  "Permanent address": Home,
  Documents: IdCard,
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <FormSection
      id={sectionId(title)}
      title={title}
      icon={SECTION_ICONS[title]}
    >
      {children}
    </FormSection>
  );
}

const iconOf = (kind: StaffDocument["mediaType"]) =>
  kind === "IMAGE" ? ImageIcon : kind === "VIDEO" ? Film : FileText;

function DocumentSlot({
  label,
  required,
  existing,
  files,
  onFiles,
  onRemoveExisting,
  error,
}: {
  label: string;
  required: boolean;
  existing: StaffDocument[];
  files: File[];
  onFiles: (files: File[]) => void;
  onRemoveExisting?: (doc: StaffDocument) => void;
  error?: string | null;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const pick = (list: FileList | null) => {
    if (!list?.length) return;
    const chosen = Array.from(list);
    const big = chosen.find((f) => f.size > MAX_BYTES);
    if (big) {
      setProblem(`${big.name} is larger than 20 MB`);
      return;
    }
    setProblem(null);
    onFiles([...files, ...chosen]);
  };
  return (
    <div className="rounded-lg border border-zinc-200 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-zinc-800">
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </span>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => input.current?.click()}
        >
          <Paperclip className="size-4" aria-hidden />
          Add file
        </Button>
      </div>
      <ul className="mt-2 flex flex-col gap-1">
        {existing.map((doc) => {
          const Icon = iconOf(doc.mediaType);
          return (
            <li
              key={doc.id}
              className="flex items-center gap-2 text-sm text-zinc-700"
            >
              <Icon className="size-4 shrink-0 text-zinc-400" aria-hidden />
              {doc.url ? (
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noreferrer"
                  className="min-w-0 flex-1 truncate text-teal-700 hover:underline"
                >
                  {doc.fileName ?? "Document"}
                </a>
              ) : (
                <span className="min-w-0 flex-1 truncate">
                  {doc.fileName ?? "Document"}
                </span>
              )}
              {onRemoveExisting && (
                <button
                  type="button"
                  aria-label={`Remove ${doc.fileName ?? "document"}`}
                  className="text-zinc-400 hover:text-red-600"
                  onClick={() => onRemoveExisting(doc)}
                >
                  <X className="size-4" aria-hidden />
                </button>
              )}
            </li>
          );
        })}
        {files.map((file, i) => (
          <li
            key={`${file.name}-${i}`}
            className="flex items-center gap-2 text-sm text-zinc-700"
          >
            <Paperclip className="size-4 shrink-0 text-teal-600" aria-hidden />
            <span className="min-w-0 flex-1 truncate">{file.name}</span>
            <span className="text-xs text-zinc-400">to upload</span>
            <button
              type="button"
              aria-label={`Do not upload ${file.name}`}
              className="text-zinc-400 hover:text-red-600"
              onClick={() => onFiles(files.filter((_, j) => j !== i))}
            >
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
        {!existing.length && !files.length && (
          <li className="text-xs text-zinc-400">Nothing added yet</li>
        )}
      </ul>
      {(problem || error) && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {problem ?? error}
        </p>
      )}
      <input
        ref={input}
        type="file"
        multiple
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => {
          pick(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}

interface Props {
  value: StaffExtrasState;
  onChange: (value: StaffExtrasState) => void;
  /** The saved staff member, when editing. */
  source?: StaffExtrasSource;
  useOptions: (value: GeoValue) => GeoOptions;
  /** Shown on the documents that are required but missing. */
  documentError?: string | null;
  /** Removes a saved document at once. Without it, saved ones are read only. */
  onRemoveDocument?: (doc: StaffDocument) => void;
}

/** Photo, signature, addresses and documents, the same in every staff form. */
export function StaffExtrasFields({
  value,
  onChange,
  source,
  useOptions,
  documentError,
  onRemoveDocument,
}: Props) {
  const [otherProblem, setOtherProblem] = useState<string | null>(null);
  const set = (patch: Partial<StaffExtrasState>) =>
    onChange({ ...value, ...patch });
  const present = (type: DocumentType) =>
    value.more.includes(type) ||
    value.pending[type].length > 0 ||
    !!source?.media.some((m) => m.type === type);
  const shown = DOCUMENT_TYPES.filter((d) => d.required || present(d.type));
  // Other can be picked again and again; the others only once.
  const hidden = DOCUMENT_TYPES.filter(
    (d) => !d.required && (d.type === "OTHER" || !present(d.type)),
  );
  const otherInput = useRef<HTMLInputElement>(null);
  const addOther = (list: FileList | null) => {
    if (!list?.length) return;
    const chosen = Array.from(list);
    const big = chosen.find((f) => f.size > MAX_BYTES);
    if (big) {
      setOtherProblem(`${big.name} is larger than 20 MB`);
      return;
    }
    setOtherProblem(null);
    set({
      more: value.more.includes("OTHER")
        ? value.more
        : [...value.more, "OTHER"],
      pending: { ...value.pending, OTHER: [...value.pending.OTHER, ...chosen] },
    });
  };
  const hasNid =
    value.pending.NID.length > 0 ||
    !!source?.media.some((m) => m.type === "NID");
  const saved = (a?: StaffAddress) =>
    a && {
      divisionId: a.division,
      districtId: a.district,
      areaId: a.area,
      subAreaId: a.subArea,
    };
  return (
    <>
      <Section title="Photo and signature">
        <div className="flex flex-wrap gap-8">
          <ImageField
            label="Profile picture"
            currentUrl={source?.profilePicUrl}
            value={value.photo}
            onChange={(photo) => set({ photo })}
          />
          <ImageField
            label="Signature"
            wide
            currentUrl={source?.signatureUrl}
            value={value.signature}
            onChange={(signature) => set({ signature })}
          />
        </div>
      </Section>

      <Section title="Present address">
        <GeoFields
          useOptions={useOptions}
          value={value.present}
          onChange={(present) => set({ present })}
          saved={saved(source?.present)}
        />
        <Field label="Address line">
          <Textarea
            maxLength={1000}
            value={value.presentAddress}
            onChange={(e) => set({ presentAddress: e.target.value })}
          />
        </Field>
      </Section>

      <Section title="Permanent address">
        <label className="flex items-center gap-2 text-sm text-zinc-700">
          <input
            type="checkbox"
            className="size-4 accent-teal-600"
            checked={value.same}
            onChange={(e) => set({ same: e.target.checked })}
          />
          Same as present address
        </label>
        {!value.same && (
          <>
            <GeoFields
              useOptions={useOptions}
              value={value.permanent}
              onChange={(permanent) => set({ permanent })}
              saved={saved(source?.permanent)}
            />
            <Field label="Address line">
              <Textarea
                maxLength={1000}
                value={value.permanentAddress}
                onChange={(e) => set({ permanentAddress: e.target.value })}
              />
            </Field>
          </>
        )}
      </Section>

      <Section title="Documents">
        <p className="text-sm text-zinc-500">
          The national ID is required. Use Add more for certificates or other
          papers. Images, PDF, Word or video, up to 20 MB each.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {shown.map(({ type, label, required }) => (
            <DocumentSlot
              key={type}
              label={label}
              required={required}
              existing={source?.media.filter((m) => m.type === type) ?? []}
              files={value.pending[type]}
              onFiles={(files) =>
                set({ pending: { ...value.pending, [type]: files } })
              }
              onRemoveExisting={onRemoveDocument}
              error={
                required && documentError && !hasNid ? documentError : null
              }
            />
          ))}
        </div>
        {otherProblem && (
          <p role="alert" className="text-sm text-red-600">
            {otherProblem}
          </p>
        )}
        {hidden.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 text-sm font-medium text-zinc-600">
              <Plus className="size-4" aria-hidden />
              Add more:
            </span>
            {hidden.map(({ type, label }) => (
              <Button
                key={type}
                size="sm"
                variant="secondary"
                onClick={() =>
                  type === "OTHER"
                    ? otherInput.current?.click()
                    : set({ more: [...value.more, type] })
                }
              >
                {label}
              </Button>
            ))}
            <input
              ref={otherInput}
              type="file"
              multiple
              accept={ACCEPT}
              className="hidden"
              onChange={(e) => {
                addOther(e.target.files);
                e.target.value = "";
              }}
            />
          </div>
        )}
      </Section>
    </>
  );
}
