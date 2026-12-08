import { pageMetadata } from "@/apps/company/content";
import { HomeView } from "@/apps/company/features/home/home-view";

export const metadata = pageMetadata("en", "home");

export default function Page() {
  return <HomeView lang="en" />;
}
