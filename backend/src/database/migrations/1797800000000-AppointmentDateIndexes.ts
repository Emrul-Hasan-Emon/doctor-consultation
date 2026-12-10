import { MigrationInterface, QueryRunner } from 'typeorm';

export class AppointmentDateIndexes1797800000000 implements MigrationInterface {
  name = 'AppointmentDateIndexes1797800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // The chamber filter, the bookings tab of a chamber, and the admin list by date.
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_appointment_chamber_date" ON "appointment" ("chamberId", "appointmentDate")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_appointment_date_status" ON "appointment" ("appointmentDate", "status")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_appointment_date_status"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_appointment_chamber_date"`,
    );
  }
}
