"use client";

import { useQuery } from "@tanstack/react-query";
import type { VisitKind } from "@/shared/chamber/fee-rules";
import { errorMessage, type Api } from "@/shared/lib/api";
import { cn } from "@/shared/lib/cn";
import { formatDate, todayDhaka } from "@/shared/lib/format";
import {
  feeReason,
  feeText,
  quoteOf,
  VISIT_LABEL,
  type AppointmentQuote,
} from "./visit";
import { T, useT } from "@/shared/i18n/translate";

export interface QuoteArgs {
  /** The portal's own API client. */
  api: Api;
  portal: "admin" | "doctor" | "patient";
  /** Only the admin names the doctor; the doctor portal's token does. */
  doctorId?: number;
  /** Not for the patient portal: the token says who the patient is. */
  patientId?: number | undefined;
  chamberId: number | undefined;
  date: string;
}

/** What each type of visit costs this patient in this chamber on a date. */
export function useVisitQuote({
  api,
  portal,
  doctorId,
  patientId,
  chamberId,
  date,
}: QuoteArgs) {
  return useQuery({
    queryKey: ["fee-quote", portal, doctorId, patientId, chamberId, date],
    queryFn: () =>
      api<AppointmentQuote>(`${portal}/appointment/quote`, {
        query: { doctorId, patientId, chamberId, date },
      }),
    enabled: (portal === "patient" || !!patientId) && !!chamberId,
    // A consultation completed elsewhere changes the price.
    staleTime: 0,
  });
}

interface Props extends Omit<QuoteArgs, "date"> {
  /** The chosen date; prices are those of today until there is one. */
  date: string | null;
  value: VisitKind | null;
  onChange: (kind: VisitKind) => void;
}

/** Asks which type of visit this is, showing what each would cost. */
export function VisitPicker({ date, value, onChange, ...args }: Props) {
  const t = useT();
  const today = todayDhaka();
  const now = useVisitQuote({ ...args, date: today });
  const then = useVisitQuote({ ...args, date: date ?? today });
  const last = then.data?.lastConsultation;
  return (
    <div className="flex flex-col gap-2">
      <div
        role="radiogroup"
        aria-label={t("Type of visit")}
        className="grid gap-3 sm:grid-cols-2"
      >
        {(["CONSULTATION", "REPORT"] as const).map((kind) => {
          const quote = then.data && quoteOf(then.data, kind);
          // Not possible today means not possible on any later date either.
          const never = !!now.data && !quoteOf(now.data, kind).allowed;
          const selected = value === kind;
          return (
            <button
              key={kind}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={never}
              onClick={() => onChange(kind)}
              className={cn(
                "rounded-lg border p-4 text-left text-sm transition-colors",
                selected
                  ? "border-teal-600 bg-teal-50 ring-1 ring-teal-600"
                  : "border-zinc-200 hover:border-teal-600/40",
                "disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:text-zinc-400",
              )}
            >
              <span className="flex justify-between gap-3 font-semibold">
                <span>
                  <T>{VISIT_LABEL[kind]}</T>
                </span>
                {quote && (
                  <span>
                    <T>{feeText(quote)}</T>
                  </span>
                )}
              </span>
              {quote && (
                <span className="mt-1 block text-xs text-zinc-500">
                  {quote.allowed && quote.window ? (
                    <T
                      vars={{
                        n: quote.window.value,
                        unit: t(
                          quote.window.unit === "DAY"
                            ? quote.window.value === 1
                              ? "day"
                              : "days"
                            : quote.window.value === 1
                              ? "month"
                              : "months",
                        ),
                      }}
                    >
                      {"Within {n} {unit} of the last consultation"}
                    </T>
                  ) : (
                    <T>{feeReason(quote, kind)}</T>
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {then.error ? (
        <p role="alert" className="text-sm text-red-600">
          {errorMessage(then.error)}
        </p>
      ) : (
        <p className="text-xs text-zinc-500">
          {args.portal !== "patient" && !args.patientId
            ? t("Select a patient to see the fees.")
            : then.data
              ? `${last ? t("Last completed consultation here: {date}.", { date: formatDate(last.date) }) : t("No completed consultation here yet.")} ${t("Fees for {date}.", { date: date ? formatDate(date) : t("today") })}`
              : t("Loading fees...")}
        </p>
      )}
    </div>
  );
}
