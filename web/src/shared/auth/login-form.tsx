"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";

export interface LoginTarget {
  /** The portal's own login route, e.g. `/admin/api/auth/login`. */
  endpoint: string;
  /** The portal's prefix. Sign-in only leads to pages under it. */
  home: string;
}

export function LoginForm({ endpoint, home }: LoginTarget) {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        identifier: form.get("identifier"),
        password: form.get("password"),
      }),
    });
    if (res.ok) {
      const within =
        next &&
        (next === home ||
          next.startsWith(`${home}/`) ||
          next.startsWith(`${home}?`));
      router.replace(within ? next : home);
      return;
    }
    const body = await res.json().catch(() => null);
    const message = Array.isArray(body?.message)
      ? body.message.join(". ")
      : body?.message;
    setError(message ?? "Could not sign in");
    setLoading(false);
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
      <Field label="Mobile or email" required>
        <Input name="identifier" autoComplete="username" required autoFocus />
      </Field>
      <Field label="Password" required>
        <Input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={8}
        />
      </Field>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <Button type="submit" loading={loading} className="mt-2 h-11 w-full">
        Sign in
      </Button>
    </form>
  );
}
