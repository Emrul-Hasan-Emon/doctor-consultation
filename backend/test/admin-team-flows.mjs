// Admin accounts: who may manage them, the safeguards, and changing a password.
// Run with `npm run test:flows`; run-flows.mjs gives it a throwaway database.
import assert from 'node:assert/strict';

const API = process.env.API_URL;
if (!API) throw new Error('Run with: npm run test:flows');

let passed = 0;
const failures = [];
let client = 0;
async function call(method, path, token, body) {
  client++;
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      'x-forwarded-for': `14.${(client >> 16) & 255}.${(client >> 8) & 255}.${client & 255}`,
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body && JSON.stringify(body),
  });
  return {
    status: response.status,
    headers: response.headers,
    data: await response.json().catch(() => null),
  };
}
const expect = (response, code) =>
  assert.equal(
    response.status,
    code,
    `got ${response.status}: ${JSON.stringify(response.data)}`,
  );
async function check(label, fn) {
  try {
    await fn();
    passed++;
    console.log(`  ok    ${label}`);
  } catch (error) {
    failures.push(label);
    console.log(`  FAIL  ${label}\n        ${error.message.split('\n')[0]}`);
  }
}
const login = (identifier, password) =>
  call('POST', '/auth/admin/login', null, { identifier, password });

console.log('\nAdmin team');
const root = await login(
  process.env.SEED_ADMIN_MOBILE,
  process.env.SEED_ADMIN_PASSWORD,
);
expect(root, 200);
const superToken = root.data.accessToken;
let helper;

await check('the first admin is a super admin', () =>
  assert.equal(root.data.user.role, 'SUPER_ADMIN'),
);
await check('a super admin adds an admin', async () => {
  const r = await call('POST', '/admin/admin-user', superToken, {
    firstName: 'Helper',
    mobile: '01712345601',
    password: 'Helper-Pass-1x',
    role: 'ADMIN',
  });
  expect(r, 201);
  helper = r.data;
  assert.equal(helper.role, 'ADMIN');
});
await check('a weak password is refused', async () =>
  expect(
    await call('POST', '/admin/admin-user', superToken, {
      firstName: 'Weak',
      mobile: '01712345602',
      password: 'short',
      role: 'ADMIN',
    }),
    400,
  ),
);
await check('the same mobile cannot be used twice', async () =>
  expect(
    await call('POST', '/admin/admin-user', superToken, {
      firstName: 'Twin',
      mobile: '01712345601',
      password: 'Helper-Pass-1x',
      role: 'ADMIN',
    }),
    409,
  ),
);

const helperLogin = await login('01712345601', 'Helper-Pass-1x');
await check('a plain admin signs in with their role', () => {
  expect(helperLogin, 200);
  assert.equal(helperLogin.data.user.role, 'ADMIN');
});
await check('a plain admin cannot manage admins', async () => {
  expect(
    await call('GET', '/admin/admin-user', helperLogin.data.accessToken),
    403,
  );
});
await check('a plain admin still runs the portal', async () =>
  expect(await call('GET', '/admin/doctor', helperLogin.data.accessToken), 200),
);

await check('you cannot demote, switch off or delete yourself', async () => {
  const me = root.data.user.profileId;
  expect(
    await call('PATCH', `/admin/admin-user/${me}`, superToken, {
      role: 'ADMIN',
    }),
    400,
  );
  expect(
    await call('PATCH', `/admin/admin-user/${me}`, superToken, {
      isActive: false,
    }),
    400,
  );
  expect(await call('DELETE', `/admin/admin-user/${me}`, superToken), 400);
});
await check('the last super admin is kept', async () => {
  // Promote the helper, then let the helper try to remove the original.
  expect(
    await call('PATCH', `/admin/admin-user/${helper.id}`, superToken, {
      role: 'SUPER_ADMIN',
    }),
    200,
  );
  const second = await login('01712345601', 'Helper-Pass-1x');
  const token = second.data.accessToken;
  // Demote the original: allowed, the helper remains a super admin.
  expect(
    await call(
      'PATCH',
      `/admin/admin-user/${root.data.user.profileId}`,
      token,
      { role: 'ADMIN' },
    ),
    200,
  );
  // Now the helper is the only super admin; they cannot lower themselves.
  expect(
    await call('PATCH', `/admin/admin-user/${helper.id}`, token, {
      role: 'ADMIN',
    }),
    400,
  );
  // Give the original role back so later checks use it.
  expect(
    await call(
      'PATCH',
      `/admin/admin-user/${root.data.user.profileId}`,
      token,
      { role: 'SUPER_ADMIN' },
    ),
    200,
  );
});

await check(
  'a reset password ends sessions and works for sign in',
  async () => {
    const before = await login('01712345601', 'Helper-Pass-1x');
    expect(
      await call(
        'POST',
        `/admin/admin-user/${helper.id}/reset-password`,
        superToken,
        {
          password: 'Reset-Pass-22',
        },
      ),
      204,
    );
    expect(await call('GET', '/auth/admin/me', before.data.accessToken), 401);
    expect(await login('01712345601', 'Helper-Pass-1x'), 401);
    expect(await login('01712345601', 'Reset-Pass-22'), 200);
  },
);
await check('changing your own password checks the old one', async () => {
  const s = await login('01712345601', 'Reset-Pass-22');
  const token = s.data.accessToken;
  const change = (currentPassword, newPassword) =>
    call('POST', '/auth/admin/change-password', token, {
      currentPassword,
      newPassword,
    });
  expect(await change('wrong-password-1', 'Brand-New-Pass-3'), 400);
  expect(await change('Reset-Pass-22', 'Reset-Pass-22'), 400);
  expect(await change('Reset-Pass-22', 'weak'), 400);
  expect(await change('Reset-Pass-22', 'Brand-New-Pass-3'), 204);
  expect(await call('GET', '/auth/admin/me', token), 401);
  expect(await login('01712345601', 'Brand-New-Pass-3'), 200);
});
await check('a switched off admin cannot sign in', async () => {
  expect(
    await call('PATCH', `/admin/admin-user/${helper.id}`, superToken, {
      isActive: false,
    }),
    200,
  );
  expect(await login('01712345601', 'Brand-New-Pass-3'), 401);
});
await check('a deleted admin is gone from the list', async () => {
  expect(
    await call('DELETE', `/admin/admin-user/${helper.id}`, superToken),
    204,
  );
  const list = await call('GET', '/admin/admin-user', superToken);
  expect(list, 200);
  assert.ok(!list.data.items.some((a) => a.id === helper.id));
});
await check('the API sends security headers and hides Express', async () => {
  const r = await call('GET', '/admin/admin-user', superToken);
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(r.headers.get('x-frame-options'), 'SAMEORIGIN');
  assert.equal(r.headers.get('x-powered-by'), null);
});

console.log('\nReports and exports');
const raw = (path, token = superToken) =>
  fetch(`${API}${path}`, {
    headers: {
      authorization: `Bearer ${token}`,
      'x-forwarded-for': '14.9.9.9',
    },
  });
await check('each list can be downloaded as a CSV file', async () => {
  for (const name of ['appointments', 'patients', 'doctors', 'activity']) {
    const r = await raw(`/admin/report/${name}.csv`);
    expect({ status: r.status }, 200);
    assert.match(r.headers.get('content-type'), /text\/csv/);
    assert.match(
      r.headers.get('content-disposition'),
      new RegExp(`${name}-\\d{4}`),
    );
    const bytes = new Uint8Array(await r.arrayBuffer());
    assert.deepEqual(
      [...bytes.slice(0, 3)],
      [0xef, 0xbb, 0xbf],
      'byte order mark',
    );
    const text = new TextDecoder().decode(bytes);
    assert.ok(text.split('\r\n').length >= 2, 'has a header row');
  }
});
await check('a CSV follows the filters of the list', async () => {
  const none = await (
    await raw('/admin/report/doctors.csv?search=zzzz-no-such-doctor')
  ).text();
  assert.equal(none.trim().split('\r\n').length, 1);
});
await check('a CSV needs an admin', async () => {
  const r = await fetch(`${API}/admin/report/patients.csv`);
  assert.equal(r.status, 401);
});
await check('the visit summary counts by doctor and day', async () => {
  const r = await call(
    'GET',
    '/admin/report/appointments/summary?from=2026-01-01&to=2026-12-31',
    superToken,
  );
  expect(r, 200);
  const t = r.data.totals;
  assert.ok(t.total > 0, 'the earlier flows leave visits to count');
  assert.match(r.data.byDay[0].date, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(t.total, t.completed + t.cancelled + t.noShow + t.open);
  assert.equal(
    r.data.byDoctor.reduce((n, d) => n + d.total, 0),
    t.total,
  );
  assert.equal(
    r.data.byDay.reduce((n, d) => n + d.total, 0),
    t.total,
  );
  expect(
    await call(
      'GET',
      '/admin/report/appointments/summary?from=2026-02-01&to=2026-01-01',
      superToken,
    ),
    400,
  );
  expect(
    await call(
      'GET',
      '/admin/report/appointments/summary?from=2000-01-01&to=2030-01-01',
      superToken,
    ),
    400,
  );
  expect(
    await call(
      'GET',
      '/admin/report/appointments/summary?from=bad&to=2030-01-01',
      superToken,
    ),
    400,
  );
});

console.log('\nBulk actions');
await check(
  "a doctor's day can be previewed and cancelled in one go",
  async () => {
    const sample = await call(
      'GET',
      '/admin/appointment?limit=100&status=CONFIRMED',
      superToken,
    );
    expect(sample, 200);
    const visit = sample.data.items.find((a) => a.patient.mobile);
    assert.ok(visit, 'the earlier flows leave an open booking');
    const body = { doctorId: visit.doctor.id, date: visit.appointmentDate };
    const preview = await call('POST', '/admin/bulk/cancel-day', superToken, {
      ...body,
      dryRun: true,
    });
    expect(preview, 201);
    assert.equal(preview.data.dryRun, true);
    assert.ok(preview.data.matched >= 1);
    assert.equal(preview.data.cancelled, 0);
    const still = await call(
      'GET',
      `/admin/appointment/${visit.id}`,
      superToken,
    );
    assert.equal(still.data.status, 'CONFIRMED', 'a preview changes nothing');
    const done = await call('POST', '/admin/bulk/cancel-day', superToken, {
      ...body,
      reason: 'Doctor is away',
    });
    expect(done, 201);
    assert.equal(
      done.data.cancelled + done.data.failed.length,
      done.data.matched,
    );
    const after = await call(
      'GET',
      `/admin/appointment/${visit.id}`,
      superToken,
    );
    assert.equal(after.data.status, 'CANCELLED');
    const again = await call('POST', '/admin/bulk/cancel-day', superToken, {
      ...body,
      dryRun: true,
    });
    assert.equal(again.data.matched, done.data.failed.length);
  },
);
await check('bulk cancel checks its input', async () => {
  expect(
    await call('POST', '/admin/bulk/cancel-day', superToken, {
      doctorId: 99999999,
      date: '2026-01-01',
    }),
    404,
  );
  expect(
    await call('POST', '/admin/bulk/cancel-day', superToken, {
      doctorId: 1,
      date: 'tomorrow',
    }),
    400,
  );
});

console.log('\nSettings');
await check(
  'settings have defaults, change, and are for super admins to edit',
  async () => {
    const before = await call('GET', '/admin/settings', superToken);
    expect(before, 200);
    assert.ok(before.data.clinicName && before.data.callRingSeconds >= 15);
    const changed = await call('PATCH', '/admin/settings', superToken, {
      clinicName: '  Test Clinic  ',
      callRingSeconds: 30,
    });
    expect(changed, 200);
    assert.equal(changed.data.clinicName, 'Test Clinic');
    assert.equal(
      (await call('GET', '/admin/settings', superToken)).data.callRingSeconds,
      30,
    );
    expect(
      await call('PATCH', '/admin/settings', superToken, {
        callRingSeconds: 5,
      }),
      400,
    );
    expect(
      await call('PATCH', '/admin/settings', superToken, { clinicName: '' }),
      400,
    );
    // A plain admin can read but not change.
    const plain = await call('POST', '/admin/admin-user', superToken, {
      firstName: 'Plain',
      mobile: '01712345677',
      password: 'Plain-Pass-123',
      role: 'ADMIN',
    });
    expect(plain, 201);
    const t = (await login('01712345677', 'Plain-Pass-123')).data.accessToken;
    expect(await call('GET', '/admin/settings', t), 200);
    expect(
      await call('PATCH', '/admin/settings', t, { clinicName: 'Hacked' }),
      403,
    );
    await call('DELETE', `/admin/admin-user/${plain.data.id}`, superToken);
    await call('PATCH', '/admin/settings', superToken, { callRingSeconds: 45 });
  },
);

console.log('\nSwitching many on or off');
await check(
  'doctors and patients are switched on and off in bulk, with failures reported',
  async () => {
    const doctors = (
      await call('GET', '/admin/doctor?limit=2&isActive=true', superToken)
    ).data.items;
    assert.ok(doctors.length >= 1);
    const ids = doctors.map((d) => d.id);
    const off = await call('POST', '/admin/bulk/set-active', superToken, {
      kind: 'doctor',
      ids: [...ids, 99999999],
      isActive: false,
    });
    expect(off, 201);
    assert.equal(off.data.done, ids.length);
    assert.equal(off.data.failed.length, 1);
    assert.equal(off.data.failed[0].id, 99999999);
    const listed = (await call('GET', `/admin/doctor/${ids[0]}`, superToken))
      .data;
    assert.equal(listed.isActive, false);
    expect(
      await call('POST', '/admin/bulk/set-active', superToken, {
        kind: 'doctor',
        ids,
        isActive: true,
      }),
      201,
    );
    assert.equal(
      (await call('GET', `/admin/doctor/${ids[0]}`, superToken)).data.isActive,
      true,
    );
    const patient = (
      await call('GET', '/admin/patient?limit=1&isActive=true', superToken)
    ).data.items[0];
    const p = await call('POST', '/admin/bulk/set-active', superToken, {
      kind: 'patient',
      ids: [patient.id],
      isActive: false,
    });
    assert.equal(p.data.done, 1);
    await call('POST', '/admin/bulk/set-active', superToken, {
      kind: 'patient',
      ids: [patient.id],
      isActive: true,
    });
    expect(
      await call('POST', '/admin/bulk/set-active', superToken, {
        kind: 'doctor',
        ids: [],
        isActive: true,
      }),
      400,
    );
    expect(
      await call('POST', '/admin/bulk/set-active', superToken, {
        kind: 'nurse',
        ids: [1],
        isActive: true,
      }),
      400,
    );
  },
);

console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) {
  console.log(failures.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}
