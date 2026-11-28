import { AdminGuard } from '../../auth/guards/admin.guard';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { ApiPaginatedResponse } from '../../shared/dto/paginated';
import type { AuthActor } from '../../auth/types/auth-actor';
import {
  CreateMedicineDto,
  ImportMedicinesDto,
  ImportMedicinesResultDto,
  MedicineDto,
  MedicineListQueryDto,
  UpdateMedicineDto,
} from '../dtos/medicine.dto';
import { AdminMedicineService } from '../services/admin-medicine.service';

@ApiTags('Admin / Medicine')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('api/admin/medicine')
export class AdminMedicineController {
  constructor(private readonly service: AdminMedicineService) {}

  @Get()
  @ApiOperation({ summary: 'List medicines (search brand or generic)' })
  @ApiPaginatedResponse(MedicineDto)
  list(@Query() query: MedicineListQueryDto) {
    return this.service.list(query);
  }

  @Post('import')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Bulk upsert medicines on sourceKey, with per-item errors',
  })
  @ApiOkResponse({ type: ImportMedicinesResultDto })
  import(@Body() dto: ImportMedicinesDto, @Actor() actor: AuthActor) {
    return this.service.import(dto.items, actor);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a medicine' })
  @ApiOkResponse({ type: MedicineDto })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.service.get(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a medicine' })
  @ApiCreatedResponse({ type: MedicineDto })
  create(@Body() dto: CreateMedicineDto, @Actor() actor: AuthActor) {
    return this.service.create(dto, actor);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a medicine' })
  @ApiOkResponse({ type: MedicineDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMedicineDto,
    @Actor() actor: AuthActor,
  ) {
    return this.service.update(id, dto, actor);
  }
}
