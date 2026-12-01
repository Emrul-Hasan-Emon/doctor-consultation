import type { SheetData, SheetMedicine } from "@/shared/prescription/types";

const MEDICINES: SheetMedicine[] = [
  {
    name: "Napa 500 mg",
    detail: "Tablet · Paracetamol",
    usage: "1+1+1 · 5 days · After meal",
  },
  {
    name: "Seclo 20 mg",
    detail: "Capsule · Omeprazole",
    usage: "1+0+1 · 14 days · Before meal",
  },
  {
    name: "Fexo 120 mg",
    detail: "Tablet · Fexofenadine",
    usage: "0+0+1 · 7 days",
  },
];

/**
 * Made up values to design against. `long` fills more than a page, to show how
 * the design continues.
 */
export function sampleData(
  doctor: SheetData["doctor"],
  long: boolean,
): SheetData {
  return {
    draft: false,
    doctor,
    date: "1 Dec 2026",
    patient: {
      name: "Sample Patient",
      age: 42,
      gender: "Female",
      weight: 63,
      height: 158,
      mobile: "01700000000",
    },
    medicines: long
      ? Array.from({ length: 18 }, (_, i) => MEDICINES[i % MEDICINES.length])
      : MEDICINES,
    lines: {
      complaints: ["Fever for 3 days", "Dry cough", "Body ache"],
      vitals: ["BP 120/80, Pulse 84, Temp 101 F"],
      pastIllness: ["Hypertension"],
      drug: ["Amlodipine 5 mg"],
      family: ["Diabetes (mother)"],
      menstrual: ["LMP 12 Nov 2026"],
      diagnosis: ["Viral fever"],
      tests: ["CBC", "Chest X-ray"],
      advice: long
        ? Array.from({ length: 12 }, (_, i) => `Advice line ${i + 1}`)
        : ["Drink plenty of water", "Take rest for three days"],
      followUp: ["After 7 days", "জ্বর না কমলে আগে আসবেন"],
    },
  };
}
