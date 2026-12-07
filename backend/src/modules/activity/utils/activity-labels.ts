export interface ActivityText {
  label: string;
  detail: string | null;
}

/** What each recorded action says in plain words. Keys are the lower-case
 *  action with dots, so `CHAMBER_UPDATE` and `chamber.update` meet. */
const LABELS: Record<string, string> = {
  'appointment.create': 'Booked an appointment',
  'appointment.reschedule': 'Moved an appointment',
  'appointment.status': 'Changed the status of an appointment',
  'auth.login': 'Signed in',
  'auth.logout': 'Signed out',
  'auth.login.failed': 'Failed to sign in',
  'auth.locked': 'Account locked after failed sign in attempts',
  'prescription.complete': 'Completed a prescription',
  'prescription.template.save': 'Saved a prescription template',
  'prescription.template.remove': 'Removed a prescription template',
  'chamber.create': 'Added a chamber',
  'chamber.update': 'Updated a chamber',
  'chamber.delete': 'Deleted a chamber',
  'chamber.schedule.replace': 'Changed the weekly schedule of a chamber',
  'doctor.create': 'Added a doctor',
  'doctor.update.profile': 'Updated a doctor profile',
  'doctor.update': 'Updated a doctor',
  'doctor.update.status': 'Changed the status of a doctor',
  'doctor.set.profilepic': 'Set the photo of a doctor',
  'doctor.remove.profilepic': 'Removed the photo of a doctor',
  'doctor.set.signature': 'Set the signature of a doctor',
  'doctor.remove.signature': 'Removed the signature of a doctor',
  'doctor.delete': 'Deleted a doctor',
  'doctor.reset.password': 'Reset the password of a doctor',
  'doctor.off.date.create': 'Marked a day off',
  'doctor.off.date.delete': 'Removed a day off',
  'doctor.staff.create': 'Added a staff member',
  'doctor.staff.update': 'Updated a staff member',
  'doctor.staff.update.status': 'Changed the status of a staff member',
  'doctor.staff.delete': 'Removed a staff member',
  'doctor.staff.reset.password': 'Reset the password of a staff member',
  'patient.create': 'Added a patient',
  'patient.update': 'Updated a patient',
  'patient.update.status': 'Changed the status of a patient',
  'patient.doctor.link': 'Linked a patient to a doctor',
  'patient.doctor.unlink': 'Unlinked a patient from a doctor',
  'patient.delete': 'Deleted a patient',
  'degree.create': 'Added a degree',
  'degree.update': 'Updated a degree',
  'degree.delete': 'Deleted a degree',
  'speciality.create': 'Added a speciality',
  'speciality.update': 'Updated a speciality',
  'speciality.delete': 'Deleted a speciality',
  'medicine.create': 'Added a medicine',
  'medicine.update': 'Updated a medicine',
  'medicine.import': 'Imported medicines',
  'hospital.create': 'Added a hospital',
  'hospital.update': 'Updated a hospital',
  'hospital.delete': 'Deleted a hospital',
  'hospital.logo': 'Changed the logo of a hospital',
};

const STATUS_STEPS: Record<string, string> = {
  CONFIRMED: 'Confirmed the appointment',
  IN_PROGRESS: 'Started the consultation',
  ON_HOLD: 'Put the consultation on hold',
  COMPLETED: 'Completed the appointment',
  CANCELLED: 'Cancelled the appointment',
  NO_SHOW: 'Marked the appointment as a no-show',
  PENDING: 'Set the appointment to pending',
};

const STATUS_WORDS: Record<string, string> = {
  SCHEDULED: 'Scheduled',
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  IN_PROGRESS: 'In progress',
  ON_HOLD: 'On hold',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  NO_SHOW: 'No show',
};

const text = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.trim() : null;
const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
const money = (value: unknown): string | null =>
  typeof value === 'number' ? `৳${value}` : null;

export const actionKey = (action: string): string =>
  action.toLowerCase().replace(/[_.]+/g, '.');

const VERBS: Record<string, string> = {
  create: 'Added',
  update: 'Updated',
  delete: 'Deleted',
  remove: 'Removed',
  save: 'Saved',
  import: 'Imported',
};

/**
 * An action not listed above, spoken: `division.create` -> "Added a division",
 * `thing.happened` -> "Thing happened".
 */
function spoken(key: string): string {
  const parts = key.split('.');
  const verb = VERBS[parts[parts.length - 1]];
  if (verb && parts.length > 1) {
    return `${verb} a ${parts.slice(0, -1).join(' ')}`;
  }
  const words = parts.join(' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function describeActivity(
  action: string,
  changes: Record<string, unknown> | null,
): ActivityText {
  const key = actionKey(action);
  const c = record(changes);

  if (key === 'appointment.status') {
    const to = text(c.to) ?? '';
    const from = text(c.from) ?? '';
    const resumed = from === 'ON_HOLD' && to === 'IN_PROGRESS';
    const label = resumed
      ? 'Resumed the consultation'
      : (STATUS_STEPS[to] ?? LABELS[key]);
    const path =
      from && to
        ? `${STATUS_WORDS[from] ?? from} to ${STATUS_WORDS[to] ?? to}`
        : null;
    const reason = text(c.reason);
    return {
      label,
      detail:
        [path, reason && `Reason: ${reason}`].filter(Boolean).join('. ') ||
        null,
    };
  }

  if (key === 'appointment.create') {
    const parts = [
      c.visitKind === 'REPORT' ? 'Report show' : 'Consultation',
      text(c.date),
      typeof c.slotNumber === 'number'
        ? `${c.reportSerial === true ? 'report serial' : 'serial'} ${c.slotNumber}`
        : null,
      money(c.fee),
    ];
    return {
      label: LABELS[key],
      detail: parts.filter(Boolean).join(', ') || null,
    };
  }

  if (key === 'appointment.reschedule') {
    const from = record(c.from);
    const to = record(c.to);
    const fee = record(c.fee);
    const moved = [text(from.date), text(to.date)];
    const parts = [
      moved[0] && moved[1] ? `From ${moved[0]} to ${moved[1]}` : null,
      money(fee.from) && money(fee.to) && fee.from !== fee.to
        ? `Fee ${money(fee.from)} to ${money(fee.to)}`
        : null,
      text(c.reason) && `Reason: ${text(c.reason)}`,
    ];
    return {
      label: LABELS[key],
      detail: parts.filter(Boolean).join('. ') || null,
    };
  }

  return { label: LABELS[key] ?? spoken(key), detail: null };
}
