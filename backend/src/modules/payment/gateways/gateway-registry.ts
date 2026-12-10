import { ConflictException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GatewayAdapter } from './gateway-adapter';
import { SandboxAdapter } from './sandbox.adapter';

/**
 * Finds the adapter of a gateway by its slug. There is no real provider yet, so
 * every gateway uses the sandbox adapter, and only where that is allowed (not in
 * production, unless PAYMENT_SANDBOX=true).
 */
@Injectable()
export class GatewayRegistry {
  private readonly sandbox: SandboxAdapter;
  readonly sandboxAllowed: boolean;
  readonly secret: string;

  constructor(config: ConfigService) {
    this.secret =
      config.get<string>('PAYMENT_CALLBACK_SECRET') ||
      config.get<string>('JWT_SECRET') ||
      'dev-only-payment-secret';
    this.sandboxAllowed =
      config.get<string>('PAYMENT_SANDBOX') === 'true' ||
      (config.get<string>('NODE_ENV') ?? 'development') !== 'production';
    this.sandbox = new SandboxAdapter(this.secret);
  }

  /** The adapter for a gateway, or a 409 when none is connected. */
  forSlug(slug: string): GatewayAdapter {
    void slug; // Real adapters are chosen by slug here when they exist.
    if (!this.sandboxAllowed) {
      throw new ConflictException('This payment gateway is not connected yet');
    }
    return this.sandbox;
  }
}
