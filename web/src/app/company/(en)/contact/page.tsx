import { pageMetadata } from "@/apps/company/content";
import { ContactView } from "@/apps/company/features/contact/contact-view";

export const metadata = pageMetadata("en", "contact");

export default function Page() {
  return <ContactView lang="en" />;
}
