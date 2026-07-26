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
  const tables = await ds.query(
    `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`,
  );
  console.log(JSON.stringify(tables.map((t: any) => t.tablename)));
  await ds.destroy();
})();
