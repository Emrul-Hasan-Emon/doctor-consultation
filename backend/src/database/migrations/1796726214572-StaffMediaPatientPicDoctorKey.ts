import { MigrationInterface, QueryRunner } from 'typeorm';

export class StaffMediaPatientPicDoctorKey1796726214572 implements MigrationInterface {
  name = 'StaffMediaPatientPicDoctorKey1796726214572';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."staff_media_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."staff_media_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."staff_media_type_enum" AS ENUM('NID_FRONT', 'NID_BACK', 'SSC', 'HSC', 'OTHER')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."staff_media_mediatype_enum" AS ENUM('IMAGE', 'VIDEO', 'PDF', 'DOC')`,
    );
    await queryRunner.query(
      `CREATE TABLE "staff_media" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "createdBy" integer, "creatorName" character varying(255), "creatorType" "public"."staff_media_creatortype_enum", "updatedBy" integer, "updaterName" character varying(255), "updaterType" "public"."staff_media_updatertype_enum", "staffId" integer NOT NULL, "type" "public"."staff_media_type_enum" NOT NULL, "mediaType" "public"."staff_media_mediatype_enum" NOT NULL, "mediaPath" character varying(512) NOT NULL, "mediaUrl" character varying(1024) NOT NULL, "fileName" character varying(255), CONSTRAINT "PK_12acc2fef7be51e961369245767" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_967a609b6d025f67a596fb219a" ON "staff_media"  ("staffId", "type") `,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "profilePicPath" character varying(512)`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "profilePicUrl" character varying(1024)`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "signaturePath" character varying(512)`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "signatureUrl" character varying(1024)`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "presentDivisionId" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "presentDistrictId" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "presentAreaId" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "presentSubAreaId" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "presentAddress" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "permanentDivisionId" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "permanentDistrictId" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "permanentAreaId" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "permanentSubAreaId" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "permanentAddress" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ADD "profilePicPath" character varying(512)`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ADD "profilePicUrl" character varying(1024)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."doctor_patient_approval_enum" AS ENUM('PENDING', 'APPROVED', 'REJECTED')`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" ADD "approval" "public"."doctor_patient_approval_enum" NOT NULL DEFAULT 'APPROVED'`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "accessKey" character varying(6)`,
    );
    // Doctors that exist already get a key too. The alphabet leaves out the
    // letters and digits that look alike (I, O, 0, 1).
    await queryRunner.query(
      `UPDATE "doctor" SET "accessKey" = (SELECT string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '') FROM generate_series(1, 6) WHERE "doctor"."id" IS NOT NULL)`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_9f6c34a61e87ba99a6a791fcb7" ON "doctor"  ("accessKey") `,
    );
    await queryRunner.query(
      `ALTER TABLE "staff_media" ADD CONSTRAINT "FK_330c78497f320cbae386d542552" FOREIGN KEY ("staffId") REFERENCES "doctor_staff"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "staff_media" DROP CONSTRAINT "FK_330c78497f320cbae386d542552"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_9f6c34a61e87ba99a6a791fcb7"`,
    );
    await queryRunner.query(`ALTER TABLE "doctor" DROP COLUMN "accessKey"`);
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" DROP COLUMN "approval"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."doctor_patient_approval_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" DROP COLUMN "profilePicUrl"`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" DROP COLUMN "profilePicPath"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "permanentAddress"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "permanentSubAreaId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "permanentAreaId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "permanentDistrictId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "permanentDivisionId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "presentAddress"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "presentSubAreaId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "presentAreaId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "presentDistrictId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "presentDivisionId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "signatureUrl"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "signaturePath"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "profilePicUrl"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "profilePicPath"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_967a609b6d025f67a596fb219a"`,
    );
    await queryRunner.query(`DROP TABLE "staff_media"`);
    await queryRunner.query(`DROP TYPE "public"."staff_media_mediatype_enum"`);
    await queryRunner.query(`DROP TYPE "public"."staff_media_type_enum"`);
    await queryRunner.query(
      `DROP TYPE "public"."staff_media_updatertype_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."staff_media_creatortype_enum"`,
    );
  }
}
