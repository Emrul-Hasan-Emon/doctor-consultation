import { CalendarDays, ClipboardList, Users } from "lucide-react";
import { SignInScreen } from "@/shared/auth/sign-in-screen";

const FEATURES = [
  {
    icon: ClipboardList,
    title: "Your appointments",
    text: "Today's visits, online and at your chambers.",
  },
  {
    icon: CalendarDays,
    title: "Your schedule",
    text: "Weekly hours, fees and days off.",
  },
  {
    icon: Users,
    title: "Your patients",
    text: "The people in your care, in one place.",
  },
];

export function LoginView() {
  return (
    <SignInScreen
      headline="More time for patients, less for"
      accent="paperwork."
      features={FEATURES}
      footnote="For registered doctors"
      subtitle="Sign in to the Doctor Consultation doctor portal."
      help="Forgot your password? Ask the administrator to reset it."
      endpoint="/doctor/api/auth/login"
      home="/doctor"
    />
  );
}
