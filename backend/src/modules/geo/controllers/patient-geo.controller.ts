import { Controller } from '@nestjs/common';
import { PatientGeoService } from '../services/patient-geo.service';

@Controller('api/patient/geo')
export class PatientGeoController {
  constructor(private readonly service: PatientGeoService) {}
}
