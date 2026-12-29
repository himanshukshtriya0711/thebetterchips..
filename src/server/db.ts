import "server-only";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import postgres from "postgres";

type Value = string | number | boolean | null;
type Db = { query: (text: string, values: Value[]) => Promise<unknown[]>; script: (text: string) => Promise<unknown> };

/** Any Postgres works (we use Supabase). `next dev` without DATABASE_URL keeps a small database in the home folder instead. */
export const hasDb = () => Boolean(process.env.DATABASE_URL) || process.env.NODE_ENV === "development";

// Row level security with no policies: Supabase's public API then can't read any of this. The server's own connection owns the tables and isn't affected.
const TABLES = `
begin;
select pg_advisory_xact_lock(726101);
create table if not exists content (key text primary key, value jsonb not null, updated_at timestamptz not null default now());
create table if not exists media (id text primary key, type text not null, data text not null, created_at timestamptz not null default now());
create table if not exists logins (ip text not null, at timestamptz not null default now());
create table if not exists limits (key text primary key, count int not null, until timestamptz not null);
create table if not exists orders (
  id serial primary key,
  receipt text not null unique,
  razorpay_order text not null unique,
  razorpay_payment text,
  status text not null default 'unpaid',
  items jsonb not null,
  delivery int not null,
  total int not null,
  customer jsonb not null,
  test boolean not null,
  tracking text not null default '',
  note text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
alter table orders alter column razorpay_order drop not null;
alter table orders add column if not exists paid_by text not null default '';
alter table orders add column if not exists removed_at timestamptz;
create index if not exists orders_paid_at on orders (paid_at);
alter table content enable row level security;
alter table media enable row level security;
alter table logins enable row level security;
alter table orders enable row level security;
alter table limits enable row level security;
commit;`;

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
    // prepare: false because Supabase's pooler hands every query to a different connection
    const sql = postgres(url, { prepare: false, max: 5, idle_timeout: 20, connect_timeout: 10, ssl: local ? false : "require", onnotice: () => {} });
    return { query: (text, values) => sql.unsafe(text, values), script: (text) => sql.unsafe(text) };
  }
  if (process.env.NODE_ENV === "development") {
    // Not in the project folder: OneDrive would lock the files while syncing them
    const folder = join(homedir(), ".tbc-dev-db");
    mkdirSync(folder, { recursive: true });
    const { PGlite } = await import("@electric-sql/pglite");
    const lite = await PGlite.create(folder);
    return { query: (text, values) => lite.query(text, values).then((r) => r.rows), script: (text) => lite.exec(text) };
  }
  throw new Error("DATABASE_URL is not set");
}

/** Changing tables locks them, so only do it when something is missing. When TABLES gets a new column, check for that one here. */
async function prepare(db: Db) {
  const newest = await db.query("select 1 from information_schema.columns where table_schema = current_schema() and table_name = 'limits' and column_name = 'until'", []);
  if (!newest.length) await db.script(TABLES);
  return db;
}

// Survives hot reloads in development. After an edit to TABLES the open connection is brought up to date, not opened twice.
const kept = globalThis as typeof globalThis & { tbcDb?: Promise<Db>; tbcTables?: string };
function open() {
  if (!kept.tbcDb || kept.tbcTables !== TABLES) {
    kept.tbcTables = TABLES;
    kept.tbcDb = (kept.tbcDb ?? connect()).then(prepare).catch((error) => { kept.tbcDb = undefined; throw error; });
  }
  return kept.tbcDb;
}

/** Pass JSON as text and cast it with `$1::text::jsonb`, so both databases read it the same way. */
export async function query<Row>(text: string, values: Value[] = []) {
  return (await (await open()).query(text, values)) as Row[];
}
