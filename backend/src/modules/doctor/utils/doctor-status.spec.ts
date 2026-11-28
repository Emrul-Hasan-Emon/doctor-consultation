import { DoctorStatus } from '../../../database/enums';
import { canSignIn, isBookable } from './doctor-status';

const doctor = (status: DoctorStatus, isActive = true) => ({
  status,
  isActive,
});

describe('doctor status', () => {
  it('books only approved and active doctors', () => {
    expect(isBookable(doctor(DoctorStatus.APPROVED))).toBe(true);
    expect(isBookable(doctor(DoctorStatus.APPROVED, false))).toBe(false);
    expect(isBookable(doctor(DoctorStatus.PENDING))).toBe(false);
    expect(isBookable(doctor(DoctorStatus.SUSPENDED))).toBe(false);
  });
  it('lets pending doctors sign in but not rejected or suspended', () => {
    expect(canSignIn(doctor(DoctorStatus.PENDING))).toBe(true);
    expect(canSignIn(doctor(DoctorStatus.REJECTED))).toBe(false);
    expect(canSignIn(doctor(DoctorStatus.SUSPENDED))).toBe(false);
    expect(canSignIn(doctor(DoctorStatus.APPROVED, false))).toBe(false);
  });
});
