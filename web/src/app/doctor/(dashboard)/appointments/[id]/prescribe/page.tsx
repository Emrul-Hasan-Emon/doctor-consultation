import { Suspense } from "react";
import { DoctorPrescriptionEditor } from "@/apps/doctor/features/prescriptions/doctor-prescription";
import { Spinner } from "@/shared/ui/spinner";

export const metadata = { title: "Write prescription" };

type Params = Promise<{ id: string }>;

async function Content({ params }: { params: Params }) {
  const { id } = await params;
  return <DoctorPrescriptionEditor appointmentId={Number(id)} />;
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <Content params={params} />
    </Suspense>
  );
}
