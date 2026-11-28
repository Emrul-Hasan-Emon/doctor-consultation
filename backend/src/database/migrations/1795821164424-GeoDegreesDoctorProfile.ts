import { MigrationInterface, QueryRunner } from 'typeorm';

export class GeoDegreesDoctorProfile1795821164424 implements MigrationInterface {
  name = 'GeoDegreesDoctorProfile1795821164424';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "hospital" RENAME COLUMN "status" TO "isActive"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" RENAME COLUMN "profilePic" TO "profilePicUrl"`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ALTER COLUMN "profilePicUrl" TYPE character varying(1024)`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ALTER COLUMN "signatureUrl" TYPE character varying(1024)`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" DROP CONSTRAINT "FK_481703e5094c9305b69f8d61b58"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_481703e5094c9305b69f8d61b5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "division" RENAME COLUMN "status" TO "isActive"`,
    );
    await queryRunner.query(
      `ALTER TABLE "district" RENAME COLUMN "status" TO "isActive"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."area_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."area_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TABLE "area" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "createdBy" integer, "creatorName" character varying(255), "creatorType" "public"."area_creatortype_enum", "updatedBy" integer, "updaterName" character varying(255), "updaterType" "public"."area_updatertype_enum", "name" character varying(255) NOT NULL, "nameBN" character varying(255), "isActive" boolean NOT NULL DEFAULT true, "divisionId" integer NOT NULL, "districtId" integer NOT NULL, CONSTRAINT "PK_39d5e4de490139d6535d75f42ff" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_76aeced7f5342f6faa62822936" ON "area"  ("divisionId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_5c853ec3164fba234c3d559876" ON "area"  ("districtId") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."sub_area_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."sub_area_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TABLE "sub_area" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "createdBy" integer, "creatorName" character varying(255), "creatorType" "public"."sub_area_creatortype_enum", "updatedBy" integer, "updaterName" character varying(255), "updaterType" "public"."sub_area_updatertype_enum", "name" character varying(255) NOT NULL, "nameBN" character varying(255), "isActive" boolean NOT NULL DEFAULT true, "divisionId" integer NOT NULL, "districtId" integer NOT NULL, "areaId" integer NOT NULL, CONSTRAINT "PK_4c16db4eceebbe125772f91c394" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4d08c777e8eff28d9c33124cf0" ON "sub_area"  ("divisionId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_5522238afcf9962df2a1d7c315" ON "sub_area"  ("districtId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_3342ff70be4948c4f3e8c9507a" ON "sub_area"  ("areaId") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."degree_creatortype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."degree_updatertype_enum" AS ENUM('ADMIN', 'DOCTOR', 'DOCTOR_STAFF', 'PATIENT')`,
    );
    await queryRunner.query(
      `CREATE TABLE "degree" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "createdBy" integer, "creatorName" character varying(255), "creatorType" "public"."degree_creatortype_enum", "updatedBy" integer, "updaterName" character varying(255), "updaterType" "public"."degree_updatertype_enum", "name" character varying(255) NOT NULL, "nameBN" character varying(255), "title" character varying(255), "titleBN" character varying(255), "description" text, "descriptionBN" text, "value" character varying(255) NOT NULL, "icon" character varying(255), "isActive" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_09f8734f1d50e22fa95a43365b3" UNIQUE ("value"), CONSTRAINT "PK_98a6bfd72670bddb790a13cbca1" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`ALTER TABLE "hospital" DROP COLUMN "alias"`);
    await queryRunner.query(`ALTER TABLE "hospital" DROP COLUMN "aliasBN"`);
    await queryRunner.query(`ALTER TABLE "hospital" DROP COLUMN "phone"`);
    await queryRunner.query(`ALTER TABLE "hospital" DROP COLUMN "email"`);
    await queryRunner.query(`ALTER TABLE "hospital" DROP COLUMN "banner"`);
    await queryRunner.query(
      `ALTER TABLE "hospital" ADD "imagePath" character varying(512)`,
    );
    await queryRunner.query(
      `ALTER TABLE "hospital" ADD "imageUrl" character varying(1024)`,
    );
    await queryRunner.query(`ALTER TABLE "hospital" ADD "areaId" integer`);
    await queryRunner.query(`ALTER TABLE "hospital" ADD "subAreaId" integer`);
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "profilePicPath" character varying(512)`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "signaturePath" character varying(512)`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "specialityIds" integer array NOT NULL DEFAULT '{}'`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "degreeIds" integer array NOT NULL DEFAULT '{}'`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "hospitalIds" integer array NOT NULL DEFAULT '{}'`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."doctor_status_enum" AS ENUM('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED')`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "status" "public"."doctor_status_enum" NOT NULL DEFAULT 'PENDING'`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "presentDivisionId" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "presentDistrictId" integer`,
    );
    await queryRunner.query(`ALTER TABLE "doctor" ADD "presentAreaId" integer`);
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "presentSubAreaId" integer`,
    );
    await queryRunner.query(`ALTER TABLE "doctor" ADD "presentAddress" text`);
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "permanentDivisionId" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "permanentDistrictId" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "permanentAreaId" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "doctor" ADD "permanentSubAreaId" integer`,
    );
    await queryRunner.query(`ALTER TABLE "doctor" ADD "permanentAddress" text`);
    await queryRunner.query(
      `CREATE INDEX "IDX_5a90f59e76c13a9aa52a61c169" ON "district"  ("divisionId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "area" ADD CONSTRAINT "FK_76aeced7f5342f6faa62822936d" FOREIGN KEY ("divisionId") REFERENCES "division"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "area" ADD CONSTRAINT "FK_5c853ec3164fba234c3d5598763" FOREIGN KEY ("districtId") REFERENCES "district"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sub_area" ADD CONSTRAINT "FK_4d08c777e8eff28d9c33124cf01" FOREIGN KEY ("divisionId") REFERENCES "division"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sub_area" ADD CONSTRAINT "FK_5522238afcf9962df2a1d7c3159" FOREIGN KEY ("districtId") REFERENCES "district"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sub_area" ADD CONSTRAINT "FK_3342ff70be4948c4f3e8c9507aa" FOREIGN KEY ("areaId") REFERENCES "area"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "hospital" ADD CONSTRAINT "FK_6a7d74f707ed8d321a4f2d4a640" FOREIGN KEY ("areaId") REFERENCES "area"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "hospital" ADD CONSTRAINT "FK_6a6234995a301e4757c5be984ba" FOREIGN KEY ("subAreaId") REFERENCES "sub_area"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );

    // Keep an old hospital icon as the logo.
    await queryRunner.query(`UPDATE "hospital" SET "imageUrl" = "icon"`);
    await queryRunner.query(`ALTER TABLE "hospital" DROP COLUMN "icon"`);

    // Doctors that already exist were in use, so they stay visible and bookable.
    await queryRunner.query(`UPDATE "doctor" SET "status" = 'APPROVED'`);
    await queryRunner.query(
      `UPDATE "doctor" SET "specialityIds" = ARRAY["specialityId"] WHERE "specialityId" IS NOT NULL`,
    );

    // "MBBS, FCPS (Medicine)" becomes degree rows, referenced in the same order.
    await queryRunner.query(`
      WITH parts AS (
        SELECT d.id AS doctor_id, p.ord, btrim(p.part) AS name,
               btrim((regexp_split_to_array(coalesce(d."degreesBN", ''), ','))[p.ord]) AS name_bn,
               cardinality(regexp_split_to_array(d."degrees", ',')) =
               cardinality(regexp_split_to_array(coalesce(d."degreesBN", ''), ',')) AS aligned
        FROM "doctor" d, regexp_split_to_table(d."degrees", ',') WITH ORDINALITY AS p(part, ord)
        WHERE btrim(p.part) <> ''
      ), names AS (
        SELECT lower(name) AS key, min(name) AS name,
               max(CASE WHEN aligned THEN nullif(name_bn, '') END) AS name_bn
        FROM parts GROUP BY lower(name)
      )
      INSERT INTO "degree" ("name", "nameBN", "value")
      SELECT name, name_bn,
             coalesce(nullif(btrim(regexp_replace(key, '[^a-z0-9]+', '-', 'g'), '-'), ''), 'degree')
             || CASE WHEN row_number() OVER (
                  PARTITION BY btrim(regexp_replace(key, '[^a-z0-9]+', '-', 'g'), '-') ORDER BY key
                ) > 1 THEN '-' || row_number() OVER (
                  PARTITION BY btrim(regexp_replace(key, '[^a-z0-9]+', '-', 'g'), '-') ORDER BY key
                )::text ELSE '' END
      FROM names
    `);
    await queryRunner.query(`
      UPDATE "doctor" d SET "degreeIds" = x.ids FROM (
        SELECT d2.id, array_agg(g.id ORDER BY p.ord) AS ids
        FROM "doctor" d2, regexp_split_to_table(d2."degrees", ',') WITH ORDINALITY AS p(part, ord)
        JOIN "degree" g ON lower(g."name") = lower(btrim(p.part))
        GROUP BY d2.id
      ) x WHERE x.id = d.id
    `);
    await queryRunner.query(`ALTER TABLE "doctor" DROP COLUMN "specialityId"`);
    await queryRunner.query(`ALTER TABLE "doctor" DROP COLUMN "degrees"`);
    await queryRunner.query(`ALTER TABLE "doctor" DROP COLUMN "degreesBN"`);

    for (const column of ['specialityIds', 'degreeIds', 'hospitalIds']) {
      await queryRunner.query(
        `CREATE INDEX "IDX_doctor_${column}" ON "doctor" USING gin ("${column}")`,
      );
    }
  }

  public down(): Promise<void> {
    // Dropped columns held data that this migration converted or removed.
    // Restore from a database backup instead of reverting.
    return Promise.reject(
      new Error('GeoDegreesDoctorProfile cannot be reverted; restore a backup'),
    );
  }
}
