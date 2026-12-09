"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CircleCheck,
  Eye,
  FileText,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Avatar } from "@/shared/ui/avatar";
import { DetailHero } from "@/shared/ui/detail-hero";
import { PanelCard } from "@/shared/ui/panel-card";
import { ErrorState } from "@/shared/ui/empty-state";
import { Field } from "@/shared/ui/field";
import { Input, Select, Textarea } from "@/shared/ui/input";
import { ConfirmDialog, Modal } from "@/shared/ui/modal";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { Tabs } from "@/shared/ui/tabs";
import { useToast } from "@/shared/ui/toast";
import { FormError } from "@/shared/forms/form-error";
import { formatDate, formatTime, todayDhaka } from "@/shared/lib/format";
import { errorMessage } from "@/shared/lib/api";
import {
  draftOf,
  type Draft,
  type PatientDetails,
  type Prescription,
} from "@/shared/prescription/editor-types";
import { HistorySection } from "./history-section";
import { ItemSection } from "./item-section";
import { MedicineSection } from "./medicine-section";
import { PastPanel } from "./past-panel";
import { useRxPortal } from "./portal";
import { PrescriptionSheet } from "./prescription-sheet";
import { useAutosave, type SaveState } from "./use-autosave";

const TABS = [
  { key: "complaints", label: "Complaints and vitals" },
  { key: "history", label: "History" },
  { key: "diagnosis", label: "Diagnosis and tests" },
  { key: "medicines", label: "Medicines" },
  { key: "advice", label: "Advice and follow-up" },
];

const SAVE_LABEL: Record<SaveState, string> = {
  saved: "All changes saved",
  pending: "Unsaved changes",
  saving: "Saving...",
  error: "Not saved",
};

const NUMBERS = [
  { key: "age", label: "Age (years)", max: 150, step: 1 },
  { key: "weight", label: "Weight (kg)", max: 500, step: 0.1 },
  { key: "height", label: "Height (cm)", max: 300, step: 0.1 },
] as const;

function PatientCard({
  details,
  onChange,
}: {
  details: PatientDetails;
  onChange: (details: PatientDetails) => void;
}) {
  return (
    <PanelCard
      icon={UserRound}
      title="Patient details"
      description="Printed on the prescription."
      bodyClassName="grid gap-3 p-5 sm:grid-cols-4"
    >
      <>
        <Field label="Gender">
          <Select
            value={details.gender ?? ""}
            onChange={(e) =>
              onChange({
                ...details,
                gender:
                  (e.target.value as PatientDetails["gender"]) || undefined,
              })
            }
          >
            <option value="">Not set</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </Select>
        </Field>
        {NUMBERS.map((n) => (
          <Field key={n.key} label={n.label}>
            <Input
              type="number"
              min={0}
              max={n.max}
              step={n.step}
              value={details[n.key] ?? ""}
              onChange={(e) => {
                const value = Number(e.target.value);
                const valid =
                  e.target.value !== "" &&
                  value >= 0 &&
                  value <= n.max &&
                  (n.key !== "age" || Number.isInteger(value));
                onChange({ ...details, [n.key]: valid ? value : undefined });
              }}
            />
          </Field>
        ))}
      </>
    </PanelCard>
  );
}

function Editor({
  initial,
  current,
  refresh,
}: {
  initial: Prescription;
  /** Latest from the server: history is stored as it is added. */
  current: Prescription;
  refresh: () => Promise<unknown>;
}) {
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<Draft>(() => draftOf(initial));
  const [tab, setTab] = useState(TABS[0].key);
  const [preview, setPreview] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const { state, error, flush } = useAutosave(initial.id, draft);
  const change = (values: Partial<Draft>) =>
    setDraft((d) => ({ ...d, ...values }));

  const a = initial.appointment;
  const future = a.appointmentDate > todayDhaka();
  const empty = !draft.items.length && !draft.medicines.length;
  const female = draft.patientDetails.gender === "Female";
  const { api, diagnosis, appointments, isStaff } = useRxPortal();

  const complete = useMutation({
    mutationFn: async () => {
      if (!(await flush())) throw new Error("Save the draft first");
      return api<Prescription>(`${diagnosis}/${initial.id}/complete`, {
        method: "POST",
      });
    },
    onSuccess: async () => {
      await Promise.all(
        [
          "prescription",
          "appointment",
          "appointments",
          "summary",
          "past-records",
        ].map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
      );
      toast.success("Prescription completed");
      router.replace(`${appointments}/${a.id}/prescription`);
    },
    onSettled: () => setConfirming(false),
  });

  const items = (
    kind: Parameters<typeof ItemSection>[0]["kind"],
    title: string,
    placeholder: string,
  ) => (
    <ItemSection
      kind={kind}
      title={title}
      placeholder={placeholder}
      items={draft.items}
      onChange={(next) => change({ items: next })}
    />
  );
  const history = (kind: Parameters<typeof HistorySection>[0]["kind"]) => (
    <HistorySection
      diagnosisId={initial.id}
      kind={kind}
      history={current.history}
      onChanged={refresh}
    />
  );

  return (
    <>
      <DetailHero
        back={{ href: `${appointments}/${a.id}`, label: "Appointment" }}
        avatar={
          <Avatar
            name={draft.patientDetails.fullName}
            className="size-16 rounded-2xl text-xl ring-4 ring-white/15"
          />
        }
        title={draft.patientDetails.fullName}
        badges={
          <span
            role="status"
            className={
              state === "error"
                ? "rounded-full bg-red-500/20 px-2.5 py-0.5 text-xs font-semibold text-red-200"
                : "rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-teal-100"
            }
          >
            {SAVE_LABEL[state]}
          </span>
        }
        lines={[
          "Prescription",
          `${formatDate(a.appointmentDate)}, ${formatTime(a.slotStartTime)} · ${draft.patientDetails.mobile}`,
        ]}
        actions={
          <>
            <Button variant="secondary" onClick={() => setPreview(true)}>
              <Eye className="size-4" aria-hidden />
              Preview
            </Button>
            {isStaff ? (
              <span className="text-[13px] text-white/60">
                The doctor completes it
              </span>
            ) : (
              <Button
                disabled={future || empty}
                title={
                  future
                    ? "You can complete it on the day of the visit"
                    : empty
                      ? "Add something to prescribe first"
                      : undefined
                }
                onClick={() => setConfirming(true)}
              >
                <CircleCheck className="size-4" aria-hidden />
                Complete
              </Button>
            )}
          </>
        }
        stats={[
          {
            icon: Stethoscope,
            label: "Diagnosis and tests",
            value: draft.items.filter(
              (i) => i.kind !== "CHIEF_COMPLAINT" && i.kind !== "ADVICE",
            ).length,
          },
          { icon: FileText, label: "Medicines", value: draft.medicines.length },
        ]}
      />

      {future && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          This visit is on {formatDate(a.appointmentDate)}. You can prepare the
          prescription now and complete it that day.
        </p>
      )}
      {error && (
        <div className="mb-4">
          <FormError error={new Error(error)} />
        </div>
      )}
      <div className="mb-4">
        <FormError error={complete.error} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-4">
          <PatientCard
            details={draft.patientDetails}
            onChange={(patientDetails) => change({ patientDetails })}
          />
          <div>
            <Tabs items={TABS} active={tab} onChange={setTab} />
            <div className="space-y-4">
              {tab === "complaints" && (
                <>
                  {items(
                    "CHIEF_COMPLAINT",
                    "Chief complaints",
                    "e.g. Fever for 3 days",
                  )}
                  {history("vitals")}
                </>
              )}
              {tab === "history" && (
                <>
                  {history("pastIllness")}
                  {history("drug")}
                  {history("family")}
                  {female && history("menstrual")}
                </>
              )}
              {tab === "diagnosis" && (
                <>
                  {items("DIAGNOSIS", "Diagnosis", "e.g. Viral fever")}
                  {items("LAB_TEST", "Investigations", "e.g. CBC")}
                </>
              )}
              {tab === "medicines" && (
                <MedicineSection
                  medicines={draft.medicines}
                  onChange={(medicines) => change({ medicines })}
                />
              )}
              {tab === "advice" && (
                <>
                  {items("ADVICE", "Advice", "e.g. Drink plenty of water")}
                  <PanelCard
                    icon={CircleCheck}
                    title="Follow-up"
                    bodyClassName="grid gap-3 p-5 sm:grid-cols-[180px_1fr]"
                  >
                    <>
                      <Field label="After (days)">
                        <Input
                          type="number"
                          min={1}
                          max={365}
                          value={draft.followUpDay ?? ""}
                          onChange={(e) => {
                            const days = Number(e.target.value);
                            change({
                              followUpDay:
                                Number.isInteger(days) &&
                                days >= 1 &&
                                days <= 365
                                  ? days
                                  : null,
                            });
                          }}
                        />
                      </Field>
                      <Field label="Note">
                        <Textarea
                          maxLength={2000}
                          value={draft.followUpComment}
                          onChange={(e) =>
                            change({ followUpComment: e.target.value })
                          }
                        />
                      </Field>
                    </>
                  </PanelCard>
                </>
              )}
            </div>
          </div>
        </div>
        <PastPanel diagnosisId={initial.id} />
      </div>

      <Modal
        open={preview}
        title="Preview"
        size="lg"
        onClose={() => setPreview(false)}
      >
        <PrescriptionSheet prescription={current} draft={draft} />
      </Modal>
      <ConfirmDialog
        open={confirming}
        title="Complete prescription"
        message="The visit is marked completed too. A completed prescription cannot be changed."
        confirmLabel="Complete"
        loading={complete.isPending}
        onConfirm={() => complete.mutate()}
        onClose={() => setConfirming(false)}
      />
    </>
  );
}

export function PrescriptionEditor({
  appointmentId,
}: {
  appointmentId: number;
}) {
  const router = useRouter();
  const { api, diagnosis, appointments } = useRxPortal();
  // Opening creates the draft once; asking again returns the same one.
  const opened = useQuery({
    queryKey: ["prescription-open", appointmentId],
    queryFn: () =>
      api<Prescription>(`${diagnosis}/appointment/${appointmentId}`, {
        method: "POST",
      }),
    staleTime: Infinity,
    gcTime: 0,
  });
  const latest = useQuery({
    queryKey: ["prescription", appointmentId],
    queryFn: () =>
      api<Prescription>(`${diagnosis}/appointment/${appointmentId}`),
    enabled: !!opened.data,
  });
  const done = opened.data?.status === "COMPLETED";
  useEffect(() => {
    if (done) {
      router.replace(`${appointments}/${appointmentId}/prescription`);
    }
  }, [done, appointmentId, appointments, router]);

  if (opened.error)
    return (
      <>
        <PageHeader
          title="Prescription"
          back={{
            href: `${appointments}/${appointmentId}`,
            label: "Appointment",
          }}
        />
        <ErrorState
          message={errorMessage(opened.error)}
          onRetry={() => opened.refetch()}
        />
      </>
    );
  if (!opened.data || done) return <Spinner />;
  return (
    <Editor
      key={opened.data.id}
      initial={opened.data}
      current={latest.data ?? opened.data}
      refresh={() => latest.refetch()}
    />
  );
}
