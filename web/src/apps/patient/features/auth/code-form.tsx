"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { api, errorMessage } from "@/apps/patient/lib/api";
import { T, useT } from "@/shared/i18n/translate";

interface Sent {
  sent: boolean;
  expiresInSeconds: number;
  /** Only when the server is set up to show it (never in production). */
  devCode?: string;
}

const HOME = "/patient";

/** Two steps: ask for a code, then enter it. */
export function CodeForm() {
  const t = useT();
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [mobile, setMobile] = useState("");
  const [sent, setSent] = useState<Sent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function ask(e?: FormEvent) {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    try {
      setSent(
        await api<Sent>("auth/patient/otp/request", {
          method: "POST",
          body: { mobile },
        }),
      );
    } catch (err) {
      setError(errorMessage(err));
    }
    setLoading(false);
  }

  async function verify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const code = new FormData(e.currentTarget).get("code");
    const res = await fetch("/patient/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mobile, code }),
    });
    if (res.ok) {
      const within = next && (next === HOME || next.startsWith(`${HOME}/`));
      router.replace(within ? next : HOME);
      return;
    }
    const body = await res.json().catch(() => null);
    const message = Array.isArray(body?.message)
      ? body.message.join(". ")
      : body?.message;
    setError(message ?? "Could not sign in");
    setLoading(false);
  }

  if (!sent) {
    return (
      <form onSubmit={ask} className="mt-6 flex flex-col gap-4">
        <Field label="Mobile number" required>
          <Input
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="01XXXXXXXXX"
            required
            autoFocus
          />
        </Field>
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <Button type="submit" loading={loading} className="mt-2 h-11 w-full">
          Send code
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={verify} className="mt-6 flex flex-col gap-4">
      <p className="text-sm text-zinc-600">
        {t(
          "If {mobile} is registered, a code was sent to it. It is valid for {minutes} minutes.",
          {
            mobile,
            minutes: Math.round(sent.expiresInSeconds / 60),
          },
        )}
      </p>
      <Field label="6 digit code" required>
        <Input
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d{6}"
          maxLength={6}
          required
          autoFocus
        />
      </Field>
      {sent.devCode && (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-[13px] text-amber-800">
          Development server: the code is <b>{sent.devCode}</b>
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <Button type="submit" loading={loading} className="mt-2 h-11 w-full">
        Sign in
      </Button>
      <div className="flex justify-between text-[13px]">
        <button
          type="button"
          className="font-semibold text-teal-700 hover:underline"
          onClick={() => {
            setSent(null);
            setError(null);
          }}
        >
          <T>Change number</T>
        </button>
        <button
          type="button"
          disabled={loading}
          className="font-semibold text-teal-700 hover:underline disabled:text-zinc-400"
          onClick={() => ask()}
        >
          <T>Send again</T>
        </button>
      </div>
    </form>
  );
}
