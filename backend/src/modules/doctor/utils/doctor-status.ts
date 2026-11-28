import { DoctorStatus } from '../../../database/enums';

interface DoctorState {
  isActive: boolean;
  status: DoctorStatus;
}

/** Patients may see and book only approved, active doctors. */
export const isBookable = (d: DoctorState) =>
  d.isActive && d.status === DoctorStatus.APPROVED;

/**
 * A doctor (and their staff) may sign in unless deactivated, rejected or
 * suspended. Pending doctors can sign in to finish their setup.
 */
export const canSignIn = (d: DoctorState) =>
  d.isActive &&
  d.status !== DoctorStatus.REJECTED &&
  d.status !== DoctorStatus.SUSPENDED;
