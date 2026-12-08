import { getLegal, getWords, pageMetadata } from "@/apps/company/content";
import { LegalView } from "@/apps/company/features/legal/legal-view";

export const metadata = pageMetadata("bn", "privacy");

export default function Page() {
  return (
    <LegalView
      lang="bn"
      {...getWords("bn").privacy}
      sections={getLegal("bn").privacy}
    />
  );
}
