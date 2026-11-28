import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Online consultation as a chamber type, and fees per chamber instead of per
 * turn. Written by hand: the enum is rebuilt (a value added with ADD VALUE
 * cannot be used in the same transaction) and fees are carried over.
 */
export class OnlineConsultation1795900000000 implements MigrationInterface {
  name = 'OnlineConsultation1795900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const run = (sql: string) => queryRunner.query(sql);

    await run(`ALTER TABLE "chamber" DROP CONSTRAINT "CHK_chamber_hospital"`);
    await run(
      `ALTER TYPE "public"."chamber_chambertype_enum" RENAME TO "chamber_chambertype_enum_old"`,
    );
    await run(
      `CREATE TYPE "public"."chamber_chambertype_enum" AS ENUM('SELF', 'HOSPITAL', 'ONLINE')`,
    );
    await run(
      `ALTER TABLE "chamber" ALTER COLUMN "chamberType" TYPE "public"."chamber_chambertype_enum" USING "chamberType"::text::"public"."chamber_chambertype_enum"`,
    );
    await run(`DROP TYPE "public"."chamber_chambertype_enum_old"`);
    await run(
      `ALTER TABLE "chamber" ADD CONSTRAINT "CHK_chamber_hospital" CHECK (("chamberType" = 'HOSPITAL') = ("hospitalId" IS NOT NULL))`,
    );

    // An online chamber has no place.
    for (const column of ['divisionId', 'districtId', 'address']) {
      await run(`ALTER TABLE "chamber" ALTER COLUMN "${column}" DROP NOT NULL`);
    }
    await run(
      `ALTER TABLE "chamber" ADD CONSTRAINT "CHK_chamber_place" CHECK ("chamberType" = 'ONLINE' OR ("divisionId" IS NOT NULL AND "districtId" IS NOT NULL AND "address" IS NOT NULL))`,
    );
    await run(
      `CREATE UNIQUE INDEX "IDX_chamber_one_online" ON "chamber" ("doctorId") WHERE "chamberType" = 'ONLINE' AND "deletedAt" IS NULL`,
    );

    await run(
      `ALTER TABLE "chamber" ADD "fee" integer NOT NULL DEFAULT '0', ADD "followupFee" integer NOT NULL DEFAULT '0'`,
    );
    // The chamber takes its turns' fee (the highest, should they differ).
    await run(`
      UPDATE "chamber" c SET "fee" = x.fee FROM (
        SELECT d."chamberId" AS id,
               coalesce(max(t."fee") FILTER (WHERE t."isActive"), max(t."fee")) AS fee
        FROM "chamber_day" d JOIN "chamber_turn" t ON t."chamberDayId" = d."id"
        GROUP BY d."chamberId"
      ) x WHERE x.id = c."id"
    `);
    await run(`
      UPDATE "chamber" c
      SET "followupFee" = CASE WHEN d."followupFee" > 0 THEN d."followupFee" ELSE c."fee" END
      FROM "doctor" d WHERE d."id" = c."doctorId"
    `);
    await run(
      `ALTER TABLE "chamber" ADD CONSTRAINT "CHK_chamber_fee" CHECK ("fee" >= 0 AND "followupFee" >= 0)`,
    );
    await run(`ALTER TABLE "chamber_turn" DROP CONSTRAINT "CHK_turn_fee"`);
    await run(`ALTER TABLE "chamber_turn" DROP COLUMN "fee"`);
  }

  public down(): Promise<void> {
    // Per-turn fees and online chambers cannot be restored from the new shape.
    return Promise.reject(
      new Error('OnlineConsultation cannot be reverted; restore a backup'),
    );
  }
}
