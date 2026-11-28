import { Controller } from '@nestjs/common';
import { PatientDegreeService } from '../services/patient-degree.service';

@Controller('api/patient/degree')
export class PatientDegreeController {
  constructor(private readonly service: PatientDegreeService) {}
}
