import { redirect } from "next/navigation";
import { SITE_ROOT } from "@/apps/company/content/language";

/** The address of the app itself: the company website is under /company. */
export default function Home() {
  redirect(SITE_ROOT);
}
