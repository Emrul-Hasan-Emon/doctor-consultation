import { existsSync } from 'node:fs';
import {
  Controller,
  Get,
  Inject,
  NotFoundException,
  Query,
  Res,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import type { Response } from 'express';
import { LocalStorageDriver } from './local-storage.driver';
import type { StorageDriver } from './storage-driver';
import { STORAGE_DRIVER } from './upload.service';

/**
 * Serves private files kept on local disk. No login guard: the signed,
 * expiring link is the permission (an <img> cannot send a bearer token).
 */
@ApiExcludeController()
@Controller('api/files')
export class FilesController {
  constructor(@Inject(STORAGE_DRIVER) private readonly driver: StorageDriver) {}

  @Get()
  read(
    @Query('key') key: string,
    @Query('expires') expires: string,
    @Query('signature') signature: string,
    @Res() res: Response,
  ) {
    const local = this.driver;
    if (
      !(local instanceof LocalStorageDriver) ||
      typeof key !== 'string' ||
      typeof signature !== 'string' ||
      !local.verify(key, Number(expires), signature)
    ) {
      throw new NotFoundException();
    }
    const path = local.pathOf(key);
    if (!existsSync(path)) throw new NotFoundException();
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.sendFile(path);
  }
}
