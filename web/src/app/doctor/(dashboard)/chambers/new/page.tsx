import { Suspense } from "react";
import { ChamberEditorView } from "@/apps/doctor/features/chambers/chamber-editor-view";
import { Spinner } from "@/shared/ui/spinner";
import { FreshOnReturn } from "@/shared/forms/fresh-on-return";

export const metadata = { title: "Add chamber" };

type Search = Promise<{ type?: string }>;

async function Content({ searchParams }: { searchParams: Search }) {
  const { type } = await searchParams;
  return (
    <FreshOnReturn>
      <ChamberEditorView type={type === "ONLINE" ? "ONLINE" : undefined} />
    </FreshOnReturn>
  );
}

export default function Page({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<Spinner />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}
