--
-- PostgreSQL database dump
--

\restrict NdF0xB1qY6af5GvWzRWYv1Cl6gS5M2eOXPfTsVHhjCt1VhGByosbHE8cGZNmApB

-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: pg_trgm; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA public;


--
-- Name: EXTENSION pg_trgm; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pg_trgm IS 'text similarity measurement and index searching based on trigrams';


--
-- Name: admin_user_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.admin_user_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: admin_user_role_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.admin_user_role_enum AS ENUM (
    'SUPER_ADMIN',
    'ADMIN'
);


--
-- Name: admin_user_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.admin_user_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: appointment_bookedbytype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.appointment_bookedbytype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: appointment_cancelledbytype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.appointment_cancelledbytype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: appointment_category_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.appointment_category_enum AS ENUM (
    'NEW',
    'FOLLOW_UP'
);


--
-- Name: appointment_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.appointment_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: appointment_document_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.appointment_document_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: appointment_document_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.appointment_document_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: appointment_feewindowunit_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.appointment_feewindowunit_enum AS ENUM (
    'DAY',
    'MONTH'
);


--
-- Name: appointment_paymentstatus_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.appointment_paymentstatus_enum AS ENUM (
    'DUE',
    'PAID',
    'REFUND_DUE'
);


--
-- Name: appointment_status_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.appointment_status_enum AS ENUM (
    'PENDING',
    'CONFIRMED',
    'IN_PROGRESS',
    'ON_HOLD',
    'CANCELLED',
    'COMPLETED',
    'NO_SHOW'
);


--
-- Name: appointment_status_log_actortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.appointment_status_log_actortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: appointment_status_log_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.appointment_status_log_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: appointment_status_log_fromstatus_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.appointment_status_log_fromstatus_enum AS ENUM (
    'PENDING',
    'CONFIRMED',
    'IN_PROGRESS',
    'ON_HOLD',
    'CANCELLED',
    'COMPLETED',
    'NO_SHOW'
);


--
-- Name: appointment_status_log_tostatus_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.appointment_status_log_tostatus_enum AS ENUM (
    'PENDING',
    'CONFIRMED',
    'IN_PROGRESS',
    'ON_HOLD',
    'CANCELLED',
    'COMPLETED',
    'NO_SHOW'
);


--
-- Name: appointment_status_log_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.appointment_status_log_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: appointment_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.appointment_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: appointment_visitkind_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.appointment_visitkind_enum AS ENUM (
    'CONSULTATION',
    'REPORT'
);


--
-- Name: area_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.area_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: area_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.area_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: audit_log_actortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.audit_log_actortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: audit_log_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.audit_log_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: audit_log_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.audit_log_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: auth_token_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.auth_token_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: auth_token_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.auth_token_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: call_event_actortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.call_event_actortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: call_event_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.call_event_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: call_event_type_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.call_event_type_enum AS ENUM (
    'INITIATED',
    'ANSWERED',
    'REJECTED',
    'CANCELLED',
    'MISSED',
    'ENDED',
    'TOKEN_ISSUED',
    'PARTICIPANT_JOINED',
    'PARTICIPANT_LEFT',
    'ROOM_FINISHED'
);


--
-- Name: call_event_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.call_event_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: call_session_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.call_session_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: call_session_endedbytype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.call_session_endedbytype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: call_session_endreason_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.call_session_endreason_enum AS ENUM (
    'DOCTOR_HANGUP',
    'PATIENT_HANGUP',
    'PATIENT_REJECTED',
    'DOCTOR_CANCELLED',
    'RING_TIMEOUT',
    'DISCONNECTED',
    'ERROR',
    'ADMIN_ENDED'
);


--
-- Name: call_session_initiatedbytype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.call_session_initiatedbytype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: call_session_kind_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.call_session_kind_enum AS ENUM (
    'AUDIO',
    'VIDEO'
);


--
-- Name: call_session_status_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.call_session_status_enum AS ENUM (
    'RINGING',
    'ANSWERED',
    'REJECTED',
    'CANCELLED',
    'MISSED',
    'ENDED',
    'FAILED'
);


--
-- Name: call_session_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.call_session_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: chamber_chambertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.chamber_chambertype_enum AS ENUM (
    'SELF',
    'HOSPITAL',
    'ONLINE'
);


--
-- Name: chamber_change_log_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.chamber_change_log_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: chamber_change_log_kind_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.chamber_change_log_kind_enum AS ENUM (
    'CREATED',
    'UPDATED',
    'SCHEDULE_CHANGED',
    'DELETED'
);


--
-- Name: chamber_change_log_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.chamber_change_log_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: chamber_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.chamber_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: chamber_day_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.chamber_day_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: chamber_day_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.chamber_day_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: chamber_fee_rule_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.chamber_fee_rule_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: chamber_fee_rule_kind_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.chamber_fee_rule_kind_enum AS ENUM (
    'CONSULTATION',
    'REPORT'
);


--
-- Name: chamber_fee_rule_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.chamber_fee_rule_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: chamber_fee_rule_withinunit_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.chamber_fee_rule_withinunit_enum AS ENUM (
    'DAY',
    'MONTH'
);


--
-- Name: chamber_paymentmode_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.chamber_paymentmode_enum AS ENUM (
    'CASH_ONLY',
    'CASH_OR_ADVANCE',
    'ADVANCE_ONLY'
);


--
-- Name: chamber_reportserialmode_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.chamber_reportserialmode_enum AS ENUM (
    'SHARED',
    'SEPARATE'
);


--
-- Name: chamber_turn_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.chamber_turn_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: chamber_turn_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.chamber_turn_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: chamber_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.chamber_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: degree_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.degree_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: degree_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.degree_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: diagnosis_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.diagnosis_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: diagnosis_item_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.diagnosis_item_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: diagnosis_item_kind_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.diagnosis_item_kind_enum AS ENUM (
    'CHIEF_COMPLAINT',
    'DIAGNOSIS',
    'LAB_TEST',
    'ADVICE'
);


--
-- Name: diagnosis_item_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.diagnosis_item_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: diagnosis_medicine_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.diagnosis_medicine_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: diagnosis_medicine_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.diagnosis_medicine_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: diagnosis_status_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.diagnosis_status_enum AS ENUM (
    'DRAFT',
    'COMPLETED'
);


--
-- Name: diagnosis_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.diagnosis_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: district_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.district_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: district_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.district_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: division_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.division_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: division_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.division_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: doctor_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.doctor_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: doctor_medicine_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.doctor_medicine_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: doctor_medicine_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.doctor_medicine_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: doctor_off_date_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.doctor_off_date_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: doctor_off_date_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.doctor_off_date_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: doctor_patient_approval_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.doctor_patient_approval_enum AS ENUM (
    'PENDING',
    'APPROVED',
    'REJECTED'
);


--
-- Name: doctor_patient_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.doctor_patient_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: doctor_patient_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.doctor_patient_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: doctor_saved_item_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.doctor_saved_item_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: doctor_saved_item_kind_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.doctor_saved_item_kind_enum AS ENUM (
    'CHIEF_COMPLAINT',
    'DIAGNOSIS',
    'LAB_TEST',
    'ADVICE'
);


--
-- Name: doctor_saved_item_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.doctor_saved_item_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: doctor_staff_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.doctor_staff_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: doctor_staff_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.doctor_staff_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: doctor_status_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.doctor_status_enum AS ENUM (
    'PENDING',
    'APPROVED',
    'REJECTED',
    'SUSPENDED'
);


--
-- Name: doctor_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.doctor_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: drug_history_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.drug_history_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: drug_history_reportedby_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.drug_history_reportedby_enum AS ENUM (
    'PATIENT',
    'DOCTOR'
);


--
-- Name: drug_history_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.drug_history_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: family_history_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.family_history_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: family_history_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.family_history_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: hospital_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.hospital_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: hospital_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.hospital_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: medical_document_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.medical_document_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: medical_document_kind_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.medical_document_kind_enum AS ENUM (
    'IMAGE',
    'PDF'
);


--
-- Name: medical_document_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.medical_document_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: medicine_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.medicine_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: medicine_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.medicine_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: menstrual_history_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.menstrual_history_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: menstrual_history_menstrualcycle_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.menstrual_history_menstrualcycle_enum AS ENUM (
    'Regular',
    'Irregular'
);


--
-- Name: menstrual_history_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.menstrual_history_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: otp_challenge_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.otp_challenge_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: otp_challenge_purpose_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.otp_challenge_purpose_enum AS ENUM (
    'PATIENT_LOGIN',
    'PASSWORD_RESET'
);


--
-- Name: otp_challenge_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.otp_challenge_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: past_illness_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.past_illness_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: past_illness_reportedby_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.past_illness_reportedby_enum AS ENUM (
    'PATIENT',
    'DOCTOR'
);


--
-- Name: past_illness_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.past_illness_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: patient_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.patient_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: patient_gender_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.patient_gender_enum AS ENUM (
    'MALE',
    'FEMALE',
    'OTHER'
);


--
-- Name: patient_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.patient_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: payment_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: payment_gateway_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_gateway_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: payment_gateway_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_gateway_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: payment_method_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_method_enum AS ENUM (
    'CASH',
    'MFS',
    'BANK',
    'CARD'
);


--
-- Name: payment_status_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_status_enum AS ENUM (
    'DUE',
    'PAID',
    'REFUND_DUE'
);


--
-- Name: payment_status_log_actortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_status_log_actortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: payment_status_log_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_status_log_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: payment_status_log_currentstatus_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_status_log_currentstatus_enum AS ENUM (
    'DUE',
    'PAID',
    'REFUND_DUE'
);


--
-- Name: payment_status_log_event_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_status_log_event_enum AS ENUM (
    'CREATED',
    'MARKED_PAID',
    'REVERTED_TO_DUE',
    'GATEWAY_INITIATED',
    'GATEWAY_PAID',
    'GATEWAY_FAILED',
    'GATEWAY_DUPLICATE',
    'REFUND_DUE',
    'EXPIRED'
);


--
-- Name: payment_status_log_previousstatus_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_status_log_previousstatus_enum AS ENUM (
    'DUE',
    'PAID',
    'REFUND_DUE'
);


--
-- Name: payment_status_log_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_status_log_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: payment_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: prescription_template_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.prescription_template_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: prescription_template_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.prescription_template_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: sms_outbox_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.sms_outbox_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: sms_outbox_status_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.sms_outbox_status_enum AS ENUM (
    'PENDING',
    'SENT',
    'FAILED'
);


--
-- Name: sms_outbox_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.sms_outbox_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: speciality_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.speciality_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: speciality_prescriptiontype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.speciality_prescriptiontype_enum AS ENUM (
    'GENERAL',
    'NUTRITIONIST',
    'OTHER'
);


--
-- Name: speciality_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.speciality_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: staff_media_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.staff_media_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: staff_media_mediatype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.staff_media_mediatype_enum AS ENUM (
    'IMAGE',
    'VIDEO',
    'PDF',
    'DOC'
);


--
-- Name: staff_media_type_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.staff_media_type_enum AS ENUM (
    'NID',
    'SSC',
    'HSC',
    'OTHER'
);


--
-- Name: staff_media_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.staff_media_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: sub_area_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.sub_area_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: sub_area_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.sub_area_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: user_account_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.user_account_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: user_account_type_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.user_account_type_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: user_account_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.user_account_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: vitals_creatortype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.vitals_creatortype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


--
-- Name: vitals_updatertype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.vitals_updatertype_enum AS ENUM (
    'ADMIN',
    'DOCTOR',
    'DOCTOR_STAFF',
    'PATIENT'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: admin_user; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.admin_user (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "accountId" integer NOT NULL,
    "firstName" character varying(100) NOT NULL,
    "lastName" character varying(100),
    role public.admin_user_role_enum DEFAULT 'ADMIN'::public.admin_user_role_enum NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.admin_user_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.admin_user_updatertype_enum
);


--
-- Name: admin_user_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.admin_user_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: admin_user_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.admin_user_id_seq OWNED BY public.admin_user.id;


--
-- Name: app_setting; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.app_setting (
    key character varying(60) NOT NULL,
    value jsonb NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedBy" integer
);


--
-- Name: appointment; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.appointment (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "patientId" integer NOT NULL,
    "doctorId" integer NOT NULL,
    "chamberId" integer NOT NULL,
    "chamberTurnId" integer NOT NULL,
    "appointmentDate" date NOT NULL,
    "slotNumber" integer NOT NULL,
    "slotStartTime" time without time zone NOT NULL,
    "slotEndTime" time without time zone NOT NULL,
    "durationMinutes" integer NOT NULL,
    fee integer NOT NULL,
    status public.appointment_status_enum DEFAULT 'CONFIRMED'::public.appointment_status_enum NOT NULL,
    category public.appointment_category_enum DEFAULT 'NEW'::public.appointment_category_enum NOT NULL,
    "patientDetails" jsonb,
    "bookedByType" public.appointment_bookedbytype_enum NOT NULL,
    "bookedById" integer NOT NULL,
    "cancelledAt" timestamp with time zone,
    "cancelledByType" public.appointment_cancelledbytype_enum,
    "cancelledById" integer,
    "cancelReason" character varying(255),
    "completedAt" timestamp with time zone,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.appointment_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.appointment_updatertype_enum,
    "visitKind" public.appointment_visitkind_enum DEFAULT 'CONSULTATION'::public.appointment_visitkind_enum NOT NULL,
    "feeWindowValue" integer,
    "feeWindowUnit" public.appointment_feewindowunit_enum,
    "referenceAppointmentId" integer,
    "reportSerial" boolean DEFAULT false NOT NULL,
    "arrivedAt" timestamp with time zone,
    "paymentStatus" public.appointment_paymentstatus_enum DEFAULT 'DUE'::public.appointment_paymentstatus_enum NOT NULL
);


--
-- Name: appointment_document; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.appointment_document (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.appointment_document_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.appointment_document_updatertype_enum,
    "appointmentId" integer NOT NULL,
    "documentId" integer NOT NULL
);


--
-- Name: appointment_document_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.appointment_document_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: appointment_document_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.appointment_document_id_seq OWNED BY public.appointment_document.id;


--
-- Name: appointment_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.appointment_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: appointment_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.appointment_id_seq OWNED BY public.appointment.id;


--
-- Name: appointment_status_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.appointment_status_log (
    id integer NOT NULL,
    "appointmentId" integer NOT NULL,
    "fromStatus" public.appointment_status_log_fromstatus_enum,
    "toStatus" public.appointment_status_log_tostatus_enum NOT NULL,
    "actorType" public.appointment_status_log_actortype_enum NOT NULL,
    "actorId" integer NOT NULL,
    reason character varying(255),
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.appointment_status_log_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.appointment_status_log_updatertype_enum
);


--
-- Name: appointment_status_log_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.appointment_status_log_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: appointment_status_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.appointment_status_log_id_seq OWNED BY public.appointment_status_log.id;


--
-- Name: area; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.area (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.area_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.area_updatertype_enum,
    name character varying(255) NOT NULL,
    "nameBN" character varying(255),
    "isActive" boolean DEFAULT true NOT NULL,
    "divisionId" integer NOT NULL,
    "districtId" integer NOT NULL
);


--
-- Name: area_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.area_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: area_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.area_id_seq OWNED BY public.area.id;


--
-- Name: audit_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.audit_log (
    id integer NOT NULL,
    "actorType" public.audit_log_actortype_enum NOT NULL,
    "actorId" integer NOT NULL,
    "onBehalfOfDoctorId" integer,
    action character varying(100) NOT NULL,
    "entityType" character varying(100) NOT NULL,
    "entityId" integer NOT NULL,
    changes jsonb,
    ip character varying(45),
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.audit_log_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.audit_log_updatertype_enum
);


--
-- Name: audit_log_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.audit_log_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: audit_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.audit_log_id_seq OWNED BY public.audit_log.id;


--
-- Name: auth_token; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.auth_token (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "accountId" integer NOT NULL,
    "tokenHash" character varying(255) NOT NULL,
    "expiresAt" timestamp with time zone NOT NULL,
    "revokedAt" timestamp with time zone,
    "selectedDoctorId" integer,
    "deviceDetails" jsonb,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.auth_token_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.auth_token_updatertype_enum
);


--
-- Name: auth_token_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.auth_token_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: auth_token_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.auth_token_id_seq OWNED BY public.auth_token.id;


--
-- Name: call_event; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.call_event (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.call_event_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.call_event_updatertype_enum,
    "callSessionId" integer NOT NULL,
    "appointmentId" integer NOT NULL,
    type public.call_event_type_enum NOT NULL,
    "actorType" public.call_event_actortype_enum,
    "actorId" integer,
    identity character varying(80),
    "occurredAt" timestamp with time zone NOT NULL,
    detail jsonb
);


--
-- Name: call_event_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.call_event_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: call_event_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.call_event_id_seq OWNED BY public.call_event.id;


--
-- Name: call_session; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.call_session (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.call_session_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.call_session_updatertype_enum,
    "appointmentId" integer NOT NULL,
    "doctorId" integer NOT NULL,
    "patientId" integer NOT NULL,
    kind public.call_session_kind_enum NOT NULL,
    status public.call_session_status_enum DEFAULT 'RINGING'::public.call_session_status_enum NOT NULL,
    room character varying(80) NOT NULL,
    "initiatedByType" public.call_session_initiatedbytype_enum NOT NULL,
    "initiatedById" integer NOT NULL,
    "initiatedAt" timestamp with time zone NOT NULL,
    "ringingUntil" timestamp with time zone NOT NULL,
    "answeredAt" timestamp with time zone,
    "endedAt" timestamp with time zone,
    "endedByType" public.call_session_endedbytype_enum,
    "endedById" integer,
    "endReason" public.call_session_endreason_enum,
    "durationSeconds" integer DEFAULT 0 NOT NULL
);


--
-- Name: call_session_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.call_session_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: call_session_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.call_session_id_seq OWNED BY public.call_session.id;


--
-- Name: chamber; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chamber (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "doctorId" integer NOT NULL,
    name character varying(255),
    "nameBN" character varying(255),
    "chamberType" public.chamber_chambertype_enum NOT NULL,
    "hospitalId" integer,
    "divisionId" integer,
    "districtId" integer,
    address text,
    "addressBN" text,
    description text,
    "descriptionBN" text,
    "advanceBookingDays" integer DEFAULT 30 NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.chamber_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.chamber_updatertype_enum,
    fee integer DEFAULT 0 NOT NULL,
    "chargesReportFee" boolean DEFAULT false NOT NULL,
    "reportSerialMode" public.chamber_reportserialmode_enum DEFAULT 'SHARED'::public.chamber_reportserialmode_enum NOT NULL,
    "paymentMode" public.chamber_paymentmode_enum DEFAULT 'CASH_OR_ADVANCE'::public.chamber_paymentmode_enum NOT NULL,
    CONSTRAINT "CHK_chamber_fee" CHECK ((fee >= 0)),
    CONSTRAINT "CHK_chamber_hospital" CHECK ((("chamberType" = 'HOSPITAL'::public.chamber_chambertype_enum) = ("hospitalId" IS NOT NULL))),
    CONSTRAINT "CHK_chamber_place" CHECK ((("chamberType" = 'ONLINE'::public.chamber_chambertype_enum) OR (("divisionId" IS NOT NULL) AND ("districtId" IS NOT NULL) AND (address IS NOT NULL))))
);


--
-- Name: chamber_change_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chamber_change_log (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.chamber_change_log_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.chamber_change_log_updatertype_enum,
    "chamberId" integer NOT NULL,
    "doctorId" integer NOT NULL,
    kind public.chamber_change_log_kind_enum NOT NULL,
    changes jsonb DEFAULT '[]'::jsonb NOT NULL
);


--
-- Name: chamber_change_log_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.chamber_change_log_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: chamber_change_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.chamber_change_log_id_seq OWNED BY public.chamber_change_log.id;


--
-- Name: chamber_day; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chamber_day (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "chamberId" integer NOT NULL,
    weekday smallint NOT NULL,
    "isOff" boolean DEFAULT false NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.chamber_day_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.chamber_day_updatertype_enum
);


--
-- Name: chamber_day_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.chamber_day_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: chamber_day_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.chamber_day_id_seq OWNED BY public.chamber_day.id;


--
-- Name: chamber_fee_rule; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chamber_fee_rule (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.chamber_fee_rule_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.chamber_fee_rule_updatertype_enum,
    "chamberId" integer NOT NULL,
    kind public.chamber_fee_rule_kind_enum NOT NULL,
    "withinValue" integer NOT NULL,
    "withinUnit" public.chamber_fee_rule_withinunit_enum NOT NULL,
    fee integer NOT NULL,
    CONSTRAINT "CHK_fee_rule_fee" CHECK ((fee >= 0)),
    CONSTRAINT "CHK_fee_rule_window" CHECK (("withinValue" > 0))
);


--
-- Name: chamber_fee_rule_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.chamber_fee_rule_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: chamber_fee_rule_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.chamber_fee_rule_id_seq OWNED BY public.chamber_fee_rule.id;


--
-- Name: chamber_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.chamber_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: chamber_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.chamber_id_seq OWNED BY public.chamber.id;


--
-- Name: chamber_turn; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chamber_turn (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "chamberDayId" integer NOT NULL,
    "startTime" time without time zone NOT NULL,
    "endTime" time without time zone NOT NULL,
    "slotDurationMinutes" integer NOT NULL,
    "maxPatients" integer NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.chamber_turn_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.chamber_turn_updatertype_enum,
    "maxReportPatients" integer,
    CONSTRAINT "CHK_turn_capacity" CHECK (("maxPatients" > 0)),
    CONSTRAINT "CHK_turn_report_capacity" CHECK (("maxReportPatients" >= 0)),
    CONSTRAINT "CHK_turn_slot" CHECK (("slotDurationMinutes" > 0)),
    CONSTRAINT "CHK_turn_time" CHECK (("endTime" > "startTime"))
);


--
-- Name: chamber_turn_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.chamber_turn_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: chamber_turn_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.chamber_turn_id_seq OWNED BY public.chamber_turn.id;


--
-- Name: degree; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.degree (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.degree_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.degree_updatertype_enum,
    name character varying(255) NOT NULL,
    "nameBN" character varying(255),
    title character varying(255),
    "titleBN" character varying(255),
    description text,
    "descriptionBN" text,
    value character varying(255) NOT NULL,
    icon character varying(255),
    "isActive" boolean DEFAULT true NOT NULL
);


--
-- Name: degree_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.degree_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: degree_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.degree_id_seq OWNED BY public.degree.id;


--
-- Name: diagnosis; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.diagnosis (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "appointmentId" integer NOT NULL,
    "doctorId" integer NOT NULL,
    status public.diagnosis_status_enum DEFAULT 'DRAFT'::public.diagnosis_status_enum NOT NULL,
    "mealInstruction" jsonb,
    "followUpComment" text,
    "followUpDay" integer,
    "followUpDate" date,
    "completedAt" timestamp with time zone,
    "pdfFileKey" character varying(1024),
    "pdfGeneratedAt" timestamp with time zone,
    "smsSentAt" timestamp with time zone,
    "textSmsSentAt" timestamp with time zone,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.diagnosis_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.diagnosis_updatertype_enum,
    "templateId" integer,
    sequence integer DEFAULT 1 NOT NULL
);


--
-- Name: diagnosis_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.diagnosis_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: diagnosis_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.diagnosis_id_seq OWNED BY public.diagnosis.id;


--
-- Name: diagnosis_item; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.diagnosis_item (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "diagnosisId" integer NOT NULL,
    kind public.diagnosis_item_kind_enum NOT NULL,
    text character varying(500) NOT NULL,
    code character varying(50),
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.diagnosis_item_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.diagnosis_item_updatertype_enum
);


--
-- Name: diagnosis_item_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.diagnosis_item_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: diagnosis_item_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.diagnosis_item_id_seq OWNED BY public.diagnosis_item.id;


--
-- Name: diagnosis_medicine; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.diagnosis_medicine (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "diagnosisId" integer NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "medicineId" integer,
    "doctorMedicineId" integer,
    "brandName" character varying(255) NOT NULL,
    "genericName" character varying(1024),
    manufacturer character varying(255),
    strength character varying(1024),
    dosage character varying(100),
    dar character varying(100),
    frequency character varying(255),
    duration character varying(255),
    instruction character varying(500),
    "isChronic" boolean DEFAULT false NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.diagnosis_medicine_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.diagnosis_medicine_updatertype_enum
);


--
-- Name: diagnosis_medicine_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.diagnosis_medicine_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: diagnosis_medicine_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.diagnosis_medicine_id_seq OWNED BY public.diagnosis_medicine.id;


--
-- Name: district; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.district (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    name character varying(255) NOT NULL,
    "nameBN" character varying(255),
    "isActive" boolean DEFAULT true NOT NULL,
    "divisionId" integer NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.district_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.district_updatertype_enum
);


--
-- Name: district_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.district_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: district_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.district_id_seq OWNED BY public.district.id;


--
-- Name: division; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.division (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    name character varying(255) NOT NULL,
    "nameBN" character varying(255),
    "isActive" boolean DEFAULT true NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.division_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.division_updatertype_enum
);


--
-- Name: division_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.division_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: division_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.division_id_seq OWNED BY public.division.id;


--
-- Name: doctor; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.doctor (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "accountId" integer NOT NULL,
    name character varying(255) NOT NULL,
    "nameBN" character varying(255),
    "profilePicUrl" character varying(1024),
    "signatureUrl" character varying(1024),
    experience integer,
    "bmdcCode" character varying(100),
    "bmdcExpiryDate" date,
    "workingAt" character varying(255),
    "workingAtBN" text,
    biography text,
    "biographyBN" text,
    "consultationDurationMinutes" integer DEFAULT 15 NOT NULL,
    "defaultFollowUpDays" integer,
    "isActive" boolean DEFAULT true NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.doctor_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.doctor_updatertype_enum,
    fee integer DEFAULT 0 NOT NULL,
    "followupFee" integer DEFAULT 0 NOT NULL,
    commission double precision,
    "followupCommission" double precision DEFAULT '10'::double precision NOT NULL,
    "isVisible" boolean DEFAULT true NOT NULL,
    "workDays" integer[],
    "profilePicPath" character varying(512),
    "signaturePath" character varying(512),
    "specialityIds" integer[] DEFAULT '{}'::integer[] NOT NULL,
    "degreeIds" integer[] DEFAULT '{}'::integer[] NOT NULL,
    "hospitalIds" integer[] DEFAULT '{}'::integer[] NOT NULL,
    status public.doctor_status_enum DEFAULT 'PENDING'::public.doctor_status_enum NOT NULL,
    "presentDivisionId" integer,
    "presentDistrictId" integer,
    "presentAreaId" integer,
    "presentSubAreaId" integer,
    "presentAddress" text,
    "permanentDivisionId" integer,
    "permanentDistrictId" integer,
    "permanentAreaId" integer,
    "permanentSubAreaId" integer,
    "permanentAddress" text,
    "accessKey" character varying(6)
);


--
-- Name: doctor_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.doctor_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: doctor_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.doctor_id_seq OWNED BY public.doctor.id;


--
-- Name: doctor_medicine; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.doctor_medicine (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "doctorId" integer NOT NULL,
    "medicineId" integer,
    manufacturer character varying(255),
    "brandName" character varying(255),
    "genericName" character varying(1024),
    strength character varying(1024),
    dosage character varying(100),
    dar character varying(100),
    frequency character varying(255),
    duration character varying(255),
    instruction character varying(500),
    "isChronic" boolean DEFAULT false NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.doctor_medicine_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.doctor_medicine_updatertype_enum
);


--
-- Name: doctor_medicine_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.doctor_medicine_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: doctor_medicine_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.doctor_medicine_id_seq OWNED BY public.doctor_medicine.id;


--
-- Name: doctor_off_date; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.doctor_off_date (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "doctorId" integer NOT NULL,
    date date NOT NULL,
    reason character varying(255),
    "reasonBN" character varying(255),
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.doctor_off_date_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.doctor_off_date_updatertype_enum
);


--
-- Name: doctor_off_date_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.doctor_off_date_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: doctor_off_date_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.doctor_off_date_id_seq OWNED BY public.doctor_off_date.id;


--
-- Name: doctor_patient; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.doctor_patient (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "doctorId" integer NOT NULL,
    "patientId" integer NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "deactivatedAt" timestamp with time zone,
    "creatorType" public.doctor_patient_creatortype_enum,
    "createdBy" integer,
    "deletedAt" timestamp with time zone,
    "creatorName" character varying(255),
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.doctor_patient_updatertype_enum,
    approval public.doctor_patient_approval_enum DEFAULT 'APPROVED'::public.doctor_patient_approval_enum NOT NULL
);


--
-- Name: doctor_patient_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.doctor_patient_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: doctor_patient_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.doctor_patient_id_seq OWNED BY public.doctor_patient.id;


--
-- Name: doctor_saved_item; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.doctor_saved_item (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "doctorId" integer NOT NULL,
    kind public.doctor_saved_item_kind_enum NOT NULL,
    text character varying(500) NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.doctor_saved_item_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.doctor_saved_item_updatertype_enum
);


--
-- Name: doctor_saved_item_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.doctor_saved_item_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: doctor_saved_item_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.doctor_saved_item_id_seq OWNED BY public.doctor_saved_item.id;


--
-- Name: doctor_staff; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.doctor_staff (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "accountId" integer NOT NULL,
    "doctorId" integer NOT NULL,
    name character varying(255) NOT NULL,
    "nameBN" character varying(255),
    "isActive" boolean DEFAULT true NOT NULL,
    "creatorType" public.doctor_staff_creatortype_enum,
    "createdBy" integer,
    "deletedAt" timestamp with time zone,
    "creatorName" character varying(255),
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.doctor_staff_updatertype_enum,
    "profilePicPath" character varying(512),
    "profilePicUrl" character varying(1024),
    "signaturePath" character varying(512),
    "signatureUrl" character varying(1024),
    "presentDivisionId" integer,
    "presentDistrictId" integer,
    "presentAreaId" integer,
    "presentSubAreaId" integer,
    "presentAddress" text,
    "permanentDivisionId" integer,
    "permanentDistrictId" integer,
    "permanentAreaId" integer,
    "permanentSubAreaId" integer,
    "permanentAddress" text
);


--
-- Name: doctor_staff_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.doctor_staff_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: doctor_staff_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.doctor_staff_id_seq OWNED BY public.doctor_staff.id;


--
-- Name: drug_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.drug_history (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "diagnosisId" integer NOT NULL,
    "appointmentId" integer NOT NULL,
    "patientId" integer NOT NULL,
    "doctorId" integer NOT NULL,
    date date NOT NULL,
    "creatorType" public.drug_history_creatortype_enum,
    "createdBy" integer,
    drug character varying(1000) NOT NULL,
    "reportedBy" public.drug_history_reportedby_enum DEFAULT 'PATIENT'::public.drug_history_reportedby_enum NOT NULL,
    "deletedAt" timestamp with time zone,
    "creatorName" character varying(255),
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.drug_history_updatertype_enum
);


--
-- Name: drug_history_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.drug_history_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: drug_history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.drug_history_id_seq OWNED BY public.drug_history.id;


--
-- Name: family_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.family_history (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "diagnosisId" integer NOT NULL,
    "appointmentId" integer NOT NULL,
    "patientId" integer NOT NULL,
    "doctorId" integer NOT NULL,
    date date NOT NULL,
    "creatorType" public.family_history_creatortype_enum,
    "createdBy" integer,
    history character varying(1000) NOT NULL,
    "deletedAt" timestamp with time zone,
    "creatorName" character varying(255),
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.family_history_updatertype_enum
);


--
-- Name: family_history_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.family_history_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: family_history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.family_history_id_seq OWNED BY public.family_history.id;


--
-- Name: hospital; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.hospital (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    name character varying(255) NOT NULL,
    "nameBN" character varying(255),
    address text,
    "addressBN" text,
    description text,
    "descriptionBN" text,
    "isActive" boolean DEFAULT true NOT NULL,
    "divisionId" integer NOT NULL,
    "districtId" integer NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.hospital_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.hospital_updatertype_enum,
    "imagePath" character varying(512),
    "imageUrl" character varying(1024),
    "areaId" integer,
    "subAreaId" integer
);


--
-- Name: hospital_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.hospital_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: hospital_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.hospital_id_seq OWNED BY public.hospital.id;


--
-- Name: medical_document; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.medical_document (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.medical_document_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.medical_document_updatertype_enum,
    "patientId" integer NOT NULL,
    kind public.medical_document_kind_enum NOT NULL,
    title character varying(255),
    "filePath" character varying(512) NOT NULL,
    "mimeType" character varying(100) NOT NULL,
    "sizeBytes" integer NOT NULL,
    description character varying(1000),
    "contentHash" character varying(64)
);


--
-- Name: medical_document_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.medical_document_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: medical_document_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.medical_document_id_seq OWNED BY public.medical_document.id;


--
-- Name: medicine; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.medicine (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    manufacturer character varying(255) NOT NULL,
    "brandName" character varying(255) NOT NULL,
    "genericName" character varying(1024) NOT NULL,
    strength character varying(1024),
    dosage character varying(100) NOT NULL,
    dar character varying(100) NOT NULL,
    "isChronic" boolean DEFAULT false NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "sourceKey" character varying(64),
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.medicine_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.medicine_updatertype_enum
);


--
-- Name: medicine_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.medicine_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: medicine_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.medicine_id_seq OWNED BY public.medicine.id;


--
-- Name: menstrual_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.menstrual_history (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "diagnosisId" integer NOT NULL,
    "appointmentId" integer NOT NULL,
    "patientId" integer NOT NULL,
    "doctorId" integer NOT NULL,
    date date NOT NULL,
    "creatorType" public.menstrual_history_creatortype_enum,
    "createdBy" integer,
    lmp date,
    edd date,
    para character varying(50),
    gravida integer,
    alc character varying(50),
    "marriedFor" character varying(100),
    "menstrualCycle" public.menstrual_history_menstrualcycle_enum,
    "deletedAt" timestamp with time zone,
    "creatorName" character varying(255),
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.menstrual_history_updatertype_enum
);


--
-- Name: menstrual_history_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.menstrual_history_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: menstrual_history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.menstrual_history_id_seq OWNED BY public.menstrual_history.id;


--
-- Name: migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.migrations (
    id integer NOT NULL,
    "timestamp" bigint NOT NULL,
    name character varying NOT NULL
);


--
-- Name: migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.migrations_id_seq OWNED BY public.migrations.id;


--
-- Name: otp_challenge; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.otp_challenge (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    mobile character varying(20) NOT NULL,
    purpose public.otp_challenge_purpose_enum NOT NULL,
    "codeHash" character varying(255) NOT NULL,
    "expiresAt" timestamp with time zone NOT NULL,
    attempts integer DEFAULT 0 NOT NULL,
    "consumedAt" timestamp with time zone,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.otp_challenge_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.otp_challenge_updatertype_enum
);


--
-- Name: otp_challenge_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.otp_challenge_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: otp_challenge_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.otp_challenge_id_seq OWNED BY public.otp_challenge.id;


--
-- Name: past_illness; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.past_illness (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "diagnosisId" integer NOT NULL,
    "appointmentId" integer NOT NULL,
    "patientId" integer NOT NULL,
    "doctorId" integer NOT NULL,
    date date NOT NULL,
    "creatorType" public.past_illness_creatortype_enum,
    "createdBy" integer,
    illness character varying(1000) NOT NULL,
    "reportedBy" public.past_illness_reportedby_enum DEFAULT 'PATIENT'::public.past_illness_reportedby_enum NOT NULL,
    "deletedAt" timestamp with time zone,
    "creatorName" character varying(255),
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.past_illness_updatertype_enum
);


--
-- Name: past_illness_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.past_illness_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: past_illness_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.past_illness_id_seq OWNED BY public.past_illness.id;


--
-- Name: patient; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.patient (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "accountId" integer NOT NULL,
    name character varying(255) NOT NULL,
    "nameBN" character varying(255),
    "divisionId" integer,
    "districtId" integer,
    address text,
    "addressBN" text,
    "isActive" boolean DEFAULT true NOT NULL,
    "creatorType" public.patient_creatortype_enum,
    "createdBy" integer,
    "creatorName" character varying(255),
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.patient_updatertype_enum,
    "profilePicPath" character varying(512),
    "profilePicUrl" character varying(1024),
    gender public.patient_gender_enum,
    "dateOfBirth" date,
    "heightCm" numeric(5,1),
    "weightKg" numeric(5,1),
    "bloodGroup" character varying(5)
);


--
-- Name: patient_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.patient_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: patient_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.patient_id_seq OWNED BY public.patient.id;


--
-- Name: payment; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.payment_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.payment_updatertype_enum,
    "appointmentId" integer NOT NULL,
    "patientId" integer NOT NULL,
    "doctorId" integer NOT NULL,
    "chamberId" integer NOT NULL,
    amount integer NOT NULL,
    status public.payment_status_enum DEFAULT 'DUE'::public.payment_status_enum NOT NULL,
    method public.payment_method_enum,
    "gatewayId" integer,
    "transactionId" character varying(255),
    "payerInfo" jsonb,
    "paidAt" timestamp with time zone,
    "holdExpiresAt" timestamp with time zone
);


--
-- Name: payment_gateway; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_gateway (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.payment_gateway_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.payment_gateway_updatertype_enum,
    name character varying(255) NOT NULL,
    slug character varying(255) NOT NULL,
    "iconPath" character varying(512),
    "iconUrl" character varying(1024),
    description text,
    "isActive" boolean DEFAULT true NOT NULL
);


--
-- Name: payment_gateway_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payment_gateway_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payment_gateway_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payment_gateway_id_seq OWNED BY public.payment_gateway.id;


--
-- Name: payment_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payment_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payment_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payment_id_seq OWNED BY public.payment.id;


--
-- Name: payment_status_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_status_log (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.payment_status_log_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.payment_status_log_updatertype_enum,
    "paymentId" integer NOT NULL,
    event public.payment_status_log_event_enum NOT NULL,
    "previousStatus" public.payment_status_log_previousstatus_enum,
    "currentStatus" public.payment_status_log_currentstatus_enum NOT NULL,
    "actorType" public.payment_status_log_actortype_enum,
    "actorId" integer,
    "gatewayId" integer,
    "gatewayReference" character varying(255),
    payload jsonb,
    response jsonb,
    notes text,
    "attachmentPath" character varying(512),
    "attachmentUrl" character varying(1024)
);


--
-- Name: payment_status_log_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payment_status_log_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payment_status_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payment_status_log_id_seq OWNED BY public.payment_status_log.id;


--
-- Name: prescription_template; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.prescription_template (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.prescription_template_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.prescription_template_updatertype_enum,
    "doctorId" integer NOT NULL,
    "chamberId" integer,
    layout jsonb NOT NULL,
    "backgroundPath" character varying(1024),
    "nextBackgroundPath" character varying(1024),
    "printBackground" boolean DEFAULT true NOT NULL
);


--
-- Name: prescription_template_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.prescription_template_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: prescription_template_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.prescription_template_id_seq OWNED BY public.prescription_template.id;


--
-- Name: sms_outbox; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sms_outbox (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "toMobile" character varying(20) NOT NULL,
    template character varying(100) NOT NULL,
    payload jsonb,
    status public.sms_outbox_status_enum DEFAULT 'PENDING'::public.sms_outbox_status_enum NOT NULL,
    attempts integer DEFAULT 0 NOT NULL,
    "lastError" character varying(500),
    "providerMessageId" character varying(100),
    "sentAt" timestamp with time zone,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.sms_outbox_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.sms_outbox_updatertype_enum
);


--
-- Name: sms_outbox_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sms_outbox_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sms_outbox_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sms_outbox_id_seq OWNED BY public.sms_outbox.id;


--
-- Name: speciality; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.speciality (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    name character varying(255) NOT NULL,
    "nameBN" character varying(255),
    title character varying(255),
    "titleBN" character varying(255),
    value character varying(255) NOT NULL,
    icon character varying(255),
    "prescriptionType" public.speciality_prescriptiontype_enum DEFAULT 'GENERAL'::public.speciality_prescriptiontype_enum NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.speciality_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.speciality_updatertype_enum,
    description text,
    "descriptionBN" text
);


--
-- Name: speciality_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.speciality_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: speciality_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.speciality_id_seq OWNED BY public.speciality.id;


--
-- Name: staff_media; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.staff_media (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.staff_media_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.staff_media_updatertype_enum,
    "staffId" integer NOT NULL,
    type public.staff_media_type_enum NOT NULL,
    "mediaType" public.staff_media_mediatype_enum NOT NULL,
    "mediaPath" character varying(512) NOT NULL,
    "mediaUrl" character varying(1024) NOT NULL,
    "fileName" character varying(255)
);


--
-- Name: staff_media_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.staff_media_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: staff_media_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.staff_media_id_seq OWNED BY public.staff_media.id;


--
-- Name: sub_area; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sub_area (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.sub_area_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.sub_area_updatertype_enum,
    name character varying(255) NOT NULL,
    "nameBN" character varying(255),
    "isActive" boolean DEFAULT true NOT NULL,
    "divisionId" integer NOT NULL,
    "districtId" integer NOT NULL,
    "areaId" integer NOT NULL
);


--
-- Name: sub_area_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sub_area_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sub_area_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sub_area_id_seq OWNED BY public.sub_area.id;


--
-- Name: user_account; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_account (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "deletedAt" timestamp with time zone,
    type public.user_account_type_enum NOT NULL,
    mobile character varying(20) NOT NULL,
    email character varying(255),
    "passwordHash" character varying(255),
    "isActive" boolean DEFAULT true NOT NULL,
    "isMobileVerified" boolean DEFAULT false NOT NULL,
    "lastLoginAt" timestamp with time zone,
    "tokenVersion" integer DEFAULT 0 NOT NULL,
    "failedLoginCount" integer DEFAULT 0 NOT NULL,
    "lockedUntil" timestamp with time zone,
    "createdBy" integer,
    "creatorName" character varying(255),
    "creatorType" public.user_account_creatortype_enum,
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.user_account_updatertype_enum
);


--
-- Name: user_account_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.user_account_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: user_account_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.user_account_id_seq OWNED BY public.user_account.id;


--
-- Name: vitals; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.vitals (
    id integer NOT NULL,
    "createdAt" timestamp with time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
    "diagnosisId" integer NOT NULL,
    "appointmentId" integer NOT NULL,
    "patientId" integer NOT NULL,
    "doctorId" integer NOT NULL,
    date date NOT NULL,
    "creatorType" public.vitals_creatortype_enum,
    "createdBy" integer,
    "bloodPressure" character varying(20),
    "pulseRate" character varying(20),
    temperature character varying(20),
    "respiratoryRate" character varying(20),
    spo2 character varying(20),
    "deletedAt" timestamp with time zone,
    "creatorName" character varying(255),
    "updatedBy" integer,
    "updaterName" character varying(255),
    "updaterType" public.vitals_updatertype_enum
);


--
-- Name: vitals_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.vitals_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: vitals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.vitals_id_seq OWNED BY public.vitals.id;


--
-- Name: admin_user id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_user ALTER COLUMN id SET DEFAULT nextval('public.admin_user_id_seq'::regclass);


--
-- Name: appointment id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointment ALTER COLUMN id SET DEFAULT nextval('public.appointment_id_seq'::regclass);


--
-- Name: appointment_document id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointment_document ALTER COLUMN id SET DEFAULT nextval('public.appointment_document_id_seq'::regclass);


--
-- Name: appointment_status_log id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointment_status_log ALTER COLUMN id SET DEFAULT nextval('public.appointment_status_log_id_seq'::regclass);


--
-- Name: area id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.area ALTER COLUMN id SET DEFAULT nextval('public.area_id_seq'::regclass);


--
-- Name: audit_log id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_log ALTER COLUMN id SET DEFAULT nextval('public.audit_log_id_seq'::regclass);


--
-- Name: auth_token id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auth_token ALTER COLUMN id SET DEFAULT nextval('public.auth_token_id_seq'::regclass);


--
-- Name: call_event id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.call_event ALTER COLUMN id SET DEFAULT nextval('public.call_event_id_seq'::regclass);


--
-- Name: call_session id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.call_session ALTER COLUMN id SET DEFAULT nextval('public.call_session_id_seq'::regclass);


--
-- Name: chamber id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chamber ALTER COLUMN id SET DEFAULT nextval('public.chamber_id_seq'::regclass);


--
-- Name: chamber_change_log id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chamber_change_log ALTER COLUMN id SET DEFAULT nextval('public.chamber_change_log_id_seq'::regclass);


--
-- Name: chamber_day id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chamber_day ALTER COLUMN id SET DEFAULT nextval('public.chamber_day_id_seq'::regclass);


--
-- Name: chamber_fee_rule id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chamber_fee_rule ALTER COLUMN id SET DEFAULT nextval('public.chamber_fee_rule_id_seq'::regclass);


--
-- Name: chamber_turn id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chamber_turn ALTER COLUMN id SET DEFAULT nextval('public.chamber_turn_id_seq'::regclass);


--
-- Name: degree id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.degree ALTER COLUMN id SET DEFAULT nextval('public.degree_id_seq'::regclass);


--
-- Name: diagnosis id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diagnosis ALTER COLUMN id SET DEFAULT nextval('public.diagnosis_id_seq'::regclass);


--
-- Name: diagnosis_item id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diagnosis_item ALTER COLUMN id SET DEFAULT nextval('public.diagnosis_item_id_seq'::regclass);


--
-- Name: diagnosis_medicine id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diagnosis_medicine ALTER COLUMN id SET DEFAULT nextval('public.diagnosis_medicine_id_seq'::regclass);


--
-- Name: district id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.district ALTER COLUMN id SET DEFAULT nextval('public.district_id_seq'::regclass);


--
-- Name: division id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.division ALTER COLUMN id SET DEFAULT nextval('public.division_id_seq'::regclass);


--
-- Name: doctor id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor ALTER COLUMN id SET DEFAULT nextval('public.doctor_id_seq'::regclass);


--
-- Name: doctor_medicine id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_medicine ALTER COLUMN id SET DEFAULT nextval('public.doctor_medicine_id_seq'::regclass);


--
-- Name: doctor_off_date id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_off_date ALTER COLUMN id SET DEFAULT nextval('public.doctor_off_date_id_seq'::regclass);


--
-- Name: doctor_patient id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_patient ALTER COLUMN id SET DEFAULT nextval('public.doctor_patient_id_seq'::regclass);


--
-- Name: doctor_saved_item id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_saved_item ALTER COLUMN id SET DEFAULT nextval('public.doctor_saved_item_id_seq'::regclass);


--
-- Name: doctor_staff id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_staff ALTER COLUMN id SET DEFAULT nextval('public.doctor_staff_id_seq'::regclass);


--
-- Name: drug_history id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.drug_history ALTER COLUMN id SET DEFAULT nextval('public.drug_history_id_seq'::regclass);


--
-- Name: family_history id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.family_history ALTER COLUMN id SET DEFAULT nextval('public.family_history_id_seq'::regclass);


--
-- Name: hospital id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital ALTER COLUMN id SET DEFAULT nextval('public.hospital_id_seq'::regclass);


--
-- Name: medical_document id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_document ALTER COLUMN id SET DEFAULT nextval('public.medical_document_id_seq'::regclass);


--
-- Name: medicine id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medicine ALTER COLUMN id SET DEFAULT nextval('public.medicine_id_seq'::regclass);


--
-- Name: menstrual_history id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.menstrual_history ALTER COLUMN id SET DEFAULT nextval('public.menstrual_history_id_seq'::regclass);


--
-- Name: migrations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.migrations ALTER COLUMN id SET DEFAULT nextval('public.migrations_id_seq'::regclass);


--
-- Name: otp_challenge id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.otp_challenge ALTER COLUMN id SET DEFAULT nextval('public.otp_challenge_id_seq'::regclass);


--
-- Name: past_illness id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.past_illness ALTER COLUMN id SET DEFAULT nextval('public.past_illness_id_seq'::regclass);


--
-- Name: patient id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient ALTER COLUMN id SET DEFAULT nextval('public.patient_id_seq'::regclass);


--
-- Name: payment id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment ALTER COLUMN id SET DEFAULT nextval('public.payment_id_seq'::regclass);


--
-- Name: payment_gateway id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_gateway ALTER COLUMN id SET DEFAULT nextval('public.payment_gateway_id_seq'::regclass);


--
-- Name: payment_status_log id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_status_log ALTER COLUMN id SET DEFAULT nextval('public.payment_status_log_id_seq'::regclass);


--
-- Name: prescription_template id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescription_template ALTER COLUMN id SET DEFAULT nextval('public.prescription_template_id_seq'::regclass);


--
-- Name: sms_outbox id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sms_outbox ALTER COLUMN id SET DEFAULT nextval('public.sms_outbox_id_seq'::regclass);


--
-- Name: speciality id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.speciality ALTER COLUMN id SET DEFAULT nextval('public.speciality_id_seq'::regclass);


--
-- Name: staff_media id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff_media ALTER COLUMN id SET DEFAULT nextval('public.staff_media_id_seq'::regclass);


--
-- Name: sub_area id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sub_area ALTER COLUMN id SET DEFAULT nextval('public.sub_area_id_seq'::regclass);


--
-- Name: user_account id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_account ALTER COLUMN id SET DEFAULT nextval('public.user_account_id_seq'::regclass);


--
-- Name: vitals id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.vitals ALTER COLUMN id SET DEFAULT nextval('public.vitals_id_seq'::regclass);


--
-- Data for Name: admin_user; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.admin_user (id, "createdAt", "updatedAt", "accountId", "firstName", "lastName", role, "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType") FROM stdin;
1	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	1	Super	Admin	SUPER_ADMIN	\N	\N	\N	\N	\N	\N	\N
2	2026-12-10 20:12:18.186919+06	2026-12-10 20:52:16.526342+06	32	Test	Support	ADMIN	2026-12-10 20:52:16.526342+06	1	Super Admin	ADMIN	\N	\N	\N
\.


--
-- Data for Name: app_setting; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.app_setting (key, value, "updatedAt", "updatedBy") FROM stdin;
\.


--
-- Data for Name: appointment; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.appointment (id, "createdAt", "updatedAt", "patientId", "doctorId", "chamberId", "chamberTurnId", "appointmentDate", "slotNumber", "slotStartTime", "slotEndTime", "durationMinutes", fee, status, category, "patientDetails", "bookedByType", "bookedById", "cancelledAt", "cancelledByType", "cancelledById", "cancelReason", "completedAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", "visitKind", "feeWindowValue", "feeWindowUnit", "referenceAppointmentId", "reportSerial", "arrivedAt", "paymentStatus") FROM stdin;
12	2026-12-09 00:13:29.291605+06	2026-12-10 21:30:16.9114+06	14	14	31	133	2026-12-09	3	00:20:00	00:30:00	10	500	CONFIRMED	NEW	{"mobile": "01911000900", "fullName": "Demo Patient"}	DOCTOR	14	\N	\N	\N	\N	\N	\N	14	Dr. Call Demo	DOCTOR	14	Dr. Call Demo	DOCTOR	CONSULTATION	\N	\N	\N	f	\N	DUE
1	2026-11-25 15:31:09.709058+06	2026-11-25 15:31:09.709058+06	1	1	1	5	2026-11-27	1	10:00:00	10:15:00	15	600	CONFIRMED	NEW	{"mobile": "01811000003", "fullName": "Karim Hossain"}	ADMIN	1	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	CONSULTATION	\N	\N	\N	f	\N	DUE
2	2026-12-01 00:54:15.621859+06	2026-12-01 00:54:35.914767+06	5	2	21	87	2026-12-02	1	21:00:00	21:15:00	15	800	CANCELLED	NEW	{"mobile": "01813000004", "fullName": "Arif Mahmud"}	DOCTOR	2	2026-12-01 00:54:35.917+06	DOCTOR	2	Test booking made while building the doctor portal	\N	\N	2	Dr. Tanvir Ahmed	DOCTOR	2	Dr. Tanvir Ahmed	DOCTOR	CONSULTATION	\N	\N	\N	f	\N	DUE
4	2026-12-01 23:01:44.849544+06	2026-12-01 23:01:44.849544+06	9	13	28	111	2026-12-01	2	17:15:00	17:30:00	15	800	CONFIRMED	NEW	{"mobile": "01300000011", "fullName": "Sample Patient Nasima"}	DOCTOR	13	\N	\N	\N	\N	\N	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	CONSULTATION	\N	\N	\N	f	\N	DUE
5	2026-12-01 23:01:44.90153+06	2026-12-01 23:01:44.90153+06	10	13	28	111	2026-12-01	3	17:30:00	17:45:00	15	800	CONFIRMED	NEW	{"mobile": "01300000012", "fullName": "Sample Patient Rafiq"}	DOCTOR	13	\N	\N	\N	\N	\N	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	CONSULTATION	\N	\N	\N	f	\N	DUE
6	2026-12-01 23:01:44.925398+06	2026-12-01 23:01:44.925398+06	11	13	28	111	2026-12-01	4	17:45:00	18:00:00	15	800	CONFIRMED	NEW	{"mobile": "01300000013", "fullName": "Sample Patient Shirin"}	DOCTOR	13	\N	\N	\N	\N	\N	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	CONSULTATION	\N	\N	\N	f	\N	DUE
7	2026-12-01 23:01:45.018303+06	2026-12-01 23:01:45.018303+06	12	13	28	113	2026-12-02	1	17:00:00	17:15:00	15	800	CONFIRMED	NEW	{"mobile": "01300000014", "fullName": "Sample Patient Tanvir"}	DOCTOR	13	\N	\N	\N	\N	\N	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	CONSULTATION	\N	\N	\N	f	\N	DUE
8	2026-12-01 23:01:45.040834+06	2026-12-01 23:01:45.040834+06	13	13	28	115	2026-12-03	1	17:00:00	17:15:00	15	800	CONFIRMED	NEW	{"mobile": "01300000015", "fullName": "Sample Patient Mou"}	DOCTOR	13	\N	\N	\N	\N	\N	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	CONSULTATION	\N	\N	\N	f	\N	DUE
9	2026-12-01 23:01:45.058071+06	2026-12-01 23:01:45.058071+06	8	13	28	111	2026-12-08	1	17:00:00	17:15:00	15	800	CONFIRMED	NEW	{"mobile": "01300000010", "fullName": "Sample Patient Karim"}	DOCTOR	13	\N	\N	\N	\N	\N	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	CONSULTATION	\N	\N	\N	f	\N	DUE
3	2026-12-01 23:01:44.773722+06	2026-12-01 23:06:24.448291+06	8	13	28	111	2026-12-01	1	17:00:00	17:15:00	15	800	COMPLETED	NEW	{"age": 42, "gender": "Male", "weight": 70, "fullName": "Sample Patient Karim"}	DOCTOR	13	\N	\N	\N	\N	2026-12-01 23:06:24.462+06	\N	13	Dr. Sample Doctor	DOCTOR	13	Dr. Sample Doctor	DOCTOR	CONSULTATION	\N	\N	\N	f	\N	PAID
10	2026-12-07 21:30:35.244978+06	2026-12-07 21:30:55.205084+06	1	1	1	3	2026-12-08	1	10:00:00	10:15:00	15	600	CANCELLED	NEW	{"mobile": "01811000003", "fullName": "Karim Hossain"}	PATIENT	1	2026-12-07 21:30:55.211+06	PATIENT	1	\N	\N	\N	1	Karim Hossain	PATIENT	1	Karim Hossain	PATIENT	CONSULTATION	\N	\N	\N	f	\N	DUE
11	2026-12-09 00:08:19.354282+06	2026-12-09 00:46:30.197203+06	14	14	31	135	2026-12-08	802	00:00:00	00:10:00	10	500	COMPLETED	NEW	{"age": 26, "gender": "Male", "height": 165, "mobile": "01911000900", "weight": 92, "fullName": "Demo Patient"}	ADMIN	1	\N	\N	\N	\N	2026-12-09 00:45:09.012+06	\N	1	Super Admin	ADMIN	14	Dr. Call Demo	DOCTOR	CONSULTATION	\N	\N	\N	f	\N	PAID
14	2026-12-10 01:28:42.718714+06	2026-12-10 01:28:56.428434+06	14	14	31	134	2026-12-10	10	01:30:00	01:40:00	10	500	COMPLETED	NEW	{"mobile": "01911000900", "fullName": "Demo Patient"}	DOCTOR	14	\N	\N	\N	\N	2026-12-10 01:28:56.429+06	\N	14	Dr. Call Demo	DOCTOR	14	Dr. Call Demo	DOCTOR	CONSULTATION	\N	\N	\N	f	\N	PAID
13	2026-12-10 00:53:11.542448+06	2026-12-10 20:58:20.452429+06	14	14	31	130	2026-12-13	1	00:00:00	00:10:00	10	500	CONFIRMED	NEW	{"mobile": "01911000900", "fullName": "Demo Patient"}	DOCTOR	14	\N	\N	\N	\N	\N	\N	14	Dr. Call Demo	DOCTOR	1	Super Admin	ADMIN	CONSULTATION	\N	\N	\N	f	\N	PAID
15	2026-12-10 21:08:18.744856+06	2026-12-10 21:08:18.744856+06	14	14	31	130	2026-12-20	1	00:00:00	00:10:00	10	500	PENDING	NEW	{"mobile": "01911000900", "fullName": "Demo Patient"}	PATIENT	14	\N	\N	\N	\N	\N	\N	14	Demo Patient	PATIENT	\N	\N	\N	CONSULTATION	\N	\N	\N	f	\N	DUE
16	2026-12-11 14:58:55.432647+06	2026-12-11 15:13:58.609678+06	14	14	31	135	2026-12-11	91	15:00:00	15:10:00	10	500	IN_PROGRESS	NEW	{"mobile": "01911000900", "fullName": "Demo Patient"}	DOCTOR	14	\N	\N	\N	\N	\N	\N	14	Dr. Call Demo	DOCTOR	14	Dr. Call Demo	DOCTOR	CONSULTATION	\N	\N	\N	f	\N	PAID
17	2026-12-11 16:38:05.226024+06	2026-12-11 16:38:15.240908+06	14	14	31	131	2026-12-14	1	00:00:00	00:10:00	10	500	CANCELLED	NEW	{"mobile": "01911000900", "fullName": "Demo Patient"}	PATIENT	14	2026-12-11 16:38:15.241+06	PATIENT	14	test cleanup	\N	\N	14	Demo Patient	PATIENT	14	Demo Patient	PATIENT	CONSULTATION	\N	\N	\N	f	\N	DUE
\.


--
-- Data for Name: appointment_document; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.appointment_document (id, "createdAt", "updatedAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", "appointmentId", "documentId") FROM stdin;
1	2026-12-11 15:13:02.531985+06	2026-12-11 15:13:08.581981+06	2026-12-11 15:13:08.581981+06	14	Demo Patient	PATIENT	\N	\N	\N	15	1
2	2026-12-11 16:38:05.314754+06	2026-12-11 16:38:15.278542+06	2026-12-11 16:38:15.278542+06	14	Demo Patient	PATIENT	\N	\N	\N	17	2
\.


--
-- Data for Name: appointment_status_log; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.appointment_status_log (id, "appointmentId", "fromStatus", "toStatus", "actorType", "actorId", reason, "createdAt", "updatedAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType") FROM stdin;
1	1	\N	CONFIRMED	ADMIN	1	\N	2026-11-25 15:31:09.709058+06	2026-11-25 18:37:51.857791+06	\N	\N	\N	\N	\N	\N	\N
2	2	\N	CONFIRMED	DOCTOR	2	\N	2026-12-01 00:54:15.621859+06	2026-12-01 00:54:15.621859+06	\N	2	Dr. Tanvir Ahmed	DOCTOR	\N	\N	\N
3	2	CONFIRMED	CANCELLED	DOCTOR	2	Test booking made while building the doctor portal	2026-12-01 00:54:35.914767+06	2026-12-01 00:54:35.914767+06	\N	2	Dr. Tanvir Ahmed	DOCTOR	\N	\N	\N
4	3	\N	CONFIRMED	DOCTOR	13	\N	2026-12-01 23:01:44.773722+06	2026-12-01 23:01:44.773722+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
5	4	\N	CONFIRMED	DOCTOR	13	\N	2026-12-01 23:01:44.849544+06	2026-12-01 23:01:44.849544+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
6	5	\N	CONFIRMED	DOCTOR	13	\N	2026-12-01 23:01:44.90153+06	2026-12-01 23:01:44.90153+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
7	6	\N	CONFIRMED	DOCTOR	13	\N	2026-12-01 23:01:44.925398+06	2026-12-01 23:01:44.925398+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
8	7	\N	CONFIRMED	DOCTOR	13	\N	2026-12-01 23:01:45.018303+06	2026-12-01 23:01:45.018303+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
9	8	\N	CONFIRMED	DOCTOR	13	\N	2026-12-01 23:01:45.040834+06	2026-12-01 23:01:45.040834+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
10	9	\N	CONFIRMED	DOCTOR	13	\N	2026-12-01 23:01:45.058071+06	2026-12-01 23:01:45.058071+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
11	3	CONFIRMED	COMPLETED	DOCTOR	13	\N	2026-12-01 23:06:24.448291+06	2026-12-01 23:06:24.448291+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
12	10	\N	PENDING	PATIENT	1	\N	2026-12-07 21:30:35.244978+06	2026-12-07 21:30:35.244978+06	\N	1	Karim Hossain	PATIENT	\N	\N	\N
13	10	PENDING	CANCELLED	PATIENT	1	\N	2026-12-07 21:30:55.205084+06	2026-12-07 21:30:55.205084+06	\N	1	Karim Hossain	PATIENT	\N	\N	\N
14	11	\N	CONFIRMED	ADMIN	1	\N	2026-12-09 00:08:19.354282+06	2026-12-09 00:08:19.354282+06	\N	1	Super Admin	ADMIN	\N	\N	\N
15	11	CONFIRMED	IN_PROGRESS	ADMIN	1	\N	2026-12-09 00:08:19.4008+06	2026-12-09 00:08:19.4008+06	\N	1	Super Admin	ADMIN	\N	\N	\N
16	12	\N	CONFIRMED	DOCTOR	14	\N	2026-12-09 00:13:29.291605+06	2026-12-09 00:13:29.291605+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
17	11	IN_PROGRESS	COMPLETED	DOCTOR	14	\N	2026-12-09 00:45:09.005306+06	2026-12-09 00:45:09.005306+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
18	13	\N	CONFIRMED	DOCTOR	14	\N	2026-12-10 00:53:11.542448+06	2026-12-10 00:53:11.542448+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
19	14	\N	CONFIRMED	DOCTOR	14	\N	2026-12-10 01:28:42.718714+06	2026-12-10 01:28:42.718714+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
20	14	CONFIRMED	IN_PROGRESS	DOCTOR	14	\N	2026-12-10 01:28:51.699061+06	2026-12-10 01:28:51.699061+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
21	14	IN_PROGRESS	COMPLETED	DOCTOR	14	\N	2026-12-10 01:28:56.428434+06	2026-12-10 01:28:56.428434+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
22	15	\N	PENDING	PATIENT	14	\N	2026-12-10 21:08:18.744856+06	2026-12-10 21:08:18.744856+06	\N	14	Demo Patient	PATIENT	\N	\N	\N
23	16	\N	CONFIRMED	DOCTOR	14	\N	2026-12-11 14:58:55.432647+06	2026-12-11 14:58:55.432647+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
24	16	CONFIRMED	IN_PROGRESS	DOCTOR	14	\N	2026-12-11 15:13:58.609678+06	2026-12-11 15:13:58.609678+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
25	17	\N	PENDING	PATIENT	14	\N	2026-12-11 16:38:05.226024+06	2026-12-11 16:38:05.226024+06	\N	14	Demo Patient	PATIENT	\N	\N	\N
26	17	PENDING	CANCELLED	PATIENT	14	test cleanup	2026-12-11 16:38:15.240908+06	2026-12-11 16:38:15.240908+06	\N	14	Demo Patient	PATIENT	\N	\N	\N
\.


--
-- Data for Name: area; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.area (id, "createdAt", "updatedAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", name, "nameBN", "isActive", "divisionId", "districtId") FROM stdin;
\.


--
-- Data for Name: audit_log; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.audit_log (id, "actorType", "actorId", "onBehalfOfDoctorId", action, "entityType", "entityId", changes, ip, "createdAt", "updatedAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType") FROM stdin;
1	ADMIN	1	\N	hospital.create	hospital	1	{"name": "Dhaka Medical College Hospital", "phone": "02-55165001", "nameBN": "???? ??????? ???? ????????", "address": "Bakshi Bazar, Dhaka", "districtId": 1, "divisionId": 1}	\N	2026-11-25 15:30:36.823326+06	2026-11-25 18:37:51.857791+06	\N	\N	\N	\N	\N	\N	\N
2	ADMIN	1	\N	DOCTOR_CREATE	Doctor	1	{"name": "Dr. Ayesha Rahman", "email": "ayesha@example.com", "mobile": "01811000001", "nameBN": "??. ?????? ?????", "degrees": "MBBS, FCPS (Medicine)", "bmdcCode": "BMDC-A-1001", "workingAt": "Dhaka Medical College Hospital", "experience": 12, "specialityId": 1, "defaultFollowUpDays": 7, "consultationDurationMinutes": 15}	\N	2026-11-25 15:30:36.858295+06	2026-11-25 18:37:51.857791+06	\N	\N	\N	\N	\N	\N	\N
3	ADMIN	1	1	DOCTOR_STAFF_CREATE	DoctorStaff	1	{"name": "Rahim Uddin", "email": null, "mobile": "01811000002", "nameBN": "???? ??????", "doctorId": 1}	\N	2026-11-25 15:30:37.609618+06	2026-11-25 18:37:51.857791+06	\N	\N	\N	\N	\N	\N	\N
4	ADMIN	1	\N	PATIENT_CREATE	Patient	1	{"name": "Karim Hossain", "mobile": "01811000003", "nameBN": "???? ?????", "address": "Mirpur 10, Dhaka", "doctorIds": [1], "districtId": 1, "divisionId": 1}	\N	2026-11-25 15:30:38.308225+06	2026-11-25 18:37:51.857791+06	\N	\N	\N	\N	\N	\N	\N
5	ADMIN	1	1	PATIENT_DOCTOR_LINK	Patient	1	{"doctorId": 1}	\N	2026-11-25 15:30:38.308225+06	2026-11-25 18:37:51.857791+06	\N	\N	\N	\N	\N	\N	\N
6	ADMIN	1	1	CHAMBER_CREATE	Chamber	1	{"days": [{"isOff": true, "turns": [], "weekday": 0}, {"isOff": false, "turns": [{"fee": 600, "endTime": "12:00", "startTime": "10:00", "maxPatients": 8}], "weekday": 1}, {"isOff": false, "turns": [{"fee": 600, "endTime": "12:00", "startTime": "10:00", "maxPatients": 8}], "weekday": 2}, {"isOff": false, "turns": [{"fee": 600, "endTime": "12:00", "startTime": "10:00", "maxPatients": 8}], "weekday": 3}, {"isOff": false, "turns": [{"fee": 600, "endTime": "12:00", "startTime": "10:00", "maxPatients": 8}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": false, "turns": [{"fee": 600, "endTime": "12:00", "startTime": "10:00", "maxPatients": 8}], "weekday": 6}], "name": "Medicine OPD", "nameBN": "??????? ?????", "address": "Room 204, DMC Hospital", "doctorId": 1, "districtId": 1, "divisionId": 1, "hospitalId": 1, "chamberType": "HOSPITAL", "advanceBookingDays": 30}	\N	2026-11-25 15:30:38.351654+06	2026-11-25 18:37:51.857791+06	\N	\N	\N	\N	\N	\N	\N
7	ADMIN	1	1	appointment.create	Appointment	1	{"date": "2026-11-27", "turnId": 5, "doctorId": 1, "chamberId": 1, "patientId": 1, "slotNumber": 1}	\N	2026-11-25 15:31:09.709058+06	2026-11-25 18:37:51.857791+06	\N	\N	\N	\N	\N	\N	\N
8	ADMIN	1	\N	speciality.create	speciality	13	{"name": "Audit Test", "value": "audit-test", "description": "d", "prescriptionType": "GENERAL"}	\N	2026-11-25 18:38:30.556734+06	2026-11-25 18:38:30.556734+06	\N	1	Super Admin	ADMIN	\N	\N	\N
9	ADMIN	1	\N	speciality.update	speciality	13	{"descriptionBN": "x"}	\N	2026-11-25 18:38:30.794366+06	2026-11-25 18:38:30.794366+06	\N	1	Super Admin	ADMIN	\N	\N	\N
10	ADMIN	1	\N	speciality.delete	speciality	13	{"value": "audit-test"}	\N	2026-11-25 18:38:30.885758+06	2026-11-25 18:38:30.885758+06	\N	1	Super Admin	ADMIN	\N	\N	\N
11	ADMIN	1	\N	hospital.create	hospital	2	{"name": "ZZ upload check", "districtId": 1, "divisionId": 1}	\N	2026-11-28 05:29:35.536084+06	2026-11-28 05:29:35.536084+06	\N	1	Super Admin	ADMIN	\N	\N	\N
12	ADMIN	1	\N	hospital.logo	hospital	2	{"imagePath": "public/hospital/3c383f7a-fa19-4c5b-9272-db93d9ea8f00.png"}	\N	2026-11-28 05:29:35.684395+06	2026-11-28 05:29:35.684395+06	\N	1	Super Admin	ADMIN	\N	\N	\N
13	ADMIN	1	\N	hospital.delete	hospital	2	{"name": "ZZ upload check"}	\N	2026-11-28 05:29:35.818225+06	2026-11-28 05:29:35.818225+06	\N	1	Super Admin	ADMIN	\N	\N	\N
14	ADMIN	1	1	DOCTOR_UPDATE_STATUS	Doctor	1	{"fee": 0, "name": "Dr. Ayesha Rahman", "email": "ayesha@example.com", "mobile": "01811000001", "nameBN": "??. ?????? ?????", "status": "APPROVED", "bmdcCode": "BMDC-A-1001", "isActive": true, "workDays": null, "biography": null, "degreeIds": [2, 1], "isVisible": true, "workingAt": "Dhaka Medical College Hospital", "commission": null, "experience": 12, "biographyBN": null, "followupFee": 0, "hospitalIds": [], "workingAtBN": null, "presentAreaId": null, "specialityIds": [1], "bmdcExpiryDate": null, "presentAddress": null, "permanentAreaId": null, "permanentAddress": null, "presentSubAreaId": null, "presentDistrictId": null, "presentDivisionId": null, "followupCommission": 10, "permanentSubAreaId": null, "defaultFollowUpDays": 7, "permanentDistrictId": null, "permanentDivisionId": null, "consultationDurationMinutes": 15}	\N	2026-11-28 05:32:50.650549+06	2026-11-28 05:32:50.650549+06	\N	1	Super Admin	ADMIN	\N	\N	\N
15	ADMIN	1	\N	degree.create	degree	3	{"name": "MD", "value": "md", "nameBN": "এমডি"}	\N	2026-11-28 05:48:35.238808+06	2026-11-28 05:48:35.238808+06	\N	1	Super Admin	ADMIN	\N	\N	\N
16	ADMIN	1	\N	degree.create	degree	4	{"name": "MS", "value": "ms", "nameBN": "এমএস"}	\N	2026-11-28 05:48:35.255104+06	2026-11-28 05:48:35.255104+06	\N	1	Super Admin	ADMIN	\N	\N	\N
17	ADMIN	1	\N	degree.create	degree	5	{"name": "DCH", "value": "dch", "nameBN": "ডিসিএইচ"}	\N	2026-11-28 05:48:35.266116+06	2026-11-28 05:48:35.266116+06	\N	1	Super Admin	ADMIN	\N	\N	\N
18	ADMIN	1	\N	degree.create	degree	6	{"name": "DGO", "value": "dgo", "nameBN": "ডিজিও"}	\N	2026-11-28 05:48:35.28593+06	2026-11-28 05:48:35.28593+06	\N	1	Super Admin	ADMIN	\N	\N	\N
19	ADMIN	1	\N	hospital.create	hospital	3	{"name": "Green Valley General Hospital", "nameBN": "গ্রিন ভ্যালি জেনারেল হাসপাতাল", "address": "House 12, Road 5, Dhanmondi", "districtId": 1, "divisionId": 1, "description": "Sample hospital for testing."}	\N	2026-11-28 05:48:35.30845+06	2026-11-28 05:48:35.30845+06	\N	1	Super Admin	ADMIN	\N	\N	\N
20	ADMIN	1	\N	hospital.create	hospital	4	{"name": "Riverside Specialized Hospital", "nameBN": "রিভারসাইড বিশেষায়িত হাসপাতাল", "address": "45 Lake Circus, Kalabagan", "districtId": 1, "divisionId": 1, "description": "Sample hospital for testing."}	\N	2026-11-28 05:48:35.343751+06	2026-11-28 05:48:35.343751+06	\N	1	Super Admin	ADMIN	\N	\N	\N
21	ADMIN	1	\N	hospital.create	hospital	5	{"name": "Sunrise Heart Centre", "nameBN": "সানরাইজ হার্ট সেন্টার", "address": "Plot 8, Sector 7, Uttara", "districtId": 1, "divisionId": 1, "description": "Sample hospital for testing."}	\N	2026-11-28 05:48:35.366408+06	2026-11-28 05:48:35.366408+06	\N	1	Super Admin	ADMIN	\N	\N	\N
22	ADMIN	1	\N	hospital.create	hospital	6	{"name": "Port City Medical Centre", "nameBN": "পোর্ট সিটি মেডিকেল সেন্টার", "address": "210 CDA Avenue", "districtId": 14, "divisionId": 2, "description": "Sample hospital for testing."}	\N	2026-11-28 05:48:35.386625+06	2026-11-28 05:48:35.386625+06	\N	1	Super Admin	ADMIN	\N	\N	\N
23	ADMIN	1	\N	hospital.create	hospital	7	{"name": "Surma Valley Hospital", "nameBN": "সুরমা ভ্যালি হাসপাতাল", "address": "Zindabazar Main Road", "districtId": 49, "divisionId": 6, "description": "Sample hospital for testing."}	\N	2026-11-28 05:48:35.402497+06	2026-11-28 05:48:35.402497+06	\N	1	Super Admin	ADMIN	\N	\N	\N
64	ADMIN	1	\N	PATIENT_CREATE	Patient	3	{"name": "Jahid Hasan", "mobile": "01813000002", "nameBN": "জাহিদ হাসান", "doctorIds": [5, 4, 8], "districtId": 1, "divisionId": 1}	\N	2026-11-28 15:04:18.179914+06	2026-11-28 15:04:18.179914+06	\N	1	Super Admin	ADMIN	\N	\N	\N
24	ADMIN	1	\N	hospital.create	hospital	8	{"name": "North Bengal Care Hospital", "nameBN": "নর্থ বেঙ্গল কেয়ার হাসপাতাল", "address": "Greater Road, Laxmipur", "districtId": 25, "divisionId": 3, "description": "Sample hospital for testing."}	\N	2026-11-28 05:48:35.419619+06	2026-11-28 05:48:35.419619+06	\N	1	Super Admin	ADMIN	\N	\N	\N
25	ADMIN	1	\N	DOCTOR_CREATE	Doctor	2	{"fee": 1200, "name": "Dr. Tanvir Ahmed", "email": "demo.doctor1@example.com", "mobile": "01812000001", "nameBN": "ডা. তানভীর আহমেদ", "status": "APPROVED", "bmdcCode": "DEMO-0001", "workDays": [0, 1, 2, 3, 4], "degreeIds": [2, 3], "workingAt": "Sunrise Heart Centre", "experience": 15, "followupFee": 700, "hospitalIds": [5, 3], "specialityIds": [3], "presentDistrictId": 1, "presentDivisionId": 1, "defaultFollowUpDays": 7, "consultationDurationMinutes": 15}	\N	2026-11-28 05:48:35.444085+06	2026-11-28 05:48:35.444085+06	\N	1	Super Admin	ADMIN	\N	\N	\N
26	ADMIN	1	\N	DOCTOR_CREATE	Doctor	3	{"fee": 1000, "name": "Dr. Nusrat Jahan", "email": "demo.doctor2@example.com", "mobile": "01812000002", "nameBN": "ডা. নুসরাত জাহান", "status": "APPROVED", "bmdcCode": "DEMO-0002", "workDays": [0, 1, 2, 3, 4], "degreeIds": [2, 6], "workingAt": "Green Valley General Hospital", "experience": 11, "followupFee": 600, "hospitalIds": [3], "specialityIds": [4], "presentDistrictId": 1, "presentDivisionId": 1, "defaultFollowUpDays": 7, "consultationDurationMinutes": 15}	\N	2026-11-28 05:48:35.890582+06	2026-11-28 05:48:35.890582+06	\N	1	Super Admin	ADMIN	\N	\N	\N
27	ADMIN	1	\N	DOCTOR_CREATE	Doctor	4	{"fee": 800, "name": "Dr. Mahmudul Hasan", "email": "demo.doctor3@example.com", "mobile": "01812000003", "nameBN": "ডা. মাহমুদুল হাসান", "status": "APPROVED", "bmdcCode": "DEMO-0003", "workDays": [0, 1, 2, 3, 4], "degreeIds": [2, 5], "workingAt": "Riverside Specialized Hospital", "experience": 9, "followupFee": 500, "hospitalIds": [4], "specialityIds": [5], "presentDistrictId": 1, "presentDivisionId": 1, "defaultFollowUpDays": 7, "consultationDurationMinutes": 15}	\N	2026-11-28 05:48:36.292267+06	2026-11-28 05:48:36.292267+06	\N	1	Super Admin	ADMIN	\N	\N	\N
28	ADMIN	1	\N	DOCTOR_CREATE	Doctor	5	{"fee": 900, "name": "Dr. Farzana Akter", "email": "demo.doctor4@example.com", "mobile": "01812000004", "nameBN": "ডা. ফারজানা আক্তার", "status": "APPROVED", "bmdcCode": "DEMO-0004", "workDays": [0, 1, 2, 3, 4], "degreeIds": [2, 3], "workingAt": "Riverside Specialized Hospital", "experience": 8, "followupFee": 500, "hospitalIds": [4, 6], "specialityIds": [6], "presentDistrictId": 1, "presentDivisionId": 1, "defaultFollowUpDays": 7, "consultationDurationMinutes": 15}	\N	2026-11-28 05:48:36.677436+06	2026-11-28 05:48:36.677436+06	\N	1	Super Admin	ADMIN	\N	\N	\N
29	ADMIN	1	\N	DOCTOR_CREATE	Doctor	6	{"fee": 1100, "name": "Dr. Imran Chowdhury", "email": "demo.doctor5@example.com", "mobile": "01812000005", "nameBN": "ডা. ইমরান চৌধুরী", "status": "APPROVED", "bmdcCode": "DEMO-0005", "workDays": [0, 1, 2, 3, 4], "degreeIds": [2, 4], "workingAt": "Port City Medical Centre", "experience": 13, "followupFee": 700, "hospitalIds": [6], "specialityIds": [7], "presentDistrictId": 14, "presentDivisionId": 2, "defaultFollowUpDays": 7, "consultationDurationMinutes": 15}	\N	2026-11-28 05:48:37.023318+06	2026-11-28 05:48:37.023318+06	\N	1	Super Admin	ADMIN	\N	\N	\N
30	ADMIN	1	\N	DOCTOR_CREATE	Doctor	7	{"fee": 1500, "name": "Dr. Sharmin Sultana", "email": "demo.doctor6@example.com", "mobile": "01812000006", "nameBN": "ডা. শারমিন সুলতানা", "status": "APPROVED", "bmdcCode": "DEMO-0006", "workDays": [0, 1, 2, 3, 4], "degreeIds": [2, 1, 3], "workingAt": "Green Valley General Hospital", "experience": 17, "followupFee": 900, "hospitalIds": [3, 4], "specialityIds": [10], "presentDistrictId": 1, "presentDivisionId": 1, "defaultFollowUpDays": 7, "consultationDurationMinutes": 15}	\N	2026-11-28 05:48:37.349099+06	2026-11-28 05:48:37.349099+06	\N	1	Super Admin	ADMIN	\N	\N	\N
31	ADMIN	1	\N	DOCTOR_CREATE	Doctor	8	{"fee": 500, "name": "Dr. Rafiqul Islam", "email": "demo.doctor7@example.com", "mobile": "01812000007", "nameBN": "ডা. রফিকুল ইসলাম", "status": "APPROVED", "bmdcCode": "DEMO-0007", "workDays": [0, 1, 2, 3, 4], "degreeIds": [2], "workingAt": "Surma Valley Hospital", "experience": 6, "followupFee": 300, "hospitalIds": [7], "specialityIds": [1], "presentDistrictId": 49, "presentDivisionId": 6, "defaultFollowUpDays": 7, "consultationDurationMinutes": 15}	\N	2026-11-28 05:48:37.699468+06	2026-11-28 05:48:37.699468+06	\N	1	Super Admin	ADMIN	\N	\N	\N
32	ADMIN	1	\N	DOCTOR_CREATE	Doctor	9	{"fee": 700, "name": "Dr. Sadia Karim", "email": "demo.doctor8@example.com", "mobile": "01812000008", "nameBN": "ডা. সাদিয়া করিম", "status": "PENDING", "bmdcCode": "DEMO-0008", "workDays": [0, 1, 2, 3, 4], "degreeIds": [2, 4], "workingAt": "North Bengal Care Hospital", "experience": 7, "followupFee": 400, "hospitalIds": [8], "specialityIds": [8], "presentDistrictId": 25, "presentDivisionId": 3, "defaultFollowUpDays": 7, "consultationDurationMinutes": 15}	\N	2026-11-28 05:48:38.036325+06	2026-11-28 05:48:38.036325+06	\N	1	Super Admin	ADMIN	\N	\N	\N
33	ADMIN	1	\N	DOCTOR_CREATE	Doctor	10	{"fee": 1000, "name": "Dr. Kamrul Hossain", "email": "demo.doctor9@example.com", "mobile": "01812000009", "nameBN": "ডা. কামরুল হোসেন", "status": "PENDING", "bmdcCode": "DEMO-0009", "workDays": [0, 1, 2, 3, 4], "degreeIds": [2, 3], "workingAt": "Surma Valley Hospital", "experience": 10, "followupFee": 600, "hospitalIds": [7, 8], "specialityIds": [11], "presentDistrictId": 49, "presentDivisionId": 6, "defaultFollowUpDays": 7, "consultationDurationMinutes": 15}	\N	2026-11-28 05:48:38.369517+06	2026-11-28 05:48:38.369517+06	\N	1	Super Admin	ADMIN	\N	\N	\N
65	ADMIN	1	5	PATIENT_DOCTOR_LINK	Patient	3	{"doctorId": 5}	\N	2026-11-28 15:04:18.179914+06	2026-11-28 15:04:18.179914+06	\N	1	Super Admin	ADMIN	\N	\N	\N
66	ADMIN	1	4	PATIENT_DOCTOR_LINK	Patient	3	{"doctorId": 4}	\N	2026-11-28 15:04:18.179914+06	2026-11-28 15:04:18.179914+06	\N	1	Super Admin	ADMIN	\N	\N	\N
67	ADMIN	1	8	PATIENT_DOCTOR_LINK	Patient	3	{"doctorId": 8}	\N	2026-11-28 15:04:18.179914+06	2026-11-28 15:04:18.179914+06	\N	1	Super Admin	ADMIN	\N	\N	\N
79	ADMIN	1	11	PATIENT_DOCTOR_LINK	Patient	6	{"doctorId": 11}	\N	2026-11-28 15:04:18.242893+06	2026-11-28 15:04:18.242893+06	\N	1	Super Admin	ADMIN	\N	\N	\N
34	ADMIN	1	\N	DOCTOR_CREATE	Doctor	11	{"fee": 600, "name": "Dr. Anika Rahman", "email": "demo.doctor10@example.com", "mobile": "01812000010", "nameBN": "ডা. আনিকা রহমান", "status": "APPROVED", "bmdcCode": "DEMO-0010", "workDays": [0, 1, 2, 3, 4], "degreeIds": [2, 4], "workingAt": "Sunrise Heart Centre", "experience": 5, "followupFee": 350, "hospitalIds": [5], "specialityIds": [9], "presentDistrictId": 1, "presentDivisionId": 1, "defaultFollowUpDays": 7, "consultationDurationMinutes": 15}	\N	2026-11-28 05:48:38.662155+06	2026-11-28 05:48:38.662155+06	\N	1	Super Admin	ADMIN	\N	\N	\N
35	ADMIN	1	\N	DOCTOR_CREATE	Doctor	12	{"fee": 400, "name": "Dr. Shahed Alam", "email": "demo.doctor11@example.com", "mobile": "01812000011", "nameBN": "ডা. শাহেদ আলম", "status": "SUSPENDED", "bmdcCode": "DEMO-0011", "workDays": [0, 1, 2, 3, 4], "degreeIds": [2], "workingAt": null, "experience": 4, "followupFee": 250, "hospitalIds": [], "specialityIds": [1], "presentDistrictId": 1, "presentDivisionId": 1, "defaultFollowUpDays": 7, "consultationDurationMinutes": 15}	\N	2026-11-28 05:48:38.946041+06	2026-11-28 05:48:38.946041+06	\N	1	Super Admin	ADMIN	\N	\N	\N
36	ADMIN	1	2	CHAMBER_CREATE	Chamber	2	{"days": [{"isOff": false, "turns": [{"fee": 1200, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 0}, {"isOff": false, "turns": [{"fee": 1200, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 1}, {"isOff": false, "turns": [{"fee": 1200, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 2}, {"isOff": false, "turns": [{"fee": 1200, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 3}, {"isOff": false, "turns": [{"fee": 1200, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Room 201", "address": "Room 201, Sunrise Heart Centre", "doctorId": 2, "districtId": 1, "divisionId": 1, "hospitalId": 5, "chamberType": "HOSPITAL"}	\N	2026-11-28 05:50:19.369651+06	2026-11-28 05:50:19.369651+06	\N	1	Super Admin	ADMIN	\N	\N	\N
37	ADMIN	1	2	CHAMBER_CREATE	Chamber	3	{"days": [{"isOff": false, "turns": [{"fee": 1200, "endTime": "20:00", "startTime": "17:00", "maxPatients": 12}], "weekday": 0}, {"isOff": true, "turns": [], "weekday": 1}, {"isOff": false, "turns": [{"fee": 1200, "endTime": "20:00", "startTime": "17:00", "maxPatients": 12}], "weekday": 2}, {"isOff": true, "turns": [], "weekday": 3}, {"isOff": false, "turns": [{"fee": 1200, "endTime": "20:00", "startTime": "17:00", "maxPatients": 12}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Room 201", "address": "Room 201, Green Valley General Hospital", "doctorId": 2, "districtId": 1, "divisionId": 1, "hospitalId": 3, "chamberType": "HOSPITAL"}	\N	2026-11-28 05:50:19.471586+06	2026-11-28 05:50:19.471586+06	\N	1	Super Admin	ADMIN	\N	\N	\N
38	ADMIN	1	2	CHAMBER_CREATE	Chamber	4	{"days": [{"isOff": true, "turns": [], "weekday": 0}, {"isOff": false, "turns": [{"fee": 1200, "endTime": "17:00", "startTime": "15:00", "maxPatients": 8}], "weekday": 1}, {"isOff": true, "turns": [], "weekday": 2}, {"isOff": false, "turns": [{"fee": 1200, "endTime": "17:00", "startTime": "15:00", "maxPatients": 8}], "weekday": 3}, {"isOff": true, "turns": [], "weekday": 4}, {"isOff": false, "turns": [{"fee": 1200, "endTime": "17:00", "startTime": "15:00", "maxPatients": 8}], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Ahmed Private Chamber", "address": "Level 2, House 10, Main Road", "doctorId": 2, "districtId": 1, "divisionId": 1, "chamberType": "SELF"}	\N	2026-11-28 05:50:19.561461+06	2026-11-28 05:50:19.561461+06	\N	1	Super Admin	ADMIN	\N	\N	\N
39	ADMIN	1	3	CHAMBER_CREATE	Chamber	5	{"days": [{"isOff": false, "turns": [{"fee": 1000, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 0}, {"isOff": false, "turns": [{"fee": 1000, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 1}, {"isOff": false, "turns": [{"fee": 1000, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 2}, {"isOff": false, "turns": [{"fee": 1000, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 3}, {"isOff": false, "turns": [{"fee": 1000, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Room 202", "address": "Room 202, Green Valley General Hospital", "doctorId": 3, "districtId": 1, "divisionId": 1, "hospitalId": 3, "chamberType": "HOSPITAL"}	\N	2026-11-28 05:50:19.654452+06	2026-11-28 05:50:19.654452+06	\N	1	Super Admin	ADMIN	\N	\N	\N
40	ADMIN	1	4	CHAMBER_CREATE	Chamber	6	{"days": [{"isOff": false, "turns": [{"fee": 800, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 0}, {"isOff": false, "turns": [{"fee": 800, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 1}, {"isOff": false, "turns": [{"fee": 800, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 2}, {"isOff": false, "turns": [{"fee": 800, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 3}, {"isOff": false, "turns": [{"fee": 800, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Room 203", "address": "Room 203, Riverside Specialized Hospital", "doctorId": 4, "districtId": 1, "divisionId": 1, "hospitalId": 4, "chamberType": "HOSPITAL"}	\N	2026-11-28 05:50:19.714834+06	2026-11-28 05:50:19.714834+06	\N	1	Super Admin	ADMIN	\N	\N	\N
68	ADMIN	1	\N	PATIENT_CREATE	Patient	4	{"name": "Sabrina Islam", "mobile": "01813000003", "nameBN": "সাবরিনা ইসলাম", "doctorIds": [4, 3, 6], "districtId": 1, "divisionId": 1}	\N	2026-11-28 15:04:18.196452+06	2026-11-28 15:04:18.196452+06	\N	1	Super Admin	ADMIN	\N	\N	\N
69	ADMIN	1	4	PATIENT_DOCTOR_LINK	Patient	4	{"doctorId": 4}	\N	2026-11-28 15:04:18.196452+06	2026-11-28 15:04:18.196452+06	\N	1	Super Admin	ADMIN	\N	\N	\N
41	ADMIN	1	5	CHAMBER_CREATE	Chamber	7	{"days": [{"isOff": false, "turns": [{"fee": 900, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 0}, {"isOff": false, "turns": [{"fee": 900, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 1}, {"isOff": false, "turns": [{"fee": 900, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 2}, {"isOff": false, "turns": [{"fee": 900, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 3}, {"isOff": false, "turns": [{"fee": 900, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Room 204", "address": "Room 204, Riverside Specialized Hospital", "doctorId": 5, "districtId": 1, "divisionId": 1, "hospitalId": 4, "chamberType": "HOSPITAL"}	\N	2026-11-28 05:50:19.778305+06	2026-11-28 05:50:19.778305+06	\N	1	Super Admin	ADMIN	\N	\N	\N
42	ADMIN	1	5	CHAMBER_CREATE	Chamber	8	{"days": [{"isOff": false, "turns": [{"fee": 900, "endTime": "20:00", "startTime": "17:00", "maxPatients": 12}], "weekday": 0}, {"isOff": true, "turns": [], "weekday": 1}, {"isOff": false, "turns": [{"fee": 900, "endTime": "20:00", "startTime": "17:00", "maxPatients": 12}], "weekday": 2}, {"isOff": true, "turns": [], "weekday": 3}, {"isOff": false, "turns": [{"fee": 900, "endTime": "20:00", "startTime": "17:00", "maxPatients": 12}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Room 204", "address": "Room 204, Port City Medical Centre", "doctorId": 5, "districtId": 14, "divisionId": 2, "hospitalId": 6, "chamberType": "HOSPITAL"}	\N	2026-11-28 05:50:19.82208+06	2026-11-28 05:50:19.82208+06	\N	1	Super Admin	ADMIN	\N	\N	\N
43	ADMIN	1	5	CHAMBER_CREATE	Chamber	9	{"days": [{"isOff": true, "turns": [], "weekday": 0}, {"isOff": false, "turns": [{"fee": 900, "endTime": "17:00", "startTime": "15:00", "maxPatients": 8}], "weekday": 1}, {"isOff": true, "turns": [], "weekday": 2}, {"isOff": false, "turns": [{"fee": 900, "endTime": "17:00", "startTime": "15:00", "maxPatients": 8}], "weekday": 3}, {"isOff": true, "turns": [], "weekday": 4}, {"isOff": false, "turns": [{"fee": 900, "endTime": "17:00", "startTime": "15:00", "maxPatients": 8}], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Akter Private Chamber", "address": "Level 2, House 13, Main Road", "doctorId": 5, "districtId": 1, "divisionId": 1, "chamberType": "SELF"}	\N	2026-11-28 05:50:19.88176+06	2026-11-28 05:50:19.88176+06	\N	1	Super Admin	ADMIN	\N	\N	\N
44	ADMIN	1	6	CHAMBER_CREATE	Chamber	10	{"days": [{"isOff": false, "turns": [{"fee": 1100, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 0}, {"isOff": false, "turns": [{"fee": 1100, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 1}, {"isOff": false, "turns": [{"fee": 1100, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 2}, {"isOff": false, "turns": [{"fee": 1100, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 3}, {"isOff": false, "turns": [{"fee": 1100, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Room 205", "address": "Room 205, Port City Medical Centre", "doctorId": 6, "districtId": 14, "divisionId": 2, "hospitalId": 6, "chamberType": "HOSPITAL"}	\N	2026-11-28 05:50:19.937637+06	2026-11-28 05:50:19.937637+06	\N	1	Super Admin	ADMIN	\N	\N	\N
45	ADMIN	1	7	CHAMBER_CREATE	Chamber	11	{"days": [{"isOff": false, "turns": [{"fee": 1500, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 0}, {"isOff": false, "turns": [{"fee": 1500, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 1}, {"isOff": false, "turns": [{"fee": 1500, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 2}, {"isOff": false, "turns": [{"fee": 1500, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 3}, {"isOff": false, "turns": [{"fee": 1500, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Room 206", "address": "Room 206, Green Valley General Hospital", "doctorId": 7, "districtId": 1, "divisionId": 1, "hospitalId": 3, "chamberType": "HOSPITAL"}	\N	2026-11-28 05:50:20.00469+06	2026-11-28 05:50:20.00469+06	\N	1	Super Admin	ADMIN	\N	\N	\N
46	ADMIN	1	7	CHAMBER_CREATE	Chamber	12	{"days": [{"isOff": false, "turns": [{"fee": 1500, "endTime": "20:00", "startTime": "17:00", "maxPatients": 12}], "weekday": 0}, {"isOff": true, "turns": [], "weekday": 1}, {"isOff": false, "turns": [{"fee": 1500, "endTime": "20:00", "startTime": "17:00", "maxPatients": 12}], "weekday": 2}, {"isOff": true, "turns": [], "weekday": 3}, {"isOff": false, "turns": [{"fee": 1500, "endTime": "20:00", "startTime": "17:00", "maxPatients": 12}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Room 206", "address": "Room 206, Riverside Specialized Hospital", "doctorId": 7, "districtId": 1, "divisionId": 1, "hospitalId": 4, "chamberType": "HOSPITAL"}	\N	2026-11-28 05:50:20.044804+06	2026-11-28 05:50:20.044804+06	\N	1	Super Admin	ADMIN	\N	\N	\N
70	ADMIN	1	3	PATIENT_DOCTOR_LINK	Patient	4	{"doctorId": 3}	\N	2026-11-28 15:04:18.196452+06	2026-11-28 15:04:18.196452+06	\N	1	Super Admin	ADMIN	\N	\N	\N
71	ADMIN	1	6	PATIENT_DOCTOR_LINK	Patient	4	{"doctorId": 6}	\N	2026-11-28 15:04:18.196452+06	2026-11-28 15:04:18.196452+06	\N	1	Super Admin	ADMIN	\N	\N	\N
72	ADMIN	1	\N	PATIENT_CREATE	Patient	5	{"name": "Arif Mahmud", "mobile": "01813000004", "nameBN": "আরিফ মাহমুদ", "doctorIds": [3, 2, 1], "districtId": 1, "divisionId": 1}	\N	2026-11-28 15:04:18.221358+06	2026-11-28 15:04:18.221358+06	\N	1	Super Admin	ADMIN	\N	\N	\N
73	ADMIN	1	3	PATIENT_DOCTOR_LINK	Patient	5	{"doctorId": 3}	\N	2026-11-28 15:04:18.221358+06	2026-11-28 15:04:18.221358+06	\N	1	Super Admin	ADMIN	\N	\N	\N
74	ADMIN	1	2	PATIENT_DOCTOR_LINK	Patient	5	{"doctorId": 2}	\N	2026-11-28 15:04:18.221358+06	2026-11-28 15:04:18.221358+06	\N	1	Super Admin	ADMIN	\N	\N	\N
47	ADMIN	1	8	CHAMBER_CREATE	Chamber	13	{"days": [{"isOff": false, "turns": [{"fee": 500, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 0}, {"isOff": false, "turns": [{"fee": 500, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 1}, {"isOff": false, "turns": [{"fee": 500, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 2}, {"isOff": false, "turns": [{"fee": 500, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 3}, {"isOff": false, "turns": [{"fee": 500, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Room 207", "address": "Room 207, Surma Valley Hospital", "doctorId": 8, "districtId": 49, "divisionId": 6, "hospitalId": 7, "chamberType": "HOSPITAL"}	\N	2026-11-28 05:50:20.086369+06	2026-11-28 05:50:20.086369+06	\N	1	Super Admin	ADMIN	\N	\N	\N
48	ADMIN	1	8	CHAMBER_CREATE	Chamber	14	{"days": [{"isOff": true, "turns": [], "weekday": 0}, {"isOff": false, "turns": [{"fee": 500, "endTime": "17:00", "startTime": "15:00", "maxPatients": 8}], "weekday": 1}, {"isOff": true, "turns": [], "weekday": 2}, {"isOff": false, "turns": [{"fee": 500, "endTime": "17:00", "startTime": "15:00", "maxPatients": 8}], "weekday": 3}, {"isOff": true, "turns": [], "weekday": 4}, {"isOff": false, "turns": [{"fee": 500, "endTime": "17:00", "startTime": "15:00", "maxPatients": 8}], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Islam Private Chamber", "address": "Level 2, House 16, Main Road", "doctorId": 8, "districtId": 49, "divisionId": 6, "chamberType": "SELF"}	\N	2026-11-28 05:50:20.139435+06	2026-11-28 05:50:20.139435+06	\N	1	Super Admin	ADMIN	\N	\N	\N
49	ADMIN	1	9	CHAMBER_CREATE	Chamber	15	{"days": [{"isOff": false, "turns": [{"fee": 700, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 0}, {"isOff": false, "turns": [{"fee": 700, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 1}, {"isOff": false, "turns": [{"fee": 700, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 2}, {"isOff": false, "turns": [{"fee": 700, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 3}, {"isOff": false, "turns": [{"fee": 700, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Room 208", "address": "Room 208, North Bengal Care Hospital", "doctorId": 9, "districtId": 25, "divisionId": 3, "hospitalId": 8, "chamberType": "HOSPITAL"}	\N	2026-11-28 05:50:20.198202+06	2026-11-28 05:50:20.198202+06	\N	1	Super Admin	ADMIN	\N	\N	\N
50	ADMIN	1	10	CHAMBER_CREATE	Chamber	16	{"days": [{"isOff": false, "turns": [{"fee": 1000, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 0}, {"isOff": false, "turns": [{"fee": 1000, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 1}, {"isOff": false, "turns": [{"fee": 1000, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 2}, {"isOff": false, "turns": [{"fee": 1000, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 3}, {"isOff": false, "turns": [{"fee": 1000, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Room 209", "address": "Room 209, Surma Valley Hospital", "doctorId": 10, "districtId": 49, "divisionId": 6, "hospitalId": 7, "chamberType": "HOSPITAL"}	\N	2026-11-28 05:50:20.244051+06	2026-11-28 05:50:20.244051+06	\N	1	Super Admin	ADMIN	\N	\N	\N
51	ADMIN	1	10	CHAMBER_CREATE	Chamber	17	{"days": [{"isOff": false, "turns": [{"fee": 1000, "endTime": "20:00", "startTime": "17:00", "maxPatients": 12}], "weekday": 0}, {"isOff": true, "turns": [], "weekday": 1}, {"isOff": false, "turns": [{"fee": 1000, "endTime": "20:00", "startTime": "17:00", "maxPatients": 12}], "weekday": 2}, {"isOff": true, "turns": [], "weekday": 3}, {"isOff": false, "turns": [{"fee": 1000, "endTime": "20:00", "startTime": "17:00", "maxPatients": 12}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Room 209", "address": "Room 209, North Bengal Care Hospital", "doctorId": 10, "districtId": 25, "divisionId": 3, "hospitalId": 8, "chamberType": "HOSPITAL"}	\N	2026-11-28 05:50:20.281215+06	2026-11-28 05:50:20.281215+06	\N	1	Super Admin	ADMIN	\N	\N	\N
52	ADMIN	1	11	CHAMBER_CREATE	Chamber	18	{"days": [{"isOff": false, "turns": [{"fee": 600, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 0}, {"isOff": false, "turns": [{"fee": 600, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 1}, {"isOff": false, "turns": [{"fee": 600, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 2}, {"isOff": false, "turns": [{"fee": 600, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 3}, {"isOff": false, "turns": [{"fee": 600, "endTime": "12:00", "startTime": "09:00", "maxPatients": 12}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Room 210", "address": "Room 210, Sunrise Heart Centre", "doctorId": 11, "districtId": 1, "divisionId": 1, "hospitalId": 5, "chamberType": "HOSPITAL"}	\N	2026-11-28 05:50:20.322533+06	2026-11-28 05:50:20.322533+06	\N	1	Super Admin	ADMIN	\N	\N	\N
75	ADMIN	1	1	PATIENT_DOCTOR_LINK	Patient	5	{"doctorId": 1}	\N	2026-11-28 15:04:18.221358+06	2026-11-28 15:04:18.221358+06	\N	1	Super Admin	ADMIN	\N	\N	\N
76	ADMIN	1	\N	PATIENT_CREATE	Patient	6	{"name": "Nasima Begum", "mobile": "01813000005", "nameBN": "নাসিমা বেগম", "doctorIds": [2, 7, 11], "districtId": 1, "divisionId": 1}	\N	2026-11-28 15:04:18.242893+06	2026-11-28 15:04:18.242893+06	\N	1	Super Admin	ADMIN	\N	\N	\N
77	ADMIN	1	2	PATIENT_DOCTOR_LINK	Patient	6	{"doctorId": 2}	\N	2026-11-28 15:04:18.242893+06	2026-11-28 15:04:18.242893+06	\N	1	Super Admin	ADMIN	\N	\N	\N
78	ADMIN	1	7	PATIENT_DOCTOR_LINK	Patient	6	{"doctorId": 7}	\N	2026-11-28 15:04:18.242893+06	2026-11-28 15:04:18.242893+06	\N	1	Super Admin	ADMIN	\N	\N	\N
53	ADMIN	1	11	CHAMBER_CREATE	Chamber	19	{"days": [{"isOff": true, "turns": [], "weekday": 0}, {"isOff": false, "turns": [{"fee": 600, "endTime": "17:00", "startTime": "15:00", "maxPatients": 8}], "weekday": 1}, {"isOff": true, "turns": [], "weekday": 2}, {"isOff": false, "turns": [{"fee": 600, "endTime": "17:00", "startTime": "15:00", "maxPatients": 8}], "weekday": 3}, {"isOff": true, "turns": [], "weekday": 4}, {"isOff": false, "turns": [{"fee": 600, "endTime": "17:00", "startTime": "15:00", "maxPatients": 8}], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Rahman Private Chamber", "address": "Level 2, House 19, Main Road", "doctorId": 11, "districtId": 1, "divisionId": 1, "chamberType": "SELF"}	\N	2026-11-28 05:50:20.375296+06	2026-11-28 05:50:20.375296+06	\N	1	Super Admin	ADMIN	\N	\N	\N
54	ADMIN	1	12	CHAMBER_CREATE	Chamber	20	{"days": [{"isOff": false, "turns": [{"fee": 400, "endTime": "20:00", "startTime": "17:00", "maxPatients": 12}], "weekday": 0}, {"isOff": true, "turns": [], "weekday": 1}, {"isOff": false, "turns": [{"fee": 400, "endTime": "20:00", "startTime": "17:00", "maxPatients": 12}], "weekday": 2}, {"isOff": true, "turns": [], "weekday": 3}, {"isOff": false, "turns": [{"fee": 400, "endTime": "20:00", "startTime": "17:00", "maxPatients": 12}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Alam Private Chamber", "address": "Level 2, House 20, Main Road", "doctorId": 12, "districtId": 1, "divisionId": 1, "chamberType": "SELF"}	\N	2026-11-28 05:50:20.467772+06	2026-11-28 05:50:20.467772+06	\N	1	Super Admin	ADMIN	\N	\N	\N
55	ADMIN	1	2	CHAMBER_CREATE	Chamber	21	{"fee": 800, "days": [{"isOff": false, "turns": [{"endTime": "22:30", "startTime": "21:00", "maxPatients": 6}], "weekday": 0}, {"isOff": false, "turns": [{"endTime": "22:30", "startTime": "21:00", "maxPatients": 6}], "weekday": 1}, {"isOff": false, "turns": [{"endTime": "22:30", "startTime": "21:00", "maxPatients": 6}], "weekday": 2}, {"isOff": false, "turns": [{"endTime": "22:30", "startTime": "21:00", "maxPatients": 6}], "weekday": 3}, {"isOff": false, "turns": [{"endTime": "22:30", "startTime": "21:00", "maxPatients": 6}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "doctorId": 2, "chamberType": "ONLINE", "followupFee": 500}	\N	2026-11-28 15:00:19.753901+06	2026-11-28 15:00:19.753901+06	\N	1	Super Admin	ADMIN	\N	\N	\N
56	ADMIN	1	3	CHAMBER_CREATE	Chamber	22	{"fee": 700, "days": [{"isOff": false, "turns": [{"endTime": "22:00", "startTime": "20:30", "maxPatients": 6}], "weekday": 0}, {"isOff": true, "turns": [], "weekday": 1}, {"isOff": false, "turns": [{"endTime": "22:00", "startTime": "20:30", "maxPatients": 6}], "weekday": 2}, {"isOff": true, "turns": [], "weekday": 3}, {"isOff": false, "turns": [{"endTime": "22:00", "startTime": "20:30", "maxPatients": 6}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": false, "turns": [{"endTime": "22:00", "startTime": "20:30", "maxPatients": 6}], "weekday": 6}], "doctorId": 3, "chamberType": "ONLINE", "followupFee": 400}	\N	2026-11-28 15:00:19.893429+06	2026-11-28 15:00:19.893429+06	\N	1	Super Admin	ADMIN	\N	\N	\N
57	ADMIN	1	4	CHAMBER_CREATE	Chamber	23	{"fee": 500, "days": [{"isOff": true, "turns": [], "weekday": 0}, {"isOff": false, "turns": [{"endTime": "23:00", "startTime": "21:00", "maxPatients": 6}], "weekday": 1}, {"isOff": true, "turns": [], "weekday": 2}, {"isOff": false, "turns": [{"endTime": "23:00", "startTime": "21:00", "maxPatients": 6}], "weekday": 3}, {"isOff": true, "turns": [], "weekday": 4}, {"isOff": false, "turns": [{"endTime": "23:00", "startTime": "21:00", "maxPatients": 6}], "weekday": 5}, {"isOff": false, "turns": [{"endTime": "23:00", "startTime": "21:00", "maxPatients": 6}], "weekday": 6}], "doctorId": 4, "chamberType": "ONLINE", "followupFee": 300}	\N	2026-11-28 15:00:19.955502+06	2026-11-28 15:00:19.955502+06	\N	1	Super Admin	ADMIN	\N	\N	\N
58	ADMIN	1	7	CHAMBER_CREATE	Chamber	25	{"fee": 1000, "days": [{"isOff": true, "turns": [], "weekday": 0}, {"isOff": true, "turns": [], "weekday": 1}, {"isOff": true, "turns": [], "weekday": 2}, {"isOff": true, "turns": [], "weekday": 3}, {"isOff": true, "turns": [], "weekday": 4}, {"isOff": false, "turns": [{"endTime": "13:00", "startTime": "10:00", "maxPatients": 6}], "weekday": 5}, {"isOff": false, "turns": [{"endTime": "13:00", "startTime": "10:00", "maxPatients": 6}], "weekday": 6}], "doctorId": 7, "chamberType": "ONLINE", "followupFee": 600}	\N	2026-11-28 15:00:20.053411+06	2026-11-28 15:00:20.053411+06	\N	1	Super Admin	ADMIN	\N	\N	\N
59	ADMIN	1	5	CHAMBER_CREATE	Chamber	26	{"fee": 600, "days": [{"isOff": false, "turns": [{"endTime": "22:00", "startTime": "21:00", "maxPatients": 4}], "weekday": 0}, {"isOff": false, "turns": [{"endTime": "22:00", "startTime": "21:00", "maxPatients": 4}], "weekday": 1}, {"isOff": false, "turns": [{"endTime": "22:00", "startTime": "21:00", "maxPatients": 4}], "weekday": 2}, {"isOff": false, "turns": [{"endTime": "22:00", "startTime": "21:00", "maxPatients": 4}], "weekday": 3}, {"isOff": false, "turns": [{"endTime": "22:00", "startTime": "21:00", "maxPatients": 4}], "weekday": 4}, {"isOff": false, "turns": [{"endTime": "22:00", "startTime": "21:00", "maxPatients": 4}], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "doctorId": 5, "chamberType": "ONLINE", "followupFee": 350}	\N	2026-11-28 15:00:38.290236+06	2026-11-28 15:00:38.290236+06	\N	1	Super Admin	ADMIN	\N	\N	\N
60	ADMIN	1	\N	PATIENT_CREATE	Patient	2	{"name": "Rumana Haque", "mobile": "01813000001", "nameBN": "রুমানা হক", "doctorIds": [7, 5, 11], "districtId": 1, "divisionId": 1}	\N	2026-11-28 15:04:18.154345+06	2026-11-28 15:04:18.154345+06	\N	1	Super Admin	ADMIN	\N	\N	\N
61	ADMIN	1	7	PATIENT_DOCTOR_LINK	Patient	2	{"doctorId": 7}	\N	2026-11-28 15:04:18.154345+06	2026-11-28 15:04:18.154345+06	\N	1	Super Admin	ADMIN	\N	\N	\N
62	ADMIN	1	5	PATIENT_DOCTOR_LINK	Patient	2	{"doctorId": 5}	\N	2026-11-28 15:04:18.154345+06	2026-11-28 15:04:18.154345+06	\N	1	Super Admin	ADMIN	\N	\N	\N
63	ADMIN	1	11	PATIENT_DOCTOR_LINK	Patient	2	{"doctorId": 11}	\N	2026-11-28 15:04:18.154345+06	2026-11-28 15:04:18.154345+06	\N	1	Super Admin	ADMIN	\N	\N	\N
80	ADMIN	1	\N	PATIENT_CREATE	Patient	7	{"name": "Fahim Chowdhury", "mobile": "01813000006", "nameBN": "ফাহিম চৌধুরী", "doctorIds": [7, 5, 8], "districtId": 1, "divisionId": 1}	\N	2026-11-28 15:04:18.262108+06	2026-11-28 15:04:18.262108+06	\N	1	Super Admin	ADMIN	\N	\N	\N
81	ADMIN	1	7	PATIENT_DOCTOR_LINK	Patient	7	{"doctorId": 7}	\N	2026-11-28 15:04:18.262108+06	2026-11-28 15:04:18.262108+06	\N	1	Super Admin	ADMIN	\N	\N	\N
82	ADMIN	1	5	PATIENT_DOCTOR_LINK	Patient	7	{"doctorId": 5}	\N	2026-11-28 15:04:18.262108+06	2026-11-28 15:04:18.262108+06	\N	1	Super Admin	ADMIN	\N	\N	\N
83	ADMIN	1	8	PATIENT_DOCTOR_LINK	Patient	7	{"doctorId": 8}	\N	2026-11-28 15:04:18.262108+06	2026-11-28 15:04:18.262108+06	\N	1	Super Admin	ADMIN	\N	\N	\N
84	ADMIN	1	7	PATIENT_DOCTOR_LINK	Patient	1	{"doctorId": 7}	\N	2026-11-28 15:04:18.281927+06	2026-11-28 15:04:18.281927+06	\N	1	Super Admin	ADMIN	\N	\N	\N
85	ADMIN	1	5	PATIENT_DOCTOR_LINK	Patient	1	{"doctorId": 5}	\N	2026-11-28 15:04:18.29399+06	2026-11-28 15:04:18.29399+06	\N	1	Super Admin	ADMIN	\N	\N	\N
86	ADMIN	1	4	PATIENT_DOCTOR_LINK	Patient	1	{"doctorId": 4}	\N	2026-11-28 15:04:18.307594+06	2026-11-28 15:04:18.307594+06	\N	1	Super Admin	ADMIN	\N	\N	\N
87	ADMIN	1	3	PATIENT_DOCTOR_LINK	Patient	1	{"doctorId": 3}	\N	2026-11-28 15:04:18.318642+06	2026-11-28 15:04:18.318642+06	\N	1	Super Admin	ADMIN	\N	\N	\N
88	ADMIN	1	2	PATIENT_DOCTOR_LINK	Patient	1	{"doctorId": 2}	\N	2026-11-28 15:04:18.33485+06	2026-11-28 15:04:18.33485+06	\N	1	Super Admin	ADMIN	\N	\N	\N
89	ADMIN	1	12	CHAMBER_CREATE	Chamber	27	{"days": [{"isOff": false, "turns": [], "weekday": 0}, {"isOff": false, "turns": [], "weekday": 1}, {"isOff": false, "turns": [], "weekday": 2}, {"isOff": false, "turns": [], "weekday": 3}, {"isOff": false, "turns": [], "weekday": 4}, {"isOff": false, "turns": [], "weekday": 5}, {"isOff": false, "turns": [], "weekday": 6}], "name": null, "nameBN": null, "doctorId": 12, "isActive": true, "chamberType": "ONLINE", "description": null, "descriptionBN": null, "advanceBookingDays": 30}	\N	2026-11-30 23:41:39.408853+06	2026-11-30 23:41:39.408853+06	\N	1	Super Admin	ADMIN	\N	\N	\N
90	DOCTOR	2	\N	appointment.create	Appointment	2	{"date": "2026-12-02", "turnId": 87, "doctorId": 2, "chamberId": 21, "patientId": 5, "slotNumber": 1}	\N	2026-12-01 00:54:15.621859+06	2026-12-01 00:54:15.621859+06	\N	2	Dr. Tanvir Ahmed	DOCTOR	\N	\N	\N
91	DOCTOR	2	\N	appointment.status	Appointment	2	{"to": "CANCELLED", "from": "SCHEDULED", "reason": "Test booking made while building the doctor portal"}	\N	2026-12-01 00:54:35.914767+06	2026-12-01 00:54:35.914767+06	\N	2	Dr. Tanvir Ahmed	DOCTOR	\N	\N	\N
92	DOCTOR	2	2	CHAMBER_UPDATE	Chamber	21	{"fee": 800, "name": "Online consultation", "nameBN": null, "isActive": true, "hospitalId": null, "chamberType": "ONLINE", "description": null, "followupFee": 500, "descriptionBN": null, "advanceBookingDays": 30}	\N	2026-12-01 01:08:19.012639+06	2026-12-01 01:08:19.012639+06	\N	2	Dr. Tanvir Ahmed	DOCTOR	\N	\N	\N
93	DOCTOR	2	2	CHAMBER_SCHEDULE_REPLACE	Chamber	21	{"days": [{"isOff": false, "turns": [{"id": 83, "endTime": "22:30", "startTime": "21:00", "maxPatients": 6, "slotDurationMinutes": 15}], "weekday": 0}, {"isOff": false, "turns": [{"id": 84, "endTime": "22:30", "startTime": "21:00", "maxPatients": 6, "slotDurationMinutes": 15}], "weekday": 1}, {"isOff": false, "turns": [{"id": 85, "endTime": "22:30", "startTime": "21:00", "maxPatients": 6, "slotDurationMinutes": 15}], "weekday": 2}, {"isOff": false, "turns": [{"id": 86, "endTime": "22:30", "startTime": "21:00", "maxPatients": 6, "slotDurationMinutes": 15}], "weekday": 3}, {"isOff": false, "turns": [{"id": 87, "endTime": "22:30", "startTime": "21:00", "maxPatients": 6, "slotDurationMinutes": 15}], "weekday": 4}, {"isOff": true, "turns": [], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}]}	\N	2026-12-01 01:08:27.638814+06	2026-12-01 01:08:27.638814+06	\N	2	Dr. Tanvir Ahmed	DOCTOR	\N	\N	\N
94	DOCTOR	2	2	DOCTOR_OFF_DATE_CREATE	DoctorOffDate	1	{"date": "2027-03-15", "reason": "Portal test", "reasonBN": null, "cancelledAppointments": 0}	\N	2026-12-01 01:09:04.209229+06	2026-12-01 01:09:04.209229+06	\N	2	Dr. Tanvir Ahmed	DOCTOR	\N	\N	\N
95	DOCTOR	2	2	DOCTOR_OFF_DATE_DELETE	DoctorOffDate	1	{"date": "2027-03-15"}	\N	2026-12-01 01:09:23.744082+06	2026-12-01 01:09:23.744082+06	\N	2	Dr. Tanvir Ahmed	DOCTOR	\N	\N	\N
96	DOCTOR	2	2	DOCTOR_UPDATE_PROFILE	Doctor	2	{"fee": 1200, "nameBN": "ডা. তানভীর আহমেদ", "biography": null, "workingAt": "Sunrise Heart Centre", "experience": 15, "biographyBN": null, "followupFee": 700, "workingAtBN": null, "presentAreaId": null, "presentAddress": null, "permanentAreaId": null, "permanentAddress": null, "presentSubAreaId": null, "presentDistrictId": 1, "presentDivisionId": 1, "permanentSubAreaId": null, "permanentDistrictId": null, "permanentDivisionId": null, "consultationDurationMinutes": 15}	\N	2026-12-01 02:27:00.167839+06	2026-12-01 02:27:00.167839+06	\N	2	Dr. Tanvir Ahmed	DOCTOR	\N	\N	\N
97	ADMIN	1	12	PRESCRIPTION_TEMPLATE_SAVE	PrescriptionTemplate	1	\N	\N	2026-12-01 14:48:32.630985+06	2026-12-01 14:48:32.630985+06	\N	1	Super Admin	ADMIN	\N	\N	\N
98	ADMIN	1	12	PRESCRIPTION_TEMPLATE_SAVE	PrescriptionTemplate	2	\N	\N	2026-12-01 14:49:30.670655+06	2026-12-01 14:49:30.670655+06	\N	1	Super Admin	ADMIN	\N	\N	\N
99	ADMIN	1	12	PRESCRIPTION_TEMPLATE_SAVE	PrescriptionTemplate	3	\N	\N	2026-12-01 14:49:46.957558+06	2026-12-01 14:49:46.957558+06	\N	1	Super Admin	ADMIN	\N	\N	\N
100	ADMIN	1	12	PRESCRIPTION_TEMPLATE_REMOVE	Doctor	12	\N	\N	2026-12-01 14:49:52.995759+06	2026-12-01 14:49:52.995759+06	\N	1	Super Admin	ADMIN	\N	\N	\N
101	ADMIN	1	12	PRESCRIPTION_TEMPLATE_SAVE	PrescriptionTemplate	4	\N	\N	2026-12-01 15:33:00.686707+06	2026-12-01 15:33:00.686707+06	\N	1	Super Admin	ADMIN	\N	\N	\N
102	ADMIN	1	12	PRESCRIPTION_TEMPLATE_REMOVE	Doctor	12	\N	\N	2026-12-01 15:33:44.858177+06	2026-12-01 15:33:44.858177+06	\N	1	Super Admin	ADMIN	\N	\N	\N
103	ADMIN	1	\N	DOCTOR_CREATE	Doctor	13	{"fee": 800, "name": "Dr. Sample Doctor", "email": null, "mobile": "01300000001", "status": "APPROVED", "degreeIds": [2], "followupFee": 500, "specialityIds": [2], "consultationDurationMinutes": 15}	\N	2026-12-01 23:01:29.08162+06	2026-12-01 23:01:29.08162+06	\N	1	Super Admin	ADMIN	\N	\N	\N
128	ADMIN	1	13	CHAMBER_UPDATE	Chamber	28	{"fee": 800, "name": "Sample Chamber", "nameBN": null, "address": "House 1, Sample Road", "feeRules": [{"fee": 500, "kind": "CONSULTATION", "withinUnit": "MONTH", "withinValue": 1}, {"fee": 200, "kind": "REPORT", "withinUnit": "DAY", "withinValue": 7}], "isActive": true, "addressBN": null, "districtId": 1, "divisionId": 1, "hospitalId": null, "chamberType": "SELF", "description": null, "descriptionBN": null, "chargesReportFee": true, "advanceBookingDays": 30}	\N	2026-12-02 23:26:31.120218+06	2026-12-02 23:26:31.120218+06	\N	1	Super Admin	ADMIN	\N	\N	\N
129	ADMIN	1	13	CHAMBER_UPDATE	Chamber	28	{"fee": 800, "name": "Sample Chamber", "nameBN": null, "address": "House 1, Sample Road", "feeRules": [{"fee": 500, "kind": "CONSULTATION", "withinUnit": "MONTH", "withinValue": 1}], "isActive": true, "addressBN": null, "districtId": 1, "divisionId": 1, "hospitalId": null, "chamberType": "SELF", "description": null, "descriptionBN": null, "chargesReportFee": false, "advanceBookingDays": 30}	\N	2026-12-02 23:26:43.37312+06	2026-12-02 23:26:43.37312+06	\N	1	Super Admin	ADMIN	\N	\N	\N
104	DOCTOR	13	13	CHAMBER_CREATE	Chamber	28	{"fee": 800, "days": [{"isOff": false, "turns": [{"endTime": "13:00", "startTime": "10:00", "maxPatients": 12}, {"endTime": "21:00", "startTime": "17:00", "maxPatients": 16}], "weekday": 0}, {"isOff": false, "turns": [{"endTime": "13:00", "startTime": "10:00", "maxPatients": 12}, {"endTime": "21:00", "startTime": "17:00", "maxPatients": 16}], "weekday": 1}, {"isOff": false, "turns": [{"endTime": "13:00", "startTime": "10:00", "maxPatients": 12}, {"endTime": "21:00", "startTime": "17:00", "maxPatients": 16}], "weekday": 2}, {"isOff": false, "turns": [{"endTime": "13:00", "startTime": "10:00", "maxPatients": 12}, {"endTime": "21:00", "startTime": "17:00", "maxPatients": 16}], "weekday": 3}, {"isOff": false, "turns": [{"endTime": "13:00", "startTime": "10:00", "maxPatients": 12}, {"endTime": "21:00", "startTime": "17:00", "maxPatients": 16}], "weekday": 4}, {"isOff": false, "turns": [{"endTime": "13:00", "startTime": "10:00", "maxPatients": 12}, {"endTime": "21:00", "startTime": "17:00", "maxPatients": 16}], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "name": "Sample Chamber", "address": "House 1, Sample Road", "doctorId": 13, "districtId": 1, "divisionId": 1, "chamberType": "SELF", "followupFee": 500}	\N	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
105	DOCTOR	13	13	CHAMBER_CREATE	Chamber	29	{"fee": 600, "days": [{"isOff": false, "turns": [{"endTime": "23:00", "startTime": "22:00", "maxPatients": 4}], "weekday": 0}, {"isOff": false, "turns": [{"endTime": "23:00", "startTime": "22:00", "maxPatients": 4}], "weekday": 1}, {"isOff": false, "turns": [{"endTime": "23:00", "startTime": "22:00", "maxPatients": 4}], "weekday": 2}, {"isOff": false, "turns": [{"endTime": "23:00", "startTime": "22:00", "maxPatients": 4}], "weekday": 3}, {"isOff": false, "turns": [{"endTime": "23:00", "startTime": "22:00", "maxPatients": 4}], "weekday": 4}, {"isOff": false, "turns": [{"endTime": "23:00", "startTime": "22:00", "maxPatients": 4}], "weekday": 5}, {"isOff": true, "turns": [], "weekday": 6}], "doctorId": 13, "chamberType": "ONLINE", "followupFee": 400}	\N	2026-12-01 23:01:44.649917+06	2026-12-01 23:01:44.649917+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
106	ADMIN	1	\N	PATIENT_CREATE	Patient	8	{"name": "Sample Patient Karim", "mobile": "01300000010", "doctorIds": [13], "districtId": 1, "divisionId": 1}	\N	2026-12-01 23:01:44.674617+06	2026-12-01 23:01:44.674617+06	\N	1	Super Admin	ADMIN	\N	\N	\N
107	ADMIN	1	13	PATIENT_DOCTOR_LINK	Patient	8	{"doctorId": 13}	\N	2026-12-01 23:01:44.674617+06	2026-12-01 23:01:44.674617+06	\N	1	Super Admin	ADMIN	\N	\N	\N
108	ADMIN	1	\N	PATIENT_CREATE	Patient	9	{"name": "Sample Patient Nasima", "mobile": "01300000011", "doctorIds": [13], "districtId": 1, "divisionId": 1}	\N	2026-12-01 23:01:44.698858+06	2026-12-01 23:01:44.698858+06	\N	1	Super Admin	ADMIN	\N	\N	\N
109	ADMIN	1	13	PATIENT_DOCTOR_LINK	Patient	9	{"doctorId": 13}	\N	2026-12-01 23:01:44.698858+06	2026-12-01 23:01:44.698858+06	\N	1	Super Admin	ADMIN	\N	\N	\N
110	ADMIN	1	\N	PATIENT_CREATE	Patient	10	{"name": "Sample Patient Rafiq", "mobile": "01300000012", "doctorIds": [13], "districtId": 1, "divisionId": 1}	\N	2026-12-01 23:01:44.711984+06	2026-12-01 23:01:44.711984+06	\N	1	Super Admin	ADMIN	\N	\N	\N
111	ADMIN	1	13	PATIENT_DOCTOR_LINK	Patient	10	{"doctorId": 13}	\N	2026-12-01 23:01:44.711984+06	2026-12-01 23:01:44.711984+06	\N	1	Super Admin	ADMIN	\N	\N	\N
112	ADMIN	1	\N	PATIENT_CREATE	Patient	11	{"name": "Sample Patient Shirin", "mobile": "01300000013", "doctorIds": [13], "districtId": 1, "divisionId": 1}	\N	2026-12-01 23:01:44.724425+06	2026-12-01 23:01:44.724425+06	\N	1	Super Admin	ADMIN	\N	\N	\N
113	ADMIN	1	13	PATIENT_DOCTOR_LINK	Patient	11	{"doctorId": 13}	\N	2026-12-01 23:01:44.724425+06	2026-12-01 23:01:44.724425+06	\N	1	Super Admin	ADMIN	\N	\N	\N
114	ADMIN	1	\N	PATIENT_CREATE	Patient	12	{"name": "Sample Patient Tanvir", "mobile": "01300000014", "doctorIds": [13], "districtId": 1, "divisionId": 1}	\N	2026-12-01 23:01:44.738254+06	2026-12-01 23:01:44.738254+06	\N	1	Super Admin	ADMIN	\N	\N	\N
115	ADMIN	1	13	PATIENT_DOCTOR_LINK	Patient	12	{"doctorId": 13}	\N	2026-12-01 23:01:44.738254+06	2026-12-01 23:01:44.738254+06	\N	1	Super Admin	ADMIN	\N	\N	\N
116	ADMIN	1	\N	PATIENT_CREATE	Patient	13	{"name": "Sample Patient Mou", "mobile": "01300000015", "doctorIds": [13], "districtId": 1, "divisionId": 1}	\N	2026-12-01 23:01:44.75601+06	2026-12-01 23:01:44.75601+06	\N	1	Super Admin	ADMIN	\N	\N	\N
117	ADMIN	1	13	PATIENT_DOCTOR_LINK	Patient	13	{"doctorId": 13}	\N	2026-12-01 23:01:44.75601+06	2026-12-01 23:01:44.75601+06	\N	1	Super Admin	ADMIN	\N	\N	\N
118	DOCTOR	13	\N	appointment.create	Appointment	3	{"date": "2026-12-02", "turnId": 113, "doctorId": 13, "chamberId": 28, "patientId": 8, "slotNumber": 1}	\N	2026-12-01 23:01:44.773722+06	2026-12-01 23:01:44.773722+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
119	DOCTOR	13	\N	appointment.create	Appointment	4	{"date": "2026-12-02", "turnId": 113, "doctorId": 13, "chamberId": 28, "patientId": 9, "slotNumber": 2}	\N	2026-12-01 23:01:44.849544+06	2026-12-01 23:01:44.849544+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
120	DOCTOR	13	\N	appointment.create	Appointment	5	{"date": "2026-12-02", "turnId": 113, "doctorId": 13, "chamberId": 28, "patientId": 10, "slotNumber": 3}	\N	2026-12-01 23:01:44.90153+06	2026-12-01 23:01:44.90153+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
121	DOCTOR	13	\N	appointment.create	Appointment	6	{"date": "2026-12-02", "turnId": 113, "doctorId": 13, "chamberId": 28, "patientId": 11, "slotNumber": 4}	\N	2026-12-01 23:01:44.925398+06	2026-12-01 23:01:44.925398+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
122	DOCTOR	13	\N	appointment.create	Appointment	7	{"date": "2026-12-02", "turnId": 113, "doctorId": 13, "chamberId": 28, "patientId": 12, "slotNumber": 1}	\N	2026-12-01 23:01:45.018303+06	2026-12-01 23:01:45.018303+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
123	DOCTOR	13	\N	appointment.create	Appointment	8	{"date": "2026-12-03", "turnId": 115, "doctorId": 13, "chamberId": 28, "patientId": 13, "slotNumber": 1}	\N	2026-12-01 23:01:45.040834+06	2026-12-01 23:01:45.040834+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
124	DOCTOR	13	\N	appointment.create	Appointment	9	{"date": "2026-12-08", "turnId": 111, "doctorId": 13, "chamberId": 28, "patientId": 8, "slotNumber": 1}	\N	2026-12-01 23:01:45.058071+06	2026-12-01 23:01:45.058071+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
125	DOCTOR	13	13	DOCTOR_STAFF_CREATE	DoctorStaff	2	{"name": "Sample Assistant", "email": null, "mobile": "01300000002", "nameBN": null, "doctorId": 13}	\N	2026-12-01 23:01:45.075929+06	2026-12-01 23:01:45.075929+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
126	DOCTOR	13	\N	appointment.status	Appointment	3	{"to": "COMPLETED", "from": "SCHEDULED", "reason": null}	\N	2026-12-01 23:06:24.448291+06	2026-12-01 23:06:24.448291+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
127	DOCTOR	13	\N	PRESCRIPTION_COMPLETE	Diagnosis	1	\N	\N	2026-12-01 23:06:24.448291+06	2026-12-01 23:06:24.448291+06	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
130	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Claude/18.35363.2 Chrome/156.0.8078.129 Safari/537.36 MSIX"}	::1	2026-12-07 21:01:34.450866+06	2026-12-07 21:01:34.450866+06	\N	1	Super Admin	ADMIN	\N	\N	\N
131	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"}	::1	2026-12-07 21:13:19.839944+06	2026-12-07 21:13:19.839944+06	\N	1	Super Admin	ADMIN	\N	\N	\N
132	DOCTOR	2	\N	auth.login	Account	5	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"}	::1	2026-12-07 21:19:14.691607+06	2026-12-07 21:19:14.691607+06	\N	2	Dr. Tanvir Ahmed	DOCTOR	\N	\N	\N
133	PATIENT	1	\N	auth.login	Account	4	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Claude/18.35363.2 Chrome/156.0.8078.129 Safari/537.36 MSIX"}	::1	2026-12-07 21:29:52.408079+06	2026-12-07 21:29:52.408079+06	\N	1	Karim Hossain	PATIENT	\N	\N	\N
134	PATIENT	1	\N	appointment.create	Appointment	10	{"fee": 600, "date": "2026-12-08", "turnId": 3, "category": "NEW", "doctorId": 1, "chamberId": 1, "patientId": 1, "visitKind": "CONSULTATION", "slotNumber": 1, "reportSerial": false, "feeWindowUnit": null, "feeWindowValue": null, "referenceAppointmentId": null}	::1	2026-12-07 21:30:35.244978+06	2026-12-07 21:30:35.244978+06	\N	1	Karim Hossain	PATIENT	\N	\N	\N
135	PATIENT	1	\N	appointment.status	Appointment	10	{"to": "CANCELLED", "from": "PENDING", "reason": null}	::1	2026-12-07 21:30:55.205084+06	2026-12-07 21:30:55.205084+06	\N	1	Karim Hossain	PATIENT	\N	\N	\N
136	PATIENT	1	\N	auth.logout	Account	4	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Claude/18.35363.2 Chrome/156.0.8078.129 Safari/537.36 MSIX"}	::1	2026-12-07 21:31:04.784377+06	2026-12-07 21:31:04.784377+06	\N	1	Karim Hossain	PATIENT	\N	\N	\N
137	DOCTOR	1	\N	auth.login_failed	Account	2	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"}	::1	2026-12-08 17:13:00.293875+06	2026-12-08 17:13:00.293875+06	\N	1	Dr. Ayesha Rahman	DOCTOR	\N	\N	\N
138	DOCTOR	2	\N	auth.login	Account	5	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"}	::1	2026-12-08 17:14:27.604203+06	2026-12-08 17:14:27.604203+06	\N	2	Dr. Tanvir Ahmed	DOCTOR	\N	\N	\N
139	DOCTOR	1	\N	auth.login_failed	Account	2	{"userAgent": "curl/8.17.0"}	::1	2026-12-08 18:09:21.433442+06	2026-12-08 18:09:21.433442+06	\N	1	Dr. Ayesha Rahman	DOCTOR	\N	\N	\N
140	DOCTOR	1	\N	auth.login_failed	Account	2	{"userAgent": "curl/8.17.0"}	::1	2026-12-08 18:09:21.76858+06	2026-12-08 18:09:21.76858+06	\N	1	Dr. Ayesha Rahman	DOCTOR	\N	\N	\N
141	DOCTOR	1	\N	auth.login	Account	2	{"userAgent": "curl/8.17.0"}	::1	2026-12-08 18:09:22.139268+06	2026-12-08 18:09:22.139268+06	\N	1	Dr. Ayesha Rahman	DOCTOR	\N	\N	\N
142	DOCTOR	1	\N	auth.login_failed	Account	2	{"userAgent": "curl/8.17.0"}	::1	2026-12-08 18:09:22.488185+06	2026-12-08 18:09:22.488185+06	\N	1	Dr. Ayesha Rahman	DOCTOR	\N	\N	\N
143	DOCTOR	1	\N	auth.login_failed	Account	2	{"userAgent": "curl/8.17.0"}	::1	2026-12-08 18:09:22.850129+06	2026-12-08 18:09:22.850129+06	\N	1	Dr. Ayesha Rahman	DOCTOR	\N	\N	\N
144	DOCTOR	1	\N	auth.login	Account	2	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Claude/18.35363.2 Chrome/156.0.8078.129 Safari/537.36 MSIX"}	::1	2026-12-08 18:09:41.620366+06	2026-12-08 18:09:41.620366+06	\N	1	Dr. Ayesha Rahman	DOCTOR	\N	\N	\N
145	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"}	::1	2026-12-08 23:57:25.176319+06	2026-12-08 23:57:25.176319+06	\N	1	Super Admin	ADMIN	\N	\N	\N
146	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "node"}	::1	2026-12-09 00:07:59.961601+06	2026-12-09 00:07:59.961601+06	\N	1	Super Admin	ADMIN	\N	\N	\N
147	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "node"}	::1	2026-12-09 00:08:02.430701+06	2026-12-09 00:08:02.430701+06	\N	1	Super Admin	ADMIN	\N	\N	\N
148	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "node"}	::1	2026-12-09 00:08:08.365873+06	2026-12-09 00:08:08.365873+06	\N	1	Super Admin	ADMIN	\N	\N	\N
149	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "node"}	::1	2026-12-09 00:08:18.784584+06	2026-12-09 00:08:18.784584+06	\N	1	Super Admin	ADMIN	\N	\N	\N
150	ADMIN	1	\N	DOCTOR_CREATE	Doctor	14	{"fee": 500, "name": "Dr. Call Demo", "email": null, "mobile": "01811000900", "status": "APPROVED"}	::1	2026-12-09 00:08:18.800728+06	2026-12-09 00:08:18.800728+06	\N	1	Super Admin	ADMIN	\N	\N	\N
151	ADMIN	1	14	CHAMBER_CREATE	Chamber	31	{"days": [{"isOff": false, "turns": [{"endTime": "23:50", "startTime": "00:00", "maxPatients": 143, "slotDurationMinutes": 10}], "weekday": 0}, {"isOff": false, "turns": [{"endTime": "23:50", "startTime": "00:00", "maxPatients": 143, "slotDurationMinutes": 10}], "weekday": 1}, {"isOff": false, "turns": [{"endTime": "23:50", "startTime": "00:00", "maxPatients": 143, "slotDurationMinutes": 10}], "weekday": 2}, {"isOff": false, "turns": [{"endTime": "23:50", "startTime": "00:00", "maxPatients": 143, "slotDurationMinutes": 10}], "weekday": 3}, {"isOff": false, "turns": [{"endTime": "23:50", "startTime": "00:00", "maxPatients": 143, "slotDurationMinutes": 10}], "weekday": 4}, {"isOff": false, "turns": [{"endTime": "23:50", "startTime": "00:00", "maxPatients": 143, "slotDurationMinutes": 10}], "weekday": 5}, {"isOff": false, "turns": [{"endTime": "23:50", "startTime": "00:00", "maxPatients": 143, "slotDurationMinutes": 10}], "weekday": 6}], "doctorId": 14, "chamberType": "ONLINE"}	::1	2026-12-09 00:08:19.201758+06	2026-12-09 00:08:19.201758+06	\N	1	Super Admin	ADMIN	\N	\N	\N
152	ADMIN	1	\N	PATIENT_CREATE	Patient	14	{"name": "Demo Patient", "mobile": "01911000900", "doctorIds": [14], "districtId": 44, "divisionId": 5}	::1	2026-12-09 00:08:19.313047+06	2026-12-09 00:08:19.313047+06	\N	1	Super Admin	ADMIN	\N	\N	\N
153	ADMIN	1	14	PATIENT_DOCTOR_LINK	Patient	14	{"doctorId": 14}	::1	2026-12-09 00:08:19.313047+06	2026-12-09 00:08:19.313047+06	\N	1	Super Admin	ADMIN	\N	\N	\N
154	ADMIN	1	14	appointment.create	Appointment	11	{"fee": 500, "date": "2026-12-11", "turnId": 135, "category": "NEW", "doctorId": 14, "chamberId": 31, "patientId": 14, "visitKind": "CONSULTATION", "slotNumber": 1, "reportSerial": false, "feeWindowUnit": null, "feeWindowValue": null, "referenceAppointmentId": null}	::1	2026-12-09 00:08:19.354282+06	2026-12-09 00:08:19.354282+06	\N	1	Super Admin	ADMIN	\N	\N	\N
155	ADMIN	1	14	appointment.status	Appointment	11	{"to": "IN_PROGRESS", "from": "CONFIRMED", "reason": null}	::1	2026-12-09 00:08:19.4008+06	2026-12-09 00:08:19.4008+06	\N	1	Super Admin	ADMIN	\N	\N	\N
156	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "node"}	::1	2026-12-09 00:08:24.303095+06	2026-12-09 00:08:24.303095+06	\N	1	Super Admin	ADMIN	\N	\N	\N
157	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "node"}	::1	2026-12-09 00:08:24.700133+06	2026-12-09 00:08:24.700133+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
158	DOCTOR	2	\N	auth.logout	Account	5	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"}	::1	2026-12-09 00:12:21.738407+06	2026-12-09 00:12:21.738407+06	\N	2	Dr. Tanvir Ahmed	DOCTOR	\N	\N	\N
159	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"}	::1	2026-12-09 00:12:50.445164+06	2026-12-09 00:12:50.445164+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
160	DOCTOR	14	\N	appointment.create	Appointment	12	{"fee": 500, "date": "2026-12-09", "turnId": 133, "category": "NEW", "doctorId": 14, "chamberId": 31, "patientId": 14, "visitKind": "CONSULTATION", "slotNumber": 3, "reportSerial": false, "feeWindowUnit": null, "feeWindowValue": null, "referenceAppointmentId": null}	::1	2026-12-09 00:13:29.291605+06	2026-12-09 00:13:29.291605+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
161	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "node"}	::1	2026-12-09 00:30:29.096627+06	2026-12-09 00:30:29.096627+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
162	DOCTOR	14	14	CHAMBER_UPDATE	Chamber	31	{"fee": 550, "description": "hello"}	::1	2026-12-09 00:30:29.14524+06	2026-12-09 00:30:29.14524+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
163	DOCTOR	14	\N	DOCTOR_PASSWORD_CHANGE	Doctor	14	\N	::1	2026-12-09 00:30:29.865268+06	2026-12-09 00:30:29.865268+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
164	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "node"}	::1	2026-12-09 00:30:30.075795+06	2026-12-09 00:30:30.075795+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
165	DOCTOR	14	\N	DOCTOR_PASSWORD_CHANGE	Doctor	14	\N	::1	2026-12-09 00:30:30.483699+06	2026-12-09 00:30:30.483699+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
166	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "node"}	::1	2026-12-09 00:30:30.692298+06	2026-12-09 00:30:30.692298+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
167	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "node"}	::1	2026-12-09 00:30:30.90534+06	2026-12-09 00:30:30.90534+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
168	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "node"}	::1	2026-12-09 00:30:54.563383+06	2026-12-09 00:30:54.563383+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
169	DOCTOR	14	14	CHAMBER_UPDATE	Chamber	31	{"fee": 500, "description": null}	::1	2026-12-09 00:30:54.60962+06	2026-12-09 00:30:54.60962+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
170	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "node"}	::1	2026-12-09 00:30:58.095842+06	2026-12-09 00:30:58.095842+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
171	DOCTOR	14	14	CHAMBER_UPDATE	Chamber	31	{"fee": 450, "description": null}	::1	2026-12-09 00:30:58.115086+06	2026-12-09 00:30:58.115086+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
172	PATIENT	14	\N	auth.login	Account	31	{"userAgent": "Dart/3.13 (dart:io)"}	::ffff:192.168.0.101	2026-12-09 00:39:17.211254+06	2026-12-09 00:39:17.211254+06	\N	14	Demo Patient	PATIENT	\N	\N	\N
173	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"}	::1	2026-12-09 00:42:23.614292+06	2026-12-09 00:42:23.614292+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
174	DOCTOR	14	\N	appointment.status	Appointment	11	{"to": "COMPLETED", "from": "IN_PROGRESS", "reason": null}	::1	2026-12-09 00:45:09.005306+06	2026-12-09 00:45:09.005306+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
175	DOCTOR	14	\N	PRESCRIPTION_COMPLETE	Diagnosis	3	\N	::1	2026-12-09 00:46:43.271601+06	2026-12-09 00:46:43.271601+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
176	DOCTOR	1	1	CHAMBER_UPDATE	Chamber	1	{"fee": 650, "name": "Medicine OPD", "nameBN": "??????? ?????", "address": "Room 204, DMC Hospital", "feeRules": [], "isActive": true, "addressBN": null, "districtId": 1, "divisionId": 1, "hospitalId": 1, "chamberType": "HOSPITAL", "description": null, "descriptionBN": null, "chargesReportFee": false, "reportSerialMode": "SHARED", "advanceBookingDays": 30}	::1	2026-12-09 00:47:26.475456+06	2026-12-09 00:47:26.475456+06	\N	1	Dr. Ayesha Rahman	DOCTOR	\N	\N	\N
177	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "node"}	::1	2026-12-09 00:47:51.684324+06	2026-12-09 00:47:51.684324+06	\N	1	Super Admin	ADMIN	\N	\N	\N
178	ADMIN	1	1	CHAMBER_UPDATE	Chamber	1	{"fee": 600}	::1	2026-12-09 00:47:51.695983+06	2026-12-09 00:47:51.695983+06	\N	1	Super Admin	ADMIN	\N	\N	\N
179	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "node"}	::1	2026-12-09 00:47:51.972483+06	2026-12-09 00:47:51.972483+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
180	DOCTOR	14	14	CHAMBER_UPDATE	Chamber	31	{"fee": 500, "description": null}	::1	2026-12-09 00:47:51.986112+06	2026-12-09 00:47:51.986112+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
181	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "curl/8.17.0"}	::1	2026-12-10 00:52:05.350353+06	2026-12-10 00:52:05.350353+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
182	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"}	::1	2026-12-10 00:52:31.122171+06	2026-12-10 00:52:31.122171+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
183	DOCTOR	14	\N	appointment.create	Appointment	13	{"fee": 500, "date": "2026-12-13", "turnId": 130, "category": "NEW", "doctorId": 14, "chamberId": 31, "patientId": 14, "visitKind": "CONSULTATION", "slotNumber": 1, "reportSerial": false, "feeWindowUnit": null, "feeWindowValue": null, "referenceAppointmentId": null}	::1	2026-12-10 00:53:11.542448+06	2026-12-10 00:53:11.542448+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
184	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Claude/18.57950.0 Chrome/156.0.8078.129 Safari/537.36 MSIX"}	::1	2026-12-10 00:57:02.348765+06	2026-12-10 00:57:02.348765+06	\N	1	Super Admin	ADMIN	\N	\N	\N
185	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Claude/18.57950.0 Chrome/156.0.8078.129 Safari/537.36 MSIX"}	::1	2026-12-10 01:11:35.983815+06	2026-12-10 01:11:35.983815+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
186	DOCTOR	14	\N	appointment.create	Appointment	14	{"fee": 500, "date": "2026-12-10", "turnId": 134, "category": "NEW", "doctorId": 14, "chamberId": 31, "patientId": 14, "visitKind": "CONSULTATION", "slotNumber": 10, "reportSerial": false, "feeWindowUnit": null, "feeWindowValue": null, "referenceAppointmentId": null}	::1	2026-12-10 01:28:42.718714+06	2026-12-10 01:28:42.718714+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
187	DOCTOR	14	\N	appointment.status	Appointment	14	{"to": "IN_PROGRESS", "from": "CONFIRMED", "reason": null}	::1	2026-12-10 01:28:51.699061+06	2026-12-10 01:28:51.699061+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
188	DOCTOR	14	\N	appointment.status	Appointment	14	{"to": "COMPLETED", "from": "IN_PROGRESS", "reason": null}	::1	2026-12-10 01:28:56.428434+06	2026-12-10 01:28:56.428434+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
189	ADMIN	1	\N	payment-gateway.create	payment_gateway	1	{"name": "bKash", "slug": "bkash", "isActive": true, "description": null}	::1	2026-12-10 01:40:05.003406+06	2026-12-10 01:40:05.003406+06	\N	1	Super Admin	ADMIN	\N	\N	\N
190	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "node"}	::1	2026-12-10 20:12:18.150273+06	2026-12-10 20:12:18.150273+06	\N	1	Super Admin	ADMIN	\N	\N	\N
191	ADMIN	1	\N	admin_user.create	admin_user	2	{"role": "ADMIN", "email": "support.test@example.com", "mobile": "01712340099", "lastName": "Support", "firstName": "Test"}	::1	2026-12-10 20:12:18.186919+06	2026-12-10 20:12:18.186919+06	\N	1	Super Admin	ADMIN	\N	\N	\N
192	ADMIN	2	\N	auth.login	Account	32	{"userAgent": "node"}	::1	2026-12-10 20:12:18.611825+06	2026-12-10 20:12:18.611825+06	\N	2	Test Support	ADMIN	\N	\N	\N
193	ADMIN	2	\N	auth.password_changed	Account	32	\N	::1	2026-12-10 20:12:19.335223+06	2026-12-10 20:12:19.335223+06	\N	2	Test Support	ADMIN	\N	\N	\N
194	ADMIN	2	\N	auth.login	Account	32	{"userAgent": "node"}	::1	2026-12-10 20:12:19.5447+06	2026-12-10 20:12:19.5447+06	\N	2	Test Support	ADMIN	\N	\N	\N
195	ADMIN	1	\N	admin_user.update	admin_user	2	{"isActive": false}	::1	2026-12-10 20:12:19.550222+06	2026-12-10 20:12:19.550222+06	\N	1	Super Admin	ADMIN	\N	\N	\N
197	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "node"}	::1	2026-12-10 20:12:42.545744+06	2026-12-10 20:12:42.545744+06	\N	1	Super Admin	ADMIN	\N	\N	\N
199	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "node"}	::1	2026-12-10 20:13:36.874818+06	2026-12-10 20:13:36.874818+06	\N	1	Super Admin	ADMIN	\N	\N	\N
201	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "node"}	::1	2026-12-10 20:14:45.87595+06	2026-12-10 20:14:45.87595+06	\N	1	Super Admin	ADMIN	\N	\N	\N
206	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Claude/18.57950.2 Chrome/156.0.8078.129 Safari/537.36 MSIX"}	::1	2026-12-10 20:51:37.395493+06	2026-12-10 20:51:37.395493+06	\N	1	Super Admin	ADMIN	\N	\N	\N
207	ADMIN	1	\N	admin_user.delete	admin_user	2	\N	::1	2026-12-10 20:52:16.526342+06	2026-12-10 20:52:16.526342+06	\N	1	Super Admin	ADMIN	\N	\N	\N
208	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "node"}	::1	2026-12-10 21:00:35.115757+06	2026-12-10 21:00:35.115757+06	\N	1	Super Admin	ADMIN	\N	\N	\N
209	PATIENT	14	\N	auth.login	Account	31	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Claude/18.57950.2 Chrome/156.0.8078.129 Safari/537.36 MSIX"}	::1	2026-12-10 21:08:08.070103+06	2026-12-10 21:08:08.070103+06	\N	14	Demo Patient	PATIENT	\N	\N	\N
210	PATIENT	14	\N	appointment.create	Appointment	15	{"fee": 500, "date": "2026-12-20", "turnId": 130, "category": "NEW", "doctorId": 14, "chamberId": 31, "patientId": 14, "visitKind": "CONSULTATION", "slotNumber": 1, "reportSerial": false, "feeWindowUnit": null, "feeWindowValue": null, "referenceAppointmentId": null}	::1	2026-12-10 21:08:18.744856+06	2026-12-10 21:08:18.744856+06	\N	14	Demo Patient	PATIENT	\N	\N	\N
211	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Claude/18.57950.2 Chrome/156.0.8078.129 Safari/537.36 MSIX"}	::1	2026-12-10 21:29:42.347686+06	2026-12-10 21:29:42.347686+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
212	DOCTOR	14	14	CHAMBER_UPDATE	Chamber	31	{"fee": 500, "name": "Online consultation", "nameBN": null, "feeRules": [], "isActive": true, "hospitalId": null, "chamberType": "ONLINE", "description": null, "paymentMode": "CASH_ONLY", "descriptionBN": null, "chargesReportFee": false, "reportSerialMode": "SHARED", "advanceBookingDays": 30}	::1	2026-12-10 21:30:45.408117+06	2026-12-10 21:30:45.408117+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
213	DOCTOR	14	14	CHAMBER_UPDATE	Chamber	31	{"fee": 500, "name": "Online consultation", "nameBN": null, "feeRules": [], "isActive": true, "hospitalId": null, "chamberType": "ONLINE", "description": null, "paymentMode": "CASH_OR_ADVANCE", "descriptionBN": null, "chargesReportFee": false, "reportSerialMode": "SHARED", "advanceBookingDays": 30}	::1	2026-12-10 21:30:53.640457+06	2026-12-10 21:30:53.640457+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
214	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"}	::1	2026-12-11 14:56:47.34238+06	2026-12-11 14:56:47.34238+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
215	DOCTOR	14	\N	appointment.create	Appointment	16	{"fee": 500, "date": "2026-12-11", "turnId": 135, "category": "NEW", "doctorId": 14, "chamberId": 31, "patientId": 14, "visitKind": "CONSULTATION", "slotNumber": 91, "reportSerial": false, "feeWindowUnit": null, "feeWindowValue": null, "referenceAppointmentId": null}	::1	2026-12-11 14:58:55.432647+06	2026-12-11 14:58:55.432647+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
216	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Claude/19.9903.0 Chrome/156.0.8078.129 Safari/537.36 MSIX"}	::1	2026-12-11 14:59:27.60609+06	2026-12-11 14:59:27.60609+06	\N	1	Super Admin	ADMIN	\N	\N	\N
217	PATIENT	14	\N	auth.login	Account	31	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Claude/19.9903.0 Chrome/156.0.8078.129 Safari/537.36 MSIX"}	::1	2026-12-11 15:11:26.568969+06	2026-12-11 15:11:26.568969+06	\N	14	Demo Patient	PATIENT	\N	\N	\N
218	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "node"}	::1	2026-12-11 15:13:37.82931+06	2026-12-11 15:13:37.82931+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
219	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "node"}	::1	2026-12-11 15:13:44.799347+06	2026-12-11 15:13:44.799347+06	\N	1	Super Admin	ADMIN	\N	\N	\N
220	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "node"}	::1	2026-12-11 15:13:45.213394+06	2026-12-11 15:13:45.213394+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
221	ADMIN	1	\N	auth.login	Account	1	{"userAgent": "node"}	::1	2026-12-11 15:13:47.341422+06	2026-12-11 15:13:47.341422+06	\N	1	Super Admin	ADMIN	\N	\N	\N
222	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "node"}	::1	2026-12-11 15:13:51.616308+06	2026-12-11 15:13:51.616308+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
223	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "node"}	::1	2026-12-11 15:13:58.598234+06	2026-12-11 15:13:58.598234+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
224	DOCTOR	14	\N	appointment.status	Appointment	16	{"to": "IN_PROGRESS", "from": "CONFIRMED", "reason": null}	::1	2026-12-11 15:13:58.609678+06	2026-12-11 15:13:58.609678+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
225	PATIENT	14	\N	PATIENT_SET_PHOTO	Patient	14	\N	::1	2026-12-11 15:59:50.763016+06	2026-12-11 15:59:50.763016+06	\N	14	Demo Patient	PATIENT	\N	\N	\N
226	PATIENT	14	\N	PATIENT_REMOVE_PHOTO	Patient	14	\N	::1	2026-12-11 15:59:50.792187+06	2026-12-11 15:59:50.792187+06	\N	14	Demo Patient	PATIENT	\N	\N	\N
227	PATIENT	14	\N	appointment.create	Appointment	17	{"fee": 500, "date": "2026-12-14", "turnId": 131, "category": "NEW", "doctorId": 14, "chamberId": 31, "patientId": 14, "visitKind": "CONSULTATION", "slotNumber": 1, "reportSerial": false, "feeWindowUnit": null, "feeWindowValue": null, "referenceAppointmentId": null}	::1	2026-12-11 16:38:05.226024+06	2026-12-11 16:38:05.226024+06	\N	14	Demo Patient	PATIENT	\N	\N	\N
228	PATIENT	14	\N	appointment.status	Appointment	17	{"to": "CANCELLED", "from": "PENDING", "reason": "test cleanup"}	::1	2026-12-11 16:38:15.240908+06	2026-12-11 16:38:15.240908+06	\N	14	Demo Patient	PATIENT	\N	\N	\N
229	PATIENT	14	\N	PATIENT_SET_PHOTO	Patient	14	\N	::1	2026-12-11 17:00:16.051378+06	2026-12-11 17:00:16.051378+06	\N	14	Demo Patient	PATIENT	\N	\N	\N
230	PATIENT	14	\N	PATIENT_REMOVE_PHOTO	Patient	14	\N	::1	2026-12-11 17:00:25.552112+06	2026-12-11 17:00:25.552112+06	\N	14	Demo Patient	PATIENT	\N	\N	\N
231	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "Dart/3.13 (dart:io)"}	::ffff:127.0.0.1	2026-12-11 17:17:15.97349+06	2026-12-11 17:17:15.97349+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
232	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "curl/8.17.0"}	::1	2026-12-11 17:17:41.81023+06	2026-12-11 17:17:41.81023+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
233	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "curl/8.17.0"}	::1	2026-12-11 17:17:48.655463+06	2026-12-11 17:17:48.655463+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
234	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "Dart/3.13 (dart:io)"}	::ffff:127.0.0.1	2026-12-11 17:18:28.234836+06	2026-12-11 17:18:28.234836+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
235	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Claude/19.9903.0 Chrome/156.0.8078.129 Safari/537.36 MSIX"}	::1	2026-12-11 17:19:06.236154+06	2026-12-11 17:19:06.236154+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
236	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "Dart/3.13 (dart:io)"}	::ffff:127.0.0.1	2026-12-11 17:19:37.968025+06	2026-12-11 17:19:37.968025+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
237	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "curl/8.17.0"}	::ffff:127.0.0.1	2026-12-12 01:04:35.097714+06	2026-12-12 01:04:35.097714+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
238	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36"}	::1	2026-12-12 01:07:02.910903+06	2026-12-12 01:07:02.910903+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
239	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Claude/19.9903.1 Chrome/156.0.8078.129 Safari/537.36 MSIX"}	::1	2026-12-12 01:08:07.119699+06	2026-12-12 01:08:07.119699+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
240	DOCTOR	14	\N	auth.login	Account	30	{"userAgent": "curl/8.17.0"}	::1	2026-12-12 01:08:29.955894+06	2026-12-12 01:08:29.955894+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
\.


--
-- Data for Name: call_event; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.call_event (id, "createdAt", "updatedAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", "callSessionId", "appointmentId", type, "actorType", "actorId", identity, "occurredAt", detail) FROM stdin;
1	2026-12-09 00:08:24.722305+06	2026-12-09 00:08:24.722305+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	1	11	INITIATED	DOCTOR	14	doctor-14	2026-12-09 00:08:24.721+06	{"kind": "AUDIO"}
2	2026-12-09 00:08:24.727412+06	2026-12-09 00:08:24.727412+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	1	11	TOKEN_ISSUED	DOCTOR	14	doctor-14	2026-12-09 00:08:24.726+06	\N
3	2026-12-09 00:08:24.735402+06	2026-12-09 00:08:24.735402+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	1	11	CANCELLED	DOCTOR	14	doctor-14	2026-12-09 00:08:24.732+06	{"reason": "DOCTOR_CANCELLED", "durationSeconds": 0}
4	2026-12-09 00:42:48.657936+06	2026-12-09 00:42:48.657936+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	2	11	INITIATED	DOCTOR	14	doctor-14	2026-12-09 00:42:48.656+06	{"kind": "AUDIO"}
5	2026-12-09 00:42:48.668856+06	2026-12-09 00:42:48.668856+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	2	11	TOKEN_ISSUED	DOCTOR	14	doctor-14	2026-12-09 00:42:48.667+06	\N
6	2026-12-09 00:42:54.059769+06	2026-12-09 00:42:54.059769+06	\N	14	Demo Patient	PATIENT	\N	\N	\N	2	11	ANSWERED	PATIENT	14	patient-14	2026-12-09 00:42:54.058+06	\N
7	2026-12-09 00:42:54.067945+06	2026-12-09 00:42:54.067945+06	\N	14	Demo Patient	PATIENT	\N	\N	\N	2	11	TOKEN_ISSUED	PATIENT	14	patient-14	2026-12-09 00:42:54.067+06	\N
8	2026-12-09 00:43:15.30291+06	2026-12-09 00:43:15.30291+06	\N	14	Demo Patient	PATIENT	\N	\N	\N	2	11	ENDED	PATIENT	14	patient-14	2026-12-09 00:43:15.297+06	{"reason": "PATIENT_HANGUP", "durationSeconds": 21}
9	2026-12-09 00:43:21.264108+06	2026-12-09 00:43:21.264108+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	3	11	INITIATED	DOCTOR	14	doctor-14	2026-12-09 00:43:21.263+06	{"kind": "VIDEO"}
10	2026-12-09 00:43:21.272895+06	2026-12-09 00:43:21.272895+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	3	11	TOKEN_ISSUED	DOCTOR	14	doctor-14	2026-12-09 00:43:21.271+06	\N
11	2026-12-09 00:43:24.753938+06	2026-12-09 00:43:24.753938+06	\N	14	Demo Patient	PATIENT	\N	\N	\N	3	11	ANSWERED	PATIENT	14	patient-14	2026-12-09 00:43:24.752+06	\N
12	2026-12-09 00:43:24.764845+06	2026-12-09 00:43:24.764845+06	\N	14	Demo Patient	PATIENT	\N	\N	\N	3	11	TOKEN_ISSUED	PATIENT	14	patient-14	2026-12-09 00:43:24.763+06	\N
13	2026-12-09 00:44:22.124448+06	2026-12-09 00:44:22.124448+06	\N	14	Demo Patient	PATIENT	\N	\N	\N	3	11	ENDED	PATIENT	14	patient-14	2026-12-09 00:44:22.111+06	{"reason": "PATIENT_HANGUP", "durationSeconds": 57}
14	2026-12-11 15:13:58.644505+06	2026-12-11 15:13:58.644505+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	4	16	INITIATED	DOCTOR	14	doctor-14	2026-12-11 15:13:58.644+06	{"kind": "AUDIO"}
15	2026-12-11 15:13:58.650856+06	2026-12-11 15:13:58.650856+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	4	16	TOKEN_ISSUED	DOCTOR	14	doctor-14	2026-12-11 15:13:58.65+06	\N
16	2026-12-11 15:14:05.929491+06	2026-12-11 15:14:05.929491+06	\N	14	Demo Patient	PATIENT	\N	\N	\N	4	16	REJECTED	PATIENT	14	patient-14	2026-12-11 15:14:05.927+06	{"reason": "PATIENT_REJECTED", "durationSeconds": 0}
\.


--
-- Data for Name: call_session; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.call_session (id, "createdAt", "updatedAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", "appointmentId", "doctorId", "patientId", kind, status, room, "initiatedByType", "initiatedById", "initiatedAt", "ringingUntil", "answeredAt", "endedAt", "endedByType", "endedById", "endReason", "durationSeconds") FROM stdin;
1	2026-12-09 00:08:24.719854+06	2026-12-09 00:08:24.734247+06	\N	14	Dr. Call Demo	DOCTOR	14	Dr. Call Demo	DOCTOR	11	14	14	AUDIO	CANCELLED	appt11-d8d9caa355e2	DOCTOR	14	2026-12-09 00:08:24.718+06	2026-12-09 00:09:09.718+06	\N	2026-12-09 00:08:24.732+06	DOCTOR	14	DOCTOR_CANCELLED	0
2	2026-12-09 00:42:48.649972+06	2026-12-09 00:43:15.298825+06	\N	14	Dr. Call Demo	DOCTOR	14	Demo Patient	PATIENT	11	14	14	AUDIO	ENDED	appt11-b0979859d701	DOCTOR	14	2026-12-09 00:42:48.649+06	2026-12-09 00:43:33.649+06	2026-12-09 00:42:54.044+06	2026-12-09 00:43:15.297+06	PATIENT	14	PATIENT_HANGUP	21
3	2026-12-09 00:43:21.256715+06	2026-12-09 00:44:22.11352+06	\N	14	Dr. Call Demo	DOCTOR	14	Demo Patient	PATIENT	11	14	14	VIDEO	ENDED	appt11-6a236cb79930	DOCTOR	14	2026-12-09 00:43:21.254+06	2026-12-09 00:44:06.254+06	2026-12-09 00:43:24.744+06	2026-12-09 00:44:22.111+06	PATIENT	14	PATIENT_HANGUP	57
4	2026-12-11 15:13:58.640996+06	2026-12-11 15:14:05.92801+06	\N	14	Dr. Call Demo	DOCTOR	14	Demo Patient	PATIENT	16	14	14	AUDIO	REJECTED	appt16-797c9561bf34	DOCTOR	14	2026-12-11 15:13:58.639+06	2026-12-11 15:14:43.639+06	\N	2026-12-11 15:14:05.927+06	PATIENT	14	PATIENT_REJECTED	0
\.


--
-- Data for Name: chamber; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.chamber (id, "createdAt", "updatedAt", "deletedAt", "doctorId", name, "nameBN", "chamberType", "hospitalId", "divisionId", "districtId", address, "addressBN", description, "descriptionBN", "advanceBookingDays", "isActive", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", fee, "chargesReportFee", "reportSerialMode", "paymentMode") FROM stdin;
1	2026-11-25 15:30:38.351654+06	2026-12-09 00:47:51.695983+06	\N	1	Medicine OPD	??????? ?????	HOSPITAL	1	1	1	Room 204, DMC Hospital	\N	\N	\N	30	t	\N	\N	\N	1	Super Admin	ADMIN	600	f	SHARED	CASH_OR_ADVANCE
2	2026-11-28 05:50:19.369651+06	2026-11-28 05:50:19.369651+06	\N	2	Room 201	\N	HOSPITAL	5	1	1	Room 201, Sunrise Heart Centre	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	1200	f	SHARED	CASH_OR_ADVANCE
3	2026-11-28 05:50:19.471586+06	2026-11-28 05:50:19.471586+06	\N	2	Room 201	\N	HOSPITAL	3	1	1	Room 201, Green Valley General Hospital	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	1200	f	SHARED	CASH_OR_ADVANCE
4	2026-11-28 05:50:19.561461+06	2026-11-28 05:50:19.561461+06	\N	2	Ahmed Private Chamber	\N	SELF	\N	1	1	Level 2, House 10, Main Road	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	1200	f	SHARED	CASH_OR_ADVANCE
5	2026-11-28 05:50:19.654452+06	2026-11-28 05:50:19.654452+06	\N	3	Room 202	\N	HOSPITAL	3	1	1	Room 202, Green Valley General Hospital	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	1000	f	SHARED	CASH_OR_ADVANCE
6	2026-11-28 05:50:19.714834+06	2026-11-28 05:50:19.714834+06	\N	4	Room 203	\N	HOSPITAL	4	1	1	Room 203, Riverside Specialized Hospital	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	800	f	SHARED	CASH_OR_ADVANCE
7	2026-11-28 05:50:19.778305+06	2026-11-28 05:50:19.778305+06	\N	5	Room 204	\N	HOSPITAL	4	1	1	Room 204, Riverside Specialized Hospital	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	900	f	SHARED	CASH_OR_ADVANCE
8	2026-11-28 05:50:19.82208+06	2026-11-28 05:50:19.82208+06	\N	5	Room 204	\N	HOSPITAL	6	2	14	Room 204, Port City Medical Centre	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	900	f	SHARED	CASH_OR_ADVANCE
9	2026-11-28 05:50:19.88176+06	2026-11-28 05:50:19.88176+06	\N	5	Akter Private Chamber	\N	SELF	\N	1	1	Level 2, House 13, Main Road	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	900	f	SHARED	CASH_OR_ADVANCE
10	2026-11-28 05:50:19.937637+06	2026-11-28 05:50:19.937637+06	\N	6	Room 205	\N	HOSPITAL	6	2	14	Room 205, Port City Medical Centre	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	1100	f	SHARED	CASH_OR_ADVANCE
11	2026-11-28 05:50:20.00469+06	2026-11-28 05:50:20.00469+06	\N	7	Room 206	\N	HOSPITAL	3	1	1	Room 206, Green Valley General Hospital	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	1500	f	SHARED	CASH_OR_ADVANCE
12	2026-11-28 05:50:20.044804+06	2026-11-28 05:50:20.044804+06	\N	7	Room 206	\N	HOSPITAL	4	1	1	Room 206, Riverside Specialized Hospital	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	1500	f	SHARED	CASH_OR_ADVANCE
13	2026-11-28 05:50:20.086369+06	2026-11-28 05:50:20.086369+06	\N	8	Room 207	\N	HOSPITAL	7	6	49	Room 207, Surma Valley Hospital	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	500	f	SHARED	CASH_OR_ADVANCE
14	2026-11-28 05:50:20.139435+06	2026-11-28 05:50:20.139435+06	\N	8	Islam Private Chamber	\N	SELF	\N	6	49	Level 2, House 16, Main Road	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	500	f	SHARED	CASH_OR_ADVANCE
15	2026-11-28 05:50:20.198202+06	2026-11-28 05:50:20.198202+06	\N	9	Room 208	\N	HOSPITAL	8	3	25	Room 208, North Bengal Care Hospital	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	700	f	SHARED	CASH_OR_ADVANCE
16	2026-11-28 05:50:20.244051+06	2026-11-28 05:50:20.244051+06	\N	10	Room 209	\N	HOSPITAL	7	6	49	Room 209, Surma Valley Hospital	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	1000	f	SHARED	CASH_OR_ADVANCE
17	2026-11-28 05:50:20.281215+06	2026-11-28 05:50:20.281215+06	\N	10	Room 209	\N	HOSPITAL	8	3	25	Room 209, North Bengal Care Hospital	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	1000	f	SHARED	CASH_OR_ADVANCE
18	2026-11-28 05:50:20.322533+06	2026-11-28 05:50:20.322533+06	\N	11	Room 210	\N	HOSPITAL	5	1	1	Room 210, Sunrise Heart Centre	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	600	f	SHARED	CASH_OR_ADVANCE
19	2026-11-28 05:50:20.375296+06	2026-11-28 05:50:20.375296+06	\N	11	Rahman Private Chamber	\N	SELF	\N	1	1	Level 2, House 19, Main Road	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	600	f	SHARED	CASH_OR_ADVANCE
20	2026-11-28 05:50:20.467772+06	2026-11-28 05:50:20.467772+06	\N	12	Alam Private Chamber	\N	SELF	\N	1	1	Level 2, House 20, Main Road	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	400	f	SHARED	CASH_OR_ADVANCE
22	2026-11-28 15:00:19.893429+06	2026-11-28 15:00:19.893429+06	\N	3	Online consultation	\N	ONLINE	\N	\N	\N	\N	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	700	f	SHARED	CASH_OR_ADVANCE
23	2026-11-28 15:00:19.955502+06	2026-11-28 15:00:19.955502+06	\N	4	Online consultation	\N	ONLINE	\N	\N	\N	\N	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	500	f	SHARED	CASH_OR_ADVANCE
25	2026-11-28 15:00:20.053411+06	2026-11-28 15:00:20.053411+06	\N	7	Online consultation	\N	ONLINE	\N	\N	\N	\N	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	1000	f	SHARED	CASH_OR_ADVANCE
26	2026-11-28 15:00:38.290236+06	2026-11-28 15:00:38.290236+06	\N	5	Online consultation	\N	ONLINE	\N	\N	\N	\N	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	600	f	SHARED	CASH_OR_ADVANCE
27	2026-11-30 23:41:39.408853+06	2026-11-30 23:41:39.408853+06	\N	12	Online consultation	\N	ONLINE	\N	\N	\N	\N	\N	\N	\N	30	t	1	Super Admin	ADMIN	\N	\N	\N	400	f	SHARED	CASH_OR_ADVANCE
21	2026-11-28 15:00:19.753901+06	2026-12-01 01:08:19.012639+06	\N	2	Online consultation	\N	ONLINE	\N	\N	\N	\N	\N	\N	\N	30	t	1	Super Admin	ADMIN	2	Dr. Tanvir Ahmed	DOCTOR	800	f	SHARED	CASH_OR_ADVANCE
29	2026-12-01 23:01:44.649917+06	2026-12-01 23:01:44.649917+06	\N	13	Online consultation	\N	ONLINE	\N	\N	\N	\N	\N	\N	\N	30	t	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	600	f	SHARED	CASH_OR_ADVANCE
28	2026-12-01 23:01:44.581559+06	2026-12-02 23:26:43.37312+06	\N	13	Sample Chamber	\N	SELF	\N	1	1	House 1, Sample Road	\N	\N	\N	30	t	13	Dr. Sample Doctor	DOCTOR	1	Super Admin	ADMIN	800	f	SHARED	CASH_OR_ADVANCE
31	2026-12-09 00:08:19.201758+06	2026-12-10 21:30:53.640457+06	\N	14	Online consultation	\N	ONLINE	\N	\N	\N	\N	\N	\N	\N	30	t	1	Super Admin	ADMIN	14	Dr. Call Demo	DOCTOR	500	f	SHARED	CASH_OR_ADVANCE
\.


--
-- Data for Name: chamber_change_log; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.chamber_change_log (id, "createdAt", "updatedAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", "chamberId", "doctorId", kind, changes) FROM stdin;
1	2026-12-09 00:30:29.14524+06	2026-12-09 00:30:29.14524+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	31	14	UPDATED	[{"to": null, "from": "Online consultation", "field": "name"}, {"to": 550, "from": 500, "field": "fee"}, {"to": null, "from": false, "field": "chargesReportFee"}, {"to": null, "from": "SHARED", "field": "reportSerialMode"}, {"to": "hello", "from": null, "field": "description"}, {"to": null, "from": 30, "field": "advanceBookingDays"}, {"to": null, "from": true, "field": "isActive"}]
2	2026-12-09 00:30:54.60962+06	2026-12-09 00:30:54.60962+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	31	14	UPDATED	[{"to": 500, "from": 550, "field": "fee"}, {"to": null, "from": "hello", "field": "description"}]
3	2026-12-09 00:30:58.115086+06	2026-12-09 00:30:58.115086+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	31	14	UPDATED	[{"to": 450, "from": 500, "field": "fee"}]
4	2026-12-09 00:47:26.475456+06	2026-12-09 00:47:26.475456+06	\N	1	Dr. Ayesha Rahman	DOCTOR	\N	\N	\N	1	1	UPDATED	[{"to": 650, "from": 600, "field": "fee"}]
5	2026-12-09 00:47:51.695983+06	2026-12-09 00:47:51.695983+06	\N	1	Super Admin	ADMIN	\N	\N	\N	1	1	UPDATED	[{"to": 600, "from": 650, "field": "fee"}]
6	2026-12-09 00:47:51.986112+06	2026-12-09 00:47:51.986112+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	31	14	UPDATED	[{"to": 500, "from": 450, "field": "fee"}]
7	2026-12-10 21:30:45.408117+06	2026-12-10 21:30:45.408117+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	31	14	UPDATED	[{"to": "CASH_ONLY", "from": "CASH_OR_ADVANCE", "field": "paymentMode"}]
8	2026-12-10 21:30:53.640457+06	2026-12-10 21:30:53.640457+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	31	14	UPDATED	[{"to": "CASH_OR_ADVANCE", "from": "CASH_ONLY", "field": "paymentMode"}]
\.


--
-- Data for Name: chamber_day; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.chamber_day (id, "createdAt", "updatedAt", "chamberId", weekday, "isOff", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType") FROM stdin;
1	2026-11-25 15:30:38.351654+06	2026-11-25 15:30:38.351654+06	1	0	t	\N	\N	\N	\N	\N	\N	\N
2	2026-11-25 15:30:38.351654+06	2026-11-25 15:30:38.351654+06	1	1	f	\N	\N	\N	\N	\N	\N	\N
3	2026-11-25 15:30:38.351654+06	2026-11-25 15:30:38.351654+06	1	2	f	\N	\N	\N	\N	\N	\N	\N
4	2026-11-25 15:30:38.351654+06	2026-11-25 15:30:38.351654+06	1	3	f	\N	\N	\N	\N	\N	\N	\N
5	2026-11-25 15:30:38.351654+06	2026-11-25 15:30:38.351654+06	1	4	f	\N	\N	\N	\N	\N	\N	\N
6	2026-11-25 15:30:38.351654+06	2026-11-25 15:30:38.351654+06	1	5	t	\N	\N	\N	\N	\N	\N	\N
7	2026-11-25 15:30:38.351654+06	2026-11-25 15:30:38.351654+06	1	6	f	\N	\N	\N	\N	\N	\N	\N
8	2026-11-28 05:50:19.369651+06	2026-11-28 05:50:19.369651+06	2	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
9	2026-11-28 05:50:19.369651+06	2026-11-28 05:50:19.369651+06	2	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
10	2026-11-28 05:50:19.369651+06	2026-11-28 05:50:19.369651+06	2	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
11	2026-11-28 05:50:19.369651+06	2026-11-28 05:50:19.369651+06	2	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
12	2026-11-28 05:50:19.369651+06	2026-11-28 05:50:19.369651+06	2	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
13	2026-11-28 05:50:19.369651+06	2026-11-28 05:50:19.369651+06	2	5	t	\N	1	Super Admin	ADMIN	\N	\N	\N
14	2026-11-28 05:50:19.369651+06	2026-11-28 05:50:19.369651+06	2	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
15	2026-11-28 05:50:19.471586+06	2026-11-28 05:50:19.471586+06	3	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
16	2026-11-28 05:50:19.471586+06	2026-11-28 05:50:19.471586+06	3	1	t	\N	1	Super Admin	ADMIN	\N	\N	\N
17	2026-11-28 05:50:19.471586+06	2026-11-28 05:50:19.471586+06	3	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
18	2026-11-28 05:50:19.471586+06	2026-11-28 05:50:19.471586+06	3	3	t	\N	1	Super Admin	ADMIN	\N	\N	\N
19	2026-11-28 05:50:19.471586+06	2026-11-28 05:50:19.471586+06	3	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
20	2026-11-28 05:50:19.471586+06	2026-11-28 05:50:19.471586+06	3	5	t	\N	1	Super Admin	ADMIN	\N	\N	\N
21	2026-11-28 05:50:19.471586+06	2026-11-28 05:50:19.471586+06	3	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
22	2026-11-28 05:50:19.561461+06	2026-11-28 05:50:19.561461+06	4	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N
23	2026-11-28 05:50:19.561461+06	2026-11-28 05:50:19.561461+06	4	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
24	2026-11-28 05:50:19.561461+06	2026-11-28 05:50:19.561461+06	4	2	t	\N	1	Super Admin	ADMIN	\N	\N	\N
25	2026-11-28 05:50:19.561461+06	2026-11-28 05:50:19.561461+06	4	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
26	2026-11-28 05:50:19.561461+06	2026-11-28 05:50:19.561461+06	4	4	t	\N	1	Super Admin	ADMIN	\N	\N	\N
27	2026-11-28 05:50:19.561461+06	2026-11-28 05:50:19.561461+06	4	5	f	\N	1	Super Admin	ADMIN	\N	\N	\N
28	2026-11-28 05:50:19.561461+06	2026-11-28 05:50:19.561461+06	4	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
29	2026-11-28 05:50:19.654452+06	2026-11-28 05:50:19.654452+06	5	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
30	2026-11-28 05:50:19.654452+06	2026-11-28 05:50:19.654452+06	5	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
31	2026-11-28 05:50:19.654452+06	2026-11-28 05:50:19.654452+06	5	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
32	2026-11-28 05:50:19.654452+06	2026-11-28 05:50:19.654452+06	5	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
33	2026-11-28 05:50:19.654452+06	2026-11-28 05:50:19.654452+06	5	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
34	2026-11-28 05:50:19.654452+06	2026-11-28 05:50:19.654452+06	5	5	t	\N	1	Super Admin	ADMIN	\N	\N	\N
35	2026-11-28 05:50:19.654452+06	2026-11-28 05:50:19.654452+06	5	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
36	2026-11-28 05:50:19.714834+06	2026-11-28 05:50:19.714834+06	6	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
37	2026-11-28 05:50:19.714834+06	2026-11-28 05:50:19.714834+06	6	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
38	2026-11-28 05:50:19.714834+06	2026-11-28 05:50:19.714834+06	6	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
39	2026-11-28 05:50:19.714834+06	2026-11-28 05:50:19.714834+06	6	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
40	2026-11-28 05:50:19.714834+06	2026-11-28 05:50:19.714834+06	6	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
41	2026-11-28 05:50:19.714834+06	2026-11-28 05:50:19.714834+06	6	5	t	\N	1	Super Admin	ADMIN	\N	\N	\N
42	2026-11-28 05:50:19.714834+06	2026-11-28 05:50:19.714834+06	6	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
43	2026-11-28 05:50:19.778305+06	2026-11-28 05:50:19.778305+06	7	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
44	2026-11-28 05:50:19.778305+06	2026-11-28 05:50:19.778305+06	7	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
45	2026-11-28 05:50:19.778305+06	2026-11-28 05:50:19.778305+06	7	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
46	2026-11-28 05:50:19.778305+06	2026-11-28 05:50:19.778305+06	7	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
47	2026-11-28 05:50:19.778305+06	2026-11-28 05:50:19.778305+06	7	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
48	2026-11-28 05:50:19.778305+06	2026-11-28 05:50:19.778305+06	7	5	t	\N	1	Super Admin	ADMIN	\N	\N	\N
49	2026-11-28 05:50:19.778305+06	2026-11-28 05:50:19.778305+06	7	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
50	2026-11-28 05:50:19.82208+06	2026-11-28 05:50:19.82208+06	8	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
51	2026-11-28 05:50:19.82208+06	2026-11-28 05:50:19.82208+06	8	1	t	\N	1	Super Admin	ADMIN	\N	\N	\N
52	2026-11-28 05:50:19.82208+06	2026-11-28 05:50:19.82208+06	8	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
53	2026-11-28 05:50:19.82208+06	2026-11-28 05:50:19.82208+06	8	3	t	\N	1	Super Admin	ADMIN	\N	\N	\N
54	2026-11-28 05:50:19.82208+06	2026-11-28 05:50:19.82208+06	8	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
55	2026-11-28 05:50:19.82208+06	2026-11-28 05:50:19.82208+06	8	5	t	\N	1	Super Admin	ADMIN	\N	\N	\N
56	2026-11-28 05:50:19.82208+06	2026-11-28 05:50:19.82208+06	8	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
57	2026-11-28 05:50:19.88176+06	2026-11-28 05:50:19.88176+06	9	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N
58	2026-11-28 05:50:19.88176+06	2026-11-28 05:50:19.88176+06	9	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
59	2026-11-28 05:50:19.88176+06	2026-11-28 05:50:19.88176+06	9	2	t	\N	1	Super Admin	ADMIN	\N	\N	\N
60	2026-11-28 05:50:19.88176+06	2026-11-28 05:50:19.88176+06	9	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
61	2026-11-28 05:50:19.88176+06	2026-11-28 05:50:19.88176+06	9	4	t	\N	1	Super Admin	ADMIN	\N	\N	\N
62	2026-11-28 05:50:19.88176+06	2026-11-28 05:50:19.88176+06	9	5	f	\N	1	Super Admin	ADMIN	\N	\N	\N
63	2026-11-28 05:50:19.88176+06	2026-11-28 05:50:19.88176+06	9	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
64	2026-11-28 05:50:19.937637+06	2026-11-28 05:50:19.937637+06	10	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
65	2026-11-28 05:50:19.937637+06	2026-11-28 05:50:19.937637+06	10	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
66	2026-11-28 05:50:19.937637+06	2026-11-28 05:50:19.937637+06	10	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
67	2026-11-28 05:50:19.937637+06	2026-11-28 05:50:19.937637+06	10	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
68	2026-11-28 05:50:19.937637+06	2026-11-28 05:50:19.937637+06	10	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
69	2026-11-28 05:50:19.937637+06	2026-11-28 05:50:19.937637+06	10	5	t	\N	1	Super Admin	ADMIN	\N	\N	\N
70	2026-11-28 05:50:19.937637+06	2026-11-28 05:50:19.937637+06	10	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
71	2026-11-28 05:50:20.00469+06	2026-11-28 05:50:20.00469+06	11	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
72	2026-11-28 05:50:20.00469+06	2026-11-28 05:50:20.00469+06	11	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
73	2026-11-28 05:50:20.00469+06	2026-11-28 05:50:20.00469+06	11	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
74	2026-11-28 05:50:20.00469+06	2026-11-28 05:50:20.00469+06	11	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
75	2026-11-28 05:50:20.00469+06	2026-11-28 05:50:20.00469+06	11	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
76	2026-11-28 05:50:20.00469+06	2026-11-28 05:50:20.00469+06	11	5	t	\N	1	Super Admin	ADMIN	\N	\N	\N
77	2026-11-28 05:50:20.00469+06	2026-11-28 05:50:20.00469+06	11	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
78	2026-11-28 05:50:20.044804+06	2026-11-28 05:50:20.044804+06	12	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
79	2026-11-28 05:50:20.044804+06	2026-11-28 05:50:20.044804+06	12	1	t	\N	1	Super Admin	ADMIN	\N	\N	\N
80	2026-11-28 05:50:20.044804+06	2026-11-28 05:50:20.044804+06	12	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
81	2026-11-28 05:50:20.044804+06	2026-11-28 05:50:20.044804+06	12	3	t	\N	1	Super Admin	ADMIN	\N	\N	\N
82	2026-11-28 05:50:20.044804+06	2026-11-28 05:50:20.044804+06	12	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
83	2026-11-28 05:50:20.044804+06	2026-11-28 05:50:20.044804+06	12	5	t	\N	1	Super Admin	ADMIN	\N	\N	\N
84	2026-11-28 05:50:20.044804+06	2026-11-28 05:50:20.044804+06	12	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
85	2026-11-28 05:50:20.086369+06	2026-11-28 05:50:20.086369+06	13	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
86	2026-11-28 05:50:20.086369+06	2026-11-28 05:50:20.086369+06	13	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
87	2026-11-28 05:50:20.086369+06	2026-11-28 05:50:20.086369+06	13	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
88	2026-11-28 05:50:20.086369+06	2026-11-28 05:50:20.086369+06	13	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
89	2026-11-28 05:50:20.086369+06	2026-11-28 05:50:20.086369+06	13	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
90	2026-11-28 05:50:20.086369+06	2026-11-28 05:50:20.086369+06	13	5	t	\N	1	Super Admin	ADMIN	\N	\N	\N
91	2026-11-28 05:50:20.086369+06	2026-11-28 05:50:20.086369+06	13	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
92	2026-11-28 05:50:20.139435+06	2026-11-28 05:50:20.139435+06	14	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N
93	2026-11-28 05:50:20.139435+06	2026-11-28 05:50:20.139435+06	14	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
94	2026-11-28 05:50:20.139435+06	2026-11-28 05:50:20.139435+06	14	2	t	\N	1	Super Admin	ADMIN	\N	\N	\N
95	2026-11-28 05:50:20.139435+06	2026-11-28 05:50:20.139435+06	14	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
96	2026-11-28 05:50:20.139435+06	2026-11-28 05:50:20.139435+06	14	4	t	\N	1	Super Admin	ADMIN	\N	\N	\N
97	2026-11-28 05:50:20.139435+06	2026-11-28 05:50:20.139435+06	14	5	f	\N	1	Super Admin	ADMIN	\N	\N	\N
98	2026-11-28 05:50:20.139435+06	2026-11-28 05:50:20.139435+06	14	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
99	2026-11-28 05:50:20.198202+06	2026-11-28 05:50:20.198202+06	15	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
100	2026-11-28 05:50:20.198202+06	2026-11-28 05:50:20.198202+06	15	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
101	2026-11-28 05:50:20.198202+06	2026-11-28 05:50:20.198202+06	15	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
102	2026-11-28 05:50:20.198202+06	2026-11-28 05:50:20.198202+06	15	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
103	2026-11-28 05:50:20.198202+06	2026-11-28 05:50:20.198202+06	15	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
104	2026-11-28 05:50:20.198202+06	2026-11-28 05:50:20.198202+06	15	5	t	\N	1	Super Admin	ADMIN	\N	\N	\N
105	2026-11-28 05:50:20.198202+06	2026-11-28 05:50:20.198202+06	15	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
106	2026-11-28 05:50:20.244051+06	2026-11-28 05:50:20.244051+06	16	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
107	2026-11-28 05:50:20.244051+06	2026-11-28 05:50:20.244051+06	16	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
108	2026-11-28 05:50:20.244051+06	2026-11-28 05:50:20.244051+06	16	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
109	2026-11-28 05:50:20.244051+06	2026-11-28 05:50:20.244051+06	16	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
110	2026-11-28 05:50:20.244051+06	2026-11-28 05:50:20.244051+06	16	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
111	2026-11-28 05:50:20.244051+06	2026-11-28 05:50:20.244051+06	16	5	t	\N	1	Super Admin	ADMIN	\N	\N	\N
112	2026-11-28 05:50:20.244051+06	2026-11-28 05:50:20.244051+06	16	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
113	2026-11-28 05:50:20.281215+06	2026-11-28 05:50:20.281215+06	17	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
114	2026-11-28 05:50:20.281215+06	2026-11-28 05:50:20.281215+06	17	1	t	\N	1	Super Admin	ADMIN	\N	\N	\N
115	2026-11-28 05:50:20.281215+06	2026-11-28 05:50:20.281215+06	17	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
116	2026-11-28 05:50:20.281215+06	2026-11-28 05:50:20.281215+06	17	3	t	\N	1	Super Admin	ADMIN	\N	\N	\N
117	2026-11-28 05:50:20.281215+06	2026-11-28 05:50:20.281215+06	17	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
118	2026-11-28 05:50:20.281215+06	2026-11-28 05:50:20.281215+06	17	5	t	\N	1	Super Admin	ADMIN	\N	\N	\N
119	2026-11-28 05:50:20.281215+06	2026-11-28 05:50:20.281215+06	17	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
120	2026-11-28 05:50:20.322533+06	2026-11-28 05:50:20.322533+06	18	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
121	2026-11-28 05:50:20.322533+06	2026-11-28 05:50:20.322533+06	18	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
122	2026-11-28 05:50:20.322533+06	2026-11-28 05:50:20.322533+06	18	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
123	2026-11-28 05:50:20.322533+06	2026-11-28 05:50:20.322533+06	18	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
124	2026-11-28 05:50:20.322533+06	2026-11-28 05:50:20.322533+06	18	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
125	2026-11-28 05:50:20.322533+06	2026-11-28 05:50:20.322533+06	18	5	t	\N	1	Super Admin	ADMIN	\N	\N	\N
126	2026-11-28 05:50:20.322533+06	2026-11-28 05:50:20.322533+06	18	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
127	2026-11-28 05:50:20.375296+06	2026-11-28 05:50:20.375296+06	19	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N
128	2026-11-28 05:50:20.375296+06	2026-11-28 05:50:20.375296+06	19	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
129	2026-11-28 05:50:20.375296+06	2026-11-28 05:50:20.375296+06	19	2	t	\N	1	Super Admin	ADMIN	\N	\N	\N
130	2026-11-28 05:50:20.375296+06	2026-11-28 05:50:20.375296+06	19	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
131	2026-11-28 05:50:20.375296+06	2026-11-28 05:50:20.375296+06	19	4	t	\N	1	Super Admin	ADMIN	\N	\N	\N
132	2026-11-28 05:50:20.375296+06	2026-11-28 05:50:20.375296+06	19	5	f	\N	1	Super Admin	ADMIN	\N	\N	\N
133	2026-11-28 05:50:20.375296+06	2026-11-28 05:50:20.375296+06	19	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
134	2026-11-28 05:50:20.467772+06	2026-11-28 05:50:20.467772+06	20	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
135	2026-11-28 05:50:20.467772+06	2026-11-28 05:50:20.467772+06	20	1	t	\N	1	Super Admin	ADMIN	\N	\N	\N
136	2026-11-28 05:50:20.467772+06	2026-11-28 05:50:20.467772+06	20	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
137	2026-11-28 05:50:20.467772+06	2026-11-28 05:50:20.467772+06	20	3	t	\N	1	Super Admin	ADMIN	\N	\N	\N
138	2026-11-28 05:50:20.467772+06	2026-11-28 05:50:20.467772+06	20	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
139	2026-11-28 05:50:20.467772+06	2026-11-28 05:50:20.467772+06	20	5	t	\N	1	Super Admin	ADMIN	\N	\N	\N
140	2026-11-28 05:50:20.467772+06	2026-11-28 05:50:20.467772+06	20	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
141	2026-11-28 15:00:19.753901+06	2026-11-28 15:00:19.753901+06	21	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
142	2026-11-28 15:00:19.753901+06	2026-11-28 15:00:19.753901+06	21	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
143	2026-11-28 15:00:19.753901+06	2026-11-28 15:00:19.753901+06	21	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
144	2026-11-28 15:00:19.753901+06	2026-11-28 15:00:19.753901+06	21	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
145	2026-11-28 15:00:19.753901+06	2026-11-28 15:00:19.753901+06	21	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
146	2026-11-28 15:00:19.753901+06	2026-11-28 15:00:19.753901+06	21	5	t	\N	1	Super Admin	ADMIN	\N	\N	\N
147	2026-11-28 15:00:19.753901+06	2026-11-28 15:00:19.753901+06	21	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
148	2026-11-28 15:00:19.893429+06	2026-11-28 15:00:19.893429+06	22	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
149	2026-11-28 15:00:19.893429+06	2026-11-28 15:00:19.893429+06	22	1	t	\N	1	Super Admin	ADMIN	\N	\N	\N
150	2026-11-28 15:00:19.893429+06	2026-11-28 15:00:19.893429+06	22	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
151	2026-11-28 15:00:19.893429+06	2026-11-28 15:00:19.893429+06	22	3	t	\N	1	Super Admin	ADMIN	\N	\N	\N
152	2026-11-28 15:00:19.893429+06	2026-11-28 15:00:19.893429+06	22	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
153	2026-11-28 15:00:19.893429+06	2026-11-28 15:00:19.893429+06	22	5	t	\N	1	Super Admin	ADMIN	\N	\N	\N
154	2026-11-28 15:00:19.893429+06	2026-11-28 15:00:19.893429+06	22	6	f	\N	1	Super Admin	ADMIN	\N	\N	\N
155	2026-11-28 15:00:19.955502+06	2026-11-28 15:00:19.955502+06	23	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N
156	2026-11-28 15:00:19.955502+06	2026-11-28 15:00:19.955502+06	23	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
157	2026-11-28 15:00:19.955502+06	2026-11-28 15:00:19.955502+06	23	2	t	\N	1	Super Admin	ADMIN	\N	\N	\N
158	2026-11-28 15:00:19.955502+06	2026-11-28 15:00:19.955502+06	23	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
159	2026-11-28 15:00:19.955502+06	2026-11-28 15:00:19.955502+06	23	4	t	\N	1	Super Admin	ADMIN	\N	\N	\N
160	2026-11-28 15:00:19.955502+06	2026-11-28 15:00:19.955502+06	23	5	f	\N	1	Super Admin	ADMIN	\N	\N	\N
161	2026-11-28 15:00:19.955502+06	2026-11-28 15:00:19.955502+06	23	6	f	\N	1	Super Admin	ADMIN	\N	\N	\N
162	2026-11-28 15:00:20.053411+06	2026-11-28 15:00:20.053411+06	25	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N
163	2026-11-28 15:00:20.053411+06	2026-11-28 15:00:20.053411+06	25	1	t	\N	1	Super Admin	ADMIN	\N	\N	\N
164	2026-11-28 15:00:20.053411+06	2026-11-28 15:00:20.053411+06	25	2	t	\N	1	Super Admin	ADMIN	\N	\N	\N
165	2026-11-28 15:00:20.053411+06	2026-11-28 15:00:20.053411+06	25	3	t	\N	1	Super Admin	ADMIN	\N	\N	\N
166	2026-11-28 15:00:20.053411+06	2026-11-28 15:00:20.053411+06	25	4	t	\N	1	Super Admin	ADMIN	\N	\N	\N
167	2026-11-28 15:00:20.053411+06	2026-11-28 15:00:20.053411+06	25	5	f	\N	1	Super Admin	ADMIN	\N	\N	\N
168	2026-11-28 15:00:20.053411+06	2026-11-28 15:00:20.053411+06	25	6	f	\N	1	Super Admin	ADMIN	\N	\N	\N
169	2026-11-28 15:00:38.290236+06	2026-11-28 15:00:38.290236+06	26	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
170	2026-11-28 15:00:38.290236+06	2026-11-28 15:00:38.290236+06	26	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
171	2026-11-28 15:00:38.290236+06	2026-11-28 15:00:38.290236+06	26	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
172	2026-11-28 15:00:38.290236+06	2026-11-28 15:00:38.290236+06	26	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
173	2026-11-28 15:00:38.290236+06	2026-11-28 15:00:38.290236+06	26	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
174	2026-11-28 15:00:38.290236+06	2026-11-28 15:00:38.290236+06	26	5	f	\N	1	Super Admin	ADMIN	\N	\N	\N
175	2026-11-28 15:00:38.290236+06	2026-11-28 15:00:38.290236+06	26	6	t	\N	1	Super Admin	ADMIN	\N	\N	\N
176	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	28	0	f	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
177	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	28	1	f	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
178	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	28	2	f	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
179	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	28	3	f	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
180	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	28	4	f	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
181	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	28	5	f	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
182	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	28	6	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
183	2026-12-01 23:01:44.649917+06	2026-12-01 23:01:44.649917+06	29	0	f	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
184	2026-12-01 23:01:44.649917+06	2026-12-01 23:01:44.649917+06	29	1	f	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
185	2026-12-01 23:01:44.649917+06	2026-12-01 23:01:44.649917+06	29	2	f	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
186	2026-12-01 23:01:44.649917+06	2026-12-01 23:01:44.649917+06	29	3	f	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
187	2026-12-01 23:01:44.649917+06	2026-12-01 23:01:44.649917+06	29	4	f	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
188	2026-12-01 23:01:44.649917+06	2026-12-01 23:01:44.649917+06	29	5	f	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
189	2026-12-01 23:01:44.649917+06	2026-12-01 23:01:44.649917+06	29	6	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
197	2026-12-09 00:08:19.201758+06	2026-12-09 00:08:19.201758+06	31	0	f	\N	1	Super Admin	ADMIN	\N	\N	\N
198	2026-12-09 00:08:19.201758+06	2026-12-09 00:08:19.201758+06	31	1	f	\N	1	Super Admin	ADMIN	\N	\N	\N
199	2026-12-09 00:08:19.201758+06	2026-12-09 00:08:19.201758+06	31	2	f	\N	1	Super Admin	ADMIN	\N	\N	\N
200	2026-12-09 00:08:19.201758+06	2026-12-09 00:08:19.201758+06	31	3	f	\N	1	Super Admin	ADMIN	\N	\N	\N
201	2026-12-09 00:08:19.201758+06	2026-12-09 00:08:19.201758+06	31	4	f	\N	1	Super Admin	ADMIN	\N	\N	\N
202	2026-12-09 00:08:19.201758+06	2026-12-09 00:08:19.201758+06	31	5	f	\N	1	Super Admin	ADMIN	\N	\N	\N
203	2026-12-09 00:08:19.201758+06	2026-12-09 00:08:19.201758+06	31	6	f	\N	1	Super Admin	ADMIN	\N	\N	\N
\.


--
-- Data for Name: chamber_fee_rule; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.chamber_fee_rule (id, "createdAt", "updatedAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", "chamberId", kind, "withinValue", "withinUnit", fee) FROM stdin;
1	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	2	CONSULTATION	1	MONTH	700
2	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	3	CONSULTATION	1	MONTH	700
3	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	4	CONSULTATION	1	MONTH	700
4	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	5	CONSULTATION	1	MONTH	600
5	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	6	CONSULTATION	1	MONTH	500
6	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	7	CONSULTATION	1	MONTH	500
7	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	8	CONSULTATION	1	MONTH	500
8	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	9	CONSULTATION	1	MONTH	500
9	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	10	CONSULTATION	1	MONTH	700
10	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	11	CONSULTATION	1	MONTH	900
11	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	12	CONSULTATION	1	MONTH	900
12	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	13	CONSULTATION	1	MONTH	300
13	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	14	CONSULTATION	1	MONTH	300
14	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	15	CONSULTATION	1	MONTH	400
15	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	16	CONSULTATION	1	MONTH	600
16	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	17	CONSULTATION	1	MONTH	600
17	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	18	CONSULTATION	1	MONTH	350
18	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	19	CONSULTATION	1	MONTH	350
19	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	20	CONSULTATION	1	MONTH	250
20	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	22	CONSULTATION	1	MONTH	400
21	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	23	CONSULTATION	1	MONTH	300
22	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	25	CONSULTATION	1	MONTH	600
23	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	26	CONSULTATION	1	MONTH	350
24	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	27	CONSULTATION	1	MONTH	250
25	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	21	CONSULTATION	1	MONTH	500
27	2026-12-02 23:25:07.69711+06	2026-12-02 23:25:07.69711+06	\N	\N	\N	\N	\N	\N	\N	29	CONSULTATION	1	MONTH	400
26	2026-12-02 23:25:07.69711+06	2026-12-02 23:26:31.120218+06	2026-12-02 23:26:31.120218+06	\N	\N	\N	\N	\N	\N	28	CONSULTATION	1	MONTH	500
28	2026-12-02 23:26:31.120218+06	2026-12-02 23:26:43.37312+06	2026-12-02 23:26:43.37312+06	1	Super Admin	ADMIN	\N	\N	\N	28	CONSULTATION	1	MONTH	500
29	2026-12-02 23:26:31.120218+06	2026-12-02 23:26:43.37312+06	2026-12-02 23:26:43.37312+06	1	Super Admin	ADMIN	\N	\N	\N	28	REPORT	7	DAY	200
30	2026-12-02 23:26:43.37312+06	2026-12-02 23:26:43.37312+06	\N	1	Super Admin	ADMIN	\N	\N	\N	28	CONSULTATION	1	MONTH	500
\.


--
-- Data for Name: chamber_turn; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.chamber_turn (id, "createdAt", "updatedAt", "chamberDayId", "startTime", "endTime", "slotDurationMinutes", "maxPatients", "sortOrder", "isActive", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", "maxReportPatients") FROM stdin;
1	2026-11-25 15:30:38.351654+06	2026-11-25 15:30:38.351654+06	2	10:00:00	12:00:00	15	8	0	t	\N	\N	\N	\N	\N	\N	\N	\N
2	2026-11-25 15:30:38.351654+06	2026-11-25 15:30:38.351654+06	3	10:00:00	12:00:00	15	8	0	t	\N	\N	\N	\N	\N	\N	\N	\N
3	2026-11-25 15:30:38.351654+06	2026-11-25 15:30:38.351654+06	4	10:00:00	12:00:00	15	8	0	t	\N	\N	\N	\N	\N	\N	\N	\N
4	2026-11-25 15:30:38.351654+06	2026-11-25 15:30:38.351654+06	5	10:00:00	12:00:00	15	8	0	t	\N	\N	\N	\N	\N	\N	\N	\N
5	2026-11-25 15:30:38.351654+06	2026-11-25 15:30:38.351654+06	7	10:00:00	12:00:00	15	8	0	t	\N	\N	\N	\N	\N	\N	\N	\N
6	2026-11-28 05:50:19.369651+06	2026-11-28 05:50:19.369651+06	8	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
7	2026-11-28 05:50:19.369651+06	2026-11-28 05:50:19.369651+06	9	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
8	2026-11-28 05:50:19.369651+06	2026-11-28 05:50:19.369651+06	10	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
9	2026-11-28 05:50:19.369651+06	2026-11-28 05:50:19.369651+06	11	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
10	2026-11-28 05:50:19.369651+06	2026-11-28 05:50:19.369651+06	12	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
11	2026-11-28 05:50:19.471586+06	2026-11-28 05:50:19.471586+06	15	17:00:00	20:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
12	2026-11-28 05:50:19.471586+06	2026-11-28 05:50:19.471586+06	17	17:00:00	20:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
13	2026-11-28 05:50:19.471586+06	2026-11-28 05:50:19.471586+06	19	17:00:00	20:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
14	2026-11-28 05:50:19.561461+06	2026-11-28 05:50:19.561461+06	23	15:00:00	17:00:00	15	8	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
15	2026-11-28 05:50:19.561461+06	2026-11-28 05:50:19.561461+06	25	15:00:00	17:00:00	15	8	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
16	2026-11-28 05:50:19.561461+06	2026-11-28 05:50:19.561461+06	27	15:00:00	17:00:00	15	8	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
17	2026-11-28 05:50:19.654452+06	2026-11-28 05:50:19.654452+06	29	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
18	2026-11-28 05:50:19.654452+06	2026-11-28 05:50:19.654452+06	30	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
19	2026-11-28 05:50:19.654452+06	2026-11-28 05:50:19.654452+06	31	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
20	2026-11-28 05:50:19.654452+06	2026-11-28 05:50:19.654452+06	32	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
21	2026-11-28 05:50:19.654452+06	2026-11-28 05:50:19.654452+06	33	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
22	2026-11-28 05:50:19.714834+06	2026-11-28 05:50:19.714834+06	36	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
23	2026-11-28 05:50:19.714834+06	2026-11-28 05:50:19.714834+06	37	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
24	2026-11-28 05:50:19.714834+06	2026-11-28 05:50:19.714834+06	38	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
25	2026-11-28 05:50:19.714834+06	2026-11-28 05:50:19.714834+06	39	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
26	2026-11-28 05:50:19.714834+06	2026-11-28 05:50:19.714834+06	40	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
27	2026-11-28 05:50:19.778305+06	2026-11-28 05:50:19.778305+06	43	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
28	2026-11-28 05:50:19.778305+06	2026-11-28 05:50:19.778305+06	44	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
29	2026-11-28 05:50:19.778305+06	2026-11-28 05:50:19.778305+06	45	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
30	2026-11-28 05:50:19.778305+06	2026-11-28 05:50:19.778305+06	46	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
31	2026-11-28 05:50:19.778305+06	2026-11-28 05:50:19.778305+06	47	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
32	2026-11-28 05:50:19.82208+06	2026-11-28 05:50:19.82208+06	50	17:00:00	20:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
33	2026-11-28 05:50:19.82208+06	2026-11-28 05:50:19.82208+06	52	17:00:00	20:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
34	2026-11-28 05:50:19.82208+06	2026-11-28 05:50:19.82208+06	54	17:00:00	20:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
35	2026-11-28 05:50:19.88176+06	2026-11-28 05:50:19.88176+06	58	15:00:00	17:00:00	15	8	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
36	2026-11-28 05:50:19.88176+06	2026-11-28 05:50:19.88176+06	60	15:00:00	17:00:00	15	8	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
37	2026-11-28 05:50:19.88176+06	2026-11-28 05:50:19.88176+06	62	15:00:00	17:00:00	15	8	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
38	2026-11-28 05:50:19.937637+06	2026-11-28 05:50:19.937637+06	64	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
39	2026-11-28 05:50:19.937637+06	2026-11-28 05:50:19.937637+06	65	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
40	2026-11-28 05:50:19.937637+06	2026-11-28 05:50:19.937637+06	66	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
41	2026-11-28 05:50:19.937637+06	2026-11-28 05:50:19.937637+06	67	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
42	2026-11-28 05:50:19.937637+06	2026-11-28 05:50:19.937637+06	68	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
43	2026-11-28 05:50:20.00469+06	2026-11-28 05:50:20.00469+06	71	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
44	2026-11-28 05:50:20.00469+06	2026-11-28 05:50:20.00469+06	72	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
45	2026-11-28 05:50:20.00469+06	2026-11-28 05:50:20.00469+06	73	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
46	2026-11-28 05:50:20.00469+06	2026-11-28 05:50:20.00469+06	74	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
47	2026-11-28 05:50:20.00469+06	2026-11-28 05:50:20.00469+06	75	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
48	2026-11-28 05:50:20.044804+06	2026-11-28 05:50:20.044804+06	78	17:00:00	20:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
49	2026-11-28 05:50:20.044804+06	2026-11-28 05:50:20.044804+06	80	17:00:00	20:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
50	2026-11-28 05:50:20.044804+06	2026-11-28 05:50:20.044804+06	82	17:00:00	20:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
51	2026-11-28 05:50:20.086369+06	2026-11-28 05:50:20.086369+06	85	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
52	2026-11-28 05:50:20.086369+06	2026-11-28 05:50:20.086369+06	86	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
53	2026-11-28 05:50:20.086369+06	2026-11-28 05:50:20.086369+06	87	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
54	2026-11-28 05:50:20.086369+06	2026-11-28 05:50:20.086369+06	88	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
55	2026-11-28 05:50:20.086369+06	2026-11-28 05:50:20.086369+06	89	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
56	2026-11-28 05:50:20.139435+06	2026-11-28 05:50:20.139435+06	93	15:00:00	17:00:00	15	8	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
57	2026-11-28 05:50:20.139435+06	2026-11-28 05:50:20.139435+06	95	15:00:00	17:00:00	15	8	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
58	2026-11-28 05:50:20.139435+06	2026-11-28 05:50:20.139435+06	97	15:00:00	17:00:00	15	8	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
59	2026-11-28 05:50:20.198202+06	2026-11-28 05:50:20.198202+06	99	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
60	2026-11-28 05:50:20.198202+06	2026-11-28 05:50:20.198202+06	100	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
61	2026-11-28 05:50:20.198202+06	2026-11-28 05:50:20.198202+06	101	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
62	2026-11-28 05:50:20.198202+06	2026-11-28 05:50:20.198202+06	102	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
63	2026-11-28 05:50:20.198202+06	2026-11-28 05:50:20.198202+06	103	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
64	2026-11-28 05:50:20.244051+06	2026-11-28 05:50:20.244051+06	106	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
65	2026-11-28 05:50:20.244051+06	2026-11-28 05:50:20.244051+06	107	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
66	2026-11-28 05:50:20.244051+06	2026-11-28 05:50:20.244051+06	108	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
67	2026-11-28 05:50:20.244051+06	2026-11-28 05:50:20.244051+06	109	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
68	2026-11-28 05:50:20.244051+06	2026-11-28 05:50:20.244051+06	110	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
69	2026-11-28 05:50:20.281215+06	2026-11-28 05:50:20.281215+06	113	17:00:00	20:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
70	2026-11-28 05:50:20.281215+06	2026-11-28 05:50:20.281215+06	115	17:00:00	20:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
71	2026-11-28 05:50:20.281215+06	2026-11-28 05:50:20.281215+06	117	17:00:00	20:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
72	2026-11-28 05:50:20.322533+06	2026-11-28 05:50:20.322533+06	120	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
73	2026-11-28 05:50:20.322533+06	2026-11-28 05:50:20.322533+06	121	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
74	2026-11-28 05:50:20.322533+06	2026-11-28 05:50:20.322533+06	122	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
75	2026-11-28 05:50:20.322533+06	2026-11-28 05:50:20.322533+06	123	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
76	2026-11-28 05:50:20.322533+06	2026-11-28 05:50:20.322533+06	124	09:00:00	12:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
77	2026-11-28 05:50:20.375296+06	2026-11-28 05:50:20.375296+06	128	15:00:00	17:00:00	15	8	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
78	2026-11-28 05:50:20.375296+06	2026-11-28 05:50:20.375296+06	130	15:00:00	17:00:00	15	8	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
79	2026-11-28 05:50:20.375296+06	2026-11-28 05:50:20.375296+06	132	15:00:00	17:00:00	15	8	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
80	2026-11-28 05:50:20.467772+06	2026-11-28 05:50:20.467772+06	134	17:00:00	20:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
81	2026-11-28 05:50:20.467772+06	2026-11-28 05:50:20.467772+06	136	17:00:00	20:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
82	2026-11-28 05:50:20.467772+06	2026-11-28 05:50:20.467772+06	138	17:00:00	20:00:00	15	12	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
88	2026-11-28 15:00:19.893429+06	2026-11-28 15:00:19.893429+06	148	20:30:00	22:00:00	15	6	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
89	2026-11-28 15:00:19.893429+06	2026-11-28 15:00:19.893429+06	150	20:30:00	22:00:00	15	6	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
90	2026-11-28 15:00:19.893429+06	2026-11-28 15:00:19.893429+06	152	20:30:00	22:00:00	15	6	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
91	2026-11-28 15:00:19.893429+06	2026-11-28 15:00:19.893429+06	154	20:30:00	22:00:00	15	6	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
92	2026-11-28 15:00:19.955502+06	2026-11-28 15:00:19.955502+06	156	21:00:00	23:00:00	15	6	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
93	2026-11-28 15:00:19.955502+06	2026-11-28 15:00:19.955502+06	158	21:00:00	23:00:00	15	6	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
94	2026-11-28 15:00:19.955502+06	2026-11-28 15:00:19.955502+06	160	21:00:00	23:00:00	15	6	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
95	2026-11-28 15:00:19.955502+06	2026-11-28 15:00:19.955502+06	161	21:00:00	23:00:00	15	6	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
96	2026-11-28 15:00:20.053411+06	2026-11-28 15:00:20.053411+06	167	10:00:00	13:00:00	15	6	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
97	2026-11-28 15:00:20.053411+06	2026-11-28 15:00:20.053411+06	168	10:00:00	13:00:00	15	6	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
98	2026-11-28 15:00:38.290236+06	2026-11-28 15:00:38.290236+06	169	21:00:00	22:00:00	15	4	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
99	2026-11-28 15:00:38.290236+06	2026-11-28 15:00:38.290236+06	170	21:00:00	22:00:00	15	4	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
100	2026-11-28 15:00:38.290236+06	2026-11-28 15:00:38.290236+06	171	21:00:00	22:00:00	15	4	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
101	2026-11-28 15:00:38.290236+06	2026-11-28 15:00:38.290236+06	172	21:00:00	22:00:00	15	4	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
102	2026-11-28 15:00:38.290236+06	2026-11-28 15:00:38.290236+06	173	21:00:00	22:00:00	15	4	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
103	2026-11-28 15:00:38.290236+06	2026-11-28 15:00:38.290236+06	174	21:00:00	22:00:00	15	4	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
83	2026-11-28 15:00:19.753901+06	2026-12-01 01:08:27.638814+06	141	21:00:00	22:30:00	15	6	0	t	\N	1	Super Admin	ADMIN	2	Dr. Tanvir Ahmed	DOCTOR	\N
84	2026-11-28 15:00:19.753901+06	2026-12-01 01:08:27.638814+06	142	21:00:00	22:30:00	15	6	0	t	\N	1	Super Admin	ADMIN	2	Dr. Tanvir Ahmed	DOCTOR	\N
85	2026-11-28 15:00:19.753901+06	2026-12-01 01:08:27.638814+06	143	21:00:00	22:30:00	15	6	0	t	\N	1	Super Admin	ADMIN	2	Dr. Tanvir Ahmed	DOCTOR	\N
86	2026-11-28 15:00:19.753901+06	2026-12-01 01:08:27.638814+06	144	21:00:00	22:30:00	15	6	0	t	\N	1	Super Admin	ADMIN	2	Dr. Tanvir Ahmed	DOCTOR	\N
87	2026-11-28 15:00:19.753901+06	2026-12-01 01:08:27.638814+06	145	21:00:00	22:30:00	15	6	0	t	\N	1	Super Admin	ADMIN	2	Dr. Tanvir Ahmed	DOCTOR	\N
104	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	176	10:00:00	13:00:00	15	12	0	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
105	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	176	17:00:00	21:00:00	15	16	1	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
106	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	177	10:00:00	13:00:00	15	12	0	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
107	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	177	17:00:00	21:00:00	15	16	1	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
108	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	178	10:00:00	13:00:00	15	12	0	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
109	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	178	17:00:00	21:00:00	15	16	1	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
110	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	179	10:00:00	13:00:00	15	12	0	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
111	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	179	17:00:00	21:00:00	15	16	1	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
112	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	180	10:00:00	13:00:00	15	12	0	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
113	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	180	17:00:00	21:00:00	15	16	1	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
114	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	181	10:00:00	13:00:00	15	12	0	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
115	2026-12-01 23:01:44.581559+06	2026-12-01 23:01:44.581559+06	181	17:00:00	21:00:00	15	16	1	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
116	2026-12-01 23:01:44.649917+06	2026-12-01 23:01:44.649917+06	183	22:00:00	23:00:00	15	4	0	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
117	2026-12-01 23:01:44.649917+06	2026-12-01 23:01:44.649917+06	184	22:00:00	23:00:00	15	4	0	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
118	2026-12-01 23:01:44.649917+06	2026-12-01 23:01:44.649917+06	185	22:00:00	23:00:00	15	4	0	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
119	2026-12-01 23:01:44.649917+06	2026-12-01 23:01:44.649917+06	186	22:00:00	23:00:00	15	4	0	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
120	2026-12-01 23:01:44.649917+06	2026-12-01 23:01:44.649917+06	187	22:00:00	23:00:00	15	4	0	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
121	2026-12-01 23:01:44.649917+06	2026-12-01 23:01:44.649917+06	188	22:00:00	23:00:00	15	4	0	t	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N	\N
129	2026-12-09 00:08:19.201758+06	2026-12-09 00:08:19.201758+06	197	00:00:00	23:50:00	10	143	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
130	2026-12-09 00:08:19.201758+06	2026-12-09 00:08:19.201758+06	198	00:00:00	23:50:00	10	143	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
131	2026-12-09 00:08:19.201758+06	2026-12-09 00:08:19.201758+06	199	00:00:00	23:50:00	10	143	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
132	2026-12-09 00:08:19.201758+06	2026-12-09 00:08:19.201758+06	200	00:00:00	23:50:00	10	143	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
133	2026-12-09 00:08:19.201758+06	2026-12-09 00:08:19.201758+06	201	00:00:00	23:50:00	10	143	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
134	2026-12-09 00:08:19.201758+06	2026-12-09 00:08:19.201758+06	202	00:00:00	23:50:00	10	143	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
135	2026-12-09 00:08:19.201758+06	2026-12-09 00:08:19.201758+06	203	00:00:00	23:50:00	10	143	0	t	\N	1	Super Admin	ADMIN	\N	\N	\N	\N
\.


--
-- Data for Name: degree; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.degree (id, "createdAt", "updatedAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", name, "nameBN", title, "titleBN", description, "descriptionBN", value, icon, "isActive") FROM stdin;
1	2026-11-28 05:25:08.409481+06	2026-11-28 05:25:08.409481+06	\N	\N	\N	\N	\N	\N	\N	FCPS (Medicine)	\N	\N	\N	\N	\N	fcps-medicine	\N	t
2	2026-11-28 05:25:08.409481+06	2026-11-28 05:25:08.409481+06	\N	\N	\N	\N	\N	\N	\N	MBBS	\N	\N	\N	\N	\N	mbbs	\N	t
3	2026-11-28 05:48:35.238808+06	2026-11-28 05:48:35.238808+06	\N	1	Super Admin	ADMIN	\N	\N	\N	MD	এমডি	\N	\N	\N	\N	md	\N	t
4	2026-11-28 05:48:35.255104+06	2026-11-28 05:48:35.255104+06	\N	1	Super Admin	ADMIN	\N	\N	\N	MS	এমএস	\N	\N	\N	\N	ms	\N	t
5	2026-11-28 05:48:35.266116+06	2026-11-28 05:48:35.266116+06	\N	1	Super Admin	ADMIN	\N	\N	\N	DCH	ডিসিএইচ	\N	\N	\N	\N	dch	\N	t
6	2026-11-28 05:48:35.28593+06	2026-11-28 05:48:35.28593+06	\N	1	Super Admin	ADMIN	\N	\N	\N	DGO	ডিজিও	\N	\N	\N	\N	dgo	\N	t
\.


--
-- Data for Name: diagnosis; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.diagnosis (id, "createdAt", "updatedAt", "appointmentId", "doctorId", status, "mealInstruction", "followUpComment", "followUpDay", "followUpDate", "completedAt", "pdfFileKey", "pdfGeneratedAt", "smsSentAt", "textSmsSentAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", "templateId", sequence) FROM stdin;
1	2026-12-01 23:01:45.297249+06	2026-12-01 23:06:28.651525+06	3	13	COMPLETED	\N	\N	7	2026-12-08	2026-12-01 23:06:24.477+06	doctor/prescription/9ccc9323-f29a-48c4-9a8f-2e219fe6065b.pdf	2026-12-01 23:06:28.65+06	\N	\N	\N	13	Dr. Sample Doctor	DOCTOR	13	Dr. Sample Doctor	DOCTOR	\N	1
2	2026-12-08 18:13:56.356938+06	2026-12-08 18:13:56.356938+06	1	1	DRAFT	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	1	Dr. Ayesha Rahman	DOCTOR	\N	\N	\N	\N	1
3	2026-12-09 00:45:24.376667+06	2026-12-09 00:46:49.668235+06	11	14	COMPLETED	\N	\N	\N	\N	2026-12-09 00:46:43.277+06	doctor/prescription/b806790b-e569-4a99-a0d3-b423d77a5385.pdf	2026-12-09 00:46:49.666+06	\N	\N	\N	14	Dr. Call Demo	DOCTOR	14	Dr. Call Demo	DOCTOR	\N	1
\.


--
-- Data for Name: diagnosis_item; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.diagnosis_item (id, "createdAt", "updatedAt", "diagnosisId", kind, text, code, "sortOrder", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType") FROM stdin;
1	2026-12-01 23:01:45.397819+06	2026-12-01 23:01:45.397819+06	1	CHIEF_COMPLAINT	Fever for 3 days	\N	0	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
2	2026-12-01 23:01:45.397819+06	2026-12-01 23:01:45.397819+06	1	CHIEF_COMPLAINT	Sore throat	\N	1	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
3	2026-12-01 23:01:45.397819+06	2026-12-01 23:01:45.397819+06	1	DIAGNOSIS	Upper respiratory tract infection	\N	2	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
4	2026-12-01 23:01:45.397819+06	2026-12-01 23:01:45.397819+06	1	LAB_TEST	CBC	\N	3	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
5	2026-12-01 23:01:45.397819+06	2026-12-01 23:01:45.397819+06	1	ADVICE	Drink plenty of water	\N	4	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
6	2026-12-01 23:01:45.397819+06	2026-12-01 23:01:45.397819+06	1	ADVICE	Rest for two days	\N	5	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
18	2026-12-09 00:46:30.197203+06	2026-12-09 00:46:30.197203+06	3	CHIEF_COMPLAINT	Fever for 3 Days	\N	0	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
19	2026-12-09 00:46:30.197203+06	2026-12-09 00:46:30.197203+06	3	CHIEF_COMPLAINT	Cold	\N	1	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
\.


--
-- Data for Name: diagnosis_medicine; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.diagnosis_medicine (id, "createdAt", "updatedAt", "diagnosisId", "sortOrder", "medicineId", "doctorMedicineId", "brandName", "genericName", manufacturer, strength, dosage, dar, frequency, duration, instruction, "isChronic", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType") FROM stdin;
1	2026-12-01 23:01:45.397819+06	2026-12-01 23:01:45.397819+06	1	0	\N	\N	Sample Medicine A 500 mg	\N	\N	\N	\N	\N	1+0+1	5 days	After meal	f	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
2	2026-12-01 23:01:45.397819+06	2026-12-01 23:01:45.397819+06	1	1	\N	\N	Sample Medicine B 10 mg	\N	\N	\N	\N	\N	0+0+1	7 days	At night	f	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
10	2026-12-09 00:46:30.197203+06	2026-12-09 00:46:30.197203+06	3	0	\N	\N	Napa	\N	\N	\N	\N	\N	1+0+1	1 Month	\N	f	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
11	2026-12-09 00:46:30.197203+06	2026-12-09 00:46:30.197203+06	3	1	\N	\N	Ava Spray	\N	\N	\N	\N	\N	1+0+1	1 Month	\N	f	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N
\.


--
-- Data for Name: district; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.district (id, "createdAt", "updatedAt", name, "nameBN", "isActive", "divisionId", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType") FROM stdin;
1	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Dhaka	ঢাকা	t	1	\N	\N	\N	\N	\N	\N	\N
2	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Gazipur	গাজীপুর	t	1	\N	\N	\N	\N	\N	\N	\N
3	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Kishoreganj	কিশোরগঞ্জ	t	1	\N	\N	\N	\N	\N	\N	\N
4	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Manikganj	মানিকগঞ্জ	t	1	\N	\N	\N	\N	\N	\N	\N
5	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Munshiganj	মুন্সীগঞ্জ	t	1	\N	\N	\N	\N	\N	\N	\N
6	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Narayanganj	নারায়ণগঞ্জ	t	1	\N	\N	\N	\N	\N	\N	\N
7	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Narsingdi	নরসিংদী	t	1	\N	\N	\N	\N	\N	\N	\N
8	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Tangail	টাঙ্গাইল	t	1	\N	\N	\N	\N	\N	\N	\N
9	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Faridpur	ফরিদপুর	t	1	\N	\N	\N	\N	\N	\N	\N
10	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Gopalganj	গোপালগঞ্জ	t	1	\N	\N	\N	\N	\N	\N	\N
11	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Madaripur	মাদারীপুর	t	1	\N	\N	\N	\N	\N	\N	\N
12	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Rajbari	রাজবাড়ী	t	1	\N	\N	\N	\N	\N	\N	\N
13	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Shariatpur	শরীয়তপুর	t	1	\N	\N	\N	\N	\N	\N	\N
14	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Chattogram	চট্টগ্রাম	t	2	\N	\N	\N	\N	\N	\N	\N
15	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Cox's Bazar	কক্সবাজার	t	2	\N	\N	\N	\N	\N	\N	\N
16	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Cumilla	কুমিল্লা	t	2	\N	\N	\N	\N	\N	\N	\N
17	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Feni	ফেনী	t	2	\N	\N	\N	\N	\N	\N	\N
18	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Brahmanbaria	ব্রাহ্মণবাড়িয়া	t	2	\N	\N	\N	\N	\N	\N	\N
19	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Rangamati	রাঙ্গামাটি	t	2	\N	\N	\N	\N	\N	\N	\N
20	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Noakhali	নোয়াখালী	t	2	\N	\N	\N	\N	\N	\N	\N
21	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Chandpur	চাঁদপুর	t	2	\N	\N	\N	\N	\N	\N	\N
22	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Lakshmipur	লক্ষ্মীপুর	t	2	\N	\N	\N	\N	\N	\N	\N
23	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Khagrachhari	খাগড়াছড়ি	t	2	\N	\N	\N	\N	\N	\N	\N
24	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Bandarban	বান্দরবান	t	2	\N	\N	\N	\N	\N	\N	\N
25	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Rajshahi	রাজশাহী	t	3	\N	\N	\N	\N	\N	\N	\N
26	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Bogura	বগুড়া	t	3	\N	\N	\N	\N	\N	\N	\N
27	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Joypurhat	জয়পুরহাট	t	3	\N	\N	\N	\N	\N	\N	\N
28	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Naogaon	নওগাঁ	t	3	\N	\N	\N	\N	\N	\N	\N
29	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Natore	নাটোর	t	3	\N	\N	\N	\N	\N	\N	\N
30	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Chapainawabganj	চাঁপাইনবাবগঞ্জ	t	3	\N	\N	\N	\N	\N	\N	\N
31	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Pabna	পাবনা	t	3	\N	\N	\N	\N	\N	\N	\N
32	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Sirajganj	সিরাজগঞ্জ	t	3	\N	\N	\N	\N	\N	\N	\N
33	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Khulna	খুলনা	t	4	\N	\N	\N	\N	\N	\N	\N
34	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Bagerhat	বাগেরহাট	t	4	\N	\N	\N	\N	\N	\N	\N
35	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Chuadanga	চুয়াডাঙ্গা	t	4	\N	\N	\N	\N	\N	\N	\N
36	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Jashore	যশোর	t	4	\N	\N	\N	\N	\N	\N	\N
37	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Jhenaidah	ঝিনাইদহ	t	4	\N	\N	\N	\N	\N	\N	\N
38	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Kushtia	কুষ্টিয়া	t	4	\N	\N	\N	\N	\N	\N	\N
39	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Magura	মাগুরা	t	4	\N	\N	\N	\N	\N	\N	\N
40	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Meherpur	মেহেরপুর	t	4	\N	\N	\N	\N	\N	\N	\N
41	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Narail	নড়াইল	t	4	\N	\N	\N	\N	\N	\N	\N
42	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Satkhira	সাতক্ষীরা	t	4	\N	\N	\N	\N	\N	\N	\N
43	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Barishal	বরিশাল	t	5	\N	\N	\N	\N	\N	\N	\N
44	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Barguna	বরগুনা	t	5	\N	\N	\N	\N	\N	\N	\N
45	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Bhola	ভোলা	t	5	\N	\N	\N	\N	\N	\N	\N
46	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Jhalokati	ঝালকাঠি	t	5	\N	\N	\N	\N	\N	\N	\N
47	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Patuakhali	পটুয়াখালী	t	5	\N	\N	\N	\N	\N	\N	\N
48	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Pirojpur	পিরোজপুর	t	5	\N	\N	\N	\N	\N	\N	\N
49	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Sylhet	সিলেট	t	6	\N	\N	\N	\N	\N	\N	\N
50	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Habiganj	হবিগঞ্জ	t	6	\N	\N	\N	\N	\N	\N	\N
51	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Moulvibazar	মৌলভীবাজার	t	6	\N	\N	\N	\N	\N	\N	\N
52	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Sunamganj	সুনামগঞ্জ	t	6	\N	\N	\N	\N	\N	\N	\N
53	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Rangpur	রংপুর	t	7	\N	\N	\N	\N	\N	\N	\N
54	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Dinajpur	দিনাজপুর	t	7	\N	\N	\N	\N	\N	\N	\N
55	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Gaibandha	গাইবান্ধা	t	7	\N	\N	\N	\N	\N	\N	\N
56	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Kurigram	কুড়িগ্রাম	t	7	\N	\N	\N	\N	\N	\N	\N
57	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Lalmonirhat	লালমনিরহাট	t	7	\N	\N	\N	\N	\N	\N	\N
58	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Nilphamari	নীলফামারী	t	7	\N	\N	\N	\N	\N	\N	\N
59	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Panchagarh	পঞ্চগড়	t	7	\N	\N	\N	\N	\N	\N	\N
60	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Thakurgaon	ঠাকুরগাঁও	t	7	\N	\N	\N	\N	\N	\N	\N
61	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Mymensingh	ময়মনসিংহ	t	8	\N	\N	\N	\N	\N	\N	\N
62	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Jamalpur	জামালপুর	t	8	\N	\N	\N	\N	\N	\N	\N
63	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Netrokona	নেত্রকোণা	t	8	\N	\N	\N	\N	\N	\N	\N
64	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Sherpur	শেরপুর	t	8	\N	\N	\N	\N	\N	\N	\N
\.


--
-- Data for Name: division; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.division (id, "createdAt", "updatedAt", name, "nameBN", "isActive", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType") FROM stdin;
1	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Dhaka	ঢাকা	t	\N	\N	\N	\N	\N	\N	\N
2	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Chattogram	চট্টগ্রাম	t	\N	\N	\N	\N	\N	\N	\N
3	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Rajshahi	রাজশাহী	t	\N	\N	\N	\N	\N	\N	\N
4	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Khulna	খুলনা	t	\N	\N	\N	\N	\N	\N	\N
5	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Barishal	বরিশাল	t	\N	\N	\N	\N	\N	\N	\N
6	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Sylhet	সিলেট	t	\N	\N	\N	\N	\N	\N	\N
7	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Rangpur	রংপুর	t	\N	\N	\N	\N	\N	\N	\N
8	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Mymensingh	ময়মনসিংহ	t	\N	\N	\N	\N	\N	\N	\N
\.


--
-- Data for Name: doctor; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.doctor (id, "createdAt", "updatedAt", "accountId", name, "nameBN", "profilePicUrl", "signatureUrl", experience, "bmdcCode", "bmdcExpiryDate", "workingAt", "workingAtBN", biography, "biographyBN", "consultationDurationMinutes", "defaultFollowUpDays", "isActive", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", fee, "followupFee", commission, "followupCommission", "isVisible", "workDays", "profilePicPath", "signaturePath", "specialityIds", "degreeIds", "hospitalIds", status, "presentDivisionId", "presentDistrictId", "presentAreaId", "presentSubAreaId", "presentAddress", "permanentDivisionId", "permanentDistrictId", "permanentAreaId", "permanentSubAreaId", "permanentAddress", "accessKey") FROM stdin;
1	2026-11-25 15:30:36.858295+06	2026-11-28 05:32:50.650549+06	2	Dr. Ayesha Rahman	??. ?????? ?????	\N	\N	12	BMDC-A-1001	\N	Dhaka Medical College Hospital	\N	\N	\N	15	7	t	\N	\N	\N	\N	1	Super Admin	ADMIN	0	0	\N	10	t	\N	\N	\N	{1}	{2,1}	{}	APPROVED	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	52NYWG
3	2026-11-28 05:48:35.890582+06	2026-11-28 05:48:35.890582+06	6	Dr. Nusrat Jahan	ডা. নুসরাত জাহান	\N	\N	11	DEMO-0002	\N	Green Valley General Hospital	\N	\N	\N	15	7	t	\N	1	Super Admin	ADMIN	\N	\N	\N	1000	600	\N	10	t	{0,1,2,3,4}	\N	\N	{4}	{2,6}	{3}	APPROVED	1	1	\N	\N	\N	\N	\N	\N	\N	\N	QCBX45
4	2026-11-28 05:48:36.292267+06	2026-11-28 05:48:36.292267+06	7	Dr. Mahmudul Hasan	ডা. মাহমুদুল হাসান	\N	\N	9	DEMO-0003	\N	Riverside Specialized Hospital	\N	\N	\N	15	7	t	\N	1	Super Admin	ADMIN	\N	\N	\N	800	500	\N	10	t	{0,1,2,3,4}	\N	\N	{5}	{2,5}	{4}	APPROVED	1	1	\N	\N	\N	\N	\N	\N	\N	\N	35A5Y9
5	2026-11-28 05:48:36.677436+06	2026-11-28 05:48:36.677436+06	8	Dr. Farzana Akter	ডা. ফারজানা আক্তার	\N	\N	8	DEMO-0004	\N	Riverside Specialized Hospital	\N	\N	\N	15	7	t	\N	1	Super Admin	ADMIN	\N	\N	\N	900	500	\N	10	t	{0,1,2,3,4}	\N	\N	{6}	{2,3}	{4,6}	APPROVED	1	1	\N	\N	\N	\N	\N	\N	\N	\N	MLE2KT
6	2026-11-28 05:48:37.023318+06	2026-11-28 05:48:37.023318+06	9	Dr. Imran Chowdhury	ডা. ইমরান চৌধুরী	\N	\N	13	DEMO-0005	\N	Port City Medical Centre	\N	\N	\N	15	7	t	\N	1	Super Admin	ADMIN	\N	\N	\N	1100	700	\N	10	t	{0,1,2,3,4}	\N	\N	{7}	{2,4}	{6}	APPROVED	2	14	\N	\N	\N	\N	\N	\N	\N	\N	7FP5CR
7	2026-11-28 05:48:37.349099+06	2026-11-28 05:48:37.349099+06	10	Dr. Sharmin Sultana	ডা. শারমিন সুলতানা	\N	\N	17	DEMO-0006	\N	Green Valley General Hospital	\N	\N	\N	15	7	t	\N	1	Super Admin	ADMIN	\N	\N	\N	1500	900	\N	10	t	{0,1,2,3,4}	\N	\N	{10}	{2,1,3}	{3,4}	APPROVED	1	1	\N	\N	\N	\N	\N	\N	\N	\N	AGE72M
12	2026-11-28 05:48:38.946041+06	2026-11-28 05:48:38.946041+06	15	Dr. Shahed Alam	ডা. শাহেদ আলম	\N	\N	4	DEMO-0011	\N	\N	\N	\N	\N	15	7	t	\N	1	Super Admin	ADMIN	\N	\N	\N	400	250	\N	10	t	{0,1,2,3,4}	\N	\N	{1}	{2}	{}	SUSPENDED	1	1	\N	\N	\N	\N	\N	\N	\N	\N	Q5ZG7T
8	2026-11-28 05:48:37.699468+06	2026-11-28 05:48:37.699468+06	11	Dr. Rafiqul Islam	ডা. রফিকুল ইসলাম	\N	\N	6	DEMO-0007	\N	Surma Valley Hospital	\N	\N	\N	15	7	t	\N	1	Super Admin	ADMIN	\N	\N	\N	500	300	\N	10	t	{0,1,2,3,4}	\N	\N	{1}	{2}	{7}	APPROVED	6	49	\N	\N	\N	\N	\N	\N	\N	\N	SY6NV5
9	2026-11-28 05:48:38.036325+06	2026-11-28 05:48:38.036325+06	12	Dr. Sadia Karim	ডা. সাদিয়া করিম	\N	\N	7	DEMO-0008	\N	North Bengal Care Hospital	\N	\N	\N	15	7	t	\N	1	Super Admin	ADMIN	\N	\N	\N	700	400	\N	10	t	{0,1,2,3,4}	\N	\N	{8}	{2,4}	{8}	PENDING	3	25	\N	\N	\N	\N	\N	\N	\N	\N	KYW2BC
10	2026-11-28 05:48:38.369517+06	2026-11-28 05:48:38.369517+06	13	Dr. Kamrul Hossain	ডা. কামরুল হোসেন	\N	\N	10	DEMO-0009	\N	Surma Valley Hospital	\N	\N	\N	15	7	t	\N	1	Super Admin	ADMIN	\N	\N	\N	1000	600	\N	10	t	{0,1,2,3,4}	\N	\N	{11}	{2,3}	{7,8}	PENDING	6	49	\N	\N	\N	\N	\N	\N	\N	\N	DWS24R
11	2026-11-28 05:48:38.662155+06	2026-11-28 05:48:38.662155+06	14	Dr. Anika Rahman	ডা. আনিকা রহমান	\N	\N	5	DEMO-0010	\N	Sunrise Heart Centre	\N	\N	\N	15	7	t	\N	1	Super Admin	ADMIN	\N	\N	\N	600	350	\N	10	t	{0,1,2,3,4}	\N	\N	{9}	{2,4}	{5}	APPROVED	1	1	\N	\N	\N	\N	\N	\N	\N	\N	JBTDAZ
2	2026-11-28 05:48:35.444085+06	2026-12-01 02:27:00.167839+06	5	Dr. Tanvir Ahmed	ডা. তানভীর আহমেদ	\N	\N	15	DEMO-0001	\N	Sunrise Heart Centre	\N	\N	\N	15	7	t	\N	1	Super Admin	ADMIN	2	Dr. Tanvir Ahmed	DOCTOR	1200	700	\N	10	t	{0,1,2,3,4}	\N	\N	{3}	{2,3}	{5,3}	APPROVED	1	1	\N	\N	\N	\N	\N	\N	\N	\N	PU5VLX
13	2026-12-01 23:01:29.08162+06	2026-12-01 23:01:29.08162+06	22	Dr. Sample Doctor	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	15	\N	t	\N	1	Super Admin	ADMIN	\N	\N	\N	800	500	\N	10	t	\N	\N	\N	{2}	{2}	{}	APPROVED	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	N7VLLN
14	2026-12-09 00:08:18.800728+06	2026-12-09 00:08:18.800728+06	30	Dr. Call Demo	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	15	\N	t	\N	1	Super Admin	ADMIN	\N	\N	\N	500	0	\N	10	t	\N	\N	\N	{}	{}	{}	APPROVED	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	AR8WEC
\.


--
-- Data for Name: doctor_medicine; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.doctor_medicine (id, "createdAt", "updatedAt", "doctorId", "medicineId", manufacturer, "brandName", "genericName", strength, dosage, dar, frequency, duration, instruction, "isChronic", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType") FROM stdin;
\.


--
-- Data for Name: doctor_off_date; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.doctor_off_date (id, "createdAt", "updatedAt", "doctorId", date, reason, "reasonBN", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType") FROM stdin;
\.


--
-- Data for Name: doctor_patient; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.doctor_patient (id, "createdAt", "updatedAt", "doctorId", "patientId", "isActive", "deactivatedAt", "creatorType", "createdBy", "deletedAt", "creatorName", "updatedBy", "updaterName", "updaterType", approval) FROM stdin;
1	2026-11-25 15:30:38.308225+06	2026-11-25 15:30:38.308225+06	1	1	t	\N	ADMIN	1	\N	\N	\N	\N	\N	APPROVED
2	2026-11-28 15:04:18.154345+06	2026-11-28 15:04:18.154345+06	7	2	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
3	2026-11-28 15:04:18.154345+06	2026-11-28 15:04:18.154345+06	5	2	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
4	2026-11-28 15:04:18.154345+06	2026-11-28 15:04:18.154345+06	11	2	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
5	2026-11-28 15:04:18.179914+06	2026-11-28 15:04:18.179914+06	5	3	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
6	2026-11-28 15:04:18.179914+06	2026-11-28 15:04:18.179914+06	4	3	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
7	2026-11-28 15:04:18.179914+06	2026-11-28 15:04:18.179914+06	8	3	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
8	2026-11-28 15:04:18.196452+06	2026-11-28 15:04:18.196452+06	4	4	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
9	2026-11-28 15:04:18.196452+06	2026-11-28 15:04:18.196452+06	3	4	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
10	2026-11-28 15:04:18.196452+06	2026-11-28 15:04:18.196452+06	6	4	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
11	2026-11-28 15:04:18.221358+06	2026-11-28 15:04:18.221358+06	3	5	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
12	2026-11-28 15:04:18.221358+06	2026-11-28 15:04:18.221358+06	2	5	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
13	2026-11-28 15:04:18.221358+06	2026-11-28 15:04:18.221358+06	1	5	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
14	2026-11-28 15:04:18.242893+06	2026-11-28 15:04:18.242893+06	2	6	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
15	2026-11-28 15:04:18.242893+06	2026-11-28 15:04:18.242893+06	7	6	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
16	2026-11-28 15:04:18.242893+06	2026-11-28 15:04:18.242893+06	11	6	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
17	2026-11-28 15:04:18.262108+06	2026-11-28 15:04:18.262108+06	7	7	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
18	2026-11-28 15:04:18.262108+06	2026-11-28 15:04:18.262108+06	5	7	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
19	2026-11-28 15:04:18.262108+06	2026-11-28 15:04:18.262108+06	8	7	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
20	2026-11-28 15:04:18.281927+06	2026-11-28 15:04:18.281927+06	7	1	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
21	2026-11-28 15:04:18.29399+06	2026-11-28 15:04:18.29399+06	5	1	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
22	2026-11-28 15:04:18.307594+06	2026-11-28 15:04:18.307594+06	4	1	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
23	2026-11-28 15:04:18.318642+06	2026-11-28 15:04:18.318642+06	3	1	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
24	2026-11-28 15:04:18.33485+06	2026-11-28 15:04:18.33485+06	2	1	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
25	2026-12-01 23:01:44.674617+06	2026-12-01 23:01:44.674617+06	13	8	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
26	2026-12-01 23:01:44.698858+06	2026-12-01 23:01:44.698858+06	13	9	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
27	2026-12-01 23:01:44.711984+06	2026-12-01 23:01:44.711984+06	13	10	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
28	2026-12-01 23:01:44.724425+06	2026-12-01 23:01:44.724425+06	13	11	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
29	2026-12-01 23:01:44.738254+06	2026-12-01 23:01:44.738254+06	13	12	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
30	2026-12-01 23:01:44.75601+06	2026-12-01 23:01:44.75601+06	13	13	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
31	2026-12-09 00:08:19.313047+06	2026-12-09 00:08:19.313047+06	14	14	t	\N	ADMIN	1	\N	Super Admin	\N	\N	\N	APPROVED
\.


--
-- Data for Name: doctor_saved_item; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.doctor_saved_item (id, "createdAt", "updatedAt", "doctorId", kind, text, "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType") FROM stdin;
\.


--
-- Data for Name: doctor_staff; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.doctor_staff (id, "createdAt", "updatedAt", "accountId", "doctorId", name, "nameBN", "isActive", "creatorType", "createdBy", "deletedAt", "creatorName", "updatedBy", "updaterName", "updaterType", "profilePicPath", "profilePicUrl", "signaturePath", "signatureUrl", "presentDivisionId", "presentDistrictId", "presentAreaId", "presentSubAreaId", "presentAddress", "permanentDivisionId", "permanentDistrictId", "permanentAreaId", "permanentSubAreaId", "permanentAddress") FROM stdin;
1	2026-11-25 15:30:37.609618+06	2026-11-25 15:30:37.609618+06	3	1	Rahim Uddin	???? ??????	t	ADMIN	1	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
2	2026-12-01 23:01:45.075929+06	2026-12-01 23:01:45.075929+06	29	13	Sample Assistant	\N	t	DOCTOR	13	\N	Dr. Sample Doctor	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
\.


--
-- Data for Name: drug_history; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.drug_history (id, "createdAt", "updatedAt", "diagnosisId", "appointmentId", "patientId", "doctorId", date, "creatorType", "createdBy", drug, "reportedBy", "deletedAt", "creatorName", "updatedBy", "updaterName", "updaterType") FROM stdin;
\.


--
-- Data for Name: family_history; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.family_history (id, "createdAt", "updatedAt", "diagnosisId", "appointmentId", "patientId", "doctorId", date, "creatorType", "createdBy", history, "deletedAt", "creatorName", "updatedBy", "updaterName", "updaterType") FROM stdin;
\.


--
-- Data for Name: hospital; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.hospital (id, "createdAt", "updatedAt", name, "nameBN", address, "addressBN", description, "descriptionBN", "isActive", "divisionId", "districtId", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", "imagePath", "imageUrl", "areaId", "subAreaId") FROM stdin;
1	2026-11-25 15:30:36.823326+06	2026-11-25 15:30:36.823326+06	Dhaka Medical College Hospital	???? ??????? ???? ????????	Bakshi Bazar, Dhaka	\N	\N	\N	t	1	1	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
3	2026-11-28 05:48:35.30845+06	2026-11-28 05:48:35.30845+06	Green Valley General Hospital	গ্রিন ভ্যালি জেনারেল হাসপাতাল	House 12, Road 5, Dhanmondi	\N	Sample hospital for testing.	\N	t	1	1	\N	1	Super Admin	ADMIN	\N	\N	\N	\N	\N	\N	\N
4	2026-11-28 05:48:35.343751+06	2026-11-28 05:48:35.343751+06	Riverside Specialized Hospital	রিভারসাইড বিশেষায়িত হাসপাতাল	45 Lake Circus, Kalabagan	\N	Sample hospital for testing.	\N	t	1	1	\N	1	Super Admin	ADMIN	\N	\N	\N	\N	\N	\N	\N
5	2026-11-28 05:48:35.366408+06	2026-11-28 05:48:35.366408+06	Sunrise Heart Centre	সানরাইজ হার্ট সেন্টার	Plot 8, Sector 7, Uttara	\N	Sample hospital for testing.	\N	t	1	1	\N	1	Super Admin	ADMIN	\N	\N	\N	\N	\N	\N	\N
6	2026-11-28 05:48:35.386625+06	2026-11-28 05:48:35.386625+06	Port City Medical Centre	পোর্ট সিটি মেডিকেল সেন্টার	210 CDA Avenue	\N	Sample hospital for testing.	\N	t	2	14	\N	1	Super Admin	ADMIN	\N	\N	\N	\N	\N	\N	\N
7	2026-11-28 05:48:35.402497+06	2026-11-28 05:48:35.402497+06	Surma Valley Hospital	সুরমা ভ্যালি হাসপাতাল	Zindabazar Main Road	\N	Sample hospital for testing.	\N	t	6	49	\N	1	Super Admin	ADMIN	\N	\N	\N	\N	\N	\N	\N
8	2026-11-28 05:48:35.419619+06	2026-11-28 05:48:35.419619+06	North Bengal Care Hospital	নর্থ বেঙ্গল কেয়ার হাসপাতাল	Greater Road, Laxmipur	\N	Sample hospital for testing.	\N	t	3	25	\N	1	Super Admin	ADMIN	\N	\N	\N	\N	\N	\N	\N
\.


--
-- Data for Name: medical_document; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.medical_document (id, "createdAt", "updatedAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", "patientId", kind, title, "filePath", "mimeType", "sizeBytes", description, "contentHash") FROM stdin;
1	2026-12-11 15:12:56.115688+06	2026-12-11 15:13:21.9883+06	2026-12-11 15:13:21.9883+06	14	Demo Patient	PATIENT	\N	\N	\N	14	IMAGE	Test report	patient/medical-records/a436804b-7e7e-4581-902d-c58fd8c6761c.png	image/png	70	\N	c414cd0e204de974f73753c7e28d7638e7b3691bb8b1a2bab6b25bb7fed7ce77
2	2026-12-11 16:37:18.318023+06	2026-12-11 16:38:15.278542+06	2026-12-11 16:38:15.278542+06	14	Demo Patient	PATIENT	14	Demo Patient	PATIENT	14	IMAGE	Blood report	patient/medical-records/bf99e7fb-c144-448c-b9e7-a2e846e700ad.png	image/png	70	Fasting, 10 Dec	c414cd0e204de974f73753c7e28d7638e7b3691bb8b1a2bab6b25bb7fed7ce77
\.


--
-- Data for Name: medicine; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.medicine (id, "createdAt", "updatedAt", manufacturer, "brandName", "genericName", strength, dosage, dar, "isChronic", "isActive", "sourceKey", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType") FROM stdin;
\.


--
-- Data for Name: menstrual_history; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.menstrual_history (id, "createdAt", "updatedAt", "diagnosisId", "appointmentId", "patientId", "doctorId", date, "creatorType", "createdBy", lmp, edd, para, gravida, alc, "marriedFor", "menstrualCycle", "deletedAt", "creatorName", "updatedBy", "updaterName", "updaterType") FROM stdin;
\.


--
-- Data for Name: migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.migrations (id, "timestamp", name) FROM stdin;
1	1791472506793	InitialSchema1791472506793
2	1795610228478	AuditColumnsAndDoctorFields1795610228478
3	1795821164424	GeoDegreesDoctorProfile1795821164424
4	1795900000000	OnlineConsultation1795900000000
5	1796113467691	PrescriptionTemplate1796113467691
6	1796200000000	AppointmentStatuses1796200000000
7	1796231248744	ChamberFeeRules1796231248744
8	1796232013117	ChamberFollowupToFeeRules1796232013117
9	1796242349200	ReportSerialList1796242349200
10	1796726214572	StaffMediaPatientPicDoctorKey1796726214572
11	1796800000000	StaffMediaSingleNid1796800000000
12	1796900000000	CallSessions1796900000000
13	1797000000000	ChamberChangeLog1797000000000
14	1797100000000	PatientProfileDocuments1797100000000
15	1797200000000	DocumentBag1797200000000
16	1797300000000	AppointmentArrival1797300000000
17	1797400000000	PaymentGateway1797400000000
18	1797500000000	Payments1797500000000
19	1797600000000	CallAdminEnd1797600000000
20	1797700000000	AppSetting1797700000000
21	1797800000000	AppointmentDateIndexes1797800000000
\.


--
-- Data for Name: past_illness; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.past_illness (id, "createdAt", "updatedAt", "diagnosisId", "appointmentId", "patientId", "doctorId", date, "creatorType", "createdBy", illness, "reportedBy", "deletedAt", "creatorName", "updatedBy", "updaterName", "updaterType") FROM stdin;
\.


--
-- Data for Name: patient; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.patient (id, "createdAt", "updatedAt", "deletedAt", "accountId", name, "nameBN", "divisionId", "districtId", address, "addressBN", "isActive", "creatorType", "createdBy", "creatorName", "updatedBy", "updaterName", "updaterType", "profilePicPath", "profilePicUrl", gender, "dateOfBirth", "heightCm", "weightKg", "bloodGroup") FROM stdin;
1	2026-11-25 15:30:38.308225+06	2026-11-25 15:30:38.308225+06	\N	4	Karim Hossain	???? ?????	1	1	Mirpur 10, Dhaka	\N	t	ADMIN	1	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
2	2026-11-28 15:04:18.154345+06	2026-11-28 15:04:18.154345+06	\N	16	Rumana Haque	রুমানা হক	1	1	\N	\N	t	ADMIN	1	Super Admin	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
3	2026-11-28 15:04:18.179914+06	2026-11-28 15:04:18.179914+06	\N	17	Jahid Hasan	জাহিদ হাসান	1	1	\N	\N	t	ADMIN	1	Super Admin	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
4	2026-11-28 15:04:18.196452+06	2026-11-28 15:04:18.196452+06	\N	18	Sabrina Islam	সাবরিনা ইসলাম	1	1	\N	\N	t	ADMIN	1	Super Admin	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
5	2026-11-28 15:04:18.221358+06	2026-11-28 15:04:18.221358+06	\N	19	Arif Mahmud	আরিফ মাহমুদ	1	1	\N	\N	t	ADMIN	1	Super Admin	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
6	2026-11-28 15:04:18.242893+06	2026-11-28 15:04:18.242893+06	\N	20	Nasima Begum	নাসিমা বেগম	1	1	\N	\N	t	ADMIN	1	Super Admin	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
7	2026-11-28 15:04:18.262108+06	2026-11-28 15:04:18.262108+06	\N	21	Fahim Chowdhury	ফাহিম চৌধুরী	1	1	\N	\N	t	ADMIN	1	Super Admin	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
8	2026-12-01 23:01:44.674617+06	2026-12-01 23:01:44.674617+06	\N	23	Sample Patient Karim	\N	1	1	\N	\N	t	ADMIN	1	Super Admin	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
9	2026-12-01 23:01:44.698858+06	2026-12-01 23:01:44.698858+06	\N	24	Sample Patient Nasima	\N	1	1	\N	\N	t	ADMIN	1	Super Admin	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
10	2026-12-01 23:01:44.711984+06	2026-12-01 23:01:44.711984+06	\N	25	Sample Patient Rafiq	\N	1	1	\N	\N	t	ADMIN	1	Super Admin	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
11	2026-12-01 23:01:44.724425+06	2026-12-01 23:01:44.724425+06	\N	26	Sample Patient Shirin	\N	1	1	\N	\N	t	ADMIN	1	Super Admin	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
12	2026-12-01 23:01:44.738254+06	2026-12-01 23:01:44.738254+06	\N	27	Sample Patient Tanvir	\N	1	1	\N	\N	t	ADMIN	1	Super Admin	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
13	2026-12-01 23:01:44.75601+06	2026-12-01 23:01:44.75601+06	\N	28	Sample Patient Mou	\N	1	1	\N	\N	t	ADMIN	1	Super Admin	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
14	2026-12-09 00:08:19.313047+06	2026-12-11 17:00:25.552112+06	\N	31	Demo Patient	\N	5	44	\N	\N	t	ADMIN	1	Super Admin	14	Demo Patient	PATIENT	\N	\N	\N	\N	\N	\N	\N
\.


--
-- Data for Name: payment; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.payment (id, "createdAt", "updatedAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", "appointmentId", "patientId", "doctorId", "chamberId", amount, status, method, "gatewayId", "transactionId", "payerInfo", "paidAt", "holdExpiresAt") FROM stdin;
1	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	1	1	1	1	600	DUE	CASH	\N	\N	\N	\N	\N
2	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	2	5	2	21	800	DUE	CASH	\N	\N	\N	\N	\N
3	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	4	9	13	28	800	DUE	CASH	\N	\N	\N	\N	\N
4	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	5	10	13	28	800	DUE	CASH	\N	\N	\N	\N	\N
5	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	6	11	13	28	800	DUE	CASH	\N	\N	\N	\N	\N
6	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	7	12	13	28	800	DUE	CASH	\N	\N	\N	\N	\N
7	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	8	13	13	28	800	DUE	CASH	\N	\N	\N	\N	\N
8	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	9	8	13	28	800	DUE	CASH	\N	\N	\N	\N	\N
9	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	3	8	13	28	800	PAID	CASH	\N	\N	\N	2026-12-01 23:06:24.462+06	\N
10	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	10	1	1	1	600	DUE	CASH	\N	\N	\N	\N	\N
12	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	11	14	14	31	500	PAID	CASH	\N	\N	\N	2026-12-09 00:45:09.012+06	\N
14	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	14	14	14	31	500	PAID	CASH	\N	\N	\N	2026-12-10 01:28:56.429+06	\N
13	2026-12-10 20:11:04.594653+06	2026-12-10 20:58:20.452429+06	\N	\N	\N	\N	1	Super Admin	ADMIN	13	14	14	31	500	PAID	CASH	\N	\N	\N	2026-12-10 20:58:20.456+06	\N
15	2026-12-10 21:08:18.744856+06	2026-12-10 21:08:38.75417+06	\N	14	Demo Patient	PATIENT	14	Demo Patient	PATIENT	15	14	14	31	500	DUE	MFS	1	\N	{"type": "MFS", "mobile": "01712345678", "provider": "bKash"}	\N	\N
11	2026-12-10 20:11:04.594653+06	2026-12-10 21:30:16.9114+06	\N	\N	\N	\N	14	Dr. Call Demo	DOCTOR	12	14	14	31	500	DUE	CASH	\N	\N	\N	\N	\N
16	2026-12-11 14:58:55.432647+06	2026-12-11 14:59:04.104756+06	\N	14	Dr. Call Demo	DOCTOR	14	Dr. Call Demo	DOCTOR	16	14	14	31	500	PAID	CASH	\N	\N	\N	2026-12-11 14:59:04.097+06	\N
17	2026-12-11 16:38:05.226024+06	2026-12-11 16:38:05.226024+06	\N	14	Demo Patient	PATIENT	\N	\N	\N	17	14	14	31	500	DUE	CASH	\N	\N	\N	\N	\N
\.


--
-- Data for Name: payment_gateway; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.payment_gateway (id, "createdAt", "updatedAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", name, slug, "iconPath", "iconUrl", description, "isActive") FROM stdin;
1	2026-12-10 01:40:05.003406+06	2026-12-10 01:40:05.003406+06	\N	1	Super Admin	ADMIN	\N	\N	\N	bKash	bkash	\N	\N	\N	t
\.


--
-- Data for Name: payment_status_log; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.payment_status_log (id, "createdAt", "updatedAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", "paymentId", event, "previousStatus", "currentStatus", "actorType", "actorId", "gatewayId", "gatewayReference", payload, response, notes, "attachmentPath", "attachmentUrl") FROM stdin;
1	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	1	CREATED	\N	DUE	\N	\N	\N	\N	\N	\N	Created for an appointment booked before payments were tracked	\N	\N
2	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	2	CREATED	\N	DUE	\N	\N	\N	\N	\N	\N	Created for an appointment booked before payments were tracked	\N	\N
3	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	3	CREATED	\N	DUE	\N	\N	\N	\N	\N	\N	Created for an appointment booked before payments were tracked	\N	\N
4	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	4	CREATED	\N	DUE	\N	\N	\N	\N	\N	\N	Created for an appointment booked before payments were tracked	\N	\N
5	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	5	CREATED	\N	DUE	\N	\N	\N	\N	\N	\N	Created for an appointment booked before payments were tracked	\N	\N
6	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	6	CREATED	\N	DUE	\N	\N	\N	\N	\N	\N	Created for an appointment booked before payments were tracked	\N	\N
7	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	7	CREATED	\N	DUE	\N	\N	\N	\N	\N	\N	Created for an appointment booked before payments were tracked	\N	\N
8	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	8	CREATED	\N	DUE	\N	\N	\N	\N	\N	\N	Created for an appointment booked before payments were tracked	\N	\N
9	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	9	CREATED	\N	PAID	\N	\N	\N	\N	\N	\N	Created for an appointment booked before payments were tracked	\N	\N
10	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	10	CREATED	\N	DUE	\N	\N	\N	\N	\N	\N	Created for an appointment booked before payments were tracked	\N	\N
11	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	11	CREATED	\N	DUE	\N	\N	\N	\N	\N	\N	Created for an appointment booked before payments were tracked	\N	\N
12	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	12	CREATED	\N	PAID	\N	\N	\N	\N	\N	\N	Created for an appointment booked before payments were tracked	\N	\N
13	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	13	CREATED	\N	DUE	\N	\N	\N	\N	\N	\N	Created for an appointment booked before payments were tracked	\N	\N
14	2026-12-10 20:11:04.594653+06	2026-12-10 20:11:04.594653+06	\N	\N	\N	\N	\N	\N	\N	14	CREATED	\N	PAID	\N	\N	\N	\N	\N	\N	Created for an appointment booked before payments were tracked	\N	\N
15	2026-12-10 20:58:20.452429+06	2026-12-10 20:58:20.452429+06	\N	1	Super Admin	ADMIN	\N	\N	\N	13	MARKED_PAID	DUE	PAID	ADMIN	1	\N	\N	\N	\N	Cash received at the desk	\N	\N
16	2026-12-10 21:08:18.744856+06	2026-12-10 21:08:18.744856+06	\N	14	Demo Patient	PATIENT	\N	\N	\N	15	CREATED	\N	DUE	PATIENT	14	\N	\N	\N	\N	Booked: to be paid at the chamber	\N	\N
17	2026-12-10 21:08:38.75417+06	2026-12-10 21:08:38.75417+06	\N	14	Demo Patient	PATIENT	\N	\N	\N	15	GATEWAY_INITIATED	DUE	DUE	PATIENT	14	1	9fe70948-1778-438f-9eff-3efcfcf1f07c	{"payer": {"type": "MFS", "mobile": "01712345678", "provider": "bKash"}, "amount": 500, "currency": "BDT", "reference": "9fe70948-1778-438f-9eff-3efcfcf1f07c", "appointmentId": 15}	{"message": "Sandbox payment created. Waiting for the tester to finish it.", "sandbox": true, "session": "9fe70948-1778-438f-9eff-3efcfcf1f07c"}	Payment started	\N	\N
18	2026-12-10 21:08:41.243585+06	2026-12-10 21:08:41.243585+06	\N	14	Demo Patient	PATIENT	\N	\N	\N	15	GATEWAY_FAILED	DUE	DUE	\N	\N	1	9fe70948-1778-438f-9eff-3efcfcf1f07c	\N	{"amount": 500, "status": "FAILED", "reference": "9fe70948-1778-438f-9eff-3efcfcf1f07c", "transactionId": null}	The payment did not go through	\N	\N
19	2026-12-10 21:30:08.763224+06	2026-12-10 21:30:08.763224+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	11	MARKED_PAID	DUE	PAID	DOCTOR	14	\N	\N	\N	\N	Cash received by doctor	\N	\N
20	2026-12-10 21:30:16.9114+06	2026-12-10 21:30:16.9114+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	11	REVERTED_TO_DUE	PAID	DUE	DOCTOR	14	\N	\N	\N	\N	Test revert, patient had not paid	\N	\N
21	2026-12-11 14:58:55.432647+06	2026-12-11 14:58:55.432647+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	16	CREATED	\N	DUE	DOCTOR	14	\N	\N	\N	\N	Booked: to be paid at the chamber	\N	\N
22	2026-12-11 14:59:04.104756+06	2026-12-11 14:59:04.104756+06	\N	14	Dr. Call Demo	DOCTOR	\N	\N	\N	16	MARKED_PAID	DUE	PAID	DOCTOR	14	\N	\N	\N	\N	\N	\N	\N
23	2026-12-11 16:38:05.226024+06	2026-12-11 16:38:05.226024+06	\N	14	Demo Patient	PATIENT	\N	\N	\N	17	CREATED	\N	DUE	PATIENT	14	\N	\N	\N	\N	Booked: to be paid at the chamber	\N	\N
\.


--
-- Data for Name: prescription_template; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.prescription_template (id, "createdAt", "updatedAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", "doctorId", "chamberId", layout, "backgroundPath", "nextBackgroundPath", "printBackground") FROM stdin;
1	2026-12-01 14:48:32.630985+06	2026-12-01 14:49:52.995759+06	2026-12-01 14:49:52.995759+06	1	Super Admin	ADMIN	\N	\N	\N	12	\N	{"next": {"top": 58, "height": 198}, "page": {"size": "A4", "offsetX": 0, "offsetY": 0}, "fields": [{"w": 120, "x": 12, "y": 11, "key": "doctor.name", "bold": true, "pages": "first", "fontSize": 15}, {"w": 120, "x": 12, "y": 18, "key": "doctor.nameBN", "pages": "first", "fontSize": 10}, {"w": 120, "x": 12, "y": 23, "key": "doctor.degrees", "pages": "first", "fontSize": 10}, {"w": 120, "x": 12, "y": 28, "key": "doctor.specialities", "pages": "first", "fontSize": 10}, {"w": 120, "x": 12, "y": 33, "key": "doctor.bmdc", "text": "BMDC", "pages": "first", "fontSize": 10}, {"w": 60, "x": 138, "y": 11, "key": "text", "bold": true, "text": "Doctor Consultation", "align": "right", "pages": "first", "fontSize": 11}, {"w": 60, "x": 138, "y": 18, "key": "visit.date", "align": "right", "pages": "first", "fontSize": 10}, {"w": 186, "x": 12, "y": 41, "key": "line", "color": "#0f766e", "pages": "first", "fontSize": 10}, {"w": 58, "x": 12, "y": 45, "key": "patient.name", "bold": true, "pages": "every", "fontSize": 10}, {"w": 22, "x": 72, "y": 45, "key": "patient.age", "text": "Age", "pages": "every", "fontSize": 10}, {"w": 20, "x": 96, "y": 45, "key": "patient.gender", "pages": "every", "fontSize": 10}, {"w": 24, "x": 118, "y": 45, "key": "patient.weight", "text": "Wt", "pages": "every", "fontSize": 10}, {"w": 24, "x": 144, "y": 45, "key": "patient.height", "text": "Ht", "pages": "every", "fontSize": 10}, {"w": 28, "x": 170, "y": 45, "key": "patient.mobile", "align": "right", "pages": "every", "fontSize": 10}, {"w": 186, "x": 12, "y": 53, "key": "line", "color": "#d4d4d8", "pages": "every", "fontSize": 10}, {"w": 50, "x": 148, "y": 260, "key": "signature", "align": "center", "pages": "last", "fontSize": 10}], "columns": [{"h": 198, "w": 58, "x": 12, "y": 58, "fontSize": 9.5, "sections": [{"key": "complaints"}, {"key": "vitals"}, {"key": "pastIllness"}, {"key": "drug"}, {"key": "family"}, {"key": "menstrual"}, {"key": "diagnosis"}, {"key": "tests"}]}, {"h": 198, "w": 122, "x": 87.5, "y": 58, "font": "serif", "fontSize": 10.5, "sections": [{"key": "medicines"}, {"key": "advice"}, {"key": "followUp"}], "headingColor": "#b91c1c"}]}	\N	\N	t
2	2026-12-01 14:49:30.670655+06	2026-12-01 14:49:52.995759+06	2026-12-01 14:49:52.995759+06	1	Super Admin	ADMIN	\N	\N	\N	12	\N	{"next": {"top": 58, "height": 198}, "page": {"size": "A4", "offsetX": 0, "offsetY": 0}, "fields": [{"w": 120, "x": 12, "y": 11, "key": "doctor.name", "bold": true, "pages": "first", "fontSize": 15}, {"w": 120, "x": 12, "y": 18, "key": "doctor.nameBN", "pages": "first", "fontSize": 10}, {"w": 120, "x": 12, "y": 23, "key": "doctor.degrees", "pages": "first", "fontSize": 10}, {"w": 120, "x": 12, "y": 28, "key": "doctor.specialities", "pages": "first", "fontSize": 10}, {"w": 120, "x": 12, "y": 33, "key": "doctor.bmdc", "text": "BMDC", "pages": "first", "fontSize": 10}, {"w": 60, "x": 138, "y": 11, "key": "text", "bold": true, "text": "Doctor Consultation", "align": "right", "pages": "first", "fontSize": 11}, {"w": 60, "x": 138, "y": 18, "key": "visit.date", "align": "right", "pages": "first", "fontSize": 10}, {"w": 186, "x": 12, "y": 41, "key": "line", "color": "#0f766e", "pages": "first", "fontSize": 10}, {"w": 58, "x": 12, "y": 45, "key": "patient.name", "bold": true, "pages": "every", "fontSize": 10}, {"w": 22, "x": 72, "y": 45, "key": "patient.age", "text": "Age", "pages": "every", "fontSize": 10}, {"w": 20, "x": 96, "y": 45, "key": "patient.gender", "pages": "every", "fontSize": 10}, {"w": 24, "x": 118, "y": 45, "key": "patient.weight", "text": "Wt", "pages": "every", "fontSize": 10}, {"w": 24, "x": 144, "y": 45, "key": "patient.height", "text": "Ht", "pages": "every", "fontSize": 10}, {"w": 28, "x": 170, "y": 45, "key": "patient.mobile", "align": "right", "pages": "every", "fontSize": 10}, {"w": 186, "x": 12, "y": 53, "key": "line", "color": "#d4d4d8", "pages": "every", "fontSize": 10}, {"w": 50, "x": 148, "y": 260, "key": "signature", "align": "center", "pages": "last", "fontSize": 10}], "columns": [{"h": 198, "w": 58, "x": 12, "y": 58, "fontSize": 9.5, "sections": [{"key": "complaints"}, {"key": "vitals"}, {"key": "pastIllness"}, {"key": "drug"}, {"key": "family"}, {"key": "menstrual"}, {"key": "diagnosis"}, {"key": "tests"}]}, {"h": 198, "w": 122, "x": 92.5, "y": 58, "font": "serif", "fontSize": 10.5, "sections": [{"key": "medicines"}, {"key": "advice"}, {"key": "followUp"}], "headingColor": "#b91c1c"}]}	\N	\N	t
3	2026-12-01 14:49:46.957558+06	2026-12-01 14:49:52.995759+06	2026-12-01 14:49:52.995759+06	1	Super Admin	ADMIN	\N	\N	\N	12	\N	{"next": {"top": 58, "height": 198}, "page": {"size": "A4", "offsetX": 0, "offsetY": 0}, "fields": [{"w": 120, "x": 12, "y": 11, "key": "doctor.name", "bold": true, "pages": "first", "fontSize": 15}, {"w": 120, "x": 12, "y": 18, "key": "doctor.nameBN", "pages": "first", "fontSize": 10}, {"w": 120, "x": 12, "y": 23, "key": "doctor.degrees", "pages": "first", "fontSize": 10}, {"w": 120, "x": 12, "y": 28, "key": "doctor.specialities", "pages": "first", "fontSize": 10}, {"w": 120, "x": 12, "y": 33, "key": "doctor.bmdc", "text": "BMDC", "pages": "first", "fontSize": 10}, {"w": 60, "x": 138, "y": 11, "key": "text", "bold": true, "text": "Doctor Consultation", "align": "right", "pages": "first", "fontSize": 11}, {"w": 60, "x": 138, "y": 18, "key": "visit.date", "align": "right", "pages": "first", "fontSize": 10}, {"w": 186, "x": 12, "y": 41, "key": "line", "color": "#0f766e", "pages": "first", "fontSize": 10}, {"w": 58, "x": 12, "y": 45, "key": "patient.name", "bold": true, "pages": "every", "fontSize": 10}, {"w": 22, "x": 72, "y": 45, "key": "patient.age", "text": "Age", "pages": "every", "fontSize": 10}, {"w": 20, "x": 96, "y": 45, "key": "patient.gender", "pages": "every", "fontSize": 10}, {"w": 24, "x": 118, "y": 45, "key": "patient.weight", "text": "Wt", "pages": "every", "fontSize": 10}, {"w": 24, "x": 144, "y": 45, "key": "patient.height", "text": "Ht", "pages": "every", "fontSize": 10}, {"w": 28, "x": 170, "y": 45, "key": "patient.mobile", "align": "right", "pages": "every", "fontSize": 10}, {"w": 186, "x": 12, "y": 53, "key": "line", "color": "#d4d4d8", "pages": "every", "fontSize": 10}, {"w": 50, "x": 148, "y": 260, "key": "signature", "align": "center", "pages": "last", "fontSize": 10}], "columns": [{"h": 198, "w": 58, "x": 12, "y": 58, "fontSize": 9.5, "sections": [{"key": "complaints"}, {"key": "vitals"}, {"key": "pastIllness"}, {"key": "drug"}, {"key": "family"}, {"key": "menstrual"}, {"key": "diagnosis"}, {"key": "tests"}]}, {"h": 198, "w": 122, "x": 76, "y": 58, "fontSize": 10.5, "sections": [{"key": "medicines"}, {"key": "advice"}, {"key": "followUp"}]}]}	\N	\N	t
4	2026-12-01 15:33:00.686707+06	2026-12-01 15:33:44.858177+06	2026-12-01 15:33:44.858177+06	1	Super Admin	ADMIN	\N	\N	\N	12	\N	{"next": {"top": 58, "height": 198}, "page": {"size": "A4", "offsetX": 0, "offsetY": 0}, "fields": [{"w": 120, "x": 12, "y": 11, "key": "doctor.name", "bold": true, "pages": "first", "fontSize": 15}, {"w": 120, "x": 12, "y": 18, "key": "doctor.nameBN", "pages": "first", "fontSize": 10}, {"w": 120, "x": 12, "y": 23, "key": "doctor.degrees", "pages": "first", "fontSize": 10}, {"w": 120, "x": 12, "y": 28, "key": "doctor.specialities", "pages": "first", "fontSize": 10}, {"w": 120, "x": 12, "y": 33, "key": "doctor.bmdc", "text": "BMDC", "pages": "first", "fontSize": 10}, {"w": 60, "x": 138, "y": 11, "key": "text", "bold": true, "text": "Doctor Consultation", "align": "right", "pages": "first", "fontSize": 11}, {"w": 60, "x": 138, "y": 18, "key": "visit.date", "align": "right", "pages": "first", "fontSize": 10}, {"w": 186, "x": 12, "y": 41, "key": "line", "color": "#0f766e", "pages": "first", "fontSize": 10}, {"w": 58, "x": 12, "y": 45, "key": "patient.name", "bold": true, "pages": "every", "fontSize": 10}, {"w": 22, "x": 72, "y": 45, "key": "patient.age", "text": "Age", "pages": "every", "fontSize": 10}, {"w": 20, "x": 96, "y": 45, "key": "patient.gender", "pages": "every", "fontSize": 10}, {"w": 24, "x": 118, "y": 45, "key": "patient.weight", "text": "Wt", "pages": "every", "fontSize": 10}, {"w": 24, "x": 144, "y": 59.5, "key": "patient.height", "text": "Ht", "pages": "every", "fontSize": 10}, {"w": 28, "x": 170, "y": 45, "key": "patient.mobile", "align": "right", "pages": "every", "fontSize": 10}, {"w": 186, "x": 12, "y": 53, "key": "line", "color": "#d4d4d8", "pages": "every", "fontSize": 10}, {"w": 50, "x": 148, "y": 260, "key": "signature", "align": "center", "pages": "last", "fontSize": 10}], "columns": [{"h": 198, "w": 58, "x": 12, "y": 58, "fontSize": 9.5, "sections": [{"key": "complaints", "hideTitle": true}, {"key": "pastIllness"}, {"key": "drug"}, {"key": "family"}, {"key": "menstrual"}, {"key": "diagnosis"}, {"key": "tests"}]}, {"h": 198, "w": 122, "x": 76, "y": 58, "fontSize": 10.5, "sections": [{"key": "medicines"}, {"key": "advice"}, {"key": "followUp"}]}, {"h": 171.5, "w": 58, "x": 43.5, "y": 84.5, "fontSize": 9.5, "sections": [{"key": "vitals", "font": "serif", "title": "On examination", "fontSize": 13, "headingColor": "#b91c1c"}]}]}	\N	\N	t
\.


--
-- Data for Name: sms_outbox; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sms_outbox (id, "createdAt", "updatedAt", "toMobile", template, payload, status, attempts, "lastError", "providerMessageId", "sentAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType") FROM stdin;
\.


--
-- Data for Name: speciality; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.speciality (id, "createdAt", "updatedAt", name, "nameBN", title, "titleBN", value, icon, "prescriptionType", "isActive", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", description, "descriptionBN") FROM stdin;
1	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	General Physician	জেনারেল ফিজিশিয়ান	\N	\N	general-physician	\N	GENERAL	t	\N	\N	\N	\N	\N	\N	\N	\N	\N
2	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Medicine	মেডিসিন	\N	\N	medicine	\N	GENERAL	t	\N	\N	\N	\N	\N	\N	\N	\N	\N
3	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Cardiology	হৃদরোগ	\N	\N	cardiology	\N	GENERAL	t	\N	\N	\N	\N	\N	\N	\N	\N	\N
4	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Gynecology & Obstetrics	গাইনি ও প্রসূতি	\N	\N	gynecology	\N	GENERAL	t	\N	\N	\N	\N	\N	\N	\N	\N	\N
5	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Pediatrics	শিশু রোগ	\N	\N	pediatrics	\N	GENERAL	t	\N	\N	\N	\N	\N	\N	\N	\N	\N
6	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Dermatology	চর্ম রোগ	\N	\N	dermatology	\N	GENERAL	t	\N	\N	\N	\N	\N	\N	\N	\N	\N
7	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Orthopedics	অর্থোপেডিক্স	\N	\N	orthopedics	\N	GENERAL	t	\N	\N	\N	\N	\N	\N	\N	\N	\N
8	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	ENT	নাক কান গলা	\N	\N	ent	\N	GENERAL	t	\N	\N	\N	\N	\N	\N	\N	\N	\N
9	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Ophthalmology	চক্ষু রোগ	\N	\N	eye	\N	GENERAL	t	\N	\N	\N	\N	\N	\N	\N	\N	\N
10	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Neurology	স্নায়ু রোগ	\N	\N	neurology	\N	GENERAL	t	\N	\N	\N	\N	\N	\N	\N	\N	\N
11	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Psychiatry	মানসিক রোগ	\N	\N	psychiatry	\N	GENERAL	t	\N	\N	\N	\N	\N	\N	\N	\N	\N
12	2026-11-25 15:25:34.72614+06	2026-11-25 15:25:34.72614+06	Nutrition	পুষ্টি	\N	\N	nutrition	\N	NUTRITIONIST	t	\N	\N	\N	\N	\N	\N	\N	\N	\N
\.


--
-- Data for Name: staff_media; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.staff_media (id, "createdAt", "updatedAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", "staffId", type, "mediaType", "mediaPath", "mediaUrl", "fileName") FROM stdin;
\.


--
-- Data for Name: sub_area; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sub_area (id, "createdAt", "updatedAt", "deletedAt", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType", name, "nameBN", "isActive", "divisionId", "districtId", "areaId") FROM stdin;
\.


--
-- Data for Name: user_account; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.user_account (id, "createdAt", "updatedAt", "deletedAt", type, mobile, email, "passwordHash", "isActive", "isMobileVerified", "lastLoginAt", "tokenVersion", "failedLoginCount", "lockedUntil", "createdBy", "creatorName", "creatorType", "updatedBy", "updaterName", "updaterType") FROM stdin;
23	2026-12-01 23:01:44.674617+06	2026-12-01 23:01:44.674617+06	\N	PATIENT	01300000010	\N	\N	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
16	2026-11-28 15:04:18.154345+06	2026-11-28 15:04:18.154345+06	\N	PATIENT	01813000001	\N	\N	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
17	2026-11-28 15:04:18.179914+06	2026-11-28 15:04:18.179914+06	\N	PATIENT	01813000002	\N	\N	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
18	2026-11-28 15:04:18.196452+06	2026-11-28 15:04:18.196452+06	\N	PATIENT	01813000003	\N	\N	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
19	2026-11-28 15:04:18.221358+06	2026-11-28 15:04:18.221358+06	\N	PATIENT	01813000004	\N	\N	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
3	2026-11-25 15:30:37.609618+06	2026-11-25 15:30:37.609618+06	\N	DOCTOR_STAFF	01811000002	\N	$2b$12$/81CJaXTPC.pN6MF.IXr/O59UCCwlbr6TTJMnIzCGx5TQu7RJZxoO	t	f	\N	0	0	\N	\N	\N	\N	\N	\N	\N
20	2026-11-28 15:04:18.242893+06	2026-11-28 15:04:18.242893+06	\N	PATIENT	01813000005	\N	\N	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
21	2026-11-28 15:04:18.262108+06	2026-11-28 15:04:18.262108+06	\N	PATIENT	01813000006	\N	\N	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
24	2026-12-01 23:01:44.698858+06	2026-12-01 23:01:44.698858+06	\N	PATIENT	01300000011	\N	\N	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
25	2026-12-01 23:01:44.711984+06	2026-12-01 23:01:44.711984+06	\N	PATIENT	01300000012	\N	\N	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
26	2026-12-01 23:01:44.724425+06	2026-12-01 23:01:44.724425+06	\N	PATIENT	01300000013	\N	\N	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
27	2026-12-01 23:01:44.738254+06	2026-12-01 23:01:44.738254+06	\N	PATIENT	01300000014	\N	\N	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
28	2026-12-01 23:01:44.75601+06	2026-12-01 23:01:44.75601+06	\N	PATIENT	01300000015	\N	\N	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
29	2026-12-01 23:01:45.075929+06	2026-12-01 23:01:45.075929+06	\N	DOCTOR_STAFF	01300000002	\N	$2b$12$Hlhu/4d4fuoIHnzE//RgWOQQ2ELR75S4vft5y26ub4I9iWSLYeBfm	t	f	\N	0	0	\N	13	Dr. Sample Doctor	DOCTOR	\N	\N	\N
30	2026-12-09 00:08:18.800728+06	2026-12-12 01:08:29.945552+06	\N	DOCTOR	01811000900	\N	$2b$12$iPAYhS/5XrnMbit/9Z9mKerFy4sZ2A11M5zf/xonaLdwGLPd1Afkq	t	f	2026-12-12 01:08:29.944+06	2	0	\N	1	Super Admin	ADMIN	14	Dr. Call Demo	DOCTOR
4	2026-11-25 15:30:38.308225+06	2026-12-07 21:29:52.391131+06	\N	PATIENT	01811000003	\N	\N	t	f	2026-12-07 21:29:52.39+06	0	0	\N	\N	\N	\N	\N	\N	\N
5	2026-11-28 05:48:35.444085+06	2026-12-08 17:14:27.574013+06	\N	DOCTOR	01812000001	demo.doctor1@example.com	$2b$12$Xb2wSNumLqhlZS4N8FB7I.8Dj830OOujM.kZeMTBAFk1SgtAKowjC	t	f	2026-12-08 17:14:27.572+06	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
6	2026-11-28 05:48:35.890582+06	2026-11-28 05:48:35.890582+06	\N	DOCTOR	01812000002	demo.doctor2@example.com	$2b$12$ZM16inyDA5RPE.BjgtGV.Of5Q14FCLNSmJB3IDG0kT271jXKi/cHy	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
7	2026-11-28 05:48:36.292267+06	2026-11-28 05:48:36.292267+06	\N	DOCTOR	01812000003	demo.doctor3@example.com	$2b$12$aq8Ji81J2GWe6KJeU0VI6Owna3BweOyNrc6I.ROLSwUKuPFGPBeuy	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
8	2026-11-28 05:48:36.677436+06	2026-11-28 05:48:36.677436+06	\N	DOCTOR	01812000004	demo.doctor4@example.com	$2b$12$srrEglzQpxYDOVXmZiAvIeOqi6X6/x2e4E057EBDvE2cDpqt5QE1G	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
9	2026-11-28 05:48:37.023318+06	2026-11-28 05:48:37.023318+06	\N	DOCTOR	01812000005	demo.doctor5@example.com	$2b$12$eVN3/Nyp7cO0yOCxhyk9BuHJ97lO0kJeDFbxnIc7dWcr8Lco2VgRa	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
10	2026-11-28 05:48:37.349099+06	2026-11-28 05:48:37.349099+06	\N	DOCTOR	01812000006	demo.doctor6@example.com	$2b$12$c0nKELKebrR8.mtrOJu71.S50k1CiF.F1lJh0776VE4XpqtM6jWou	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
11	2026-11-28 05:48:37.699468+06	2026-11-28 05:48:37.699468+06	\N	DOCTOR	01812000007	demo.doctor7@example.com	$2b$12$n4O64uH7fikIxBFJVTSEt.wxj4Jqfa/FY.Frvo.ma0P/N/adilnCu	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
12	2026-11-28 05:48:38.036325+06	2026-11-28 05:48:38.036325+06	\N	DOCTOR	01812000008	demo.doctor8@example.com	$2b$12$zQoPc21JXvkrwnciZXW5JOonKspzb5rYVb9gDHeZPLFTO7C4gfJSm	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
14	2026-11-28 05:48:38.662155+06	2026-11-28 05:48:38.662155+06	\N	DOCTOR	01812000010	demo.doctor10@example.com	$2b$12$9LWVie02fZOqdCCAMcZpJ.K9FEvdj7YVl9PI7kYyiO3yYRDSRy0Jq	t	f	\N	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
15	2026-11-28 05:48:38.946041+06	2026-11-28 05:48:38.946041+06	\N	DOCTOR	01812000011	demo.doctor11@example.com	$2b$12$hE5uMUCxoeHnuW2wTzAPMuxqgBqzec0fDQgcft5m6XUh4XnRv3X8i	f	f	\N	0	0	\N	1	Super Admin	ADMIN	1	Super Admin	ADMIN
22	2026-12-01 23:01:29.08162+06	2026-12-01 23:06:52.87323+06	\N	DOCTOR	01300000001	\N	$2b$12$KZBPRYGHpWCm.phEfbcfWuPoGorWwkfvwqvt0oYzTJ4r2qp9Fd1fK	t	f	2026-12-01 23:06:52.872+06	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
32	2026-12-10 20:12:18.186919+06	2026-12-10 20:52:16.526342+06	2026-12-10 20:52:16.526342+06	ADMIN	01712340099	support.test@example.com	$2b$12$1Ab995a8Zu179Hd7A7o/Ie9/ex21fFfihL9u8trrnsbPJMFcRelpi	f	t	2026-12-10 20:12:19.536+06	10	0	\N	1	Super Admin	ADMIN	1	Super Admin	ADMIN
13	2026-11-28 05:48:38.369517+06	2026-12-02 20:23:02.799517+06	\N	DOCTOR	01812000009	demo.doctor9@example.com	$2b$12$QLmD8d5rOexvr3Y3wEV87.debkGXIG2Zlflm.BPd/HtZDfMsLc72e	t	f	2026-12-02 20:23:02.788+06	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
2	2026-11-25 15:30:36.858295+06	2026-12-08 18:09:41.606553+06	\N	DOCTOR	01811000001	ayesha@example.com	$2b$12$EQIoyyIKLCG3GBiiAVDSpOWsbztaCUaEJNj2QhZx3eRfu0XWK0xj.	t	f	2026-12-08 18:09:41.605+06	0	0	\N	\N	\N	\N	1	Super Admin	ADMIN
31	2026-12-09 00:08:19.313047+06	2026-12-11 15:11:26.542675+06	\N	PATIENT	01911000900	\N	\N	t	f	2026-12-11 15:11:26.541+06	0	0	\N	1	Super Admin	ADMIN	\N	\N	\N
1	2026-11-25 15:25:34.72614+06	2026-12-11 15:13:47.328069+06	\N	ADMIN	01700000000	admin@example.com	$2b$12$bw60Q1PvN3pQzk240F9DEOffIplrm55D2.zc/qWut7zxYmn3BHptG	t	t	2026-12-11 15:13:47.327+06	0	0	\N	\N	\N	\N	\N	\N	\N
\.


--
-- Data for Name: vitals; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.vitals (id, "createdAt", "updatedAt", "diagnosisId", "appointmentId", "patientId", "doctorId", date, "creatorType", "createdBy", "bloodPressure", "pulseRate", temperature, "respiratoryRate", spo2, "deletedAt", "creatorName", "updatedBy", "updaterName", "updaterType") FROM stdin;
1	2026-12-01 23:01:45.441068+06	2026-12-01 23:01:45.441068+06	1	3	8	13	2026-12-01	DOCTOR	13	120/80	78	100 F	\N	\N	\N	Dr. Sample Doctor	\N	\N	\N
\.


--
-- Name: admin_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.admin_user_id_seq', 2, true);


--
-- Name: appointment_document_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.appointment_document_id_seq', 2, true);


--
-- Name: appointment_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.appointment_id_seq', 17, true);


--
-- Name: appointment_status_log_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.appointment_status_log_id_seq', 26, true);


--
-- Name: area_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.area_id_seq', 1, false);


--
-- Name: audit_log_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.audit_log_id_seq', 240, true);


--
-- Name: auth_token_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.auth_token_id_seq', 206, true);


--
-- Name: call_event_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.call_event_id_seq', 16, true);


--
-- Name: call_session_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.call_session_id_seq', 4, true);


--
-- Name: chamber_change_log_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.chamber_change_log_id_seq', 8, true);


--
-- Name: chamber_day_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.chamber_day_id_seq', 204, true);


--
-- Name: chamber_fee_rule_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.chamber_fee_rule_id_seq', 30, true);


--
-- Name: chamber_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.chamber_id_seq', 33, true);


--
-- Name: chamber_turn_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.chamber_turn_id_seq', 136, true);


--
-- Name: degree_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.degree_id_seq', 6, true);


--
-- Name: diagnosis_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.diagnosis_id_seq', 3, true);


--
-- Name: diagnosis_item_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.diagnosis_item_id_seq', 19, true);


--
-- Name: diagnosis_medicine_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.diagnosis_medicine_id_seq', 11, true);


--
-- Name: district_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.district_id_seq', 64, true);


--
-- Name: division_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.division_id_seq', 8, true);


--
-- Name: doctor_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.doctor_id_seq', 14, true);


--
-- Name: doctor_medicine_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.doctor_medicine_id_seq', 1, true);


--
-- Name: doctor_off_date_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.doctor_off_date_id_seq', 1, true);


--
-- Name: doctor_patient_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.doctor_patient_id_seq', 31, true);


--
-- Name: doctor_saved_item_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.doctor_saved_item_id_seq', 1, false);


--
-- Name: doctor_staff_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.doctor_staff_id_seq', 2, true);


--
-- Name: drug_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.drug_history_id_seq', 1, false);


--
-- Name: family_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.family_history_id_seq', 1, false);


--
-- Name: hospital_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.hospital_id_seq', 8, true);


--
-- Name: medical_document_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.medical_document_id_seq', 2, true);


--
-- Name: medicine_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.medicine_id_seq', 1, false);


--
-- Name: menstrual_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.menstrual_history_id_seq', 1, false);


--
-- Name: migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.migrations_id_seq', 21, true);


--
-- Name: otp_challenge_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.otp_challenge_id_seq', 3, true);


--
-- Name: past_illness_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.past_illness_id_seq', 1, false);


--
-- Name: patient_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.patient_id_seq', 14, true);


--
-- Name: payment_gateway_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.payment_gateway_id_seq', 1, true);


--
-- Name: payment_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.payment_id_seq', 17, true);


--
-- Name: payment_status_log_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.payment_status_log_id_seq', 23, true);


--
-- Name: prescription_template_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.prescription_template_id_seq', 4, true);


--
-- Name: sms_outbox_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sms_outbox_id_seq', 1, false);


--
-- Name: speciality_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.speciality_id_seq', 13, true);


--
-- Name: staff_media_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.staff_media_id_seq', 1, false);


--
-- Name: sub_area_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sub_area_id_seq', 1, false);


--
-- Name: user_account_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.user_account_id_seq', 32, true);


--
-- Name: vitals_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.vitals_id_seq', 1, true);


--
-- Name: payment_status_log PK_0355fece3eef02119d2d76ba268; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_status_log
    ADD CONSTRAINT "PK_0355fece3eef02119d2d76ba268" PRIMARY KEY (id);


--
-- Name: audit_log PK_07fefa57f7f5ab8fc3f52b3ed0b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_log
    ADD CONSTRAINT "PK_07fefa57f7f5ab8fc3f52b3ed0b" PRIMARY KEY (id);


--
-- Name: hospital PK_10f19e0bf17ded693ea0da07d95; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital
    ADD CONSTRAINT "PK_10f19e0bf17ded693ea0da07d95" PRIMARY KEY (id);


--
-- Name: staff_media PK_12acc2fef7be51e961369245767; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff_media
    ADD CONSTRAINT "PK_12acc2fef7be51e961369245767" PRIMARY KEY (id);


--
-- Name: otp_challenge PK_200fe6e81812616e7f97690cb21; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.otp_challenge
    ADD CONSTRAINT "PK_200fe6e81812616e7f97690cb21" PRIMARY KEY (id);


--
-- Name: past_illness PK_23690dae7bfa72910a99614710e; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.past_illness
    ADD CONSTRAINT "PK_23690dae7bfa72910a99614710e" PRIMARY KEY (id);


--
-- Name: doctor_staff PK_30c6c35db96d7de4993f2f0c614; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_staff
    ADD CONSTRAINT "PK_30c6c35db96d7de4993f2f0c614" PRIMARY KEY (id);


--
-- Name: chamber_day PK_36276580d7b39fd641c0402511b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chamber_day
    ADD CONSTRAINT "PK_36276580d7b39fd641c0402511b" PRIMARY KEY (id);


--
-- Name: chamber_change_log PK_3755a2fb95527fcbea98e3cb334; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chamber_change_log
    ADD CONSTRAINT "PK_3755a2fb95527fcbea98e3cb334" PRIMARY KEY (id);


--
-- Name: area PK_39d5e4de490139d6535d75f42ff; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.area
    ADD CONSTRAINT "PK_39d5e4de490139d6535d75f42ff" PRIMARY KEY (id);


--
-- Name: auth_token PK_4572ff5d1264c4a523f01aa86a0; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auth_token
    ADD CONSTRAINT "PK_4572ff5d1264c4a523f01aa86a0" PRIMARY KEY (id);


--
-- Name: sub_area PK_4c16db4eceebbe125772f91c394; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sub_area
    ADD CONSTRAINT "PK_4c16db4eceebbe125772f91c394" PRIMARY KEY (id);


--
-- Name: appointment_status_log PK_57441a60a94ef141beb1ac64ad2; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointment_status_log
    ADD CONSTRAINT "PK_57441a60a94ef141beb1ac64ad2" PRIMARY KEY (id);


--
-- Name: appointment_document PK_5801cfcb71ef3e64e873404903b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointment_document
    ADD CONSTRAINT "PK_5801cfcb71ef3e64e873404903b" PRIMARY KEY (id);


--
-- Name: call_event PK_5e9c51e5985bc21ccefda0f4b12; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.call_event
    ADD CONSTRAINT "PK_5e9c51e5985bc21ccefda0f4b12" PRIMARY KEY (id);


--
-- Name: user_account PK_6acfec7285fdf9f463462de3e9f; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_account
    ADD CONSTRAINT "PK_6acfec7285fdf9f463462de3e9f" PRIMARY KEY (id);


--
-- Name: call_session PK_7a9f11f223a03d1fed38f415b8c; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.call_session
    ADD CONSTRAINT "PK_7a9f11f223a03d1fed38f415b8c" PRIMARY KEY (id);


--
-- Name: prescription_template PK_7faa46440fbc099b23d1450df75; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescription_template
    ADD CONSTRAINT "PK_7faa46440fbc099b23d1450df75" PRIMARY KEY (id);


--
-- Name: doctor_medicine PK_846035e46466688aaea857a0cb9; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_medicine
    ADD CONSTRAINT "PK_846035e46466688aaea857a0cb9" PRIMARY KEY (id);


--
-- Name: sms_outbox PK_8b64347e4647de6ac287b2ed834; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sms_outbox
    ADD CONSTRAINT "PK_8b64347e4647de6ac287b2ed834" PRIMARY KEY (id);


--
-- Name: migrations PK_8c82d7f526340ab734260ea46be; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.migrations
    ADD CONSTRAINT "PK_8c82d7f526340ab734260ea46be" PRIMARY KEY (id);


--
-- Name: payment_gateway PK_8cd60dcc29059b7a42ea42b0eda; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_gateway
    ADD CONSTRAINT "PK_8cd60dcc29059b7a42ea42b0eda" PRIMARY KEY (id);


--
-- Name: patient PK_8dfa510bb29ad31ab2139fbfb99; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient
    ADD CONSTRAINT "PK_8dfa510bb29ad31ab2139fbfb99" PRIMARY KEY (id);


--
-- Name: diagnosis_medicine PK_8e321bcb4118adec5c0c706334b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diagnosis_medicine
    ADD CONSTRAINT "PK_8e321bcb4118adec5c0c706334b" PRIMARY KEY (id);


--
-- Name: chamber_fee_rule PK_987f8759108ec8771eede763fd4; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chamber_fee_rule
    ADD CONSTRAINT "PK_987f8759108ec8771eede763fd4" PRIMARY KEY (id);


--
-- Name: degree PK_98a6bfd72670bddb790a13cbca1; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.degree
    ADD CONSTRAINT "PK_98a6bfd72670bddb790a13cbca1" PRIMARY KEY (id);


--
-- Name: admin_user PK_a28028ba709cd7e5053a86857b4; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_user
    ADD CONSTRAINT "PK_a28028ba709cd7e5053a86857b4" PRIMARY KEY (id);


--
-- Name: vitals PK_a6f02e68a2c1766b720d065dfd8; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.vitals
    ADD CONSTRAINT "PK_a6f02e68a2c1766b720d065dfd8" PRIMARY KEY (id);


--
-- Name: doctor_off_date PK_ab38b28e4758b3986e454a3aba5; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_off_date
    ADD CONSTRAINT "PK_ab38b28e4758b3986e454a3aba5" PRIMARY KEY (id);


--
-- Name: app_setting PK_app_setting_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.app_setting
    ADD CONSTRAINT "PK_app_setting_key" PRIMARY KEY (key);


--
-- Name: division PK_b6f0d207e38106dbddabab3a078; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.division
    ADD CONSTRAINT "PK_b6f0d207e38106dbddabab3a078" PRIMARY KEY (id);


--
-- Name: drug_history PK_b856c65e7339d54a26a76b0078c; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.drug_history
    ADD CONSTRAINT "PK_b856c65e7339d54a26a76b0078c" PRIMARY KEY (id);


--
-- Name: medicine PK_b9e0e6f37b7cadb5f402390928b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medicine
    ADD CONSTRAINT "PK_b9e0e6f37b7cadb5f402390928b" PRIMARY KEY (id);


--
-- Name: doctor_saved_item PK_bbc9343505e80c14b9d267bdf2a; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_saved_item
    ADD CONSTRAINT "PK_bbc9343505e80c14b9d267bdf2a" PRIMARY KEY (id);


--
-- Name: medical_document PK_bd2e233a13beb574af8db3fa43e; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_document
    ADD CONSTRAINT "PK_bd2e233a13beb574af8db3fa43e" PRIMARY KEY (id);


--
-- Name: family_history PK_cbd60bda074eb1c7c17fea20390; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.family_history
    ADD CONSTRAINT "PK_cbd60bda074eb1c7c17fea20390" PRIMARY KEY (id);


--
-- Name: chamber PK_cde4a9652dfc250c6184b3f6fb4; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chamber
    ADD CONSTRAINT "PK_cde4a9652dfc250c6184b3f6fb4" PRIMARY KEY (id);


--
-- Name: speciality PK_cfdbcfa372a34f2d9c1d5180052; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.speciality
    ADD CONSTRAINT "PK_cfdbcfa372a34f2d9c1d5180052" PRIMARY KEY (id);


--
-- Name: diagnosis PK_d5dbb1cc4e30790df368da56961; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diagnosis
    ADD CONSTRAINT "PK_d5dbb1cc4e30790df368da56961" PRIMARY KEY (id);


--
-- Name: appointment PK_e8be1a53027415e709ce8a2db74; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointment
    ADD CONSTRAINT "PK_e8be1a53027415e709ce8a2db74" PRIMARY KEY (id);


--
-- Name: doctor_patient PK_eab52a93c854c8d7c7ae8cfa279; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_patient
    ADD CONSTRAINT "PK_eab52a93c854c8d7c7ae8cfa279" PRIMARY KEY (id);


--
-- Name: diagnosis_item PK_ed39fab53d13c84e6887855f8c9; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diagnosis_item
    ADD CONSTRAINT "PK_ed39fab53d13c84e6887855f8c9" PRIMARY KEY (id);


--
-- Name: chamber_turn PK_ee24282b9d11896e214bed98a1e; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chamber_turn
    ADD CONSTRAINT "PK_ee24282b9d11896e214bed98a1e" PRIMARY KEY (id);


--
-- Name: district PK_ee5cb6fd5223164bb87ea693f1e; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.district
    ADD CONSTRAINT "PK_ee5cb6fd5223164bb87ea693f1e" PRIMARY KEY (id);


--
-- Name: doctor PK_ee6bf6c8de78803212c548fcb94; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor
    ADD CONSTRAINT "PK_ee6bf6c8de78803212c548fcb94" PRIMARY KEY (id);


--
-- Name: menstrual_history PK_f010d5b44302f12a7d0ab421090; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.menstrual_history
    ADD CONSTRAINT "PK_f010d5b44302f12a7d0ab421090" PRIMARY KEY (id);


--
-- Name: payment PK_fcaec7df5adf9cac408c686b2ab; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT "PK_fcaec7df5adf9cac408c686b2ab" PRIMARY KEY (id);


--
-- Name: doctor_staff REL_1d505814fed8c6bcd3c78e3f7e; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_staff
    ADD CONSTRAINT "REL_1d505814fed8c6bcd3c78e3f7e" UNIQUE ("accountId");


--
-- Name: payment REL_66d337cd623beab5f99244699b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT "REL_66d337cd623beab5f99244699b" UNIQUE ("appointmentId");


--
-- Name: patient REL_7d80c1776b4c07adc20c0f6d60; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient
    ADD CONSTRAINT "REL_7d80c1776b4c07adc20c0f6d60" UNIQUE ("accountId");


--
-- Name: doctor REL_b7d00d3985d6e28a635abe5589; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor
    ADD CONSTRAINT "REL_b7d00d3985d6e28a635abe5589" UNIQUE ("accountId");


--
-- Name: admin_user REL_f4a64072bf3931b136428d4d62; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_user
    ADD CONSTRAINT "REL_f4a64072bf3931b136428d4d62" UNIQUE ("accountId");


--
-- Name: degree UQ_09f8734f1d50e22fa95a43365b3; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.degree
    ADD CONSTRAINT "UQ_09f8734f1d50e22fa95a43365b3" UNIQUE (value);


--
-- Name: payment_gateway UQ_0ba9881f8203d6189e727b4d078; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_gateway
    ADD CONSTRAINT "UQ_0ba9881f8203d6189e727b4d078" UNIQUE (name);


--
-- Name: hospital UQ_8a23841c964290648eb2a851e84; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital
    ADD CONSTRAINT "UQ_8a23841c964290648eb2a851e84" UNIQUE (name);


--
-- Name: payment_gateway UQ_915a5db40fb02aed4fdec587771; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_gateway
    ADD CONSTRAINT "UQ_915a5db40fb02aed4fdec587771" UNIQUE (slug);


--
-- Name: speciality UQ_a20b43c6b36e055277860555a6d; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.speciality
    ADD CONSTRAINT "UQ_a20b43c6b36e055277860555a6d" UNIQUE (value);


--
-- Name: IDX_09d53bf524c2075f4a295dad62; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_09d53bf524c2075f4a295dad62" ON public.diagnosis_medicine USING btree ("diagnosisId");


--
-- Name: IDX_0b9714cb38c843b2a5ca45e683; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_0b9714cb38c843b2a5ca45e683" ON public.family_history USING btree ("patientId");


--
-- Name: IDX_0c1b544f9a65328918c44f199f; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_0c1b544f9a65328918c44f199f" ON public.medical_document USING btree ("patientId", "contentHash");


--
-- Name: IDX_110f61fcc3940584b0c76ea235; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_110f61fcc3940584b0c76ea235" ON public.appointment USING btree ("chamberTurnId", "appointmentDate", "reportSerial", "slotNumber") WHERE (status <> 'CANCELLED'::public.appointment_status_enum);


--
-- Name: IDX_161d8bcddc3d7dde67a6e39555; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_161d8bcddc3d7dde67a6e39555" ON public.drug_history USING btree ("diagnosisId");


--
-- Name: IDX_18d995ee0fc66f9ebded708850; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_18d995ee0fc66f9ebded708850" ON public.vitals USING btree ("patientId");


--
-- Name: IDX_1d505814fed8c6bcd3c78e3f7e; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_1d505814fed8c6bcd3c78e3f7e" ON public.doctor_staff USING btree ("accountId");


--
-- Name: IDX_1d836cdeec411148029c2ed710; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_1d836cdeec411148029c2ed710" ON public.appointment_document USING btree ("documentId");


--
-- Name: IDX_1e33150bbf763cd47087c869db; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_1e33150bbf763cd47087c869db" ON public.diagnosis USING btree ("appointmentId", sequence);


--
-- Name: IDX_20386e1ae4a1f2aed06398688e; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_20386e1ae4a1f2aed06398688e" ON public.chamber_turn USING btree ("chamberDayId");


--
-- Name: IDX_25f83ec43e30e28cfb8454f5c5; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_25f83ec43e30e28cfb8454f5c5" ON public.diagnosis_medicine USING btree ("medicineId");


--
-- Name: IDX_27fb5c3d97e12d575802726e7e; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_27fb5c3d97e12d575802726e7e" ON public.appointment USING btree ("doctorId", "appointmentDate", status);


--
-- Name: IDX_2dcb55997f3560b18de7c96546; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_2dcb55997f3560b18de7c96546" ON public.past_illness USING btree ("diagnosisId");


--
-- Name: IDX_3342ff70be4948c4f3e8c9507a; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_3342ff70be4948c4f3e8c9507a" ON public.sub_area USING btree ("areaId");


--
-- Name: IDX_361c5be93831d712050a78da8b; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_361c5be93831d712050a78da8b" ON public.call_session USING btree ("appointmentId") WHERE (status = ANY (ARRAY['RINGING'::public.call_session_status_enum, 'ANSWERED'::public.call_session_status_enum]));


--
-- Name: IDX_3d7910be62df26229e2d3b5a9e; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_3d7910be62df26229e2d3b5a9e" ON public.auth_token USING btree ("accountId");


--
-- Name: IDX_3d81b95ed87c71a8133c54f922; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_3d81b95ed87c71a8133c54f922" ON public.payment_status_log USING btree ("gatewayReference");


--
-- Name: IDX_43a6ba1ed37569777173e13245; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_43a6ba1ed37569777173e13245" ON public.chamber_day USING btree ("chamberId", weekday);


--
-- Name: IDX_45391589f74959c0ed7bd698b4; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_45391589f74959c0ed7bd698b4" ON public.drug_history USING btree ("patientId");


--
-- Name: IDX_49d51279ffb647832c898450c1; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_49d51279ffb647832c898450c1" ON public.prescription_template USING btree ("doctorId", "chamberId", id);


--
-- Name: IDX_4a4baf4dee8f288135fb3f0cd3; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_4a4baf4dee8f288135fb3f0cd3" ON public.diagnosis_item USING btree (code);


--
-- Name: IDX_4d08c777e8eff28d9c33124cf0; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_4d08c777e8eff28d9c33124cf0" ON public.sub_area USING btree ("divisionId");


--
-- Name: IDX_5522238afcf9962df2a1d7c315; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_5522238afcf9962df2a1d7c315" ON public.sub_area USING btree ("districtId");


--
-- Name: IDX_5680049de1250f069142bd5851; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_5680049de1250f069142bd5851" ON public.diagnosis_item USING btree ("diagnosisId", kind, "sortOrder");


--
-- Name: IDX_57d5fc50b69bbe1e43ebe3d4f3; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_57d5fc50b69bbe1e43ebe3d4f3" ON public.call_event USING btree ("appointmentId");


--
-- Name: IDX_589f5bdaa8b34421a72ca8bb3a; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_589f5bdaa8b34421a72ca8bb3a" ON public.diagnosis USING btree ("appointmentId");


--
-- Name: IDX_5a90f59e76c13a9aa52a61c169; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_5a90f59e76c13a9aa52a61c169" ON public.district USING btree ("divisionId");


--
-- Name: IDX_5b6676e79d75c2678d789786f3; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_5b6676e79d75c2678d789786f3" ON public.appointment_status_log USING btree ("appointmentId");


--
-- Name: IDX_5c3a899268650ed7872f8594d8; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_5c3a899268650ed7872f8594d8" ON public.diagnosis USING btree ("doctorId");


--
-- Name: IDX_5c853ec3164fba234c3d559876; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_5c853ec3164fba234c3d559876" ON public.area USING btree ("districtId");


--
-- Name: IDX_5fea8a198a6563dab8d115abd9; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_5fea8a198a6563dab8d115abd9" ON public.doctor USING btree ("bmdcCode");


--
-- Name: IDX_65a7889ee63586097b4ee2419a; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_65a7889ee63586097b4ee2419a" ON public.payment USING btree ("doctorId", status);


--
-- Name: IDX_65f23c497f852f83386091873b; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_65f23c497f852f83386091873b" ON public.doctor_off_date USING btree ("doctorId", date);


--
-- Name: IDX_66d337cd623beab5f99244699b; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_66d337cd623beab5f99244699b" ON public.payment USING btree ("appointmentId");


--
-- Name: IDX_680c4a0cd05dbb36aee8fe2a6f; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_680c4a0cd05dbb36aee8fe2a6f" ON public.family_history USING btree ("diagnosisId");


--
-- Name: IDX_681966657a8b18bc2e06d8316e; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_681966657a8b18bc2e06d8316e" ON public.medical_document USING btree ("patientId", id);


--
-- Name: IDX_690d510485b9271273a0111faa; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_690d510485b9271273a0111faa" ON public.audit_log USING btree ("actorType", "actorId");


--
-- Name: IDX_6c482c4529d87ca996338b3f57; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_6c482c4529d87ca996338b3f57" ON public.chamber USING btree ("doctorId");


--
-- Name: IDX_6d613640dfd9f0e70d5f22b336; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_6d613640dfd9f0e70d5f22b336" ON public.sms_outbox USING btree (status, "createdAt");


--
-- Name: IDX_6e511d636ea4438a6c4b0b7f39; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_6e511d636ea4438a6c4b0b7f39" ON public.payment USING btree ("patientId", status);


--
-- Name: IDX_6ea57e087ab1e2369b5e69e9d3; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_6ea57e087ab1e2369b5e69e9d3" ON public.appointment_document USING btree ("appointmentId", "documentId") WHERE ("deletedAt" IS NULL);


--
-- Name: IDX_714a7f608e39575ed3f202807f; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_714a7f608e39575ed3f202807f" ON public.doctor_saved_item USING btree ("doctorId", kind, text);


--
-- Name: IDX_7253c576c9bcaf94fe064341dd; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_7253c576c9bcaf94fe064341dd" ON public.audit_log USING btree ("entityType", "entityId");


--
-- Name: IDX_7301bc932980c9ce8c44829937; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_7301bc932980c9ce8c44829937" ON public.call_session USING btree ("patientId", status);


--
-- Name: IDX_7634f50cfa7ac8e4e4d5f31e35; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_7634f50cfa7ac8e4e4d5f31e35" ON public.auth_token USING btree ("tokenHash");


--
-- Name: IDX_76aeced7f5342f6faa62822936; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_76aeced7f5342f6faa62822936" ON public.area USING btree ("divisionId");


--
-- Name: IDX_78e013ffae12f5a1fc1dbefff9; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_78e013ffae12f5a1fc1dbefff9" ON public.audit_log USING btree ("createdAt");


--
-- Name: IDX_7c69786ba7b7a18d004c4962d3; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_7c69786ba7b7a18d004c4962d3" ON public.chamber_fee_rule USING btree ("chamberId", kind, "withinValue", "withinUnit") WHERE ("deletedAt" IS NULL);


--
-- Name: IDX_7cd2007f24ad4c2644331e0783; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_7cd2007f24ad4c2644331e0783" ON public.auth_token USING btree ("expiresAt");


--
-- Name: IDX_7d80c1776b4c07adc20c0f6d60; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_7d80c1776b4c07adc20c0f6d60" ON public.patient USING btree ("accountId");


--
-- Name: IDX_806f296eda11374914494e1400; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_806f296eda11374914494e1400" ON public.call_event USING btree ("callSessionId", "occurredAt");


--
-- Name: IDX_8125b16499863bfd699ba62c10; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_8125b16499863bfd699ba62c10" ON public.user_account USING btree (type, mobile) WHERE ("deletedAt" IS NULL);


--
-- Name: IDX_81b7bb2137ace246200ae81820; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_81b7bb2137ace246200ae81820" ON public.medicine USING btree ("sourceKey");


--
-- Name: IDX_883c738cdc6fe00fa520d3d2e2; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_883c738cdc6fe00fa520d3d2e2" ON public.doctor_staff USING btree ("doctorId");


--
-- Name: IDX_8bc9d7109db1ec42202e082f0d; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_8bc9d7109db1ec42202e082f0d" ON public.doctor_patient USING btree ("doctorId", "patientId");


--
-- Name: IDX_8ded2d3bce282057aede6b963b; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_8ded2d3bce282057aede6b963b" ON public.appointment USING btree ("patientId", "appointmentDate");


--
-- Name: IDX_8f487a00cbb2197a11349b4feb; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_8f487a00cbb2197a11349b4feb" ON public.call_session USING btree ("appointmentId", "initiatedAt");


--
-- Name: IDX_94c56b6260dde5b9ebd5ca491e; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_94c56b6260dde5b9ebd5ca491e" ON public.doctor_patient USING btree ("patientId", "isActive");


--
-- Name: IDX_952730170632c469c8e49e4723; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_952730170632c469c8e49e4723" ON public.vitals USING btree ("diagnosisId");


--
-- Name: IDX_967a609b6d025f67a596fb219a; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_967a609b6d025f67a596fb219a" ON public.staff_media USING btree ("staffId", type);


--
-- Name: IDX_99c13d6e968522ef1340b65560; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_99c13d6e968522ef1340b65560" ON public.doctor_medicine USING btree ("doctorId", "medicineId");


--
-- Name: IDX_9f6c34a61e87ba99a6a791fcb7; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_9f6c34a61e87ba99a6a791fcb7" ON public.doctor USING btree ("accessKey");


--
-- Name: IDX_a033ec35b43abb09d079922d67; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_a033ec35b43abb09d079922d67" ON public.menstrual_history USING btree ("patientId");


--
-- Name: IDX_a8f557ede4964634072fc07c19; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_a8f557ede4964634072fc07c19" ON public.patient USING btree ("districtId");


--
-- Name: IDX_aa218a3430fef7c4b7e95bfdc5; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_aa218a3430fef7c4b7e95bfdc5" ON public.doctor_patient USING btree ("doctorId", "isActive");


--
-- Name: IDX_aca5d85fccb85b154fa07187ee; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_aca5d85fccb85b154fa07187ee" ON public.chamber_change_log USING btree ("chamberId", id);


--
-- Name: IDX_appointment_chamber_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_appointment_chamber_date" ON public.appointment USING btree ("chamberId", "appointmentDate");


--
-- Name: IDX_appointment_date_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_appointment_date_status" ON public.appointment USING btree ("appointmentDate", status);


--
-- Name: IDX_b5b22bb1104534a308b9e08f27; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_b5b22bb1104534a308b9e08f27" ON public.user_account USING btree (type, email) WHERE (("deletedAt" IS NULL) AND (email IS NOT NULL));


--
-- Name: IDX_b7d00d3985d6e28a635abe5589; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_b7d00d3985d6e28a635abe5589" ON public.doctor USING btree ("accountId");


--
-- Name: IDX_bdcdf4ec31b69c3dd271384e7f; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_bdcdf4ec31b69c3dd271384e7f" ON public.payment_status_log USING btree ("paymentId");


--
-- Name: IDX_c2841ab8364b45b026ab6a63ba; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_c2841ab8364b45b026ab6a63ba" ON public.payment USING btree ("gatewayId", "transactionId") WHERE ("transactionId" IS NOT NULL);


--
-- Name: IDX_chamber_one_online; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_chamber_one_online" ON public.chamber USING btree ("doctorId") WHERE (("chamberType" = 'ONLINE'::public.chamber_chambertype_enum) AND ("deletedAt" IS NULL));


--
-- Name: IDX_d12087b343e0c51536d4231a52; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_d12087b343e0c51536d4231a52" ON public.otp_challenge USING btree ("expiresAt");


--
-- Name: IDX_dd0a9de126d8a86c66bbcc42e5; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_dd0a9de126d8a86c66bbcc42e5" ON public.patient USING btree ("divisionId");


--
-- Name: IDX_doctor_degreeIds; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_doctor_degreeIds" ON public.doctor USING gin ("degreeIds");


--
-- Name: IDX_doctor_hospitalIds; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_doctor_hospitalIds" ON public.doctor USING gin ("hospitalIds");


--
-- Name: IDX_doctor_medicine_brand_trgm; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_doctor_medicine_brand_trgm" ON public.doctor_medicine USING gin (lower(("brandName")::text) public.gin_trgm_ops);


--
-- Name: IDX_doctor_medicine_generic_trgm; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_doctor_medicine_generic_trgm" ON public.doctor_medicine USING gin (lower(("genericName")::text) public.gin_trgm_ops);


--
-- Name: IDX_doctor_specialityIds; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_doctor_specialityIds" ON public.doctor USING gin ("specialityIds");


--
-- Name: IDX_e351d8ac1f4f6c342ed12f3131; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_e351d8ac1f4f6c342ed12f3131" ON public.otp_challenge USING btree (mobile, purpose, "createdAt");


--
-- Name: IDX_edeb010a5405cf66655870f7a5; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_edeb010a5405cf66655870f7a5" ON public.call_session USING btree (room);


--
-- Name: IDX_f289eb5eeebce1e6504b8a78fc; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_f289eb5eeebce1e6504b8a78fc" ON public.appointment USING btree ("chamberTurnId", "appointmentDate");


--
-- Name: IDX_f4a64072bf3931b136428d4d62; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_f4a64072bf3931b136428d4d62" ON public.admin_user USING btree ("accountId");


--
-- Name: IDX_f6cdfe1492652d9617c54fd4ed; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_f6cdfe1492652d9617c54fd4ed" ON public.past_illness USING btree ("patientId");


--
-- Name: IDX_fade66edc1c7aad33495dd45d9; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_fade66edc1c7aad33495dd45d9" ON public.menstrual_history USING btree ("diagnosisId");


--
-- Name: IDX_medicine_brand_trgm; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_medicine_brand_trgm" ON public.medicine USING gin (lower(("brandName")::text) public.gin_trgm_ops);


--
-- Name: IDX_medicine_generic_trgm; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_medicine_generic_trgm" ON public.medicine USING gin (lower(("genericName")::text) public.gin_trgm_ops);


--
-- Name: doctor_patient FK_022378a74b4f8a631f985966643; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_patient
    ADD CONSTRAINT "FK_022378a74b4f8a631f985966643" FOREIGN KEY ("patientId") REFERENCES public.patient(id);


--
-- Name: diagnosis_medicine FK_09d53bf524c2075f4a295dad628; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diagnosis_medicine
    ADD CONSTRAINT "FK_09d53bf524c2075f4a295dad628" FOREIGN KEY ("diagnosisId") REFERENCES public.diagnosis(id) ON DELETE CASCADE;


--
-- Name: drug_history FK_161d8bcddc3d7dde67a6e39555a; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.drug_history
    ADD CONSTRAINT "FK_161d8bcddc3d7dde67a6e39555a" FOREIGN KEY ("diagnosisId") REFERENCES public.diagnosis(id) ON DELETE CASCADE;


--
-- Name: doctor_staff FK_1d505814fed8c6bcd3c78e3f7ed; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_staff
    ADD CONSTRAINT "FK_1d505814fed8c6bcd3c78e3f7ed" FOREIGN KEY ("accountId") REFERENCES public.user_account(id);


--
-- Name: appointment_document FK_1d836cdeec411148029c2ed7109; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointment_document
    ADD CONSTRAINT "FK_1d836cdeec411148029c2ed7109" FOREIGN KEY ("documentId") REFERENCES public.medical_document(id) ON DELETE RESTRICT;


--
-- Name: chamber_turn FK_20386e1ae4a1f2aed06398688ee; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chamber_turn
    ADD CONSTRAINT "FK_20386e1ae4a1f2aed06398688ee" FOREIGN KEY ("chamberDayId") REFERENCES public.chamber_day(id);


--
-- Name: diagnosis_item FK_27dd25d0d4c06cf63a089c5c94e; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diagnosis_item
    ADD CONSTRAINT "FK_27dd25d0d4c06cf63a089c5c94e" FOREIGN KEY ("diagnosisId") REFERENCES public.diagnosis(id) ON DELETE CASCADE;


--
-- Name: past_illness FK_2dcb55997f3560b18de7c965460; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.past_illness
    ADD CONSTRAINT "FK_2dcb55997f3560b18de7c965460" FOREIGN KEY ("diagnosisId") REFERENCES public.diagnosis(id) ON DELETE CASCADE;


--
-- Name: staff_media FK_330c78497f320cbae386d542552; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.staff_media
    ADD CONSTRAINT "FK_330c78497f320cbae386d542552" FOREIGN KEY ("staffId") REFERENCES public.doctor_staff(id);


--
-- Name: sub_area FK_3342ff70be4948c4f3e8c9507aa; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sub_area
    ADD CONSTRAINT "FK_3342ff70be4948c4f3e8c9507aa" FOREIGN KEY ("areaId") REFERENCES public.area(id);


--
-- Name: chamber FK_34e3f12dd49c8533d0d693a828e; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chamber
    ADD CONSTRAINT "FK_34e3f12dd49c8533d0d693a828e" FOREIGN KEY ("divisionId") REFERENCES public.division(id);


--
-- Name: diagnosis FK_395fff117ee8d082f8ac5221c45; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diagnosis
    ADD CONSTRAINT "FK_395fff117ee8d082f8ac5221c45" FOREIGN KEY ("templateId") REFERENCES public.prescription_template(id) ON DELETE RESTRICT;


--
-- Name: chamber_day FK_39884bde1536ebad542ec60b38b; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chamber_day
    ADD CONSTRAINT "FK_39884bde1536ebad542ec60b38b" FOREIGN KEY ("chamberId") REFERENCES public.chamber(id);


--
-- Name: auth_token FK_3d7910be62df26229e2d3b5a9ee; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auth_token
    ADD CONSTRAINT "FK_3d7910be62df26229e2d3b5a9ee" FOREIGN KEY ("accountId") REFERENCES public.user_account(id) ON DELETE CASCADE;


--
-- Name: sub_area FK_4d08c777e8eff28d9c33124cf01; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sub_area
    ADD CONSTRAINT "FK_4d08c777e8eff28d9c33124cf01" FOREIGN KEY ("divisionId") REFERENCES public.division(id);


--
-- Name: chamber FK_4e787c15785c6c7b0149ef5fca6; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chamber
    ADD CONSTRAINT "FK_4e787c15785c6c7b0149ef5fca6" FOREIGN KEY ("districtId") REFERENCES public.district(id);


--
-- Name: appointment FK_50736df8b34b9cbe709feb7a693; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointment
    ADD CONSTRAINT "FK_50736df8b34b9cbe709feb7a693" FOREIGN KEY ("chamberId") REFERENCES public.chamber(id);


--
-- Name: appointment FK_514bcc3fb1b8140f85bf1cde6e2; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointment
    ADD CONSTRAINT "FK_514bcc3fb1b8140f85bf1cde6e2" FOREIGN KEY ("doctorId") REFERENCES public.doctor(id);


--
-- Name: sub_area FK_5522238afcf9962df2a1d7c3159; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sub_area
    ADD CONSTRAINT "FK_5522238afcf9962df2a1d7c3159" FOREIGN KEY ("districtId") REFERENCES public.district(id);


--
-- Name: diagnosis FK_589f5bdaa8b34421a72ca8bb3a6; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diagnosis
    ADD CONSTRAINT "FK_589f5bdaa8b34421a72ca8bb3a6" FOREIGN KEY ("appointmentId") REFERENCES public.appointment(id) ON DELETE RESTRICT;


--
-- Name: district FK_5a90f59e76c13a9aa52a61c1692; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.district
    ADD CONSTRAINT "FK_5a90f59e76c13a9aa52a61c1692" FOREIGN KEY ("divisionId") REFERENCES public.division(id);


--
-- Name: diagnosis FK_5c3a899268650ed7872f8594d80; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.diagnosis
    ADD CONSTRAINT "FK_5c3a899268650ed7872f8594d80" FOREIGN KEY ("doctorId") REFERENCES public.doctor(id) ON DELETE RESTRICT;


--
-- Name: area FK_5c853ec3164fba234c3d5598763; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.area
    ADD CONSTRAINT "FK_5c853ec3164fba234c3d5598763" FOREIGN KEY ("districtId") REFERENCES public.district(id);


--
-- Name: appointment FK_5ce4c3130796367c93cd817948e; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointment
    ADD CONSTRAINT "FK_5ce4c3130796367c93cd817948e" FOREIGN KEY ("patientId") REFERENCES public.patient(id);


--
-- Name: payment FK_66d337cd623beab5f99244699b9; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT "FK_66d337cd623beab5f99244699b9" FOREIGN KEY ("appointmentId") REFERENCES public.appointment(id) ON DELETE CASCADE;


--
-- Name: family_history FK_680c4a0cd05dbb36aee8fe2a6f1; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.family_history
    ADD CONSTRAINT "FK_680c4a0cd05dbb36aee8fe2a6f1" FOREIGN KEY ("diagnosisId") REFERENCES public.diagnosis(id) ON DELETE CASCADE;


--
-- Name: medical_document FK_6998ce913f32957a5e494f97a1c; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_document
    ADD CONSTRAINT "FK_6998ce913f32957a5e494f97a1c" FOREIGN KEY ("patientId") REFERENCES public.patient(id) ON DELETE RESTRICT;


--
-- Name: hospital FK_6a6234995a301e4757c5be984ba; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital
    ADD CONSTRAINT "FK_6a6234995a301e4757c5be984ba" FOREIGN KEY ("subAreaId") REFERENCES public.sub_area(id);


--
-- Name: hospital FK_6a7d74f707ed8d321a4f2d4a640; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital
    ADD CONSTRAINT "FK_6a7d74f707ed8d321a4f2d4a640" FOREIGN KEY ("areaId") REFERENCES public.area(id);


--
-- Name: chamber FK_6c482c4529d87ca996338b3f57e; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chamber
    ADD CONSTRAINT "FK_6c482c4529d87ca996338b3f57e" FOREIGN KEY ("doctorId") REFERENCES public.doctor(id);


--
-- Name: chamber FK_74ca030c343c4d57e6309fdc7e4; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chamber
    ADD CONSTRAINT "FK_74ca030c343c4d57e6309fdc7e4" FOREIGN KEY ("hospitalId") REFERENCES public.hospital(id);


--
-- Name: area FK_76aeced7f5342f6faa62822936d; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.area
    ADD CONSTRAINT "FK_76aeced7f5342f6faa62822936d" FOREIGN KEY ("divisionId") REFERENCES public.division(id);


--
-- Name: appointment_document FK_7960c3225afd2b043dfa9e974f4; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointment_document
    ADD CONSTRAINT "FK_7960c3225afd2b043dfa9e974f4" FOREIGN KEY ("appointmentId") REFERENCES public.appointment(id) ON DELETE RESTRICT;


--
-- Name: patient FK_7d80c1776b4c07adc20c0f6d60f; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient
    ADD CONSTRAINT "FK_7d80c1776b4c07adc20c0f6d60f" FOREIGN KEY ("accountId") REFERENCES public.user_account(id);


--
-- Name: payment FK_7e7643680913eac17b94299c97c; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment
    ADD CONSTRAINT "FK_7e7643680913eac17b94299c97c" FOREIGN KEY ("gatewayId") REFERENCES public.payment_gateway(id);


--
-- Name: doctor_staff FK_883c738cdc6fe00fa520d3d2e2b; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_staff
    ADD CONSTRAINT "FK_883c738cdc6fe00fa520d3d2e2b" FOREIGN KEY ("doctorId") REFERENCES public.doctor(id);


--
-- Name: appointment FK_8bab55c50ad16a568e46c4806e4; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointment
    ADD CONSTRAINT "FK_8bab55c50ad16a568e46c4806e4" FOREIGN KEY ("referenceAppointmentId") REFERENCES public.appointment(id) ON DELETE SET NULL;


--
-- Name: vitals FK_952730170632c469c8e49e4723b; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.vitals
    ADD CONSTRAINT "FK_952730170632c469c8e49e4723b" FOREIGN KEY ("diagnosisId") REFERENCES public.diagnosis(id) ON DELETE CASCADE;


--
-- Name: hospital FK_a5acc204d536625e2c2e4b3140f; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital
    ADD CONSTRAINT "FK_a5acc204d536625e2c2e4b3140f" FOREIGN KEY ("districtId") REFERENCES public.district(id);


--
-- Name: patient FK_a8f557ede4964634072fc07c195; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient
    ADD CONSTRAINT "FK_a8f557ede4964634072fc07c195" FOREIGN KEY ("districtId") REFERENCES public.district(id);


--
-- Name: appointment FK_ad8281af406fe8cfc553d3a4672; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointment
    ADD CONSTRAINT "FK_ad8281af406fe8cfc553d3a4672" FOREIGN KEY ("chamberTurnId") REFERENCES public.chamber_turn(id);


--
-- Name: doctor FK_b7d00d3985d6e28a635abe5589a; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor
    ADD CONSTRAINT "FK_b7d00d3985d6e28a635abe5589a" FOREIGN KEY ("accountId") REFERENCES public.user_account(id);


--
-- Name: chamber_fee_rule FK_bef9209218ddb86ae5f140dc3f8; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chamber_fee_rule
    ADD CONSTRAINT "FK_bef9209218ddb86ae5f140dc3f8" FOREIGN KEY ("chamberId") REFERENCES public.chamber(id);


--
-- Name: hospital FK_c140494ff2ead2ef870c33b40af; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hospital
    ADD CONSTRAINT "FK_c140494ff2ead2ef870c33b40af" FOREIGN KEY ("divisionId") REFERENCES public.division(id);


--
-- Name: doctor_off_date FK_cb948442e4ea77c1a151a594f5d; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_off_date
    ADD CONSTRAINT "FK_cb948442e4ea77c1a151a594f5d" FOREIGN KEY ("doctorId") REFERENCES public.doctor(id);


--
-- Name: doctor_medicine FK_ce86767bc3dcee1f578b558c59d; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_medicine
    ADD CONSTRAINT "FK_ce86767bc3dcee1f578b558c59d" FOREIGN KEY ("doctorId") REFERENCES public.doctor(id) ON DELETE CASCADE;


--
-- Name: patient FK_dd0a9de126d8a86c66bbcc42e5b; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient
    ADD CONSTRAINT "FK_dd0a9de126d8a86c66bbcc42e5b" FOREIGN KEY ("divisionId") REFERENCES public.division(id);


--
-- Name: prescription_template FK_eae33bca8463bd1a9509de953b5; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescription_template
    ADD CONSTRAINT "FK_eae33bca8463bd1a9509de953b5" FOREIGN KEY ("chamberId") REFERENCES public.chamber(id) ON DELETE CASCADE;


--
-- Name: admin_user FK_f4a64072bf3931b136428d4d620; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_user
    ADD CONSTRAINT "FK_f4a64072bf3931b136428d4d620" FOREIGN KEY ("accountId") REFERENCES public.user_account(id);


--
-- Name: prescription_template FK_fa7ce3fbea1fa5100c0e3fd540f; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.prescription_template
    ADD CONSTRAINT "FK_fa7ce3fbea1fa5100c0e3fd540f" FOREIGN KEY ("doctorId") REFERENCES public.doctor(id) ON DELETE CASCADE;


--
-- Name: menstrual_history FK_fade66edc1c7aad33495dd45d99; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.menstrual_history
    ADD CONSTRAINT "FK_fade66edc1c7aad33495dd45d99" FOREIGN KEY ("diagnosisId") REFERENCES public.diagnosis(id) ON DELETE CASCADE;


--
-- Name: doctor_saved_item FK_fb9b278558e3b2e06cbddcd3587; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_saved_item
    ADD CONSTRAINT "FK_fb9b278558e3b2e06cbddcd3587" FOREIGN KEY ("doctorId") REFERENCES public.doctor(id) ON DELETE CASCADE;


--
-- Name: doctor_patient FK_fdaddf39db96906e183460b8824; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.doctor_patient
    ADD CONSTRAINT "FK_fdaddf39db96906e183460b8824" FOREIGN KEY ("doctorId") REFERENCES public.doctor(id);


--
-- PostgreSQL database dump complete
--

\unrestrict NdF0xB1qY6af5GvWzRWYv1Cl6gS5M2eOXPfTsVHhjCt1VhGByosbHE8cGZNmApB

