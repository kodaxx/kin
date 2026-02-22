import 'dotenv/config';

import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { Client } from 'pg';

type MigrationRow = {
  name: string;
  checksum: string;
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const migrationsDir = path.resolve(__dirname, '../migrations');

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is required');
}

const statusOnly = process.argv.includes('--status');

const client = new Client({ connectionString: databaseUrl });

const checksumFor = (source: string): string =>
  createHash('sha256').update(source).digest('hex');

const main = async (): Promise<void> => {
  await client.connect();

  await client.query(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id BIGSERIAL PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      checksum TEXT NOT NULL,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const files = (await readdir(migrationsDir))
    .filter((name) => name.endsWith('.sql'))
    .sort();

  const { rows: appliedRows } = await client.query<MigrationRow>(
    'SELECT name, checksum FROM _migrations ORDER BY name ASC'
  );
  const appliedMap = new Map(appliedRows.map((row) => [row.name, row.checksum]));

  if (statusOnly) {
    for (const file of files) {
      const status = appliedMap.has(file) ? 'applied' : 'pending';
      console.log(`${status.padEnd(8)} ${file}`);
    }
    return;
  }

  for (const file of files) {
    if (appliedMap.has(file)) {
      continue;
    }

    const migrationPath = path.join(migrationsDir, file);
    const sql = await readFile(migrationPath, 'utf8');
    const checksum = checksumFor(sql);

    await client.query('BEGIN');
    try {
      await client.query(sql);
      await client.query('INSERT INTO _migrations (name, checksum) VALUES ($1, $2)', [
        file,
        checksum
      ]);
      await client.query('COMMIT');
      console.log(`applied  ${file}`);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
  }

  console.log('migration complete');
};

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.end();
  });
