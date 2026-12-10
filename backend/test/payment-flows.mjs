// Appointment payments: cash, online by a gateway, advance booking holds and the history.
// Run with `npm run test:flows`; run-flows.mjs gives it a throwaway database.
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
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
const SECRET = process.env.PAYMENT_CALLBACK_SECRET;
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
const mobile = () => `0194${String(++sequence).padStart(7, '0')}`;
let serial = 900;

const division = await created('geo/division', { name: 'Payland' });
const district = await created('geo/district', {
  name: 'Pay District',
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

const payDoctor = async (mode) => {
  const doctor = await newDoctor();
  const room = status(
    await A('POST', 'chamber', {
      doctorId: doctor.id,
      chamberType: 'ONLINE',
      days: everyDay(allDay),
      ...(mode ? { paymentMode: mode } : {}),
    }),
    201,
  );
  const patient = await newPatient(doctor);
  return { doctor, room, patient, token: await patientToken(patient) };
};
const turnOf = (room, date) =>
  room.days[weekdayOf(date)].turns.filter((t) => t.isActive)[0].id;
const staffBook = async (ctx, date = day(2)) =>
  status(
    await A('POST', 'appointment', {
      patientId: ctx.patient.id,
      doctorId: ctx.doctor.id,
      chamberId: ctx.room.id,
      turnId: turnOf(ctx.room, date),
      date,
    }),
    201,
  );
const patientBook = async (ctx, date = day(2)) =>
  status(
    await P('POST', 'appointment', ctx.token, {
      chamberId: ctx.room.id,
      turnId: turnOf(ctx.room, date),
      date,
    }),
    201,
  );
const dbPayment = async (appointmentId) =>
  (
    await sql('SELECT * FROM payment WHERE "appointmentId" = $1', [
      appointmentId,
    ])
  )[0];
const proofForm = (fields = {}, withFile = true) => {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  if (withFile)
    form.append('file', new Blob([PNG], { type: 'image/png' }), 'proof.png');
  return form;
};
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);
const form = async (path, token, form) => {
  const response = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}` },
    body: form,
  });
  return {
    status: response.status,
    data: await response.json().catch(() => null),
  };
};
const mfs = { provider: 'bKash', mobile: '01712345678' };
const gatewayA = status(
  await A('POST', 'payment-gateway', { name: 'Pay Gateway A' }),
  201,
);
const gatewayB = status(
  await A('POST', 'payment-gateway', { name: 'Pay Gateway B' }),
  201,
);
const off = status(
  await A('POST', 'payment-gateway', {
    name: 'Pay Gateway Off',
    isActive: false,
  }),
  201,
);

section('Payment records');
await check(
  'every booking gets one payment: due and cash when staff book, with a history entry',
  async () => {
    const ctx = await payDoctor();
    const row = await staffBook(ctx);
    assert.equal(row.paymentStatus, 'DUE');
    assert.equal(row.payment.status, 'DUE');
    assert.equal(row.payment.method, 'CASH');
    assert.equal(row.payment.amount, 500);
    assert.equal(row.payment.holdExpiresAt, null);
    assert.deepEqual(
      row.payment.history.map((h) => h.event),
      ['CREATED'],
    );
    assert.equal(
      (
        await sql(
          'SELECT count(*)::int AS n FROM payment WHERE "appointmentId" = $1',
          [row.id],
        )
      )[0].n,
      1,
    );
    const copy = (
      await sql('SELECT "paymentStatus" FROM appointment WHERE id = $1', [
        row.id,
      ])
    )[0];
    assert.equal(copy.paymentStatus, 'DUE');
  },
);
await check(
  'a chamber starts with cash or advance, can be changed, and the change is logged',
  async () => {
    const ctx = await payDoctor();
    assert.equal(ctx.room.paymentMode, 'CASH_OR_ADVANCE');
    const changed = status(
      await A('PATCH', `chamber/${ctx.room.id}`, {
        paymentMode: 'ADVANCE_ONLY',
      }),
      200,
    );
    assert.equal(changed.paymentMode, 'ADVANCE_ONLY');
    status(
      await A('PATCH', `chamber/${ctx.room.id}`, { paymentMode: null }),
      400,
    );
    status(
      await A('PATCH', `chamber/${ctx.room.id}`, { paymentMode: 'NOPE' }),
      400,
    );
    const log = status(await A('GET', `chamber/${ctx.room.id}/changes`), 200);
    assert.ok(JSON.stringify(log).includes('paymentMode'));
  },
);
await check(
  'a visit with no fee has nothing to collect: it is paid at once',
  async () => {
    const doctor = await newDoctor();
    const room = status(
      await A('POST', 'chamber', {
        doctorId: doctor.id,
        chamberType: 'ONLINE',
        fee: 0,
        days: everyDay(allDay),
      }),
      201,
    );
    const patient = await newPatient(doctor);
    const row = await staffBook({ doctor, room, patient });
    assert.equal(row.payment.status, 'PAID');
    assert.equal(row.paymentStatus, 'PAID');
  },
);

section('Marking cash payments by hand');
await check(
  'staff mark it paid with a note and proof; taking it back needs a note; every step is in the history',
  async () => {
    const ctx = await payDoctor();
    const row = await staffBook(ctx);
    const paid = status(
      await form(
        `/doctor/payment/appointment/${row.id}/mark-paid`,
        ctx.doctor.token,
        proofForm({ notes: 'Received at the desk' }),
      ),
      200,
    );
    assert.equal(paid.status, 'PAID');
    assert.ok(paid.paidAt);
    const last = paid.history.at(-1);
    assert.equal(last.event, 'MARKED_PAID');
    assert.equal(last.notes, 'Received at the desk');
    assert.ok(last.attachmentUrl);
    assert.equal((await fetch(last.attachmentUrl)).status, 200);
    status(
      await form(
        `/doctor/payment/appointment/${row.id}/mark-paid`,
        ctx.doctor.token,
        proofForm({}, false),
      ),
      409,
      /already paid/,
    );
    // Taking it back: the note is not optional.
    status(
      await form(
        `/doctor/payment/appointment/${row.id}/revert`,
        ctx.doctor.token,
        proofForm({}, false),
      ),
      400,
    );
    status(
      await form(
        `/doctor/payment/appointment/${row.id}/revert`,
        ctx.doctor.token,
        proofForm({ notes: '   ' }, false),
      ),
      400,
    );
    const back = status(
      await form(
        `/doctor/payment/appointment/${row.id}/revert`,
        ctx.doctor.token,
        proofForm({ notes: 'Wrong patient' }, false),
      ),
      200,
    );
    assert.equal(back.status, 'DUE');
    assert.equal(back.paidAt, null);
    assert.deepEqual(
      back.history.map((h) => [h.event, h.previousStatus, h.currentStatus]),
      [
        ['CREATED', null, 'DUE'],
        ['MARKED_PAID', 'DUE', 'PAID'],
        ['REVERTED_TO_DUE', 'PAID', 'DUE'],
      ],
    );
    assert.ok(back.history.every((h, i) => i === 0 || h.actorName));
    // The admin can do it too, with no file.
    const again = status(
      await form(
        `/admin/payment/appointment/${row.id}/mark-paid`,
        admin,
        proofForm({}, false),
      ),
      200,
    );
    assert.equal(again.status, 'PAID');
    assert.equal((await dbPayment(row.id)).status, 'PAID');
    const copy = (
      await sql('SELECT "paymentStatus" FROM appointment WHERE id = $1', [
        row.id,
      ])
    )[0];
    assert.equal(copy.paymentStatus, 'PAID');
  },
);
await check(
  'only the right people: another doctor and a patient are refused',
  async () => {
    const ctx = await payDoctor();
    const row = await staffBook(ctx);
    const other = await newDoctor();
    status(
      await form(
        `/doctor/payment/appointment/${row.id}/mark-paid`,
        other.token,
        proofForm({}, false),
      ),
      404,
    );
    status(
      await form(
        `/doctor/payment/appointment/${row.id}/mark-paid`,
        ctx.token,
        proofForm({}, false),
      ),
      403,
    );
  },
);
await check(
  'every role sees the payment and its history in the appointment; raw gateway data is for the admin only',
  async () => {
    const ctx = await payDoctor();
    const row = await staffBook(ctx);
    const asAdmin = status(await A('GET', `appointment/${row.id}`), 200);
    const asDoctor = status(
      await D('GET', `appointment/${row.id}`, ctx.doctor.token),
      200,
    );
    const asPatient = status(
      await P('GET', `appointment/${row.id}`, ctx.token),
      200,
    );
    for (const v of [asAdmin, asDoctor, asPatient]) {
      assert.equal(v.payment.status, 'DUE');
      assert.equal(v.payment.history.length, 1);
    }
    assert.equal(asAdmin.payment.canManage, true);
    assert.equal(asDoctor.payment.canManage, true);
    assert.equal(asPatient.payment.canManage, false);
    assert.equal(asPatient.payment.canPayOnline, true);
    assert.equal(asDoctor.payment.canPayOnline, false);
    assert.ok('payload' in asAdmin.payment.history[0]);
    assert.ok(!('payload' in asDoctor.payment.history[0]));
    assert.ok(!('payload' in asPatient.payment.history[0]));
  },
);

section('Paying online (PAY NOW)');
await check(
  'the patient picks an active gateway; a try that fails leaves the payment due, then another one pays',
  async () => {
    const ctx = await payDoctor();
    const row = await patientBook(ctx);
    assert.equal(row.payment.method, 'CASH');
    const choices = status(await P('GET', 'payment/gateways', ctx.token), 200);
    assert.ok(choices.find((g) => g.id === gatewayA.id));
    assert.ok(!choices.find((g) => g.id === off.id));
    const pay = (body) =>
      P('POST', `payment/appointment/${row.id}/pay`, ctx.token, body);
    status(
      await pay({ gatewayId: off.id, method: 'MFS', payerInfo: mfs }),
      400,
      /not available/,
    );
    status(
      await pay({
        gatewayId: gatewayA.id,
        method: 'MFS',
        payerInfo: { provider: 'bKash' },
      }),
      400,
      /mobile/,
    );
    status(
      await pay({
        gatewayId: gatewayA.id,
        method: 'MFS',
        payerInfo: { provider: 'bKash', mobile: '123' },
      }),
      400,
    );
    status(
      await pay({
        gatewayId: gatewayA.id,
        method: 'BANK',
        payerInfo: { bankName: 'X' },
      }),
      400,
    );
    status(
      await pay({ gatewayId: gatewayA.id, method: 'CASH', payerInfo: {} }),
      400,
    );

    const first = status(
      await pay({ gatewayId: gatewayA.id, method: 'MFS', payerInfo: mfs }),
      200,
    );
    assert.equal(first.sandbox, true);
    assert.equal(first.amount, 500);
    assert.equal((await dbPayment(row.id)).status, 'DUE');
    const failed = status(
      await P(
        'POST',
        `payment/appointment/${row.id}/sandbox-complete`,
        ctx.token,
        { reference: first.reference, outcome: 'FAILED' },
      ),
      200,
    );
    assert.equal(failed.status, 'DUE');
    // Try again with another gateway and a bank account.
    const bank = {
      bankName: 'City Bank',
      accountHolderName: 'A Patient',
      accountNo: '123456',
      branch: 'Dhanmondi',
      routingNo: '1234',
    };
    const second = status(
      await pay({ gatewayId: gatewayB.id, method: 'BANK', payerInfo: bank }),
      200,
    );
    const paid = status(
      await P(
        'POST',
        `payment/appointment/${row.id}/sandbox-complete`,
        ctx.token,
        { reference: second.reference, outcome: 'SUCCESS' },
      ),
      200,
    );
    assert.equal(paid.status, 'PAID');
    assert.equal(paid.method, 'BANK');
    assert.equal(paid.gateway.id, gatewayB.id);
    assert.deepEqual(paid.payerInfo, { type: 'BANK', ...bank });
    assert.ok(paid.transactionId);
    assert.deepEqual(
      paid.history.map((h) => h.event),
      [
        'CREATED',
        'GATEWAY_INITIATED',
        'GATEWAY_FAILED',
        'GATEWAY_INITIATED',
        'GATEWAY_PAID',
      ],
    );
    // Still the one payment.
    assert.equal(
      (
        await sql(
          'SELECT count(*)::int AS n FROM payment WHERE "appointmentId" = $1',
          [row.id],
        )
      )[0].n,
      1,
    );
    // The admin sees what was sent to the gateway and what came back.
    const admin1 = status(await A('GET', `appointment/${row.id}`), 200);
    const tried = admin1.payment.history.find(
      (h) => h.event === 'GATEWAY_INITIATED',
    );
    assert.equal(tried.payload.amount, 500);
    assert.equal(tried.payload.payer.mobile, '01712345678');
    assert.ok(tried.response.sandbox);
    assert.equal(admin1.payment.history.at(-1).response.status, 'SUCCESS');
    // An online payment cannot be taken back by hand, nor paid twice.
    status(
      await form(
        `/doctor/payment/appointment/${row.id}/revert`,
        ctx.doctor.token,
        proofForm({ notes: 'x' }, false),
      ),
      409,
      /online/,
    );
    status(
      await pay({ gatewayId: gatewayA.id, method: 'MFS', payerInfo: mfs }),
      409,
      /already paid/,
    );
  },
);
await check(
  'a gateway callback is verified, and the same one twice changes nothing',
  async () => {
    const ctx = await payDoctor();
    const row = await patientBook(ctx);
    const started = status(
      await P('POST', `payment/appointment/${row.id}/pay`, ctx.token, {
        gatewayId: gatewayA.id,
        method: 'MFS',
        payerInfo: mfs,
      }),
      200,
    );
    const fields = (extra = {}) => ({
      reference: started.reference,
      status: 'SUCCESS',
      amount: 500,
      transactionId: 'TXN-1',
      ...extra,
    });
    const signed = (f) => ({
      ...f,
      signature: createHmac('sha256', SECRET)
        .update(
          [f.reference, f.status, f.amount, f.transactionId ?? ''].join('|'),
        )
        .digest('hex'),
    });
    const url = '/payment/callback/pay-gateway-a';
    status(
      await call('POST', url, null, { ...fields(), signature: 'f'.repeat(64) }),
      400,
      /verified/,
    );
    status(
      await call('POST', url, null, signed(fields({ reference: 'nope' }))),
      404,
    );
    // A wrong amount is refused even when signed.
    const wrong = status(
      await call('POST', url, null, signed(fields({ amount: 1 }))),
      200,
    );
    assert.equal(wrong.status, 'DUE');
    const ok = status(await call('POST', url, null, signed(fields())), 200);
    assert.equal(ok.status, 'PAID');
    const again = status(await call('POST', url, null, signed(fields())), 200);
    assert.equal(again.status, 'PAID');
    const view = status(await A('GET', `appointment/${row.id}`), 200).payment;
    assert.deepEqual(
      view.history.map((h) => h.event),
      [
        'CREATED',
        'GATEWAY_INITIATED',
        'GATEWAY_FAILED',
        'GATEWAY_PAID',
        'GATEWAY_DUPLICATE',
      ],
    );
    assert.equal(view.transactionId, 'TXN-1');
  },
);
await check('a cash-only chamber does not offer PAY NOW', async () => {
  const ctx = await payDoctor('CASH_ONLY');
  const row = await patientBook(ctx);
  assert.equal(row.payment.canPayOnline, false);
  status(
    await P('POST', `payment/appointment/${row.id}/pay`, ctx.token, {
      gatewayId: gatewayA.id,
      method: 'MFS',
      payerInfo: mfs,
    }),
    409,
    /cash only/,
  );
});

section('Advance payment');
await check(
  'an advance-only chamber holds the booking until it is paid, then confirms it',
  async () => {
    const ctx = await payDoctor('ADVANCE_ONLY');
    const row = await patientBook(ctx);
    assert.equal(row.status, 'PENDING');
    assert.equal(row.payment.status, 'DUE');
    assert.equal(row.payment.method, null);
    assert.ok(row.payment.holdExpiresAt);
    // Staff bookings are still due and cash.
    const staff = await staffBook(ctx, day(3));
    assert.equal(staff.status, 'CONFIRMED');
    assert.equal(staff.payment.method, 'CASH');
    assert.equal(staff.payment.holdExpiresAt, null);
    const started = status(
      await P('POST', `payment/appointment/${row.id}/pay`, ctx.token, {
        gatewayId: gatewayA.id,
        method: 'MFS',
        payerInfo: mfs,
      }),
      200,
    );
    status(
      await P(
        'POST',
        `payment/appointment/${row.id}/sandbox-complete`,
        ctx.token,
        { reference: started.reference, outcome: 'SUCCESS' },
      ),
      200,
    );
    const after = status(
      await P('GET', `appointment/${row.id}`, ctx.token),
      200,
    );
    assert.equal(after.status, 'CONFIRMED');
    assert.equal(after.payment.status, 'PAID');
    assert.equal(after.payment.holdExpiresAt, null);
    assert.ok(
      after.statusLog.find(
        (l) => l.toStatus === 'CONFIRMED' && /Advance payment/.test(l.reason),
      ),
    );
  },
);
await check(
  'an advance booking that is not paid in time is cancelled and its slot is free again',
  async () => {
    const ctx = await payDoctor('ADVANCE_ONLY');
    const date = day(2);
    const row = await patientBook(ctx, date);
    const slot = row.slotNumber;
    await sql(
      `UPDATE payment SET "holdExpiresAt" = now() - interval '1 minute' WHERE "appointmentId" = $1`,
      [row.id],
    );
    let after;
    for (let i = 0; i < 30; i++) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      after = status(await P('GET', `appointment/${row.id}`, ctx.token), 200);
      if (after.status === 'CANCELLED') break;
    }
    assert.equal(after.status, 'CANCELLED');
    assert.equal(after.cancelReason, 'Payment was not completed in time');
    assert.equal(after.payment.status, 'DUE');
    assert.equal(after.payment.holdExpiresAt, null);
    assert.equal(after.payment.history.at(-1).event, 'EXPIRED');
    const again = status(
      await P('POST', 'appointment', ctx.token, {
        chamberId: ctx.room.id,
        turnId: turnOf(ctx.room, date),
        date,
        slotNumber: slot,
      }),
      201,
    );
    assert.equal(again.slotNumber, slot);
  },
);
await check(
  'cancelling a paid appointment makes the payment refund due',
  async () => {
    const ctx = await payDoctor();
    const row = await staffBook(ctx);
    status(
      await form(
        `/doctor/payment/appointment/${row.id}/mark-paid`,
        ctx.doctor.token,
        proofForm({}, false),
      ),
      200,
    );
    status(
      await D('POST', `appointment/${row.id}/cancel`, ctx.doctor.token, {
        reason: 'Doctor is away',
      }),
      200,
    );
    const view = status(await A('GET', `appointment/${row.id}`), 200);
    assert.equal(view.payment.status, 'REFUND_DUE');
    assert.equal(view.paymentStatus, 'REFUND_DUE');
    assert.equal(view.payment.history.at(-1).event, 'REFUND_DUE');
    assert.equal(view.payment.canManage, false);
  },
);

section('Payment lists');
await check(
  'admin, doctor and patient lists are scoped and filterable',
  async () => {
    const ctx = await payDoctor();
    const a = await staffBook(ctx, day(2));
    const b = await staffBook(ctx, day(3));
    status(
      await form(
        `/doctor/payment/appointment/${a.id}/mark-paid`,
        ctx.doctor.token,
        proofForm({}, false),
      ),
      200,
    );
    const doc = status(
      await D('GET', 'payment?limit=50', ctx.doctor.token),
      200,
    );
    assert.deepEqual(
      doc.items.map((i) => i.appointmentId).sort(),
      [a.id, b.id].sort(),
    );
    const paid = status(
      await D('GET', 'payment?status=PAID', ctx.doctor.token),
      200,
    );
    assert.deepEqual(
      paid.items.map((i) => i.appointmentId),
      [a.id],
    );
    assert.equal(paid.items[0].method, 'CASH');
    assert.ok(paid.items[0].patientName && paid.items[0].appointmentDate);
    const dated = status(
      await D('GET', `payment?from=${day(3)}&to=${day(3)}`, ctx.doctor.token),
      200,
    );
    assert.deepEqual(
      dated.items.map((i) => i.appointmentId),
      [b.id],
    );
    const mine = status(await P('GET', 'payment', ctx.token), 200);
    assert.equal(mine.items.length, 2);
    const other = await payDoctor();
    const none = status(await D('GET', 'payment', other.doctor.token), 200);
    assert.equal(none.items.length, 0);
    const byDoctor = status(
      await A('GET', `payment?doctorId=${ctx.doctor.id}&method=CASH&limit=50`),
      200,
    );
    assert.equal(byDoctor.items.length, 2);
    const search = status(
      await A('GET', `payment?search=${ctx.patient.mobile}`),
      200,
    );
    assert.equal(search.items.length, 2);
    status(await call('GET', '/admin/payment', ctx.token), 403);
  },
);

await database.end();
console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) {
  console.log(failures.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}
