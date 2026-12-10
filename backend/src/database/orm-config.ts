import { existsSync, readFileSync } from 'node:fs';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSourceOptions } from 'typeorm';
import { ALL_ENTITIES } from './entities/all-entities';
import { AuditFieldsSubscriber } from './subscribers/audit-fields.subscriber';

type Env = { get(key: string): string | undefined };

/**
 * TLS to the database. With DB_SSL=true the server's certificate is checked,
 * against DB_SSL_CA (a file path or the certificate text) when the provider
 * uses its own authority. DB_SSL_INSECURE=true skips the check: a stop-gap
 * for a private network, never for the internet.
 */
function sslOptions(env: Env) {
  if (env.get('DB_SSL') !== 'true') return false;
  const ca = env.get('DB_SSL_CA')?.trim();
  return {
    rejectUnauthorized: env.get('DB_SSL_INSECURE') !== 'true',
    ...(ca && { ca: existsSync(ca) ? readFileSync(ca, 'utf8') : ca }),
  };
}

/** Shared by the Nest runtime and the TypeORM CLI. */
export function buildDataSourceOptions(env: Env): DataSourceOptions {
  return {
    type: 'postgres',
    host: env.get('DB_HOST') ?? 'localhost',
    port: Number(env.get('DB_PORT') ?? 5432),
    username: env.get('DB_USERNAME') ?? 'postgres',
    password: env.get('DB_PASSWORD') || undefined,
    database: env.get('DB_NAME') ?? 'doctor_consultation',
    ssl: sslOptions(env),
    entities: ALL_ENTITIES,
    subscribers: [AuditFieldsSubscriber],
    migrations: [__dirname + '/migrations/*{.ts,.js}'],
    // Never auto-sync. Schema changes go through migrations only.
    synchronize: false,
    logging: env.get('DB_LOGGING') === 'true',
  };
}

export const ormConfig = (config: ConfigService): TypeOrmModuleOptions =>
  buildDataSourceOptions(config);
