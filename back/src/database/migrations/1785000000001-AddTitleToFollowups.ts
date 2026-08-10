import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTitleToFollowups1785000000001 implements MigrationInterface {
  name = 'AddTitleToFollowups1785000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "followups" ADD COLUMN IF NOT EXISTS "title" varchar`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "followups" DROP COLUMN "title"`,
    );
  }
}
