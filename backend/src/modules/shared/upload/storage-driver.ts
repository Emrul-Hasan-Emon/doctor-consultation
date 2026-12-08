/**
 * Where files live. Keys look like `<folder>/<name>.<ext>`; which folders are
 * public is listed in `upload-folders.ts`. Folders are created on first use.
 */
export interface StorageDriver {
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  remove(key: string): Promise<void>;
  /** Moves a file to another key, creating its folder. */
  move(from: string, to: string): Promise<void>;
  /** Permanent address. Only readable by anyone for public folders. */
  objectUrl(key: string): string;
  /** Link that reads a private file for a limited time. */
  temporaryUrl(key: string, seconds: number): Promise<string>;
}
