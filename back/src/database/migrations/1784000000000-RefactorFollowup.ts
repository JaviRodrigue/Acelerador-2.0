import { MigrationInterface, QueryRunner } from 'typeorm';

export class RefactorFollowup1784000000000 implements MigrationInterface {
  name = 'RefactorFollowup1784000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Create enum type
    await queryRunner.query(`
DO $$ BEGIN
  CREATE TYPE "followup_category" AS ENUM ('AVANCE', 'ALERTA', 'OBSERVACION_GENERAL');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
    `);

    // 2. Add new columns (nullable first for backfill)
    await queryRunner.query(`ALTER TABLE "followups" ADD COLUMN "content" text`);
    await queryRunner.query(`ALTER TABLE "followups" ADD COLUMN "category" character varying NOT NULL DEFAULT 'OBSERVACION_GENERAL'`);
    await queryRunner.query(`ALTER TABLE "followups" ADD COLUMN "is_alert" boolean NOT NULL DEFAULT false`);
    await queryRunner.query(`ALTER TABLE "followups" ADD COLUMN "author_id" uuid`);
    await queryRunner.query(`ALTER TABLE "followups" ADD COLUMN "participant_id" uuid`);

    // 3. Backfill content from observations
    await queryRunner.query(`
UPDATE "followups" SET "content" = COALESCE("observations", 'Sin contenido')
    `);

    // 4. Backfill is_alert from alerts
    await queryRunner.query(`
UPDATE "followups" SET "is_alert" = true
WHERE "alerts" IS NOT NULL AND TRIM("alerts") != ''
    `);

    // 5. Backfill category based on old data
    await queryRunner.query(`
UPDATE "followups" SET "category" = 'ALERTA'
WHERE "is_alert" = true
    `);
    await queryRunner.query(`
UPDATE "followups" SET "category" = 'AVANCE'
WHERE "is_alert" = false AND "observations" IS NOT NULL AND TRIM("observations") != ''
    `);

    // 6. Backfill author_id from edition_mentors.user_id
    await queryRunner.query(`
UPDATE "followups" f
SET "author_id" = em."user_id"
FROM "edition_mentors" em
WHERE f."mentor_id" = em."id"
AND f."author_id" IS NULL
    `);

    // 7. Set remaining null author_ids to a fallback (shouldn't happen with valid data)
    await queryRunner.query(`
UPDATE "followups" SET "author_id" = (
  SELECT "id" FROM "users" WHERE "email" = 'admin@polo.dev' LIMIT 1
) WHERE "author_id" IS NULL
    `);

    // 8. Make author_id NOT NULL
    await queryRunner.query(`ALTER TABLE "followups" ALTER COLUMN "author_id" SET NOT NULL`);

    // 9. Make content NOT NULL
    await queryRunner.query(`ALTER TABLE "followups" ALTER COLUMN "content" SET NOT NULL`);

    // 10. Drop old FK constraint and columns
    await queryRunner.query(`ALTER TABLE "followups" DROP CONSTRAINT IF EXISTS "followups_mentor_id_fkey"`);
    await queryRunner.query(`ALTER TABLE "followups" DROP COLUMN "mentor_id"`);
    await queryRunner.query(`ALTER TABLE "followups" DROP COLUMN "observations"`);
    await queryRunner.query(`ALTER TABLE "followups" DROP COLUMN "alerts"`);
    await queryRunner.query(`ALTER TABLE "followups" DROP COLUMN "participation_level"`);
    await queryRunner.query(`ALTER TABLE "followups" DROP COLUMN "attendance"`);

    // 11. Add new FK constraints
    await queryRunner.query(`
ALTER TABLE "followups" ADD CONSTRAINT "followups_author_id_fkey"
  FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE
    `);
    await queryRunner.query(`
ALTER TABLE "followups" ADD CONSTRAINT "followups_participant_id_fkey"
  FOREIGN KEY ("participant_id") REFERENCES "users"("id") ON DELETE SET NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Reverse migration: restore old schema
    await queryRunner.query(`ALTER TABLE "followups" DROP CONSTRAINT IF EXISTS "followups_author_id_fkey"`);
    await queryRunner.query(`ALTER TABLE "followups" DROP CONSTRAINT IF EXISTS "followups_participant_id_fkey"`);

    await queryRunner.query(`ALTER TABLE "followups" ADD COLUMN "mentor_id" uuid`);
    await queryRunner.query(`ALTER TABLE "followups" ADD COLUMN "observations" text`);
    await queryRunner.query(`ALTER TABLE "followups" ADD COLUMN "alerts" text`);
    await queryRunner.query(`ALTER TABLE "followups" ADD COLUMN "participation_level" character varying NOT NULL DEFAULT 'MEDIUM'`);
    await queryRunner.query(`ALTER TABLE "followups" ADD COLUMN "attendance" boolean NOT NULL DEFAULT true`);

    // Backfill mentor_id from author_id (best effort)
    await queryRunner.query(`
UPDATE "followups" f
SET "mentor_id" = em."id"
FROM "edition_mentors" em
WHERE em."user_id" = f."author_id"
AND f."mentor_id" IS NULL
LIMIT 1
    `);

    await queryRunner.query(`ALTER TABLE "followups" ALTER COLUMN "mentor_id" SET NOT NULL`);

    await queryRunner.query(`ALTER TABLE "followups" DROP COLUMN "author_id"`);
    await queryRunner.query(`ALTER TABLE "followups" DROP COLUMN "participant_id"`);
    await queryRunner.query(`ALTER TABLE "followups" DROP COLUMN "content"`);
    await queryRunner.query(`ALTER TABLE "followups" DROP COLUMN "category"`);
    await queryRunner.query(`ALTER TABLE "followups" DROP COLUMN "is_alert"`);

    await queryRunner.query(`
ALTER TABLE "followups" ADD CONSTRAINT "followups_mentor_id_fkey"
  FOREIGN KEY ("mentor_id") REFERENCES "edition_mentors"("id")
    `);

    await queryRunner.query(`DROP TYPE IF EXISTS "followup_category"`);
  }
}
