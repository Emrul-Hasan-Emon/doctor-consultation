/**
 * Where files live. Keys look like `public/<folder>/<name>.<ext>` or
 * `private/<folder>/<name>.<ext>`; the first segment decides who may read.
 */
export interface StorageDriver {
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  remove(key: string): Promise<void>;
  /** Permanent address. Only readable by anyone for `public/` keys. */
  objectUrl(key: string): string;
  /** Link that reads a private file for a limited time. */
  temporaryUrl(key: string, seconds: number): Promise<string>;
}

export const isPrivateKey = (key: string) => key.startsWith('private/');
