// Script to reset false migration records so TypeORM can re-run them properly.
// Run with: npx ts-node src/database/fix-migrations.ts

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
  console.log('Connected to database.');

  // Check what migrations are registered
  const existing = await ds.query(`SELECT id, name FROM migrations ORDER BY id`);
  console.log('Current migration records:', existing);

  // Delete the false migration records (these were inserted by init.sql
  // but the actual DDL was never applied)
  const migrationsToReset = [
    'CreateTeamMessages1783900000000',
    'RefactorFollowup1784000000000',
    'AddEditionOrganization1785000000000',
    'AddTitleToFollowups1785000000001',
    'UpdateEditionStatus1785295780268',
    'AddTeamMilestones1785809296692',
    'AddMetricsToEditionParticipant1786000000000',
    'CreateAppSettings1787000000000',
  ];

  const result = await ds.query(
    `DELETE FROM migrations WHERE name = ANY($1)`,
    [migrationsToReset],
  );
  console.log(`Deleted ${result[1]} false migration records.`);

  // Verify
  const remaining = await ds.query(`SELECT id, name FROM migrations ORDER BY id`);
  console.log('Remaining migration records:', remaining);

  await ds.destroy();
  console.log('\nDone! Now run: pnpm migration:run');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
