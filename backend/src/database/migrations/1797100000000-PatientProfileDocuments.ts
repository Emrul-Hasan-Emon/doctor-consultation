import { MigrationInterface, QueryRunner } from 'typeorm';

export class PatientProfileDocuments1797100000000 implements MigrationInterface {
  name = 'PatientProfileDocuments1797100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_589f5bdaa8b34421a72ca8bb3a"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."medical_document_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."medical_document_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."medical_document_kind_enum" AS ENUM('IMAGE', 'PDF')`,
    );
    await queryRunner.query(
      `CREATE TABLE "medical_document" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "createdBy" integer, "creatorName" character varying(255), "creatorType" "public"."medical_document_creatortype_enum", "updatedBy" integer, "updaterName" character varying(255), "updaterType" "public"."medical_document_updatertype_enum", "patientId" integer NOT NULL, "doctorId" integer, "appointmentId" integer, "kind" "public"."medical_document_kind_enum" NOT NULL, "title" character varying(255), "filePath" character varying(512) NOT NULL, "mimeType" character varying(100) NOT NULL, "sizeBytes" integer NOT NULL, CONSTRAINT "PK_bd2e233a13beb574af8db3fa43e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_2daa83cea7a95eaf65756aab1a" ON "medical_document"  ("appointmentId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f547d8ac6f64ec99bc88cb83eb" ON "medical_document"  ("patientId", "doctorId", "id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_681966657a8b18bc2e06d8316e" ON "medical_document"  ("patientId", "id") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."patient_gender_enum" AS ENUM('MALE', 'FEMALE', 'OTHER')`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ADD "gender" "public"."patient_gender_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "patient" ADD "dateOfBirth" date`);
    await queryRunner.query(
      `ALTER TABLE "patient" ADD "heightCm" numeric(5,1)`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ADD "weightKg" numeric(5,1)`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ADD "bloodGroup" character varying(5)`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis" ADD "sequence" integer NOT NULL DEFAULT '1'`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" DROP CONSTRAINT "FK_dd0a9de126d8a86c66bbcc42e5b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" DROP CONSTRAINT "FK_a8f557ede4964634072fc07c195"`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ALTER COLUMN "divisionId" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ALTER COLUMN "districtId" DROP NOT NULL`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_589f5bdaa8b34421a72ca8bb3a" ON "diagnosis"  ("appointmentId") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_1e33150bbf763cd47087c869db" ON "diagnosis"  ("appointmentId", "sequence") `,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ADD CONSTRAINT "FK_dd0a9de126d8a86c66bbcc42e5b" FOREIGN KEY ("divisionId") REFERENCES "division"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ADD CONSTRAINT "FK_a8f557ede4964634072fc07c195" FOREIGN KEY ("districtId") REFERENCES "district"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "medical_document" ADD CONSTRAINT "FK_6998ce913f32957a5e494f97a1c" FOREIGN KEY ("patientId") REFERENCES "patient"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "medical_document" ADD CONSTRAINT "FK_8ee3b7b4ea9d9ba8154b800ea6a" FOREIGN KEY ("doctorId") REFERENCES "doctor"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "medical_document" ADD CONSTRAINT "FK_2daa83cea7a95eaf65756aab1a1" FOREIGN KEY ("appointmentId") REFERENCES "appointment"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "medical_document" DROP CONSTRAINT "FK_2daa83cea7a95eaf65756aab1a1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "medical_document" DROP CONSTRAINT "FK_8ee3b7b4ea9d9ba8154b800ea6a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "medical_document" DROP CONSTRAINT "FK_6998ce913f32957a5e494f97a1c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" DROP CONSTRAINT "FK_a8f557ede4964634072fc07c195"`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" DROP CONSTRAINT "FK_dd0a9de126d8a86c66bbcc42e5b"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_1e33150bbf763cd47087c869db"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_589f5bdaa8b34421a72ca8bb3a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ALTER COLUMN "districtId" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ALTER COLUMN "divisionId" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ADD CONSTRAINT "FK_a8f557ede4964634072fc07c195" FOREIGN KEY ("districtId") REFERENCES "district"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ADD CONSTRAINT "FK_dd0a9de126d8a86c66bbcc42e5b" FOREIGN KEY ("divisionId") REFERENCES "division"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(`ALTER TABLE "diagnosis" DROP COLUMN "sequence"`);
    await queryRunner.query(`ALTER TABLE "patient" DROP COLUMN "bloodGroup"`);
    await queryRunner.query(`ALTER TABLE "patient" DROP COLUMN "weightKg"`);
    await queryRunner.query(`ALTER TABLE "patient" DROP COLUMN "heightCm"`);
    await queryRunner.query(`ALTER TABLE "patient" DROP COLUMN "dateOfBirth"`);
    await queryRunner.query(`ALTER TABLE "patient" DROP COLUMN "gender"`);
    await queryRunner.query(`DROP TYPE "public"."patient_gender_enum"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_681966657a8b18bc2e06d8316e"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_f547d8ac6f64ec99bc88cb83eb"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_2daa83cea7a95eaf65756aab1a"`,
    );
    await queryRunner.query(`DROP TABLE "medical_document"`);
    await queryRunner.query(`DROP TYPE "public"."medical_document_kind_enum"`);
    await queryRunner.query(
      `DROP TYPE "public"."medical_document_updatertype_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."medical_document_creatortype_enum"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_589f5bdaa8b34421a72ca8bb3a" ON "diagnosis" USING btree ("appointmentId") `,
    );
  }
}
