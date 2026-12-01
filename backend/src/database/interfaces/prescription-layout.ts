/**
 * How a prescription is drawn. All lengths are millimetres from the top left of
 * the page; font sizes are points.
 */

export const PAGE_SIZES = ['A4', 'A5'] as const;

/** Single values placed at a fixed spot. */
export const FIELD_KEYS = [
  'doctor.name',
  'doctor.nameBN',
  'doctor.degrees',
  'doctor.specialities',
  'doctor.bmdc',
  'visit.date',
  'patient.name',
  'patient.age',
  'patient.gender',
  'patient.weight',
  'patient.height',
  'patient.mobile',
  'signature',
  /** Fixed text of the template itself. */
  'text',
  /** A horizontal rule. */
  'line',
] as const;

/** Parts that stack in a column and continue onto later pages. */
export const SECTION_KEYS = [
  'complaints',
  'vitals',
  'pastIllness',
  'drug',
  'family',
  'menstrual',
  'diagnosis',
  'tests',
  'medicines',
  'advice',
  'followUp',
] as const;

export const FIELD_PAGES = ['first', 'every', 'last'] as const;
export const ALIGNMENTS = ['left', 'center', 'right'] as const;
/** Without one, the page's own sans serif. */
export const FONTS = ['sans', 'serif', 'mono'] as const;

export interface LayoutField {
  key: (typeof FIELD_KEYS)[number];
  x: number;
  y: number;
  w: number;
  fontSize: number;
  bold?: boolean;
  align?: (typeof ALIGNMENTS)[number];
  color?: string;
  font?: (typeof FONTS)[number];
  pages: (typeof FIELD_PAGES)[number];
  /** The words of a `text` field; a label put before any other value. */
  text?: string;
}

export interface LayoutSection {
  key: (typeof SECTION_KEYS)[number];
  /** Instead of the usual heading. */
  title?: string;
  hideTitle?: boolean;
  /** Each of these, when set, wins over the column's. */
  fontSize?: number;
  font?: (typeof FONTS)[number];
  color?: string;
  headingColor?: string;
}

export interface LayoutColumn {
  x: number;
  y: number;
  w: number;
  h: number;
  fontSize: number;
  font?: (typeof FONTS)[number];
  /** Of the text, and of the headings. */
  color?: string;
  headingColor?: string;
  sections: LayoutSection[];
}

export interface PrescriptionLayout {
  page: {
    size: (typeof PAGE_SIZES)[number];
    /** Shifts everything but the background, to suit a printer. */
    offsetX: number;
    offsetY: number;
  };
  /** Where the columns run on the second and later pages. */
  next: { top: number; height: number };
  fields: LayoutField[];
  columns: LayoutColumn[];
}
