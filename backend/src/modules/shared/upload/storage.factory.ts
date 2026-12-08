import { ConfigService } from '@nestjs/config';
import { LocalStorageDriver } from './local-storage.driver';
import { S3StorageDriver } from './s3-storage.driver';
import { StorageDriver } from './storage-driver';

/** STORAGE=local (default) or s3. STORAGE_DRIVER is the old name and still works. */
export const storageKind = (env: Record<string, unknown>) =>
  (env.STORAGE ?? env.STORAGE_DRIVER ?? 'local') as string;

export function createStorageDriver(config: ConfigService): StorageDriver {
  const optional = (key: string) => config.get<string>(key) || undefined;
  const kind = storageKind({
    STORAGE: config.get('STORAGE'),
    STORAGE_DRIVER: config.get('STORAGE_DRIVER'),
  });
  if (kind === 's3') {
    return new S3StorageDriver({
      bucket: config.getOrThrow<string>('AWS_S3_BUCKET'),
      region: config.getOrThrow<string>('AWS_REGION'),
      accessKeyId: optional('AWS_ACCESS_KEY_ID'),
      secretAccessKey: optional('AWS_SECRET_ACCESS_KEY'),
      endpoint: optional('S3_ENDPOINT'),
      publicBaseUrl: optional('S3_PUBLIC_BASE_URL'),
    });
  }
  const port = config.get<string>('PORT') ?? '3001';
  return new LocalStorageDriver(
    optional('UPLOAD_DIR') ?? 'uploads',
    (optional('PUBLIC_API_URL') ?? `http://localhost:${port}`).replace(
      /\/$/,
      '',
    ),
    config.getOrThrow<string>('JWT_SECRET'),
  );
}
