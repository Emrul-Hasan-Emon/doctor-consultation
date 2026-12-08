import type { ReactNode } from "react";
import { siteMetadata } from "@/apps/company/content";
import { SiteFrame } from "@/apps/company/layout/site-frame";

export const metadata = siteMetadata("bn");

export default function BanglaLayout({ children }: { children: ReactNode }) {
  return <SiteFrame lang="bn">{children}</SiteFrame>;
}
