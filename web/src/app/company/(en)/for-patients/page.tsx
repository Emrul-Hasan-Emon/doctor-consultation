import { pageMetadata } from "@/apps/company/content";
import { ForPatientsView } from "@/apps/company/features/for-patients/for-patients-view";

export const metadata = pageMetadata("en", "forPatients");

export default function Page() {
  return <ForPatientsView lang="en" />;
}
