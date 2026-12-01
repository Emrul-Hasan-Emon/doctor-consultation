import Link from "next/link";
import { HeartPulse, Stethoscope, UserRound } from "lucide-react";

// Links to the portals are plain URLs: after a split they become full addresses.
const PORTALS = [
  {
    href: "/patient",
    icon: UserRound,
    title: "For patients",
    text: "Find a doctor and book a consultation, online or at a chamber.",
  },
  {
    href: "/doctor",
    icon: Stethoscope,
    title: "For doctors",
    text: "Manage chambers, schedules, patients and prescriptions.",
  },
];

export function HomeView() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center p-6">
      <span className="flex size-12 items-center justify-center rounded-xl bg-linear-to-br from-teal-300 to-emerald-500 text-ink-900">
        <HeartPulse className="size-6" aria-hidden />
      </span>
      <h1 className="mt-6 text-4xl font-bold tracking-tight text-zinc-900">
        Doctor Consultation
      </h1>
      <p className="mt-3 max-w-xl text-zinc-600">
        Consult a doctor online or visit them at their chamber.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {PORTALS.map(({ href, icon: Icon, title, text }) => (
          <li key={href}>
            <Link
              href={href}
              className="block h-full rounded-xl border border-zinc-200 bg-white p-6 transition hover:border-teal-300"
            >
              <Icon className="size-6 text-teal-700" aria-hidden />
              <span className="mt-4 block font-bold text-zinc-900">
                {title}
              </span>
              <span className="mt-1 block text-sm text-zinc-500">{text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
