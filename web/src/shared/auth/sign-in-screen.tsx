import { Suspense, type ReactNode } from "react";
import { HeartPulse, ShieldCheck, type LucideIcon } from "lucide-react";
import { LoginForm, type LoginTarget } from "@/shared/auth/login-form";
import { T, Tr } from "@/shared/i18n/translate";

interface Props extends LoginTarget {
  /** Headline of the side panel; `accent` is its highlighted last word. */
  headline: string;
  accent: string;
  features: { icon: LucideIcon; title: string; text: string }[];
  footnote: string;
  subtitle: string;
  /** Extra help under the form. */
  help?: ReactNode;
  /** Replaces the password form, for a portal that signs in another way. */
  form?: ReactNode;
}

/** Split sign-in page used by every portal that has accounts. */
export function SignInScreen({
  headline,
  accent,
  features,
  footnote,
  subtitle,
  help,
  form,
  endpoint,
  home,
  roles,
}: Props) {
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-linear-to-br from-ink-700 via-ink-800 to-ink-900 p-12 text-white lg:flex lg:flex-col lg:justify-between lg:gap-10">
        <div
          aria-hidden
          className="absolute -right-32 -top-32 size-[28rem] rounded-full bg-teal-400/20 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-40 -left-24 size-[26rem] rounded-full bg-emerald-500/15 blur-3xl"
        />
        <div className="relative flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-lg bg-linear-to-br from-teal-300 to-emerald-500 text-ink-900">
            <HeartPulse className="size-6" aria-hidden />
          </span>
          <span className="text-lg font-bold tracking-tight">
            Doctor Consultation
          </span>
        </div>
        <div className="relative max-w-lg">
          <h2 className="text-4xl font-bold leading-[1.15] tracking-tight xl:text-5xl">
            <T>{headline}</T>{" "}
            <span className="bg-linear-to-r from-teal-200 to-emerald-300 bg-clip-text text-transparent">
              <T>{accent}</T>
            </span>
          </h2>
          <ul className="mt-10 space-y-5">
            {features.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                  <Icon className="size-5 text-teal-300" aria-hidden />
                </span>
                <span>
                  <span className="block font-bold">
                    <T>{title}</T>
                  </span>
                  <span className="block text-sm text-white/60">
                    <T>{text}</T>
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative flex items-center gap-2 text-[13px] text-white/50">
          <ShieldCheck className="size-4" aria-hidden />
          <T>{footnote}</T>
        </p>
      </section>

      <section className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm animate-rise">
          <span className="mb-8 flex size-12 items-center justify-center rounded-xl bg-linear-to-br from-teal-300 to-emerald-500 text-ink-900 lg:hidden">
            <HeartPulse className="size-6" aria-hidden />
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
            <T>Welcome back</T>
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            <T>{subtitle}</T>
          </p>
          <div className="mt-2">
            <Suspense>
              {form ?? (
                <LoginForm endpoint={endpoint} home={home} roles={roles} />
              )}
            </Suspense>
          </div>
          {help && (
            <p className="mt-4 text-[13px] text-zinc-500">
              <Tr>{help}</Tr>
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
