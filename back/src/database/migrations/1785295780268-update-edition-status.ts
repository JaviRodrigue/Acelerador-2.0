import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateEditionStatus1785295780268 implements MigrationInterface {
    name = 'UpdateEditionStatus1785295780268'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "followups" DROP CONSTRAINT "followups_participant_id_fkey"`);
        await queryRunner.query(`ALTER TABLE "followups" DROP CONSTRAINT "followups_author_id_fkey"`);
        await queryRunner.query(`DROP INDEX "public"."milestones_edition_id_date_idx"`);
        await queryRunner.query(`DROP INDEX "public"."team_messages_team_id_idx"`);
        await queryRunner.query(`
          DO $$ BEGIN
            ALTER TYPE "public"."project_status" ADD VALUE 'REJECTED';
          EXCEPTION WHEN duplicate_object THEN NULL;
          END $$;
        `);
        await queryRunner.query(`
          DO $$ BEGIN
            ALTER TYPE "public"."participant_status" ADD VALUE 'INACTIVE';
          EXCEPTION WHEN duplicate_object THEN NULL;
          END $$;
        `);
        await queryRunner.query(`ALTER TYPE "public"."edition_status" RENAME TO "edition_status_old"`);
        await queryRunner.query(`CREATE TYPE "public"."edition_status" AS ENUM('PLANNED', 'OPEN', 'TEAM_FORMING', 'EXECUTION', 'CLOSING', 'FINISHED', 'ARCHIVED')`);
        await queryRunner.query(`ALTER TABLE "editions" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "editions" ALTER COLUMN "status" TYPE "public"."edition_status" USING (CASE WHEN "status"::text = 'ACTIVE' THEN 'EXECUTION' ELSE "status"::text END)::"public"."edition_status"`);
        await queryRunner.query(`ALTER TABLE "editions" ALTER COLUMN "status" SET DEFAULT 'PLANNED'`);
        await queryRunner.query(`DROP TYPE "public"."edition_status_old"`);
        await queryRunner.query(`ALTER TYPE "public"."team_status" RENAME TO "team_status_old"`);
        await queryRunner.query(`CREATE TYPE "public"."team_status" AS ENUM('FORMING', 'ACTIVE', 'FINISHED')`);
        await queryRunner.query(`ALTER TABLE "teams" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "teams" ALTER COLUMN "status" TYPE "public"."team_status" USING (CASE WHEN "status"::text = 'WITH_ALERTS' THEN 'ACTIVE' ELSE "status"::text END)::"public"."team_status"`);
        await queryRunner.query(`ALTER TABLE "teams" ALTER COLUMN "status" SET DEFAULT 'FORMING'`);
        await queryRunner.query(`DROP TYPE "public"."team_status_old"`);
        await queryRunner.query(`ALTER TABLE "followups" DROP COLUMN "category"`);
        await queryRunner.query(`ALTER TABLE "followups" ADD "category" "public"."followup_category" NOT NULL DEFAULT 'OBSERVACION_GENERAL'`);
        await queryRunner.query(`ALTER TABLE "followups" ADD CONSTRAINT "followups_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "followups" ADD CONSTRAINT "followups_participant_id_fkey" FOREIGN KEY ("participant_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "followups" DROP CONSTRAINT "followups_participant_id_fkey"`);
        await queryRunner.query(`ALTER TABLE "followups" DROP CONSTRAINT "followups_author_id_fkey"`);
        await queryRunner.query(`ALTER TABLE "followups" DROP COLUMN "category"`);
        await queryRunner.query(`ALTER TABLE "followups" ADD "category" character varying NOT NULL DEFAULT 'OBSERVACION_GENERAL'`);
        await queryRunner.query(`CREATE TYPE "public"."team_status_old" AS ENUM('FORMING', 'ACTIVE', 'WITH_ALERTS', 'FINISHED')`);
        await queryRunner.query(`ALTER TABLE "teams" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "teams" ALTER COLUMN "status" TYPE "public"."team_status_old" USING "status"::"text"::"public"."team_status_old"`);
        await queryRunner.query(`ALTER TABLE "teams" ALTER COLUMN "status" SET DEFAULT 'FORMING'`);
        await queryRunner.query(`DROP TYPE "public"."team_status"`);
        await queryRunner.query(`ALTER TYPE "public"."team_status_old" RENAME TO "team_status"`);
        await queryRunner.query(`CREATE TYPE "public"."edition_status_old" AS ENUM('PLANNED', 'OPEN', 'ACTIVE', 'CLOSING', 'FINISHED', 'ARCHIVED')`);
        await queryRunner.query(`ALTER TABLE "editions" ALTER COLUMN "status" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "editions" ALTER COLUMN "status" TYPE "public"."edition_status_old" USING "status"::"text"::"public"."edition_status_old"`);
        await queryRunner.query(`ALTER TABLE "editions" ALTER COLUMN "status" SET DEFAULT 'PLANNED'`);
        await queryRunner.query(`DROP TYPE "public"."edition_status"`);
        await queryRunner.query(`ALTER TYPE "public"."edition_status_old" RENAME TO "edition_status"`);
        await queryRunner.query(`CREATE TYPE "public"."participant_status_old" AS ENUM('REGISTERED', 'PENDING_VALIDATION', 'APPROVED', 'REJECTED', 'ASSIGNED', 'ACTIVE', 'FINISHED')`);
        await queryRunner.query(`ALTER TABLE "edition_participants" ALTER COLUMN "status" TYPE "public"."participant_status_old" USING "status"::"text"::"public"."participant_status_old"`);
        await queryRunner.query(`DROP TYPE "public"."participant_status"`);
        await queryRunner.query(`ALTER TYPE "public"."participant_status_old" RENAME TO "participant_status"`);
        await queryRunner.query(`CREATE TYPE "public"."project_status_old" AS ENUM('AVAILABLE', 'ASSIGNED', 'IN_DEVELOPMENT', 'PRESENTED', 'FINISHED')`);
        await queryRunner.query(`ALTER TABLE "projects" ALTER COLUMN "status" TYPE "public"."project_status_old" USING "status"::"text"::"public"."project_status_old"`);
        await queryRunner.query(`DROP TYPE "public"."project_status"`);
        await queryRunner.query(`ALTER TYPE "public"."project_status_old" RENAME TO "project_status"`);
        await queryRunner.query(`CREATE INDEX "team_messages_team_id_idx" ON "team_messages" USING btree ("created_at", "team_id") `);
        await queryRunner.query(`CREATE INDEX "milestones_edition_id_date_idx" ON "milestones" USING btree ("date", "edition_id") `);
        await queryRunner.query(`ALTER TABLE "followups" ADD CONSTRAINT "followups_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "followups" ADD CONSTRAINT "followups_participant_id_fkey" FOREIGN KEY ("participant_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

}
