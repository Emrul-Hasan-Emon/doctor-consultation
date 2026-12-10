import { MigrationInterface, QueryRunner } from 'typeorm';

export class Payments1797500000000 implements MigrationInterface {
  name = 'Payments1797500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."payment_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."payment_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."payment_status_enum" AS ENUM('DUE', 'PAID', 'REFUND_DUE')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."payment_method_enum" AS ENUM('CASH', 'MFS', 'BANK', 'CARD')`,
    );
    await queryRunner.query(
      `CREATE TABLE "payment" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "createdBy" integer, "creatorName" character varying(255), "creatorType" "public"."payment_creatortype_enum", "updatedBy" integer, "updaterName" character varying(255), "updaterType" "public"."payment_updatertype_enum", "appointmentId" integer NOT NULL, "patientId" integer NOT NULL, "doctorId" integer NOT NULL, "chamberId" integer NOT NULL, "amount" integer NOT NULL, "status" "public"."payment_status_enum" NOT NULL DEFAULT 'DUE', "method" "public"."payment_method_enum", "gatewayId" integer, "transactionId" character varying(255), "payerInfo" jsonb, "paidAt" TIMESTAMP WITH TIME ZONE, "holdExpiresAt" TIMESTAMP WITH TIME ZONE, CONSTRAINT "REL_66d337cd623beab5f99244699b" UNIQUE ("appointmentId"), CONSTRAINT "PK_fcaec7df5adf9cac408c686b2ab" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_66d337cd623beab5f99244699b" ON "payment"  ("appointmentId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_6e511d636ea4438a6c4b0b7f39" ON "payment"  ("patientId", "status") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_65a7889ee63586097b4ee2419a" ON "payment"  ("doctorId", "status") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_c2841ab8364b45b026ab6a63ba" ON "payment"  ("gatewayId", "transactionId") WHERE "transactionId" IS NOT NULL`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."payment_status_log_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."payment_status_log_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."payment_status_log_event_enum" AS ENUM('CREATED', 'MARKED_PAID', 'REVERTED_TO_DUE', 'GATEWAY_INITIATED', 'GATEWAY_PAID', 'GATEWAY_FAILED', 'GATEWAY_DUPLICATE', 'REFUND_DUE', 'EXPIRED')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."payment_status_log_previousstatus_enum" AS ENUM('DUE', 'PAID', 'REFUND_DUE')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."payment_status_log_currentstatus_enum" AS ENUM('DUE', 'PAID', 'REFUND_DUE')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."payment_status_log_actortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TABLE "payment_status_log" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "createdBy" integer, "creatorName" character varying(255), "creatorType" "public"."payment_status_log_creatortype_enum", "updatedBy" integer, "updaterName" character varying(255), "updaterType" "public"."payment_status_log_updatertype_enum", "paymentId" integer NOT NULL, "event" "public"."payment_status_log_event_enum" NOT NULL, "previousStatus" "public"."payment_status_log_previousstatus_enum", "currentStatus" "public"."payment_status_log_currentstatus_enum" NOT NULL, "actorType" "public"."payment_status_log_actortype_enum", "actorId" integer, "gatewayId" integer, "gatewayReference" character varying(255), "payload" jsonb, "response" jsonb, "notes" text, "attachmentPath" character varying(512), "attachmentUrl" character varying(1024), CONSTRAINT "PK_0355fece3eef02119d2d76ba268" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_bdcdf4ec31b69c3dd271384e7f" ON "payment_status_log"  ("paymentId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_3d81b95ed87c71a8133c54f922" ON "payment_status_log"  ("gatewayReference") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."chamber_paymentmode_enum" AS ENUM('CASH_ONLY', 'CASH_OR_ADVANCE', 'ADVANCE_ONLY')`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber" ADD "paymentMode" "public"."chamber_paymentmode_enum" NOT NULL DEFAULT 'CASH_OR_ADVANCE'`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."appointment_paymentstatus_enum" AS ENUM('DUE', 'PAID', 'REFUND_DUE')`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" ADD "paymentStatus" "public"."appointment_paymentstatus_enum" NOT NULL DEFAULT 'DUE'`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment" ADD CONSTRAINT "FK_66d337cd623beab5f99244699b9" FOREIGN KEY ("appointmentId") REFERENCES "appointment"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment" ADD CONSTRAINT "FK_7e7643680913eac17b94299c97c" FOREIGN KEY ("gatewayId") REFERENCES "payment_gateway"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    // Every appointment that exists gets its one payment: cash, paid when the visit is done.
    await queryRunner.query(`INSERT INTO "payment" ("appointmentId", "patientId", "doctorId", "chamberId", "amount", "status", "method", "paidAt")
            SELECT a."id", a."patientId", a."doctorId", a."chamberId", a."fee",
                CASE WHEN a."status" = 'COMPLETED' THEN 'PAID' ELSE 'DUE' END::"public"."payment_status_enum",
                'CASH'::"public"."payment_method_enum",
                CASE WHEN a."status" = 'COMPLETED' THEN COALESCE(a."completedAt", a."updatedAt") END
            FROM "appointment" a`);
    await queryRunner.query(
      `UPDATE "appointment" a SET "paymentStatus" = p."status"::text::"public"."appointment_paymentstatus_enum" FROM "payment" p WHERE p."appointmentId" = a."id"`,
    );
    await queryRunner.query(`INSERT INTO "payment_status_log" ("paymentId", "event", "previousStatus", "currentStatus", "notes")
            SELECT p."id", 'CREATED'::"public"."payment_status_log_event_enum", NULL, p."status"::text::"public"."payment_status_log_currentstatus_enum", 'Created for an appointment booked before payments were tracked'
            FROM "payment" p`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "payment" DROP CONSTRAINT "FK_7e7643680913eac17b94299c97c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment" DROP CONSTRAINT "FK_66d337cd623beab5f99244699b9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" DROP COLUMN "paymentStatus"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."appointment_paymentstatus_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "chamber" DROP COLUMN "paymentMode"`);
    await queryRunner.query(`DROP TYPE "public"."chamber_paymentmode_enum"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_3d81b95ed87c71a8133c54f922"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_bdcdf4ec31b69c3dd271384e7f"`,
    );
    await queryRunner.query(`DROP TABLE "payment_status_log"`);
    await queryRunner.query(
      `DROP TYPE "public"."payment_status_log_actortype_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."payment_status_log_currentstatus_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."payment_status_log_previousstatus_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."payment_status_log_event_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."payment_status_log_updatertype_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."payment_status_log_creatortype_enum"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_c2841ab8364b45b026ab6a63ba"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_65a7889ee63586097b4ee2419a"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_6e511d636ea4438a6c4b0b7f39"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_66d337cd623beab5f99244699b"`,
    );
    await queryRunner.query(`DROP TABLE "payment"`);
    await queryRunner.query(`DROP TYPE "public"."payment_method_enum"`);
    await queryRunner.query(`DROP TYPE "public"."payment_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."payment_updatertype_enum"`);
    await queryRunner.query(`DROP TYPE "public"."payment_creatortype_enum"`);
  }
}
