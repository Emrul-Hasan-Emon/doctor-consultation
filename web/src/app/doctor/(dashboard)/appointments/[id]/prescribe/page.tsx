import { Suspense } from "react";
import { PrescriptionEditor } from "@/apps/doctor/features/prescriptions/prescription-editor";
import { Spinner } from "@/shared/ui/spinner";

export const metadata = { title: "Write prescription" };

type Params = Promise<{ id: string }>;

async function Content({ params }: { params: Params }) {
  const { id } = await params;
  return <PrescriptionEditor appointmentId={Number(id)} />;
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <Content params={params} />
    </Suspense>
  );
}
