import { Controller } from '@nestjs/common';
import { DoctorGeoService } from '../services/doctor-geo.service';

@Controller('api/doctor/geo')
export class DoctorGeoController {
  constructor(private readonly service: DoctorGeoService) {}
}
