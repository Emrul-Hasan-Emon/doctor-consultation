import type { ReactNode } from "react";

/** Every patient web page lives under /patient. */
export default function PatientRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <>{children}</>;
}
