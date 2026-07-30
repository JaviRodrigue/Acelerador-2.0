import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMentorRejectedStatus1786000000000 implements MigrationInterface {
    name = 'AddMentorRejectedStatus1786000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TYPE "public"."mentor_status" ADD VALUE 'REJECTED'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."mentor_status_old" AS ENUM('REGISTERED', 'PENDING_VALIDATION', 'APPROVED', 'ASSIGNED', 'ACTIVE', 'FINISHED')`);
        await queryRunner.query(`ALTER TABLE "edition_mentors" ALTER COLUMN "status" TYPE "public"."mentor_status_old" USING "status"::"text"::"public"."mentor_status_old"`);
        await queryRunner.query(`DROP TYPE "public"."mentor_status"`);
        await queryRunner.query(`ALTER TYPE "public"."mentor_status_old" RENAME TO "mentor_status"`);
    }
}
