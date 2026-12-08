// Corner cases of booking, rescheduling, closing a visit and the schedule
// around them, including requests that arrive at the same moment. Ends by
// checking that the database holds nothing impossible. Run with
// `npm run test:flows`; run-flows.mjs gives it a throwaway database.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { Client } = createRequire(import.meta.url)('pg');
const database = new Client({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD || undefined,
  database: process.env.DB_NAME,
});
await database.connect();
const sql = async (text, values) => (await database.query(text, values)).rows;

const API = process.env.API_URL;
if (!API) throw new Error('Run with: npm run test:flows');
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
    console.log(`  FAIL  ${label}\n        ${error.message.split('\n').slice(0, 6).join('\n        ')}`);
  }
}

// Each request poses as its own client, so the rate limits stay on.
let client = 0;
async function call(method, path, token, body) {
  client++;
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      'x-forwarded-for': `11.${(client >> 16) & 255}.${(client >> 8) & 255}.${client & 255}`,
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body && JSON.stringify(body),
  });
  return { status: response.status, data: await response.json().catch(() => null) };
}
const status = (response, expected, pattern) => {
  const text = JSON.stringify(response.data?.message ?? response.data);
  assert.equal(response.status, expected, `got ${response.status}: ${text}`);
  if (pattern) assert.match(text, pattern);
  return response.data;
};
const codes = (results) => results.map((r) => r.status).sort();

const login = async (role, identifier, password = PASSWORD) =>
  status(await call('POST', `/auth/${role}/login`, null, { identifier, password }), 200).accessToken;
const admin = await login('admin', process.env.SEED_ADMIN_MOBILE, process.env.SEED_ADMIN_PASSWORD);
const A = (method, path, body) => call(method, `/admin/${path}`, admin, body);
const D = (method, path, token, body) => call(method, `/doctor/${path}`, token, body);
const created = async (path, body) => status(await A('POST', path, body), 201);

const dhaka = (options) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', ...options });
const day = (n) => dhaka().format(Date.now() + n * 864e5);
const nowMinutes = () => {
  const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .format(new Date())
    .split(':')
    .map(Number);
  return h * 60 + m;
};
const minutesOf = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const weekdayOf = (date) => (new Date(`${date}T00:00:00Z`).getUTCDay() + 1) % 7;
const WEEK = [0, 1, 2, 3, 4, 5, 6];
const turn = (startTime, endTime, maxPatients, slotDurationMinutes = 15) => ({
  startTime,
  endTime,
  maxPatients,
  slotDurationMinutes,
});
const everyDay = (...turns) => WEEK.map((weekday) => ({ weekday, isOff: false, turns }));

let sequence = 0;
const mobile = () => `0198${String(++sequence).padStart(7, '0')}`;

const division = await created('geo/division', { name: 'Bookland' });
const district = await created('geo/district', { name: 'Book District', divisionId: division.id });
const place = { divisionId: division.id, districtId: district.id };

async function newDoctor(extra = {}) {
  const number = mobile();
  const doctor = await created('doctor', { name: `Dr. Book ${number.slice(-4)}`, mobile: number, password: PASSWORD, status: 'APPROVED', fee: 500, ...extra });
  return { ...doctor, mobile: number, token: extra.status ? null : await login('doctor', number) };
}
const newPatient = (...doctors) =>
  created('patient', { name: 'Book Patient', mobile: mobile(), ...place, doctorIds: doctors.map((d) => d.id) });
const patients = async (n, doctor) => {
  const rows = [];
  for (let i = 0; i < n; i++) rows.push(await newPatient(doctor));
  return rows;
};
const chamberOf = (doctor, body) => created('chamber', { doctorId: doctor.id, chamberType: 'ONLINE', ...body });
const own = (doctor, name, start, end, max, extra = {}) =>
  created('chamber', { doctorId: doctor.id, chamberType: 'SELF', ...place, address: 'x', name, days: everyDay(turn(start, end, max)), ...extra });

const turnOn = (chamber, date, index = 0) => chamber.days[weekdayOf(date)].turns.filter((t) => t.isActive)[index].id;
const body = (patient, doctor, chamber, ahead, extra = {}) => ({
  patientId: patient.id,
  doctorId: doctor.id,
  chamberId: chamber.id,
  turnId: turnOn(chamber, day(ahead)),
  date: day(ahead),
  ...extra,
});
const book = (...args) => A('POST', 'appointment', body(...args));
const booked = async (...args) => status(await book(...args), 201);
const moveBody = (chamber, ahead, extra = {}) => ({
  chamberId: chamber.id,
  turnId: turnOn(chamber, day(ahead)),
  date: day(ahead),
  ...extra,
});
const move = (a, to) => A('POST', `appointment/${a.id}/reschedule`, to);
const cancel = (a, reason) => A('POST', `appointment/${a.id}/cancel`, reason === undefined ? {} : { reason });
const mark = (a, value) => A('PATCH', `appointment/${a.id}/status`, { status: value });
const read = async (a) => status(await A('GET', `appointment/${a.id}`), 200);
const availability = async (doctor, chamber, from, to = from) =>
  status(await A('GET', `appointment/availability?doctorId=${doctor.id}&chamberId=${chamber.id}&from=${day(from)}&to=${day(to)}`), 200).days;

// ================================================================ input
section('Booking input');
const doc = await newDoctor();
const room = await own(doc, 'Room', '09:00', '10:00', 4);
const pat = await newPatient(doc);
const good = body(pat, doc, room, 3);
await check('refuses missing and unknown fields', async () => {
  for (const field of ['patientId', 'doctorId', 'chamberId', 'turnId', 'date']) {
    const { [field]: _, ...rest } = good;
    status(await A('POST', 'appointment', rest), 400);
  }
  status(await A('POST', 'appointment', { ...good, fee: 1 }), 400);
  status(await A('POST', 'appointment', { ...good, status: 'COMPLETED' }), 400);
});
await check('refuses values that are not what they claim', async () => {
  for (const wrong of [
    { patientId: 0 }, { patientId: -1 }, { patientId: 1.5 }, { patientId: 'abc' },
    { turnId: null }, { slotNumber: 0 }, { slotNumber: 2.5 }, { slotNumber: 99 },
    { date: '2026-02-30' }, { date: '2026-13-01' }, { date: 'tomorrow' }, { date: '' },
    { date: `${day(3)}T00:00:00Z` },
  ]) {
    const r = await A('POST', 'appointment', { ...good, ...wrong });
    assert.equal(r.status, 400, `${JSON.stringify(wrong)} -> ${r.status}`);
  }
});
await check('answers a clear error for ids that do not exist', async () => {
  for (const wrong of [{ patientId: 999999 }, { doctorId: 999999 }, { chamberId: 999999 }, { turnId: 999999 }, { patientId: 99999999999 }]) {
    const r = await A('POST', 'appointment', { ...good, ...wrong });
    assert.ok([400, 404].includes(r.status), `${JSON.stringify(wrong)} -> ${r.status} ${JSON.stringify(r.data)}`);
  }
  for (const id of ['999999', 'abc', '99999999999']) {
    const r = await A('GET', `appointment/${id}`);
    assert.ok([400, 404].includes(r.status), `GET ${id} -> ${r.status}`);
  }
});
await check("refuses a turn, chamber or patient that is someone else's", async () => {
  const other = await newDoctor();
  const theirs = await own(other, 'Theirs', '09:00', '10:00', 4);
  status(await A('POST', 'appointment', { ...good, chamberId: theirs.id, turnId: turnOn(theirs, day(3)) }), 404);
  status(await A('POST', 'appointment', { ...good, turnId: turnOn(theirs, day(3)) }), 400, /does not belong/);
  status(await A('POST', 'appointment', { ...good, patientId: (await newPatient(other)).id }), 400, /not linked/);
  status(await A('POST', 'appointment', { ...good, turnId: turnOn(room, day(4)) }), 400, /weekday/);
  status(await D('POST', 'appointment', doc.token, { ...good }), 400);
  const { doctorId: _, ...mine } = good;
  status(await D('POST', 'appointment', other.token, mine), 404);
});
await check('refuses signed out callers and the wrong kind of account', async () => {
  status(await call('POST', '/admin/appointment', null, good), 401);
  status(await call('POST', '/admin/appointment', doc.token, good), 403);
  status(await call('GET', '/doctor/appointment', admin), 403);
});

// ======================================================== doctor and staff
section('Doctor and staff booking');
await check('doctor and staff book their own patients, and history says who', async () => {
  const doctor = await newDoctor();
  const spot = await chamberOf(doctor, { days: everyDay(turn('09:00', '12:00', 9)) });
  const [p, q, stranger] = [await newPatient(doctor), await newPatient(doctor), await newPatient(doc)];
  const number = mobile();
  await created('doctor-staff', { doctorId: doctor.id, name: 'Booker', mobile: number, password: PASSWORD });
  const staff = await login('doctor-staff', number);
  const mine = (patient) => {
    const { doctorId: _, ...rest } = body(patient, doctor, spot, 3);
    return rest;
  };
  const one = status(await D('POST', 'appointment', doctor.token, mine(p)), 201);
  const two = status(await D('POST', 'appointment', staff, mine(q)), 201);
  assert.deepEqual([one.slotNumber, one.bookedByType, two.slotNumber, two.bookedByType], [1, 'DOCTOR', 2, 'DOCTOR_STAFF']);
  status(await D('POST', 'appointment', doctor.token, mine(p)), 409, /already has an appointment/);
  status(await D('POST', 'appointment', staff, mine(stranger)), 400, /not linked/);
  const listed = status(await D('GET', 'patient', staff), 200).items.map((x) => x.id).sort();
  assert.deepEqual(listed, [p.id, q.id].sort());
  const chambers = status(await D('GET', 'chamber/options', staff), 200).map((c) => c.id);
  assert.deepEqual(chambers, [spot.id]);

  // Another doctor sees none of it.
  const other = await newDoctor();
  status(await D('GET', `appointment/${one.id}`, other.token), 404);
  status(await D('POST', `appointment/${one.id}/cancel`, other.token, {}), 404);
  assert.equal(status(await D('GET', 'appointment', other.token), 200).meta.total, 0);
  assert.equal(status(await D('GET', 'appointment', staff), 200).meta.total, 2);
});

// ================================================================ dates
section('Booking window and dates');
const near = await own(doc, 'Near', '11:00', '12:00', 4, { advanceBookingDays: 3 });
await check('allows the last day of the window and refuses the next', async () => {
  await booked(pat, doc, near, 3);
  status(await book(pat, doc, near, 4), 400, /3 day/);
  const days = await availability(doc, near, 3, 4);
  assert.deepEqual(days.map((d) => [d.isOpen, d.closedReason]), [[true, null], [false, 'OUT_OF_WINDOW']]);
});
await check('refuses yesterday', async () => {
  status(await book(await newPatient(doc), doc, near, -1), 400, /past/i);
  assert.equal((await availability(doc, near, -1))[0].closedReason, 'PAST');
});
await check('limits the availability range', async () => {
  const base = `appointment/availability?doctorId=${doc.id}&chamberId=${room.id}`;
  status(await A('GET', `${base}&from=${day(0)}&to=${day(30)}`), 200);
  status(await A('GET', `${base}&from=${day(0)}&to=${day(31)}`), 400);
  status(await A('GET', `${base}&from=${day(5)}&to=${day(4)}`), 400);
  status(await A('GET', `${base}&from=2026-02-30&to=2026-03-02`), 400);
  status(await A('GET', `appointment/slots?turnId=${turnOn(room, day(3))}&date=${day(4)}`), 400, /weekday/);
  status(await A('GET', `appointment/slots?turnId=999999&date=${day(4)}`), 404);
});
await check('a weekly closed day and a switched off chamber cannot be booked', async () => {
  const closed = await own(doc, 'Closing', '13:00', '14:00', 4);
  const date = day(3);
  const kept = turnOn(closed, date);
  const days = everyDay(turn('13:00', '14:00', 4)).map((d) =>
    d.weekday === weekdayOf(date)
      ? { ...d, isOff: true, turns: [] }
      : { ...d, turns: [{ ...d.turns[0], id: closed.days[d.weekday].turns[0].id }] },
  );
  status(await A('PUT', `chamber/${closed.id}/schedule`, { days }), 200);
  const gone = await A('POST', 'appointment', { ...body(pat, doc, room, 3), chamberId: closed.id, turnId: kept });
  assert.ok([400, 404].includes(gone.status), `${gone.status}`);
  assert.equal((await availability(doc, closed, 3))[0].closedReason, 'CHAMBER_OFF');
  status(await A('PATCH', `chamber/${closed.id}`, { isActive: false }), 200);
  status(await A('POST', 'appointment', { ...body(pat, doc, closed, 4) }), 400, /closed/i);
});

// ================================================================ today
section('Booking for today');
const early = await newDoctor();
// Ten minute serials all day, so some have passed and some are ahead.
const allDay = await chamberOf(early, { days: everyDay(turn('00:00', '23:50', 143, 10)) });
const [t1, t2, t3] = await patients(3, early);
const aheadToday = nowMinutes() < 23 * 60 + 20;
await check('refuses a serial whose time has passed', async () => {
  status(await book(t1, early, allDay, 0, { slotNumber: 1 }), 400, /already started/);
});
await check('gives the first serial that is still ahead', async () => {
  if (!aheadToday) return console.log('        (skipped: too close to midnight)');
  const row = await booked(t1, early, allDay, 0);
  assert.ok(minutesOf(row.slotStartTime) > nowMinutes() - 1, row.slotStartTime);
  assert.ok(minutesOf(row.slotStartTime) <= nowMinutes() + 11, row.slotStartTime);
});
await check('today can be started and completed but not marked no-show before its time', async () => {
  if (!aheadToday) return console.log('        (skipped: too close to midnight)');
  const row = await booked(t2, early, allDay, 0, { slotNumber: 143 });
  status(await mark(row, 'NO_SHOW'), 409, /before the slot/i);
  status(await mark(row, 'COMPLETED'), 409, /start the/i);
  status(await mark(row, 'IN_PROGRESS'), 200);
  status(await mark(row, 'COMPLETED'), 200);
});
await check('free places that have passed are not offered as free', async () => {
  const [today] = await availability(early, allDay, 0);
  const { slots } = status(await A('GET', `appointment/slots?turnId=${turnOn(allDay, day(0))}&date=${day(0)}`), 200);
  const free = slots.filter((s) => s.status === 'FREE').length;
  assert.equal(today.turns[0].remaining, free, `availability says ${today.turns[0].remaining} free, ${free} can really be booked`);
});
await check('a turn that is over today is not offered at all', async () => {
  const doctor = await newDoctor();
  const gone = await chamberOf(doctor, { days: everyDay(turn('00:00', '00:30', 2)) });
  const [today] = await availability(doctor, gone, 0);
  assert.equal(today.turns[0].remaining, 0, `says ${today.turns[0].remaining} free for a turn that ended`);
  status(await book(await newPatient(doctor), doctor, gone, 0), 400);
  void t3;
});

// ================================================================ capacity
section('Capacity and serials');
await check('fills a turn, refuses one more, and refills the gap', async () => {
  const doctor = await newDoctor();
  const small = await chamberOf(doctor, { days: everyDay(turn('09:00', '12:00', 3, 20)) });
  const people = await patients(5, doctor);
  const rows = [];
  for (const p of people.slice(0, 3)) rows.push(await booked(p, doctor, small, 3));
  assert.deepEqual(rows.map((r) => [r.slotNumber, r.slotStartTime.slice(0, 5)]), [[1, '09:00'], [2, '09:20'], [3, '09:40']]);
  status(await book(people[3], doctor, small, 3), 409, /No free slot/);
  assert.equal((await availability(doctor, small, 3))[0].turns[0].remaining, 0);
  status(await cancel(rows[1]), 200);
  assert.equal((await booked(people[3], doctor, small, 3)).slotNumber, 2);
  status(await book(people[4], doctor, small, 3, { slotNumber: 4 }), 400, /between 1 and 3/);
});
await check('twenty people at once get exactly the five places', async () => {
  const doctor = await newDoctor();
  const five = await chamberOf(doctor, { days: everyDay(turn('09:00', '12:00', 5)) });
  const people = await patients(20, doctor);
  const results = await Promise.all(people.map((p) => book(p, doctor, five, 3)));
  assert.equal(results.filter((r) => r.status === 201).length, 5);
  assert.equal(results.filter((r) => r.status === 409).length, 15, JSON.stringify(codes(results)));
  assert.deepEqual(results.filter((r) => r.status === 201).map((r) => r.data.slotNumber).sort(), [1, 2, 3, 4, 5]);
});
await check('one patient pressing Book many times gets one booking', async () => {
  const doctor = await newDoctor();
  const place_ = await chamberOf(doctor, { days: everyDay(turn('09:00', '12:00', 9)) });
  const p = await newPatient(doctor);
  const results = await Promise.all([1, 2, 3, 4, 5, 6].map(() => book(p, doctor, place_, 3)));
  assert.deepEqual(codes(results), [201, 409, 409, 409, 409, 409]);
});

// ================================================================ statuses
section('Closing a visit');
const closer = await newDoctor();
const closing = await chamberOf(closer, { days: everyDay(turn('09:00', '12:00', 12)) });
await check('refuses unknown statuses and long reasons', async () => {
  const row = await booked(await newPatient(closer), closer, closing, 3);
  for (const value of ['PENDING', 'SCHEDULED', 'CANCELLED', 'done', '', null]) status(await mark(row, value), 400);
  status(await cancel(row, 'x'.repeat(256)), 400);
  status(await cancel(row, 5), 400);
  status(await mark(row, 'IN_PROGRESS'), 409, /before its date/);
  status(await mark(row, 'COMPLETED'), 409, /start the/i);
  status(await mark(row, 'NO_SHOW'), 409, /before the slot/);
  assert.equal((await read(row)).status, 'CONFIRMED');
  status(await cancel(row, 'x'.repeat(255)), 200);
});
await check('a closed appointment refuses every further change', async () => {
  const row = await booked(await newPatient(closer), closer, closing, 3);
  status(await cancel(row), 200);
  status(await cancel(row), 409);
  status(await mark(row, 'COMPLETED'), 409);
  status(await mark(row, 'NO_SHOW'), 409);
  status(await move(row, moveBody(closing, 4)), 409);
  assert.equal((await read(row)).statusLog.length, 2);
});
await check('cancel pressed many times cancels once', async () => {
  const row = await booked(await newPatient(closer), closer, closing, 3);
  const results = await Promise.all([1, 2, 3, 4, 5].map(() => cancel(row)));
  assert.deepEqual(codes(results), [200, 409, 409, 409, 409]);
});
await check('starting and cancelling at once: one wins', async () => {
  const row = await booked(await newPatient(closer), closer, closing, 3);
  await sql('UPDATE appointment SET "appointmentDate" = $1, "slotNumber" = 901 WHERE id = $2', [day(-1), row.id]);
  const results = await Promise.all([mark(row, 'IN_PROGRESS'), cancel(row), mark(row, 'NO_SHOW')]);
  assert.deepEqual(codes(results), [200, 409, 409]);
  // Put it back on a real serial for the final consistency check.
  await sql('DELETE FROM appointment_status_log WHERE "appointmentId" = $1', [row.id]);
  await sql('DELETE FROM appointment WHERE id = $1', [row.id]);
});
await check('a consultation goes through start, hold, resume and complete', async () => {
  const row = await booked(await newPatient(closer), closer, closing, 3);
  await sql('UPDATE appointment SET "appointmentDate" = $1, "slotNumber" = 902 WHERE id = $2', [day(-1), row.id]);
  assert.equal((await read(row)).status, 'CONFIRMED');
  status(await mark(row, 'CONFIRMED'), 409, /already confirmed/);
  status(await mark(row, 'ON_HOLD'), 409);
  status(await mark(row, 'IN_PROGRESS'), 200);
  status(await cancel(row), 409, /has started/);
  status(await mark(row, 'NO_SHOW'), 409);
  status(await move(row, moveBody(closing, 4)), 409, /not started/);
  status(await mark(row, 'ON_HOLD'), 200);
  status(await mark(row, 'ON_HOLD'), 409);
  status(await cancel(row), 409, /has started/);
  status(await mark(row, 'IN_PROGRESS'), 200);
  status(await mark(row, 'COMPLETED'), 200);
  status(await mark(row, 'IN_PROGRESS'), 409, /already completed/);
  const moves = (await read(row)).statusLog.map((l) => `${l.fromStatus}>${l.toStatus}`).sort();
  assert.deepEqual(moves, [
    'CONFIRMED>IN_PROGRESS',
    'IN_PROGRESS>COMPLETED',
    'IN_PROGRESS>ON_HOLD',
    'ON_HOLD>IN_PROGRESS',
    'null>CONFIRMED',
  ]);
  await sql('DELETE FROM appointment_status_log WHERE "appointmentId" = $1', [row.id]);
  await sql('DELETE FROM appointment WHERE id = $1', [row.id]);
});

// ================================================================ reschedule
section('Rescheduling corners');
const re = await newDoctor();
const home = await chamberOf(re, { fee: 400, days: everyDay(turn('09:00', '10:00', 4)) });
await check('refuses bad input and extra fields', async () => {
  const row = await booked(await newPatient(re), re, home, 3);
  const to = moveBody(home, 4);
  for (const field of ['chamberId', 'turnId', 'date']) {
    const { [field]: _, ...rest } = to;
    status(await move(row, rest), 400);
  }
  for (const wrong of [{ doctorId: re.id }, { fee: 0 }, { status: 'COMPLETED' }, { slotNumber: 0 }, { reason: 'x'.repeat(201) }, { date: '2026-02-30' }]) {
    status(await move(row, { ...to, ...wrong }), 400);
  }
  status(await move({ id: 999999 }, to), 404);
  status(await move(row, { ...to, turnId: 999999 }), 404);
  status(await move(row, { ...to, turnId: turnOn(home, day(5)) }), 400, /weekday/);
  assert.equal((await read(row)).statusLog.length, 1, 'nothing was written');
});
await check('refuses moving into a full turn', async () => {
  const doctor = await newDoctor();
  const one = await chamberOf(doctor, { days: everyDay(turn('09:00', '10:00', 1)) });
  const [p, q] = await patients(2, doctor);
  await booked(p, doctor, one, 4);
  const row = await booked(q, doctor, one, 5);
  status(await move(row, moveBody(one, 4)), 409, /No free slot/);
});
await check('the same appointment moved twice at once ends in one place', async () => {
  const row = await booked(await newPatient(re), re, home, 6);
  const results = await Promise.all([move(row, moveBody(home, 7)), move(row, moveBody(home, 8))]);
  assert.ok(results.some((r) => r.status === 200));
  const now = await read(row);
  assert.ok([day(7), day(8)].includes(now.appointmentDate));
});
await check('moving and cancelling at once leaves one consistent result', async () => {
  for (let i = 0; i < 6; i++) {
    const row = await booked(await newPatient(re), re, home, 9);
    const [moved, cancelled] = await Promise.all([move(row, moveBody(home, 10)), cancel(row)]);
    status(cancelled, 200);
    assert.ok([200, 409].includes(moved.status), `${moved.status} ${JSON.stringify(moved.data)}`);
    assert.equal((await read(row)).status, 'CANCELLED');
  }
});
await check('a move and a new booking cannot take the same serial', async () => {
  for (let i = 0; i < 4; i++) {
    const [p, q] = await patients(2, re);
    const row = await booked(p, re, home, 11 + i, { slotNumber: 1 });
    const results = await Promise.all([move(row, moveBody(home, 20 + i, { slotNumber: 2 })), book(q, re, home, 20 + i, { slotNumber: 2 })]);
    assert.equal(results.filter((r) => r.status < 300).length, 1, JSON.stringify(codes(results)));
    assert.equal(results.filter((r) => r.status === 409).length, 1, JSON.stringify(codes(results)));
  }
});
await check('two appointments swapping places at once cannot jam the server', async () => {
  const [p, q] = await patients(2, re);
  const a = await booked(p, re, home, 25, { slotNumber: 1 });
  const b = await booked(q, re, home, 26, { slotNumber: 1 });
  const results = await Promise.all([
    move(a, moveBody(home, 26, { slotNumber: 2 })),
    move(b, moveBody(home, 25, { slotNumber: 2 })),
  ]);
  assert.deepEqual(codes(results), [200, 200], JSON.stringify(results.map((r) => r.data?.message)));
});

// ================================================================ days off
section('Days off against bookings');
await check('cancels only that day, across every chamber, and leaves closed visits', async () => {
  const doctor = await newDoctor();
  const am = await own(doctor, 'AM', '09:00', '10:00', 4);
  const pm = await chamberOf(doctor, { days: everyDay(turn('18:00', '19:00', 4)) });
  const [p, q, r, s] = await patients(4, doctor);
  const one = await booked(p, doctor, am, 5);
  const two = await booked(q, doctor, pm, 5);
  const gone = await booked(r, doctor, am, 5);
  status(await cancel(gone, 'Earlier'), 200);
  const other = await booked(s, doctor, am, 6);
  const off = status(await D('POST', 'schedule/off-dates', doctor.token, { date: day(5), cancelAppointments: true }), 201);
  assert.equal(off.cancelledAppointments, 2);
  assert.deepEqual([(await read(one)).status, (await read(two)).status], ['CANCELLED', 'CANCELLED']);
  assert.equal((await read(gone)).cancelReason, 'Earlier');
  assert.equal((await read(other)).status, 'CONFIRMED');
  status(await move(other, moveBody(am, 5)), 400, /off/i);
});
await check('booking and taking the day off at once never leaves a booking on it', async () => {
  for (let i = 0; i < 8; i++) {
    const doctor = await newDoctor();
    const spot = await chamberOf(doctor, { days: everyDay(turn('09:00', '12:00', 9)) });
    const people = await patients(3, doctor);
    await Promise.all([
      ...people.map((p) => book(p, doctor, spot, 4)),
      A('POST', `schedule/doctors/${doctor.id}/off-dates`, { date: day(4), cancelAppointments: true }),
    ]);
    const [left] = await sql(`SELECT count(*)::int AS n FROM appointment WHERE "doctorId" = $1 AND "appointmentDate" = $2 AND status IN ('PENDING', 'CONFIRMED')`, [doctor.id, day(4)]);
    assert.equal(left.n, 0);
  }
});

// ============================================== removing things while booking
section('Removing things while someone is booking');
const orphans = async (where, values) =>
  (await sql(`SELECT count(*)::int AS n FROM appointment a WHERE a.status IN ('PENDING', 'CONFIRMED') AND ${where}`, values))[0].n;
async function race(change, orphanWhere) {
  let bad = 0;
  for (let i = 0; i < 12; i++) {
    const doctor = await newDoctor();
    const spot = await chamberOf(doctor, { days: everyDay(turn('09:00', '12:00', 9)) });
    const people = await patients(4, doctor);
    const act = () => change({ doctor, spot, people });
    // The change goes in at a slightly different moment each round.
    await Promise.all([
      ...people.slice(0, 2).map((p) => book(p, doctor, spot, 4)),
      new Promise((resolve) => setTimeout(resolve, i % 6)).then(act),
      ...people.slice(2).map((p) => book(p, doctor, spot, 4)),
    ]);
    const [where, values] = orphanWhere({ doctor, spot, people });
    bad += await orphans(where, values);
  }
  assert.equal(bad, 0, `${bad} scheduled appointment(s) were left behind`);
}
await check('deleting the chamber', () =>
  race(({ spot }) => A('DELETE', `chamber/${spot.id}`), ({ spot }) => [
    `a."chamberId" = $1 AND EXISTS (SELECT 1 FROM chamber c WHERE c.id = a."chamberId" AND c."deletedAt" IS NOT NULL)`,
    [spot.id],
  ]));
await check('switching the chamber off', () =>
  race(({ spot }) => A('PATCH', `chamber/${spot.id}`, { isActive: false }), ({ spot }) => [
    `a."chamberId" = $1 AND EXISTS (SELECT 1 FROM chamber c WHERE c.id = a."chamberId" AND NOT c."isActive")`,
    [spot.id],
  ]));
await check('deleting the patient', () =>
  race(({ people }) => A('DELETE', `patient/${people[0].id}`), ({ people }) => [
    `a."patientId" = $1 AND EXISTS (SELECT 1 FROM patient p WHERE p.id = a."patientId" AND p."deletedAt" IS NOT NULL)`,
    [people[0].id],
  ]));
await check('deleting the doctor', () =>
  race(({ doctor }) => A('DELETE', `doctor/${doctor.id}`), ({ doctor }) => [
    `a."doctorId" = $1 AND EXISTS (SELECT 1 FROM doctor d WHERE d.id = a."doctorId" AND d."deletedAt" IS NOT NULL)`,
    [doctor.id],
  ]));
await check('removing the whole week', () =>
  race(({ spot }) => A('PUT', `chamber/${spot.id}/schedule`, { days: WEEK.map((weekday) => ({ weekday, isOff: false, turns: [] })) }), ({ spot }) => [
    `a."chamberId" = $1 AND NOT EXISTS (SELECT 1 FROM chamber_turn t WHERE t.id = a."chamberTurnId" AND t."isActive")`,
    [spot.id],
  ]));

// ============================================================ changed state
section('After the doctor or patient changes');
await check('a suspended doctor cannot be booked or moved, only closed', async () => {
  const doctor = await newDoctor();
  const spot = await chamberOf(doctor, { days: everyDay(turn('09:00', '12:00', 9)) });
  const [p, q] = await patients(2, doctor);
  const row = await booked(p, doctor, spot, 3);
  status(await A('PATCH', `doctor/${doctor.id}`, { status: 'SUSPENDED' }), 200);
  status(await book(q, doctor, spot, 3), 400, /approved/);
  status(await move(row, moveBody(spot, 4)), 400, /approved/);
  assert.equal((await availability(doctor, spot, 3))[0].isOpen, false);
  status(await cancel(row), 200);
});
await check('an inactive or unlinked patient cannot be booked or moved', async () => {
  const doctor = await newDoctor();
  const other = await newDoctor();
  const spot = await chamberOf(doctor, { days: everyDay(turn('09:00', '12:00', 9)) });
  const p = await newPatient(doctor, other);
  const row = await booked(p, doctor, spot, 3);
  status(await A('PATCH', `patient/${p.id}`, { isActive: false }), 200);
  status(await book(p, doctor, spot, 5), 400, /not active/);
  status(await move(row, moveBody(spot, 4)), 400, /not active/);
  status(await A('PATCH', `patient/${p.id}`, { isActive: true }), 200);
  status(await A('DELETE', `patient/${p.id}/doctors/${doctor.id}`), 204);
  status(await book(p, doctor, spot, 5), 400, /not linked/);
  status(await move(row, moveBody(spot, 4)), 400, /not linked/);
  status(await cancel(row), 200);
});
await check('a changed turn does not rewrite old bookings, and the serials stay usable', async () => {
  const doctor = await newDoctor();
  const spot = await chamberOf(doctor, { fee: 300, days: everyDay(turn('09:00', '12:00', 3, 30)) });
  const [p, q] = await patients(2, doctor);
  const row = await booked(p, doctor, spot, 3);
  status(await mark({ id: row.id }, 'COMPLETED'), 409);
  status(await A('PATCH', `chamber/${spot.id}`, { fee: 999 }), 200);
  assert.equal((await read(row)).fee, 300);
  assert.equal((await booked(q, doctor, spot, 3)).fee, 999);
});
await check('a turn with only cancelled bookings can be removed and is no longer offered', async () => {
  const doctor = await newDoctor();
  const spot = await chamberOf(doctor, { days: everyDay(turn('09:00', '10:00', 4), turn('11:00', '12:00', 4)) });
  const p = await newPatient(doctor);
  const row = await booked(p, doctor, spot, 3);
  status(await cancel(row), 200);
  const days = spot.days.map((d) => ({ weekday: d.weekday, isOff: false, turns: [{ ...turn('11:00', '12:00', 4), id: d.turns[1].id }] }));
  status(await A('PUT', `chamber/${spot.id}/schedule`, { days }), 200);
  const gone = await book(p, doctor, spot, 3);
  assert.ok([400, 404].includes(gone.status), `${gone.status}`);
  assert.equal((await availability(doctor, spot, 3))[0].turns.length, 1);
  assert.equal((await read(row)).chamberTurn.id, turnOn(spot, day(3)));
});

// ================================================================ fees
section('Fees from the chamber plan');
const within = (kind, withinValue, withinUnit, fee) => ({ kind, withinValue, withinUnit, fee });
const FOLLOW_UPS = [within('CONSULTATION', 1, 'MONTH', 400), within('CONSULTATION', 2, 'MONTH', 600)];
const REPORTS = [within('REPORT', 3, 'DAY', 0), within('REPORT', 7, 'DAY', 200)];
const priced = await newDoctor();
const planned = await own(priced, 'Planned', '09:00', '12:00', 12, {
  fee: 800,
  advanceBookingDays: 90,
  chargesReportFee: true,
  feeRules: [...FOLLOW_UPS, ...REPORTS],
});
const elsewhere = await own(priced, 'Elsewhere', '14:00', '17:00', 12, { fee: 1000, advanceBookingDays: 90, feeRules: [] });
const report = { visitKind: 'REPORT' };
const fees = (row) => [row.visitKind, row.fee, row.category, row.feeWindow && `${row.feeWindow.value} ${row.feeWindow.unit}`, row.referenceAppointmentId];
const quote = async (patient, chamber, ahead) =>
  status(await A('GET', `appointment/quote?doctorId=${priced.id}&patientId=${patient.id}&chamberId=${chamber.id}&date=${day(ahead)}`), 200);

let serial = 700;
/** A visit that happened `daysAgo` days ago. */
async function happened(patient, chamber, daysAgo, { visitKind = 'CONSULTATION', finish = true } = {}) {
  const row = await booked(patient, priced, chamber, 4);
  await sql('UPDATE appointment SET "appointmentDate" = $1, "slotNumber" = $2, "visitKind" = $3 WHERE id = $4', [day(-daysAgo), ++serial, visitKind, row.id]);
  if (finish) {
    status(await mark(row, 'IN_PROGRESS'), 200);
    status(await mark(row, 'COMPLETED'), 200);
  }
  return row;
}

await check('a first visit pays the standard fee and cannot be a report show', async () => {
  const patient = await newPatient(priced);
  const asked = await quote(patient, planned, 1);
  assert.equal(asked.lastConsultation, null);
  assert.deepEqual([asked.standardFee, asked.consultation.fee, asked.report.allowed], [800, 800, false]);
  assert.match(asked.report.reason, /completed consultation/);
  status(await book(patient, priced, planned, 1, report), 409, /completed consultation/);
  const row = await booked(patient, priced, planned, 1);
  assert.deepEqual(fees(row), ['CONSULTATION', 800, 'NEW', null, null]);
  status(await book(patient, priced, planned, 2, { visitKind: 'SURGERY' }), 400);
});

await check('time frames count from the last completed consultation here', async () => {
  const patient = await newPatient(priced);
  const seen = await happened(patient, planned, 2);
  const asked = await quote(patient, planned, 1);
  assert.deepEqual(asked.lastConsultation, { appointmentId: seen.id, date: day(-2) });
  assert.deepEqual([asked.consultation.fee, asked.report.fee], [400, 0]);
  assert.deepEqual(fees(await booked(patient, priced, planned, 1, report)), ['REPORT', 0, 'FOLLOW_UP', '3 DAY', seen.id]);
  assert.deepEqual(fees(await booked(patient, priced, planned, 5, report)), ['REPORT', 200, 'FOLLOW_UP', '7 DAY', seen.id]);
  status(await book(patient, priced, planned, 6, report), 409, /time has passed/);
  assert.deepEqual(fees(await booked(patient, priced, planned, 6)), ['CONSULTATION', 400, 'FOLLOW_UP', '1 MONTH', seen.id]);
  assert.deepEqual(fees(await booked(patient, priced, planned, 40)), ['CONSULTATION', 600, 'FOLLOW_UP', '2 MONTH', seen.id]);
  assert.deepEqual(fees(await booked(patient, priced, planned, 80)), ['CONSULTATION', 800, 'NEW', null, null]);
});

await check('another chamber of the same doctor does not see that history', async () => {
  const patient = await newPatient(priced);
  await happened(patient, planned, 2);
  const asked = await quote(patient, elsewhere, 1);
  assert.deepEqual([asked.lastConsultation, asked.consultation.fee, asked.report.allowed], [null, 1000, false]);
  status(await book(patient, priced, elsewhere, 1, report), 409);
});

await check('only completed consultations start the time', async () => {
  const patient = await newPatient(priced);
  await happened(patient, planned, 2, { finish: false });
  assert.equal((await quote(patient, planned, 1)).lastConsultation, null);
  await happened(patient, planned, 45);
  // A completed report show does not restart it.
  await happened(patient, planned, 1, { visitKind: 'REPORT' });
  const asked = await quote(patient, planned, 1);
  assert.equal(asked.lastConsultation.date, day(-45));
  assert.deepEqual([asked.consultation.fee, asked.report.allowed], [600, false]);
});

await check('a completed follow-up restarts the time', async () => {
  const patient = await newPatient(priced);
  await happened(patient, planned, 55);
  await happened(patient, planned, 10);
  assert.equal((await quote(patient, planned, 1)).consultation.fee, 400);
});

await check('a free report show is open any time when the chamber does not charge', async () => {
  const patient = await newPatient(priced);
  const seen = await happened(patient, elsewhere, 200);
  assert.deepEqual(fees(await booked(patient, priced, elsewhere, 3, report)), ['REPORT', 0, 'FOLLOW_UP', null, seen.id]);
});

await check('quotes only own chambers and linked patients', async () => {
  const other = await newDoctor();
  const stranger = await newPatient(other);
  const patient = await newPatient(priced);
  const query = (p, extra = '') => `appointment/quote?patientId=${p.id}&chamberId=${planned.id}&date=${day(1)}${extra}`;
  status(await A('GET', query(stranger, `&doctorId=${priced.id}`)), 400, /not linked/);
  status(await A('GET', query(patient, `&doctorId=${other.id}`)), 404);
  status(await D('GET', query(patient), other.token), 404);
  status(await D('GET', query(patient, `&doctorId=${priced.id}`), priced.token), 400);
  assert.equal(status(await D('GET', query(patient), priced.token), 200).consultation.fee, 800);
});

await check('moving keeps the fee while its time frame still covers the date', async () => {
  const patient = await newPatient(priced);
  const newcomer = await newPatient(priced);
  const seen = await happened(patient, planned, 2);
  const follow = await booked(patient, priced, planned, 7);
  const shown = await booked(patient, priced, planned, 1, report);
  const first = await booked(newcomer, priced, planned, 7);
  // Dearer from now on.
  status(await A('PATCH', `chamber/${planned.id}`, { fee: 900, feeRules: [within('CONSULTATION', 1, 'MONTH', 450), FOLLOW_UPS[1], ...REPORTS] }), 200);
  const moved = async (row, chamber, ahead) => fees(status(await move(row, moveBody(chamber, ahead)), 200));

  assert.deepEqual(await moved(follow, planned, 8), ['CONSULTATION', 400, 'FOLLOW_UP', '1 MONTH', seen.id]);
  assert.deepEqual(await moved(follow, planned, 40), ['CONSULTATION', 600, 'FOLLOW_UP', '2 MONTH', seen.id]);
  assert.deepEqual(await moved(follow, planned, 9), ['CONSULTATION', 600, 'FOLLOW_UP', '2 MONTH', seen.id]);
  assert.deepEqual(await moved(first, planned, 8), ['CONSULTATION', 800, 'NEW', null, null]);
  assert.deepEqual(await moved(shown, planned, 5), ['REPORT', 200, 'FOLLOW_UP', '7 DAY', seen.id]);
  status(await move(shown, moveBody(planned, 6)), 409, /time has passed/);
  status(await move(shown, moveBody(elsewhere, 5)), 409, /completed consultation/);
  assert.deepEqual([(await read(shown)).appointmentDate, (await read(shown)).fee], [day(5), 200]);
  assert.deepEqual(await moved(follow, elsewhere, 9), ['CONSULTATION', 1000, 'NEW', null, null]);
  status(await move(follow, { ...moveBody(elsewhere, 10), visitKind: 'REPORT' }), 400);
});

await check('the fee of a move can be asked first, and matches it', async () => {
  const patient = await newPatient(priced);
  await happened(patient, planned, 2);
  const shown = await booked(patient, priced, planned, 1, report);
  const ask = (row, chamber, ahead) => `appointment/${row.id}/reschedule-quote?chamberId=${chamber.id}&date=${day(ahead)}`;
  assert.deepEqual(status(await A('GET', ask(shown, planned, 4)), 200), { allowed: true, fee: 200, reason: null });
  const late = status(await A('GET', ask(shown, planned, 30)), 200);
  assert.deepEqual([late.allowed, late.fee], [false, null]);
  assert.match(late.reason, /time has passed/);
  // Asking saves nothing.
  assert.deepEqual([(await read(shown)).appointmentDate, (await read(shown)).fee], [day(1), 0]);
  assert.equal(status(await move(shown, moveBody(planned, 4)), 200).fee, 200);
  const stranger = await newDoctor();
  status(await D('GET', ask(shown, planned, 4), stranger.token), 404);
  assert.equal(status(await D('GET', ask(shown, planned, 4), priced.token), 200).fee, 200);
  status(await A('GET', `appointment/${shown.id}/reschedule-quote?chamberId=999999&date=${day(4)}`), 404);
});

await check('the doctor books a report show on the same rules', async () => {
  const patient = await newPatient(priced);
  await happened(patient, planned, 1);
  const { doctorId, ...own } = body(patient, priced, planned, 2, report);
  assert.equal(status(await D('POST', 'appointment', priced.token, own), 201).fee, 0);
});

const evening = await own(priced, 'Evening', '17:00', '19:00', 8, {
  fee: 700,
  advanceBookingDays: 90,
  feeRules: [within('CONSULTATION', 10, 'DAY', 0), within('CONSULTATION', 1, 'MONTH', 300)],
});

await check('cancelled, missed and unfinished consultations never start the time', async () => {
  const patient = await newPatient(priced);
  const cancelled = await happened(patient, evening, 3, { finish: false });
  status(await cancel(cancelled), 200);
  const missed = await happened(patient, evening, 2, { finish: false });
  status(await mark(missed, 'NO_SHOW'), 200);
  const running = await happened(patient, evening, 1, { finish: false });
  status(await mark(running, 'IN_PROGRESS'), 200);
  status(await mark(running, 'ON_HOLD'), 200);
  const before = await quote(patient, evening, 1);
  assert.deepEqual([before.lastConsultation, before.consultation.fee, before.report.allowed], [null, 700, false]);
  status(await mark(running, 'COMPLETED'), 200);
  const after = await quote(patient, evening, 1);
  assert.deepEqual([after.lastConsultation.date, after.consultation.fee, after.report.fee], [day(-1), 0, 0]);
});

await check('a time frame can make a follow-up free, and its last day counts', async () => {
  const patient = await newPatient(priced);
  const seen = await happened(patient, evening, 5);
  assert.deepEqual(fees(await booked(patient, priced, evening, 5)), ['CONSULTATION', 0, 'FOLLOW_UP', '10 DAY', seen.id]);
  assert.deepEqual(fees(await booked(patient, priced, evening, 6)), ['CONSULTATION', 300, 'FOLLOW_UP', '1 MONTH', seen.id]);
});

await check('online consultation has its own plan and its own history', async () => {
  const web = await chamberOf(priced, { fee: 600, feeRules: [within('CONSULTATION', 7, 'DAY', 250)], days: everyDay(turn('20:00', '21:00', 3, 20)) });
  const patient = await newPatient(priced);
  await happened(patient, evening, 1);
  assert.deepEqual([(await quote(patient, web, 1)).consultation.fee, (await quote(patient, web, 1)).report.allowed], [600, false]);
  const seen = await happened(patient, web, 2);
  assert.deepEqual(fees(await booked(patient, priced, web, 1)), ['CONSULTATION', 250, 'FOLLOW_UP', '7 DAY', seen.id]);
  // And the visit online changes nothing at the chamber.
  assert.equal((await quote(patient, evening, 1)).lastConsultation.date, day(-1));
});

await check('a changed plan prices new bookings only', async () => {
  const patient = await newPatient(priced);
  await happened(patient, evening, 20);
  const old = await booked(patient, priced, evening, 1);
  assert.equal(old.fee, 300);
  status(await A('PATCH', `chamber/${evening.id}`, { fee: 750, chargesReportFee: true, feeRules: [within('CONSULTATION', 1, 'MONTH', 350), within('REPORT', 5, 'DAY', 100)] }), 200);
  assert.equal((await read(old)).fee, 300);
  const asked = await quote(patient, evening, 2);
  assert.deepEqual([asked.standardFee, asked.consultation.fee, asked.report.allowed], [750, 350, false]);
  status(await A('PATCH', `chamber/${evening.id}`, { chargesReportFee: false, feeRules: [] }), 200);
  assert.deepEqual([(await quote(patient, evening, 2)).report.fee, (await quote(patient, evening, 2)).consultation.fee], [0, 750]);
  // The booked time frame still covers the new date, so the booked fee stays.
  const ask = status(await A('GET', `appointment/${old.id}/reschedule-quote?chamberId=${evening.id}&date=${day(3)}`), 200);
  assert.deepEqual(ask, { allowed: true, fee: 300, reason: null });
  assert.equal(status(await move(old, moveBody(evening, 3)), 200).fee, 300);
  // Another chamber prices it from its own plan.
  assert.equal(status(await A('GET', `appointment/${old.id}/reschedule-quote?chamberId=${elsewhere.id}&date=${day(3)}`), 200).fee, 1000);
  assert.equal(status(await move(old, moveBody(elsewhere, 3)), 200).fee, 1000);
});

// ================================================================ report serials
section('Separate report show serials');
const splitDoctor = await newDoctor();
// 09:00-12:00, 12 places for consultations, 2 for report shows.
const split = await own(splitDoctor, 'Split', '09:00', '12:00', 12, {
  advanceBookingDays: 90,
  reportSerialMode: 'SEPARATE',
  days: everyDay({ ...turn('09:00', '12:00', 12), maxReportPatients: 2 }),
});
const asReport = { visitKind: 'REPORT' };
const serialOf = (row) => [row.reportSerial, row.slotNumber, row.slotStartTime];
const seenPatient = async (chamber = split) => {
  const patient = await newPatient(splitDoctor);
  const visit = await booked(patient, splitDoctor, chamber, 20);
  await sql('UPDATE appointment SET "appointmentDate" = $1, "slotNumber" = $2 WHERE id = $3', [day(-1), ++serial, visit.id]);
  status(await mark(visit, 'IN_PROGRESS'), 200);
  status(await mark(visit, 'COMPLETED'), 200);
  return patient;
};
const slotsOf = async (chamber, ahead, kind) =>
  status(await A('GET', `appointment/slots?turnId=${turnOn(chamber, day(ahead))}&date=${day(ahead)}${kind ? `&visitKind=${kind}` : ''}`), 200);
const turnsOn = async (chamber, ahead) => (await availability(splitDoctor, chamber, ahead))[0].turns[0];
const [first, second, third] = [await seenPatient(), await seenPatient(), await seenPatient()];
let shownFirst;
let consulted;

await check('both lists start at serial 1 and fill apart', async () => {
  consulted = await booked(await newPatient(splitDoctor), splitDoctor, split, 2);
  shownFirst = await booked(first, splitDoctor, split, 2, asReport);
  const shownSecond = await booked(second, splitDoctor, split, 2, asReport);
  assert.deepEqual(serialOf(consulted), [false, 1, '09:00:00']);
  assert.deepEqual(serialOf(shownFirst), [true, 1, '09:00:00']);
  assert.deepEqual(serialOf(shownSecond), [true, 2, '09:15:00']);
  status(await book(third, splitDoctor, split, 2, asReport), 409, /No free report show serial/);
  status(await book(third, splitDoctor, split, 3, { ...asReport, slotNumber: 3 }), 400, /between 1 and 2/);
  assert.deepEqual(serialOf(await booked(await newPatient(splitDoctor), splitDoctor, split, 2)), [false, 2, '09:15:00']);
});

await check('a patient still holds one serial per turn and date', async () => {
  status(await book(first, splitDoctor, split, 2), 409, /already has an appointment/);
});

await check('availability, slots and the daily schedule count each list', async () => {
  const counts = await turnsOn(split, 2);
  assert.deepEqual([counts.capacity, counts.booked, counts.remaining], [12, 2, 10]);
  assert.deepEqual(counts.report, { capacity: 2, booked: 2, remaining: 0 });
  const main = await slotsOf(split, 2);
  const reports = await slotsOf(split, 2, 'REPORT');
  assert.deepEqual([main.reportSerial, main.slots.length, main.slots[0].appointment.id], [false, 12, consulted.id]);
  assert.deepEqual([reports.reportSerial, reports.slots.length, reports.slots[0].appointment.id], [true, 2, shownFirst.id]);
  const daily = status(await A('GET', `schedule/daily?date=${day(2)}&doctorId=${splitDoctor.id}`), 200);
  assert.deepEqual(daily.doctors[0].chambers.find((c) => c.chamber.id === split.id).turns[0].report, { capacity: 2, booked: 2, remaining: 0 });
});

await check('a cancelled report serial can be taken again', async () => {
  status(await cancel(shownFirst), 200);
  assert.deepEqual(serialOf(await booked(third, splitDoctor, split, 2, asReport)), [true, 1, '09:00:00']);
});

await check('requests at the same moment never share a report serial', async () => {
  const crowd = [await seenPatient(), await seenPatient(), await seenPatient(), await seenPatient()];
  const answers = await Promise.all(crowd.map((p) => book(p, splitDoctor, split, 4, asReport)));
  const won = answers.filter((r) => r.status === 201).map((r) => r.data.slotNumber);
  assert.deepEqual(won.sort(), [1, 2]);
  assert.equal(answers.filter((r) => r.status === 409).length, 2);
});

await check('report places cannot drop below a booked report serial', async () => {
  const days = (extra) => split.days.map((d) => ({ weekday: d.weekday, isOff: false, turns: d.turns.map((t) => ({ id: t.id, ...turn('09:00', '12:00', 12), ...extra })) }));
  const save = (extra) => A('PUT', `chamber/${split.id}/schedule`, { days: days(extra) });
  status(await save({ maxReportPatients: 1 }), 409, /report show places cannot go below 2/);
  status(await save({ maxReportPatients: 13 }), 400, /do not fit/);
  status(await save({ maxReportPatients: -1 }), 400);
  // Left out, as the present chamber form does: the number stays.
  assert.equal(status(await save({}), 200).days[0].turns[0].maxReportPatients, 2);
});

await check('one list cannot be shared while report serials are upcoming', async () => {
  status(await A('PATCH', `chamber/${split.id}`, { reportSerialMode: 'SHARED' }), 409, /upcoming report show/);
});

await check('without a number there are as many report places as others; 0 means none', async () => {
  const doctor = await newDoctor();
  const same = await own(doctor, 'Same', '09:00', '10:00', 3, { reportSerialMode: 'SEPARATE' });
  assert.deepEqual([same.days[0].turns[0].maxReportPatients, same.days[0].turns[0].reportSlotCapacity], [null, 3]);
  const other = await newDoctor();
  const none = await own(other, 'None', '09:00', '10:00', 3, { reportSerialMode: 'SEPARATE', days: everyDay({ ...turn('09:00', '10:00', 3), maxReportPatients: 0 }) });
  const patient = await newPatient(other);
  const visit = await booked(patient, other, none, 20);
  await sql('UPDATE appointment SET "appointmentDate" = $1, "slotNumber" = $2 WHERE id = $3', [day(-1), ++serial, visit.id]);
  status(await mark(visit, 'IN_PROGRESS'), 200);
  status(await mark(visit, 'COMPLETED'), 200);
  status(await book(patient, other, none, 1, asReport), 400, /takes no report shows/);
});

await check('a shared chamber numbers both types in one list', async () => {
  const shared = await own(splitDoctor, 'Joint', '14:00', '15:00', 4);
  const patient = await seenPatient(shared);
  await booked(await newPatient(splitDoctor), splitDoctor, shared, 2);
  const shown = await booked(patient, splitDoctor, shared, 2, asReport);
  assert.deepEqual(serialOf(shown), [false, 2, '14:15:00']);
  assert.equal((await turnsOn(shared, 2)).report, null);
  assert.equal((await slotsOf(shared, 2, 'REPORT')).reportSerial, false);

  // Moving takes a serial from the list the new chamber uses for the type.
  const moved = status(await move(shown, moveBody(shared, 3)), 200);
  assert.deepEqual(serialOf(moved), [false, 1, '14:00:00']);
  status(await A('PATCH', `chamber/${shared.id}`, { reportSerialMode: 'SEPARATE' }), 200);
  const again = status(await move(shown, moveBody(shared, 4)), 200);
  assert.deepEqual(serialOf(again), [true, 1, '14:00:00']);
  status(await cancel(again), 200);
  status(await A('PATCH', `chamber/${shared.id}`, { reportSerialMode: 'SHARED' }), 200);
});

await check('the doctor sees, books and moves in the report list', async () => {
  const patient = await seenPatient();
  const ask = (ahead) => D('GET', `appointment/slots?turnId=${turnOn(split, day(ahead))}&date=${day(ahead)}&visitKind=REPORT`, splitDoctor.token);
  assert.equal(status(await ask(8), 200).slots.length, 2);
  const { doctorId, ...request } = body(patient, splitDoctor, split, 8, asReport);
  const row = status(await D('POST', 'appointment', splitDoctor.token, request), 201);
  assert.deepEqual(serialOf(row), [true, 1, '09:00:00']);
  assert.equal(status(await ask(8), 200).slots[0].status, 'BOOKED');
  const moved = status(await D('POST', `appointment/${row.id}/reschedule`, splitDoctor.token, moveBody(split, 9, { slotNumber: 2 })), 200);
  assert.deepEqual(serialOf(moved), [true, 2, '09:15:00']);
  assert.equal(status(await ask(8), 200).slots[0].status, 'FREE');
});

// ================================================================ activity
section('Activity log');
const actDoctor = await newDoctor();
const actRoom = await own(actDoctor, 'Activity', '09:00', '12:00', 9, { advanceBookingDays: 30 });
const feed = async (query, token) =>
  status(token ? await D('GET', `activity?${query}`, token) : await A('GET', `activity?${query}`), 200);
const history = async (appointment) =>
  (await feed(`area=appointments&entityId=${appointment.id}&limit=50`)).items;
const wording = (items) => items.map((i) => i.label).reverse();
let lived;

await check('every step of a visit is recorded with who did it', async () => {
  const patient = await newPatient(actDoctor);
  lived = await booked(patient, actDoctor, actRoom, 2);
  await sql('UPDATE appointment SET "appointmentDate" = $1, "slotNumber" = $2 WHERE id = $3', [day(-1), ++serial, lived.id]);
  for (const next of ['IN_PROGRESS', 'ON_HOLD', 'IN_PROGRESS', 'COMPLETED']) {
    status(await D('PATCH', `appointment/${lived.id}/status`, actDoctor.token, { status: next }), 200);
  }
  const items = await history(lived);
  assert.deepEqual(wording(items), [
    'Booked an appointment',
    'Started the consultation',
    'Put the consultation on hold',
    'Resumed the consultation',
    'Completed the appointment',
  ]);
  assert.deepEqual(items.map((i) => i.actor.type).reverse(), ['ADMIN', 'DOCTOR', 'DOCTOR', 'DOCTOR', 'DOCTOR']);
  assert.ok(items.every((i) => i.actor.name), 'every entry names who acted');
  assert.equal(items[0].appointment.patientName, 'Book Patient');
  assert.equal(items[0].appointment.doctorName, actDoctor.name);
  assert.match(items[4].detail, /Consultation, .*serial/);
});

await check('a cancellation keeps its reason, and a move says where it went', async () => {
  const patient = await newPatient(actDoctor);
  const visit = await booked(patient, actDoctor, actRoom, 3);
  status(await move(visit, moveBody(actRoom, 4, { reason: 'Travelling' })), 200);
  status(await cancel(visit, 'Patient asked'), 200);
  const items = await history(visit);
  assert.deepEqual(wording(items), ['Booked an appointment', 'Moved an appointment', 'Cancelled the appointment']);
  assert.match(items[1].detail, new RegExp(`From ${day(3)} to ${day(4)}`));
  assert.match(items[1].detail, /Reason: Travelling/);
  assert.match(items[0].detail, /Reason: Patient asked/);
});

await check('signing in, out and failing to are recorded', async () => {
  const number = mobile();
  const doctor = await created('doctor', { name: 'Dr. Signs In', mobile: number, password: PASSWORD, status: 'APPROVED', fee: 100 });
  status(await call('POST', '/auth/doctor/login', null, { identifier: number, password: 'not the password' }), 401);
  const session = status(await call('POST', '/auth/doctor/login', null, { identifier: number, password: PASSWORD }), 200);
  status(await call('POST', '/auth/doctor/logout', session.accessToken, { refreshToken: session.refreshToken }), 204);
  const items = (await feed(`area=sign_in&actorType=DOCTOR&actorId=${doctor.id}`)).items;
  assert.deepEqual(wording(items), ['Failed to sign in', 'Signed in', 'Signed out']);
  assert.ok(items.every((i) => i.actor.name === 'Dr. Signs In' && i.entityType === 'Account'));
  assert.ok(items.every((i) => i.ip), 'the address is kept');
});

await check('five failed attempts are recorded as a lock', async () => {
  const number = mobile();
  const doctor = await created('doctor', { name: 'Dr. Locked Out', mobile: number, password: PASSWORD, status: 'APPROVED', fee: 100 });
  for (let i = 0; i < 5; i++) {
    status(await call('POST', '/auth/doctor/login', null, { identifier: number, password: 'wrong-password' }), 401);
  }
  const items = (await feed(`area=sign_in&actorType=DOCTOR&actorId=${doctor.id}&limit=50`)).items;
  assert.equal(items.filter((i) => i.action === 'auth.login_failed').length, 5);
  assert.equal(items.filter((i) => i.action === 'auth.locked').length, 1);
});

await check('the feed filters by group, actor, date and words', async () => {
  const all = await feed(`doctorId=${actDoctor.id}&limit=100`);
  assert.ok(all.meta.total >= 9);
  assert.ok(all.items.every((i, n) => n === 0 || all.items[n - 1].at >= i.at), 'newest first');
  const completed = await feed(`area=appointments&action=appointment.status&search=COMPLETED&doctorId=${actDoctor.id}`);
  assert.ok(completed.items.length >= 1 && completed.items.every((i) => i.action === 'appointment.status'));
  assert.equal((await feed(`actorType=ADMIN&entityId=${lived.id}&area=appointments`)).meta.total, 1);
  assert.equal((await feed(`from=${day(1)}`)).meta.total, 0);
  assert.ok((await feed(`from=${day(0)}&to=${day(0)}`)).meta.total > 0);
  assert.equal((await feed(`search=${encodeURIComponent('Dr. Signs In')}&area=sign_in`)).items.every((i) => i.actor.name === 'Dr. Signs In'), true);
  status(await A('GET', 'activity?area=nothing'), 400);
  status(await A('GET', 'activity?from=yesterday'), 400);
  status(await call('GET', '/admin/activity', actDoctor.token), 403);
});

await check('a doctor sees only what concerns them, staff included', async () => {
  const mine = await feed('limit=100', actDoctor.token);
  assert.ok(mine.items.some((i) => i.entityId === lived.id && i.entityType === 'Appointment'));
  assert.ok(mine.items.every((i) => i.appointment === null ? i.actor.id === actDoctor.id || i.onBehalfOfDoctorId === actDoctor.id || i.actor.type === 'DOCTOR_STAFF' : i.appointment.doctorId === actDoctor.id));
  const stranger = await newDoctor();
  const theirs = await feed('limit=100', stranger.token);
  assert.ok(theirs.items.every((i) => i.entityId !== lived.id || i.entityType !== 'Appointment'));
  // A doctorId in the query does not widen what a doctor sees.
  const sneaky = await feed(`doctorId=${actDoctor.id}&limit=100`, stranger.token);
  assert.ok(sneaky.items.every((i) => i.entityId !== lived.id || i.entityType !== 'Appointment'));
  const number = mobile();
  await created('doctor-staff', { doctorId: actDoctor.id, name: 'Front Desk', mobile: number, password: PASSWORD });
  const staff = await login('doctor-staff', number);
  assert.ok((await feed('area=appointments&limit=100', staff)).items.some((i) => i.entityId === lived.id));
  status(await call('GET', '/doctor/activity', null), 401);
});


// ================================================================ patients
section('Patient sign in and booking');
const P = (method, path, token, body) => call(method, `/patient/${path}`, token, body);
const askCode = async (number) => call('POST', '/auth/patient/otp/request', null, { mobile: number });
const freshCode = async (number) => {
  await sql(`DELETE FROM otp_challenge WHERE mobile = $1`, [number]);
  const sent = status(await askCode(number), 200);
  assert.match(sent.devCode, /^\d{6}$/);
  return sent.devCode;
};
const signIn = async (number) =>
  status(await call('POST', '/auth/patient/otp/verify', null, { mobile: number, code: await freshCode(number) }), 200);
const pDoctor = await newDoctor();
const pRoom = await own(pDoctor, 'Patient room', '09:00', '12:00', 9, { advanceBookingDays: 30 });
const pOther = await newDoctor();
let me;
let myMobile;

await check('a code is only sent to a registered number, and the answer never says which', async () => {
  const mine = await newPatient(pDoctor);
  myMobile = mine.mobile;
  const known = status(await askCode(mine.mobile), 200);
  const unknown = status(await askCode('01999999999'), 200);
  assert.equal(known.sent, true);
  assert.equal(unknown.sent, true);
  assert.equal(unknown.devCode, undefined);
  assert.equal((await sql(`SELECT 1 FROM otp_challenge WHERE mobile = '01999999999'`)).length, 0);
  status(await askCode('12345'), 400);
  status(await call('POST', '/auth/patient/otp/request', null, { mobile: mine.mobile, extra: 1 }), 400);
});

await check('only one code a minute, and a wrong, used or old code fails', async () => {
  const number = (await newPatient(pDoctor)).mobile;
  await sql(`DELETE FROM otp_challenge WHERE mobile = $1`, [number]);
  const sent = status(await askCode(number), 200);
  status(await askCode(number), 429);
  const verify = (code) => call('POST', '/auth/patient/otp/verify', null, { mobile: number, code });
  const wrong = sent.devCode === '000000' ? '000001' : '000000';
  status(await verify(wrong), 401, /Invalid or expired/);
  status(await verify('12ab56'), 400);
  status(await verify(sent.devCode), 200);
  status(await verify(sent.devCode), 401);
  // Five wrong tries lock the code, even for the right one.
  const code = await freshCode(number);
  const bad = code === '111111' ? '222222' : '111111';
  for (let i = 0; i < 5; i++) status(await verify(bad), 401);
  status(await verify(code), 401);
  await sql(`UPDATE otp_challenge SET "expiresAt" = now() - interval '1 minute' WHERE mobile = $1`, [number]);
  status(await verify(code), 401);
  status(await call('POST', '/auth/patient/otp/verify', null, { mobile: '01999999999', code: '123456' }), 401);
});

await check('one doctor is chosen at once; several need a choice', async () => {
  me = await signIn(myMobile);
  assert.equal(me.user.type, 'PATIENT');
  assert.equal(me.user.doctorId, pDoctor.id);
  const two = await created('patient', { name: 'Two Docs', mobile: mobile(), ...place, doctorIds: [pDoctor.id, pOther.id] });
  const first = await signIn(two.mobile);
  assert.equal(first.user.doctorId, null);
  const list = status(await P('GET', 'doctor', first.accessToken), 200);
  assert.deepEqual(list.map((d) => d.id).sort(), [pDoctor.id, pOther.id].sort());
  status(await P('GET', 'doctor/current', first.accessToken), 404);
  status(await P('GET', 'chamber', first.accessToken), 404);
  const stranger = await newDoctor();
  const body = (doctorId) => ({ doctorId, refreshToken: first.refreshToken });
  status(await call('POST', '/auth/patient/select-doctor', first.accessToken, body(stranger.id)), 404);
  const chosen = status(await call('POST', '/auth/patient/select-doctor', first.accessToken, body(pOther.id)), 200);
  assert.equal(chosen.user.doctorId, pOther.id);
  status(await call('POST', '/auth/patient/refresh', null, { refreshToken: first.refreshToken }), 401);
  const refreshed = status(await call('POST', '/auth/patient/refresh', null, { refreshToken: chosen.refreshToken }), 200);
  assert.equal(refreshed.user.doctorId, pOther.id);
  assert.equal(status(await P('GET', 'doctor/current', chosen.accessToken), 200).id, pOther.id);
});

await check('a patient books, sees the price and waits as pending', async () => {
  const chambers = status(await P('GET', 'chamber', me.accessToken), 200);
  assert.deepEqual(chambers.map((c) => c.id), [pRoom.id]);
  const date = day(3);
  const days = status(await P('GET', `appointment/availability?chamberId=${pRoom.id}&from=${date}&to=${date}`, me.accessToken), 200).days;
  assert.ok(days.length >= 1);
  const turnId = turnOn(pRoom, date);
  const quote = status(await P('GET', `appointment/quote?chamberId=${pRoom.id}&date=${date}`, me.accessToken), 200);
  assert.equal(quote.consultation.allowed, true);
  const slots = status(await P('GET', `appointment/slots?turnId=${turnId}&date=${date}`, me.accessToken), 200);
  assert.ok(slots.slots?.length ?? slots.length);
  const made = status(await P('POST', 'appointment', me.accessToken, { chamberId: pRoom.id, turnId, date }), 201);
  assert.equal(made.status, 'PENDING');
  assert.equal(made.bookedByType, 'PATIENT');
  assert.equal(made.doctor.id, pDoctor.id);
  const mine = status(await P('GET', 'appointment', me.accessToken), 200);
  assert.deepEqual(mine.items.map((a) => a.id), [made.id]);
  assert.equal(status(await P('GET', `appointment/${made.id}`, me.accessToken), 200).id, made.id);
  // The doctor sees it and confirms it.
  const seen = status(await D('GET', `appointment/${made.id}`, pDoctor.token), 200);
  assert.equal(seen.status, 'PENDING');
  status(await D('PATCH', `appointment/${made.id}/status`, pDoctor.token, { status: 'CONFIRMED' }), 200);
  me.appointment = made;
});

await check('a patient cannot choose the person, the doctor or touch others', async () => {
  const date = day(4);
  const turnId = turnOn(pRoom, date);
  const other = await newPatient(pDoctor);
  status(await P('POST', 'appointment', me.accessToken, { chamberId: pRoom.id, turnId, date, patientId: other.id }), 400);
  status(await P('POST', 'appointment', me.accessToken, { chamberId: pRoom.id, turnId, date, doctorId: pOther.id }), 400);
  const elsewhere = await own(pOther, 'Elsewhere', '09:00', '12:00', 9, { advanceBookingDays: 30 });
  status(await P('POST', 'appointment', me.accessToken, { chamberId: elsewhere.id, turnId: turnOn(elsewhere, date), date }), 404);
  status(await P('GET', `appointment/slots?turnId=${turnOn(elsewhere, date)}&date=${date}`, me.accessToken), 404);
  const theirs = await signIn(other.mobile);
  status(await P('GET', `appointment/${me.appointment.id}`, theirs.accessToken), 404);
  status(await P('POST', `appointment/${me.appointment.id}/cancel`, theirs.accessToken, {}), 404);
  assert.equal(status(await P('GET', 'appointment', theirs.accessToken), 200).items.length, 0);
  status(await P('GET', 'appointment?patientId=1', me.accessToken), 400);
});

await check('a patient cancels their own appointment until it starts', async () => {
  const made = me.appointment;
  await sql('UPDATE appointment SET "appointmentDate" = $1, "slotNumber" = $2 WHERE id = $3', [day(-1), ++serial, made.id]);
  const started = status(await D('PATCH', `appointment/${made.id}/status`, pDoctor.token, { status: 'IN_PROGRESS' }), 200);
  assert.equal(started.status, 'IN_PROGRESS');
  status(await P('POST', `appointment/${made.id}/cancel`, me.accessToken, { reason: 'changed my mind' }), 409);
  const date = day(5);
  const second = status(await P('POST', 'appointment', me.accessToken, { chamberId: pRoom.id, turnId: turnOn(pRoom, date), date }), 201);
  const cancelled = status(await P('POST', `appointment/${second.id}/cancel`, me.accessToken, { reason: 'changed my mind' }), 200);
  assert.equal(cancelled.status, 'CANCELLED');
  assert.match(JSON.stringify(await sql(`SELECT "cancelReason" FROM appointment WHERE id = $1`, [second.id])), /changed my mind/);
});

await check('roles stay apart', async () => {
  status(await P('GET', 'appointment', pDoctor.token), 403);
  status(await D('GET', 'appointment', me.accessToken), 403);
  status(await call('GET', '/admin/appointment', me.accessToken), 403);
  status(await P('GET', 'appointment', null), 401);
  assert.equal(status(await P('GET', 'patient/profile', me.accessToken), 200).mobile, myMobile);
  const session = status(await call('GET', '/auth/patient/session', me.accessToken), 200);
  assert.equal(session.type, 'PATIENT');
  assert.equal(session.doctorId, pDoctor.id);
  status(await call('POST', '/auth/patient/logout', me.accessToken, { refreshToken: me.refreshToken }), 204);
  status(await call('POST', '/auth/patient/refresh', null, { refreshToken: me.refreshToken }), 401);
  const rows = await sql(`SELECT action FROM audit_log WHERE "entityType" = 'Account' AND action LIKE 'auth.%' ORDER BY id DESC LIMIT 20`);
  assert.ok(rows.some((r) => r.action === 'auth.login'));
});

// ================================================================ lists
section('Lists and summaries');
await check('filters and pages the list', async () => {
  const doctor = await newDoctor();
  const spot = await chamberOf(doctor, { days: everyDay(turn('09:00', '12:00', 9)) });
  const people = await patients(3, doctor);
  const rows = [];
  for (const [i, p] of people.entries()) rows.push(await booked(p, doctor, spot, 3 + i));
  status(await cancel(rows[0]), 200);
  const list = async (query) => status(await A('GET', `appointment?doctorId=${doctor.id}&${query}`), 200);
  assert.equal((await list('')).meta.total, 3);
  assert.equal((await list('status=CANCELLED')).meta.total, 1);
  assert.equal((await list(`from=${day(4)}&to=${day(5)}`)).meta.total, 2);
  assert.equal((await list(`date=${day(4)}`)).items[0].id, rows[1].id);
  assert.equal((await list(`search=${people[2].mobile ?? 'Book'}`)).items.length >= 1, true);
  assert.equal((await list('limit=2&page=2')).items.length, 1);
  assert.equal((await list('search=%25')).meta.total, 0);
  for (const wrong of ['status=DONE', 'from=2026-02-30', 'date=x', 'limit=100000', 'page=0']) {
    status(await A('GET', `appointment?${wrong}`), 400);
  }
  const mine = status(await D('GET', 'appointment?order=asc', doctor.token), 200);
  assert.deepEqual(mine.items.map((x) => x.id), rows.map((x) => x.id));
  status(await D('GET', `appointment?doctorId=${doc.id}`, doctor.token), 400);
  const summary = status(await D('GET', 'appointment/summary', doctor.token), 200);
  assert.equal(summary.next7Days, 2);
});

// ====================================================== staff, photos, keys
section('Staff documents, photos and joining a doctor');
const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
const PDF = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n');
const upload = async (path, token, file, fields = {}) => {
  client++;
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  if (file) form.append('file', new Blob([file.data]), file.name);
  const response = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'x-forwarded-for': `11.${(client >> 16) & 255}.${(client >> 8) & 255}.${client & 255}`, authorization: `Bearer ${token}` },
    body: form,
  });
  return { status: response.status, data: await response.json().catch(() => null) };
};
const png = { data: PNG, name: 'id.png' };
const sDoctor = await newDoctor();
const sOther = await newDoctor();
let aide;

await check('every doctor has a six character key, and a new key replaces the old one', async () => {
  const first = status(await A('GET', `doctor/${sDoctor.id}`), 200).accessKey;
  assert.match(first, /^[A-HJ-NP-Z2-9]{6}$/);
  assert.notEqual(first, status(await A('GET', `doctor/${sOther.id}`), 200).accessKey);
  assert.equal(status(await D('GET', 'doctor/profile', sDoctor.token), 200).accessKey, first);
  const next = status(await D('POST', 'doctor/access-key', sDoctor.token), 200).accessKey;
  assert.match(next, /^[A-HJ-NP-Z2-9]{6}$/);
  assert.notEqual(next, first);
  const viaAdmin = status(await A('POST', `doctor/${sDoctor.id}/access-key`), 200).accessKey;
  assert.notEqual(viaAdmin, next);
  status(await call('POST', '/doctor/doctor/access-key', null), 401);
});

await check('staff keep addresses, and the national ID is missing until both sides are uploaded', async () => {
  aide = await created('doctor-staff', { doctorId: sDoctor.id, name: 'Aide One', mobile: mobile(), password: PASSWORD, ...Object.fromEntries([['presentDivisionId', division.id], ['presentDistrictId', district.id], ['presentAddress', 'House 1'], ['permanentAddress', 'Village']]) });
  assert.deepEqual(aide.missingDocuments, ['NID_FRONT', 'NID_BACK']);
  assert.equal(aide.present.division.name, 'Bookland');
  assert.equal(aide.permanent.address, 'Village');
  status(await A('PATCH', `doctor-staff/${aide.id}`, { presentDivisionId: division.id, presentDistrictId: 999999 }), 400);
  const kept = status(await A('PATCH', `doctor-staff/${aide.id}`, { permanentAddress: 'Town' }), 200);
  assert.equal(kept.permanent.address, 'Town');
  assert.equal(kept.present.address, 'House 1');
});

await check('documents are checked by their bytes, replaced for the ID and piled up for the rest', async () => {
  const up = (type, file, token = admin, base = '/admin/doctor-staff') => upload(`${base}/${aide.id}/media`, token, file, type ? { type } : {});
  status(await up('NID_FRONT', { data: Buffer.from('just some text here'), name: 'x.png' }), 400, /image, PDF/);
  status(await up('NID_FRONT', { data: Buffer.concat([Buffer.from('PK\x03\x04'), Buffer.alloc(40)]), name: 'x.zip' }), 400);
  status(await up('PASSPORT', png), 400);
  status(await up(null, png), 400);
  status(await upload(`/admin/doctor-staff/${aide.id}/media`, admin, null, { type: 'SSC' }), 400);
  let r = status(await up('NID_FRONT', png), 201);
  assert.deepEqual(r.missingDocuments, ['NID_BACK']);
  r = status(await up('NID_BACK', png), 201);
  assert.deepEqual(r.missingDocuments, []);
  const firstFront = r.media.find((m) => m.type === 'NID_FRONT');
  assert.equal(firstFront.mediaType, 'IMAGE');
  r = status(await up('NID_FRONT', { data: PDF, name: 'front.pdf' }), 201);
  assert.equal(r.media.filter((m) => m.type === 'NID_FRONT').length, 1);
  assert.equal(r.media.find((m) => m.type === 'NID_FRONT').mediaType, 'PDF');
  await up('SSC', png);
  r = status(await up('OTHER', { data: PDF, name: 'a.pdf' }), 201);
  r = status(await up('OTHER', { data: PDF, name: 'b.pdf' }), 201);
  assert.equal(r.media.filter((m) => m.type === 'OTHER').length, 2);
  assert.ok(r.media.every((m) => /^https?:\/\//.test(m.url)));
  // The same, as the doctor who employs the aide, and not for another doctor.
  status(await up('HSC', png, sDoctor.token, '/doctor/doctor-staff'), 201);
  status(await up('HSC', png, sOther.token, '/doctor/doctor-staff'), 404);
  const gone = r.media.find((m) => m.type === 'OTHER');
  status(await call('DELETE', `/doctor/doctor-staff/${aide.id}/media/${gone.id}`, sOther.token), 404);
  r = status(await call('DELETE', `/admin/doctor-staff/${aide.id}/media/${gone.id}`, admin), 200);
  assert.equal(r.media.filter((m) => m.type === 'OTHER').length, 1);
  status(await call('DELETE', `/admin/doctor-staff/${aide.id}/media/${gone.id}`, admin), 404);
  const files = await sql(`SELECT count(*)::int AS n FROM staff_media WHERE "staffId" = $1 AND "deletedAt" IS NULL`, [aide.id]);
  assert.equal(files[0].n, 5);
});

await check('staff photo and signature upload, and only their own doctor may', async () => {
  const photo = status(await upload(`/doctor/doctor-staff/${aide.id}/profile-pic`, sDoctor.token, png), 201);
  assert.match(photo.profilePicUrl, /^https?:\/\//);
  status(await upload(`/doctor/doctor-staff/${aide.id}/profile-pic`, sOther.token, png), 404);
  const signed = status(await upload(`/admin/doctor-staff/${aide.id}/signature`, admin, png), 201);
  assert.match(signed.signatureUrl, /signature=/);
  status(await upload(`/admin/doctor-staff/${aide.id}/profile-pic`, admin, { data: PDF, name: 'p.png' }), 400);
  const cleared = status(await call('DELETE', `/admin/doctor-staff/${aide.id}/profile-pic`, admin), 200);
  assert.equal(cleared.profilePicUrl, null);
  // Staff cannot add or change staff.
  const aideToken = await login('doctor-staff', aide.mobile);
  status(await upload(`/doctor/doctor-staff/${aide.id}/media`, aideToken, png, { type: 'SSC' }), 403);
});

await check('a patient photo can be set by admin, by the doctor on their list and by the patient', async () => {
  const mine = await newPatient(sDoctor);
  const theirs = await newPatient(sOther);
  const a = status(await upload(`/admin/patient/${mine.id}/photo`, admin, png), 201);
  assert.match(a.profilePicUrl, /^https?:\/\//);
  const d = status(await upload(`/doctor/patient/${mine.id}/photo`, sDoctor.token, png), 201);
  assert.match(d.profilePicUrl, /^https?:\/\//);
  status(await upload(`/doctor/patient/${theirs.id}/photo`, sDoctor.token, png), 404);
  status(await upload(`/admin/patient/${mine.id}/photo`, admin, { data: Buffer.from('not an image at all'), name: 'x.png' }), 400);
  const token = (await signIn(mine.mobile)).accessToken;
  const own = status(await upload('/patient/patient/photo', token, png), 201);
  assert.match(own.profilePicUrl, /^https?:\/\//);
  assert.match(status(await P('GET', 'patient/profile', token), 200).profilePicUrl, /^https?:\/\//);
  assert.equal(status(await call('DELETE', '/patient/patient/photo', token), 200).profilePicUrl, null);
  status(await upload('/patient/patient/photo', sDoctor.token, png), 403);
});

await check('a patient asks to join with the key; nothing changes until it is approved', async () => {
  const key = status(await A('GET', `doctor/${sOther.id}`), 200).accessKey;
  const joiner = await newPatient(sDoctor);
  const token = (await signIn(joiner.mobile)).accessToken;
  const join = (text) => call('POST', '/patient/patient/join', token, { key: text });
  status(await join('ABCDEF'), 404, /No doctor has this key/);
  status(await join('short'), 404);
  status(await join('00000O'), 404);
  const asked = status(await join(key.toLowerCase().replace(/^(...)/, '$1 ')), 200);
  assert.equal(asked.approval, 'PENDING');
  assert.equal(asked.doctor.id, sOther.id);
  status(await join(key), 409, /waiting/);
  // Pending: on no list, cannot see the doctor, cannot book.
  const mineList = status(await P('GET', 'doctor', token), 200);
  assert.deepEqual(mineList.map((d) => d.id), [sDoctor.id]);
  const onList = status(await D('GET', 'patient?limit=100', sOther.token), 200).items.map((p) => p.id);
  assert.ok(!onList.includes(joiner.id));
  const waiting = status(await P('GET', 'patient/requests', token), 200);
  assert.equal(waiting.length, 1);
  assert.equal(waiting[0].approval, 'PENDING');
  // The doctor and the administrator both see it; another doctor does not.
  const seenByDoctor = status(await D('GET', 'patient-request', sOther.token), 200);
  const req = seenByDoctor.items.find((r) => r.patientId === joiner.id);
  assert.ok(req);
  assert.equal(req.mobile, joiner.mobile);
  assert.ok(!status(await D('GET', 'patient-request', sDoctor.token), 200).items.some((r) => r.patientId === joiner.id));
  assert.ok(status(await A('GET', `patient-request?doctorId=${sOther.id}`), 200).items.some((r) => r.id === req.id));
  status(await D('POST', `patient-request/${req.id}/approve`, sDoctor.token), 404);
  status(await D('POST', `patient-request/${req.id}/approve`, sOther.token), 204);
  status(await D('POST', `patient-request/${req.id}/approve`, sOther.token), 409);
  status(await D('POST', `patient-request/${req.id}/reject`, sOther.token), 409);
  assert.ok(status(await D('GET', 'patient?limit=100', sOther.token), 200).items.some((p) => p.id === joiner.id));
  assert.deepEqual((await P('GET', 'doctor', token).then((r) => status(r, 200))).map((d) => d.id).sort(), [sDoctor.id, sOther.id].sort());
  assert.equal(status(await P('GET', 'patient/requests', token), 200).length, 0);
  status(await join(key), 409, /already with this doctor/);
});

await check('a refused request can be sent again, and the administrator can answer too', async () => {
  const key = status(await A('GET', `doctor/${sOther.id}`), 200).accessKey;
  const joiner = await newPatient(sDoctor);
  const token = (await signIn(joiner.mobile)).accessToken;
  const join = () => call('POST', '/patient/patient/join', token, { key });
  status(await join(), 200);
  const first = status(await A('GET', `patient-request?doctorId=${sOther.id}`), 200).items.find((r) => r.patientId === joiner.id);
  status(await A('POST', `patient-request/${first.id}/reject`), 204);
  assert.equal(status(await P('GET', 'patient/requests', token), 200)[0].approval, 'REJECTED');
  const rejected = status(await A('GET', `patient-request?doctorId=${sOther.id}&approval=REJECTED`), 200).items;
  assert.ok(rejected.some((r) => r.id === first.id));
  status(await join(), 200);
  status(await A('POST', `patient-request/${first.id}/approve`), 204);
  assert.ok(status(await D('GET', 'patient?limit=100', sOther.token), 200).items.some((p) => p.id === joiner.id));
  status(await A('POST', 'patient-request/999999/approve'), 404);
  // A new key stops the old one from working.
  const fresh = status(await D('POST', 'doctor/access-key', sOther.token), 200).accessKey;
  const late = await newPatient(sDoctor);
  const lateToken = (await signIn(late.mobile)).accessToken;
  status(await call('POST', '/patient/patient/join', lateToken, { key }), 404);
  status(await call('POST', '/patient/patient/join', lateToken, { key: fresh }), 200);
  status(await call('POST', '/patient/patient/join', null, { key: fresh }), 401);
});

await check('joining is rate limited, and a doctor who cannot take bookings cannot be joined', async () => {
  const pending = await newDoctor({ status: 'PENDING' });
  const key = status(await A('GET', `doctor/${pending.id}`), 200).accessKey;
  const joiner = await newPatient(sDoctor);
  const token = (await signIn(joiner.mobile)).accessToken;
  status(await call('POST', '/patient/patient/join', token, { key }), 404);
  // Each request poses as its own client, so use one address to hit the limit.
  const same = () => fetch(`${API}/patient/patient/join`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}`, 'x-forwarded-for': '12.1.1.1' }, body: JSON.stringify({ key: 'ABCDEF' }) });
  const seen = [];
  for (let i = 0; i < 12; i++) seen.push((await same()).status);
  assert.ok(seen.includes(429), seen.join(','));
});

// ====================================================== nothing impossible
section('The database holds nothing impossible');
const none = async (query) => {
  const rows = await sql(query);
  assert.equal(rows.length, 0, JSON.stringify(rows.slice(0, 3)));
};
await check('no serial is held twice', () =>
  none(`SELECT "chamberTurnId", "appointmentDate", "reportSerial", "slotNumber" FROM appointment WHERE status <> 'CANCELLED' GROUP BY 1, 2, 3, 4 HAVING count(*) > 1`));
await check('only report shows hold a report serial', () =>
  none(`SELECT id FROM appointment WHERE "reportSerial" AND "visitKind" <> 'REPORT'`));
await check('no patient is twice in one turn on one date', () =>
  none(`SELECT "chamberTurnId", "appointmentDate", "patientId" FROM appointment WHERE status <> 'CANCELLED' GROUP BY 1, 2, 3 HAVING count(*) > 1`));
await check('no open appointment is on a doctor day off', () =>
  none(`SELECT a.id FROM appointment a JOIN doctor_off_date o ON o."doctorId" = a."doctorId" AND o.date = a."appointmentDate" AND o."deletedAt" IS NULL WHERE a.status IN ('PENDING', 'CONFIRMED')`));
await check('every history ends at the present status', () =>
  none(`SELECT a.id, a.status, l."toStatus" FROM appointment a JOIN LATERAL (SELECT "toStatus" FROM appointment_status_log WHERE "appointmentId" = a.id ORDER BY id DESC LIMIT 1) l ON true WHERE a.status::text <> l."toStatus"::text`));
await check("every appointment's turn belongs to its chamber and doctor", () =>
  none(`SELECT a.id FROM appointment a JOIN chamber c ON c.id = a."chamberId" WHERE c."doctorId" <> a."doctorId"
        UNION SELECT a.id FROM appointment a JOIN chamber_turn t ON t.id = a."chamberTurnId" JOIN chamber_day d ON d.id = t."chamberDayId" WHERE d."chamberId" <> a."chamberId"`));

await database.end();
console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) {
  console.log(failures.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}
