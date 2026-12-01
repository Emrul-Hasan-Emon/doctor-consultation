import { DoctorCreateView } from "@/apps/admin/features/doctors/doctor-form";
import { FreshOnReturn } from "@/shared/forms/fresh-on-return";

export const metadata = { title: "Add doctor" };

export default function Page() {
  return (
    <FreshOnReturn>
      <DoctorCreateView />
    </FreshOnReturn>
  );
}
