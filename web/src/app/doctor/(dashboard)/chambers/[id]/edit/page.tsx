import { Suspense } from "react";
import { ChamberEditorView } from "@/apps/doctor/features/chambers/chamber-editor-view";
import { Spinner } from "@/shared/ui/spinner";

export const metadata = { title: "Chamber" };

type Params = Promise<{ id: string }>;

async function Content({ params }: { params: Params }) {
  const { id } = await params;
  return <ChamberEditorView chamberId={Number(id)} />;
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <Content params={params} />
    </Suspense>
  );
}
