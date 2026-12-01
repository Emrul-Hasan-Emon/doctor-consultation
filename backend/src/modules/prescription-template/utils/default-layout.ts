import type {
  LayoutField,
  PrescriptionLayout,
} from '../../../database/interfaces/prescription-layout';

const TEAL = '#0f766e';

const first = (
  key: LayoutField['key'],
  x: number,
  y: number,
  w: number,
  fontSize = 10,
  more: Partial<LayoutField> = {},
): LayoutField => ({ key, x, y, w, fontSize, pages: 'first', ...more });

const every = (
  key: LayoutField['key'],
  x: number,
  y: number,
  w: number,
  more: Partial<LayoutField> = {},
): LayoutField => ({
  key,
  x,
  y,
  w,
  fontSize: 10,
  pages: 'every',
  ...more,
});

/** Used until a doctor has a design of their own. A4, no background. */
export const DEFAULT_LAYOUT: PrescriptionLayout = {
  page: { size: 'A4', offsetX: 0, offsetY: 0 },
  next: { top: 58, height: 198 },
  fields: [
    first('doctor.name', 12, 11, 120, 15, { bold: true }),
    first('doctor.nameBN', 12, 18, 120),
    first('doctor.degrees', 12, 23, 120),
    first('doctor.specialities', 12, 28, 120),
    first('doctor.bmdc', 12, 33, 120, 10, { text: 'BMDC' }),
    first('text', 138, 11, 60, 11, {
      text: 'Doctor Consultation',
      bold: true,
      align: 'right',
    }),
    first('visit.date', 138, 18, 60, 10, { align: 'right' }),
    first('line', 12, 41, 186, 10, { color: TEAL }),
    every('patient.name', 12, 45, 58, { bold: true }),
    every('patient.age', 72, 45, 22, { text: 'Age' }),
    every('patient.gender', 96, 45, 20),
    every('patient.weight', 118, 45, 24, { text: 'Wt' }),
    every('patient.height', 144, 45, 24, { text: 'Ht' }),
    every('patient.mobile', 170, 45, 28, { align: 'right' }),
    every('line', 12, 53, 186, { color: '#d4d4d8' }),
    {
      key: 'signature',
      x: 148,
      y: 260,
      w: 50,
      fontSize: 10,
      align: 'center',
      pages: 'last',
    },
  ],
  columns: [
    {
      x: 12,
      y: 58,
      w: 58,
      h: 198,
      fontSize: 9.5,
      sections: [
        { key: 'complaints' },
        { key: 'vitals' },
        { key: 'pastIllness' },
        { key: 'drug' },
        { key: 'family' },
        { key: 'menstrual' },
        { key: 'diagnosis' },
        { key: 'tests' },
      ],
    },
    {
      x: 76,
      y: 58,
      w: 122,
      h: 198,
      fontSize: 10.5,
      sections: [{ key: 'medicines' }, { key: 'advice' }, { key: 'followUp' }],
    },
  ],
};
