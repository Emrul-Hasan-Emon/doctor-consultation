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
await check('today can be completed but not marked no-show before its time', async () => {
  if (!aheadToday) return console.log('        (skipped: too close to midnight)');
  const row = await booked(t2, early, allDay, 0, { slotNumber: 143 });
  status(await mark(row, 'NO_SHOW'), 409, /before the slot/i);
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
  for (const value of ['SCHEDULED', 'CANCELLED', 'done', '', null]) status(await mark(row, value), 400);
  status(await cancel(row, 'x'.repeat(256)), 400);
  status(await cancel(row, 5), 400);
  status(await mark(row, 'COMPLETED'), 409, /before its date/);
  status(await mark(row, 'NO_SHOW'), 409, /before the slot/);
  assert.equal((await read(row)).status, 'SCHEDULED');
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
await check('completing and cancelling at once: one wins', async () => {
  const row = await booked(await newPatient(closer), closer, closing, 3);
  await sql('UPDATE appointment SET "appointmentDate" = $1, "slotNumber" = 901 WHERE id = $2', [day(-1), row.id]);
  const results = await Promise.all([mark(row, 'COMPLETED'), cancel(row), mark(row, 'NO_SHOW')]);
  assert.deepEqual(codes(results), [200, 409, 409]);
  // Put it back on a real serial for the final consistency check.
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
  assert.equal((await read(other)).status, 'SCHEDULED');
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
    const [left] = await sql(`SELECT count(*)::int AS n FROM appointment WHERE "doctorId" = $1 AND "appointmentDate" = $2 AND status = 'SCHEDULED'`, [doctor.id, day(4)]);
    assert.equal(left.n, 0);
  }
});

// ============================================== removing things while booking
section('Removing things while someone is booking');
const orphans = async (where, values) =>
  (await sql(`SELECT count(*)::int AS n FROM appointment a WHERE a.status = 'SCHEDULED' AND ${where}`, values))[0].n;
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

// ====================================================== nothing impossible
section('The database holds nothing impossible');
const none = async (query) => {
  const rows = await sql(query);
  assert.equal(rows.length, 0, JSON.stringify(rows.slice(0, 3)));
};
await check('no serial is held twice', () =>
  none(`SELECT "chamberTurnId", "appointmentDate", "slotNumber" FROM appointment WHERE status <> 'CANCELLED' GROUP BY 1, 2, 3 HAVING count(*) > 1`));
await check('no patient is twice in one turn on one date', () =>
  none(`SELECT "chamberTurnId", "appointmentDate", "patientId" FROM appointment WHERE status <> 'CANCELLED' GROUP BY 1, 2, 3 HAVING count(*) > 1`));
await check('no scheduled appointment is on a doctor day off', () =>
  none(`SELECT a.id FROM appointment a JOIN doctor_off_date o ON o."doctorId" = a."doctorId" AND o.date = a."appointmentDate" AND o."deletedAt" IS NULL WHERE a.status = 'SCHEDULED'`));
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
