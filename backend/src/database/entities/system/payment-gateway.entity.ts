import { Column, Entity } from 'typeorm';
import { AppBaseEntity } from '../base/app-base.entity';

/** A way to pay online (bKash, a card processor, ...), managed by admins. */
@Entity('payment_gateway')
export class PaymentGateway extends AppBaseEntity {
  @Column({ length: 255, unique: true })
  name: string;

  /** Made from the name when it is created, then kept stable. */
  @Column({ length: 255, unique: true })
  slug: string;

  /** Icon: storage key and public URL. */
  @Column({ type: 'varchar', length: 512, nullable: true })
  iconPath: string | null;

  @Column({ type: 'varchar', length: 1024, nullable: true })
  iconUrl: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ default: true })
  isActive: boolean;
}
