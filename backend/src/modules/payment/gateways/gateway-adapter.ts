import { createHmac, timingSafeEqual } from 'node:crypto';

/** What a payment gateway has to do for us. One adapter per provider. */
export interface GatewayAdapter {
  /** True for a test gateway that nobody is really paid by. */
  readonly sandbox: boolean;
  /** Starts a payment. `payload` and `response` are kept in the history as they are. */
  initiate(input: InitiateInput): Promise<InitiateResult>;
  /** Whether a callback really came from the gateway. */
  verify(callback: CallbackFields, signature: string): boolean;
}

export interface InitiateInput {
  reference: string;
  amount: number;
  appointmentId: number;
  payer: Record<string, unknown>;
}

export interface InitiateResult {
  payload: Record<string, unknown>;
  response: Record<string, unknown>;
  redirectUrl: string | null;
}

export interface CallbackFields {
  reference: string;
  status: 'SUCCESS' | 'FAILED';
  amount: number;
  transactionId: string | null;
}

/** The text a callback signs: the same on both sides. */
export const callbackText = (c: CallbackFields) =>
  [c.reference, c.status, c.amount, c.transactionId ?? ''].join('|');

export const sign = (secret: string, c: CallbackFields) =>
  createHmac('sha256', secret).update(callbackText(c)).digest('hex');

export function signatureMatches(
  secret: string,
  c: CallbackFields,
  signature: string,
): boolean {
  const expected = Buffer.from(sign(secret, c));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
