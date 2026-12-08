import { pageMetadata } from "@/apps/company/content";
import { AboutView } from "@/apps/company/features/about/about-view";

export const metadata = pageMetadata("en", "about");

export default function Page() {
  return <AboutView lang="en" />;
}
