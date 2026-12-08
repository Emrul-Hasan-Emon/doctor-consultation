import { getLegal, getWords, pageMetadata } from "@/apps/company/content";
import { LegalView } from "@/apps/company/features/legal/legal-view";

export const metadata = pageMetadata("en", "privacy");

export default function Page() {
  return (
    <LegalView
      lang="en"
      {...getWords("en").privacy}
      sections={getLegal("en").privacy}
    />
  );
}
