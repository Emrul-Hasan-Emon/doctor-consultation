"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  CircleDollarSign,
  Clock,
  CreditCard,
  Paperclip,
  RotateCcw,
} from "lucide-react";
import { FormError } from "@/shared/forms/form-error";
import type { Api } from "@/shared/lib/api";
import { formatDateTime, formatMoney } from "@/shared/lib/format";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Input, Select, Textarea } from "@/shared/ui/input";
import { Modal } from "@/shared/ui/modal";
import { PanelCard } from "@/shared/ui/panel-card";
import { Spinner } from "@/shared/ui/spinner";
import { useToast } from "@/shared/ui/toast";
import { PaymentStatusBadge } from "./payment-badge";
import {
  PAYMENT_EVENT_LABEL,
  PAYMENT_METHOD_LABEL,
  type GatewayChoice,
  type PayStart,
  type PaymentLog,
  type PaymentView,
} from "./types";
import { T, useT } from "@/shared/i18n/translate";

type Portal = "admin" | "doctor" | "patient";

const FIELD_LABEL: Record<string, string> = {
  provider: "Wallet",
  mobile: "Mobile number",
  bankName: "Bank",
  accountHolderName: "Account holder",
  accountNo: "Account number",
  branch: "Branch",
  routingNo: "Routing number",
  cardHolderName: "Card holder",
  last4: "Last 4 digits",
  brand: "Card brand",
};

/** The payment of one appointment: its state, what can be done, and its history. */
export function PaymentCard({
  payment,
  appointmentId,
  portal,
  api,
  onChanged,
}: {
  payment: PaymentView;
  appointmentId: number;
  portal: Portal;
  api: Api;
  onChanged: () => void | Promise<unknown>;
}) {
  const t = useT();
  const [dialog, setDialog] = useState<"paid" | "revert" | "pay" | null>(null);
  const payer = Object.entries(payment.payerInfo ?? {}).filter(
    ([key, value]) => key !== "type" && value,
  );
  const done = async () => {
    setDialog(null);
    await onChanged();
  };

  return (
    <>
      <PanelCard
        icon={CircleDollarSign}
        title="Payment"
        description={t("{amount} for this appointment", {
          amount: formatMoney(payment.amount),
        })}
        actions={
          <>
            {payment.canPayOnline && (
              <Button size="sm" onClick={() => setDialog("pay")}>
                <CreditCard className="size-4" aria-hidden />
                PAY NOW
              </Button>
            )}
            {payment.canManage && payment.status === "DUE" && (
              <Button size="sm" onClick={() => setDialog("paid")}>
                <CheckCircle2 className="size-4" aria-hidden />
                Mark as paid
              </Button>
            )}
            {payment.canManage && payment.status === "PAID" && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setDialog("revert")}
              >
                <RotateCcw className="size-4" aria-hidden />
                Revert to due
              </Button>
            )}
          </>
        }
        bodyClassName="p-5"
      >
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm md:grid-cols-4">
          <Fact label="Status">
            <PaymentStatusBadge status={payment.status} />
          </Fact>
          <Fact label="Method">
            <T>
              {payment.method
                ? PAYMENT_METHOD_LABEL[payment.method]
                : "Not chosen yet"}
            </T>
          </Fact>
          <Fact label="Gateway">{payment.gateway?.name ?? "–"}</Fact>
          <Fact label="Paid on">
            {payment.paidAt ? formatDateTime(payment.paidAt) : "–"}
          </Fact>
          {payment.transactionId && (
            <Fact label="Transaction">
              <span className="font-mono text-xs">{payment.transactionId}</span>
            </Fact>
          )}
          {payer.map(([key, value]) => (
            <Fact key={key} label={FIELD_LABEL[key] ?? key}>
              {String(value)}
            </Fact>
          ))}
        </dl>
        {payment.holdExpiresAt && payment.status === "DUE" && (
          <p
            role="status"
            className="mt-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900"
          >
            <Clock className="size-4 shrink-0" aria-hidden />
            {t(
              portal === "patient"
                ? "Pay by {time} or the booking is cancelled and the slot is released."
                : "The patient has until {time} or the booking is cancelled and the slot is released.",
              { time: formatDateTime(payment.holdExpiresAt) },
            )}
          </p>
        )}

        <h3 className="mt-6 text-[13px] font-bold uppercase tracking-wide text-zinc-500">
          <T>Payment history</T>
        </h3>
        <ol className="mt-3 space-y-4 border-l border-zinc-200 pl-5">
          {payment.history.map((log) => (
            <LogRow key={log.id} log={log} />
          ))}
        </ol>
      </PanelCard>

      {dialog === "paid" && (
        <ProofDialog
          title="Mark as paid"
          intro="The patient paid in cash. You can add a note and a photo or PDF of the receipt."
          action="Mark paid"
          portal={portal}
          appointmentId={appointmentId}
          api={api}
          path="mark-paid"
          notesRequired={false}
          onClose={() => setDialog(null)}
          onDone={done}
        />
      )}
      {dialog === "revert" && (
        <ProofDialog
          title="Revert to due"
          intro="The payment goes back to due. Say why: it is kept in the history."
          action="Revert to due"
          danger
          portal={portal}
          appointmentId={appointmentId}
          api={api}
          path="revert"
          notesRequired
          onClose={() => setDialog(null)}
          onDone={done}
        />
      )}
      {dialog === "pay" && (
        <PayDialog
          appointmentId={appointmentId}
          amount={payment.amount}
          api={api}
          onClose={() => setDialog(null)}
          onDone={done}
        />
      )}
    </>
  );
}

function Fact({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs font-semibold text-zinc-500">
        <T>{label}</T>
      </dt>
      <dd className="mt-0.5 font-medium text-zinc-900">{children}</dd>
    </div>
  );
}

function LogRow({ log }: { log: PaymentLog }) {
  const t = useT();
  const changed =
    log.previousStatus && log.previousStatus !== log.currentStatus;
  return (
    <li className="relative">
      <span
        aria-hidden
        className="absolute -left-[26px] top-1.5 size-2.5 rounded-full bg-teal-600"
      />
      <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-zinc-900">
        <T>{PAYMENT_EVENT_LABEL[log.event]}</T>
        {changed && log.previousStatus && (
          <span className="flex items-center gap-1 text-xs text-zinc-500">
            <PaymentStatusBadge status={log.previousStatus} /> <T>to</T>
            <PaymentStatusBadge status={log.currentStatus} />
          </span>
        )}
        {log.gatewayName && <Badge tone="violet">{log.gatewayName}</Badge>}
      </p>
      <p className="text-xs text-zinc-500">
        {formatDateTime(log.createdAt)}
        {log.actorName
          ? ` ${t("by")} ${log.actorName}`
          : log.actorType === null
            ? ` ${t("by the system")}`
            : ""}
      </p>
      {log.notes && (
        <p className="mt-1 text-sm text-zinc-700">
          <T>{log.notes}</T>
        </p>
      )}
      {log.attachmentUrl && (
        <a
          href={log.attachmentUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:underline"
        >
          <Paperclip className="size-3.5" aria-hidden />
          <T>Attachment</T>
        </a>
      )}
      {(log.payload || log.response) && (
        <details className="mt-1 text-xs text-zinc-600">
          <summary className="cursor-pointer font-semibold">
            <T>Gateway data</T>
          </summary>
          {log.payload && (
            <pre className="mt-1 overflow-x-auto rounded bg-zinc-50 p-2">
              Sent: {JSON.stringify(log.payload, null, 2)}
            </pre>
          )}
          {log.response && (
            <pre className="mt-1 overflow-x-auto rounded bg-zinc-50 p-2">
              Received: {JSON.stringify(log.response, null, 2)}
            </pre>
          )}
        </details>
      )}
    </li>
  );
}

/** Notes and an optional proof, for marking paid or taking a payment back. */
function ProofDialog({
  title,
  intro,
  action,
  danger,
  portal,
  appointmentId,
  api,
  path,
  notesRequired,
  onClose,
  onDone,
}: {
  title: string;
  intro: string;
  action: string;
  danger?: boolean;
  portal: Portal;
  appointmentId: number;
  api: Api;
  path: "mark-paid" | "revert";
  notesRequired: boolean;
  onClose: () => void;
  onDone: () => void | Promise<unknown>;
}) {
  const toast = useToast();
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [touched, setTouched] = useState(false);
  const missing = notesRequired && !notes.trim();

  const send = useMutation({
    mutationFn: () => {
      const body = new FormData();
      if (notes.trim()) body.append("notes", notes.trim());
      if (file) body.append("file", file);
      return api(`${portal}/payment/appointment/${appointmentId}/${path}`, {
        method: "POST",
        body,
      });
    },
    onSuccess: async () => {
      toast.success(
        path === "mark-paid" ? "Marked as paid" : "Payment updated",
      );
      await onDone();
    },
  });

  return (
    <Modal open title={title} onClose={onClose} size="sm">
      <div className="space-y-4">
        <p className="text-sm text-zinc-600">{intro}</p>
        <Field
          label={notesRequired ? "Notes" : "Notes (optional)"}
          required={notesRequired}
          error={touched && missing ? "Notes are required" : undefined}
        >
          <Textarea
            value={notes}
            maxLength={1000}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Field>
        <Field label="Attachment (optional)" hint="Image, PDF or Word file">
          <input
            type="file"
            accept="image/*,application/pdf,.doc,.docx"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block w-full text-sm text-zinc-600 file:mr-3 file:rounded-md file:border file:border-zinc-300 file:bg-white file:px-3 file:py-1.5 file:text-sm file:font-medium"
          />
        </Field>
        <FormError error={send.error} />
        <div className="flex justify-end gap-2">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={send.isPending}
          >
            Cancel
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            loading={send.isPending}
            onClick={() => {
              setTouched(true);
              if (!missing) send.mutate();
            }}
          >
            {action}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

type OnlineMethod = "MFS" | "BANK" | "CARD";

const FIELDS: Record<
  OnlineMethod,
  {
    key: string;
    label: string;
    required: boolean;
    inputMode?: "numeric" | "tel";
  }[]
> = {
  MFS: [
    {
      key: "provider",
      label: "Wallet (bKash, Nagad, Rocket...)",
      required: true,
    },
    {
      key: "mobile",
      label: "Wallet mobile number",
      required: true,
      inputMode: "tel",
    },
  ],
  BANK: [
    { key: "bankName", label: "Bank name", required: true },
    { key: "accountHolderName", label: "Account holder name", required: true },
    {
      key: "accountNo",
      label: "Account number",
      required: true,
      inputMode: "numeric",
    },
    { key: "branch", label: "Branch", required: false },
    {
      key: "routingNo",
      label: "Routing number",
      required: false,
      inputMode: "numeric",
    },
  ],
  CARD: [
    { key: "cardHolderName", label: "Card holder name", required: false },
    {
      key: "last4",
      label: "Last 4 digits",
      required: false,
      inputMode: "numeric",
    },
    {
      key: "brand",
      label: "Card brand (Visa, Mastercard...)",
      required: false,
    },
  ],
};

/** PAY NOW: pick a gateway, say who pays, and finish the payment. */
function PayDialog({
  appointmentId,
  amount,
  api,
  onClose,
  onDone,
}: {
  appointmentId: number;
  amount: number;
  api: Api;
  onClose: () => void;
  onDone: () => void | Promise<unknown>;
}) {
  const t = useT();
  const toast = useToast();
  const [gatewayId, setGatewayId] = useState<number | null>(null);
  const [method, setMethod] = useState<OnlineMethod>("MFS");
  const [payer, setPayer] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState(false);
  const [started, setStarted] = useState<PayStart | null>(null);

  const gateways = useQuery({
    queryKey: ["payment-gateways", "choices"],
    queryFn: () => api<GatewayChoice[]>("patient/payment/gateways"),
  });

  const missing = FIELDS[method].filter(
    (f) => f.required && !payer[f.key]?.trim(),
  );

  const start = useMutation({
    mutationFn: () =>
      api<PayStart>(`patient/payment/appointment/${appointmentId}/pay`, {
        method: "POST",
        body: {
          gatewayId,
          method,
          payerInfo: Object.fromEntries(
            FIELDS[method]
              .map((f) => [f.key, payer[f.key]?.trim() ?? ""] as const)
              .filter(([, v]) => v),
          ),
        },
      }),
    onSuccess: (result) => {
      if (result.redirectUrl) {
        window.location.href = result.redirectUrl;
        return;
      }
      setStarted(result);
    },
  });

  const finish = useMutation({
    mutationFn: (outcome: "SUCCESS" | "FAILED") =>
      api(`patient/payment/appointment/${appointmentId}/sandbox-complete`, {
        method: "POST",
        body: { reference: started?.reference, outcome },
      }),
    onSuccess: async (_r, outcome) => {
      if (outcome === "SUCCESS") toast.success(t("Payment received"));
      else toast.error(t("The payment failed. You can try again."));
      await onDone();
    },
  });

  return (
    <Modal open title="Pay now" onClose={onClose} size="md">
      {started ? (
        <div className="space-y-4">
          <p className="rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-sm text-violet-900">
            {t(
              "{gateway} is a test gateway: no money moves. Choose how this payment of {amount} ends.",
              {
                gateway: started.gateway.name,
                amount: formatMoney(started.amount),
              },
            )}
          </p>
          <FormError error={finish.error} />
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              variant="secondary"
              loading={finish.isPending && finish.variables === "FAILED"}
              disabled={finish.isPending}
              onClick={() => finish.mutate("FAILED")}
            >
              Simulate a failed payment
            </Button>
            <Button
              loading={finish.isPending && finish.variables === "SUCCESS"}
              disabled={finish.isPending}
              onClick={() => finish.mutate("SUCCESS")}
            >
              Simulate a successful payment
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <p className="text-sm text-zinc-600">
            {t(
              "Pay {amount} for this appointment. Choose a gateway and tell us who is paying.",
              { amount: formatMoney(amount) },
            )}
          </p>
          {gateways.isLoading ? (
            <Spinner />
          ) : gateways.error ? (
            <FormError error={gateways.error} />
          ) : !gateways.data?.length ? (
            <p className="text-sm text-zinc-500">
              <T>
                No payment gateway is available right now. Please pay at the
                chamber.
              </T>
            </p>
          ) : (
            <fieldset className="grid gap-2 sm:grid-cols-2">
              <legend className="mb-2 text-[13px] font-semibold text-zinc-700">
                <T>Payment gateway</T>
              </legend>
              {gateways.data.map((g) => (
                <label
                  key={g.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm ${gatewayId === g.id ? "border-teal-600 bg-teal-50/60 ring-1 ring-teal-600" : "border-zinc-200 hover:bg-zinc-50"}`}
                >
                  <input
                    type="radio"
                    name="gateway"
                    className="sr-only"
                    checked={gatewayId === g.id}
                    onChange={() => setGatewayId(g.id)}
                  />
                  {g.iconUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={g.iconUrl}
                      alt=""
                      className="size-9 rounded-lg object-contain"
                    />
                  ) : (
                    <span className="grid size-9 place-items-center rounded-lg bg-zinc-100 font-bold text-zinc-600">
                      {g.name.slice(0, 1)}
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block font-semibold text-zinc-900">
                      {g.name}
                    </span>
                    {g.description && (
                      <span className="line-clamp-2 text-xs text-zinc-500">
                        {g.description}
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </fieldset>
          )}
          {!!gateways.data?.length && (
            <>
              <Field label="Pay with">
                <Select
                  value={method}
                  onChange={(e) => {
                    setMethod(e.target.value as OnlineMethod);
                    setTouched(false);
                  }}
                >
                  <option value="MFS">{t("Mobile wallet")}</option>
                  <option value="BANK">{t("Bank account")}</option>
                  <option value="CARD">{t("Card")}</option>
                </Select>
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                {FIELDS[method].map((f) => (
                  <Field
                    key={f.key}
                    label={f.label}
                    required={f.required}
                    error={
                      touched && f.required && !payer[f.key]?.trim()
                        ? "Required"
                        : undefined
                    }
                  >
                    <Input
                      inputMode={f.inputMode}
                      value={payer[f.key] ?? ""}
                      onChange={(e) =>
                        setPayer((p) => ({ ...p, [f.key]: e.target.value }))
                      }
                    />
                  </Field>
                ))}
              </div>
            </>
          )}
          <FormError error={start.error} />
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={onClose}
              disabled={start.isPending}
            >
              Cancel
            </Button>
            <Button
              loading={start.isPending}
              disabled={!gateways.data?.length}
              onClick={() => {
                setTouched(true);
                if (!gatewayId) {
                  toast.error(t("Choose a payment gateway"));
                  return;
                }
                if (!missing.length) start.mutate();
              }}
            >
              {t("Pay {amount}", { amount: formatMoney(amount) })}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
