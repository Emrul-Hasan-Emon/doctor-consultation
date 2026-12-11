import { CalendarCheck, Stethoscope, Wallet } from "lucide-react";
import { SignInScreen } from "@/shared/auth/sign-in-screen";
import { LanguageSwitch } from "@/shared/i18n/language-switch";
import { CodeForm } from "./code-form";

const FEATURES = [
  {
    icon: Stethoscope,
    title: "Your doctor",
    text: "See your doctor's chambers and free serials.",
  },
  {
    icon: CalendarCheck,
    title: "Book in a minute",
    text: "Pick a day and a turn. The clinic confirms it.",
  },
  {
    icon: Wallet,
    title: "Know the fee first",
    text: "The price of your visit is shown before you book.",
  },
];

export function LoginView() {
  return (
    <SignInScreen
      headline="Your doctor, one tap away,"
      accent="without the queue."
      features={FEATURES}
      footnote="For patients registered with a doctor"
      subtitle="Sign in to the Doctor Consultation patient portal with a code sent to your mobile."
      help="Not registered yet? Ask your doctor's clinic to add your mobile number."
      endpoint="/patient/api/auth/login"
      home="/patient"
      form={
        <>
          <LanguageSwitch className="mt-4" />
          <CodeForm />
        </>
      }
    />
  );
}
