/**
 * A prescription design, as the API stores it. Lengths are millimetres from the
 * top left of the page; font sizes are points.
 */

export const FIELD_LABELS = {
  "doctor.name": "Doctor name",
  "doctor.nameBN": "Doctor name (Bangla)",
  "doctor.degrees": "Degrees",
  "doctor.specialities": "Specialities",
  "doctor.bmdc": "BMDC number",
  "visit.date": "Visit date",
  "patient.name": "Patient name",
  "patient.age": "Patient age",
  "patient.gender": "Patient gender",
  "patient.weight": "Patient weight",
  "patient.height": "Patient height",
  "patient.mobile": "Patient mobile",
  signature: "Signature",
  text: "Fixed text",
  line: "Horizontal line",
} as const;
export type FieldKey = keyof typeof FIELD_LABELS;

export const SECTION_TITLES = {
  complaints: "Chief complaints",
  vitals: "Vitals",
  pastIllness: "Past illness",
  drug: "Drug history",
  family: "Family history",
  menstrual: "Obstetric and gynae history",
  diagnosis: "Diagnosis",
  tests: "Investigations",
  medicines: "Rx",
  advice: "Advice",
  followUp: "Follow-up",
} as const;
export type SectionKey = keyof typeof SECTION_TITLES;

/** Without one, the page's own sans serif. */
export const FONTS = {
  sans: { label: "Sans serif", css: "Arial, Helvetica, sans-serif" },
  serif: { label: "Serif", css: '"Times New Roman", Times, serif' },
  mono: { label: "Typewriter", css: '"Courier New", Courier, monospace' },
} as const;
export type FontKey = keyof typeof FONTS;

export const PAGE_MM = {
  A4: { width: 210, height: 297 },
  A5: { width: 148, height: 210 },
} as const;
export type PageSize = keyof typeof PAGE_MM;

export interface LayoutField {
  key: FieldKey;
  x: number;
  y: number;
  w: number;
  fontSize: number;
  bold?: boolean;
  align?: "left" | "center" | "right";
  color?: string;
  font?: FontKey;
  pages: "first" | "every" | "last";
  /** The words of a `text` field; a label put before any other value. */
  text?: string;
}

export interface LayoutSection {
  key: SectionKey;
  /** Instead of the usual heading. */
  title?: string;
  hideTitle?: boolean;
  /** Each of these, when set, wins over the column's. */
  fontSize?: number;
  font?: FontKey;
  color?: string;
  headingColor?: string;
}

export interface LayoutColumn {
  x: number;
  y: number;
  w: number;
  h: number;
  fontSize: number;
  font?: FontKey;
  /** Of the text, and of the headings. */
  color?: string;
  headingColor?: string;
  sections: LayoutSection[];
}

export interface Layout {
  page: { size: PageSize; offsetX: number; offsetY: number };
  next: { top: number; height: number };
  fields: LayoutField[];
  columns: LayoutColumn[];
}

/** The design to draw with, as the API sends it. */
export interface TemplateView {
  templateId: number | null;
  layout: Layout;
  printBackground: boolean;
  backgroundUrl: string | null;
  nextBackgroundUrl: string | null;
}

export interface SheetMedicine {
  name: string;
  detail: string;
  usage: string;
}

/** Everything that can be written on a page, already worded. */
export interface SheetData {
  draft: boolean;
  doctor: {
    name: string;
    nameBN: string | null;
    degrees: string;
    specialities: string;
    bmdc: string | null;
    signatureUrl: string | null;
  };
  date: string;
  patient: {
    name: string;
    age?: number;
    gender?: string;
    weight?: number;
    height?: number;
    mobile?: string;
  };
  medicines: SheetMedicine[];
  lines: Record<Exclude<SectionKey, "medicines">, string[]>;
}
