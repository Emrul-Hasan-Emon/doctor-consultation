import { MigrationInterface, QueryRunner } from 'typeorm';

const ONE_MONTH = `"kind" = 'CONSULTATION' AND "withinValue" = 1 AND "withinUnit" = 'MONTH' AND "deletedAt" IS NULL`;

/**
 * The single follow-up fee of a chamber becomes a "within 1 month" consultation
 * time frame, and the column goes. Edited by hand: the data is carried over and
 * the fee check, which named the old column, is rebuilt. A follow-up fee of 0 or
 * one equal to the standard fee makes no time frame (0 was also "not set").
 */
export class ChamberFollowupToFeeRules1796232013117 implements MigrationInterface {
  name = 'ChamberFollowupToFeeRules1796232013117';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `INSERT INTO "chamber_fee_rule" ("chamberId", "kind", "withinValue", "withinUnit", "fee")
       SELECT c."id", 'CONSULTATION', 1, 'MONTH', c."followupFee"
         FROM "chamber" c
        WHERE c."followupFee" > 0 AND c."followupFee" <> c."fee"
          AND NOT EXISTS (
            SELECT 1 FROM "chamber_fee_rule" r
             WHERE r."chamberId" = c."id" AND ${ONE_MONTH}
          )`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber" DROP CONSTRAINT "CHK_chamber_fee"`,
    );
    await queryRunner.query(`ALTER TABLE "chamber" DROP COLUMN "followupFee"`);
    await queryRunner.query(
      `ALTER TABLE "chamber" ADD CONSTRAINT "CHK_chamber_fee" CHECK ("fee" >= 0)`,
    );
  }

  /** Takes the 1 month time frame back; a chamber without one gets its fee. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "chamber" ADD "followupFee" integer NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `UPDATE "chamber" c SET "followupFee" = COALESCE(
         (SELECT r."fee" FROM "chamber_fee_rule" r
           WHERE r."chamberId" = c."id" AND ${ONE_MONTH}), c."fee")`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber" DROP CONSTRAINT "CHK_chamber_fee"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber" ADD CONSTRAINT "CHK_chamber_fee" CHECK ("fee" >= 0 AND "followupFee" >= 0)`,
    );
  }
}
