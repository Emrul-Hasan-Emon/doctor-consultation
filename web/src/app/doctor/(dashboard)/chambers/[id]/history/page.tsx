import { Suspense } from "react";
import { ChamberHistoryView } from "@/apps/doctor/features/chambers/chamber-history-view";
import { Spinner } from "@/shared/ui/spinner";

export const metadata = { title: "Chamber history" };

type Params = Promise<{ id: string }>;

async function Content({ params }: { params: Params }) {
  const { id } = await params;
  return <ChamberHistoryView chamberId={Number(id)} />;
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <Content params={params} />
    </Suspense>
  );
}
