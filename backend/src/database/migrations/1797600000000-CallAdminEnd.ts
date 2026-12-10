import { MigrationInterface, QueryRunner } from 'typeorm';

export class CallAdminEnd1797600000000 implements MigrationInterface {
  name = 'CallAdminEnd1797600000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "public"."call_session_endreason_enum" ADD VALUE IF NOT EXISTS 'ADMIN_ENDED'`,
    );
  }

  public async down(): Promise<void> {
    // A value cannot be removed from an enum; rows may already use it.
  }
}
