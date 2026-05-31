import { Pool, type QueryResultRow } from "pg";

let pool: Pool | null = null;

export function hasDatabase() {
  return Boolean(process.env.DEPLOYPANEL_DATABASE_URL);
}

export function isDemoMode() {
  return process.env.DEPLOYPANEL_DEMO_DATA === "true";
}

export function dataSource() {
  if (hasDatabase()) {
    return "postgresql";
  }

  return isDemoMode() ? "demo" : "not_configured";
}

export function getDb() {
  if (!process.env.DEPLOYPANEL_DATABASE_URL) {
    throw new Error("DEPLOYPANEL_DATABASE_URL is not configured.");
  }

  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DEPLOYPANEL_DATABASE_URL,
      max: 8,
      idleTimeoutMillis: 30_000
    });
  }

  return pool;
}

export async function query<T extends QueryResultRow>(
  sql: string,
  values: unknown[] = []
) {
  const result = await getDb().query<T>(sql, values);
  return result.rows;
}
