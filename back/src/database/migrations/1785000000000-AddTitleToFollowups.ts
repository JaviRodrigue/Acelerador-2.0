import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTitleToFollowups1785000000000 implements MigrationInterface {
  name = 'AddTitleToFollowups1785000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "followups" ADD COLUMN "title" varchar`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "followups" DROP COLUMN "title"`,
    );
  }
}
