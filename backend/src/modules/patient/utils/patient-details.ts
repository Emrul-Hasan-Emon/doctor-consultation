import type { Patient } from '../../../database/entities';
import type { PatientDetails } from '../../../database/interfaces/prescription';

/** Whole years from a birth date (YYYY-MM-DD) to `today`. */
export function ageFrom(
  dateOfBirth: string | null,
  today = new Date(),
): number | null {
  if (!dateOfBirth) return null;
  const [y, m, d] = dateOfBirth.split('-').map(Number);
  if (!y || !m || !d) return null;
  let age = today.getUTCFullYear() - y;
  const had =
    today.getUTCMonth() + 1 > m ||
    (today.getUTCMonth() + 1 === m && today.getUTCDate() >= d);
  if (!had) age -= 1;
  return age < 0 ? null : age;
}

const GENDER: Record<string, string> = {
  MALE: 'Male',
  FEMALE: 'Female',
  OTHER: 'Other',
};

/**
 * What the prescription screen starts with: the patient's own details. The
 * doctor can change any of them there.
 */
export function patientDetailsOf(
  patient: Pick<
    Patient,
    'name' | 'gender' | 'dateOfBirth' | 'heightCm' | 'weightKg'
  >,
  mobile: string,
): PatientDetails {
  const age = ageFrom(patient.dateOfBirth);
  return {
    fullName: patient.name,
    mobile,
    ...(patient.gender ? { gender: GENDER[patient.gender] } : {}),
    ...(age !== null ? { age } : {}),
    ...(patient.weightKg ? { weight: Number(patient.weightKg) } : {}),
    ...(patient.heightCm ? { height: Number(patient.heightCm) } : {}),
  };
}
