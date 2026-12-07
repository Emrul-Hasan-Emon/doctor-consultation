import { describeActivity } from './activity-labels';

describe('describeActivity', () => {
  it('speaks each status change as what happened', () => {
    expect(
      describeActivity('appointment.status', {
        from: 'PENDING',
        to: 'CONFIRMED',
      }),
    ).toEqual({
      label: 'Confirmed the appointment',
      detail: 'Pending to Confirmed',
    });
    expect(
      describeActivity('appointment.status', {
        from: 'CONFIRMED',
        to: 'IN_PROGRESS',
      }).label,
    ).toBe('Started the consultation');
    expect(
      describeActivity('appointment.status', {
        from: 'IN_PROGRESS',
        to: 'ON_HOLD',
      }).label,
    ).toBe('Put the consultation on hold');
    expect(
      describeActivity('appointment.status', {
        from: 'ON_HOLD',
        to: 'IN_PROGRESS',
      }).label,
    ).toBe('Resumed the consultation');
    expect(
      describeActivity('appointment.status', {
        from: 'CONFIRMED',
        to: 'CANCELLED',
        reason: 'Patient asked',
      }),
    ).toEqual({
      label: 'Cancelled the appointment',
      detail: 'Confirmed to Cancelled. Reason: Patient asked',
    });
  });

  it('describes a booking and a move', () => {
    expect(
      describeActivity('appointment.create', {
        date: '2026-12-08',
        slotNumber: 2,
        reportSerial: true,
        visitKind: 'REPORT',
        fee: 200,
      }),
    ).toEqual({
      label: 'Booked an appointment',
      detail: 'Report show, 2026-12-08, report serial 2, ৳200',
    });
    expect(
      describeActivity('appointment.reschedule', {
        from: { date: '2026-12-06' },
        to: { date: '2026-12-08' },
        fee: { from: 800, to: 500 },
        reason: 'Travelling',
      }).detail,
    ).toBe(
      'From 2026-12-06 to 2026-12-08. Fee ৳800 to ৳500. Reason: Travelling',
    );
  });

  it('knows older actions however they were written', () => {
    expect(describeActivity('CHAMBER_SCHEDULE_REPLACE', null).label).toBe(
      'Changed the weekly schedule of a chamber',
    );
    expect(describeActivity('speciality.create', null).label).toBe(
      'Added a speciality',
    );
  });

  it('speaks an action it has no wording for', () => {
    expect(describeActivity('division.create', null).label).toBe(
      'Added a division',
    );
    expect(describeActivity('PATIENT_DOCTOR_LINK', null).label).toBe(
      'Linked a patient to a doctor',
    );
  });

  it('still says something about an action it does not know', () => {
    expect(describeActivity('thing_happened', null).label).toBe(
      'Thing happened',
    );
  });
});
