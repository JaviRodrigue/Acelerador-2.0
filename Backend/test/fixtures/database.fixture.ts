import { join } from 'node:path';
import { DataSource, DataSourceOptions } from 'typeorm';

const DEFAULT_TEST_DATABASE = 'acelerador_test';

function toNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
}

/**
 * TypeORM options for the local PostgreSQL database used by e2e/integration tests.
 *
 * Environment variables:
 * - TEST_DB_HOST (default: localhost)
 * - TEST_DB_PORT (default: 5432)
 * - TEST_DB_USERNAME (default: postgres)
 * - TEST_DB_PASSWORD (default: postgres)
 * - TEST_DB_NAME (default: acelerador_test)
 */
export function testDataSourceOptions(
  overrides: Partial<DataSourceOptions> = {},
): DataSourceOptions {
  return {
    type: 'postgres',
    host: process.env.TEST_DB_HOST ?? 'localhost',
    port: toNumber(process.env.TEST_DB_PORT, 5432),
    username: process.env.TEST_DB_USERNAME ?? 'postgres',
    password: process.env.TEST_DB_PASSWORD ?? 'postgres',
    database: process.env.TEST_DB_NAME ?? DEFAULT_TEST_DATABASE,
    entities: [join(__dirname, '../../src/**/*.entity.{ts,js}')],
    synchronize: true,
    dropSchema: true,
    logging: false,
    ...overrides,
  };
}

export async function createDatabaseConnection(
  overrides: Partial<DataSourceOptions> = {},
): Promise<DataSource> {
  const dataSource = new DataSource(testDataSourceOptions(overrides));
  return dataSource.initialize();
}

export async function resetDatabase(dataSource: DataSource): Promise<void> {
  if (!dataSource.isInitialized) {
    return;
  }

  await dataSource.synchronize(true);
}

export async function closeDatabaseConnection(
  dataSource?: DataSource,
): Promise<void> {
  if (dataSource?.isInitialized) {
    await dataSource.destroy();
  }
}
