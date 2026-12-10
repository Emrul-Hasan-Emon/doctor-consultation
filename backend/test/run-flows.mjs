// npm run test:flows
//
// Creates an empty database, runs every migration and the seed, starts the API
// on it, runs portal-flows.mjs, booking-flows.mjs and call-flows.mjs and drops it again. The development
// database is not touched. Making PDFs needs Chrome or Edge on this machine.
import { execSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
require('dotenv').config({ path: path.join(root, '.env'), quiet: true });
const { Client } = require('pg');

const NAME = 'dc_flows_test';
const PORT = 3099;
const uploads = mkdtempSync(path.join(tmpdir(), 'dc-flows-'));
const admin = {
  SEED_ADMIN_MOBILE: '01700000000',
  SEED_ADMIN_EMAIL: 'admin@example.com',
  SEED_ADMIN_PASSWORD: 'FlowTest-Only-1',
};
const env = {
  ...process.env,
  ...admin,
  DB_NAME: NAME,
  PORT: String(PORT),
  STORAGE: 'local',
  OTP_ECHO: 'true',
  // The real code path, whatever the development .env says.
  OTP_BYPASS: 'false',
  OTP_SEND_ENABLED: 'true',
  UPLOAD_DIR: uploads,
  PUBLIC_API_URL: `http://localhost:${PORT}`,
  API_URL: `http://localhost:${PORT}/api`,
  // Calls: tokens are signed locally, so no media service is needed here.
  // Payments: signed callbacks, and unpaid advance bookings are swept every second.
  PAYMENT_CALLBACK_SECRET: 'flow-payment-secret-flow-payment-secret',
  PAYMENT_HOLD_SWEEP_SECONDS: '1',
  LIVEKIT_URL: 'wss://livekit.flows.test',
  LIVEKIT_API_KEY: 'flowkey',
  LIVEKIT_API_SECRET: 'flow-secret-flow-secret-flow-secret-1',
};
const run = (command) =>
  execSync(command, { cwd: root, env, stdio: ['ignore', 'ignore', 'inherit'] });

// Stands in for the web app's print page, so the API's browser step runs
// without the web app. A patient called "No PDF" gets a picture that cannot
// load, which must fail the rendering.
const PRINT_PAGE = `<!doctype html><meta charset="utf-8"><body><script>
  window.renderPrescription = (p) => {
    const page = document.createElement('section');
    page.className = 'rx-page';
    page.textContent = p.items.map((x) => x.text).join(', ');
    document.body.append(page);
    if (p.appointment.patientDetails?.fullName === 'No PDF') {
      page.append(Object.assign(new Image(), { src: 'data:image/png;base64,AAAA' }));
    }
  };
</script>`;
const web = createServer((request, response) => {
  response.setHeader('content-type', 'text/html');
  response.end(PRINT_PAGE);
});
await new Promise((resolve) => web.listen(0, '127.0.0.1', resolve));
env.WEB_URL = `http://127.0.0.1:${web.address().port}`;

const server = new Client({
  host: env.DB_HOST,
  port: Number(env.DB_PORT || 5432),
  user: env.DB_USERNAME,
  password: env.DB_PASSWORD || undefined,
  database: 'postgres',
});
await server.connect();
await server.query(`DROP DATABASE IF EXISTS ${NAME} WITH (FORCE)`);
await server.query(`CREATE DATABASE ${NAME}`);

let api;
let code = 1;
try {
  console.log('migrating and seeding an empty database...');
  run('npm run migration:run');
  run('npm run seed');
  run('npx nest build');
  api = spawn(process.execPath, ['dist/main.js'], {
    cwd: root,
    env,
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  for (let i = 0; ; i++) {
    try {
      await fetch(`http://localhost:${PORT}/api/docs`);
      break;
    } catch {
      if (i > 100) throw new Error('The API did not start');
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }
  // Both always run; either failing fails the whole run.
  code = 0;
  // FLOW_FILES="payment-flows payment-gateway-flows" runs just those.
  const only = process.env.FLOW_FILES?.split(/\s+/).filter(Boolean);
  for (const file of [
    'test/portal-flows.mjs',
    'test/booking-flows.mjs',
    'test/call-flows.mjs',
    'test/patient-app-flows.mjs',
    'test/chamber-history-flows.mjs',
    'test/admin-team-flows.mjs',
    'test/payment-gateway-flows.mjs',
    'test/payment-flows.mjs',
  ].filter((f) => !only || only.some((o) => f.includes(o)))) {
    const tests = spawn(process.execPath, [file], {
      cwd: root,
      env,
      stdio: 'inherit',
    });
    // Wait for every file, even after one has failed.
    const finished =
      (await new Promise((resolve) => tests.on('exit', resolve))) ?? 1;
    code ||= finished;
  }
} finally {
  if (api) {
    const gone = new Promise((resolve) => api.on('exit', resolve));
    api.kill();
    await gone;
  }
  await server.query(`DROP DATABASE IF EXISTS ${NAME} WITH (FORCE)`);
  await server.end();
  web.close();
  rmSync(uploads, { recursive: true, force: true });
}
process.exit(code ?? 1);
