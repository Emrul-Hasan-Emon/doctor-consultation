import { Module } from '@nestjs/common';
import { AdminPrescriptionTemplateController } from './controllers/admin-prescription-template.controller';
import { AdminPrescriptionTemplateService } from './services/admin-prescription-template.service';
import { PrescriptionTemplateCommonService } from './services/prescription-template-common.service';

@Module({
  controllers: [AdminPrescriptionTemplateController],
  providers: [
    PrescriptionTemplateCommonService,
    AdminPrescriptionTemplateService,
  ],
  exports: [PrescriptionTemplateCommonService],
})
export class PrescriptionTemplateModule {}
