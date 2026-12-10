// Chamber change history, the doctor's password, the dashboard counts and who booked.
// Run with `npm run test:flows`; run-flows.mjs gives it a throwaway database.
import assert from 'node:assert/strict';
import { createHash, createHmac } from 'node:crypto';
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
const KEY = process.env.LIVEKIT_API_KEY;
const SECRET = process.env.LIVEKIT_API_SECRET;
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
    console.log(
      `  FAIL  ${label}\n        ${error.message.split('\n').slice(0, 6).join('\n        ')}`,
    );
  }
}

let client = 0;
async function call(method, path, token, body) {
  client++;
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      'x-forwarded-for': `13.${(client >> 16) & 255}.${(client >> 8) & 255}.${client & 255}`,
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body && JSON.stringify(body),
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

const login = async (role, identifier, password = PASSWORD) =>
  status(
    await call('POST', `/auth/${role}/login`, null, { identifier, password }),
    200,
  ).accessToken;
const admin = await login(
  'admin',
  process.env.SEED_ADMIN_MOBILE,
  process.env.SEED_ADMIN_PASSWORD,
);
const A = (method, path, body) => call(method, `/admin/${path}`, admin, body);
const D = (method, path, token, body) =>
  call(method, `/doctor/${path}`, token, body);
const P = (method, path, token, body) =>
  call(method, `/patient/${path}`, token, body);
const created = async (path, body) => status(await A('POST', path, body), 201);

const dhaka = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' });
const day = (n) => dhaka.format(Date.now() + n * 864e5);
const weekdayOf = (date) => (new Date(`${date}T00:00:00Z`).getUTCDay() + 1) % 7;
const everyDay = (turn) =>
  [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
    weekday,
    isOff: false,
    turns: [turn],
  }));
const allDay = {
  startTime: '00:00',
  endTime: '23:50',
  maxPatients: 143,
  slotDurationMinutes: 10,
};

let sequence = 0;
const mobile = () => `0196${String(++sequence).padStart(7, '0')}`;
let serial = 900;

const division = await created('geo/division', { name: 'Historyland' });
const district = await created('geo/district', {
  name: 'History District',
  divisionId: division.id,
});
const place = { divisionId: division.id, districtId: district.id };

async function newDoctor() {
  const number = mobile();
  const doctor = await created('doctor', {
    name: `Dr. Call ${number.slice(-4)}`,
    mobile: number,
    password: PASSWORD,
    status: 'APPROVED',
    fee: 500,
  });
  return { ...doctor, token: await login('doctor', number) };
}
const newPatient = (doctor) =>
  created('patient', {
    name: 'Call Patient',
    mobile: mobile(),
    ...place,
    doctorIds: [doctor.id],
  });
const patientToken = async (patient) => {
  await sql(`DELETE FROM otp_challenge WHERE mobile = $1`, [patient.mobile]);
  const sent = status(
    await call('POST', '/auth/patient/otp/request', null, {
      mobile: patient.mobile,
    }),
    200,
  );
  return status(
    await call('POST', '/auth/patient/otp/verify', null, {
      mobile: patient.mobile,
      code: sent.devCode,
    }),
    200,
  ).accessToken;
};

/** An online visit that is in progress: moved to a past date, which the API refuses to do itself. */
async function liveVisit(doctor, patient, chamber) {
  const date = day(2);
  const row = status(
    await A('POST', 'appointment', {
      patientId: patient.id,
      doctorId: doctor.id,
      chamberId: chamber.id,
      turnId: chamber.days[weekdayOf(date)].turns.filter((t) => t.isActive)[0]
        .id,
      date,
    }),
    201,
  );
  await sql(
    'UPDATE appointment SET "appointmentDate" = $1, "slotNumber" = $2 WHERE id = $3',
    [day(-1), ++serial, row.id],
  );
  status(
    await D('PATCH', `appointment/${row.id}/status`, doctor.token, {
      status: 'IN_PROGRESS',
    }),
    200,
  );
  return row;
}

const doctor = await newDoctor();
const own = await created('chamber', {
  doctorId: doctor.id,
  chamberType: 'SELF',
  ...place,
  address: 'Road 1',
  name: 'History Room',
  days: [
    {
      weekday: 0,
      isOff: false,
      turns: [
        {
          startTime: '10:00',
          endTime: '12:00',
          maxPatients: 8,
          slotDurationMinutes: 15,
        },
      ],
    },
  ],
});
const changes = async (token, id = own.id) =>
  status(await D('GET', `chamber/${id}/changes`, token), 200);
const fieldOf = (entry, name) => entry.changes.find((c) => c.field === name);

section('Chamber change history');
await check('creating a chamber is logged with who made it', async () => {
  const page = await changes(doctor.token);
  assert.equal(page.items.length, 1);
  const [entry] = page.items;
  assert.equal(entry.kind, 'CREATED');
  assert.equal(entry.changedByType, 'ADMIN');
  assert.ok(entry.changedByName);
  assert.equal(fieldOf(entry, 'fee').to, 500);
  assert.equal(fieldOf(entry, 'schedule').from, null);
});
await check(
  'an update keeps old and new value of changed fields only',
  async () => {
    status(
      await D('PATCH', `chamber/${own.id}`, doctor.token, {
        fee: 650,
        description: 'Second floor',
      }),
      200,
    );
    const [entry] = (await changes(doctor.token)).items;
    assert.equal(entry.kind, 'UPDATED');
    assert.equal(entry.changedByType, 'DOCTOR');
    assert.deepEqual(entry.changes.map((c) => c.field).sort(), [
      'description',
      'fee',
    ]);
    assert.equal(fieldOf(entry, 'fee').from, 500);
    assert.equal(fieldOf(entry, 'fee').to, 650);
    assert.equal(fieldOf(entry, 'description').from, null);
  },
);
await check('saving without a change writes nothing', async () => {
  const before = (await changes(doctor.token)).meta.total;
  status(
    await D('PATCH', `chamber/${own.id}`, doctor.token, { fee: 650 }),
    200,
  );
  assert.equal((await changes(doctor.token)).meta.total, before);
});
await check('a changed fee plan and schedule are logged', async () => {
  status(
    await D('PATCH', `chamber/${own.id}`, doctor.token, {
      feeRules: [
        { kind: 'CONSULTATION', withinValue: 1, withinUnit: 'MONTH', fee: 300 },
      ],
    }),
    200,
  );
  const [plan] = (await changes(doctor.token)).items;
  assert.equal(fieldOf(plan, 'feeRules').to.length, 1);
  status(
    await D('PUT', `chamber/${own.id}/schedule`, doctor.token, {
      days: [
        {
          weekday: 0,
          isOff: false,
          turns: [
            {
              startTime: '10:00',
              endTime: '13:00',
              maxPatients: 12,
              slotDurationMinutes: 15,
            },
          ],
        },
      ],
    }),
    200,
  );
  const [entry] = (await changes(doctor.token)).items;
  assert.equal(entry.kind, 'SCHEDULE_CHANGED');
  assert.match(fieldOf(entry, 'schedule').from[0], /10:00-12:00/);
  assert.match(fieldOf(entry, 'schedule').to[0], /10:00-13:00/);
});
await check(
  'an admin change shows in the doctor history as the admin',
  async () => {
    status(
      await A('PATCH', `chamber/${own.id}`, { advanceBookingDays: 45 }),
      200,
    );
    const [entry] = (await changes(doctor.token)).items;
    assert.equal(entry.changedByType, 'ADMIN');
    assert.equal(fieldOf(entry, 'advanceBookingDays').from, 30);
    const viaAdmin = status(
      await A('GET', `chamber/${own.id}/changes?limit=2`),
      200,
    );
    assert.equal(viaAdmin.items.length, 2);
    assert.ok(viaAdmin.meta.total >= 5);
  },
);
await check('history paginates and is private to the owner', async () => {
  const page = status(
    await D('GET', `chamber/${own.id}/changes?limit=2&page=2`, doctor.token),
    200,
  );
  assert.equal(page.meta.page, 2);
  const other = await newDoctor();
  const seen = status(
    await D('GET', `chamber/${own.id}/changes`, other.token),
    200,
  );
  assert.equal(seen.items.length, 0);
});
await check('deleting a chamber is logged', async () => {
  const gone = await created('chamber', {
    doctorId: doctor.id,
    chamberType: 'SELF',
    ...place,
    address: 'Road 9',
    name: 'Temporary',
    days: [
      {
        weekday: 2,
        isOff: false,
        turns: [
          {
            startTime: '16:00',
            endTime: '17:00',
            maxPatients: 4,
            slotDurationMinutes: 15,
          },
        ],
      },
    ],
  });
  status(await D('DELETE', `chamber/${gone.id}`, doctor.token), 204);
  const [entry] = (await changes(doctor.token, gone.id)).items;
  assert.equal(entry.kind, 'DELETED');
});

section('Doctor password');
await check('the doctor changes it with the current one', async () => {
  const bad = await D('POST', 'doctor/password', doctor.token, {
    currentPassword: 'nope-nope-1',
    newPassword: 'Brand-New-Pass-3',
  });
  status(bad, 400, /current password is wrong/);
  status(
    await D('POST', 'doctor/password', doctor.token, {
      currentPassword: PASSWORD,
      newPassword: PASSWORD,
    }),
    400,
    /differ/,
  );
  status(
    await call('POST', '/doctor/doctor/password', doctor.token, {
      currentPassword: PASSWORD,
      newPassword: 'Brand-New-Pass-3',
    }),
    204,
  );
  await login('doctor', doctor.mobile, 'Brand-New-Pass-3');
  status(
    await call('POST', '/auth/doctor/login', null, {
      identifier: doctor.mobile,
      password: PASSWORD,
    }),
    401,
  );
});

section('Dashboard numbers and who booked');
await check('summary counts staff and every status', async () => {
  const fresh = await newDoctor();
  const room = await created('chamber', {
    doctorId: fresh.id,
    chamberType: 'ONLINE',
    days: everyDay(allDay),
  });
  const visit = await liveVisit(fresh, await newPatient(fresh), room);
  const summary = status(
    await D('GET', 'appointment/summary', fresh.token),
    200,
  );
  assert.equal(summary.staff, 0);
  assert.equal(summary.allTime.total, 1);
  assert.equal(summary.allTime.inProgress, 1);
  const detail = status(
    await D('GET', `appointment/${visit.id}`, fresh.token),
    200,
  );
  assert.equal(detail.bookedByType, 'ADMIN');
  assert.ok(detail.bookedByName);
});

section('Patient arrival for the queue');
await check(
  'arrival is noted for a waiting visit of today and can be undone',
  async () => {
    const doc = await newDoctor();
    const room = await created('chamber', {
      doctorId: doc.id,
      chamberType: 'ONLINE',
      days: everyDay(allDay),
    });
    const patient = await newPatient(doc);
    const date = day(2);
    const row = status(
      await A('POST', 'appointment', {
        patientId: patient.id,
        doctorId: doc.id,
        chamberId: room.id,
        turnId: room.days[weekdayOf(date)].turns.filter((t) => t.isActive)[0]
          .id,
        date,
      }),
      201,
    );
    // Not today yet.
    status(
      await D('POST', `appointment/${row.id}/arrival`, doc.token, {
        arrived: true,
      }),
      409,
      /on the day/,
    );
    await sql(
      'UPDATE appointment SET "appointmentDate" = $1, "slotNumber" = $2 WHERE id = $3',
      [day(0), ++serial, row.id],
    );
    const marked = status(
      await D('POST', `appointment/${row.id}/arrival`, doc.token, {
        arrived: true,
      }),
      200,
    );
    assert.ok(marked.arrivedAt);
    const again = status(
      await D('POST', `appointment/${row.id}/arrival`, doc.token, {
        arrived: true,
      }),
      200,
    );
    assert.equal(again.arrivedAt, marked.arrivedAt);
    const listed = status(
      await D('GET', `appointment?date=${day(0)}`, doc.token),
      200,
    );
    assert.ok(listed.items.find((i) => i.id === row.id).arrivedAt);
    const other = await newDoctor();
    status(
      await D('POST', `appointment/${row.id}/arrival`, other.token, {
        arrived: false,
      }),
      404,
    );
    const undone = status(
      await D('POST', `appointment/${row.id}/arrival`, doc.token, {
        arrived: false,
      }),
      200,
    );
    assert.equal(undone.arrivedAt, null);
    status(
      await D('PATCH', `appointment/${row.id}/status`, doc.token, {
        status: 'IN_PROGRESS',
      }),
      200,
    );
    status(
      await D('POST', `appointment/${row.id}/arrival`, doc.token, {
        arrived: true,
      }),
      409,
      /waiting/,
    );
  },
);

section('Status history with notes');
await check(
  'each change keeps its note and who made it, for all three roles',
  async () => {
    const doc = await newDoctor();
    const room = await created('chamber', {
      doctorId: doc.id,
      chamberType: 'ONLINE',
      days: everyDay(allDay),
    });
    const patient = await newPatient(doc);
    const date = day(2);
    const row = status(
      await A('POST', 'appointment', {
        patientId: patient.id,
        doctorId: doc.id,
        chamberId: room.id,
        turnId: room.days[weekdayOf(date)].turns.filter((t) => t.isActive)[0]
          .id,
        date,
      }),
      201,
    );
    await sql(
      'UPDATE appointment SET "appointmentDate" = $1, "slotNumber" = $2 WHERE id = $3',
      [day(0), ++serial, row.id],
    );
    status(
      await D('PATCH', `appointment/${row.id}/status`, doc.token, {
        status: 'IN_PROGRESS',
        note: 'Came early',
      }),
      200,
    );
    status(
      await A('PATCH', `appointment/${row.id}/status`, {
        status: 'COMPLETED',
        note: 'Closed by the office',
      }),
      200,
    );
    const token = await patientToken(patient);
    const views = [
      status(await A('GET', `appointment/${row.id}`), 200),
      status(await D('GET', `appointment/${row.id}`, doc.token), 200),
      status(await P('GET', `appointment/${row.id}`, token), 200),
    ];
    for (const v of views) {
      const log = v.statusLog.filter((l) => l.fromStatus);
      assert.deepEqual(
        log.map((l) => [l.toStatus, l.reason, l.actorType]),
        [
          ['IN_PROGRESS', 'Came early', 'DOCTOR'],
          ['COMPLETED', 'Closed by the office', 'ADMIN'],
        ],
      );
      assert.ok(log.every((l) => l.actorName));
    }
  },
);

await database.end();
console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) {
  console.log(failures.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}
