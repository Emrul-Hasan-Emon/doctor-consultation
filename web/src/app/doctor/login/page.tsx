import { LoginView } from "@/apps/doctor/features/auth/login-view";
import { FreshOnReturn } from "@/shared/forms/fresh-on-return";

export const metadata = { title: "Doctor login" };

export default function Page() {
  return (
    <FreshOnReturn>
      <LoginView />
    </FreshOnReturn>
  );
}
