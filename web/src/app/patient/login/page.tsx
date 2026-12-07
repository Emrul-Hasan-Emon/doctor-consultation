import { LoginView } from "@/apps/patient/features/auth/login-view";
import { FreshOnReturn } from "@/shared/forms/fresh-on-return";

export const metadata = { title: "Patient login" };

export default function Page() {
  return (
    <FreshOnReturn>
      <LoginView />
    </FreshOnReturn>
  );
}
