import { MigrationInterface, QueryRunner } from 'typeorm';

/** The national ID is one document type, not a front and a back. */
export class StaffMediaSingleNid1796800000000 implements MigrationInterface {
  name = 'StaffMediaSingleNid1796800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "public"."staff_media_type_enum" RENAME TO "staff_media_type_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."staff_media_type_enum" AS ENUM('NID', 'SSC', 'HSC', 'OTHER')`,
    );
    await queryRunner.query(
      `ALTER TABLE "staff_media" ALTER COLUMN "type" TYPE "public"."staff_media_type_enum" USING (CASE WHEN "type"::text IN ('NID_FRONT', 'NID_BACK') THEN 'NID' ELSE "type"::text END)::"public"."staff_media_type_enum"`,
    );
    await queryRunner.query(`DROP TYPE "public"."staff_media_type_enum_old"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "public"."staff_media_type_enum" RENAME TO "staff_media_type_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."staff_media_type_enum" AS ENUM('NID_FRONT', 'NID_BACK', 'SSC', 'HSC', 'OTHER')`,
    );
    await queryRunner.query(
      `ALTER TABLE "staff_media" ALTER COLUMN "type" TYPE "public"."staff_media_type_enum" USING (CASE WHEN "type"::text = 'NID' THEN 'NID_FRONT' ELSE "type"::text END)::"public"."staff_media_type_enum"`,
    );
    await queryRunner.query(`DROP TYPE "public"."staff_media_type_enum_old"`);
  }
}
