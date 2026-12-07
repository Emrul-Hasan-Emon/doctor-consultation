import type { ReactNode } from "react";
import { Providers } from "@/shared/providers";

/** Every patient web page lives under /patient. */
export default function PatientRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <Providers>{children}</Providers>;
}
