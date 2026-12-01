import type { Metadata } from "next";
import { PrintSheet } from "@/shared/prescription/print-sheet";

export const metadata: Metadata = {
  title: "Prescription",
  robots: { index: false, follow: false },
};

/**
 * What the server prints into a PDF. It holds no data: the server's browser
 * hands the prescription to the page, so there is nothing here to protect.
 */
export default function PrintPrescriptionPage() {
  return <PrintSheet />;
}
