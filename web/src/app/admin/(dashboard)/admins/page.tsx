import { Suspense } from "react";
import { AdminUsersView } from "@/apps/admin/features/admin-users/admin-users-view";

export const metadata = { title: "Admin team" };

export default function Page() {
  return (
    <Suspense>
      <AdminUsersView />
    </Suspense>
  );
}
