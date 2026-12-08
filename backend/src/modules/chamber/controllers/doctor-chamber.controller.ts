import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { DoctorPortalGuard } from '../../auth/guards/doctor-portal.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { ChamberResourceDto } from '../dtos/chamber-response.dto';
import { ReplaceScheduleDto } from '../dtos/chamber-schedule-input.dto';
import {
  DoctorChamberOptionDto,
  DoctorCreateChamberDto,
} from '../dtos/doctor-chamber.dto';
import { ChamberChangeLogPageDto } from '../dtos/chamber-change-log.dto';
import { ChamberChangeLogService } from '../services/chamber-change-log.service';
import { PaginationQueryDto } from '../../shared/dto/pagination-query.dto';
import { UpdateChamberDto } from '../dtos/update-chamber.dto';
import { DoctorChamberService } from '../services/doctor-chamber.service';

// The guard only lets doctors and their staff in, so doctorId is always set.
const own = (actor: AuthActor) => actor.doctorId as number;

@ApiTags('Doctor / Chamber')
@ApiBearerAuth()
@UseGuards(DoctorPortalGuard)
@Controller('api/doctor/chamber')
export class DoctorChamberController {
  constructor(
    private readonly service: DoctorChamberService,
    private readonly history: ChamberChangeLogService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Own chambers with their weekly schedules' })
  @ApiOkResponse({ type: [ChamberResourceDto] })
  list(@Actor() actor: AuthActor) {
    return this.service.list(own(actor));
  }

  @Get('options')
  @ApiOperation({ summary: 'Own active chambers for pickers' })
  @ApiOkResponse({ type: [DoctorChamberOptionDto] })
  options(@Actor() actor: AuthActor) {
    return this.service.options(own(actor));
  }

  @Get(':id')
  @ApiOkResponse({ type: ChamberResourceDto })
  get(@Actor() actor: AuthActor, @Param('id', ParseIntPipe) id: number) {
    return this.service.get(own(actor), id);
  }

  @Get(':id/changes')
  @ApiOperation({
    summary: 'Every change made to an own chamber, newest first',
  })
  @ApiOkResponse({ type: ChamberChangeLogPageDto })
  changes(
    @Actor() actor: AuthActor,
    @Param('id', ParseIntPipe) id: number,
    @Query() query: PaginationQueryDto,
  ) {
    return this.history.list(id, query.page, query.limit, own(actor));
  }

  @Post()
  @ApiOperation({ summary: 'Create a chamber, optionally with a schedule' })
  @ApiCreatedResponse({ type: ChamberResourceDto })
  create(@Actor() actor: AuthActor, @Body() dto: DoctorCreateChamberDto) {
    return this.service.create(actor, own(actor), dto);
  }

  @Patch(':id')
  @ApiOkResponse({ type: ChamberResourceDto })
  update(
    @Actor() actor: AuthActor,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateChamberDto,
  ) {
    return this.service.update(actor, own(actor), id, dto);
  }

  @Put(':id/schedule')
  @ApiOperation({ summary: 'Replace the weekly schedule of a chamber' })
  @ApiOkResponse({ type: ChamberResourceDto })
  replaceSchedule(
    @Actor() actor: AuthActor,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReplaceScheduleDto,
  ) {
    return this.service.replaceSchedule(actor, own(actor), id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiNoContentResponse()
  remove(@Actor() actor: AuthActor, @Param('id', ParseIntPipe) id: number) {
    return this.service.remove(actor, own(actor), id);
  }
}
