import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateSystemEnums1780444800000 implements MigrationInterface {
  name = 'UpdateSystemEnums1780444800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "editions" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TYPE "edition_status" RENAME TO "edition_status_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "edition_status" AS ENUM ('PLANNED', 'OPEN', 'ACTIVE', 'CLOSING', 'FINISHED', 'ARCHIVED')`,
    );
    await queryRunner.query(`
      ALTER TABLE "editions"
      ALTER COLUMN "status" TYPE "edition_status"
      USING (
        CASE "status"::text
          WHEN 'draft' THEN 'PLANNED'
          WHEN 'active' THEN 'ACTIVE'
          WHEN 'finished' THEN 'FINISHED'
          WHEN 'cancelled' THEN 'ARCHIVED'
          ELSE "status"::text
        END
      )::"edition_status"
    `);
    await queryRunner.query(
      `ALTER TABLE "editions" ALTER COLUMN "status" SET DEFAULT 'PLANNED'`,
    );
    await queryRunner.query(`DROP TYPE "edition_status_old"`);

    await queryRunner.query(
      `ALTER TABLE "projects" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TYPE "project_status" RENAME TO "project_status_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "project_status" AS ENUM ('AVAILABLE', 'ASSIGNED', 'IN_DEVELOPMENT', 'PRESENTED', 'FINISHED')`,
    );
    await queryRunner.query(`
      ALTER TABLE "projects"
      ALTER COLUMN "status" TYPE "project_status"
      USING (
        CASE "status"::text
          WHEN 'draft' THEN 'AVAILABLE'
          WHEN 'active' THEN 'IN_DEVELOPMENT'
          WHEN 'finished' THEN 'FINISHED'
          WHEN 'cancelled' THEN 'FINISHED'
          ELSE "status"::text
        END
      )::"project_status"
    `);
    await queryRunner.query(
      `ALTER TABLE "projects" ALTER COLUMN "status" SET DEFAULT 'AVAILABLE'`,
    );
    await queryRunner.query(`DROP TYPE "project_status_old"`);

    await queryRunner.query(
      `ALTER TABLE "teams" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TYPE "team_status" RENAME TO "team_status_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "team_status" AS ENUM ('FORMING', 'ACTIVE', 'WITH_ALERTS', 'FINISHED')`,
    );
    await queryRunner.query(`
      ALTER TABLE "teams"
      ALTER COLUMN "status" TYPE "team_status"
      USING (
        CASE "status"::text
          WHEN 'forming' THEN 'FORMING'
          WHEN 'active' THEN 'ACTIVE'
          WHEN 'finished' THEN 'FINISHED'
          WHEN 'inactive' THEN 'FINISHED'
          ELSE "status"::text
        END
      )::"team_status"
    `);
    await queryRunner.query(
      `ALTER TABLE "teams" ALTER COLUMN "status" SET DEFAULT 'FORMING'`,
    );
    await queryRunner.query(`DROP TYPE "team_status_old"`);

    await queryRunner.query(
      `ALTER TABLE "edition_participants" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TYPE "participant_status" RENAME TO "participant_status_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "participant_status" AS ENUM ('REGISTERED', 'PENDING_VALIDATION', 'APPROVED', 'REJECTED', 'ASSIGNED', 'ACTIVE', 'FINISHED')`,
    );
    await queryRunner.query(`
      ALTER TABLE "edition_participants"
      ALTER COLUMN "status" TYPE "participant_status"
      USING (
        CASE "status"::text
          WHEN 'pending' THEN 'PENDING_VALIDATION'
          WHEN 'active' THEN 'ACTIVE'
          WHEN 'finished' THEN 'FINISHED'
          WHEN 'inactive' THEN 'REJECTED'
          ELSE "status"::text
        END
      )::"participant_status"
    `);
    await queryRunner.query(
      `ALTER TABLE "edition_participants" ALTER COLUMN "status" SET DEFAULT 'REGISTERED'`,
    );
    await queryRunner.query(`DROP TYPE "participant_status_old"`);

    await queryRunner.query(
      `ALTER TABLE "edition_mentors" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TYPE "mentor_status" RENAME TO "mentor_status_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "mentor_status" AS ENUM ('REGISTERED', 'PENDING_VALIDATION', 'APPROVED', 'ASSIGNED', 'ACTIVE', 'FINISHED')`,
    );
    await queryRunner.query(`
      ALTER TABLE "edition_mentors"
      ALTER COLUMN "status" TYPE "mentor_status"
      USING (
        CASE "status"::text
          WHEN 'pending' THEN 'PENDING_VALIDATION'
          WHEN 'active' THEN 'ACTIVE'
          WHEN 'finished' THEN 'FINISHED'
          WHEN 'inactive' THEN 'FINISHED'
          ELSE "status"::text
        END
      )::"mentor_status"
    `);
    await queryRunner.query(
      `ALTER TABLE "edition_mentors" ALTER COLUMN "status" SET DEFAULT 'REGISTERED'`,
    );
    await queryRunner.query(`DROP TYPE "mentor_status_old"`);

    await queryRunner.query(
      `ALTER TABLE "evaluations" ALTER COLUMN "result" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TYPE "evaluation_result" RENAME TO "evaluation_result_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "evaluation_result" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'OUTSTANDING')`,
    );
    await queryRunner.query(`
      ALTER TABLE "evaluations"
      ALTER COLUMN "result" TYPE "evaluation_result"
      USING upper("result"::text)::"evaluation_result"
    `);
    await queryRunner.query(
      `ALTER TABLE "evaluations" ALTER COLUMN "result" SET DEFAULT 'PENDING'`,
    );
    await queryRunner.query(`DROP TYPE "evaluation_result_old"`);

    await queryRunner.query(
      `ALTER TYPE "certificate_type" RENAME TO "certificate_type_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "certificate_type" AS ENUM ('PARTICIPATION', 'MENTORSHIP', 'JUDGE')`,
    );
    await queryRunner.query(`
      ALTER TABLE "certificates"
      ALTER COLUMN "type" TYPE "certificate_type"
      USING (
        CASE "type"::text
          WHEN 'participant' THEN 'PARTICIPATION'
          WHEN 'mentor' THEN 'MENTORSHIP'
          WHEN 'evaluator' THEN 'JUDGE'
          ELSE "type"::text
        END
      )::"certificate_type"
    `);
    await queryRunner.query(`DROP TYPE "certificate_type_old"`);

    await queryRunner.query(
      `CREATE TYPE "user_role" AS ENUM ('ADMIN', 'PARTICIPANT', 'MENTOR', 'JUDGE', 'NGO_MANAGER', 'COMPANY_MANAGER')`,
    );
    await queryRunner.query(
      `CREATE TYPE "organization_type" AS ENUM ('NGO', 'COMPANY', 'EDUCATIONAL_INSTITUTION')`,
    );
    await queryRunner.query(
      `CREATE TYPE "organization_status" AS ENUM ('ACTIVE', 'INACTIVE')`,
    );
    await queryRunner.query(
      `CREATE TYPE "participation_level" AS ENUM ('LOW', 'MEDIUM', 'HIGH')`,
    );
    await queryRunner.query(
      `CREATE TYPE "follow_up_status" AS ENUM ('NORMAL', 'WARNING', 'CRITICAL')`,
    );
    await queryRunner.query(
      `CREATE TYPE "organization_member_role" AS ENUM ('REPRESENTATIVE', 'COORDINATOR', 'COLLABORATOR')`,
    );
    await queryRunner.query(
      `CREATE TYPE "invitation_type" AS ENUM ('PARTICIPANT', 'MENTOR', 'JUDGE')`,
    );
    await queryRunner.query(
      `CREATE TYPE "invitation_status" AS ENUM ('PENDING', 'ACCEPTED', 'EXPIRED', 'REJECTED')`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TYPE "invitation_status"`);
    await queryRunner.query(`DROP TYPE "invitation_type"`);
    await queryRunner.query(`DROP TYPE "organization_member_role"`);
    await queryRunner.query(`DROP TYPE "follow_up_status"`);
    await queryRunner.query(`DROP TYPE "participation_level"`);
    await queryRunner.query(`DROP TYPE "organization_status"`);
    await queryRunner.query(`DROP TYPE "organization_type"`);
    await queryRunner.query(`DROP TYPE "user_role"`);

    await queryRunner.query(
      `ALTER TYPE "certificate_type" RENAME TO "certificate_type_new"`,
    );
    await queryRunner.query(
      `CREATE TYPE "certificate_type" AS ENUM ('participant', 'mentor', 'evaluator')`,
    );
    await queryRunner.query(`
      ALTER TABLE "certificates"
      ALTER COLUMN "type" TYPE "certificate_type"
      USING (
        CASE "type"::text
          WHEN 'PARTICIPATION' THEN 'participant'
          WHEN 'MENTORSHIP' THEN 'mentor'
          WHEN 'JUDGE' THEN 'evaluator'
          ELSE lower("type"::text)
        END
      )::"certificate_type"
    `);
    await queryRunner.query(`DROP TYPE "certificate_type_new"`);

    await queryRunner.query(
      `ALTER TABLE "evaluations" ALTER COLUMN "result" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TYPE "evaluation_result" RENAME TO "evaluation_result_new"`,
    );
    await queryRunner.query(
      `CREATE TYPE "evaluation_result" AS ENUM ('pending', 'approved', 'rejected')`,
    );
    await queryRunner.query(`
      ALTER TABLE "evaluations"
      ALTER COLUMN "result" TYPE "evaluation_result"
      USING (
        CASE "result"::text
          WHEN 'OUTSTANDING' THEN 'approved'
          ELSE lower("result"::text)
        END
      )::"evaluation_result"
    `);
    await queryRunner.query(
      `ALTER TABLE "evaluations" ALTER COLUMN "result" SET DEFAULT 'pending'`,
    );
    await queryRunner.query(`DROP TYPE "evaluation_result_new"`);

    await queryRunner.query(
      `ALTER TABLE "edition_mentors" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TYPE "mentor_status" RENAME TO "mentor_status_new"`,
    );
    await queryRunner.query(
      `CREATE TYPE "mentor_status" AS ENUM ('pending', 'active', 'finished', 'inactive')`,
    );
    await queryRunner.query(`
      ALTER TABLE "edition_mentors"
      ALTER COLUMN "status" TYPE "mentor_status"
      USING (
        CASE "status"::text
          WHEN 'REGISTERED' THEN 'pending'
          WHEN 'PENDING_VALIDATION' THEN 'pending'
          WHEN 'APPROVED' THEN 'active'
          WHEN 'ASSIGNED' THEN 'active'
          WHEN 'ACTIVE' THEN 'active'
          WHEN 'FINISHED' THEN 'finished'
          ELSE lower("status"::text)
        END
      )::"mentor_status"
    `);
    await queryRunner.query(
      `ALTER TABLE "edition_mentors" ALTER COLUMN "status" SET DEFAULT 'pending'`,
    );
    await queryRunner.query(`DROP TYPE "mentor_status_new"`);

    await queryRunner.query(
      `ALTER TABLE "edition_participants" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TYPE "participant_status" RENAME TO "participant_status_new"`,
    );
    await queryRunner.query(
      `CREATE TYPE "participant_status" AS ENUM ('pending', 'active', 'finished', 'inactive')`,
    );
    await queryRunner.query(`
      ALTER TABLE "edition_participants"
      ALTER COLUMN "status" TYPE "participant_status"
      USING (
        CASE "status"::text
          WHEN 'REGISTERED' THEN 'pending'
          WHEN 'PENDING_VALIDATION' THEN 'pending'
          WHEN 'APPROVED' THEN 'active'
          WHEN 'REJECTED' THEN 'inactive'
          WHEN 'ASSIGNED' THEN 'active'
          WHEN 'ACTIVE' THEN 'active'
          WHEN 'FINISHED' THEN 'finished'
          ELSE lower("status"::text)
        END
      )::"participant_status"
    `);
    await queryRunner.query(
      `ALTER TABLE "edition_participants" ALTER COLUMN "status" SET DEFAULT 'pending'`,
    );
    await queryRunner.query(`DROP TYPE "participant_status_new"`);

    await queryRunner.query(
      `ALTER TABLE "teams" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TYPE "team_status" RENAME TO "team_status_new"`,
    );
    await queryRunner.query(
      `CREATE TYPE "team_status" AS ENUM ('forming', 'active', 'finished', 'inactive')`,
    );
    await queryRunner.query(`
      ALTER TABLE "teams"
      ALTER COLUMN "status" TYPE "team_status"
      USING (
        CASE "status"::text
          WHEN 'FORMING' THEN 'forming'
          WHEN 'ACTIVE' THEN 'active'
          WHEN 'WITH_ALERTS' THEN 'active'
          WHEN 'FINISHED' THEN 'finished'
          ELSE lower("status"::text)
        END
      )::"team_status"
    `);
    await queryRunner.query(
      `ALTER TABLE "teams" ALTER COLUMN "status" SET DEFAULT 'forming'`,
    );
    await queryRunner.query(`DROP TYPE "team_status_new"`);

    await queryRunner.query(
      `ALTER TABLE "projects" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TYPE "project_status" RENAME TO "project_status_new"`,
    );
    await queryRunner.query(
      `CREATE TYPE "project_status" AS ENUM ('draft', 'active', 'finished', 'cancelled')`,
    );
    await queryRunner.query(`
      ALTER TABLE "projects"
      ALTER COLUMN "status" TYPE "project_status"
      USING (
        CASE "status"::text
          WHEN 'AVAILABLE' THEN 'draft'
          WHEN 'ASSIGNED' THEN 'active'
          WHEN 'IN_DEVELOPMENT' THEN 'active'
          WHEN 'PRESENTED' THEN 'active'
          WHEN 'FINISHED' THEN 'finished'
          ELSE lower("status"::text)
        END
      )::"project_status"
    `);
    await queryRunner.query(
      `ALTER TABLE "projects" ALTER COLUMN "status" SET DEFAULT 'draft'`,
    );
    await queryRunner.query(`DROP TYPE "project_status_new"`);

    await queryRunner.query(
      `ALTER TABLE "editions" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TYPE "edition_status" RENAME TO "edition_status_new"`,
    );
    await queryRunner.query(
      `CREATE TYPE "edition_status" AS ENUM ('draft', 'active', 'finished', 'cancelled')`,
    );
    await queryRunner.query(`
      ALTER TABLE "editions"
      ALTER COLUMN "status" TYPE "edition_status"
      USING (
        CASE "status"::text
          WHEN 'PLANNED' THEN 'draft'
          WHEN 'OPEN' THEN 'active'
          WHEN 'ACTIVE' THEN 'active'
          WHEN 'CLOSING' THEN 'active'
          WHEN 'FINISHED' THEN 'finished'
          WHEN 'ARCHIVED' THEN 'cancelled'
          ELSE lower("status"::text)
        END
      )::"edition_status"
    `);
    await queryRunner.query(
      `ALTER TABLE "editions" ALTER COLUMN "status" SET DEFAULT 'draft'`,
    );
    await queryRunner.query(`DROP TYPE "edition_status_new"`);
  }
}
