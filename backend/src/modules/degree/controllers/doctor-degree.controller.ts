import { Controller } from '@nestjs/common';
import { DoctorDegreeService } from '../services/doctor-degree.service';

@Controller('api/doctor/degree')
export class DoctorDegreeController {
  constructor(private readonly service: DoctorDegreeService) {}
}
