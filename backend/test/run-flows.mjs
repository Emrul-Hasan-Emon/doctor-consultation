// npm run test:flows
//
// Creates an empty database, runs every migration and the seed, starts the API
// on it, runs portal-flows.mjs and drops the database again. The development
// database is not touched.
import { execSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync, rmSync } from 'node:fs';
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
  STORAGE_DRIVER: 'local',
  UPLOAD_DIR: uploads,
  PUBLIC_API_URL: `http://localhost:${PORT}`,
  API_URL: `http://localhost:${PORT}/api`,
};
const run = (command) =>
  execSync(command, { cwd: root, env, stdio: ['ignore', 'ignore', 'inherit'] });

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
  const tests = spawn(process.execPath, ['test/portal-flows.mjs'], {
    cwd: root,
    env,
    stdio: 'inherit',
  });
  code = await new Promise((resolve) => tests.on('exit', resolve));
} finally {
  if (api) {
    const gone = new Promise((resolve) => api.on('exit', resolve));
    api.kill();
    await gone;
  }
  await server.query(`DROP DATABASE IF EXISTS ${NAME} WITH (FORCE)`);
  await server.end();
  rmSync(uploads, { recursive: true, force: true });
}
process.exit(code ?? 1);
