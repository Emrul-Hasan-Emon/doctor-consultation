import type { ReactNode } from "react";
import { Providers } from "@/shared/providers";

/** Every doctor web page lives under /doctor. */
export default function DoctorRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <Providers>{children}</Providers>;
}
