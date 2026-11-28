import Link from "next/link";

export function PatientHomeView() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-3 p-6">
      <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
        Patient portal
      </h1>
      <p className="text-zinc-600">
        Booking and consultation for patients is not available on the web yet.
      </p>
      <Link href="/" className="font-semibold text-teal-700 hover:underline">
        Back to home
      </Link>
    </main>
  );
}
