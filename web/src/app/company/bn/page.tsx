import { pageMetadata } from "@/apps/company/content";
import { HomeView } from "@/apps/company/features/home/home-view";

export const metadata = pageMetadata("bn", "home");

export default function Page() {
  return <HomeView lang="bn" />;
}
