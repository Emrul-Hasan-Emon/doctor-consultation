"use client";

import { useMemo } from "react";
import { PrescriptionPages } from "@/shared/prescription/pages";
import { sheetData } from "@/shared/prescription/sheet-data";
import type { Draft, Prescription } from "@/shared/prescription/editor-types";

/** The prescription as the patient gets it, on screen and on paper. */
export function PrescriptionSheet({
  prescription,
  draft,
}: {
  prescription: Prescription;
  draft: Draft;
}) {
  const data = useMemo(
    () => sheetData(prescription, draft),
    [prescription, draft],
  );
  return <PrescriptionPages data={data} template={prescription.template} />;
}
