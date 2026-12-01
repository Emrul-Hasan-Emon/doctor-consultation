import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { detectImage } from './image-type';
import { isPrivateKey } from './storage-driver';
import type { StorageDriver } from './storage-driver';

export const STORAGE_DRIVER = Symbol('STORAGE_DRIVER');
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const PRIVATE_LINK_SECONDS = 10 * 60;

export interface StoredFile {
  path: string;
  url: string;
}

export type UploadedImage = Pick<Express.Multer.File, 'buffer' | 'size'>;

/** Stores and deletes media for every module, on local disk or S3. */
@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);

  constructor(@Inject(STORAGE_DRIVER) private readonly driver: StorageDriver) {}

  /** `folder` is a fixed name chosen by the caller, never user input. */
  async saveImage(
    file: UploadedImage | undefined,
    folder: string,
    visibility: 'public' | 'private' = 'public',
  ): Promise<StoredFile> {
    if (!file) throw new BadRequestException('Choose an image file');
    if (file.size > MAX_IMAGE_BYTES) {
      throw new BadRequestException('Image must be 2 MB or smaller');
    }
    const type = detectImage(file.buffer);
    if (!type) {
      throw new BadRequestException('Image must be a JPG, PNG or WebP file');
    }
    const path = `${visibility}/${folder}/${randomUUID()}.${type.ext}`;
    await this.driver.put(path, file.buffer, type.mime);
    return { path, url: this.driver.objectUrl(path) };
  }

  /** A file this server made itself, kept private. Returns its key. */
  async savePdf(file: Buffer, folder: string): Promise<string> {
    const path = `private/${folder}/${randomUUID()}.pdf`;
    await this.driver.put(path, file, 'application/pdf');
    return path;
  }

  /**
   * Best effort: a file that cannot be removed is logged and left behind rather
   * than failing a request whose database change already happened.
   */
  async remove(path: string | null | undefined): Promise<void> {
    if (!path) return;
    try {
      await this.driver.remove(path);
    } catch (error) {
      this.logger.warn(`Could not delete ${path}: ${String(error)}`);
    }
  }

  /**
   * Link to show a file now. Private files get a short-lived one. `fallback`
   * covers rows that only have a URL (entered before uploads existed).
   */
  async url(
    path: string | null,
    fallback: string | null = null,
  ): Promise<string | null> {
    if (!path) return fallback;
    return isPrivateKey(path)
      ? this.driver.temporaryUrl(path, PRIVATE_LINK_SECONDS)
      : this.driver.objectUrl(path);
  }

  /**
   * Replaces a stored image: saves the new file, lets `persist` write it to the
   * database, then deletes the old one. If `persist` fails the new file is
   * removed again.
   */
  async replaceImage(
    file: UploadedImage | undefined,
    folder: string,
    visibility: 'public' | 'private',
    persist: (stored: StoredFile) => Promise<string | null>,
  ): Promise<void> {
    const stored = await this.saveImage(file, folder, visibility);
    let previous: string | null;
    try {
      previous = await persist(stored);
    } catch (error) {
      await this.remove(stored.path);
      throw error;
    }
    await this.remove(previous);
  }
}
