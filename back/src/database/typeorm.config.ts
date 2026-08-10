import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export function getTypeOrmConfig(): TypeOrmModuleOptions {
  const dbType = process.env.DB_TYPE || 'postgres';

  if (dbType === 'sqlite') {
    return {
      type: 'better-sqlite3',
      database: ':memory:',
      entities: [__dirname + '/../domain/**/*.entity{.ts,.js}'],
      migrations: [__dirname + '/migrations/*{.ts,.js}'],
      autoLoadEntities: true,
      synchronize: true,
    };
  }

  return {
    type: 'postgres',
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5433),
    username: process.env.DB_USER ?? 'acelerador',
    password: process.env.DB_PASSWORD ?? 'acelerador',
    database: process.env.DB_NAME ?? 'acelerador',
    uuidExtension: 'pgcrypto',
    entities: [__dirname + '/../domain/**/*.entity{.ts,.js}'],
    migrations: [__dirname + '/migrations/*{.ts,.js}'],
    autoLoadEntities: true,
    synchronize: process.env.DB_SYNCHRONIZE === 'true',
    dropSchema: process.env.DB_SYNCHRONIZE === 'true',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  };
}
