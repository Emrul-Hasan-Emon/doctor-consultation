import { AdminGuard } from '../../auth/guards/admin.guard';
import {
  Body,
  Controller,
  Delete,
  HttpCode,
  Get,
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
import { RefDto } from '../../shared/dto/ref.dto';
import {
  CreateDegreeDto,
  DegreeDto,
  DegreeListQueryDto,
  UpdateDegreeDto,
} from '../dtos/degree.dto';
import { AdminDegreeService } from '../services/admin-degree.service';

@ApiTags('Admin / Degree')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('api/admin/degree')
export class AdminDegreeController {
  constructor(private readonly service: AdminDegreeService) {}

  @Get()
  @ApiOperation({ summary: 'List degrees' })
  @ApiPaginatedResponse(DegreeDto)
  list(@Query() query: DegreeListQueryDto) {
    return this.service.list(query);
  }

  @Get('options')
  @ApiOperation({ summary: 'All active degrees as short refs' })
  @ApiOkResponse({ type: [RefDto] })
  options() {
    return this.service.options();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a degree' })
  @ApiOkResponse({ type: DegreeDto })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.service.get(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a degree' })
  @ApiCreatedResponse({ type: DegreeDto })
  create(@Body() dto: CreateDegreeDto, @Actor() actor: AuthActor) {
    return this.service.create(dto, actor);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a degree' })
  @ApiOkResponse({ type: DegreeDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDegreeDto,
    @Actor() actor: AuthActor,
  ) {
    return this.service.update(id, dto, actor);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Delete a degree (409 while doctors use it)',
  })
  remove(@Param('id', ParseIntPipe) id: number, @Actor() actor: AuthActor) {
    return this.service.remove(id, actor);
  }
}
