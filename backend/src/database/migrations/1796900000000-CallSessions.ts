import { MigrationInterface, QueryRunner } from 'typeorm';

export class CallSessions1796900000000 implements MigrationInterface {
  name = 'CallSessions1796900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."call_session_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."call_session_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."call_session_kind_enum" AS ENUM('AUDIO', 'VIDEO')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."call_session_status_enum" AS ENUM('RINGING', 'ANSWERED', 'REJECTED', 'CANCELLED', 'MISSED', 'ENDED', 'FAILED')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."call_session_initiatedbytype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."call_session_endedbytype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."call_session_endreason_enum" AS ENUM('DOCTOR_HANGUP', 'PATIENT_HANGUP', 'PATIENT_REJECTED', 'DOCTOR_CANCELLED', 'RING_TIMEOUT', 'DISCONNECTED', 'ERROR')`,
    );
    await queryRunner.query(
      `CREATE TABLE "call_session" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "createdBy" integer, "creatorName" character varying(255), "creatorType" "public"."call_session_creatortype_enum", "updatedBy" integer, "updaterName" character varying(255), "updaterType" "public"."call_session_updatertype_enum", "appointmentId" integer NOT NULL, "doctorId" integer NOT NULL, "patientId" integer NOT NULL, "kind" "public"."call_session_kind_enum" NOT NULL, "status" "public"."call_session_status_enum" NOT NULL DEFAULT 'RINGING', "room" character varying(80) NOT NULL, "initiatedByType" "public"."call_session_initiatedbytype_enum" NOT NULL, "initiatedById" integer NOT NULL, "initiatedAt" TIMESTAMP WITH TIME ZONE NOT NULL, "ringingUntil" TIMESTAMP WITH TIME ZONE NOT NULL, "answeredAt" TIMESTAMP WITH TIME ZONE, "endedAt" TIMESTAMP WITH TIME ZONE, "endedByType" "public"."call_session_endedbytype_enum", "endedById" integer, "endReason" "public"."call_session_endreason_enum", "durationSeconds" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_7a9f11f223a03d1fed38f415b8c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_edeb010a5405cf66655870f7a5" ON "call_session"  ("room") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_361c5be93831d712050a78da8b" ON "call_session"  ("appointmentId") WHERE "status" IN ('RINGING', 'ANSWERED')`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7301bc932980c9ce8c44829937" ON "call_session"  ("patientId", "status") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_8f487a00cbb2197a11349b4feb" ON "call_session"  ("appointmentId", "initiatedAt") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."call_event_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."call_event_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."call_event_type_enum" AS ENUM('INITIATED', 'ANSWERED', 'REJECTED', 'CANCELLED', 'MISSED', 'ENDED', 'TOKEN_ISSUED', 'PARTICIPANT_JOINED', 'PARTICIPANT_LEFT', 'ROOM_FINISHED')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."call_event_actortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TABLE "call_event" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "createdBy" integer, "creatorName" character varying(255), "creatorType" "public"."call_event_creatortype_enum", "updatedBy" integer, "updaterName" character varying(255), "updaterType" "public"."call_event_updatertype_enum", "callSessionId" integer NOT NULL, "appointmentId" integer NOT NULL, "type" "public"."call_event_type_enum" NOT NULL, "actorType" "public"."call_event_actortype_enum", "actorId" integer, "identity" character varying(80), "occurredAt" TIMESTAMP WITH TIME ZONE NOT NULL, "detail" jsonb, CONSTRAINT "PK_5e9c51e5985bc21ccefda0f4b12" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_57d5fc50b69bbe1e43ebe3d4f3" ON "call_event"  ("appointmentId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_806f296eda11374914494e1400" ON "call_event"  ("callSessionId", "occurredAt") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_806f296eda11374914494e1400"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_57d5fc50b69bbe1e43ebe3d4f3"`,
    );
    await queryRunner.query(`DROP TABLE "call_event"`);
    await queryRunner.query(`DROP TYPE "public"."call_event_actortype_enum"`);
    await queryRunner.query(`DROP TYPE "public"."call_event_type_enum"`);
    await queryRunner.query(`DROP TYPE "public"."call_event_updatertype_enum"`);
    await queryRunner.query(`DROP TYPE "public"."call_event_creatortype_enum"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_8f487a00cbb2197a11349b4feb"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_7301bc932980c9ce8c44829937"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_361c5be93831d712050a78da8b"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_edeb010a5405cf66655870f7a5"`,
    );
    await queryRunner.query(`DROP TABLE "call_session"`);
    await queryRunner.query(`DROP TYPE "public"."call_session_endreason_enum"`);
    await queryRunner.query(
      `DROP TYPE "public"."call_session_endedbytype_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."call_session_initiatedbytype_enum"`,
    );
    await queryRunner.query(`DROP TYPE "public"."call_session_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."call_session_kind_enum"`);
    await queryRunner.query(
      `DROP TYPE "public"."call_session_updatertype_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."call_session_creatortype_enum"`,
    );
  }
}
