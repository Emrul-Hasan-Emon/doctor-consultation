import { MigrationInterface, QueryRunner } from 'typeorm';

export class AppointmentArrival1797300000000 implements MigrationInterface {
  name = 'AppointmentArrival1797300000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "appointment" ADD "arrivedAt" TIMESTAMP WITH TIME ZONE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "appointment" DROP COLUMN "arrivedAt"`,
    );
  }
}
