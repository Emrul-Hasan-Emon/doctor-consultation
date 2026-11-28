import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseEnumPipe,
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
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { AdminGuard } from '../../auth/guards/admin.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { ApiPaginatedResponse } from '../../shared/dto/paginated';
import {
  CreateGeoDto,
  GeoDto,
  GeoListQueryDto,
  GeoParentQueryDto,
  UpdateGeoDto,
} from '../dtos/geo.dto';
import { AdminGeoService } from '../services/admin-geo.service';
import { GeoLevel } from '../utils/geo-level';

const Level = () => Param('level', new ParseEnumPipe(GeoLevel));

@ApiTags('Admin / Geo')
@ApiBearerAuth()
@ApiParam({ name: 'level', enum: GeoLevel })
@UseGuards(AdminGuard)
@Controller('api/admin/geo/:level')
export class AdminGeoController {
  constructor(private readonly service: AdminGeoService) {}

  @Get()
  @ApiOperation({ summary: 'List divisions, districts, areas or sub areas' })
  @ApiPaginatedResponse(GeoDto)
  list(@Level() level: GeoLevel, @Query() query: GeoListQueryDto) {
    return this.service.list(level, query);
  }

  @Get('options')
  @ApiOperation({ summary: 'Active rows for pickers' })
  options(@Level() level: GeoLevel, @Query() query: GeoParentQueryDto) {
    return this.service.options(level, query);
  }

  @Get(':id')
  @ApiOkResponse({ type: GeoDto })
  get(@Level() level: GeoLevel, @Param('id', ParseIntPipe) id: number) {
    return this.service.get(level, id);
  }

  @Post()
  @ApiCreatedResponse({ type: GeoDto })
  create(
    @Level() level: GeoLevel,
    @Body() dto: CreateGeoDto,
    @Actor() actor: AuthActor,
  ) {
    return this.service.create(level, dto, actor);
  }

  @Patch(':id')
  @ApiOkResponse({ type: GeoDto })
  update(
    @Level() level: GeoLevel,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateGeoDto,
    @Actor() actor: AuthActor,
  ) {
    return this.service.update(level, id, dto, actor);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete (409 while anything uses it)' })
  remove(
    @Level() level: GeoLevel,
    @Param('id', ParseIntPipe) id: number,
    @Actor() actor: AuthActor,
  ) {
    return this.service.remove(level, id, actor);
  }
}
