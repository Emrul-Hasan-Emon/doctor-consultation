import { createHmac, timingSafeEqual } from 'node:crypto';
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import { StorageDriver } from './storage-driver';

/**
 * Files on local disk. `public/` is served as static files at /uploads/public;
 * `private/` only through a signed /api/files link.
 */
export class LocalStorageDriver implements StorageDriver {
  readonly root: string;

  constructor(
    dir: string,
    private readonly baseUrl: string,
    private readonly secret: string,
  ) {
    this.root = resolve(dir);
  }

  /** Absolute path of a key. Throws if the key points outside the root. */
  pathOf(key: string): string {
    const path = resolve(this.root, key);
    if (!path.startsWith(this.root + sep)) throw new Error('Invalid file key');
    return path;
  }

  async put(key: string, body: Buffer): Promise<void> {
    const path = this.pathOf(key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, body);
  }

  async move(from: string, to: string): Promise<void> {
    const target = this.pathOf(to);
    await mkdir(dirname(target), { recursive: true });
    await rename(this.pathOf(from), target);
  }

  async remove(key: string): Promise<void> {
    await rm(this.pathOf(key), { force: true });
  }

  objectUrl(key: string): string {
    return `${this.baseUrl}/uploads/${key}`;
  }

  temporaryUrl(key: string, seconds: number): Promise<string> {
    const expires = Math.floor(Date.now() / 1000) + seconds;
    const query = new URLSearchParams({
      key,
      expires: String(expires),
      signature: this.sign(key, expires),
    });
    return Promise.resolve(`${this.baseUrl}/api/files?${query.toString()}`);
  }

  verify(key: string, expires: number, signature: string): boolean {
    if (!Number.isInteger(expires) || expires * 1000 < Date.now()) return false;
    const expected = Buffer.from(this.sign(key, expires));
    const given = Buffer.from(signature);
    return expected.length === given.length && timingSafeEqual(expected, given);
  }

  private sign(key: string, expires: number): string {
    return createHmac('sha256', `files:${this.secret}`)
      .update(`${key}\n${expires}`)
      .digest('base64url');
  }
}
