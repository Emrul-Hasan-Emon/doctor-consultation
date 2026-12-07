import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChamberFeeRules1796231248744 implements MigrationInterface {
  name = 'ChamberFeeRules1796231248744';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."chamber_fee_rule_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."chamber_fee_rule_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."chamber_fee_rule_kind_enum" AS ENUM('CONSULTATION', 'REPORT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."chamber_fee_rule_withinunit_enum" AS ENUM('DAY', 'MONTH')`,
    );
    await queryRunner.query(
      `CREATE TABLE "chamber_fee_rule" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "createdBy" integer, "creatorName" character varying(255), "creatorType" "public"."chamber_fee_rule_creatortype_enum", "updatedBy" integer, "updaterName" character varying(255), "updaterType" "public"."chamber_fee_rule_updatertype_enum", "chamberId" integer NOT NULL, "kind" "public"."chamber_fee_rule_kind_enum" NOT NULL, "withinValue" integer NOT NULL, "withinUnit" "public"."chamber_fee_rule_withinunit_enum" NOT NULL, "fee" integer NOT NULL, CONSTRAINT "CHK_fee_rule_fee" CHECK ("fee" >= 0), CONSTRAINT "CHK_fee_rule_window" CHECK ("withinValue" > 0), CONSTRAINT "PK_987f8759108ec8771eede763fd4" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_7c69786ba7b7a18d004c4962d3" ON "chamber_fee_rule"  ("chamberId", "kind", "withinValue", "withinUnit") WHERE "deletedAt" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber" ADD "chargesReportFee" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."chamber_reportserialmode_enum" AS ENUM('SHARED', 'SEPARATE')`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber" ADD "reportSerialMode" "public"."chamber_reportserialmode_enum" NOT NULL DEFAULT 'SHARED'`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."appointment_visitkind_enum" AS ENUM('CONSULTATION', 'REPORT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" ADD "visitKind" "public"."appointment_visitkind_enum" NOT NULL DEFAULT 'CONSULTATION'`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" ADD "feeWindowValue" integer`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."appointment_feewindowunit_enum" AS ENUM('DAY', 'MONTH')`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" ADD "feeWindowUnit" "public"."appointment_feewindowunit_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" ADD "referenceAppointmentId" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_fee_rule" ADD CONSTRAINT "FK_bef9209218ddb86ae5f140dc3f8" FOREIGN KEY ("chamberId") REFERENCES "chamber"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" ADD CONSTRAINT "FK_8bab55c50ad16a568e46c4806e4" FOREIGN KEY ("referenceAppointmentId") REFERENCES "appointment"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "appointment" DROP CONSTRAINT "FK_8bab55c50ad16a568e46c4806e4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_fee_rule" DROP CONSTRAINT "FK_bef9209218ddb86ae5f140dc3f8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" DROP COLUMN "referenceAppointmentId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" DROP COLUMN "feeWindowUnit"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."appointment_feewindowunit_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" DROP COLUMN "feeWindowValue"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" DROP COLUMN "visitKind"`,
    );
    await queryRunner.query(`DROP TYPE "public"."appointment_visitkind_enum"`);
    await queryRunner.query(
      `ALTER TABLE "chamber" DROP COLUMN "reportSerialMode"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."chamber_reportserialmode_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber" DROP COLUMN "chargesReportFee"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_7c69786ba7b7a18d004c4962d3"`,
    );
    await queryRunner.query(`DROP TABLE "chamber_fee_rule"`);
    await queryRunner.query(
      `DROP TYPE "public"."chamber_fee_rule_withinunit_enum"`,
    );
    await queryRunner.query(`DROP TYPE "public"."chamber_fee_rule_kind_enum"`);
    await queryRunner.query(
      `DROP TYPE "public"."chamber_fee_rule_updatertype_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."chamber_fee_rule_creatortype_enum"`,
    );
  }
}
