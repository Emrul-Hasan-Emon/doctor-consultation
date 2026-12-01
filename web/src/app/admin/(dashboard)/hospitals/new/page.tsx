import type { Metadata } from "next";
import { HospitalCreateView } from "@/apps/admin/features/hospitals/hospital-create-view";
import { FreshOnReturn } from "@/shared/forms/fresh-on-return";

export const metadata: Metadata = { title: "New hospital" };

export default function Page() {
  return (
    <FreshOnReturn>
      <HospitalCreateView />
    </FreshOnReturn>
  );
}
