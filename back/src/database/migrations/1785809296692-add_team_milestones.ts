import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTeamMilestones1785809296692 implements MigrationInterface {
    name = 'AddTeamMilestones1785809296692'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."team_milestone_status" AS ENUM('PENDING', 'DELIVERED', 'APPROVED', 'OBSERVED')`);
        await queryRunner.query(`CREATE TABLE "team_milestones" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "team_id" uuid NOT NULL, "milestone_id" uuid NOT NULL, "delivery_link" text, "comment" text, "status" "public"."team_milestone_status" NOT NULL DEFAULT 'PENDING', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_5d48be3b11b69a7425d50ebb61d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TYPE "public"."mentor_status" ADD VALUE 'REJECTED'`);
        await queryRunner.query(`ALTER TABLE "team_milestones" ADD CONSTRAINT "team_milestones_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "team_milestones" ADD CONSTRAINT "team_milestones_milestone_id_fkey" FOREIGN KEY ("milestone_id") REFERENCES "milestones"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "team_milestones" DROP CONSTRAINT "team_milestones_milestone_id_fkey"`);
        await queryRunner.query(`ALTER TABLE "team_milestones" DROP CONSTRAINT "team_milestones_team_id_fkey"`);
        await queryRunner.query(`CREATE TYPE "public"."mentor_status_old" AS ENUM('REGISTERED', 'PENDING_VALIDATION', 'APPROVED', 'ASSIGNED', 'ACTIVE', 'FINISHED')`);
        await queryRunner.query(`ALTER TABLE "edition_mentors" ALTER COLUMN "status" TYPE "public"."mentor_status_old" USING "status"::"text"::"public"."mentor_status_old"`);
        await queryRunner.query(`DROP TYPE "public"."mentor_status"`);
        await queryRunner.query(`ALTER TYPE "public"."mentor_status_old" RENAME TO "mentor_status"`);
        await queryRunner.query(`DROP TABLE "team_milestones"`);
        await queryRunner.query(`DROP TYPE "public"."team_milestone_status"`);
    }

}
