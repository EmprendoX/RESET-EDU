/**
 * Instala (o pone al día) la base de datos de la academia en un proyecto
 * Supabase NUEVO: aplica `supabase/migrations/*.sql` en orden, una vez cada una.
 *
 *   SUPABASE_DB_URL=postgresql://... npm run db:install            # aplica lo pendiente
 *   SUPABASE_DB_URL=postgresql://... npm run db:install -- --dry-run  # solo lista
 *
 * `SUPABASE_DB_URL`: Supabase → Project Settings → Database → Connection string (URI).
 * También se lee de `.env.local`. Lleva registro en `reset_edu_meta.applied_migrations`
 * (esquema privado, no expuesto por la API).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import postgres from 'postgres';
import { loadEnvFromRepo } from './load-env-from-files.mjs';

loadEnvFromRepo();

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const migDir = join(root, 'supabase/migrations');
const dryRun = process.argv.includes('--dry-run');

const url = process.env.SUPABASE_DB_URL;
if (!url || !url.startsWith('postgres')) {
  console.error('Falta SUPABASE_DB_URL (la URI de Postgres del proyecto, no la anon key).');
  process.exit(1);
}

const files = readdirSync(migDir)
  .filter((f) => /^\d+_.+\.sql$/.test(f))
  .sort();

const sql = postgres(url, { max: 1, ssl: 'require', onnotice: () => {} });

try {
  await sql`create schema if not exists reset_edu_meta`;
  await sql`
    create table if not exists reset_edu_meta.applied_migrations (
      name text primary key,
      applied_at timestamptz not null default now()
    )`;
  await sql`revoke all on schema reset_edu_meta from public`;

  const done = new Set(
    (await sql`select name from reset_edu_meta.applied_migrations`).map((r) => r.name),
  );
  const pending = files.filter((f) => !done.has(f));

  if (pending.length === 0) {
    console.log('La base ya está al día. Nada que aplicar.');
  } else if (dryRun) {
    console.log('Pendientes:\n' + pending.map((f) => `  - ${f}`).join('\n'));
  } else {
    for (const f of pending) {
      process.stdout.write(`Aplicando ${f}… `);
      const body = readFileSync(join(migDir, f), 'utf8');
      await sql.begin(async (tx) => {
        await tx.unsafe(body);
        await tx`insert into reset_edu_meta.applied_migrations (name) values (${f})`;
      });
      console.log('ok');
    }
    console.log(`Listo: ${pending.length} migración(es) aplicada(s).`);
  }
} catch (e) {
  console.error('\nError:', e.message ?? e);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
