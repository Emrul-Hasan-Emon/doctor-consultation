import { PatientFormView } from "@/apps/doctor/features/patients/patient-form";
import { FreshOnReturn } from "@/shared/forms/fresh-on-return";

export const metadata = { title: "Add patient" };

export default function Page() {
  return (
    <FreshOnReturn>
      <PatientFormView />
    </FreshOnReturn>
  );
}
