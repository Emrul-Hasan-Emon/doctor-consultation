/**
 * The settings an admin can change. Each has a default, so an empty table is
 * a working system. Add a setting here and it shows up in the API.
 */
export interface SettingDefinition<T extends string | number> {
  default: T;
  label: string;
  hint: string;
  min?: number;
  max?: number;
  maxLength?: number;
}

export const SETTINGS = {
  clinicName: {
    default: 'Doctor Consultation',
    label: 'Clinic name',
    hint: 'Shown in the admin portal.',
    maxLength: 80,
  } as SettingDefinition<string>,
  callRingSeconds: {
    default: 45,
    label: 'Ring time (seconds)',
    hint: 'How long a call rings before it counts as missed. Applies to new calls.',
    min: 15,
    max: 120,
  } as SettingDefinition<number>,
};

export type SettingKey = keyof typeof SETTINGS;
export type SettingValues = {
  [K in SettingKey]: (typeof SETTINGS)[K]['default'];
};
export const SETTING_KEYS = Object.keys(SETTINGS) as SettingKey[];
