import { db } from '../Database';
import { logger } from '../../../shared/utils/logger';

const migrations = [
  {
    name: '001_create_bundles',
    sql: `
      CREATE TABLE IF NOT EXISTS bundles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
          CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')),
        total_records INTEGER NOT NULL DEFAULT 0,
        processed_records INTEGER NOT NULL DEFAULT 0,
        progress_percentage NUMERIC(5,2) NOT NULL DEFAULT 0,
        file_path TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_bundles_status ON bundles(status);
      CREATE INDEX IF NOT EXISTS idx_bundles_created_at ON bundles(created_at DESC);
    `,
  },
  {
    name: '002_create_bundle_details',
    sql: `
      CREATE TABLE IF NOT EXISTS bundle_details (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        bundle_id UUID NOT NULL REFERENCES bundles(id) ON DELETE CASCADE,
        row_number INTEGER NOT NULL,
        excel_raw_data JSONB NOT NULL,
        normalized_data JSONB,
        external_api_response JSONB,
        status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
          CHECK (status IN ('PENDING', 'PROCESSED', 'FAILED')),
        error_message TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_bundle_details_bundle_id ON bundle_details(bundle_id);
      CREATE INDEX IF NOT EXISTS idx_bundle_details_status ON bundle_details(status);
      CREATE INDEX IF NOT EXISTS idx_bundle_details_row_number ON bundle_details(bundle_id, row_number);
    `,
  },
  {
    name: '003_create_migrations_table',
    sql: `
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `,
  },
];

async function runMigrations(): Promise<void> {
  logger.info('Running database migrations...');

  // Ensure migrations table exists first
  await db.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  for (const migration of migrations) {
    const { rows } = await db.query<{ name: string }>(
      'SELECT name FROM schema_migrations WHERE name = $1',
      [migration.name]
    );

    if (rows.length === 0) {
      try {
        await db.query(migration.sql);
        await db.query('INSERT INTO schema_migrations (name) VALUES ($1)', [migration.name]);
        logger.info(`✅ Migration ${migration.name} executed`);
      } catch (error) {
        logger.error(`❌ Migration ${migration.name} failed:`, error);
        throw error;
      }
    } else {
      logger.info(`⏭  Migration ${migration.name} already executed`);
    }
  }

  logger.info('✅ All migrations completed');
}

if (require.main === module) {
  runMigrations()
    .then(() => process.exit(0))
    .catch((err) => {
      logger.error(err);
      process.exit(1);
    });
}

export { runMigrations };
