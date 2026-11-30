import { Building2, CalendarDays, Stethoscope } from "lucide-react";
import { SignInScreen } from "@/shared/auth/sign-in-screen";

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
    <SignInScreen
      headline="Every practice, managed with"
      accent="clarity."
      features={FEATURES}
      footnote="Authorised administrators only"
      subtitle="Sign in to the Doctor Consultation admin portal."
      endpoint="/admin/api/auth/login"
      home="/admin"
    />
  );
}
