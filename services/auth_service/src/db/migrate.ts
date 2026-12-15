import { readFile } from 'node:fs/promises';
import { query, sequelize, withTransaction } from './database.js';

const files = [
  'db/migrations/001_auth_iam.sql',
  'db/migrations/002_application_tenant_registry.sql',
  'db/migrations/003_application_iam_membership.sql',
  'db/migrations/004_platform_admin_and_tenant_admin.sql',
  'db/migrations/005_oidc_client_registry.sql'
];

await query('CREATE TABLE IF NOT EXISTS public.auth_schema_migrations (migration_name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
for (const file of files) {
  const applied = await query<{ exists: number }>('SELECT 1 AS exists FROM public.auth_schema_migrations WHERE migration_name=$1', [file]);
  if (applied.rowCount) {
    console.log(`Skipped ${file} (already applied)`);
    continue;
  }
  const sql = await readFile(file, 'utf8');
  await withTransaction(async (transaction) => {
    await sequelize.query(sql, { transaction } as any);
    await sequelize.query('INSERT INTO public.auth_schema_migrations(migration_name) VALUES($1)', { bind: [file], transaction } as any);
  });
  console.log(`Applied ${file}`);
}
await sequelize.close();
