import { Module } from '@nestjs/common';
import {
  AdminPaymentController,
  DoctorPaymentController,
  PatientPaymentController,
  PaymentCallbackController,
} from './controllers/payment.controllers';
import { GatewayRegistry } from './gateways/gateway-registry';
import { PaymentCoreService } from './services/payment-core.service';
import { PaymentListService } from './services/payment-list.service';
import { PaymentViewService } from './services/payment-view.service';
import { PaymentService } from './services/payment.service';

@Module({
  controllers: [
    AdminPaymentController,
    DoctorPaymentController,
    PatientPaymentController,
    PaymentCallbackController,
  ],
  providers: [
    GatewayRegistry,
    PaymentCoreService,
    PaymentViewService,
    PaymentListService,
    PaymentService,
  ],
  exports: [PaymentCoreService, PaymentViewService],
})
export class PaymentModule {}
