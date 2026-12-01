export function validateEnv(config: Record<string, unknown>) {
  const secret = typeof config.JWT_SECRET === 'string' ? config.JWT_SECRET : '';
  if (secret.length < 32) {
    throw new Error('JWT_SECRET must be set and at least 32 characters');
  }
  if (
    config.STORAGE_DRIVER &&
    !['local', 's3'].includes(config.STORAGE_DRIVER as string)
  ) {
    throw new Error('STORAGE_DRIVER must be local or s3');
  }
  if (
    config.STORAGE_DRIVER === 's3' &&
    !(config.AWS_S3_BUCKET && config.AWS_REGION)
  ) {
    throw new Error('STORAGE_DRIVER=s3 needs AWS_S3_BUCKET and AWS_REGION');
  }
  if (
    config.WEB_URL &&
    !/^https?:\/\/[^/]+\/?$/.test(config.WEB_URL as string)
  ) {
    throw new Error('WEB_URL must be an address such as https://example.com');
  }
  return config;
}
