import { Suspense } from "react";
import type { Metadata } from "next";
import { DegreeListView } from "@/apps/admin/features/degrees/degree-list-view";

export const metadata: Metadata = { title: "Degrees" };

export default function Page() {
  return (
    <Suspense>
      <DegreeListView />
    </Suspense>
  );
}
