import { getCompany } from "@/apps/company/content/company";
import { words } from "@/apps/company/content/en";
import { NotFoundView } from "@/apps/company/features/not-found/not-found-view";

export const metadata = {
  title: `${words.notFound.title} · ${getCompany("en").name}`,
};

export default function NotFound() {
  return <NotFoundView />;
}
