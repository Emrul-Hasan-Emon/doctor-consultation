import { Suspense } from "react";
import { PatientDetailView } from "@/apps/doctor/features/patients/patient-detail-view";
import { Spinner } from "@/shared/ui/spinner";

export const metadata = { title: "Patient" };

type Params = Promise<{ id: string }>;

async function Content({ params }: { params: Params }) {
  const { id } = await params;
  return <PatientDetailView id={Number(id)} />;
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <Content params={params} />
    </Suspense>
  );
}
