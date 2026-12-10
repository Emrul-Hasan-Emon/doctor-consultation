import { BadRequestException } from '@nestjs/common';
import type { PayerInfo } from '../../../database/entities';
import { PaymentMethod } from '../../../database/enums';

const text = (
  source: Record<string, unknown>,
  key: string,
  label: string,
  required: boolean,
  max = 120,
): string | undefined => {
  const value = source[key];
  if (value === undefined || value === null || value === '') {
    if (required) throw new BadRequestException(`${label} is required`);
    return undefined;
  }
  if (typeof value !== 'string' || value.trim().length > max) {
    throw new BadRequestException(`${label} is not valid`);
  }
  return value.trim();
};

const MOBILE = /^(\+?88)?01[3-9]\d{8}$/;

/**
 * Checks the payer details for a method and keeps only the fields that belong
 * to it. New methods are added here.
 */
export function validatePayerInfo(
  method: PaymentMethod,
  raw: Record<string, unknown>,
): PayerInfo {
  const source = raw ?? {};
  switch (method) {
    case PaymentMethod.MFS: {
      const mobile = text(
        source,
        'mobile',
        'The wallet mobile number',
        true,
        20,
      )!;
      if (!MOBILE.test(mobile)) {
        throw new BadRequestException('The wallet mobile number is not valid');
      }
      return {
        type: 'MFS',
        provider: text(
          source,
          'provider',
          'The wallet (bKash, Nagad...)',
          true,
          40,
        ),
        mobile,
      };
    }
    case PaymentMethod.BANK:
      return {
        type: 'BANK',
        bankName: text(source, 'bankName', 'The bank name', true),
        accountHolderName: text(
          source,
          'accountHolderName',
          'The account holder',
          true,
        ),
        accountNo: text(source, 'accountNo', 'The account number', true, 40),
        branch: text(source, 'branch', 'The branch', false),
        routingNo: text(source, 'routingNo', 'The routing number', false, 20),
      };
    case PaymentMethod.CARD: {
      const last4 = text(source, 'last4', 'The last 4 digits', false, 4);
      if (last4 && !/^\d{4}$/.test(last4)) {
        throw new BadRequestException('The last 4 digits are not valid');
      }
      return {
        type: 'CARD',
        cardHolderName: text(
          source,
          'cardHolderName',
          'The card holder',
          false,
        ),
        last4,
        brand: text(source, 'brand', 'The card brand', false, 30),
      };
    }
    default:
      throw new BadRequestException('This payment method is not online');
  }
}
