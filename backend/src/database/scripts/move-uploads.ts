import 'dotenv/config';
import { DataSource } from 'typeorm';
import { createStorageDriver } from '../../modules/shared/upload/storage.factory';
import { UPLOAD_FOLDERS } from '../../modules/shared/upload/upload-folders';
import type { UploadFolder } from '../../modules/shared/upload/upload-folders';
import { buildDataSourceOptions } from '../orm-config';

/**
 * One-off: moves files saved under the old `public/` and `private/` layout into
 * the folders of upload-folders.ts, and rewrites the paths and links kept in
 * the database. Safe to run again: rows already in a new folder are skipped.
 *
 *   npm run uploads:move
 */
interface Column {
  table: string;
  path: string;
  /** The column holding the link built from the path, if there is one. */
  url?: string;
  /** Old key prefix, e.g. `public/staff/`. */
  from: string;
  to: UploadFolder;
}

const COLUMNS: Column[] = [
  {
    table: 'doctor',
    path: 'profilePicPath',
    url: 'profilePicUrl',
    from: 'public/doctor/profile/',
    to: 'doctorPhoto',
  },
  {
    table: 'doctor',
    path: 'signaturePath',
    url: 'signatureUrl',
    from: 'private/doctor/signature/',
    to: 'doctorSignature',
  },
  {
    table: 'doctor_staff',
    path: 'profilePicPath',
    url: 'profilePicUrl',
    from: 'public/staff/',
    to: 'staffPhoto',
  },
  {
    table: 'doctor_staff',
    path: 'signaturePath',
    url: 'signatureUrl',
    from: 'private/staff-signature/',
    to: 'staffSignature',
  },
  {
    table: 'staff_media',
    path: 'mediaPath',
    url: 'mediaUrl',
    from: 'private/staff-media/',
    to: 'staffDocuments',
  },
  {
    table: 'patient',
    path: 'profilePicPath',
    url: 'profilePicUrl',
    from: 'public/patient/',
    to: 'patientPhoto',
  },
  {
    table: 'hospital',
    path: 'imagePath',
    url: 'imageUrl',
    from: 'public/hospital/',
    to: 'hospitalLogo',
  },
  {
    table: 'prescription_template',
    path: 'backgroundPath',
    from: 'private/prescription/background/',
    to: 'doctorPrescriptionBackground',
  },
  {
    table: 'prescription_template',
    path: 'nextBackgroundPath',
    from: 'private/prescription/background/',
    to: 'doctorPrescriptionBackground',
  },
  {
    table: 'diagnosis',
    path: 'pdfFileKey',
    from: 'private/prescription/',
    to: 'doctorPrescription',
  },
];

const missing = (error: unknown) =>
  /ENOENT|NoSuchKey|NotFound/.test(String(error));

async function main() {
  const config = { get: (key: string) => process.env[key] };
  const driver = createStorageDriver({
    get: config.get,
    getOrThrow: (key: string) => {
      const value = process.env[key];
      if (!value) throw new Error(`${key} is not set`);
      return value;
    },
  } as never);
  const db = new DataSource(buildDataSourceOptions(config));
  await db.initialize();
  let moved = 0;
  let gone = 0;
  try {
    for (const c of COLUMNS) {
      const rows: { id: number; path: string }[] = await db.query(
        `SELECT "id", "${c.path}" AS "path" FROM "${c.table}" WHERE "${c.path}" LIKE $1`,
        [`${c.from}%`],
      );
      for (const row of rows) {
        const to = `${UPLOAD_FOLDERS[c.to].path}/${row.path.slice(c.from.length)}`;
        try {
          await driver.move(row.path, to);
          moved++;
        } catch (error) {
          // The file is already gone: keep the row consistent with the layout.
          if (!missing(error)) throw error;
          gone++;
          console.warn(`  missing file ${row.path} (row updated anyway)`);
        }
        const sets = [`"${c.path}" = $1`];
        const params: unknown[] = [to, row.id];
        if (c.url) sets.push(`"${c.url}" = REPLACE("${c.url}", $3, $1)`);
        if (c.url) params.push(row.path);
        await db.query(
          `UPDATE "${c.table}" SET ${sets.join(', ')} WHERE "id" = $2`,
          params,
        );
      }
      if (rows.length) {
        console.log(`${c.table}.${c.path}: ${rows.length} -> ${c.to}`);
      }
    }
  } finally {
    await db.destroy();
  }
  console.log(`Done. ${moved} file(s) moved, ${gone} missing.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
