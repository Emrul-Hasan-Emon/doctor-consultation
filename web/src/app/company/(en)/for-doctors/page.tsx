import { pageMetadata } from "@/apps/company/content";
import { ForDoctorsView } from "@/apps/company/features/for-doctors/for-doctors-view";

export const metadata = pageMetadata("en", "forDoctors");

export default function Page() {
  return <ForDoctorsView lang="en" />;
}
