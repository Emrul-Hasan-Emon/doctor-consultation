import { Area, District, Division, SubArea } from '../../../database/entities';

export enum GeoLevel {
  DIVISION = 'division',
  DISTRICT = 'district',
  AREA = 'area',
  SUB_AREA = 'sub-area',
}

export const GEO_ENTITIES = {
  [GeoLevel.DIVISION]: Division,
  [GeoLevel.DISTRICT]: District,
  [GeoLevel.AREA]: Area,
  [GeoLevel.SUB_AREA]: SubArea,
};

export type ParentKey = 'divisionId' | 'districtId' | 'areaId';

interface LevelInfo {
  label: string;
  /** Foreign key of the level directly above. */
  parent: ParentKey | null;
  /** Every level above, outermost first. */
  ancestors: ParentKey[];
  /** `[table, column]` pairs that point at a row of this level. */
  usedBy: [string, string][];
}

const doctorColumns = (key: string): [string, string][] => [
  ['doctor', `present${key}`],
  ['doctor', `permanent${key}`],
];

export const GEO_LEVELS: Record<GeoLevel, LevelInfo> = {
  [GeoLevel.DIVISION]: {
    label: 'Division',
    parent: null,
    ancestors: [],
    usedBy: [
      ['district', 'divisionId'],
      ['hospital', 'divisionId'],
      ['chamber', 'divisionId'],
      ['patient', 'divisionId'],
      ...doctorColumns('DivisionId'),
    ],
  },
  [GeoLevel.DISTRICT]: {
    label: 'District',
    parent: 'divisionId',
    ancestors: ['divisionId'],
    usedBy: [
      ['area', 'districtId'],
      ['hospital', 'districtId'],
      ['chamber', 'districtId'],
      ['patient', 'districtId'],
      ...doctorColumns('DistrictId'),
    ],
  },
  [GeoLevel.AREA]: {
    label: 'Area',
    parent: 'districtId',
    ancestors: ['divisionId', 'districtId'],
    usedBy: [
      ['sub_area', 'areaId'],
      ['hospital', 'areaId'],
      ...doctorColumns('AreaId'),
    ],
  },
  [GeoLevel.SUB_AREA]: {
    label: 'Sub area',
    parent: 'areaId',
    ancestors: ['divisionId', 'districtId', 'areaId'],
    usedBy: [['hospital', 'subAreaId'], ...doctorColumns('SubAreaId')],
  },
};
