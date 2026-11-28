import { Suspense } from "react";
import {
  Building2,
  CalendarDays,
  HeartPulse,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { LoginForm } from "./login-form";

const FEATURES = [
  {
    icon: Stethoscope,
    title: "Doctors and patients",
    text: "Profiles, staff accounts and patient links in one place.",
  },
  {
    icon: Building2,
    title: "Chambers and hospitals",
    text: "Weekly turns, capacity and fees for every chamber.",
  },
  {
    icon: CalendarDays,
    title: "Scheduling and bookings",
    text: "Daily availability, off dates and appointments.",
  },
];

export function LoginView() {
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
            Every practice, managed with{" "}
            <span className="bg-linear-to-r from-teal-200 to-emerald-300 bg-clip-text text-transparent">
              clarity.
            </span>
          </h2>
          <ul className="mt-10 space-y-5">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                  <Icon className="size-5 text-teal-300" aria-hidden />
                </span>
                <span>
                  <span className="block font-bold">{title}</span>
                  <span className="block text-sm text-white/60">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative flex items-center gap-2 text-[13px] text-white/50">
          <ShieldCheck className="size-4" aria-hidden />
          Authorised administrators only
        </p>
      </section>

      <section className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm animate-rise">
          <span className="mb-8 flex size-12 items-center justify-center rounded-xl bg-linear-to-br from-teal-300 to-emerald-500 text-ink-900 lg:hidden">
            <HeartPulse className="size-6" aria-hidden />
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Sign in to the Doctor Consultation admin portal.
          </p>
          <div className="mt-2">
            <Suspense>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </section>
    </main>
  );
}
