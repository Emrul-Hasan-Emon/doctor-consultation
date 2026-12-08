export function validateEnv(config: Record<string, unknown>) {
  const secret = typeof config.JWT_SECRET === 'string' ? config.JWT_SECRET : '';
  if (secret.length < 32) {
    throw new Error('JWT_SECRET must be set and at least 32 characters');
  }
  const storage = String(config.STORAGE ?? config.STORAGE_DRIVER ?? 'local');
  if (!['local', 's3'].includes(storage)) {
    throw new Error('STORAGE must be local or s3');
  }
  if (storage === 's3' && !(config.AWS_S3_BUCKET && config.AWS_REGION)) {
    throw new Error('STORAGE=s3 needs AWS_S3_BUCKET and AWS_REGION');
  }
  if (
    config.WEB_URL &&
    !/^https?:\/\/[^/]+\/?$/.test(config.WEB_URL as string)
  ) {
    throw new Error('WEB_URL must be an address such as https://example.com');
  }
  return config;
}
