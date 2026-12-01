"use client";

import { useEffect, useMemo, useState } from "react";
import { PrescriptionPages } from "./pages";
import { draftOf, sheetData, type SheetSource } from "./sheet-data";
import type { TemplateView } from "./types";

declare global {
  interface Window {
    /** Called by the server's browser, see backend PdfRendererService. */
    renderPrescription?: (prescription: SheetSource) => void;
  }
}

/**
 * The design as a file for the patient: the pad is always drawn, and the
 * nudges that correct one printer are left out.
 */
const forFile = (template: TemplateView): TemplateView => ({
  ...template,
  printBackground: true,
  layout: {
    ...template.layout,
    page: { ...template.layout.page, offsetX: 0, offsetY: 0 },
  },
});

function Sheet({ prescription }: { prescription: SheetSource }) {
  const data = useMemo(
    () => sheetData(prescription, draftOf(prescription)),
    [prescription],
  );
  const template = useMemo(
    () => forFile(prescription.template),
    [prescription.template],
  );
  return <PrescriptionPages data={data} template={template} />;
}

export function PrintSheet() {
  const [prescription, setPrescription] = useState<SheetSource | null>(null);
  useEffect(() => {
    window.renderPrescription = setPrescription;
    return () => {
      delete window.renderPrescription;
    };
  }, []);

  // The development badge of Next must not end up in the file.
  return (
    <>
      <style>{"nextjs-portal { display: none !important; }"}</style>
      {prescription && <Sheet prescription={prescription} />}
    </>
  );
}
