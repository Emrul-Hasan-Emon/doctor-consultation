"use client";

import { useT } from "@/shared/i18n/translate";

/** "serial 3" or "report serial 3", in the chosen language. */
export function Serial({
  a,
}: {
  a: { slotNumber: number; reportSerial: boolean };
}) {
  const t = useT();
  return (
    <>
      {t(a.reportSerial ? "report serial" : "serial")} {a.slotNumber}
    </>
  );
}
