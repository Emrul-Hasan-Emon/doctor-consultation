import type { ReactNode } from "react";
import { LanguageProvider } from "@/shared/i18n/translate";
import { Providers } from "@/shared/providers";

/** Every patient web page lives under /patient. */
export default function PatientRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Providers>
      <LanguageProvider>{children}</LanguageProvider>
    </Providers>
  );
}
