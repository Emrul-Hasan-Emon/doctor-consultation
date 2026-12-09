import { MigrationInterface, QueryRunner } from 'typeorm';

export class DocumentBag1797200000000 implements MigrationInterface {
  name = 'DocumentBag1797200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "medical_document" DROP CONSTRAINT "FK_2daa83cea7a95eaf65756aab1a1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "medical_document" DROP CONSTRAINT "FK_8ee3b7b4ea9d9ba8154b800ea6a"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_2daa83cea7a95eaf65756aab1a"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_f547d8ac6f64ec99bc88cb83eb"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."appointment_document_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."appointment_document_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TABLE "appointment_document" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "createdBy" integer, "creatorName" character varying(255), "creatorType" "public"."appointment_document_creatortype_enum", "updatedBy" integer, "updaterName" character varying(255), "updaterType" "public"."appointment_document_updatertype_enum", "appointmentId" integer NOT NULL, "documentId" integer NOT NULL, CONSTRAINT "PK_5801cfcb71ef3e64e873404903b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_1d836cdeec411148029c2ed710" ON "appointment_document"  ("documentId") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_6ea57e087ab1e2369b5e69e9d3" ON "appointment_document"  ("appointmentId", "documentId") WHERE "deletedAt" IS NULL`,
    );
    // A document given for a booking stays shared with that booking.
    await queryRunner.query(
      `INSERT INTO "appointment_document" ("appointmentId", "documentId", "creatorType", "createdBy", "creatorName", "createdAt") SELECT "appointmentId", "id", "creatorType"::text::"public"."appointment_document_creatortype_enum", "createdBy", "creatorName", "createdAt" FROM "medical_document" WHERE "appointmentId" IS NOT NULL AND "deletedAt" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "medical_document" DROP COLUMN "doctorId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "medical_document" DROP COLUMN "appointmentId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "medical_document" ADD "description" character varying(1000)`,
    );
    await queryRunner.query(
      `ALTER TABLE "medical_document" ADD "contentHash" character varying(64)`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_0c1b544f9a65328918c44f199f" ON "medical_document"  ("patientId", "contentHash") `,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_document" ADD CONSTRAINT "FK_7960c3225afd2b043dfa9e974f4" FOREIGN KEY ("appointmentId") REFERENCES "appointment"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_document" ADD CONSTRAINT "FK_1d836cdeec411148029c2ed7109" FOREIGN KEY ("documentId") REFERENCES "medical_document"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "appointment_document" DROP CONSTRAINT "FK_1d836cdeec411148029c2ed7109"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_document" DROP CONSTRAINT "FK_7960c3225afd2b043dfa9e974f4"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_0c1b544f9a65328918c44f199f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "medical_document" DROP COLUMN "contentHash"`,
    );
    await queryRunner.query(
      `ALTER TABLE "medical_document" DROP COLUMN "description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "medical_document" ADD "appointmentId" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "medical_document" ADD "doctorId" integer`,
    );
    await queryRunner.query(
      `UPDATE "medical_document" d SET "appointmentId" = (SELECT MIN(x."appointmentId") FROM "appointment_document" x WHERE x."documentId" = d."id" AND x."deletedAt" IS NULL)`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_6ea57e087ab1e2369b5e69e9d3"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_1d836cdeec411148029c2ed710"`,
    );
    await queryRunner.query(`DROP TABLE "appointment_document"`);
    await queryRunner.query(
      `DROP TYPE "public"."appointment_document_updatertype_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."appointment_document_creatortype_enum"`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f547d8ac6f64ec99bc88cb83eb" ON "medical_document" USING btree ("doctorId", "id", "patientId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_2daa83cea7a95eaf65756aab1a" ON "medical_document" USING btree ("appointmentId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "medical_document" ADD CONSTRAINT "FK_8ee3b7b4ea9d9ba8154b800ea6a" FOREIGN KEY ("doctorId") REFERENCES "doctor"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "medical_document" ADD CONSTRAINT "FK_2daa83cea7a95eaf65756aab1a1" FOREIGN KEY ("appointmentId") REFERENCES "appointment"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }
}
