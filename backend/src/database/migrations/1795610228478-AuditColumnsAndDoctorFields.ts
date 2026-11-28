import { MigrationInterface, QueryRunner } from 'typeorm';

export class AuditColumnsAndDoctorFields1795610228478 implements MigrationInterface {
  name = 'AuditColumnsAndDoctorFields1795610228478';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" RENAME COLUMN "createdByType" TO "creatorType"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."doctor_staff_createdbytype_enum" RENAME TO "doctor_staff_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ALTER COLUMN "creatorType" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" RENAME COLUMN "createdById" TO "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ALTER COLUMN "createdBy" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" RENAME COLUMN "createdByType" TO "creatorType"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."doctor_patient_createdbytype_enum" RENAME TO "doctor_patient_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" ALTER COLUMN "creatorType" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" RENAME COLUMN "createdById" TO "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" ALTER COLUMN "createdBy" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" RENAME COLUMN "createdByType" TO "creatorType"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."patient_createdbytype_enum" RENAME TO "patient_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ALTER COLUMN "creatorType" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" RENAME COLUMN "createdById" TO "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ALTER COLUMN "createdBy" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" RENAME COLUMN "createdByType" TO "creatorType"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."drug_history_createdbytype_enum" RENAME TO "drug_history_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" ALTER COLUMN "creatorType" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" RENAME COLUMN "createdById" TO "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" ALTER COLUMN "createdBy" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "family_history" RENAME COLUMN "createdByType" TO "creatorType"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."family_history_createdbytype_enum" RENAME TO "family_history_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "family_history" ALTER COLUMN "creatorType" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "family_history" RENAME COLUMN "createdById" TO "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "family_history" ALTER COLUMN "createdBy" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" RENAME COLUMN "createdByType" TO "creatorType"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."menstrual_history_createdbytype_enum" RENAME TO "menstrual_history_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" ALTER COLUMN "creatorType" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" RENAME COLUMN "createdById" TO "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" ALTER COLUMN "createdBy" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "past_illness" RENAME COLUMN "createdByType" TO "creatorType"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."past_illness_createdbytype_enum" RENAME TO "past_illness_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "past_illness" ALTER COLUMN "creatorType" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "past_illness" RENAME COLUMN "createdById" TO "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "past_illness" ALTER COLUMN "createdBy" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "vitals" RENAME COLUMN "createdByType" TO "creatorType"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."vitals_createdbytype_enum" RENAME TO "vitals_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "vitals" ALTER COLUMN "creatorType" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "vitals" RENAME COLUMN "createdById" TO "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "vitals" ALTER COLUMN "createdBy" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_account" ADD "createdBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_account" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."user_account_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_account" ADD "creatorType" "public"."user_account_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_account" ADD "updatedBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_account" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."user_account_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_account" ADD "updaterType" "public"."user_account_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "admin_user" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(`ALTER TABLE "admin_user" ADD "createdBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "admin_user" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."admin_user_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "admin_user" ADD "creatorType" "public"."admin_user_creatortype_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "admin_user" ADD "updatedBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "admin_user" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."admin_user_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "admin_user" ADD "updaterType" "public"."admin_user_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" ADD "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" ADD "createdBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."appointment_status_log_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" ADD "creatorType" "public"."appointment_status_log_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" ADD "updatedBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."appointment_status_log_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" ADD "updaterType" "public"."appointment_status_log_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "division" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(`ALTER TABLE "division" ADD "createdBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "division" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."division_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "division" ADD "creatorType" "public"."division_creatortype_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "division" ADD "updatedBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "division" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."division_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "division" ADD "updaterType" "public"."division_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "district" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(`ALTER TABLE "district" ADD "createdBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "district" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."district_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "district" ADD "creatorType" "public"."district_creatortype_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "district" ADD "updatedBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "district" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."district_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "district" ADD "updaterType" "public"."district_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "speciality" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(`ALTER TABLE "speciality" ADD "createdBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "speciality" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."speciality_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "speciality" ADD "creatorType" "public"."speciality_creatortype_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "speciality" ADD "updatedBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "speciality" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."speciality_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "speciality" ADD "updaterType" "public"."speciality_updatertype_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "speciality" ADD "description" text`);
    await queryRunner.query(
      `ALTER TABLE "speciality" ADD "descriptionBN" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "updatedBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."doctor_staff_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ADD "updaterType" "public"."doctor_staff_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "hospital" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(`ALTER TABLE "hospital" ADD "createdBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "hospital" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."hospital_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "hospital" ADD "creatorType" "public"."hospital_creatortype_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "hospital" ADD "updatedBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "hospital" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."hospital_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "hospital" ADD "updaterType" "public"."hospital_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" ADD "createdBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."chamber_turn_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" ADD "creatorType" "public"."chamber_turn_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" ADD "updatedBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."chamber_turn_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" ADD "updaterType" "public"."chamber_turn_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_day" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_day" ADD "createdBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_day" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."chamber_day_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_day" ADD "creatorType" "public"."chamber_day_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_day" ADD "updatedBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_day" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."chamber_day_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_day" ADD "updaterType" "public"."chamber_day_updatertype_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "chamber" ADD "createdBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "chamber" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."chamber_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber" ADD "creatorType" "public"."chamber_creatortype_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "chamber" ADD "updatedBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "chamber" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."chamber_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber" ADD "updaterType" "public"."chamber_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_off_date" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_off_date" ADD "createdBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_off_date" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."doctor_off_date_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_off_date" ADD "creatorType" "public"."doctor_off_date_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_off_date" ADD "updatedBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_off_date" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."doctor_off_date_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_off_date" ADD "updaterType" "public"."doctor_off_date_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(`ALTER TABLE "doctor" ADD "createdBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."doctor_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "creatorType" "public"."doctor_creatortype_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "doctor" ADD "updatedBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."doctor_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "updaterType" "public"."doctor_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "fee" integer NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "followupFee" integer NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "commission" double precision`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "followupCommission" double precision NOT NULL DEFAULT '10'`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "isVisible" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "workDays" integer array`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" ADD "updatedBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."doctor_patient_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" ADD "updaterType" "public"."doctor_patient_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(`ALTER TABLE "patient" ADD "updatedBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "patient" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."patient_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ADD "updaterType" "public"."patient_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" ADD "createdBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."appointment_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" ADD "creatorType" "public"."appointment_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" ADD "updatedBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."appointment_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" ADD "updaterType" "public"."appointment_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "audit_log" ADD "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "audit_log" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(`ALTER TABLE "audit_log" ADD "createdBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "audit_log" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."audit_log_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "audit_log" ADD "creatorType" "public"."audit_log_creatortype_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "audit_log" ADD "updatedBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "audit_log" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."audit_log_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "audit_log" ADD "updaterType" "public"."audit_log_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "auth_token" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(`ALTER TABLE "auth_token" ADD "createdBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "auth_token" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."auth_token_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "auth_token" ADD "creatorType" "public"."auth_token_creatortype_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "auth_token" ADD "updatedBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "auth_token" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."auth_token_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "auth_token" ADD "updaterType" "public"."auth_token_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_medicine" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_medicine" ADD "createdBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_medicine" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."diagnosis_medicine_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_medicine" ADD "creatorType" "public"."diagnosis_medicine_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_medicine" ADD "updatedBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_medicine" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."diagnosis_medicine_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_medicine" ADD "updaterType" "public"."diagnosis_medicine_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(`ALTER TABLE "diagnosis" ADD "createdBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "diagnosis" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."diagnosis_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis" ADD "creatorType" "public"."diagnosis_creatortype_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "diagnosis" ADD "updatedBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "diagnosis" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."diagnosis_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis" ADD "updaterType" "public"."diagnosis_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_item" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_item" ADD "createdBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_item" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."diagnosis_item_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_item" ADD "creatorType" "public"."diagnosis_item_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_item" ADD "updatedBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_item" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."diagnosis_item_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_item" ADD "updaterType" "public"."diagnosis_item_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_medicine" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_medicine" ADD "createdBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_medicine" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."doctor_medicine_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_medicine" ADD "creatorType" "public"."doctor_medicine_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_medicine" ADD "updatedBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_medicine" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."doctor_medicine_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_medicine" ADD "updaterType" "public"."doctor_medicine_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_saved_item" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_saved_item" ADD "createdBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_saved_item" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."doctor_saved_item_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_saved_item" ADD "creatorType" "public"."doctor_saved_item_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_saved_item" ADD "updatedBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_saved_item" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."doctor_saved_item_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_saved_item" ADD "updaterType" "public"."doctor_saved_item_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" ADD "updatedBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."drug_history_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" ADD "updaterType" "public"."drug_history_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "family_history" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "family_history" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "family_history" ADD "updatedBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "family_history" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."family_history_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "family_history" ADD "updaterType" "public"."family_history_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "medicine" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(`ALTER TABLE "medicine" ADD "createdBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "medicine" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."medicine_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "medicine" ADD "creatorType" "public"."medicine_creatortype_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "medicine" ADD "updatedBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "medicine" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."medicine_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "medicine" ADD "updaterType" "public"."medicine_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" ADD "updatedBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."menstrual_history_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" ADD "updaterType" "public"."menstrual_history_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "otp_challenge" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "otp_challenge" ADD "createdBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "otp_challenge" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."otp_challenge_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "otp_challenge" ADD "creatorType" "public"."otp_challenge_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "otp_challenge" ADD "updatedBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "otp_challenge" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."otp_challenge_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "otp_challenge" ADD "updaterType" "public"."otp_challenge_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "past_illness" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "past_illness" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `ALTER TABLE "past_illness" ADD "updatedBy" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "past_illness" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."past_illness_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "past_illness" ADD "updaterType" "public"."past_illness_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sms_outbox" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(`ALTER TABLE "sms_outbox" ADD "createdBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "sms_outbox" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."sms_outbox_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "sms_outbox" ADD "creatorType" "public"."sms_outbox_creatortype_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "sms_outbox" ADD "updatedBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "sms_outbox" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."sms_outbox_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "sms_outbox" ADD "updaterType" "public"."sms_outbox_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "vitals" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "vitals" ADD "creatorName" character varying(255)`,
    );
    await queryRunner.query(`ALTER TABLE "vitals" ADD "updatedBy" integer`);
    await queryRunner.query(
      `ALTER TABLE "vitals" ADD "updaterName" character varying(255)`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."vitals_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `ALTER TABLE "vitals" ADD "updaterType" "public"."vitals_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" ALTER COLUMN "id" TYPE integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "audit_log" ALTER COLUMN "id" TYPE integer`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "audit_log" ALTER COLUMN "id" TYPE bigint`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" ALTER COLUMN "id" TYPE bigint`,
    );
    await queryRunner.query(`ALTER TABLE "vitals" DROP COLUMN "updaterType"`);
    await queryRunner.query(`DROP TYPE "public"."vitals_updatertype_enum"`);
    await queryRunner.query(`ALTER TABLE "vitals" DROP COLUMN "updaterName"`);
    await queryRunner.query(`ALTER TABLE "vitals" DROP COLUMN "updatedBy"`);
    await queryRunner.query(
      `UPDATE "vitals" SET "creatorType" = 'ADMIN' WHERE "creatorType" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "vitals" ALTER COLUMN "creatorType" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."vitals_creatortype_enum" RENAME TO "vitals_createdbytype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "vitals" RENAME COLUMN "creatorType" TO "createdByType"`,
    );
    await queryRunner.query(`ALTER TABLE "vitals" DROP COLUMN "creatorName"`);
    await queryRunner.query(
      `UPDATE "vitals" SET "createdBy" = 0 WHERE "createdBy" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "vitals" ALTER COLUMN "createdBy" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "vitals" RENAME COLUMN "createdBy" TO "createdById"`,
    );
    await queryRunner.query(`ALTER TABLE "vitals" DROP COLUMN "deletedAt"`);
    await queryRunner.query(
      `ALTER TABLE "sms_outbox" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(`DROP TYPE "public"."sms_outbox_updatertype_enum"`);
    await queryRunner.query(
      `ALTER TABLE "sms_outbox" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(`ALTER TABLE "sms_outbox" DROP COLUMN "updatedBy"`);
    await queryRunner.query(
      `ALTER TABLE "sms_outbox" DROP COLUMN "creatorType"`,
    );
    await queryRunner.query(`DROP TYPE "public"."sms_outbox_creatortype_enum"`);
    await queryRunner.query(
      `ALTER TABLE "sms_outbox" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(`ALTER TABLE "sms_outbox" DROP COLUMN "createdBy"`);
    await queryRunner.query(`ALTER TABLE "sms_outbox" DROP COLUMN "deletedAt"`);
    await queryRunner.query(
      `ALTER TABLE "past_illness" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."past_illness_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "past_illness" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "past_illness" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `UPDATE "past_illness" SET "creatorType" = 'ADMIN' WHERE "creatorType" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "past_illness" ALTER COLUMN "creatorType" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."past_illness_creatortype_enum" RENAME TO "past_illness_createdbytype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "past_illness" RENAME COLUMN "creatorType" TO "createdByType"`,
    );
    await queryRunner.query(
      `ALTER TABLE "past_illness" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(
      `UPDATE "past_illness" SET "createdBy" = 0 WHERE "createdBy" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "past_illness" ALTER COLUMN "createdBy" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "past_illness" RENAME COLUMN "createdBy" TO "createdById"`,
    );
    await queryRunner.query(
      `ALTER TABLE "past_illness" DROP COLUMN "deletedAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "otp_challenge" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."otp_challenge_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "otp_challenge" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "otp_challenge" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "otp_challenge" DROP COLUMN "creatorType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."otp_challenge_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "otp_challenge" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "otp_challenge" DROP COLUMN "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "otp_challenge" DROP COLUMN "deletedAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."menstrual_history_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `UPDATE "menstrual_history" SET "creatorType" = 'ADMIN' WHERE "creatorType" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" ALTER COLUMN "creatorType" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."menstrual_history_creatortype_enum" RENAME TO "menstrual_history_createdbytype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" RENAME COLUMN "creatorType" TO "createdByType"`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(
      `UPDATE "menstrual_history" SET "createdBy" = 0 WHERE "createdBy" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" ALTER COLUMN "createdBy" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" RENAME COLUMN "createdBy" TO "createdById"`,
    );
    await queryRunner.query(
      `ALTER TABLE "menstrual_history" DROP COLUMN "deletedAt"`,
    );
    await queryRunner.query(`ALTER TABLE "medicine" DROP COLUMN "updaterType"`);
    await queryRunner.query(`DROP TYPE "public"."medicine_updatertype_enum"`);
    await queryRunner.query(`ALTER TABLE "medicine" DROP COLUMN "updaterName"`);
    await queryRunner.query(`ALTER TABLE "medicine" DROP COLUMN "updatedBy"`);
    await queryRunner.query(`ALTER TABLE "medicine" DROP COLUMN "creatorType"`);
    await queryRunner.query(`DROP TYPE "public"."medicine_creatortype_enum"`);
    await queryRunner.query(`ALTER TABLE "medicine" DROP COLUMN "creatorName"`);
    await queryRunner.query(`ALTER TABLE "medicine" DROP COLUMN "createdBy"`);
    await queryRunner.query(`ALTER TABLE "medicine" DROP COLUMN "deletedAt"`);
    await queryRunner.query(
      `ALTER TABLE "family_history" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."family_history_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "family_history" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "family_history" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `UPDATE "family_history" SET "creatorType" = 'ADMIN' WHERE "creatorType" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "family_history" ALTER COLUMN "creatorType" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."family_history_creatortype_enum" RENAME TO "family_history_createdbytype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "family_history" RENAME COLUMN "creatorType" TO "createdByType"`,
    );
    await queryRunner.query(
      `ALTER TABLE "family_history" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(
      `UPDATE "family_history" SET "createdBy" = 0 WHERE "createdBy" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "family_history" ALTER COLUMN "createdBy" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "family_history" RENAME COLUMN "createdBy" TO "createdById"`,
    );
    await queryRunner.query(
      `ALTER TABLE "family_history" DROP COLUMN "deletedAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."drug_history_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `UPDATE "drug_history" SET "creatorType" = 'ADMIN' WHERE "creatorType" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" ALTER COLUMN "creatorType" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."drug_history_creatortype_enum" RENAME TO "drug_history_createdbytype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" RENAME COLUMN "creatorType" TO "createdByType"`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(
      `UPDATE "drug_history" SET "createdBy" = 0 WHERE "createdBy" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" ALTER COLUMN "createdBy" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" RENAME COLUMN "createdBy" TO "createdById"`,
    );
    await queryRunner.query(
      `ALTER TABLE "drug_history" DROP COLUMN "deletedAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_saved_item" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."doctor_saved_item_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_saved_item" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_saved_item" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_saved_item" DROP COLUMN "creatorType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."doctor_saved_item_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_saved_item" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_saved_item" DROP COLUMN "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_saved_item" DROP COLUMN "deletedAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_medicine" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."doctor_medicine_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_medicine" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_medicine" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_medicine" DROP COLUMN "creatorType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."doctor_medicine_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_medicine" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_medicine" DROP COLUMN "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_medicine" DROP COLUMN "deletedAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_item" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."diagnosis_item_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_item" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_item" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_item" DROP COLUMN "creatorType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."diagnosis_item_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_item" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_item" DROP COLUMN "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_item" DROP COLUMN "deletedAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(`DROP TYPE "public"."diagnosis_updatertype_enum"`);
    await queryRunner.query(
      `ALTER TABLE "diagnosis" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(`ALTER TABLE "diagnosis" DROP COLUMN "updatedBy"`);
    await queryRunner.query(
      `ALTER TABLE "diagnosis" DROP COLUMN "creatorType"`,
    );
    await queryRunner.query(`DROP TYPE "public"."diagnosis_creatortype_enum"`);
    await queryRunner.query(
      `ALTER TABLE "diagnosis" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(`ALTER TABLE "diagnosis" DROP COLUMN "createdBy"`);
    await queryRunner.query(`ALTER TABLE "diagnosis" DROP COLUMN "deletedAt"`);
    await queryRunner.query(
      `ALTER TABLE "diagnosis_medicine" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."diagnosis_medicine_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_medicine" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_medicine" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_medicine" DROP COLUMN "creatorType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."diagnosis_medicine_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_medicine" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_medicine" DROP COLUMN "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "diagnosis_medicine" DROP COLUMN "deletedAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "auth_token" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(`DROP TYPE "public"."auth_token_updatertype_enum"`);
    await queryRunner.query(
      `ALTER TABLE "auth_token" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(`ALTER TABLE "auth_token" DROP COLUMN "updatedBy"`);
    await queryRunner.query(
      `ALTER TABLE "auth_token" DROP COLUMN "creatorType"`,
    );
    await queryRunner.query(`DROP TYPE "public"."auth_token_creatortype_enum"`);
    await queryRunner.query(
      `ALTER TABLE "auth_token" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(`ALTER TABLE "auth_token" DROP COLUMN "createdBy"`);
    await queryRunner.query(`ALTER TABLE "auth_token" DROP COLUMN "deletedAt"`);
    await queryRunner.query(
      `ALTER TABLE "audit_log" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(`DROP TYPE "public"."audit_log_updatertype_enum"`);
    await queryRunner.query(
      `ALTER TABLE "audit_log" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(`ALTER TABLE "audit_log" DROP COLUMN "updatedBy"`);
    await queryRunner.query(
      `ALTER TABLE "audit_log" DROP COLUMN "creatorType"`,
    );
    await queryRunner.query(`DROP TYPE "public"."audit_log_creatortype_enum"`);
    await queryRunner.query(
      `ALTER TABLE "audit_log" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(`ALTER TABLE "audit_log" DROP COLUMN "createdBy"`);
    await queryRunner.query(`ALTER TABLE "audit_log" DROP COLUMN "deletedAt"`);
    await queryRunner.query(`ALTER TABLE "audit_log" DROP COLUMN "updatedAt"`);
    await queryRunner.query(
      `ALTER TABLE "appointment" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."appointment_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" DROP COLUMN "creatorType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."appointment_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" DROP COLUMN "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment" DROP COLUMN "deletedAt"`,
    );
    await queryRunner.query(`ALTER TABLE "patient" DROP COLUMN "updaterType"`);
    await queryRunner.query(`DROP TYPE "public"."patient_updatertype_enum"`);
    await queryRunner.query(`ALTER TABLE "patient" DROP COLUMN "updaterName"`);
    await queryRunner.query(`ALTER TABLE "patient" DROP COLUMN "updatedBy"`);
    await queryRunner.query(
      `UPDATE "patient" SET "creatorType" = 'ADMIN' WHERE "creatorType" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ALTER COLUMN "creatorType" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."patient_creatortype_enum" RENAME TO "patient_createdbytype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" RENAME COLUMN "creatorType" TO "createdByType"`,
    );
    await queryRunner.query(`ALTER TABLE "patient" DROP COLUMN "creatorName"`);
    await queryRunner.query(
      `UPDATE "patient" SET "createdBy" = 0 WHERE "createdBy" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" ALTER COLUMN "createdBy" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "patient" RENAME COLUMN "createdBy" TO "createdById"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."doctor_patient_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `UPDATE "doctor_patient" SET "creatorType" = 'ADMIN' WHERE "creatorType" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" ALTER COLUMN "creatorType" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."doctor_patient_creatortype_enum" RENAME TO "doctor_patient_createdbytype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" RENAME COLUMN "creatorType" TO "createdByType"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(
      `UPDATE "doctor_patient" SET "createdBy" = 0 WHERE "createdBy" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" ALTER COLUMN "createdBy" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" RENAME COLUMN "createdBy" TO "createdById"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_patient" DROP COLUMN "deletedAt"`,
    );
    await queryRunner.query(`ALTER TABLE "doctor" DROP COLUMN "workDays"`);
    await queryRunner.query(`ALTER TABLE "doctor" DROP COLUMN "isVisible"`);
    await queryRunner.query(
      `ALTER TABLE "doctor" DROP COLUMN "followupCommission"`,
    );
    await queryRunner.query(`ALTER TABLE "doctor" DROP COLUMN "commission"`);
    await queryRunner.query(`ALTER TABLE "doctor" DROP COLUMN "followupFee"`);
    await queryRunner.query(`ALTER TABLE "doctor" DROP COLUMN "fee"`);
    await queryRunner.query(`ALTER TABLE "doctor" DROP COLUMN "updaterType"`);
    await queryRunner.query(`DROP TYPE "public"."doctor_updatertype_enum"`);
    await queryRunner.query(`ALTER TABLE "doctor" DROP COLUMN "updaterName"`);
    await queryRunner.query(`ALTER TABLE "doctor" DROP COLUMN "updatedBy"`);
    await queryRunner.query(`ALTER TABLE "doctor" DROP COLUMN "creatorType"`);
    await queryRunner.query(`DROP TYPE "public"."doctor_creatortype_enum"`);
    await queryRunner.query(`ALTER TABLE "doctor" DROP COLUMN "creatorName"`);
    await queryRunner.query(`ALTER TABLE "doctor" DROP COLUMN "createdBy"`);
    await queryRunner.query(`ALTER TABLE "doctor" DROP COLUMN "deletedAt"`);
    await queryRunner.query(
      `ALTER TABLE "doctor_off_date" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."doctor_off_date_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_off_date" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_off_date" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_off_date" DROP COLUMN "creatorType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."doctor_off_date_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_off_date" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_off_date" DROP COLUMN "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_off_date" DROP COLUMN "deletedAt"`,
    );
    await queryRunner.query(`ALTER TABLE "chamber" DROP COLUMN "updaterType"`);
    await queryRunner.query(`DROP TYPE "public"."chamber_updatertype_enum"`);
    await queryRunner.query(`ALTER TABLE "chamber" DROP COLUMN "updaterName"`);
    await queryRunner.query(`ALTER TABLE "chamber" DROP COLUMN "updatedBy"`);
    await queryRunner.query(`ALTER TABLE "chamber" DROP COLUMN "creatorType"`);
    await queryRunner.query(`DROP TYPE "public"."chamber_creatortype_enum"`);
    await queryRunner.query(`ALTER TABLE "chamber" DROP COLUMN "creatorName"`);
    await queryRunner.query(`ALTER TABLE "chamber" DROP COLUMN "createdBy"`);
    await queryRunner.query(
      `ALTER TABLE "chamber_day" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."chamber_day_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_day" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_day" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_day" DROP COLUMN "creatorType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."chamber_day_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_day" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_day" DROP COLUMN "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_day" DROP COLUMN "deletedAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."chamber_turn_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" DROP COLUMN "creatorType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."chamber_turn_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" DROP COLUMN "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "chamber_turn" DROP COLUMN "deletedAt"`,
    );
    await queryRunner.query(`ALTER TABLE "hospital" DROP COLUMN "updaterType"`);
    await queryRunner.query(`DROP TYPE "public"."hospital_updatertype_enum"`);
    await queryRunner.query(`ALTER TABLE "hospital" DROP COLUMN "updaterName"`);
    await queryRunner.query(`ALTER TABLE "hospital" DROP COLUMN "updatedBy"`);
    await queryRunner.query(`ALTER TABLE "hospital" DROP COLUMN "creatorType"`);
    await queryRunner.query(`DROP TYPE "public"."hospital_creatortype_enum"`);
    await queryRunner.query(`ALTER TABLE "hospital" DROP COLUMN "creatorName"`);
    await queryRunner.query(`ALTER TABLE "hospital" DROP COLUMN "createdBy"`);
    await queryRunner.query(`ALTER TABLE "hospital" DROP COLUMN "deletedAt"`);
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."doctor_staff_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `UPDATE "doctor_staff" SET "creatorType" = 'ADMIN' WHERE "creatorType" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ALTER COLUMN "creatorType" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."doctor_staff_creatortype_enum" RENAME TO "doctor_staff_createdbytype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" RENAME COLUMN "creatorType" TO "createdByType"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(
      `UPDATE "doctor_staff" SET "createdBy" = 0 WHERE "createdBy" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" ALTER COLUMN "createdBy" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" RENAME COLUMN "createdBy" TO "createdById"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor_staff" DROP COLUMN "deletedAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "speciality" DROP COLUMN "descriptionBN"`,
    );
    await queryRunner.query(
      `ALTER TABLE "speciality" DROP COLUMN "description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "speciality" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(`DROP TYPE "public"."speciality_updatertype_enum"`);
    await queryRunner.query(
      `ALTER TABLE "speciality" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(`ALTER TABLE "speciality" DROP COLUMN "updatedBy"`);
    await queryRunner.query(
      `ALTER TABLE "speciality" DROP COLUMN "creatorType"`,
    );
    await queryRunner.query(`DROP TYPE "public"."speciality_creatortype_enum"`);
    await queryRunner.query(
      `ALTER TABLE "speciality" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(`ALTER TABLE "speciality" DROP COLUMN "createdBy"`);
    await queryRunner.query(`ALTER TABLE "speciality" DROP COLUMN "deletedAt"`);
    await queryRunner.query(`ALTER TABLE "district" DROP COLUMN "updaterType"`);
    await queryRunner.query(`DROP TYPE "public"."district_updatertype_enum"`);
    await queryRunner.query(`ALTER TABLE "district" DROP COLUMN "updaterName"`);
    await queryRunner.query(`ALTER TABLE "district" DROP COLUMN "updatedBy"`);
    await queryRunner.query(`ALTER TABLE "district" DROP COLUMN "creatorType"`);
    await queryRunner.query(`DROP TYPE "public"."district_creatortype_enum"`);
    await queryRunner.query(`ALTER TABLE "district" DROP COLUMN "creatorName"`);
    await queryRunner.query(`ALTER TABLE "district" DROP COLUMN "createdBy"`);
    await queryRunner.query(`ALTER TABLE "district" DROP COLUMN "deletedAt"`);
    await queryRunner.query(`ALTER TABLE "division" DROP COLUMN "updaterType"`);
    await queryRunner.query(`DROP TYPE "public"."division_updatertype_enum"`);
    await queryRunner.query(`ALTER TABLE "division" DROP COLUMN "updaterName"`);
    await queryRunner.query(`ALTER TABLE "division" DROP COLUMN "updatedBy"`);
    await queryRunner.query(`ALTER TABLE "division" DROP COLUMN "creatorType"`);
    await queryRunner.query(`DROP TYPE "public"."division_creatortype_enum"`);
    await queryRunner.query(`ALTER TABLE "division" DROP COLUMN "creatorName"`);
    await queryRunner.query(`ALTER TABLE "division" DROP COLUMN "createdBy"`);
    await queryRunner.query(`ALTER TABLE "division" DROP COLUMN "deletedAt"`);
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."appointment_status_log_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" DROP COLUMN "creatorType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."appointment_status_log_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" DROP COLUMN "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" DROP COLUMN "deletedAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "appointment_status_log" DROP COLUMN "updatedAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "admin_user" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(`DROP TYPE "public"."admin_user_updatertype_enum"`);
    await queryRunner.query(
      `ALTER TABLE "admin_user" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(`ALTER TABLE "admin_user" DROP COLUMN "updatedBy"`);
    await queryRunner.query(
      `ALTER TABLE "admin_user" DROP COLUMN "creatorType"`,
    );
    await queryRunner.query(`DROP TYPE "public"."admin_user_creatortype_enum"`);
    await queryRunner.query(
      `ALTER TABLE "admin_user" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(`ALTER TABLE "admin_user" DROP COLUMN "createdBy"`);
    await queryRunner.query(`ALTER TABLE "admin_user" DROP COLUMN "deletedAt"`);
    await queryRunner.query(
      `ALTER TABLE "user_account" DROP COLUMN "updaterType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."user_account_updatertype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_account" DROP COLUMN "updaterName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_account" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_account" DROP COLUMN "creatorType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."user_account_creatortype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_account" DROP COLUMN "creatorName"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_account" DROP COLUMN "createdBy"`,
    );
  }
}
