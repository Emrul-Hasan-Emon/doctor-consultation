import { Suspense } from "react";
import { StaffCreateView } from "@/apps/admin/features/doctor-staff/staff-form";
import { FreshOnReturn } from "@/shared/forms/fresh-on-return";

export const metadata = { title: "Add staff" };

export default function Page() {
  return (
    <Suspense>
      <FreshOnReturn>
        <StaffCreateView />
      </FreshOnReturn>
    </Suspense>
  );
}
