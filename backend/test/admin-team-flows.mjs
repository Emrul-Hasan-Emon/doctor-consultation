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

console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) {
  console.log(failures.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}
