import { Suspense } from "react";
import { CallsView } from "@/apps/admin/features/calls/calls-view";

export const metadata = { title: "Online calls" };

export default function Page() {
  return (
    <Suspense>
      <CallsView />
    </Suspense>
  );
}
