import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { AdminGuard } from '../../auth/guards/admin.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { SaveDiagnosisDto } from '../dtos/diagnosis.dto';
import { AdminDiagnosisService } from '../services/admin-diagnosis.service';

const Id = () => Param('id', ParseIntPipe);

@ApiTags('Admin / Prescription')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('api/admin/diagnosis')
export class AdminDiagnosisController {
  constructor(private readonly service: AdminDiagnosisService) {}

  @Post('appointment/:id')
  @HttpCode(200)
  @ApiOperation({ summary: 'Open the prescription, creating the first draft' })
  open(@Id() id: number) {
    return this.service.open(id);
  }

  @Get('appointment/:id')
  @ApiOperation({ summary: 'The latest prescription of an appointment' })
  byAppointment(
    @Id() id: number,
    @Query('sequence', new ParseIntPipe({ optional: true }))
    sequence?: number,
  ) {
    return this.service.byAppointment(id, sequence);
  }

  @Get('appointment/:id/all')
  @ApiOperation({ summary: 'Every prescription of an appointment' })
  all(@Id() id: number) {
    return this.service.all(id);
  }

  @Post('appointment/:id/another')
  @HttpCode(200)
  @ApiOperation({ summary: 'Start the next prescription (max 3 per visit)' })
  another(@Id() id: number) {
    return this.service.addAnother(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Save the whole draft' })
  save(@Id() id: number, @Body() dto: SaveDiagnosisDto) {
    return this.service.save(id, dto);
  }

  @Post(':id/complete')
  @HttpCode(200)
  @ApiOperation({ summary: 'Complete the prescription and the visit' })
  complete(@Actor() actor: AuthActor, @Id() id: number) {
    return this.service.complete(actor, id);
  }

  @Post(':id/pdf')
  @HttpCode(200)
  @ApiOperation({ summary: 'Short-lived link to the PDF, made if missing' })
  pdf(@Id() id: number) {
    return this.service.pdf(id);
  }
}
