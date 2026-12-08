// Dev only: makes an online visit that is in progress, so a call can be tried
// by hand. Safe to run again: it reuses what it made. Needs the backend running.
//   node --env-file=.env test/seed-call-demo.mjs
import { createRequire } from 'node:module';

const { Client } = createRequire(import.meta.url)('pg');
const API =
  process.env.API_URL || `http://localhost:${process.env.PORT || 3001}/api`;
const DOCTOR_MOBILE = process.env.DEMO_DOCTOR_MOBILE || '01811000900';
// A test password for the demo doctor only; it lives nowhere else.
const DOCTOR_PASSWORD = 'CallDemo-Only-1';
const PATIENT_MOBILE = process.env.DEMO_PATIENT_MOBILE || '01911000900';

const db = new Client({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD || undefined,
  database: process.env.DB_NAME,
});
await db.connect();

let token = '';
async function call(method, path, body) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body && JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok)
    throw new Error(
      `${method} ${path}: ${response.status} ${JSON.stringify(data)}`,
    );
  return data;
}

token = (
  await call('POST', '/auth/admin/login', {
    identifier: process.env.SEED_ADMIN_MOBILE,
    password: process.env.SEED_ADMIN_PASSWORD,
  })
).accessToken;

// A doctor of its own, so its online hours cannot clash with real chambers.
let doctor = (
  await call('GET', `/admin/doctor?search=${DOCTOR_MOBILE}&limit=5`)
).items.find((d) => d.mobile === DOCTOR_MOBILE);
if (!doctor) {
  doctor = await call('POST', '/admin/doctor', {
    name: 'Dr. Call Demo',
    mobile: DOCTOR_MOBILE,
    password: DOCTOR_PASSWORD,
    status: 'APPROVED',
    fee: 500,
  });
  console.log('Created the demo doctor');
}

const dhaka = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' });
const day = (n) => dhaka.format(Date.now() + n * 864e5);
const weekdayOf = (date) => (new Date(`${date}T00:00:00Z`).getUTCDay() + 1) % 7;

// An online chamber open all day, every day.
let chambers = await call(
  'GET',
  `/admin/chamber?doctorId=${doctor.id}&limit=100`,
);
let online = chambers.items.find(
  (c) => c.chamberType === 'ONLINE' && c.isActive,
);
if (!online) {
  online = await call('POST', '/admin/chamber', {
    doctorId: doctor.id,
    chamberType: 'ONLINE',
    days: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
      weekday,
      isOff: false,
      turns: [
        {
          startTime: '00:00',
          endTime: '23:50',
          maxPatients: 143,
          slotDurationMinutes: 10,
        },
      ],
    })),
  });
  console.log('Created an online chamber');
}
online = await call('GET', `/admin/chamber/${online.id}`);

// A patient who signs in with a code sent to the backend log.
let patient = (
  await call('GET', `/admin/patient?search=${PATIENT_MOBILE}&limit=5`)
).items.find((p) => p.mobile === PATIENT_MOBILE);
if (!patient) {
  const division =
    (await call('GET', '/admin/geo/division')).items?.[0] ??
    (await call('GET', '/admin/geo/division'))[0];
  const districts = await call(
    'GET',
    `/admin/geo/district?divisionId=${division.id}`,
  );
  const district = districts.items?.[0] ?? districts[0];
  patient = await call('POST', '/admin/patient', {
    name: 'Demo Patient',
    mobile: PATIENT_MOBILE,
    divisionId: division.id,
    districtId: district.id,
    doctorIds: [doctor.id],
  });
  console.log('Created the demo patient');
}

// Reuse a visit still in progress, otherwise book one and start it.
const open = await db.query(
  `SELECT a.id FROM appointment a JOIN chamber c ON c.id = a."chamberId"
   WHERE a."patientId" = $1 AND a."doctorId" = $2 AND c."chamberType" = 'ONLINE'
     AND a.status = 'IN_PROGRESS' AND a."deletedAt" IS NULL LIMIT 1`,
  [patient.id, doctor.id],
);
let visit = open.rows[0]?.id;
if (!visit) {
  const date = day(2);
  const turn = online.days[weekdayOf(date)].turns.find((t) => t.isActive);
  const row = await call('POST', '/admin/appointment', {
    patientId: patient.id,
    doctorId: doctor.id,
    chamberId: online.id,
    turnId: turn.id,
    date,
  });
  // The API only starts a visit on its day; move it to yesterday first.
  const { rows: taken } = await db.query(
    `SELECT COALESCE(MAX("slotNumber"), 0) + 1 AS next FROM appointment WHERE "appointmentDate" = $1`,
    [day(-1)],
  );
  await db.query(
    'UPDATE appointment SET "appointmentDate" = $1, "slotNumber" = $2 WHERE id = $3',
    [day(-1), taken[0].next + 800, row.id],
  );
  await call('PATCH', `/admin/appointment/${row.id}/status`, {
    status: 'IN_PROGRESS',
  });
  visit = row.id;
}
console.log(`\nReady. Appointment #${visit}, online, in progress.`);
console.log(
  `Doctor:  ${doctor.name} (mobile ${DOCTOR_MOBILE}, password ${DOCTOR_PASSWORD}), web portal /doctor`,
);
console.log(
  `Patient: Demo Patient, mobile ${PATIENT_MOBILE}. Request a sign-in code in the app;`,
);
console.log('         the code is printed in the backend log.');
await db.end();
