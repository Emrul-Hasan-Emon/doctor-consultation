import { Suspense } from "react";
import { PrescriptionDetailView } from "@/apps/patient/features/prescriptions/prescription-detail-view";
import { Spinner } from "@/shared/ui/spinner";

export const metadata = { title: "Prescription" };

type Params = Promise<{ id: string }>;

async function Content({ params }: { params: Params }) {
  const { id } = await params;
  return <PrescriptionDetailView id={Number(id)} />;
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <Content params={params} />
    </Suspense>
  );
}
