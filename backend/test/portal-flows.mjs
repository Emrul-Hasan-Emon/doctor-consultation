// End to end checks of doctor, staff, hospital, location and schedule
// management from the admin, doctor and staff side, and of prescription
// templates and writing, and of rescheduling. Run with
// `npm run test:flows`; run-flows.mjs gives it an empty database.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { Client } = createRequire(import.meta.url)('pg');
// Only to move a booking to today, which the API rightly refuses to do.
const database = new Client({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD || undefined,
  database: process.env.DB_NAME,
});
await database.connect();

const API = process.env.API_URL;
if (!API) throw new Error('Run with: npm run test:flows');
const ADMIN = {
  identifier: process.env.SEED_ADMIN_MOBILE,
  password: process.env.SEED_ADMIN_PASSWORD,
};
const PASSWORD = 'FlowTest-Only-2';

let passed = 0;
const failures = [];
let area = '';
const section = (name) => {
  area = name;
  console.log(`\n${name}`);
};
async function check(label, fn) {
  try {
    await fn();
    passed++;
    console.log(`  ok    ${label}`);
  } catch (error) {
    failures.push(`${area}: ${label}`);
    console.log(`  FAIL  ${label}\n        ${error.message.split('\n')[0]}`);
  }
}

// Rate limits are per client address. Each request poses as its own client
// (the API trusts this header from localhost only), so the limits stay on.
let client = 0;
const address = () => {
  client++;
  return `10.${(client >> 16) & 255}.${(client >> 8) & 255}.${client & 255}`;
};

async function call(method, path, { token, body, form } = {}) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      'x-forwarded-for': address(),
      ...(form ? {} : { 'content-type': 'application/json' }),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: form ?? (body && JSON.stringify(body)),
  });
  return {
    status: response.status,
    data: await response.json().catch(() => null),
  };
}
const status = (response, expected, pattern) => {
  const text = JSON.stringify(response.data?.message ?? response.data);
  assert.equal(response.status, expected, `got ${response.status}: ${text}`);
  if (pattern) assert.match(text, pattern);
  return response.data;
};

const login = (role, identifier, password = PASSWORD) =>
  call('POST', `/auth/${role}/login`, { body: { identifier, password } });
const tokenOf = async (role, identifier, password) =>
  status(await login(role, identifier, password), 200).accessToken;

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);
const image = () => {
  const form = new FormData();
  form.append('file', new Blob([PNG], { type: 'image/png' }), 'a.png');
  return form;
};

const day = (n) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(
    Date.now() + n * 864e5,
  );
/** 0 = Saturday ... 6 = Friday, as the API counts. */
const weekdayOf = (date) => (new Date(`${date}T00:00:00Z`).getUTCDay() + 1) % 7;

const turn = (startTime, endTime, maxPatients = 4) => ({
  startTime,
  endTime,
  maxPatients,
});
/** A whole week with the given turns on the given weekdays. */
const week = (plan) =>
  [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
    weekday,
    isOff: false,
    turns: plan[weekday] ?? [],
  }));

let sequence = 0;
const mobile = () => `0199${String(++sequence).padStart(7, '0')}`;

// ---------------------------------------------------------------------------

const admin = await tokenOf('admin', ADMIN.identifier, ADMIN.password);
const A = (method, path, body) =>
  call(method, `/admin/${path}`, { token: admin, body });
const created = async (path, body) => status(await A('POST', path, body), 201);

// ============================================================ locations
section('Admin: locations');
let division, district, area_, subArea;
await check('creates all four levels', async () => {
  division = await created('geo/division', { name: 'Testland', nameBN: 'টেস্ট' });
  district = await created('geo/district', {
    name: 'Test District',
    divisionId: division.id,
  });
  area_ = await created('geo/area', {
    name: 'Test Area',
    districtId: district.id,
  });
  subArea = await created('geo/sub-area', {
    name: 'Test Sub Area',
    areaId: area_.id,
  });
  assert.equal(subArea.divisionId, division.id, 'higher levels are filled in');
});
await check('reads, lists and filters', async () => {
  status(await A('GET', `geo/district/${district.id}`), 200);
  const list = status(await A('GET', `geo/district?divisionId=${division.id}`), 200);
  assert.equal(list.items.length, 1);
  const options = status(await A('GET', `geo/area/options?districtId=${district.id}`), 200);
  assert.equal(options[0].id, area_.id);
});
await check('updates', async () => {
  const row = status(await A('PATCH', `geo/area/${area_.id}`, { name: 'Renamed Area' }), 200);
  assert.equal(row.name, 'Renamed Area');
});
await check('refuses a duplicate name and a missing parent', async () => {
  status(await A('POST', 'geo/division', { name: 'Testland' }), 409);
  status(await A('POST', 'geo/district', { name: 'Orphan' }), 400);
});
await check('hides an inactive row from pickers', async () => {
  status(await A('PATCH', `geo/sub-area/${subArea.id}`, { isActive: false }), 200);
  assert.equal(status(await A('GET', `geo/sub-area/options?areaId=${area_.id}`), 200).length, 0);
  status(await A('PATCH', `geo/sub-area/${subArea.id}`, { isActive: true }), 200);
});
await check('refuses to delete a level that is still used', async () => {
  for (const [level, row] of [['division', division], ['district', district], ['area', area_]]) {
    status(await A('DELETE', `geo/${level}/${row.id}`), 409);
  }
});
await check('deletes from the bottom up', async () => {
  const d = await created('geo/division', { name: 'Throwaway' });
  const s = await created('geo/district', { name: 'Throwaway D', divisionId: d.id });
  status(await A('DELETE', `geo/district/${s.id}`), 204);
  status(await A('DELETE', `geo/division/${d.id}`), 204);
  status(await A('GET', `geo/division/${d.id}`), 404);
});

const place = { divisionId: division.id, districtId: district.id };

// ============================================================ hospitals
section('Admin: hospitals');
let hospital;
await check('creates with a full location', async () => {
  hospital = await created('hospital', {
    name: 'Test Hospital',
    nameBN: 'টেস্ট হাসপাতাল',
    ...place,
    areaId: area_.id,
    subAreaId: subArea.id,
    address: '1 Road',
  });
  assert.equal(hospital.district.id, district.id);
});
await check('reads, searches and updates', async () => {
  status(await A('GET', `hospital/${hospital.id}`), 200);
  assert.equal(status(await A('GET', 'hospital?search=Test Hosp'), 200).items.length, 1);
  const row = status(await A('PATCH', `hospital/${hospital.id}`, { address: '2 Road' }), 200);
  assert.equal(row.address, '2 Road');
});
await check('needs division and district, in that order', async () => {
  status(await A('POST', 'hospital', { name: 'No place' }), 400);
  const other = await created('geo/division', { name: 'Otherland' });
  status(await A('POST', 'hospital', { name: 'Wrong', divisionId: other.id, districtId: district.id }), 400);
});
await check('uploads and removes a logo', async () => {
  const withLogo = status(await call('POST', `/admin/hospital/${hospital.id}/logo`, { token: admin, form: image() }), 201);
  assert.ok(withLogo.imageUrl);
  assert.equal((await fetch(withLogo.imageUrl)).status, 200);
  const without = status(await A('DELETE', `hospital/${hospital.id}/logo`), 200);
  assert.equal(without.imageUrl, null);
});
await check('deletes an unused hospital', async () => {
  const row = await created('hospital', { name: 'Unused', ...place });
  status(await A('DELETE', `hospital/${row.id}`), 204);
  status(await A('GET', `hospital/${row.id}`), 404);
});

// ============================================================ doctors
section('Admin: doctors');
const speciality = await created('speciality', { name: 'Flow Speciality', value: 'flow', prescriptionType: 'GENERAL' });
const degree = await created('degree', { name: 'FLOW', value: 'flow' });

async function newDoctor(name, extra = {}) {
  const number = mobile();
  const doctor = await created('doctor', {
    name,
    mobile: number,
    password: PASSWORD,
    status: 'APPROVED',
    fee: 500,
    followupFee: 300,
    consultationDurationMinutes: 15,
    specialityIds: [speciality.id],
    degreeIds: [degree.id],
    ...extra,
  });
  return { ...doctor, mobile: number };
}

let doctor, other;
await check('creates with related ids and addresses', async () => {
  doctor = await newDoctor('Dr. Flow One', {
    bmdcCode: 'FLOW-1',
    hospitalIds: [hospital.id],
    presentDivisionId: division.id,
    presentDistrictId: district.id,
    presentAddress: 'Here',
  });
  assert.equal(doctor.specialities[0].id, speciality.id);
  assert.equal(doctor.hospitals[0].id, hospital.id);
  other = await newDoctor('Dr. Flow Two');
});
await check('refuses a duplicate mobile and BMDC code', async () => {
  status(await A('POST', 'doctor', { name: 'X', mobile: doctor.mobile, password: PASSWORD }), 409);
  status(await A('POST', 'doctor', { name: 'X', mobile: mobile(), password: PASSWORD, bmdcCode: 'FLOW-1' }), 409);
});
await check('reads, searches, filters and updates', async () => {
  status(await A('GET', `doctor/${doctor.id}`), 200);
  assert.equal(status(await A('GET', 'doctor?search=Flow One'), 200).items.length, 1);
  const bySpeciality = status(await A('GET', `doctor?specialityId=${speciality.id}`), 200);
  assert.equal(bySpeciality.items.length, 2);
  const row = status(await A('PATCH', `doctor/${doctor.id}`, { experience: 7, workingAt: 'Flow' }), 200);
  assert.equal(row.experience, 7);
});
await check('uploads photo and private signature', async () => {
  const a = status(await call('POST', `/admin/doctor/${doctor.id}/profile-pic`, { token: admin, form: image() }), 201);
  assert.ok(a.profilePicUrl);
  const b = status(await call('POST', `/admin/doctor/${doctor.id}/signature`, { token: admin, form: image() }), 201);
  assert.match(b.signatureUrl, /\?/);
  assert.equal((await fetch(b.signatureUrl)).status, 200);
  assert.notEqual((await fetch(b.signatureUrl.split('?')[0])).status, 200);
});
await check('status controls sign in', async () => {
  status(await A('PATCH', `doctor/${other.id}`, { status: 'SUSPENDED' }), 200);
  status(await login('doctor', other.mobile), 401);
  status(await A('PATCH', `doctor/${other.id}`, { status: 'APPROVED' }), 200);
  status(await login('doctor', other.mobile), 200);
});
await check('resets the password and ends sessions', async () => {
  const before = await tokenOf('doctor', other.mobile);
  status(await A('POST', `doctor/${other.id}/reset-password`, { password: 'Another-Pass-9' }), 204);
  status(await call('GET', '/auth/doctor/me', { token: before }), 401);
  status(await A('POST', `doctor/${other.id}/reset-password`, { password: PASSWORD }), 204);
});

// ============================================================ staff (admin)
section('Admin: doctor staff');
let adminStaff;
const staffMobile = mobile();
await check('creates and lists by doctor', async () => {
  adminStaff = await created('doctor-staff', {
    doctorId: doctor.id,
    name: 'Admin Made Staff',
    mobile: staffMobile,
    password: PASSWORD,
  });
  const list = status(await A('GET', `doctor-staff?doctorId=${doctor.id}`), 200);
  assert.equal(list.items.length, 1);
  status(await A('GET', `doctor-staff/${adminStaff.id}`), 200);
});
await check('refuses a duplicate mobile and an unknown doctor', async () => {
  status(await A('POST', 'doctor-staff', { doctorId: doctor.id, name: 'X', mobile: staffMobile, password: PASSWORD }), 409);
  status(await A('POST', 'doctor-staff', { doctorId: 999999, name: 'X', mobile: mobile(), password: PASSWORD }), 404);
});
await check('updates and resets the password', async () => {
  const row = status(await A('PATCH', `doctor-staff/${adminStaff.id}`, { name: 'Renamed Staff' }), 200);
  assert.equal(row.name, 'Renamed Staff');
  status(await A('POST', `doctor-staff/${adminStaff.id}/reset-password`, { password: PASSWORD }), 204);
});
await check('deactivating ends the session at once', async () => {
  const token = await tokenOf('doctor-staff', staffMobile);
  status(await A('PATCH', `doctor-staff/${adminStaff.id}`, { isActive: false }), 200);
  status(await call('GET', '/doctor/schedule', { token }), 401);
  status(await login('doctor-staff', staffMobile), 401);
  status(await A('PATCH', `doctor-staff/${adminStaff.id}`, { isActive: true }), 200);
  status(await login('doctor-staff', staffMobile), 200);
});
await check('deletes and frees the mobile', async () => {
  const number = mobile();
  const row = await created('doctor-staff', { doctorId: doctor.id, name: 'Short lived', mobile: number, password: PASSWORD });
  const token = await tokenOf('doctor-staff', number);
  status(await A('DELETE', `doctor-staff/${row.id}`), 204);
  status(await call('GET', '/doctor/schedule', { token }), 401);
  status(await login('doctor-staff', number), 401);
  status(await A('GET', `doctor-staff/${row.id}`), 404);
  await created('doctor-staff', { doctorId: doctor.id, name: 'Again', mobile: number, password: PASSWORD });
});

// ============================================================ scheduling
// The same rules must hold whoever edits, so they run once for each.
const doctorToken = await tokenOf('doctor', doctor.mobile);
const D = (method, path, body, token = doctorToken) =>
  call(method, `/doctor/${path}`, { token, body });

section('Doctor: manages staff');
let staff;
const portalStaffMobile = mobile();
await check('creates, lists, reads and updates own staff', async () => {
  staff = status(await D('POST', 'doctor-staff', { name: 'Portal Staff', mobile: portalStaffMobile, password: PASSWORD }), 201);
  assert.equal(staff.doctorId, doctor.id);
  assert.ok(status(await D('GET', 'doctor-staff'), 200).items.some((s) => s.id === staff.id));
  status(await D('GET', `doctor-staff/${staff.id}`), 200);
  const row = status(await D('PATCH', `doctor-staff/${staff.id}`, { name: 'Front Desk' }), 200);
  assert.equal(row.name, 'Front Desk');
});
await check('cannot create staff for another doctor', async () => {
  status(await D('POST', 'doctor-staff', { doctorId: other.id, name: 'X', mobile: mobile(), password: PASSWORD }), 400);
});
await check("another doctor cannot see or touch them", async () => {
  const token = await tokenOf('doctor', other.mobile);
  assert.equal(status(await D('GET', 'doctor-staff', undefined, token), 200).items.length, 0);
  status(await D('GET', `doctor-staff/${staff.id}`, undefined, token), 404);
  status(await D('PATCH', `doctor-staff/${staff.id}`, { name: 'Taken' }, token), 404);
  status(await D('POST', `doctor-staff/${staff.id}/reset-password`, { password: PASSWORD }, token), 404);
  status(await D('DELETE', `doctor-staff/${staff.id}`, undefined, token), 404);
});
await check('resets a staff password and deletes staff', async () => {
  const number = mobile();
  const row = status(await D('POST', 'doctor-staff', { name: 'Temp', mobile: number, password: PASSWORD }), 201);
  status(await D('POST', `doctor-staff/${row.id}/reset-password`, { password: 'Changed-Pass-7' }), 204);
  status(await login('doctor-staff', number), 401);
  status(await login('doctor-staff', number, 'Changed-Pass-7'), 200);
  status(await D('DELETE', `doctor-staff/${row.id}`), 204);
  status(await login('doctor-staff', number, 'Changed-Pass-7'), 401);
});

section('Staff: signs in');
let staffToken;
await check('signs in, and the session says who and for whom', async () => {
  const session = status(await login('doctor-staff', portalStaffMobile), 200);
  staffToken = session.accessToken;
  const me = status(await call('GET', '/auth/doctor/session', { token: staffToken }), 200);
  assert.equal(me.type, 'DOCTOR_STAFF');
  assert.equal(me.name, 'Front Desk');
  assert.equal(me.doctorId, doctor.id);
});
await check('refreshes only on the staff route', async () => {
  const session = status(await login('doctor-staff', portalStaffMobile), 200);
  status(await call('POST', '/auth/doctor/refresh', { body: { refreshToken: session.refreshToken } }), 401);
  status(await call('POST', '/auth/doctor-staff/refresh', { body: { refreshToken: session.refreshToken } }), 200);
});
await check('staff and doctor logins are separate', async () => {
  status(await login('doctor', portalStaffMobile), 401);
  status(await login('doctor-staff', doctor.mobile), 401);
});
await check('cannot manage staff, edit the profile or use admin', async () => {
  status(await D('GET', 'doctor-staff', undefined, staffToken), 403);
  status(await D('POST', 'doctor-staff', { name: 'X', mobile: mobile(), password: PASSWORD }, staffToken), 403);
  status(await D('PATCH', 'doctor/profile', { fee: 1 }, staffToken), 403);
  status(await call('GET', '/admin/doctor', { token: staffToken }), 403);
});

/** A signed in actor that manages one doctor's chambers and days off. */
const actors = [
  {
    name: 'Admin',
    prepare: () => newDoctor('Dr. Scheduled by Admin'),
    on: (d) => ({
      create: (body) => A('POST', 'chamber', { doctorId: d.id, ...body }),
      update: (id, body) => A('PATCH', `chamber/${id}`, body),
      replace: (id, days) => A('PUT', `chamber/${id}/schedule`, { days }),
      remove: (id) => A('DELETE', `chamber/${id}`),
      offAdd: (body) => A('POST', `schedule/doctors/${d.id}/off-dates`, body),
      offRemove: (id) => A('DELETE', `schedule/doctors/${d.id}/off-dates/${id}`),
      overview: () => A('GET', `schedule/doctors/${d.id}`),
    }),
    actorType: 'ADMIN',
  },
  ...[
    ['Doctor', 'doctor'],
    ['Staff', 'doctor-staff'],
  ].map(([name, role]) => ({
    name,
    prepare: async () => {
      const d = await newDoctor(`Dr. Scheduled by ${name}`);
      if (role === 'doctor') return { ...d, token: await tokenOf('doctor', d.mobile) };
      const number = mobile();
      await created('doctor-staff', { doctorId: d.id, name: 'Scheduler', mobile: number, password: PASSWORD });
      return { ...d, token: await tokenOf('doctor-staff', number) };
    },
    on: (d) => ({
      create: (body) => D('POST', 'chamber', body, d.token),
      update: (id, body) => D('PATCH', `chamber/${id}`, body, d.token),
      replace: (id, days) => D('PUT', `chamber/${id}/schedule`, { days }, d.token),
      remove: (id) => D('DELETE', `chamber/${id}`, undefined, d.token),
      offAdd: (body) => D('POST', 'schedule/off-dates', body, d.token),
      offRemove: (id) => D('DELETE', `schedule/off-dates/${id}`, undefined, d.token),
      overview: () => D('GET', 'schedule', undefined, d.token),
    }),
    actorType: name === 'Doctor' ? 'DOCTOR' : 'DOCTOR_STAFF',
  })),
];

// Fee time frames, as the API takes and returns them.
const month = (fee, withinValue = 1) => ({ kind: 'CONSULTATION', withinValue, withinUnit: 'MONTH', fee });
const report = (withinValue, fee) => ({ kind: 'REPORT', withinValue, withinUnit: 'DAY', fee });

for (const actor of actors) {
  section(`${actor.name}: weekly schedule and overlaps`);
  const subject = await actor.prepare();
  const s = actor.on(subject);
  const own = { chamberType: 'SELF', ...place, address: '1 Chamber Road' };
  const at = { chamberType: 'HOSPITAL', hospitalId: hospital.id, ...place, address: 'Floor 2' };
  let selfChamber, hospitalChamber, online;

  await check('sets up own chamber, hospital chamber and online with own fees', async () => {
    selfChamber = status(await s.create({ ...own, name: 'Own', fee: 700, feeRules: [month(400)], days: week({ 2: [turn('09:00', '11:00')] }) }), 201);
    hospitalChamber = status(await s.create({ ...at, name: 'Hospital', fee: 900, days: week({ 2: [turn('14:00', '16:00')] }) }), 201);
    online = status(await s.create({ chamberType: 'ONLINE', fee: 600, feeRules: [month(350)], days: week({ 2: [turn('20:00', '21:00')] }) }), 201);
    assert.deepEqual([selfChamber.fee, hospitalChamber.fee, online.fee], [700, 900, 600]);
    assert.equal(online.address, null);
  });

  await check('starts a chamber from the plan sent, or the doctor follow-up fee', async () => {
    assert.deepEqual(selfChamber.feeRules, [month(400)]);
    assert.deepEqual(hospitalChamber.feeRules, [month(300)]);
    assert.deepEqual([selfChamber.chargesReportFee, selfChamber.reportSerialMode], [false, 'SHARED']);
  });
  await check('refuses a wrong fee plan and keeps the old one', async () => {
    const update = (body) => s.update(selfChamber.id, body);
    status(await update({ chargesReportFee: true }), 400, /at least one report/i);
    status(await update({ feeRules: [report(7, 200)] }), 400, /switched on/i);
    status(await update({ feeRules: [month(400), month(500)] }), 400, /twice/i);
    status(await update({ feeRules: [month(400, 0)] }), 400);
    status(await update({ feeRules: [month(400, 40)] }), 400, /at most 36/i);
    status(await update({ feeRules: [month(-1)] }), 400);
    status(await update({ feeRules: [{ ...month(1), extra: 1 }] }), 400);
    status(await update({ feeRules: null }), 400);
    status(await update({ chargesReportFee: null }), 400);
    status(await update({ followupFee: 100 }), 400);
    status(await s.create({ ...own, name: 'Bad plan', chargesReportFee: true }), 400, /at least one report/i);
    assert.deepEqual(status(await update({ name: 'Own' }), 200).feeRules, [month(400)]);
  });
  await check('writes, keeps and trims the fee plan', async () => {
    const update = async (body) => status(await s.update(selfChamber.id, body), 200);
    let saved = await update({ chargesReportFee: true, reportSerialMode: 'SEPARATE', feeRules: [report(7, 200), month(600, 2), report(3, 0), month(400)] });
    assert.deepEqual(saved.feeRules, [month(400), month(600, 2), report(3, 0), report(7, 200)]);
    assert.equal(saved.reportSerialMode, 'SEPARATE');
    saved = await update({ name: 'Own' });
    assert.equal(saved.feeRules.length, 4);
    saved = await update({ chargesReportFee: false, reportSerialMode: 'SHARED' });
    assert.deepEqual(saved.feeRules, [month(400), month(600, 2)]);
    assert.deepEqual((await update({ feeRules: [] })).feeRules, []);
    assert.deepEqual((await update({ feeRules: [month(400)] })).feeRules, [month(400)]);
  });

  const clash = (type, start, end, weekday = 2) =>
    s.create({ ...(type === 'ONLINE' ? { chamberType: 'ONLINE' } : own), name: 'Clash', days: week({ [weekday]: [turn(start, end, 1)] }) });

  await check('refuses identical, partial, inside and surrounding hours', async () => {
    for (const [start, end] of [['09:00', '11:00'], ['08:00', '09:30'], ['10:30', '12:00'], ['09:30', '10:00'], ['08:00', '12:00']]) {
      status(await clash('SELF', start, end), 409, /overlaps/i);
    }
  });
  await check('refuses a clash with the hospital chamber and with online', async () => {
    status(await clash('SELF', '15:00', '17:00'), 409, /Hospital/);
    status(await clash('SELF', '19:30', '20:15'), 409, /Online/);
  });
  await check('refuses online hours over a chamber', async () => {
    status(await s.replace(online.id, week({ 2: [turn('10:00', '10:30', 1)] })), 409, /overlaps/i);
  });
  await check('allows hours that only touch, and other weekdays', async () => {
    const touching = status(await clash('SELF', '11:00', '12:00'), 201);
    const otherDay = status(await clash('SELF', '09:00', '11:00', 3), 201);
    status(await s.remove(touching.id), 204);
    status(await s.remove(otherDay.id), 204);
  });
  await check('refuses overlapping turns inside one chamber', async () => {
    status(await s.replace(selfChamber.id, week({ 2: [turn('09:00', '11:00'), turn('10:00', '12:00')] })), 400, /overlap/i);
  });
  await check('refuses impossible turns', async () => {
    status(await s.replace(selfChamber.id, week({ 4: [turn('12:00', '11:00', 1)] })), 400);
    status(await s.replace(selfChamber.id, week({ 4: [turn('12:00', '12:00', 1)] })), 400);
    status(await s.replace(selfChamber.id, week({ 4: [turn('12:00', '13:00', 99)] })), 400);
    status(await s.replace(selfChamber.id, week({ 4: [turn('25:00', '26:00', 1)] })), 400);
    status(await s.replace(selfChamber.id, [{ weekday: 4, isOff: true, turns: [turn('09:00', '10:00', 1)] }]), 400);
  });
  await check('allows only one online consultation, again after deleting it', async () => {
    status(await s.create({ chamberType: 'ONLINE' }), 409);
    status(await s.remove(online.id), 204);
    online = status(await s.create({ chamberType: 'ONLINE', fee: 600, feeRules: [month(350)], days: week({ 2: [turn('20:00', '21:00')] }) }), 201);
  });
  await check('requires a place for a chamber and a hospital for a hospital one', async () => {
    status(await s.create({ chamberType: 'SELF', name: 'Nowhere' }), 400);
    status(await s.create({ chamberType: 'HOSPITAL', ...place, address: 'x' }), 400);
  });
  await check('checks a switched off chamber when it is switched on again', async () => {
    const spare = status(await s.create({ ...own, name: 'Spare', isActive: false, days: week({ 2: [turn('09:00', '10:00')] }) }), 201);
    status(await s.update(spare.id, { isActive: true }), 409, /overlaps/i);
    status(await s.replace(spare.id, week({ 2: [turn('12:00', '13:00')] })), 200);
    status(await s.update(spare.id, { isActive: true }), 200);
    status(await s.remove(spare.id), 204);
  });
  await check('two clashing saves at the same moment: only one wins', async () => {
    const results = await Promise.all(
      [1, 2, 3, 4].map((n) => s.create({ ...own, name: `Race ${n}`, days: week({ 5: [turn('09:00', '10:00')] }) })),
    );
    assert.deepEqual(results.map((r) => r.status).sort(), [201, 409, 409, 409]);
    status(await s.remove(results.find((r) => r.status === 201).data.id), 204);
  });

  section(`${actor.name}: schedule with bookings and days off`);
  const patient = await created('patient', { name: 'Flow Patient', mobile: mobile(), ...place, doctorIds: [subject.id] });
  const second = await created('patient', { name: 'Flow Patient Two', mobile: mobile(), ...place, doctorIds: [subject.id] });
  // The first date from tomorrow on the chamber's weekday.
  const date = [1, 2, 3, 4, 5, 6, 7].map(day).find((d) => weekdayOf(d) === 2);
  const turnId = selfChamber.days[2].turns[0].id;
  const stored = selfChamber.days[2].turns[0];
  const book = (patientId, extra = {}) =>
    A('POST', 'appointment', { patientId, doctorId: subject.id, chamberId: selfChamber.id, turnId, date, ...extra });
  let first, secondBooking;
  const availability = async () =>
    status(await A('GET', `appointment/availability?doctorId=${subject.id}&chamberId=${selfChamber.id}&from=${date}&to=${date}`), 200).days[0];

  await check('books at the chamber fee, one slot each', async () => {
    first = status(await book(patient.id), 201);
    secondBooking = status(await book(second.id), 201);
    assert.equal(first.fee, 700);
    assert.notEqual(first.slotNumber, secondBooking.slotNumber);
    status(await book(patient.id), 409);
  });
  await check('a booked turn cannot move, shrink, go or be marked off', async () => {
    const same = { id: stored.id, startTime: '09:00', endTime: '11:00', maxPatients: 4 };
    status(await s.replace(selfChamber.id, week({ 2: [{ ...same, startTime: '09:30' }] })), 409);
    status(await s.replace(selfChamber.id, week({ 2: [{ ...same, endTime: '12:00' }] })), 409);
    status(await s.replace(selfChamber.id, week({ 3: [same] })), 409);
    status(await s.replace(selfChamber.id, week({ 2: [{ ...same, maxPatients: 1 }] })), 409);
    status(await s.replace(selfChamber.id, week({})), 409);
    status(await s.replace(selfChamber.id, [{ weekday: 2, isOff: true, turns: [] }]), 409);
  });
  await check('but more turns and places can be added', async () => {
    const same = { id: stored.id, startTime: '09:00', endTime: '11:00', maxPatients: 6 };
    status(await s.replace(selfChamber.id, week({ 2: [same, turn('12:00', '13:00')] })), 200);
  });
  await check('a booked chamber cannot be switched off or deleted', async () => {
    status(await s.update(selfChamber.id, { isActive: false }), 409, /scheduled/i);
    status(await s.remove(selfChamber.id), 409, /scheduled/i);
  });
  await check('a day with bookings is only taken off when confirmed', async () => {
    status(await s.offAdd({ date }), 409, /appointment/i);
    const off = status(await s.offAdd({ date, reason: 'Leave', cancelAppointments: true }), 201);
    assert.equal(off.cancelledAppointments, 2);
    const row = status(await A('GET', `appointment/${first.id}`), 200);
    assert.equal(row.status, 'CANCELLED');
    assert.equal(row.cancelledByType, actor.actorType);
    assert.equal((await availability()).closedReason, 'DOCTOR_OFF');
    status(await book(patient.id), 400, /off/i);
    status(await s.offAdd({ date }), 409);
    assert.ok(status(await s.overview(), 200).offDates.some((o) => o.id === off.id));
    status(await s.offRemove(off.id), 204);
    assert.equal((await availability()).isOpen, true);
  });
  await check('refuses a day off in the past', async () => {
    status(await s.offAdd({ date: day(-1) }), 400);
  });
  await check('a cancelled slot can be booked again', async () => {
    const again = status(await book(patient.id), 201);
    status(await A('POST', `appointment/${again.id}/cancel`, {}), 200);
  });
  await check('the overview shows every chamber and online together', async () => {
    const overview = status(await s.overview(), 200);
    assert.deepEqual(overview.chambers.map((c) => c.chamberType).sort(), ['HOSPITAL', 'ONLINE', 'SELF']);
  });
  await check('a chamber without bookings can be deleted', async () => {
    status(await s.remove(selfChamber.id), 204);
    status(await s.remove(hospitalChamber.id), 204);
  });
}

section('Scheduling across doctors and states');
await check('two doctors may keep the same hours', async () => {
  const body = { chamberType: 'ONLINE', days: week({ 6: [turn('09:00', '10:00')] }) };
  status(await A('POST', 'chamber', { doctorId: doctor.id, ...body }), 201);
  status(await A('POST', 'chamber', { doctorId: other.id, ...body }), 201);
});
await check('a doctor who is not approved cannot be booked', async () => {
  const pending = await newDoctor('Dr. Pending', { status: 'PENDING' });
  const chamber = await created('chamber', { doctorId: pending.id, chamberType: 'ONLINE', days: week({ 0: [turn('09:00', '10:00')], 1: [turn('09:00', '10:00')], 2: [turn('09:00', '10:00')], 3: [turn('09:00', '10:00')], 4: [turn('09:00', '10:00')], 5: [turn('09:00', '10:00')], 6: [turn('09:00', '10:00')] }) });
  const patient = await created('patient', { name: 'P', mobile: mobile(), ...place, doctorIds: [pending.id] });
  const date = day(2);
  status(await A('POST', 'appointment', { patientId: patient.id, doctorId: pending.id, chamberId: chamber.id, turnId: chamber.days[weekdayOf(date)].turns[0].id, date }), 400, /approved/i);
});

section('Staff follow their doctor');
await check("suspending the doctor stops the staff at once", async () => {
  status(await A('PATCH', `doctor/${doctor.id}`, { status: 'SUSPENDED' }), 200);
  status(await D('GET', 'schedule', undefined, staffToken), 401);
  status(await login('doctor-staff', portalStaffMobile), 401);
  status(await A('PATCH', `doctor/${doctor.id}`, { status: 'APPROVED' }), 200);
  status(await login('doctor-staff', portalStaffMobile), 200);
});

section('Admin: deleting');
await check('a hospital in use cannot be deleted', async () => {
  status(await A('DELETE', `hospital/${hospital.id}`), 409);
});
await check('a doctor with upcoming bookings cannot be deleted', async () => {
  const d = await newDoctor('Dr. Busy');
  const chamber = await created('chamber', { doctorId: d.id, chamberType: 'ONLINE', days: week({ 0: [turn('09:00', '10:00')], 1: [turn('09:00', '10:00')], 2: [turn('09:00', '10:00')], 3: [turn('09:00', '10:00')], 4: [turn('09:00', '10:00')], 5: [turn('09:00', '10:00')], 6: [turn('09:00', '10:00')] }) });
  const patient = await created('patient', { name: 'P', mobile: mobile(), ...place, doctorIds: [d.id, other.id] });
  const date = day(2);
  const booked = await created('appointment', { patientId: patient.id, doctorId: d.id, chamberId: chamber.id, turnId: chamber.days[weekdayOf(date)].turns[0].id, date });
  status(await A('DELETE', `doctor/${d.id}`), 409, /active/i);
  status(await A('POST', `appointment/${booked.id}/cancel`, {}), 200);
  status(await A('DELETE', `doctor/${d.id}`), 204);
  status(await A('GET', `appointment/${booked.id}`), 200);
});
await check("a patient's only doctor cannot be deleted", async () => {
  const d = await newDoctor('Dr. Only');
  const patient = await created('patient', { name: 'Only child', mobile: mobile(), ...place, doctorIds: [d.id] });
  status(await A('DELETE', `doctor/${d.id}`), 409, /no other doctor/i);
  status(await A('POST', `patient/${patient.id}/doctors`, { doctorId: other.id }), 201);
  status(await A('DELETE', `doctor/${d.id}`), 204);
});
await check('deleting a doctor ends their and their staff access', async () => {
  const d = await newDoctor('Dr. Leaving', { bmdcCode: 'FLOW-LEAVE' });
  const number = mobile();
  await created('doctor-staff', { doctorId: d.id, name: 'Their staff', mobile: number, password: PASSWORD });
  await created('chamber', { doctorId: d.id, chamberType: 'ONLINE' });
  const token = await tokenOf('doctor', d.mobile);
  const helper = await tokenOf('doctor-staff', number);
  status(await A('DELETE', `doctor/${d.id}`), 204);
  status(await A('GET', `doctor/${d.id}`), 404);
  status(await D('GET', 'schedule', undefined, token), 401);
  status(await D('GET', 'schedule', undefined, helper), 401);
  status(await login('doctor', d.mobile), 401);
  status(await login('doctor-staff', number), 401);
  assert.equal(status(await A('GET', `chamber?doctorId=${d.id}`), 200).items.length, 0);
  // The mobile and registration number can be used again.
  await created('doctor', { name: 'Dr. Returning', mobile: d.mobile, password: PASSWORD, bmdcCode: 'FLOW-LEAVE' });
});

// ============================================================ prescriptions
section('Prescription templates');
const rx = await newDoctor('Dr. Template');
const rxToken = await tokenOf('doctor', rx.mobile);
const anyDay = [0, 1, 2, 3, 4, 5, 6];
const rxChamber = await created('chamber', {
  doctorId: rx.id,
  chamberType: 'ONLINE',
  days: week(Object.fromEntries(anyDay.map((d) => [d, [turn('09:00', '12:00', 9)]]))),
});
const T = (method, query = '', body, path = '') =>
  call(method, `/admin/prescription-template/${rx.id}${path}${query}`, { token: admin, body });
const upload = (query) =>
  call('POST', `/admin/prescription-template/${rx.id}/background${query}`, { token: admin, form: image() });
const inChamber = `?chamberId=${rxChamber.id}`;
let design;

await check('starts from the built-in design', async () => {
  design = status(await T('GET'), 200);
  assert.equal(design.source, 'default');
  assert.equal(design.templateId, null);
  assert.ok(design.layout.columns.length);
});
await check('every save is a new version', async () => {
  const layout = structuredClone(design.layout);
  layout.fields[0].x = 20;
  const one = status(await T('PUT', '', { layout, printBackground: true }), 200);
  layout.fields[0].x = 25;
  const two = status(await T('PUT', '', { layout, printBackground: false }), 200);
  assert.equal(two.source, 'doctor');
  assert.ok(two.templateId > one.templateId);
  assert.equal(two.layout.fields[0].x, 25);
  assert.equal(two.printBackground, false);
});
await check('keeps a private background', async () => {
  const row = status(await upload('?page=first'), 201);
  assert.match(row.backgroundUrl, /\?/);
  assert.equal((await fetch(row.backgroundUrl)).status, 200);
  assert.notEqual((await fetch(row.backgroundUrl.split('?')[0])).status, 200);
  assert.equal(row.layout.fields[0].x, 25);
});
await check('a chamber can have its own, and drop it again', async () => {
  assert.equal(status(await T('GET', inChamber), 200).source, 'doctor');
  const layout = structuredClone(design.layout);
  layout.page.size = 'A5';
  const own = status(await T('PUT', inChamber, { layout, printBackground: true }), 200);
  assert.equal(own.source, 'chamber');
  assert.ok(own.backgroundUrl, 'starts with the doctor background');
  assert.equal(status(await T('GET'), 200).layout.page.size, 'A4');
  status(await T('DELETE', inChamber), 204);
  assert.equal(status(await T('GET', inChamber), 200).source, 'doctor');
});
await check('refuses bad layouts, strangers and other chambers', async () => {
  const bad = (change) => {
    const layout = structuredClone(design.layout);
    change(layout);
    return T('PUT', '', { layout, printBackground: true });
  };
  status(await bad((l) => (l.fields[0].key = 'patient.secret')), 400);
  status(await bad((l) => (l.fields[0].x = 9000)), 400);
  status(await bad((l) => (l.fields[0].color = 'red')), 400);
  status(await bad((l) => (l.columns[0].extra = 1)), 400);
  status(await bad((l) => delete l.page), 400);
  const theirs = await created('chamber', { doctorId: other.id, chamberType: 'SELF', ...place, address: 'x' });
  status(await T('GET', `?chamberId=${theirs.id}`), 404);
  status(await call('GET', `/admin/prescription-template/${rx.id}`, { token: rxToken }), 403);
});
await check('stores typefaces and colours, and refuses unknown ones', async () => {
  const layout = structuredClone(design.layout);
  Object.assign(layout.columns[0], { font: 'serif', color: '#112233', headingColor: '#445566' });
  layout.fields[0].font = 'mono';
  const row = status(await T('PUT', inChamber, { layout, printBackground: true }), 200);
  assert.equal(row.layout.columns[0].headingColor, '#445566');
  assert.equal(row.layout.fields[0].font, 'mono');
  layout.columns[0].font = 'comic';
  status(await T('PUT', inChamber, { layout, printBackground: true }), 400);
  layout.columns[0].font = 'serif';
  layout.columns[0].headingColor = 'blue';
  status(await T('PUT', inChamber, { layout, printBackground: true }), 400);
  status(await T('DELETE', inChamber), 204);
});
await check('places and styles every section on its own', async () => {
  const layout = structuredClone(design.layout);
  const keys = layout.columns.flatMap((c) => c.sections.map((s) => s.key));
  layout.columns = keys.map((key, i) => ({
    x: 10,
    y: 60 + i * 15,
    w: 80,
    h: 20,
    fontSize: 10,
    sections: [{ key }],
  }));
  Object.assign(layout.columns[1].sections[0], {
    title: 'On examination',
    hideTitle: true,
    fontSize: 13,
    font: 'serif',
    color: '#112233',
    headingColor: '#445566',
  });
  const row = status(await T('PUT', inChamber, { layout, printBackground: true }), 200);
  assert.equal(row.layout.columns.length, keys.length);
  assert.equal(row.layout.columns[1].sections[0].fontSize, 13);
  assert.equal(row.layout.columns[1].sections[0].hideTitle, true);
  layout.columns[1].sections[0].fontSize = 200;
  status(await T('PUT', inChamber, { layout, printBackground: true }), 400);
  layout.columns[1].sections[0].fontSize = 10;
  layout.columns[1].sections[0].secret = 1;
  status(await T('PUT', inChamber, { layout, printBackground: true }), 400);
  status(await T('DELETE', inChamber), 204);
});
await check('copies a design, with or without the pad images', async () => {
  const target = await newDoctor('Dr. Copier');
  const copy = (body) =>
    call('POST', `/admin/prescription-template/${target.id}/copy`, { token: admin, body });
  const plain = status(await copy({ fromDoctorId: rx.id, withBackgrounds: false }), 200);
  assert.equal(plain.source, 'doctor');
  assert.equal(plain.layout.fields[0].x, 25);
  assert.equal(plain.backgroundUrl, null);
  const full = status(await copy({ fromDoctorId: rx.id, withBackgrounds: true }), 200);
  assert.ok(full.backgroundUrl);
  assert.equal(full.printBackground, false);
  // The source is left as it was.
  assert.equal(status(await T('GET'), 200).source, 'doctor');
  status(await copy({ fromDoctorId: 999999, withBackgrounds: false }), 404);
  status(await copy({ fromDoctorId: rx.id, fromChamberId: 999999, withBackgrounds: false }), 404);
  status(await copy({ withBackgrounds: false }), 400);
});
await check('a completed prescription keeps its version', async () => {
  const patient = await created('patient', { name: 'Rx Patient', mobile: mobile(), ...place, doctorIds: [rx.id] });
  const date = day(2);
  const write = async () => {
    const booked = await created('appointment', {
      patientId: patient.id,
      doctorId: rx.id,
      chamberId: rxChamber.id,
      turnId: rxChamber.days[weekdayOf(date)].turns[0].id,
      date,
    });
    const draft = status(await D('POST', `diagnosis/appointment/${booked.id}`, undefined, rxToken), 200);
    status(await D('PUT', `diagnosis/${draft.id}`, { items: [{ kind: 'ADVICE', text: 'Rest' }], medicines: [] }, rxToken), 200);
    return { booked, draft };
  };
  const { booked, draft } = await write();
  const current = status(await T('GET'), 200);
  assert.equal(draft.template.templateId, current.templateId);
  // A visit can only be completed on its day.
  await database.query('UPDATE appointment SET "appointmentDate" = $1 WHERE id = $2', [day(0), booked.id]);
  const done = status(await D('POST', `diagnosis/${draft.id}/complete`, undefined, rxToken), 200);
  assert.equal(done.template.templateId, current.templateId);

  const layout = structuredClone(current.layout);
  layout.fields[0].x = 40;
  const newer = status(await T('PUT', '', { layout, printBackground: true }), 200);
  const read = async (id) => status(await D('GET', `diagnosis/appointment/${id}`, undefined, rxToken), 200);
  assert.equal((await read(booked.id)).template.templateId, current.templateId);
  assert.equal((await read(booked.id)).template.layout.fields[0].x, 25);
  const next = await write();
  assert.equal((await read(next.booked.id)).template.templateId, newer.templateId);

  status(await T('DELETE'), 204);
  assert.equal(status(await T('GET'), 200).source, 'default');
  assert.equal((await read(booked.id)).template.layout.fields[0].x, 25);
  assert.ok((await read(booked.id)).template.backgroundUrl);
  assert.equal((await read(next.booked.id)).template.templateId, null);
});

section('Prescription input');
await check('refuses blank lines and names, and impossible dates', async () => {
  const patient = await created('patient', { name: 'Input Patient', mobile: mobile(), ...place, doctorIds: [rx.id] });
  const date = day(3);
  const booked = await created('appointment', {
    patientId: patient.id,
    doctorId: rx.id,
    chamberId: rxChamber.id,
    turnId: rxChamber.days[weekdayOf(date)].turns[0].id,
    date,
  });
  const draft = status(await D('POST', `diagnosis/appointment/${booked.id}`, undefined, rxToken), 200);
  const save = (items, medicines = []) => D('PUT', `diagnosis/${draft.id}`, { items, medicines }, rxToken);
  const history = (type, body) => D('POST', `diagnosis/${draft.id}/${type}`, body, rxToken);

  status(await save([{ kind: 'ADVICE', text: '   ' }]), 400, /empty/);
  status(await save([], [{ brandName: '   ' }]), 400, /empty/);
  const kept = status(await save([{ kind: 'ADVICE', text: '  Rest  ' }], [{ brandName: ' Napa ' }]), 200);
  assert.equal(kept.items[0].text, 'Rest');
  assert.equal(kept.medicines[0].brandName, 'Napa');
  status(await history('vitals', { pulseRate: '  ' }), 400, /at least one/);
  status(await history('past-illness', { illness: '  ' }), 400, /empty/);
  status(await D('POST', 'diagnosis/saved', { kind: 'ADVICE', text: '  ' }, rxToken), 400);
  for (const field of ['lmp', 'edd']) {
    for (const bad of ['2026-02-30', '2026-13-01', 'yesterday']) {
      status(await history('menstrual-history', { [field]: bad }), 400, /real date/);
    }
  }
  status(await history('menstrual-history', { lmp: '2028-02-29' }), 201);
});
await check('refuses a catalog medicine with blank names', async () => {
  status(await A('POST', 'medicine', { manufacturer: ' ', brandName: ' ', genericName: 'x', dosage: 'Tablet', dar: '1' }), 400, /empty/);
});

// ---------------------------------------------------- writing a prescription
const writer = await newDoctor('Dr. Writer');
const writerToken = await tokenOf('doctor', writer.mobile);
const writerChamber = await created('chamber', {
  doctorId: writer.id,
  chamberType: 'ONLINE',
  days: week(Object.fromEntries(anyDay.map((d) => [d, [turn('09:00', '15:00', 24)]]))),
});
const assistantMobile = mobile();
const assistant = await created('doctor-staff', {
  doctorId: writer.id,
  name: 'Writer Assistant',
  mobile: assistantMobile,
  password: PASSWORD,
});
let assistantToken = await tokenOf('doctor-staff', assistantMobile);
const strangerToken = await tokenOf('doctor', other.mobile);

const W = (method, path, body, token = writerToken) => D(method, path, body, token);
const newPatient = (name) =>
  created('patient', { name, mobile: mobile(), ...place, doctorIds: [writer.id] });
async function visit(patient, ahead = 2) {
  const date = day(ahead);
  return created('appointment', {
    patientId: patient.id,
    doctorId: writer.id,
    chamberId: writerChamber.id,
    turnId: writerChamber.days[weekdayOf(date)].turns[0].id,
    date,
  });
}
let moved = 0;
// A slot number of its own, so moved visits never collide.
const moveTo = (booked, offset) =>
  database.query(
    'UPDATE appointment SET "appointmentDate" = $1, "slotNumber" = $2 WHERE id = $3',
    [day(offset), 100 + ++moved, booked.id],
  );
const open = (booked, token) => W('POST', `diagnosis/appointment/${booked.id}`, undefined, token);
const read = async (booked) =>
  status(await W('GET', `diagnosis/appointment/${booked.id}`), 200);
const advice = { kind: 'ADVICE', text: 'Rest' };
const save = (draft, body = {}, token) =>
  W('PUT', `diagnosis/${draft.id}`, { items: [advice], medicines: [], ...body }, token);
const finish = (draft, token) => W('POST', `diagnosis/${draft.id}/complete`, undefined, token);
const addHistory = (draft, type, body, token) =>
  W('POST', `diagnosis/${draft.id}/${type}`, body, token);
const visitStatus = async (booked) =>
  status(await A('GET', `appointment/${booked.id}`), 200).status;
const mark = (booked, value) => W('PATCH', `appointment/${booked.id}/status`, { status: value });
const cancel = (booked) => W('POST', `appointment/${booked.id}/cancel`, {});

section('Prescription: opening and resuming a draft');
const regular = await newPatient('Regular Patient');
const firstVisit = await visit(regular);
let draft;
await check('cannot be read before it is opened', async () => {
  status(await W('GET', `diagnosis/appointment/${firstVisit.id}`), 404);
});
await check('opening at the same moment makes one draft', async () => {
  const results = await Promise.all([1, 2, 3, 4].map(() => open(firstVisit)));
  const rows = results.map((r) => status(r, 200));
  assert.equal(new Set(rows.map((r) => r.id)).size, 1);
  draft = rows[0];
  assert.equal(draft.status, 'DRAFT');
  assert.deepEqual([draft.items, draft.medicines], [[], []]);
});
await check('keeps everything, and opening again resumes it', async () => {
  status(
    await save(draft, {
      items: [
        { kind: 'CHIEF_COMPLAINT', text: 'Fever' },
        { kind: 'DIAGNOSIS', text: 'Viral fever' },
        { kind: 'LAB_TEST', text: 'CBC' },
        advice,
      ],
      medicines: [{ brandName: 'Napa', frequency: '1+0+1', duration: '5 days' }],
      followUpDay: 7,
      followUpComment: 'With the report',
      patientDetails: { fullName: 'Name For This Visit', gender: 'Male', age: 42, weight: 70.5, height: 170 },
    }),
    200,
  );
  const again = status(await open(firstVisit), 200);
  assert.equal(again.id, draft.id);
  assert.deepEqual(again.items.map((x) => x.text), ['Fever', 'Viral fever', 'CBC', 'Rest']);
  assert.equal(again.medicines[0].frequency, '1+0+1');
  assert.equal(again.followUpDay, 7);
  assert.equal(again.followUpComment, 'With the report');
  assert.equal(again.appointment.patientDetails.weight, 70.5);
});
await check("visit details do not change the patient's profile", async () => {
  assert.equal(status(await A('GET', `patient/${regular.id}`), 200).name, 'Regular Patient');
});
await check('what is saved replaces what was there', async () => {
  const row = status(await save(draft, { items: [advice], medicines: [], followUpDay: 7 }), 200);
  assert.equal(row.items.length, 1);
  assert.equal(row.medicines.length, 0);
  assert.equal(row.followUpComment, null);
});

section('Prescription: another doctor, staff and strangers');
await check("another doctor cannot open, read, write or finish it", async () => {
  status(await open(firstVisit, strangerToken), 404);
  status(await W('GET', `diagnosis/appointment/${firstVisit.id}`, undefined, strangerToken), 404);
  status(await save(draft, {}, strangerToken), 404);
  status(await finish(draft, strangerToken), 404);
  status(await W('GET', `diagnosis/${draft.id}/past`, undefined, strangerToken), 404);
  status(await addHistory(draft, 'vitals', { pulseRate: '80' }, strangerToken), 404);
  const row = status(await addHistory(draft, 'family-history', { history: 'Diabetes' }), 201);
  status(await W('DELETE', `diagnosis/${draft.id}/family-history/${row.id}`, undefined, strangerToken), 404);
  assert.equal((await read(firstVisit)).history.family.length, 1);
});
await check('staff can prepare the draft but not finish it', async () => {
  assert.equal(status(await open(firstVisit, assistantToken), 200).id, draft.id);
  status(await save(draft, { followUpDay: 7 }, assistantToken), 200);
  status(await addHistory(draft, 'vitals', { bloodPressure: '120/80' }, assistantToken), 201);
  status(await finish(draft, assistantToken), 403);
  assert.equal((await read(firstVisit)).status, 'DRAFT');
});
await check('admins and signed out callers are refused', async () => {
  status(await open(firstVisit, admin), 403);
  status(await call('POST', `/doctor/diagnosis/appointment/${firstVisit.id}`), 401);
});
await check('switched off staff lose the draft at once', async () => {
  status(await A('PATCH', `doctor-staff/${assistant.id}`, { isActive: false }), 200);
  status(await save(draft, {}, assistantToken), 401);
  status(await A('PATCH', `doctor-staff/${assistant.id}`, { isActive: true }), 200);
  // The old session stays ended.
  assistantToken = await tokenOf('doctor-staff', assistantMobile);
});

section('Prescription: limits');
await check('refuses patient details and follow-up outside the limits', async () => {
  const details = (change) => save(draft, { patientDetails: { fullName: 'P', ...change } });
  for (const change of [{ age: 151 }, { age: 4.5 }, { weight: 501 }, { height: 301 }, { gender: 'X' }]) {
    status(await details(change), 400);
  }
  for (const followUpDay of [0, 366]) status(await save(draft, { followUpDay }), 400);
  status(await save(draft, { followUpComment: 'x'.repeat(2001) }), 400);
});
await check('refuses too long or too many lines and medicines', async () => {
  status(await save(draft, { items: [{ kind: 'ADVICE', text: 'x'.repeat(501) }] }), 400);
  status(await save(draft, { items: Array(101).fill(advice) }), 400);
  status(await save(draft, { medicines: Array(51).fill({ brandName: 'Napa' }) }), 400);
  status(await save(draft, { medicines: [{ brandName: 'Ghost', medicineId: 999999 }] }), 400, /not found/);
  status(await addHistory(draft, 'menstrual-history', { gravida: 31 }), 400);
});
await check('a refused save leaves the draft as it was', async () => {
  const row = await read(firstVisit);
  assert.deepEqual([row.items.length, row.followUpDay], [1, 7]);
});

section('Prescription: history');
await check('adds and removes every kind', async () => {
  for (const [type, key, body] of [
    ['past-illness', 'pastIllness', { illness: 'Typhoid' }],
    ['drug-history', 'drug', { drug: 'Metformin' }],
    ['menstrual-history', 'menstrual', { lmp: '2026-11-01', gravida: 2, menstrualCycle: undefined }],
  ]) {
    const row = status(await addHistory(draft, type, body), 201);
    assert.equal((await read(firstVisit)).history[key].length, 1);
    status(await W('DELETE', `diagnosis/${draft.id}/${type}/${row.id}`), 204);
    assert.equal((await read(firstVisit)).history[key].length, 0);
    status(await W('DELETE', `diagnosis/${draft.id}/${type}/${row.id}`), 404);
  }
  status(await addHistory(draft, 'vitals', {}), 400, /at least one/);
});

section('Prescription: completing');
await check('refuses a future visit and changes nothing', async () => {
  status(await finish(draft), 409, /before its date/i);
  assert.equal((await read(firstVisit)).status, 'DRAFT');
  assert.equal(await visitStatus(firstVisit), 'CONFIRMED');
});
await check('refuses an empty one, even with history', async () => {
  const booked = await visit(regular, 3);
  const empty = status(await open(booked), 200);
  status(await addHistory(empty, 'vitals', { pulseRate: '72' }), 201);
  await moveTo(booked, 0);
  status(await finish(empty), 400, /first/);
  assert.equal(await visitStatus(booked), 'CONFIRMED');
});
await check('a failure half way leaves the visit and the draft unchanged', async () => {
  await moveTo(firstVisit, 0);
  // Fails on the last write of completion, after the visit has been updated.
  await database.query(`
    CREATE FUNCTION flow_fail() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF NEW.action = 'PRESCRIPTION_COMPLETE' THEN RAISE EXCEPTION 'forced by the flow test'; END IF;
      RETURN NEW;
    END $$;
    CREATE TRIGGER flow_fail BEFORE INSERT ON audit_log FOR EACH ROW EXECUTE FUNCTION flow_fail();
  `);
  try {
    console.log('        (the error the API logs next is forced on purpose)');
    status(await finish(draft), 500);
  } finally {
    await database.query('DROP TRIGGER flow_fail ON audit_log; DROP FUNCTION flow_fail();');
  }
  const row = await read(firstVisit);
  assert.deepEqual([row.status, row.completedAt, row.followUpDate], ['DRAFT', null, null]);
  assert.equal(await visitStatus(firstVisit), 'CONFIRMED');
});
await check('pressing complete twice at once completes once', async () => {
  const results = await Promise.all([finish(draft), finish(draft)]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
  const row = await read(firstVisit);
  assert.equal(row.status, 'COMPLETED');
  assert.ok(row.completedAt);
  assert.equal(row.followUpDate, day(7));
  assert.equal(await visitStatus(firstVisit), 'COMPLETED');
});
const pdf = (id, token) => W('POST', `diagnosis/${id}/pdf`, undefined, token);
const keyOf = (response) => new URL(status(response, 200).url).searchParams.get('key');
await check('has a private PDF, made once and then reused', async () => {
  const results = await Promise.all([pdf(draft.id), pdf(draft.id), pdf(draft.id, assistantToken)]);
  assert.equal(new Set(results.map(keyOf)).size, 1);
  assert.match(keyOf(results[0]), /^private\/prescription\/.+\.pdf$/);
  const { url } = results[0].data;
  const file = await fetch(url);
  assert.equal(file.headers.get('content-type'), 'application/pdf');
  assert.equal(Buffer.from(await file.arrayBuffer()).subarray(0, 4).toString(), '%PDF');
  assert.notEqual((await fetch(url.split('?')[0])).status, 200);
  assert.equal(keyOf(await pdf(draft.id)), keyOf(results[0]));
});
await check('gives the PDF to its doctor and staff only', async () => {
  status(await pdf(draft.id, strangerToken), 404);
  status(await pdf(draft.id, admin), 403);
  status(await call('POST', `/doctor/diagnosis/${draft.id}/pdf`), 401);
});
await check('a failed PDF leaves the prescription completed, and can be retried', async () => {
  const booked = await visit(await newPatient('Hard To Print'));
  const row = status(await open(booked), 200);
  status(await save(row, { patientDetails: { fullName: 'No PDF' } }), 200);
  status(await pdf(row.id), 409, /completed/);
  await moveTo(booked, 0);
  console.log('        (the warnings about this PDF are forced on purpose)');
  assert.equal(status(await finish(row), 200).status, 'COMPLETED');
  status(await pdf(row.id), 503, /could not be made/);
  await database.query('UPDATE appointment SET "patientDetails" = NULL WHERE id = $1', [booked.id]);
  assert.ok(keyOf(await pdf(row.id)));
});
await check('a completed one can never change', async () => {
  status(await save(draft), 409, /cannot be changed/);
  status(await finish(draft), 409);
  status(await addHistory(draft, 'vitals', { pulseRate: '90' }), 409);
  const [vitals] = (await read(firstVisit)).history.vitals;
  status(await W('DELETE', `diagnosis/${draft.id}/vitals/${vitals.id}`), 409);
  assert.equal(status(await open(firstVisit), 200).status, 'COMPLETED');
  status(await cancel(firstVisit), 409);
  status(await mark(firstVisit, 'NO_SHOW'), 409);
});
await check('a cancelled visit cannot be written, with or without a draft', async () => {
  const bare = await visit(await newPatient('Cancelled Early'));
  status(await cancel(bare), 200);
  status(await open(bare), 409, /cancelled or missed/);

  const booked = await visit(await newPatient('Cancelled Late'));
  const started = status(await open(booked), 200);
  status(await save(started), 200);
  const kept = status(await addHistory(started, 'vitals', { pulseRate: '70' }), 201);
  status(await cancel(booked), 200);
  status(await addHistory(started, 'vitals', { pulseRate: '80' }), 409, /cancelled or missed/);
  status(await W('DELETE', `diagnosis/${started.id}/vitals/${kept.id}`), 409, /cancelled or missed/);
  assert.equal((await read(booked)).history.vitals.length, 1);
  status(await save(started), 409, /cancelled or missed/);
  status(await finish(started), 409, /cancelled or missed/);
});
await check('a missed visit cannot be written', async () => {
  const bare = await visit(await newPatient('Missed'));
  await moveTo(bare, -1);
  status(await mark(bare, 'NO_SHOW'), 200);
  status(await open(bare), 409, /cancelled or missed/);

  const booked = await visit(await newPatient('Missed With Draft'));
  const started = status(await open(booked), 200);
  await moveTo(booked, -1);
  status(await mark(booked, 'NO_SHOW'), 200);
  status(await save(started), 409, /cancelled or missed/);
  status(await addHistory(started, 'vitals', { pulseRate: '80' }), 409, /cancelled or missed/);
});
await check('a visit already marked completed can still be written', async () => {
  const booked = await visit(await newPatient('Marked First'));
  await moveTo(booked, 0);
  status(await mark(booked, 'IN_PROGRESS'), 200);
  status(await mark(booked, 'COMPLETED'), 200);
  const row = status(await open(booked), 200);
  status(await save(row), 200);
  assert.equal(status(await finish(row), 200).status, 'COMPLETED');
});

section('Prescription: earlier records');
await check('shows what this doctor recorded before for the patient', async () => {
  const booked = await visit(regular, 4);
  const next = status(await open(booked), 200);
  const past = status(await W('GET', `diagnosis/${next.id}/past`), 200);
  assert.equal(past.family.length, 1);
  assert.ok(past.vitals.length >= 1);
  // The unfinished visit of the same patient is not an earlier prescription.
  assert.deepEqual(past.prescriptions.map((p) => p.appointmentId), [firstVisit.id]);
  const stranger = await visit(await newPatient('Nothing Before'));
  const fresh = status(await open(stranger), 200);
  const nothing = status(await W('GET', `diagnosis/${fresh.id}/past`), 200);
  assert.ok(Object.values(nothing).every((list) => list.length === 0));
});

section('Prescription: saved lists and the catalog');
await check('a saved line is kept once and shared with staff only', async () => {
  const line = { kind: 'ADVICE', text: 'Drink water' };
  const one = status(await W('POST', 'diagnosis/saved', line), 201);
  const two = status(await W('POST', 'diagnosis/saved', line, assistantToken), 201);
  assert.equal(two.id, one.id);
  const theirs = status(await W('GET', 'diagnosis/saved?kind=ADVICE', undefined, strangerToken), 200);
  assert.equal(theirs.length, 0);
  status(await W('DELETE', `diagnosis/saved/${one.id}`, undefined, strangerToken), 404);
  status(await W('DELETE', `diagnosis/saved/${one.id}`), 204);
});
await check('a saved medicine is updated, not repeated', async () => {
  const medicine = { brandName: 'Napa', frequency: '1+0+1' };
  const one = status(await W('POST', 'medicine/saved', medicine), 201);
  const two = status(await W('POST', 'medicine/saved', { ...medicine, frequency: '1+1+1' }), 201);
  assert.equal(two.id, one.id);
  assert.equal(status(await W('GET', 'medicine/saved'), 200).length, 1);
  status(await W('DELETE', `medicine/saved/${one.id}`, undefined, strangerToken), 404);
});
await check('search, switching off and renaming a catalog medicine', async () => {
  const entry = {
    manufacturer: 'Flow Pharma',
    brandName: 'Flowcet',
    genericName: 'Flowmol',
    dosage: 'Tablet',
    dar: '500',
  };
  const medicine = await created('medicine', entry);
  status(await A('POST', 'medicine', entry), 409);
  status(await W('POST', 'medicine', entry), 404);
  status(await call('POST', '/admin/medicine', { token: writerToken, body: entry }), 403);
  const find = async (text) => status(await W('GET', `medicine?search=${text}`), 200);
  assert.equal((await find('F')).length, 0);
  assert.equal((await find('flowmol'))[0].id, medicine.id);

  const booked = await visit(await newPatient('Catalog'));
  const row = status(await open(booked), 200);
  status(await save(row, { medicines: [{ medicineId: medicine.id, brandName: 'Flowcet' }] }), 200);
  status(await A('PATCH', `medicine/${medicine.id}`, { brandName: 'Renamed', isActive: false }), 200);
  assert.equal((await find('flowmol')).length, 0);
  assert.equal((await read(booked)).medicines[0].brandName, 'Flowcet');

  const good = { ...entry, brandName: 'Flowrin' };
  const result = status(await A('POST', 'medicine/import', { items: [good, good, { brandName: 'Bad' }] }), 200);
  assert.deepEqual([result.created, result.skipped], [1, 1]);
  assert.equal(result.errors[0].index, 2);
});

// ---------------------------------------------------------- rescheduling
section('Rescheduling');
const mover = await newDoctor('Dr. Mover');
const moverToken = await tokenOf('doctor', mover.mobile);
const everyDay = (start, end) =>
  week(Object.fromEntries(anyDay.map((d) => [d, [turn(start, end, 3)]])));
const morning = await created('chamber', { doctorId: mover.id, chamberType: 'ONLINE', fee: 500, days: everyDay('09:00', '10:00') });
const evening = await created('chamber', { doctorId: mover.id, chamberType: 'SELF', ...place, address: 'x', name: 'Evening', fee: 800, days: everyDay('18:00', '19:00') });
const helperMobile = mobile();
await created('doctor-staff', { doctorId: mover.id, name: 'Mover Staff', mobile: helperMobile, password: PASSWORD });
const helperToken = await tokenOf('doctor-staff', helperMobile);

const at = (chamber, ahead, slotNumber) => ({
  chamberId: chamber.id,
  turnId: chamber.days[weekdayOf(day(ahead))].turns[0].id,
  date: day(ahead),
  ...(slotNumber ? { slotNumber } : {}),
});
const moverPatient = (name) =>
  created('patient', { name, mobile: mobile(), ...place, doctorIds: [mover.id] });
const bookFor = async (patient, chamber, ahead, slotNumber) =>
  created('appointment', { patientId: patient.id, doctorId: mover.id, ...at(chamber, ahead, slotNumber) });
const move = (booked, body, token = moverToken) =>
  D('POST', `appointment/${booked.id}/reschedule`, body, token);

const anna = await moverPatient('Anna');
const bela = await moverPatient('Bela');
const first_ = await bookFor(anna, morning, 2, 1);
const second_ = await bookFor(bela, morning, 2, 2);

await check('moves the same appointment, keeping its fee, and says so in the history', async () => {
  const row = status(await move(first_, { ...at(morning, 3, 2), reason: 'Asked to' }), 200);
  assert.equal(row.id, first_.id);
  assert.deepEqual([row.status, row.appointmentDate, row.slotNumber, row.fee], ['CONFIRMED', day(3), 2, 500]);
  assert.equal(row.slotStartTime, '09:15:00');
  assert.equal(row.statusLog.at(-1).reason, `Moved from ${day(2)} 09:00: Asked to`);
});
await check('frees the old serial', async () => {
  const other = await moverPatient('Chaya');
  const booked = await bookFor(other, morning, 2, 1);
  status(await D('POST', `appointment/${booked.id}/cancel`, {}, moverToken), 200);
});
await check('takes the fee of another chamber, from admin and staff too', async () => {
  const row = status(await A('POST', `appointment/${first_.id}/reschedule`, at(evening, 3)), 200);
  assert.deepEqual([row.fee, row.chamber.id, row.slotNumber], [800, evening.id, 1]);
  const back = status(await move(first_, at(morning, 4), helperToken), 200);
  assert.equal(back.fee, 500);
  assert.equal(back.statusLog.at(-1).actorType, 'DOCTOR_STAFF');
});
await check('keeps the booking rules', async () => {
  status(await move(first_, at(morning, 4, 1)), 400, /different/);
  status(await move(first_, at(morning, 2, 2)), 409, /already booked/i);
  status(await move(first_, at(morning, -1)), 400, /past/i);
  status(await move(first_, at(morning, 90)), 400, /advance booking/i);
  status(await move(first_, at(morning, 2, 99)), 400, /between 1 and/);
  status(await move(first_, { ...at(morning, 5), patientId: bela.id }), 400);
  const off = status(await D('POST', 'schedule/off-dates', { date: day(6) }, moverToken), 201);
  status(await move(first_, at(morning, 6)), 400, /off/i);
  status(await D('DELETE', `schedule/off-dates/${off.id}`, undefined, moverToken), 204);
  const twice = await bookFor(anna, morning, 5);
  status(await move(first_, at(morning, 5)), 409, /already has an appointment/);
  status(await D('POST', `appointment/${twice.id}/cancel`, {}, moverToken), 200);
  assert.equal(status(await A('GET', `appointment/${first_.id}`), 200).appointmentDate, day(4));
});
await check('may change only the serial within a turn', async () => {
  assert.equal(status(await move(first_, at(morning, 4, 3)), 200).slotNumber, 3);
});
await check("another doctor cannot move it, see its serials or move it to their chamber", async () => {
  status(await move(first_, at(morning, 5), strangerToken), 404);
  status(await D('GET', `appointment/slots?turnId=${at(morning, 4).turnId}&date=${day(4)}`, undefined, strangerToken), 404);
  const own_ = status(await D('GET', `appointment/slots?turnId=${at(morning, 4).turnId}&date=${day(4)}`, undefined, helperToken), 200);
  assert.equal(own_.slots[2].status, 'BOOKED');
  const theirs = await created('chamber', { doctorId: (await newDoctor('Dr. Elsewhere')).id, chamberType: 'ONLINE', days: everyDay('09:00', '10:00') });
  status(await move(first_, at(theirs, 5)), 404);
});
await check('two moved to one serial at once: only one gets it', async () => {
  const results = await Promise.all([move(first_, at(morning, 7, 1)), move(second_, at(morning, 7, 1))]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
});
await check('takes a started prescription with it', async () => {
  const booked = await bookFor(await moverPatient('Dina'), morning, 8);
  const draft = status(await D('POST', `diagnosis/appointment/${booked.id}`, undefined, moverToken), 200);
  status(await move(booked, at(evening, 9)), 200);
  const again = status(await D('GET', `diagnosis/appointment/${booked.id}`, undefined, moverToken), 200);
  assert.equal(again.id, draft.id);
  assert.equal(again.appointment.appointmentDate, day(9));
});
await check('only a scheduled appointment moves', async () => {
  status(await D('POST', `appointment/${second_.id}/cancel`, {}, moverToken), 200);
  status(await move(second_, at(morning, 10)), 409, /not started/);
  status(await move(firstVisit, at(morning, 10), writerToken), 409, /not started/);
});

await database.end();
console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) {
  console.log(failures.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}
