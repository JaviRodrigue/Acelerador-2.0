import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMilestones1782213784093 implements MigrationInterface {
  name = 'CreateMilestones1782213784093';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$
      BEGIN
        CREATE TYPE "milestone_type" AS ENUM ('REFERENCE', 'DELIVERABLE');
      EXCEPTION
        WHEN duplicate_object THEN NULL;
      END
      $$;
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        CREATE TYPE "milestone_status" AS ENUM ('PENDING', 'COMPLETED');
      EXCEPTION
        WHEN duplicate_object THEN NULL;
      END
      $$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "milestones" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "name" varchar NOT NULL,
        "description" text,
        "date" date NOT NULL,
        "type" milestone_type NOT NULL,
        "status" milestone_status NOT NULL DEFAULT 'PENDING',
        "edition_id" uuid NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "milestones_edition_id_fkey"
          FOREIGN KEY ("edition_id")
          REFERENCES "editions"("id")
          ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "milestones_edition_id_date_idx"
      ON "milestones" ("edition_id", "date")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "milestones"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "milestone_status"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "milestone_type"`);
  }
}
