// The patient app: sign in and register by code, profile, doctors and bookings
// as cursor lists, medical documents, and several prescriptions per visit. Run
// with `npm run test:flows`; run-flows.mjs gives it a throwaway database.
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
const mobile = () => `0195${String(++sequence).padStart(7, '0')}`;
let serial = 900;

const division = await created('geo/division', { name: 'Appland' });
const district = await created('geo/district', {
  name: 'App District',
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

const upload = async (path, token, bytes, mime, fields = {}) => {
  client++;
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, String(v));
  form.append('file', new Blob([bytes], { type: mime }), 'file');
  const response = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: {
      'x-forwarded-for': `13.0.${(client >> 8) & 255}.${client & 255}`,
      authorization: `Bearer ${token}`,
    },
    body: form,
  });
  return {
    status: response.status,
    data: await response.json().catch(() => null),
  };
};
const PNG = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.alloc(200, 1),
]);
let unique = 0;
const tag = () => Buffer.from(`#${++unique}-${Date.now()}`);
const png = (bytes = 0, same = false) =>
  Buffer.concat([PNG, Buffer.alloc(bytes), same ? Buffer.alloc(0) : tag()]);
const pdf = (bytes = 0) =>
  Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(bytes, 32), tag()]);
const MB = 1024 * 1024;

const doctor = await newDoctor();
const second = await newDoctor();
const online = await created('chamber', {
  doctorId: doctor.id,
  chamberType: 'ONLINE',
  days: everyDay(allDay),
});
const onlineTwo = await created('chamber', {
  doctorId: second.id,
  chamberType: 'ONLINE',
  days: everyDay(allDay),
});

section('Sign in and registration by code');
const newNumber = mobile();
let newToken;
await check('a number nobody used gets a code', async () => {
  const sent = status(
    await call('POST', '/auth/patient/otp/request', null, {
      mobile: newNumber,
    }),
    200,
  );
  assert.ok(sent.devCode, 'the code is echoed in tests');
});
await check('a wrong code is refused and registers nobody', async () => {
  status(
    await call('POST', '/auth/patient/otp/verify', null, {
      mobile: newNumber,
      code: '000000',
    }),
    401,
  );
  const rows = await sql(
    `SELECT 1 FROM user_account WHERE mobile = $1 AND type = 'PATIENT'`,
    [newNumber],
  );
  assert.equal(rows.length, 0);
});
await check(
  'the right code registers the patient and signs them in',
  async () => {
    await sql(`DELETE FROM otp_challenge WHERE mobile = $1`, [newNumber]);
    const sent = status(
      await call('POST', '/auth/patient/otp/request', null, {
        mobile: newNumber,
      }),
      200,
    );
    const tokens = status(
      await call('POST', '/auth/patient/otp/verify', null, {
        mobile: newNumber,
        code: sent.devCode,
      }),
      200,
    );
    assert.ok(tokens.accessToken);
    newToken = tokens;
    const profile = status(
      await call('GET', '/patient/patient/profile', tokens.accessToken),
      200,
    );
    assert.equal(profile.mobile, newNumber);
    assert.equal(
      profile.profileComplete,
      false,
      'named by the number until they say who they are',
    );
  },
);
await check('a patient stays signed in for two weeks', async () => {
  const [row] = await sql(
    `SELECT EXTRACT(EPOCH FROM ("expiresAt" - now())) / 86400 AS days FROM auth_token t JOIN user_account a ON a.id = t."accountId" WHERE a.mobile = $1 ORDER BY t.id DESC LIMIT 1`,
    [newNumber],
  );
  assert.ok(
    Number(row.days) > 13.9 && Number(row.days) <= 14.01,
    `got ${row.days} days`,
  );
});
await check('signing in again uses the same patient', async () => {
  await sql(`DELETE FROM otp_challenge WHERE mobile = $1`, [newNumber]);
  const sent = status(
    await call('POST', '/auth/patient/otp/request', null, {
      mobile: newNumber,
    }),
    200,
  );
  status(
    await call('POST', '/auth/patient/otp/verify', null, {
      mobile: newNumber,
      code: sent.devCode,
    }),
    200,
  );
  const rows = await sql(
    `SELECT 1 FROM user_account WHERE mobile = $1 AND type = 'PATIENT'`,
    [newNumber],
  );
  assert.equal(rows.length, 1);
});
await check('a bad number is refused', async () => {
  status(
    await call('POST', '/auth/patient/otp/request', null, { mobile: '12345' }),
    400,
  );
});

section('Profile');
const patient = await newPatient(doctor);
const pToken = await patientToken(patient);
await check(
  'the patient fills in their details and age is worked out',
  async () => {
    const done = status(
      await call('PUT', '/patient/patient/profile', pToken, {
        name: 'Rina Akter',
        gender: 'FEMALE',
        dateOfBirth: '1990-05-17',
        heightCm: 158.5,
        weightKg: 61,
        bloodGroup: 'O+',
      }),
      200,
    );
    assert.equal(done.gender, 'FEMALE');
    assert.equal(done.heightCm, 158.5);
    assert.ok(done.age >= 30 && done.age < 60);
    assert.equal(done.profileComplete, true);
  },
);
await check('a bad blood group, height or date is refused', async () => {
  status(
    await call('PUT', '/patient/patient/profile', pToken, { bloodGroup: 'Z+' }),
    400,
  );
  status(
    await call('PUT', '/patient/patient/profile', pToken, { heightCm: 5 }),
    400,
  );
  status(
    await call('PUT', '/patient/patient/profile', pToken, {
      dateOfBirth: '1990-02-30',
    }),
    400,
  );
});
await check('the mobile number cannot be changed', async () => {
  status(
    await call('PUT', '/patient/patient/profile', pToken, {
      mobile: '01999999999',
    }),
    400,
  );
});
await check(
  'a booking starts the prescription with the profile details',
  async () => {
    const visit = await liveVisit(doctor, patient, online);
    const read = status(
      await D('GET', `appointment/${visit.id}`, doctor.token),
      200,
    );
    assert.equal(read.patientDetails.gender, 'Female');
    assert.equal(read.patientDetails.height, 158.5);
    assert.equal(read.patientDetails.weight, 61);
    assert.ok(read.patientDetails.age >= 30);
    patient.visit = visit;
  },
);

section('Doctors and bookings as cursor lists');
const link = (d) =>
  sql(
    `INSERT INTO doctor_patient ("doctorId", "patientId", approval, "isActive") VALUES ($1, $2, 'APPROVED', true) ON CONFLICT DO NOTHING`,
    [d.id, patient.id],
  );
await link(second);
await check('my doctors come in pages with a cursor', async () => {
  const first = status(
    await call('GET', '/patient/doctor/browse?limit=1', pToken),
    200,
  );
  assert.equal(first.items.length, 1);
  assert.ok(first.nextCursor);
  const next = status(
    await call(
      'GET',
      `/patient/doctor/browse?limit=1&cursor=${first.nextCursor}`,
      pToken,
    ),
    200,
  );
  assert.equal(next.items.length, 1);
  assert.notEqual(next.items[0].id, first.items[0].id);
  assert.equal(next.nextCursor, null);
});
await check('doctors can be searched by name', async () => {
  const found = status(
    await call(
      'GET',
      `/patient/doctor/browse?search=${encodeURIComponent(doctor.name)}`,
      pToken,
    ),
    200,
  );
  assert.deepEqual(
    found.items.map((d) => d.id),
    [doctor.id],
  );
});
await check('a doctor I am not linked to reads as missing', async () => {
  const stranger = await newDoctor();
  status(await call('GET', `/patient/doctor/${stranger.id}`, pToken), 404);
  status(await call('GET', `/patient/doctor/${doctor.id}`, pToken), 200);
});
await check(
  'my bookings under a doctor are a cursor list with the doctor picture field',
  async () => {
    const visit2 = await liveVisit(second, patient, onlineTwo);
    const all = status(
      await call('GET', '/patient/appointment/feed?limit=1', pToken),
      200,
    );
    assert.equal(all.items.length, 1);
    assert.ok(all.nextCursor);
    assert.ok('profilePicUrl' in all.items[0].doctor);
    const mine = status(
      await call(
        'GET',
        `/patient/appointment/feed?doctorId=${doctor.id}`,
        pToken,
      ),
      200,
    );
    assert.ok(
      mine.items.length >= 1 &&
        mine.items.every((a) => a.doctor.id === doctor.id),
    );
    assert.ok(visit2.id);
  },
);

section('Medical documents');
let doc;
await check('a patient adds an image to a booking', async () => {
  doc = status(
    await upload('/patient/document', pToken, png(), 'image/png', {
      appointmentId: patient.visit.id,
      title: 'Blood report',
      description: 'Fasting',
    }),
    201,
  );
  assert.equal(doc.kind, 'IMAGE');
  assert.equal(doc.description, 'Fasting');
  assert.deepEqual(
    doc.attachedTo.map((b) => b.doctorId),
    [doctor.id],
    'it is shared with the doctor of the booking',
  );
});
await check(
  'a PDF is fine, and a file that is neither is refused',
  async () => {
    status(
      await upload('/patient/document', pToken, pdf(1000), 'application/pdf', {
        appointmentId: patient.visit.id,
      }),
      201,
    );
    status(
      await upload(
        '/patient/document',
        pToken,
        Buffer.from('just text, not a picture'),
        'text/plain',
        {},
      ),
      400,
      /image .* or a PDF/,
    );
  },
);
await check('an image over 2 MB and a PDF over 10 MB say so', async () => {
  status(
    await upload('/patient/document', pToken, png(2 * MB), 'image/png', {}),
    400,
    /2 MB/,
  );
  status(
    await upload(
      '/patient/document',
      pToken,
      pdf(10 * MB),
      'application/pdf',
      {},
    ),
    400,
    /10 MB/,
  );
  status(
    await upload(
      '/patient/document',
      pToken,
      pdf(5 * MB),
      'application/pdf',
      {},
    ),
    201,
  );
});
await check("a patient cannot attach to someone else's booking", async () => {
  const other = await newPatient(doctor);
  status(
    await upload(
      '/patient/document',
      await patientToken(other),
      png(),
      'image/png',
      { appointmentId: patient.visit.id },
    ),
    404,
  );
});
await check(
  'the same file is kept once, and sharing it again adds no copy',
  async () => {
    const bytes = png(0, true);
    const first = status(
      await upload('/patient/document', pToken, bytes, 'image/png', {
        title: 'Once',
      }),
      201,
    );
    assert.equal(first.duplicate, undefined);
    assert.deepEqual(first.attachedTo, []);
    const again = status(
      await upload('/patient/document', pToken, bytes, 'image/png', {
        appointmentId: patient.visit.id,
      }),
      201,
    );
    assert.equal(again.id, first.id);
    assert.equal(again.duplicate, true);
    assert.equal(again.attachedTo.length, 1);
    assert.equal(
      (await sql(`SELECT 1 FROM medical_document WHERE id = $1`, [first.id]))
        .length,
      1,
    );
    doc = again;
  },
);
await check('the title and note can be changed', async () => {
  const changed = status(
    await call('PATCH', `/patient/document/${doc.id}`, pToken, {
      title: 'Chest X-ray',
      description: '',
    }),
    200,
  );
  assert.equal(changed.title, 'Chest X-ray');
  assert.equal(changed.description, null);
  status(
    await call(
      'PATCH',
      `/patient/document/${doc.id}`,
      await patientToken(await newPatient(doctor)),
      { title: 'x' },
    ),
    404,
  );
});
await check(
  'a document of the bag is shared with another booking, and unshared',
  async () => {
    const other = await liveVisit(second, patient, onlineTwo);
    status(
      await call('PUT', `/patient/document/appointment/${other.id}`, pToken, {
        documentIds: [doc.id],
      }),
      204,
    );
    const both = status(
      await call('GET', `/patient/document?doctorId=${second.id}`, pToken),
      200,
    );
    assert.ok(both.items.some((d) => d.id === doc.id));
    // The second doctor sees it for their booking only.
    const theirs = status(
      await call(
        'GET',
        `/doctor/document?appointmentId=${other.id}`,
        second.token,
      ),
      200,
    );
    assert.deepEqual(
      theirs.items
        .find((d) => d.id === doc.id)
        .attachedTo.map((b) => b.doctorId),
      [second.id],
    );
    status(
      await call(
        'DELETE',
        `/patient/document/appointment/${other.id}/${doc.id}`,
        pToken,
      ),
      204,
    );
    const gone = status(
      await call(
        'GET',
        `/doctor/document?patientId=${patient.id}`,
        second.token,
      ),
      200,
    );
    assert.ok(!gone.items.some((d) => d.id === doc.id));
    status(
      await call(
        'DELETE',
        `/patient/document/appointment/${other.id}/${doc.id}`,
        pToken,
      ),
      404,
    );
    // Someone else's document cannot be shared.
    const stranger = await newPatient(doctor);
    status(
      await call(
        'PUT',
        `/patient/document/appointment/${other.id}`,
        await patientToken(stranger),
        { documentIds: [doc.id] },
      ),
      404,
    );
  },
);
await check(
  'the doctor adds one to their own booking and sees what is shared with them',
  async () => {
    const given = status(
      await upload('/doctor/document', doctor.token, png(), 'image/png', {
        appointmentId: patient.visit.id,
        title: 'Scan',
      }),
      201,
    );
    assert.equal(given.uploadedBy.type, 'DOCTOR');
    const seen = status(
      await D(
        'GET',
        `document?appointmentId=${patient.visit.id}`,
        doctor.token,
      ),
      200,
    );
    assert.ok(seen.items.length >= 3);
    status(await D('GET', 'document', doctor.token), 400);
    // It lands in the patient's bag too.
    const bag = status(await call('GET', '/patient/document', pToken), 200);
    assert.ok(bag.items.some((d) => d.id === given.id));
  },
);
await check(
  "a doctor cannot add to another doctor's booking or see what is not shared",
  async () => {
    status(
      await upload('/doctor/document', second.token, png(), 'image/png', {
        appointmentId: patient.visit.id,
      }),
      404,
    );
    const none = status(
      await D('GET', `document?patientId=${patient.id}`, second.token),
      200,
    );
    assert.ok(
      none.items.every((d) =>
        d.attachedTo.every((b) => b.doctorId === second.id),
      ),
    );
  },
);
await check('the admin sees them all', async () => {
  const all = status(await A('GET', `document?patientId=${patient.id}`), 200);
  assert.ok(all.items.length >= 4);
  const added = status(
    await upload('/admin/document', admin, png(), 'image/png', {
      appointmentId: patient.visit.id,
    }),
    201,
  );
  assert.equal(added.uploadedBy.type, 'ADMIN');
});
await check(
  'documents come as a cursor list and a patient removes one everywhere',
  async () => {
    const first = status(
      await call('GET', '/patient/document?limit=2', pToken),
      200,
    );
    assert.equal(first.items.length, 2);
    assert.ok(first.nextCursor);
    const filtered = status(
      await call('GET', `/patient/document?doctorId=${doctor.id}`, pToken),
      200,
    );
    assert.ok(
      filtered.items.every((d) =>
        d.attachedTo.some((b) => b.doctorId === doctor.id),
      ),
    );
    status(await call('DELETE', `/patient/document/${doc.id}`, pToken), 204);
    const after = status(
      await call(
        'GET',
        `/patient/document?appointmentId=${patient.visit.id}`,
        pToken,
      ),
      200,
    );
    assert.ok(!after.items.some((d) => d.id === doc.id));
    const theirs = status(
      await D(
        'GET',
        `document?appointmentId=${patient.visit.id}`,
        doctor.token,
      ),
      200,
    );
    assert.ok(
      !theirs.items.some((d) => d.id === doc.id),
      'gone for the doctor',
    );
    status(await call('DELETE', `/patient/document/${doc.id}`, pToken), 404);
    // Soft delete: the row and its file are kept.
    const row = await sql(
      `SELECT "deletedAt", "filePath" FROM medical_document WHERE id = $1`,
      [doc.id],
    );
    assert.ok(row[0].deletedAt);
    const links = await sql(
      `SELECT "deletedAt" FROM appointment_document WHERE "documentId" = $1`,
      [doc.id],
    );
    assert.ok(links.length >= 1 && links.every((l) => l.deletedAt));
  },
);

section('Several prescriptions for one visit');
const rx = patient.visit;
let first;
const write = (draft, text, token = doctor.token) =>
  D('PUT', `diagnosis/${draft.id}`, token, {
    items: [{ kind: 'ADVICE', text }],
    medicines: [],
  });
await check(
  'a doctor writes and completes the first prescription',
  async () => {
    first = status(
      await D('POST', `diagnosis/appointment/${rx.id}`, doctor.token),
      200,
    );
    assert.equal(first.sequence, 1);
    status(await write(first, 'Rest'), 200);
    status(
      await D('POST', `diagnosis/${first.id}/complete`, doctor.token),
      200,
    );
  },
);
await check('opening a completed visit does not start another', async () => {
  const again = status(
    await D('POST', `diagnosis/appointment/${rx.id}`, doctor.token),
    200,
  );
  assert.equal(again.id, first.id);
});
await check('a second and third can follow, a fourth cannot', async () => {
  const second1 = status(
    await D('POST', `diagnosis/appointment/${rx.id}/another`, doctor.token),
    200,
  );
  assert.equal(second1.sequence, 2);
  status(
    await D('POST', `diagnosis/appointment/${rx.id}/another`, doctor.token),
    409,
    /Finish the current/,
  );
  status(await write(second1, 'Drink water'), 200);
  status(
    await D('POST', `diagnosis/${second1.id}/complete`, doctor.token),
    200,
  );
  const third = status(
    await D('POST', `diagnosis/appointment/${rx.id}/another`, doctor.token),
    200,
  );
  assert.equal(third.sequence, 3);
  status(await write(third, 'Sleep'), 200);
  status(await D('POST', `diagnosis/${third.id}/complete`, doctor.token), 200);
  status(
    await D('POST', `diagnosis/appointment/${rx.id}/another`, doctor.token),
    409,
    /at most 3/,
  );
  const all = status(
    await D('GET', `diagnosis/appointment/${rx.id}/all`, doctor.token),
    200,
  );
  assert.deepEqual(
    all.map((x) => x.sequence),
    [1, 2, 3],
  );
  const older = status(
    await D('GET', `diagnosis/appointment/${rx.id}?sequence=2`, doctor.token),
    200,
  );
  assert.equal(older.sequence, 2);
  status(
    await D('GET', `diagnosis/appointment/${rx.id}?sequence=9`, doctor.token),
    404,
  );
});
await check(
  'the patient reads all three, newest first, and can open one',
  async () => {
    const page = status(
      await call('GET', `/patient/prescription?appointmentId=${rx.id}`, pToken),
      200,
    );
    assert.deepEqual(
      page.items.map((x) => x.sequence),
      [3, 2, 1],
    );
    const one = status(
      await call('GET', `/patient/prescription/${page.items[0].id}`, pToken),
      200,
    );
    assert.equal(one.items[0].text, 'Sleep');
  },
);
await check('another patient cannot read them', async () => {
  const other = await newPatient(doctor);
  const t = await patientToken(other);
  const page = status(
    await call('GET', `/patient/prescription?appointmentId=${rx.id}`, t),
    200,
  );
  assert.equal(page.items.length, 0);
  status(await call('GET', `/patient/prescription/${first.id}`, t), 404);
});
await check('the admin writes up to three prescriptions too', async () => {
  const visit = await liveVisit(doctor, await newPatient(doctor), online);
  const one = status(await A('POST', `diagnosis/appointment/${visit.id}`), 200);
  status(
    await A('PUT', `diagnosis/${one.id}`, {
      items: [{ kind: 'ADVICE', text: 'By clinic' }],
      medicines: [],
    }),
    200,
  );
  status(await A('POST', `diagnosis/${one.id}/complete`), 200);
  const two = status(
    await A('POST', `diagnosis/appointment/${visit.id}/another`),
    200,
  );
  assert.equal(two.sequence, 2);
  const all = status(
    await A('GET', `diagnosis/appointment/${visit.id}/all`),
    200,
  );
  assert.equal(all.length, 2);
});

await check(
  'the admin has the lists of the doctor while writing for them',
  async () => {
    const visit = await liveVisit(doctor, await newPatient(doctor), online);
    const draft = status(
      await A('POST', `diagnosis/appointment/${visit.id}`),
      200,
    );
    // History is added to the draft, read back and removed.
    const vitals = status(
      await A('POST', `diagnosis/${draft.id}/vitals`, { pulseRate: '72' }),
      201,
    );
    assert.ok(vitals);
    status(await A('GET', `diagnosis/${draft.id}/past`), 200);
    // Saved lines and medicines belong to the doctor, whoever writes.
    const saved = status(
      await A('POST', `diagnosis/saved?doctorId=${doctor.id}`, {
        kind: 'ADVICE',
        text: 'Drink water daily',
      }),
      201,
    );
    const list = status(
      await A('GET', `diagnosis/saved?doctorId=${doctor.id}&kind=ADVICE`),
      200,
    );
    assert.ok(list.some((x) => x.id === saved.id));
    const asDoctor = status(
      await D('GET', 'diagnosis/saved?kind=ADVICE', doctor.token),
      200,
    );
    assert.ok(asDoctor.some((x) => x.id === saved.id));
    status(
      await A('DELETE', `diagnosis/saved/${saved.id}?doctorId=${doctor.id}`),
      204,
    );
    status(await A('GET', 'diagnosis/saved'), 400);
    status(await A('GET', 'diagnosis/saved?doctorId=99999999'), 404);
    status(await A('GET', 'diagnosis/medicine/catalog?search=pa'), 200);
    status(
      await A('GET', `diagnosis/medicine/saved?doctorId=${doctor.id}`),
      200,
    );
  },
);

section('The bag: documents and prescriptions together');
await check('the bag lists both, newest first, in pages', async () => {
  const seen = [];
  let cursor = null;
  let rounds = 0;
  do {
    const page = status(
      await call(
        'GET',
        `/patient/document/bag?limit=2${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`,
        pToken,
      ),
      200,
    );
    seen.push(...page.items);
    cursor = page.nextCursor;
    rounds++;
  } while (cursor && rounds < 50);
  const kinds = new Set(seen.map((x) => x.source));
  assert.ok(kinds.has('DOCUMENT') && kinds.has('PRESCRIPTION'));
  const keys = seen.map(
    (x) => `${x.source}${(x.document ?? x.prescription).id}`,
  );
  assert.equal(new Set(keys).size, keys.length, 'no row twice');
  const times = seen.map((x) => Date.parse(x.at));
  assert.deepEqual(
    times,
    [...times].sort((a, b) => b - a),
  );
  const rx = seen.filter((x) => x.source === 'PRESCRIPTION');
  assert.ok(rx.length >= 3 && rx[0].prescription.doctorName);
  status(
    await call('GET', '/patient/document/bag?cursor=nonsense', pToken),
    400,
  );
});
await check('another patient has their own bag', async () => {
  const t = await patientToken(await newPatient(doctor));
  const page = status(await call('GET', '/patient/document/bag', t), 200);
  assert.equal(page.items.length, 0);
});

console.log(`\n${passed} passed, ${failures.length} failed`);
for (const f of failures) console.log(`  failed: ${f}`);
await database.end();
process.exit(failures.length ? 1 : 0);
