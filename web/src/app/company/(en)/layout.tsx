import type { ReactNode } from "react";
import { siteMetadata } from "@/apps/company/content";
import { SiteFrame } from "@/apps/company/layout/site-frame";

export const metadata = siteMetadata("en");

export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <SiteFrame lang="en">{children}</SiteFrame>;
}
