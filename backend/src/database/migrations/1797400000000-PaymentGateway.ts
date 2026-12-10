import { MigrationInterface, QueryRunner } from 'typeorm';

export class PaymentGateway1797400000000 implements MigrationInterface {
  name = 'PaymentGateway1797400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."payment_gateway_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."payment_gateway_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TABLE "payment_gateway" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "createdBy" integer, "creatorName" character varying(255), "creatorType" "public"."payment_gateway_creatortype_enum", "updatedBy" integer, "updaterName" character varying(255), "updaterType" "public"."payment_gateway_updatertype_enum", "name" character varying(255) NOT NULL, "slug" character varying(255) NOT NULL, "iconPath" character varying(512), "iconUrl" character varying(1024), "description" text, "isActive" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_0ba9881f8203d6189e727b4d078" UNIQUE ("name"), CONSTRAINT "UQ_915a5db40fb02aed4fdec587771" UNIQUE ("slug"), CONSTRAINT "PK_8cd60dcc29059b7a42ea42b0eda" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "payment_gateway"`);
    await queryRunner.query(
      `DROP TYPE "public"."payment_gateway_updatertype_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."payment_gateway_creatortype_enum"`,
    );
  }
}
