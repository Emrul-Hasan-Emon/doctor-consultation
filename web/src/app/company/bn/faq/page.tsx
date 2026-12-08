import { pageMetadata } from "@/apps/company/content";
import { FaqView } from "@/apps/company/features/faq/faq-view";

export const metadata = pageMetadata("bn", "faq");

export default function Page() {
  return <FaqView lang="bn" />;
}
