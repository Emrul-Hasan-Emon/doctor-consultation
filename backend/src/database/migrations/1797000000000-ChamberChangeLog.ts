import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChamberChangeLog1797000000000 implements MigrationInterface {
  name = 'ChamberChangeLog1797000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."chamber_change_log_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."chamber_change_log_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."chamber_change_log_kind_enum" AS ENUM('CREATED', 'UPDATED', 'SCHEDULE_CHANGED', 'DELETED')`,
    );
    await queryRunner.query(
      `CREATE TABLE "chamber_change_log" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "createdBy" integer, "creatorName" character varying(255), "creatorType" "public"."chamber_change_log_creatortype_enum", "updatedBy" integer, "updaterName" character varying(255), "updaterType" "public"."chamber_change_log_updatertype_enum", "chamberId" integer NOT NULL, "doctorId" integer NOT NULL, "kind" "public"."chamber_change_log_kind_enum" NOT NULL, "changes" jsonb NOT NULL DEFAULT '[]', CONSTRAINT "PK_3755a2fb95527fcbea98e3cb334" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_aca5d85fccb85b154fa07187ee" ON "chamber_change_log"  ("chamberId", "id") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_aca5d85fccb85b154fa07187ee"`,
    );
    await queryRunner.query(`DROP TABLE "chamber_change_log"`);
    await queryRunner.query(
      `DROP TYPE "public"."chamber_change_log_kind_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."chamber_change_log_updatertype_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."chamber_change_log_creatortype_enum"`,
    );
  }
}
