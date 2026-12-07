import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuditService } from './audit/audit.service';
import { PdfRendererService } from './pdf/pdf-renderer.service';
import { SmsService } from './sms/sms.service';
import { FilesController } from './upload/files.controller';
import { createStorageDriver } from './upload/storage.factory';
import { STORAGE_DRIVER, UploadService } from './upload/upload.service';

/** Services every feature module uses. */
@Global()
@Module({
  controllers: [FilesController],
  providers: [
    AuditService,
    UploadService,
    PdfRendererService,
    SmsService,
    {
      provide: STORAGE_DRIVER,
      inject: [ConfigService],
      useFactory: createStorageDriver,
    },
  ],
  exports: [AuditService, UploadService, PdfRendererService, SmsService],
})
export class SharedModule {}
