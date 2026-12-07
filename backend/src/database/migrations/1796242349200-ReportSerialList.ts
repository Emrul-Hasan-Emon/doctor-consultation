import { MigrationInterface, QueryRunner } from 'typeorm';

export class ReportSerialList1796242349200 implements MigrationInterface {
  name = 'ReportSerialList1796242349200';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_1f0661ff87098c04e65967a237"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" ADD "maxReportPatients" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" ADD "reportSerial" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_110f61fcc3940584b0c76ea235" ON "appointment"  ("chamberTurnId", "appointmentDate", "reportSerial", "slotNumber") WHERE "status" <> 'CANCELLED'`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" ADD CONSTRAINT "CHK_turn_report_capacity" CHECK ("maxReportPatients" >= 0)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" DROP CONSTRAINT "CHK_turn_report_capacity"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_110f61fcc3940584b0c76ea235"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" DROP COLUMN "reportSerial"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" DROP COLUMN "maxReportPatients"`,
    );
    // Fails, and changes nothing, while both lists hold the same serial.
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_1f0661ff87098c04e65967a237" ON "appointment" ("chamberTurnId", "appointmentDate", "slotNumber") WHERE "status" <> 'CANCELLED'`,
    );
  }
}
