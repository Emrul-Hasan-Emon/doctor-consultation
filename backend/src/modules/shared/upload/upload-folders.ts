/**
 * Every folder a file can be saved in, in one place. A file's key is
 * `<folder path>/<random name>.<ext>`, so its folder is the whole address
 * (there is no `public/` or `private/` in front).
 *
 * `public` folders are readable by anyone with the link (photos, logos);
 * `private` ones only through a short-lived signed link. Keep private files out
 * of any folder that is public, and add new folders here before using them.
 */
export const UPLOAD_FOLDERS = {
  doctorPhoto: { path: 'doctor/photo', access: 'public' },
  doctorSignature: { path: 'doctor/signature', access: 'private' },
  doctorPrescription: { path: 'doctor/prescription', access: 'private' },
  doctorPrescriptionBackground: {
    path: 'doctor/prescription-background',
    access: 'private',
  },
  staffPhoto: { path: 'staff/photo', access: 'public' },
  staffSignature: { path: 'staff/signature', access: 'private' },
  staffDocuments: { path: 'staff/documents', access: 'private' },
  patientPhoto: { path: 'patient/photo', access: 'public' },
  patientMedicalRecords: { path: 'patient/medical-records', access: 'private' },
  hospitalLogo: { path: 'hospital/logo', access: 'public' },
  paymentProof: { path: 'payment/proof', access: 'private' },
  paymentGatewayIcon: { path: 'payment-gateway/icon', access: 'public' },
} as const;

export type UploadFolder = keyof typeof UPLOAD_FOLDERS;

const PUBLIC_PATHS: ReadonlySet<string> = new Set(
  Object.values(UPLOAD_FOLDERS)
    .filter((f) => f.access === 'public')
    .map((f) => f.path),
);

/** True only for a file directly inside a public folder; anything else is private. */
export const isPublicKey = (key: string) =>
  PUBLIC_PATHS.has(key.slice(0, Math.max(key.lastIndexOf('/'), 0)));
