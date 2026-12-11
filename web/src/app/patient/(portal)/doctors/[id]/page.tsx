import { Suspense } from "react";
import { DoctorDetailView } from "@/apps/patient/features/doctors/doctor-detail-view";
import { Spinner } from "@/shared/ui/spinner";

export const metadata = { title: "Doctor" };

type Params = Promise<{ id: string }>;

async function Content({ params }: { params: Params }) {
  const { id } = await params;
  return <DoctorDetailView id={Number(id)} />;
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <Content params={params} />
    </Suspense>
  );
}
