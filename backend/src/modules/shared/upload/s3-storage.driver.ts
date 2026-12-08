import {
  CopyObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { StorageDriver } from './storage-driver';

export interface S3Settings {
  bucket: string;
  region: string;
  /** Omit to use the SDK's default credential chain (env, instance role). */
  accessKeyId?: string;
  secretAccessKey?: string;
  /** For S3-compatible stores. */
  endpoint?: string;
  /** CDN or custom domain in front of the bucket. */
  publicBaseUrl?: string;
}

/**
 * Files in an S3 bucket. The bucket must allow public reads of `public/*` only
 * (bucket policy); objects under `private/` are read through presigned links.
 */
export class S3StorageDriver implements StorageDriver {
  private readonly client: S3Client;

  constructor(private readonly settings: S3Settings) {
    this.client = new S3Client({
      region: settings.region,
      endpoint: settings.endpoint,
      forcePathStyle: !!settings.endpoint,
      credentials:
        settings.accessKeyId && settings.secretAccessKey
          ? {
              accessKeyId: settings.accessKeyId,
              secretAccessKey: settings.secretAccessKey,
            }
          : undefined,
    });
  }

  async put(key: string, body: Buffer, contentType: string): Promise<void> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.settings.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      }),
    );
  }

  async move(from: string, to: string): Promise<void> {
    await this.client.send(
      new CopyObjectCommand({
        Bucket: this.settings.bucket,
        CopySource: encodeURIComponent(`${this.settings.bucket}/${from}`),
        Key: to,
      }),
    );
    await this.remove(from);
  }

  async remove(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.settings.bucket, Key: key }),
    );
  }

  objectUrl(key: string): string {
    const base =
      this.settings.publicBaseUrl?.replace(/\/$/, '') ??
      `https://${this.settings.bucket}.s3.${this.settings.region}.amazonaws.com`;
    return `${base}/${key}`;
  }

  temporaryUrl(key: string, seconds: number): Promise<string> {
    return getSignedUrl(
      this.client,
      new GetObjectCommand({ Bucket: this.settings.bucket, Key: key }),
      { expiresIn: seconds },
    );
  }
}
