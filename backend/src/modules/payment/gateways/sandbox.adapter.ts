import {
  GatewayAdapter,
  InitiateInput,
  InitiateResult,
} from './gateway-adapter';
import { CallbackFields, signatureMatches } from './gateway-adapter';

/**
 * A pretend gateway for development and tests: it takes no money and says
 * nothing until the tester completes the payment. Callbacks are checked with a
 * shared secret exactly as a real gateway's would be.
 */
export class SandboxAdapter implements GatewayAdapter {
  readonly sandbox = true;

  constructor(private readonly secret: string) {}

  initiate(input: InitiateInput): Promise<InitiateResult> {
    return Promise.resolve({
      payload: {
        reference: input.reference,
        amount: input.amount,
        currency: 'BDT',
        appointmentId: input.appointmentId,
        payer: input.payer,
      },
      response: {
        sandbox: true,
        session: input.reference,
        message:
          'Sandbox payment created. Waiting for the tester to finish it.',
      },
      redirectUrl: null,
    });
  }

  verify(callback: CallbackFields, signature: string): boolean {
    return signatureMatches(this.secret, callback, signature);
  }
}
