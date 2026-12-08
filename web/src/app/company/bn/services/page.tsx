import { pageMetadata } from "@/apps/company/content";
import { ServicesView } from "@/apps/company/features/services/services-view";

export const metadata = pageMetadata("bn", "services");

export default function Page() {
  return <ServicesView lang="bn" />;
}
