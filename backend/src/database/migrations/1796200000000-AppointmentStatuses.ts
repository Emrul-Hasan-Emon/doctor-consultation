import { MigrationInterface, QueryRunner } from 'typeorm';

const TYPES = [
  'appointment_status_enum',
  'appointment_status_log_fromstatus_enum',
  'appointment_status_log_tostatus_enum',
];

/**
 * Appointment statuses: SCHEDULED becomes CONFIRMED, and PENDING (a patient's
 * request), IN_PROGRESS and ON_HOLD are added. Written by hand: renaming a
 * value keeps every row and the partial unique index as they are, and the new
 * values are placed so the order matches the TypeScript enum. A value added
 * here cannot be used in this transaction, so no data is touched.
 */
export class AppointmentStatuses1796200000000 implements MigrationInterface {
  name = 'AppointmentStatuses1796200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const type of TYPES) {
      const t = `"public"."${type}"`;
      await queryRunner.query(
        `ALTER TYPE ${t} RENAME VALUE 'SCHEDULED' TO 'CONFIRMED'`,
      );
      await queryRunner.query(
        `ALTER TYPE ${t} ADD VALUE IF NOT EXISTS 'PENDING' BEFORE 'CONFIRMED'`,
      );
      await queryRunner.query(
        `ALTER TYPE ${t} ADD VALUE IF NOT EXISTS 'IN_PROGRESS' AFTER 'CONFIRMED'`,
      );
      await queryRunner.query(
        `ALTER TYPE ${t} ADD VALUE IF NOT EXISTS 'ON_HOLD' AFTER 'IN_PROGRESS'`,
      );
    }
  }

  /**
   * Postgres cannot drop enum values, so the three added values stay in the
   * type. Rows are mapped back to what the old code understands.
   */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "appointment" SET "status" = 'CONFIRMED' WHERE "status" IN ('PENDING', 'IN_PROGRESS', 'ON_HOLD')`,
    );
    for (const column of ['fromStatus', 'toStatus']) {
      await queryRunner.query(
        `UPDATE "appointment_status_log" SET "${column}" = 'CONFIRMED' WHERE "${column}" IN ('PENDING', 'IN_PROGRESS', 'ON_HOLD')`,
      );
    }
    for (const type of TYPES) {
      await queryRunner.query(
        `ALTER TYPE "public"."${type}" RENAME VALUE 'CONFIRMED' TO 'SCHEDULED'`,
      );
    }
  }
}
