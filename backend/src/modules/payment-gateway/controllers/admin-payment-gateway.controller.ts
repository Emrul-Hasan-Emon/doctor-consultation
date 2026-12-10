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
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Actor } from '../../auth/decorators/actor.decorator';
import { AdminGuard } from '../../auth/guards/admin.guard';
import type { AuthActor } from '../../auth/types/auth-actor';
import { ApiPaginatedResponse } from '../../shared/dto/paginated';
import {
  IMAGE_BODY,
  ImageUpload,
} from '../../shared/upload/image-upload.interceptor';
import {
  CreatePaymentGatewayDto,
  PaymentGatewayDto,
  PaymentGatewayListQueryDto,
  PaymentGatewayOptionDto,
  UpdatePaymentGatewayDto,
} from '../dtos/payment-gateway.dto';
import { AdminPaymentGatewayService } from '../services/admin-payment-gateway.service';

@ApiTags('Admin / Payment gateway')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('api/admin/payment-gateway')
export class AdminPaymentGatewayController {
  constructor(private readonly service: AdminPaymentGatewayService) {}

  @Get()
  @ApiOperation({ summary: 'List payment gateways' })
  @ApiPaginatedResponse(PaymentGatewayDto)
  list(@Query() query: PaymentGatewayListQueryDto) {
    return this.service.list(query);
  }

  @Get('options')
  @ApiOperation({ summary: 'All active payment gateways as short refs' })
  @ApiOkResponse({ type: [PaymentGatewayOptionDto] })
  options() {
    return this.service.options();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a payment gateway' })
  @ApiOkResponse({ type: PaymentGatewayDto })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.service.get(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a payment gateway; the slug is made here' })
  @ApiCreatedResponse({ type: PaymentGatewayDto })
  create(@Body() dto: CreatePaymentGatewayDto, @Actor() actor: AuthActor) {
    return this.service.create(dto, actor);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a payment gateway' })
  @ApiOkResponse({ type: PaymentGatewayDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePaymentGatewayDto,
    @Actor() actor: AuthActor,
  ) {
    return this.service.update(id, dto, actor);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a payment gateway' })
  remove(@Param('id', ParseIntPipe) id: number, @Actor() actor: AuthActor) {
    return this.service.remove(id, actor);
  }

  @Post(':id/icon')
  @UseInterceptors(ImageUpload())
  @ApiConsumes('multipart/form-data')
  @ApiBody(IMAGE_BODY)
  @ApiOperation({ summary: 'Upload or replace the icon' })
  @ApiOkResponse({ type: PaymentGatewayDto })
  setIcon(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Actor() actor: AuthActor,
  ) {
    return this.service.setIcon(id, file, actor);
  }

  @Delete(':id/icon')
  @ApiOperation({ summary: 'Remove the icon' })
  @ApiOkResponse({ type: PaymentGatewayDto })
  removeIcon(@Param('id', ParseIntPipe) id: number, @Actor() actor: AuthActor) {
    return this.service.removeIcon(id, actor);
  }
}
