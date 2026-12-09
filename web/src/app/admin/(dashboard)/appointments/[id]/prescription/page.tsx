import { Suspense } from "react";
import { AdminPrescriptionView } from "@/apps/admin/features/prescriptions/admin-prescription";
import { Spinner } from "@/shared/ui/spinner";

export const metadata = { title: "Prescription" };

type Params = Promise<{ id: string }>;

async function Content({ params }: { params: Params }) {
  const { id } = await params;
  return <AdminPrescriptionView appointmentId={Number(id)} />;
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <Content params={params} />
    </Suspense>
  );
}
