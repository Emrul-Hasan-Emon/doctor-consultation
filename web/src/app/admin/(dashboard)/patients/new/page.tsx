import { PatientForm } from "@/apps/admin/features/patients/patient-form";
import { FreshOnReturn } from "@/shared/forms/fresh-on-return";

export const metadata = { title: "Add patient" };

export default function NewPatientPage() {
  return (
    <FreshOnReturn>
      <PatientForm />
    </FreshOnReturn>
  );
}
