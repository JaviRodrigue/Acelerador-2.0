import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMetricsToEditionParticipant1786000000000 implements MigrationInterface {
  name = 'AddMetricsToEditionParticipant1786000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "edition_participants"
        ADD COLUMN IF NOT EXISTS "observations" text,
        ADD COLUMN IF NOT EXISTS "attendance" character varying,
        ADD COLUMN IF NOT EXISTS "participation" character varying;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "edition_participants"
        DROP COLUMN IF EXISTS "observations",
        DROP COLUMN IF EXISTS "attendance",
        DROP COLUMN IF EXISTS "participation";
    `);
  }
}
