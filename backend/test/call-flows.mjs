// Online calls: the doctor rings, the patient answers or turns it down, either
// hangs up, and every step is logged. The media service is not needed: tokens
// are signed here and its webhook calls are signed by this test. Run with
// `npm run test:flows`; run-flows.mjs gives it a throwaway database.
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
      'x-forwarded-for': `12.${(client >> 16) & 255}.${(client >> 8) & 255}.${client & 255}`,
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
const mobile = () => `0197${String(++sequence).padStart(7, '0')}`;
let serial = 900;

const division = await created('geo/division', { name: 'Callland' });
const district = await created('geo/district', {
  name: 'Call District',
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

const b64 = (value) => Buffer.from(value).toString('base64url');
/** Signs a webhook call the way the media service does. */
async function hook(event, { tamper = false, secret = SECRET } = {}) {
  const body = JSON.stringify(event);
  const head = b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const claims = b64(
    JSON.stringify({
      iss: KEY,
      nbf: now - 10,
      exp: now + 300,
      sha256: createHash('sha256').update(body).digest('base64'),
    }),
  );
  const signature = createHmac('sha256', secret)
    .update(`${head}.${claims}`)
    .digest('base64url');
  const response = await fetch(`${API}/call/webhook`, {
    method: 'POST',
    headers: {
      'content-type': 'application/webhook+json',
      authorization: `${head}.${claims}.${signature}`,
    },
    body: tamper ? body.replace('room', 'rooM') : body,
  });
  return response.status;
}
const seen = (room, identity, name) => ({
  event: name,
  room: { name: room },
  participant: { identity },
  createdAt: Math.floor(Date.now() / 1000),
});
const decode = (token) =>
  JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString());

const doctor = await newDoctor();
const online = await created('chamber', {
  doctorId: doctor.id,
  chamberType: 'ONLINE',
  days: everyDay(allDay),
});
const patient = await newPatient(doctor);
const visit = await liveVisit(doctor, patient, online);
const pToken = await patientToken(patient);
const callOf = (kind = 'VIDEO') =>
  D('POST', `call/appointment/${visit.id}`, doctor.token, { kind });
const events = async (id) =>
  (
    await sql(
      `SELECT type FROM call_event WHERE "callSessionId" = $1 ORDER BY id`,
      [id],
    )
  ).map((r) => r.type);

section('Who can call, and when');
await check(
  'only an online consultation that is in progress can be called',
  async () => {
    const other = await newDoctor();
    const own = await created('chamber', {
      doctorId: other.id,
      chamberType: 'SELF',
      ...place,
      address: 'x',
      name: 'Room',
      days: everyDay(allDay),
    });
    const inPerson = await liveVisit(other, await newPatient(other), own);
    status(
      await D('POST', `call/appointment/${inPerson.id}`, other.token, {
        kind: 'AUDIO',
      }),
      400,
      /online consultation/,
    );
    const date = day(3);
    const waiting = status(
      await A('POST', 'appointment', {
        patientId: (await newPatient(doctor)).id,
        doctorId: doctor.id,
        chamberId: online.id,
        turnId: online.days[weekdayOf(date)].turns.filter((t) => t.isActive)[0]
          .id,
        date,
      }),
      201,
    );
    status(
      await D('POST', `call/appointment/${waiting.id}`, doctor.token, {
        kind: 'AUDIO',
      }),
      400,
      /Start the consultation/,
    );
  },
);
await check(
  'the kind must be audio or video, and only the doctor of the visit may call',
  async () => {
    status(
      await D('POST', `call/appointment/${visit.id}`, doctor.token, {
        kind: 'HOLOGRAM',
      }),
      400,
    );
    status(
      await D('POST', `call/appointment/${visit.id}`, doctor.token, {}),
      400,
    );
    status(
      await D(
        'POST',
        `call/appointment/${visit.id}`,
        (await newDoctor()).token,
        { kind: 'AUDIO' },
      ),
      404,
    );
    status(
      await call('POST', `/doctor/call/appointment/${visit.id}`, pToken, {
        kind: 'AUDIO',
      }),
      403,
    );
    status(
      await call('POST', `/doctor/call/appointment/${visit.id}`, null, {
        kind: 'AUDIO',
      }),
      401,
    );
  },
);

section('Ringing, rejecting and calling again');
let first;
await check('the doctor rings and gets the way into the room', async () => {
  first = status(await callOf('AUDIO'), 201);
  assert.equal(first.session.status, 'RINGING');
  assert.equal(first.session.kind, 'AUDIO');
  assert.equal(first.url, process.env.LIVEKIT_URL);
  const claims = decode(first.token);
  assert.equal(claims.iss, KEY);
  assert.match(claims.sub, /^doctor-\d+$/);
  assert.equal(claims.video.roomJoin, true);
  assert.deepEqual(claims.video.canPublishSources, ['microphone']);
  assert.deepEqual(await events(first.session.id), [
    'INITIATED',
    'TOKEN_ISSUED',
  ]);
});
await check(
  'a second call cannot be started while one is ringing',
  async () => {
    status(await callOf(), 409, /already being called/);
  },
);
await check('the patient sees only their own ringing call', async () => {
  const mine = status(await P('GET', 'call/incoming', pToken), 200);
  assert.deepEqual(
    mine.map((c) => c.id),
    [first.session.id],
  );
  assert.match(mine[0].doctorName, /Dr\. Call/);
  const other = await patientToken(await newPatient(doctor));
  assert.deepEqual(status(await P('GET', 'call/incoming', other), 200), []);
  status(await P('POST', `call/${first.session.id}/answer`, other), 404);
  status(await P('POST', `call/${first.session.id}/reject`, other), 404);
});
await check(
  'the patient turns it down, and the doctor can ring again',
  async () => {
    const done = status(
      await P('POST', `call/${first.session.id}/reject`, pToken),
      200,
    );
    assert.equal(done.status, 'REJECTED');
    assert.equal(done.endReason, 'PATIENT_REJECTED');
    assert.ok(done.endedAt);
    assert.equal(done.durationSeconds, 0);
    assert.deepEqual(status(await P('GET', 'call/incoming', pToken), 200), []);
    status(
      await P('POST', `call/${first.session.id}/answer`, pToken),
      409,
      /turned down/,
    );
    assert.deepEqual(await events(first.session.id), [
      'INITIATED',
      'TOKEN_ISSUED',
      'REJECTED',
    ]);
  },
);
let second;
await check('the doctor hangs up while it rings, and rings again', async () => {
  second = status(await callOf('VIDEO'), 201);
  assert.deepEqual(decode(second.token).video.canPublishSources, [
    'microphone',
    'camera',
  ]);
  const done = status(
    await D('POST', `call/${second.session.id}/cancel`, doctor.token),
    200,
  );
  assert.equal(done.status, 'CANCELLED');
  assert.equal(done.endReason, 'DOCTOR_CANCELLED');
  status(
    await P('POST', `call/${second.session.id}/answer`, pToken),
    409,
    /before it was answered/,
  );
});
await check('a call nobody answers in time is missed', async () => {
  const ringing = status(await callOf(), 201);
  await sql(
    `UPDATE call_session SET "initiatedAt" = now() - interval '60 seconds', "ringingUntil" = now() - interval '15 seconds' WHERE id = $1`,
    [ringing.session.id],
  );
  status(
    await P('POST', `call/${ringing.session.id}/answer`, pToken),
    409,
    /missed/,
  );
  const row = (
    await sql(
      `SELECT status, "endReason", "durationSeconds" FROM call_session WHERE id = $1`,
      [ringing.session.id],
    )
  )[0];
  assert.deepEqual(row, {
    status: 'MISSED',
    endReason: 'RING_TIMEOUT',
    durationSeconds: 0,
  });
  assert.deepEqual(await events(ringing.session.id), [
    'INITIATED',
    'TOKEN_ISSUED',
    'MISSED',
  ]);
});

section('A call that is answered');
let third;
await check(
  'the patient answers and gets the way into the same room',
  async () => {
    third = status(await callOf(), 201);
    const joined = status(
      await P('POST', `call/${third.session.id}/answer`, pToken),
      200,
    );
    assert.equal(joined.session.status, 'ANSWERED');
    assert.ok(joined.session.answeredAt);
    const mine = decode(joined.token);
    assert.match(mine.sub, /^patient-\d+$/);
    assert.equal(mine.video.room, decode(third.token).video.room);
    status(await callOf(), 409, /already on/);
    status(
      await P('POST', `call/${third.session.id}/reject`, pToken),
      409,
      /already answered/,
    );
  },
);
await check(
  'either side can get a new way in after a drop, nobody else',
  async () => {
    assert.ok(
      status(
        await D('POST', `call/${third.session.id}/token`, doctor.token),
        200,
      ).token,
    );
    assert.ok(
      status(await P('POST', `call/${third.session.id}/token`, pToken), 200)
        .token,
    );
    status(
      await D(
        'POST',
        `call/${third.session.id}/token`,
        (await newDoctor()).token,
      ),
      404,
    );
    status(
      await D('POST', `call/${first.session.id}/token`, doctor.token),
      409,
      /not on/,
    );
  },
);
await check(
  'hanging up records who, why and the talk time without the ringing',
  async () => {
    await sql(
      `UPDATE call_session SET "answeredAt" = now() - interval '90 seconds' WHERE id = $1`,
      [third.session.id],
    );
    const done = status(
      await D('POST', `call/${third.session.id}/end`, doctor.token),
      200,
    );
    assert.equal(done.status, 'ENDED');
    assert.equal(done.endReason, 'DOCTOR_HANGUP');
    assert.ok(
      done.durationSeconds >= 89 && done.durationSeconds <= 93,
      `got ${done.durationSeconds}`,
    );
    const row = (
      await sql(
        `SELECT "endedByType", "endedById" FROM call_session WHERE id = $1`,
        [third.session.id],
      )
    )[0];
    assert.deepEqual(row, { endedByType: 'DOCTOR', endedById: doctor.id });
    // Hanging up twice changes nothing and logs nothing more.
    const again = status(
      await D('POST', `call/${third.session.id}/end`, doctor.token),
      200,
    );
    assert.equal(again.durationSeconds, done.durationSeconds);
    assert.equal(
      (await events(third.session.id)).filter((e) => e === 'ENDED').length,
      1,
    );
  },
);
await check('the patient can hang up too', async () => {
  const next = status(await callOf(), 201);
  status(await P('POST', `call/${next.session.id}/answer`, pToken), 200);
  const done = status(
    await P('POST', `call/${next.session.id}/end`, pToken),
    200,
  );
  assert.equal(done.endReason, 'PATIENT_HANGUP');
});

section('What the media service reports');
await check('only a call signed by the media service is believed', async () => {
  const live = status(await callOf(), 201);
  const room = decode(live.token).video.room;
  const event = seen(room, 'patient-1', 'participant_joined');
  assert.equal(
    await hook(event, { secret: 'not-the-secret-not-the-secret-12345' }),
    401,
  );
  assert.equal(await hook(event, { tamper: true }), 401);
  const bare = await fetch(`${API}/call/webhook`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{}',
  });
  assert.equal(bare.status, 401);
  status(await P('POST', `call/${live.session.id}/reject`, pToken), 200);
});
await check(
  'a call that drops is closed with the time of the drop',
  async () => {
    const live = status(await callOf(), 201);
    const room = decode(live.token).video.room;
    const patientId = `patient-${patient.id}`;
    const doctorId = `doctor-${doctor.id}`;
    assert.equal(await hook(seen(room, doctorId, 'participant_joined')), 200);
    status(await P('POST', `call/${live.session.id}/answer`, pToken), 200);
    assert.equal(await hook(seen(room, patientId, 'participant_joined')), 200);
    assert.equal(await hook(seen(room, patientId, 'participant_left')), 200);
    let row = (
      await sql(`SELECT status FROM call_session WHERE id = $1`, [
        live.session.id,
      ])
    )[0];
    assert.equal(row.status, 'ANSWERED', 'one side is still in the room');
    assert.equal(await hook(seen(room, doctorId, 'participant_left')), 200);
    row = (
      await sql(
        `SELECT status, "endReason", "endedByType" FROM call_session WHERE id = $1`,
        [live.session.id],
      )
    )[0];
    assert.deepEqual(row, {
      status: 'ENDED',
      endReason: 'DISCONNECTED',
      endedByType: null,
    });
    assert.deepEqual(await events(live.session.id), [
      'INITIATED',
      'TOKEN_ISSUED',
      'PARTICIPANT_JOINED',
      'ANSWERED',
      'TOKEN_ISSUED',
      'PARTICIPANT_JOINED',
      'PARTICIPANT_LEFT',
      'PARTICIPANT_LEFT',
      'ENDED',
    ]);
  },
);
await check(
  'a finished room ends the call that is still on, and unknown rooms are ignored',
  async () => {
    const live = status(await callOf(), 201);
    status(await P('POST', `call/${live.session.id}/answer`, pToken), 200);
    assert.equal(
      await hook({
        event: 'room_finished',
        room: { name: decode(live.token).video.room },
        createdAt: Math.floor(Date.now() / 1000),
      }),
      200,
    );
    const row = (
      await sql(`SELECT status, "endReason" FROM call_session WHERE id = $1`, [
        live.session.id,
      ])
    )[0];
    assert.deepEqual(row, { status: 'ENDED', endReason: 'DISCONNECTED' });
    assert.equal(
      await hook(seen('no-such-room', 'doctor-1', 'participant_left')),
      200,
    );
    assert.equal(
      await hook({ event: 'track_published', room: { name: 'x' } }),
      200,
    );
  },
);

section('The log');
await check(
  'the doctor and the admin see every attempt and the totals',
  async () => {
    const log = status(
      await D('GET', `call/appointment/${visit.id}`, doctor.token),
      200,
    );
    const rows = await sql(
      `SELECT status, "durationSeconds" FROM call_session WHERE "appointmentId" = $1`,
      [visit.id],
    );
    assert.equal(log.summary.attempts, rows.length);
    assert.equal(
      log.summary.rejected,
      rows.filter((r) => r.status === 'REJECTED').length,
    );
    assert.equal(log.summary.missed, 1);
    assert.equal(log.summary.cancelled, 1);
    assert.equal(
      log.summary.answered,
      rows.filter((r) => r.status === 'ENDED').length,
    );
    assert.equal(
      log.summary.totalSeconds,
      rows.reduce((sum, r) => sum + r.durationSeconds, 0),
    );
    assert.ok(log.summary.totalSeconds >= 89);
    const rejected = log.calls.find((c) => c.id === first.session.id);
    assert.deepEqual(
      rejected.events.map((e) => e.type),
      ['INITIATED', 'TOKEN_ISSUED', 'REJECTED'],
    );
    const forAdmin = status(
      await A('GET', `call/appointment/${visit.id}`),
      200,
    );
    assert.equal(forAdmin.summary.attempts, log.summary.attempts);
  },
);
await check(
  "nobody reads another doctor's log, and roles stay apart",
  async () => {
    status(
      await D('GET', `call/appointment/${visit.id}`, (await newDoctor()).token),
      404,
    );
    status(
      await call('GET', `/admin/call/appointment/${visit.id}`, pToken),
      403,
    );
    status(
      await call('GET', `/doctor/call/appointment/${visit.id}`, pToken),
      403,
    );
    status(await P('GET', 'call/incoming', doctor.token), 403);
  },
);
await check('no appointment has two live calls', async () => {
  const rows = await sql(
    `SELECT "appointmentId" FROM call_session WHERE status IN ('RINGING', 'ANSWERED') GROUP BY 1 HAVING count(*) > 1`,
  );
  assert.equal(rows.length, 0);
  await assert.rejects(
    sql(
      `INSERT INTO call_session ("appointmentId","doctorId","patientId",kind,status,room,"initiatedByType","initiatedById","initiatedAt","ringingUntil") SELECT $1,$2,$3,'AUDIO','RINGING','x1','DOCTOR',$2,now(),now() FROM generate_series(1,2) g(n)`,
      [visit.id, doctor.id, patient.id],
    ),
  );
});

section('Admin overview of all calls');
await check(
  'the admin sees live calls, lists them and ends a stuck one',
  async () => {
    // Make sure the visit has no live call, then start one.
    await sql(
      `UPDATE call_session SET status = 'MISSED', "endedAt" = now() WHERE "appointmentId" = $1 AND status IN ('RINGING','ANSWERED')`,
      [visit.id],
    );
    const started = status(await callOf('AUDIO'), 201).session;
    const overview = status(await A('GET', 'call/overview'), 200);
    assert.ok(overview.live >= 1 && overview.today >= 1);
    const list = status(await A('GET', 'call?status=RINGING'), 200);
    const row = list.items.find((c) => c.id === started.id);
    assert.ok(row, 'the live call is listed');
    assert.ok(row.doctorName && row.patientName);
    assert.equal(
      status(await A('GET', `call?doctorId=${doctor.id + 9999}`), 200).meta
        .total,
      0,
    );
    const ended = status(await A('POST', `call/${started.id}/end`), 201);
    assert.equal(ended.status, 'CANCELLED');
    assert.equal(ended.endReason, 'ADMIN_ENDED');
    status(await A('POST', `call/${started.id}/end`), 409);
    status(await A('POST', 'call/99999999/end'), 404);
    // A doctor cannot use the admin routes.
    status(await call('GET', '/admin/call', doctor.token), 403);
  },
);

await check(
  'a ringing call nobody opens is marked missed by the background sweep',
  async () => {
    await sql(
      `UPDATE call_session SET status = 'MISSED', "endedAt" = now() WHERE "appointmentId" = $1 AND status IN ('RINGING','ANSWERED')`,
      [visit.id],
    );
    const [row] = await sql(
      `INSERT INTO call_session ("appointmentId","doctorId","patientId",kind,status,room,"initiatedByType","initiatedById","initiatedAt","ringingUntil") VALUES ($1,$2,$3,'AUDIO','RINGING','sweep-room','DOCTOR',$2,now() - interval '2 minutes',now() - interval '1 minute') RETURNING id`,
      [visit.id, doctor.id, patient.id],
    );
    // Nobody asks about this visit: only the sweep (every 30 seconds) can close it.
    let state = 'RINGING';
    for (let i = 0; i < 40 && state === 'RINGING'; i++) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      [{ status: state }] = await sql(
        `SELECT status FROM call_session WHERE id = $1`,
        [row.id],
      );
    }
    assert.equal(state, 'MISSED');
  },
);

await database.end();
console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) {
  console.log(failures.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}
