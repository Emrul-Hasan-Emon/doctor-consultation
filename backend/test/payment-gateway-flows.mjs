// Admin payment gateway management.
// Run with `npm run test:flows`; run-flows.mjs gives it a throwaway database.
import assert from 'node:assert/strict';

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
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

section('Payment gateways');
await check(
  'creates one with only a name; the slug is made, and it is active',
  async () => {
    const row = status(
      await A('POST', 'payment-gateway', { name: '  bKash Merchant  ' }),
      201,
    );
    assert.equal(row.name, 'bKash Merchant');
    assert.equal(row.slug, 'bkash-merchant');
    assert.equal(row.isActive, true);
    assert.equal(row.iconUrl, null);
    assert.equal(row.description, null);
    assert.ok(row.creatorName);
  },
);
await check(
  'the name is required and unique, ignoring capital letters',
  async () => {
    status(await A('POST', 'payment-gateway', {}), 400);
    status(await A('POST', 'payment-gateway', { name: '   ' }), 400);
    status(
      await A('POST', 'payment-gateway', { name: 'BKASH MERCHANT' }),
      409,
      /already exists/,
    );
  },
);
await check('a slug that is taken gets a number', async () => {
  const row = status(
    await A('POST', 'payment-gateway', { name: 'bKash  Merchant!' }),
    201,
  );
  assert.equal(row.slug, 'bkash-merchant-2');
  const bangla = status(
    await A('POST', 'payment-gateway', { name: 'বিকাশ' }),
    201,
  );
  assert.equal(bangla.slug, 'gateway');
});
await check(
  'updates keep the slug; names stay unique; null is refused',
  async () => {
    const row = status(
      await A('POST', 'payment-gateway', { name: 'Nagad' }),
      201,
    );
    const updated = status(
      await A('PATCH', `payment-gateway/${row.id}`, {
        name: 'Nagad Pay',
        description: 'Mobile wallet',
        isActive: false,
      }),
      200,
    );
    assert.equal(updated.slug, 'nagad');
    assert.equal(updated.name, 'Nagad Pay');
    assert.equal(updated.description, 'Mobile wallet');
    assert.equal(updated.isActive, false);
    assert.ok(updated.updaterName);
    status(
      await A('PATCH', `payment-gateway/${row.id}`, { name: 'bkash merchant' }),
      409,
    );
    status(await A('PATCH', `payment-gateway/${row.id}`, { name: null }), 400);
    status(
      await A('PATCH', `payment-gateway/${row.id}`, { name: 'Nagad Pay' }),
      200,
    );
  },
);
await check(
  'lists, searches, filters and offers only the active ones',
  async () => {
    const all = status(await A('GET', 'payment-gateway?limit=50'), 200);
    assert.ok(all.items.length >= 4);
    const found = status(await A('GET', 'payment-gateway?search=nagad'), 200);
    assert.deepEqual(
      found.items.map((i) => i.name),
      ['Nagad Pay'],
    );
    const off = status(await A('GET', 'payment-gateway?isActive=false'), 200);
    assert.deepEqual(
      off.items.map((i) => i.name),
      ['Nagad Pay'],
    );
    const options = status(await A('GET', 'payment-gateway/options'), 200);
    assert.ok(
      options.length >= 3 && !options.find((o) => o.name === 'Nagad Pay'),
    );
  },
);
await check(
  'uploads and removes an icon, and a delete removes the gateway',
  async () => {
    const row = status(
      await A('POST', 'payment-gateway', { name: 'Card' }),
      201,
    );
    const form = new FormData();
    form.append('file', new Blob([PNG], { type: 'image/png' }), 'a.png');
    const response = await fetch(
      `${API}/admin/payment-gateway/${row.id}/icon`,
      {
        method: 'POST',
        headers: { authorization: `Bearer ${admin}` },
        body: form,
      },
    );
    assert.equal(response.status, 201);
    const withIcon = await response.json();
    assert.ok(withIcon.iconUrl && withIcon.iconPath);
    assert.equal((await fetch(withIcon.iconUrl)).status, 200);
    const without = status(
      await A('DELETE', `payment-gateway/${row.id}/icon`),
      200,
    );
    assert.equal(without.iconUrl, null);
    status(await A('DELETE', `payment-gateway/${row.id}`), 204);
    status(await A('GET', `payment-gateway/${row.id}`), 404);
  },
);
await check('only an admin can use it', async () => {
  status(await call('GET', '/admin/payment-gateway', null), 401);
});

console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) {
  console.log(failures.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}
