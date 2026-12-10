import { Module } from '@nestjs/common';
import { AppointmentModule } from '../appointment/appointment.module';
import { BulkController } from './bulk.controller';
import { BulkService } from './bulk.service';

@Module({
  imports: [AppointmentModule],
  controllers: [BulkController],
  providers: [BulkService],
})
export class BulkModule {}
