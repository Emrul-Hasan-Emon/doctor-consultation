import { pageMetadata } from "@/apps/company/content";
import { ContactView } from "@/apps/company/features/contact/contact-view";

export const metadata = pageMetadata("bn", "contact");

export default function Page() {
  return <ContactView lang="bn" />;
}
