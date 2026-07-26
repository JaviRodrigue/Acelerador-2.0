import { DataSource } from 'typeorm';

const ds = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'Escuela14',
  database: 'acelerador',
});

(async () => {
  await ds.initialize();

  const tables = [
    'certificates',
    'edition_mentors',
    'edition_organizations',
    'edition_participants',
    'evaluations',
    'followups',
    'milestones',
    'organization_members',
    'organizations',
    'projects',
    'team_mentors',
    'team_messages',
    'team_participants',
    'teams',
    'user_roles',
    'roles',
    'users',
  ];

  for (const table of tables) {
    await ds.query(`TRUNCATE TABLE "${table}" CASCADE`);
    console.log(`Truncated: ${table}`);
  }

  console.log('All tables cleared.');
  await ds.destroy();
})();
