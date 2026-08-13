// One-shot script to bring the database to the expected schema state.
// It applies all missing changes idempotently (IF NOT EXISTS / IF EXISTS)
// and marks all migrations as executed so TypeORM won't try to re-run them.
//
// Run with: npx ts-node src/database/fix-schema-full.ts

import 'dotenv/config';
import { DataSource } from 'typeorm';

const ds = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USER ?? 'postgres',
  password: process.env.DB_PASSWORD ?? '123456789',
  database: process.env.DB_NAME ?? 'postgres',
});

async function main() {
  await ds.initialize();
  console.log('Connected to database.\n');

  // ── 1. CreateTeamMessages (already applied by the failed run, but let's be safe) ──
  console.log('1. Ensuring team_messages table...');
  await ds.query(`
    CREATE TABLE IF NOT EXISTS "team_messages" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "team_id" uuid NOT NULL,
      "user_id" uuid NOT NULL,
      "content" text NOT NULL,
      "created_at" timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT "team_messages_team_id_fkey"
        FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE CASCADE,
      CONSTRAINT "team_messages_user_id_fkey"
        FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
    );
  `);
  await ds.query(`
    CREATE INDEX IF NOT EXISTS "team_messages_team_id_idx"
      ON "team_messages" ("team_id", "created_at" DESC);
  `);

  // ── 2. RefactorFollowup: transform followups from old schema to new ──
  console.log('2. Refactoring followups table...');

  // Create enum type if not exists
  await ds.query(`
    DO $$ BEGIN
      CREATE TYPE "followup_category" AS ENUM ('AVANCE', 'ALERTA', 'OBSERVACION_GENERAL');
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);
  await ds.query(`
    DO $$ BEGIN
      CREATE TYPE "followup_status" AS ENUM ('PENDING', 'IN_REVIEW', 'RESOLVED');
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);

  // Add new columns (IF NOT EXISTS)
  await ds.query(`ALTER TABLE "followups" ADD COLUMN IF NOT EXISTS "content" text`);
  await ds.query(`ALTER TABLE "followups" ADD COLUMN IF NOT EXISTS "category" character varying NOT NULL DEFAULT 'OBSERVACION_GENERAL'`);
  await ds.query(`ALTER TABLE "followups" ADD COLUMN IF NOT EXISTS "is_alert" boolean NOT NULL DEFAULT false`);
  await ds.query(`ALTER TABLE "followups" ADD COLUMN IF NOT EXISTS "author_id" uuid`);
  await ds.query(`ALTER TABLE "followups" ADD COLUMN IF NOT EXISTS "participant_id" uuid`);
  await ds.query(`ALTER TABLE "followups" ADD COLUMN IF NOT EXISTS "milestone_id" uuid`);
  await ds.query(`ALTER TABLE "followups" ADD COLUMN IF NOT EXISTS "title" varchar`);
  await ds.query(`ALTER TABLE "followups" ADD COLUMN IF NOT EXISTS "status" "followup_status" NOT NULL DEFAULT 'PENDING'`);
  await ds.query(`ALTER TABLE "followups" ADD COLUMN IF NOT EXISTS "resolved_by" uuid`);
  await ds.query(`ALTER TABLE "followups" ADD COLUMN IF NOT EXISTS "resolution_comment" text`);
  await ds.query(`ALTER TABLE "followups" ADD COLUMN IF NOT EXISTS "resolved_at" timestamptz`);

  // Backfill content from observations (if old columns exist)
  const hasObservations = await ds.query(`
    SELECT column_name FROM information_schema.columns
    WHERE table_name = 'followups' AND column_name = 'observations'
  `);
  if (hasObservations.length > 0) {
    console.log('   Backfilling content from observations...');
    await ds.query(`UPDATE "followups" SET "content" = COALESCE("observations", 'Sin contenido') WHERE "content" IS NULL`);
    await ds.query(`UPDATE "followups" SET "is_alert" = true WHERE "alerts" IS NOT NULL AND TRIM("alerts") != ''`);
    await ds.query(`UPDATE "followups" SET "category" = 'ALERTA' WHERE "is_alert" = true`);
    await ds.query(`UPDATE "followups" SET "category" = 'AVANCE' WHERE "is_alert" = false AND "observations" IS NOT NULL AND TRIM("observations") != ''`);
  }

  // Backfill author_id from mentor_id → edition_mentors.user_id (if old column exists)
  const hasMentorId = await ds.query(`
    SELECT column_name FROM information_schema.columns
    WHERE table_name = 'followups' AND column_name = 'mentor_id'
  `);
  if (hasMentorId.length > 0) {
    console.log('   Backfilling author_id from mentor_id...');
    await ds.query(`
      UPDATE "followups" f
      SET "author_id" = em."user_id"
      FROM "edition_mentors" em
      WHERE f."mentor_id" = em."id"
      AND f."author_id" IS NULL
    `);
    // Fallback for any remaining nulls
    await ds.query(`
      UPDATE "followups" SET "author_id" = (
        SELECT "id" FROM "users" LIMIT 1
      ) WHERE "author_id" IS NULL
    `);
  }

  // Set content NOT NULL (in case any null left)
  await ds.query(`UPDATE "followups" SET "content" = 'Sin contenido' WHERE "content" IS NULL`);
  await ds.query(`ALTER TABLE "followups" ALTER COLUMN "content" SET NOT NULL`);

  // Handle author_id: set NOT NULL only if all rows have values
  const nullAuthors = await ds.query(`SELECT COUNT(*) as cnt FROM "followups" WHERE "author_id" IS NULL`);
  if (parseInt(nullAuthors[0].cnt) === 0) {
    await ds.query(`ALTER TABLE "followups" ALTER COLUMN "author_id" SET NOT NULL`);
  } else {
    console.log('   WARNING: Some followups have NULL author_id, setting fallback...');
    await ds.query(`
      UPDATE "followups" SET "author_id" = (SELECT "id" FROM "users" LIMIT 1)
      WHERE "author_id" IS NULL
    `);
    await ds.query(`ALTER TABLE "followups" ALTER COLUMN "author_id" SET NOT NULL`);
  }

  // Drop old columns and constraints
  await ds.query(`ALTER TABLE "followups" DROP CONSTRAINT IF EXISTS "followups_mentor_id_fkey"`);
  await ds.query(`ALTER TABLE "followups" DROP COLUMN IF EXISTS "mentor_id"`);
  await ds.query(`ALTER TABLE "followups" DROP COLUMN IF EXISTS "observations"`);
  await ds.query(`ALTER TABLE "followups" DROP COLUMN IF EXISTS "alerts"`);
  await ds.query(`ALTER TABLE "followups" DROP COLUMN IF EXISTS "participation_level"`);
  await ds.query(`ALTER TABLE "followups" DROP COLUMN IF EXISTS "attendance"`);

  // Add FK constraints (drop first to be idempotent)
  await ds.query(`ALTER TABLE "followups" DROP CONSTRAINT IF EXISTS "followups_author_id_fkey"`);
  await ds.query(`ALTER TABLE "followups" DROP CONSTRAINT IF EXISTS "followups_participant_id_fkey"`);
  await ds.query(`ALTER TABLE "followups" DROP CONSTRAINT IF EXISTS "followups_resolved_by_fkey"`);
  await ds.query(`ALTER TABLE "followups" DROP CONSTRAINT IF EXISTS "followups_team_id_fkey"`);

  await ds.query(`ALTER TABLE "followups" ADD CONSTRAINT "followups_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE CASCADE`);
  await ds.query(`ALTER TABLE "followups" ADD CONSTRAINT "followups_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE NO ACTION`);
  await ds.query(`ALTER TABLE "followups" ADD CONSTRAINT "followups_participant_id_fkey" FOREIGN KEY ("participant_id") REFERENCES "users"("id") ON DELETE NO ACTION`);
  await ds.query(`ALTER TABLE "followups" ADD CONSTRAINT "followups_resolved_by_fkey" FOREIGN KEY ("resolved_by") REFERENCES "users"("id") ON DELETE NO ACTION`);

  // ── 3. Convert category column to proper enum type ──
  console.log('3. Converting category to enum type...');
  // Check current type
  const catCol = await ds.query(`
    SELECT data_type, udt_name FROM information_schema.columns
    WHERE table_name = 'followups' AND column_name = 'category'
  `);
  if (catCol.length > 0 && catCol[0].udt_name !== 'followup_category') {
    await ds.query(`ALTER TABLE "followups" ALTER COLUMN "category" DROP DEFAULT`);
    await ds.query(`ALTER TABLE "followups" ALTER COLUMN "category" TYPE "followup_category" USING "category"::"followup_category"`);
    await ds.query(`ALTER TABLE "followups" ALTER COLUMN "category" SET DEFAULT 'OBSERVACION_GENERAL'`);
  }

  // ── 4. AddEditionOrganization ──
  console.log('4. Ensuring edition_organizations table...');
  await ds.query(`
    CREATE TABLE IF NOT EXISTS "edition_organizations" (
      "id" uuid NOT NULL DEFAULT gen_random_uuid(),
      "edition_id" uuid NOT NULL,
      "organization_id" uuid NOT NULL,
      "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      CONSTRAINT "PK_edition_organizations" PRIMARY KEY ("id"),
      CONSTRAINT "UQ_edition_organization" UNIQUE ("edition_id", "organization_id"),
      CONSTRAINT "FK_edition_org_edition" FOREIGN KEY ("edition_id") REFERENCES "editions"("id") ON DELETE CASCADE,
      CONSTRAINT "FK_edition_org_organization" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE
    )
  `);

  // ── 5. UpdateEditionStatus: enum changes ──
  console.log('5. Updating enum types...');
  // project_status: add REJECTED if not exists
  await ds.query(`
    DO $$ BEGIN
      ALTER TYPE "public"."project_status" ADD VALUE 'REJECTED';
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);
  // participant_status: add INACTIVE if not exists
  await ds.query(`
    DO $$ BEGIN
      ALTER TYPE "public"."participant_status" ADD VALUE 'INACTIVE';
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);

  // edition_status: ensure TEAM_FORMING and EXECUTION exist
  // Check if TEAM_FORMING already exists
  const editionEnumVals = await ds.query(`SELECT unnest(enum_range(NULL::"edition_status"))::text as val`);
  const editionVals = editionEnumVals.map((r: any) => r.val);
  if (!editionVals.includes('TEAM_FORMING') || !editionVals.includes('EXECUTION')) {
    console.log('   Recreating edition_status enum...');
    await ds.query(`ALTER TYPE "public"."edition_status" RENAME TO "edition_status_old"`);
    await ds.query(`CREATE TYPE "public"."edition_status" AS ENUM('PLANNED', 'OPEN', 'TEAM_FORMING', 'EXECUTION', 'CLOSING', 'FINISHED', 'ARCHIVED')`);
    await ds.query(`ALTER TABLE "editions" ALTER COLUMN "status" DROP DEFAULT`);
    await ds.query(`ALTER TABLE "editions" ALTER COLUMN "status" TYPE "public"."edition_status" USING (CASE WHEN "status"::text = 'ACTIVE' THEN 'EXECUTION' ELSE "status"::text END)::"public"."edition_status"`);
    await ds.query(`ALTER TABLE "editions" ALTER COLUMN "status" SET DEFAULT 'PLANNED'`);
    await ds.query(`DROP TYPE "public"."edition_status_old"`);
  }

  // team_status: ensure no WITH_ALERTS
  const teamEnumVals = await ds.query(`SELECT unnest(enum_range(NULL::"team_status"))::text as val`);
  const teamVals = teamEnumVals.map((r: any) => r.val);
  if (teamVals.includes('WITH_ALERTS')) {
    console.log('   Recreating team_status enum...');
    await ds.query(`ALTER TYPE "public"."team_status" RENAME TO "team_status_old"`);
    await ds.query(`CREATE TYPE "public"."team_status" AS ENUM('FORMING', 'ACTIVE', 'FINISHED')`);
    await ds.query(`ALTER TABLE "teams" ALTER COLUMN "status" DROP DEFAULT`);
    await ds.query(`ALTER TABLE "teams" ALTER COLUMN "status" TYPE "public"."team_status" USING (CASE WHEN "status"::text = 'WITH_ALERTS' THEN 'ACTIVE' ELSE "status"::text END)::"public"."team_status"`);
    await ds.query(`ALTER TABLE "teams" ALTER COLUMN "status" SET DEFAULT 'FORMING'`);
    await ds.query(`DROP TYPE "public"."team_status_old"`);
  }

  // ── 6. AddTeamMilestones ──
  console.log('6. Ensuring team_milestones table...');
  await ds.query(`
    DO $$ BEGIN
      CREATE TYPE "public"."team_milestone_status" AS ENUM('PENDING', 'DELIVERED', 'APPROVED', 'OBSERVED');
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);
  await ds.query(`
    CREATE TABLE IF NOT EXISTS "team_milestones" (
      "id" uuid NOT NULL DEFAULT gen_random_uuid(),
      "team_id" uuid NOT NULL,
      "milestone_id" uuid NOT NULL,
      "delivery_link" text,
      "comment" text,
      "review_comment" text,
      "status" "public"."team_milestone_status" NOT NULL DEFAULT 'PENDING',
      "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      CONSTRAINT "PK_5d48be3b11b69a7425d50ebb61d" PRIMARY KEY ("id")
    )
  `);
  // Add review_comment if missing (it was added after the migration)
  await ds.query(`ALTER TABLE "team_milestones" ADD COLUMN IF NOT EXISTS "review_comment" text`);

  // FK constraints (idempotent)
  await ds.query(`
    DO $$ BEGIN
      ALTER TABLE "team_milestones" ADD CONSTRAINT "team_milestones_team_id_fkey"
        FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);
  await ds.query(`
    DO $$ BEGIN
      ALTER TABLE "team_milestones" ADD CONSTRAINT "team_milestones_milestone_id_fkey"
        FOREIGN KEY ("milestone_id") REFERENCES "milestones"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);

  // mentor_status: add REJECTED
  await ds.query(`
    DO $$ BEGIN
      ALTER TYPE "public"."mentor_status" ADD VALUE 'REJECTED';
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);

  // ── 7. AddMetricsToEditionParticipant ──
  console.log('7. Adding metrics columns to edition_participants...');
  await ds.query(`
    ALTER TABLE "edition_participants"
      ADD COLUMN IF NOT EXISTS "observations" text,
      ADD COLUMN IF NOT EXISTS "attendance" character varying,
      ADD COLUMN IF NOT EXISTS "participation" character varying;
  `);

  // ── 8. CreateAppSettings ──
  console.log('8. Ensuring app_settings table...');
  await ds.query(`
    CREATE TABLE IF NOT EXISTS "app_settings" (
      "id" character varying(64) NOT NULL,
      "contact_email" character varying(255) NOT NULL,
      "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      CONSTRAINT "PK_app_settings" PRIMARY KEY ("id")
    )
  `);
  await ds.query(`
    INSERT INTO "app_settings" ("id", "contact_email")
    VALUES ('platform', 'info@acelerador.com')
    ON CONFLICT ("id") DO NOTHING
  `);

  // ── 9. Mark all migrations as executed ──
  console.log('\n9. Updating migrations table...');
  const allMigrations = [
    { ts: 1770000000000, name: 'InitialSchema1770000000000' },
    { ts: 1780444800000, name: 'UpdateSystemEnums1780444800000' },
    { ts: 1782213784093, name: 'CreateMilestones1782213784093' },
    { ts: 1782606100000, name: 'AddRefreshTokenToUser1782606100000' },
    { ts: 1783900000000, name: 'CreateTeamMessages1783900000000' },
    { ts: 1784000000000, name: 'RefactorFollowup1784000000000' },
    { ts: 1785000000000, name: 'AddEditionOrganization1785000000000' },
    { ts: 1785000000001, name: 'AddTitleToFollowups1785000000001' },
    { ts: 1785295780268, name: 'UpdateEditionStatus1785295780268' },
    { ts: 1785809296692, name: 'AddTeamMilestones1785809296692' },
    { ts: 1786000000000, name: 'AddMetricsToEditionParticipant1786000000000' },
    { ts: 1787000000000, name: 'CreateAppSettings1787000000000' },
  ];

  // Clear and re-insert
  await ds.query(`DELETE FROM "migrations"`);
  for (const m of allMigrations) {
    await ds.query(
      `INSERT INTO "migrations" ("timestamp", "name") VALUES ($1, $2)`,
      [m.ts, m.name],
    );
  }

  console.log('\n✅ Schema fix complete! Restart your backend server.');

  // Verify
  const final = await ds.query(`SELECT * FROM "migrations" ORDER BY "timestamp"`);
  console.log('\nFinal migration records:', final);

  await ds.destroy();
}

main().catch((e) => {
  console.error('FATAL:', e);
  process.exit(1);
});
