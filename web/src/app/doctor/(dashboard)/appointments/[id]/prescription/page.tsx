import { Suspense } from "react";
import { PrescriptionView } from "@/apps/doctor/features/prescriptions/prescription-view";
import { Spinner } from "@/shared/ui/spinner";

export const metadata = { title: "Prescription" };

type Params = Promise<{ id: string }>;

async function Content({ params }: { params: Params }) {
  const { id } = await params;
  return <PrescriptionView appointmentId={Number(id)} />;
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <Content params={params} />
    </Suspense>
  );
}
