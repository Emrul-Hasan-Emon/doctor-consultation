import { LoginView } from "@/apps/admin/features/auth/login-view";
import { FreshOnReturn } from "@/shared/forms/fresh-on-return";

export const metadata = { title: "Admin login" };

export default function Page() {
  return (
    <FreshOnReturn>
      <LoginView />
    </FreshOnReturn>
  );
}
