import 'dotenv/config';
import { DataSource } from 'typeorm';

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5433),
  username: process.env.DB_USER ?? 'acelerador',
  password: process.env.DB_PASSWORD ?? 'acelerador',
  database: process.env.DB_NAME ?? 'acelerador',
  uuidExtension: 'pgcrypto',
  entities: ['src/domain/**/*.entity.ts'],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
});
