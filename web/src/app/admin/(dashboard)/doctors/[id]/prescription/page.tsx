import { Suspense } from "react";
import { TemplateDesignView } from "@/apps/admin/features/prescription-template/template-view";
import { Spinner } from "@/shared/ui/spinner";

export const metadata = { title: "Prescription design" };

type Params = Promise<{ id: string }>;

async function Content({ params }: { params: Params }) {
  const { id } = await params;
  return <TemplateDesignView doctorId={Number(id)} />;
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <Content params={params} />
    </Suspense>
  );
}
