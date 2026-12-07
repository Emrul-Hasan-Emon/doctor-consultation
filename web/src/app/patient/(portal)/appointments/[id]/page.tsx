import { Suspense } from "react";
import { AppointmentDetailView } from "@/apps/patient/features/appointments/appointment-detail-view";
import { Spinner } from "@/shared/ui/spinner";

export const metadata = { title: "Appointment" };

type Params = Promise<{ id: string }>;

async function Content({ params }: { params: Params }) {
  const { id } = await params;
  return <AppointmentDetailView id={Number(id)} />;
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <Content params={params} />
    </Suspense>
  );
}
