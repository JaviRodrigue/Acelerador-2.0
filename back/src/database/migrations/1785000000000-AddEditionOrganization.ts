import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddEditionOrganization1785000000000 implements MigrationInterface {
  name = 'AddEditionOrganization1785000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "edition_organizations" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "edition_id" uuid NOT NULL,
        "organization_id" uuid NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_edition_organizations" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_edition_organization" UNIQUE ("edition_id", "organization_id"),
        CONSTRAINT "FK_edition_org_edition" FOREIGN KEY ("edition_id") REFERENCES "editions"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_edition_org_organization" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "edition_organizations"`);
  }
}
