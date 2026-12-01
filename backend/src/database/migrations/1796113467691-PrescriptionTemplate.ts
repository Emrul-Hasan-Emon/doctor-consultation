import { MigrationInterface, QueryRunner } from 'typeorm';

export class PrescriptionTemplate1796113467691 implements MigrationInterface {
  name = 'PrescriptionTemplate1796113467691';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."prescription_template_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."prescription_template_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TABLE "prescription_template" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "createdBy" integer, "creatorName" character varying(255), "creatorType" "public"."prescription_template_creatortype_enum", "updatedBy" integer, "updaterName" character varying(255), "updaterType" "public"."prescription_template_updatertype_enum", "doctorId" integer NOT NULL, "chamberId" integer, "layout" jsonb NOT NULL, "backgroundPath" character varying(1024), "nextBackgroundPath" character varying(1024), "printBackground" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_7faa46440fbc099b23d1450df75" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_49d51279ffb647832c898450c1" ON "prescription_template"  ("doctorId", "chamberId", "id") `,
    );
    await queryRunner.query(`ALTER TABLE "diagnosis" ADD "templateId" integer`);
    await queryRunner.query(
      `ALTER TABLE "prescription_template" ADD CONSTRAINT "FK_fa7ce3fbea1fa5100c0e3fd540f" FOREIGN KEY ("doctorId") REFERENCES "doctor"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "prescription_template" ADD CONSTRAINT "FK_eae33bca8463bd1a9509de953b5" FOREIGN KEY ("chamberId") REFERENCES "chamber"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis" ADD CONSTRAINT "FK_395fff117ee8d082f8ac5221c45" FOREIGN KEY ("templateId") REFERENCES "prescription_template"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "diagnosis" DROP CONSTRAINT "FK_395fff117ee8d082f8ac5221c45"`,
    );
    await queryRunner.query(
      `ALTER TABLE "prescription_template" DROP CONSTRAINT "FK_eae33bca8463bd1a9509de953b5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "prescription_template" DROP CONSTRAINT "FK_fa7ce3fbea1fa5100c0e3fd540f"`,
    );
    await queryRunner.query(`ALTER TABLE "diagnosis" DROP COLUMN "templateId"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_49d51279ffb647832c898450c1"`,
    );
    await queryRunner.query(`DROP TABLE "prescription_template"`);
    await queryRunner.query(
      `DROP TYPE "public"."prescription_template_updatertype_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."prescription_template_creatortype_enum"`,
    );
  }
}
