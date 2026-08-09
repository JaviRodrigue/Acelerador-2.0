import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1770000000000 implements MigrationInterface {
  name = 'InitialSchema1770000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DO $$ BEGIN CREATE TYPE "public"."project_status" AS ENUM('AVAILABLE', 'ASSIGNED', 'IN_DEVELOPMENT', 'PRESENTED', 'FINISHED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "projects" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "title" character varying NOT NULL, "description" text, "status" "public"."project_status" NOT NULL DEFAULT 'AVAILABLE', "edition_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_6271df0a7aed1d6c0691ce6ac50" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `DO $$ BEGIN CREATE TYPE "public"."evaluation_result" AS ENUM('PENDING', 'APPROVED', 'REJECTED', 'OUTSTANDING'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "evaluations" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "edition_id" uuid NOT NULL, "project_id" uuid NOT NULL, "evaluator_id" uuid NOT NULL, "observations" text, "result" "public"."evaluation_result" NOT NULL DEFAULT 'PENDING', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_f683b433eba0e6dae7e19b29e29" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "organization_members" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "organization_id" uuid NOT NULL, "user_id" uuid NOT NULL, "job_title" character varying, "role" character varying NOT NULL, "active" boolean NOT NULL DEFAULT true, CONSTRAINT "organization_members_organization_id_user_id_key" UNIQUE ("organization_id", "user_id"), CONSTRAINT "PK_c2b39d5d072886a4d9c8105eb9a" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "roles" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "name" character varying NOT NULL, CONSTRAINT "UQ_648e3f5447f725579d7d4ffdfb7" UNIQUE ("name"), CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "user_roles" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "user_id" uuid NOT NULL, "role_id" uuid NOT NULL, CONSTRAINT "user_roles_user_id_role_id_key" UNIQUE ("user_id", "role_id"), CONSTRAINT "PK_8acd5cf26ebd158416f477de799" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "users" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "first_name" character varying NOT NULL, "last_name" character varying NOT NULL, "email" character varying NOT NULL, "password" character varying NOT NULL, "phone" character varying, "avatar_url" character varying, "refresh_token" character varying, "refresh_token_expires_at" TIMESTAMP WITH TIME ZONE, "active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `DO $$ BEGIN CREATE TYPE "public"."certificate_type" AS ENUM('PARTICIPATION', 'MENTORSHIP', 'JUDGE'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "certificates" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "user_id" uuid NOT NULL, "edition_id" uuid NOT NULL, "type" "public"."certificate_type" NOT NULL, "issued_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "certificates_user_id_edition_id_type_key" UNIQUE ("user_id", "edition_id", "type"), CONSTRAINT "PK_e4c7e31e2144300bea7d89eb165" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `DO $$ BEGIN CREATE TYPE "public"."milestone_type" AS ENUM('REFERENCE', 'DELIVERABLE'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN CREATE TYPE "public"."milestone_status" AS ENUM('PENDING', 'COMPLETED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "milestones" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "name" character varying NOT NULL, "description" text, "date" date NOT NULL, "type" "public"."milestone_type" NOT NULL, "status" "public"."milestone_status" NOT NULL DEFAULT 'PENDING', "edition_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_0bdbfe399c777a6a8520ff902d9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `DO $$ BEGIN CREATE TYPE "public"."edition_status" AS ENUM('PLANNED', 'OPEN', 'ACTIVE', 'CLOSING', 'FINISHED', 'ARCHIVED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "editions" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "name" character varying NOT NULL, "description" text, "start_date" date NOT NULL, "end_date" date NOT NULL, "status" "public"."edition_status" NOT NULL DEFAULT 'PLANNED', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_a04f035dd7a1c3f344481cb6a2e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "team_mentors" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "team_id" uuid NOT NULL, "mentor_id" uuid NOT NULL, CONSTRAINT "team_mentors_team_id_mentor_id_key" UNIQUE ("team_id", "mentor_id"), CONSTRAINT "PK_11c5e38b6f20a95cec5772e433d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `DO $$ BEGIN CREATE TYPE "public"."team_status" AS ENUM('FORMING', 'ACTIVE', 'WITH_ALERTS', 'FINISHED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "teams" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "name" character varying NOT NULL, "status" "public"."team_status" NOT NULL DEFAULT 'FORMING', "edition_id" uuid NOT NULL, "project_id" uuid, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_14902fb0ff165d2b8c249b54252" UNIQUE ("project_id"), CONSTRAINT "REL_14902fb0ff165d2b8c249b5425" UNIQUE ("project_id"), CONSTRAINT "PK_7e5523774a38b08a6236d322403" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "team_participants" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "team_id" uuid NOT NULL, "participant_id" uuid NOT NULL, CONSTRAINT "team_participants_team_id_participant_id_key" UNIQUE ("team_id", "participant_id"), CONSTRAINT "PK_6070b57825ce5777271755cec36" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `DO $$ BEGIN CREATE TYPE "public"."participant_status" AS ENUM('REGISTERED', 'PENDING_VALIDATION', 'APPROVED', 'REJECTED', 'ASSIGNED', 'ACTIVE', 'FINISHED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "edition_participants" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "edition_id" uuid NOT NULL, "user_id" uuid NOT NULL, "organization_id" uuid NOT NULL, "status" "public"."participant_status" NOT NULL DEFAULT 'REGISTERED', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "edition_participants_edition_id_user_id_key" UNIQUE ("edition_id", "user_id"), CONSTRAINT "PK_3a070dac049cc2f9bb6f4a1a807" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "organizations" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "name" character varying NOT NULL, "type" character varying NOT NULL, "description" text, "active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_6b031fcd0863e3f6b44230163f9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `DO $$ BEGIN CREATE TYPE "public"."mentor_status" AS ENUM('REGISTERED', 'PENDING_VALIDATION', 'APPROVED', 'ASSIGNED', 'ACTIVE', 'FINISHED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "edition_mentors" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "edition_id" uuid NOT NULL, "user_id" uuid NOT NULL, "organization_id" uuid NOT NULL, "status" "public"."mentor_status" NOT NULL DEFAULT 'REGISTERED', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "edition_mentors_edition_id_user_id_key" UNIQUE ("edition_id", "user_id"), CONSTRAINT "PK_4f45c321ff726cfd75bbdc1e22c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "followups" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "team_id" uuid NOT NULL, "mentor_id" uuid NOT NULL, "observations" text, "alerts" text, "participation_level" character varying NOT NULL, "attendance" boolean NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_c785b2c7a30e47dbe4a994748b3" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "projects" ADD CONSTRAINT "projects_edition_id_fkey" FOREIGN KEY ("edition_id") REFERENCES "editions"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_edition_id_fkey" FOREIGN KEY ("edition_id") REFERENCES "editions"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_evaluator_id_fkey" FOREIGN KEY ("evaluator_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "organization_members" ADD CONSTRAINT "organization_members_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "organization_members" ADD CONSTRAINT "organization_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "certificates" ADD CONSTRAINT "certificates_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "certificates" ADD CONSTRAINT "certificates_edition_id_fkey" FOREIGN KEY ("edition_id") REFERENCES "editions"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "milestones" ADD CONSTRAINT "milestones_edition_id_fkey" FOREIGN KEY ("edition_id") REFERENCES "editions"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "team_mentors" ADD CONSTRAINT "team_mentors_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "team_mentors" ADD CONSTRAINT "team_mentors_mentor_id_fkey" FOREIGN KEY ("mentor_id") REFERENCES "edition_mentors"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "teams" ADD CONSTRAINT "teams_edition_id_fkey" FOREIGN KEY ("edition_id") REFERENCES "editions"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "teams" ADD CONSTRAINT "teams_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE SET NULL ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "team_participants" ADD CONSTRAINT "team_participants_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "team_participants" ADD CONSTRAINT "team_participants_participant_id_fkey" FOREIGN KEY ("participant_id") REFERENCES "edition_participants"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "edition_participants" ADD CONSTRAINT "edition_participants_edition_id_fkey" FOREIGN KEY ("edition_id") REFERENCES "editions"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "edition_participants" ADD CONSTRAINT "edition_participants_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "edition_participants" ADD CONSTRAINT "edition_participants_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "edition_mentors" ADD CONSTRAINT "edition_mentors_edition_id_fkey" FOREIGN KEY ("edition_id") REFERENCES "editions"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "edition_mentors" ADD CONSTRAINT "edition_mentors_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "edition_mentors" ADD CONSTRAINT "edition_mentors_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "followups" ADD CONSTRAINT "followups_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
    await queryRunner.query(
      `DO $$ BEGIN ALTER TABLE "followups" ADD CONSTRAINT "followups_mentor_id_fkey" FOREIGN KEY ("mentor_id") REFERENCES "edition_mentors"("id") ON DELETE NO ACTION ON UPDATE NO ACTION; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "followups" DROP CONSTRAINT "followups_mentor_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "followups" DROP CONSTRAINT "followups_team_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "edition_mentors" DROP CONSTRAINT "edition_mentors_organization_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "edition_mentors" DROP CONSTRAINT "edition_mentors_user_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "edition_mentors" DROP CONSTRAINT "edition_mentors_edition_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "edition_participants" DROP CONSTRAINT "edition_participants_organization_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "edition_participants" DROP CONSTRAINT "edition_participants_user_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "edition_participants" DROP CONSTRAINT "edition_participants_edition_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "team_participants" DROP CONSTRAINT "team_participants_participant_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "team_participants" DROP CONSTRAINT "team_participants_team_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "teams" DROP CONSTRAINT "teams_project_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "teams" DROP CONSTRAINT "teams_edition_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "team_mentors" DROP CONSTRAINT "team_mentors_mentor_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "team_mentors" DROP CONSTRAINT "team_mentors_team_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "milestones" DROP CONSTRAINT "milestones_edition_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "certificates" DROP CONSTRAINT "certificates_edition_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "certificates" DROP CONSTRAINT "certificates_user_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" DROP CONSTRAINT "user_roles_role_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" DROP CONSTRAINT "user_roles_user_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "organization_members" DROP CONSTRAINT "organization_members_user_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "organization_members" DROP CONSTRAINT "organization_members_organization_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "evaluations" DROP CONSTRAINT "evaluations_evaluator_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "evaluations" DROP CONSTRAINT "evaluations_project_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "evaluations" DROP CONSTRAINT "evaluations_edition_id_fkey"`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects" DROP CONSTRAINT "projects_edition_id_fkey"`,
    );
    await queryRunner.query(`DROP TABLE "followups"`);
    await queryRunner.query(`DROP TABLE "edition_mentors"`);
    await queryRunner.query(`DROP TYPE "public"."mentor_status"`);
    await queryRunner.query(`DROP TABLE "organizations"`);
    await queryRunner.query(`DROP TABLE "edition_participants"`);
    await queryRunner.query(`DROP TYPE "public"."participant_status"`);
    await queryRunner.query(`DROP TABLE "team_participants"`);
    await queryRunner.query(`DROP TABLE "teams"`);
    await queryRunner.query(`DROP TYPE "public"."team_status"`);
    await queryRunner.query(`DROP TABLE "team_mentors"`);
    await queryRunner.query(`DROP TABLE "editions"`);
    await queryRunner.query(`DROP TYPE "public"."edition_status"`);
    await queryRunner.query(`DROP TABLE "milestones"`);
    await queryRunner.query(`DROP TYPE "public"."milestone_status"`);
    await queryRunner.query(`DROP TYPE "public"."milestone_type"`);
    await queryRunner.query(`DROP TABLE "certificates"`);
    await queryRunner.query(`DROP TYPE "public"."certificate_type"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TABLE "user_roles"`);
    await queryRunner.query(`DROP TABLE "roles"`);
    await queryRunner.query(`DROP TABLE "organization_members"`);
    await queryRunner.query(`DROP TABLE "evaluations"`);
    await queryRunner.query(`DROP TYPE "public"."evaluation_result"`);
    await queryRunner.query(`DROP TABLE "projects"`);
    await queryRunner.query(`DROP TYPE "public"."project_status"`);
  }
}
