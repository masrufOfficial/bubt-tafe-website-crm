import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var _pgPool: Pool | undefined;
}

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";

export const isPostgresConfigured = Boolean(
  connectionString && (connectionString.startsWith("postgres://") || connectionString.startsWith("postgresql://"))
);

export function getPool(): Pool | null {
  if (!isPostgresConfigured) return null;
  if (!global._pgPool) {
    global._pgPool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });
  }
  return global._pgPool;
}

export async function queryDb<T extends Record<string, any> = any>(text: string, params?: any[]): Promise<{ rows: T[]; rowCount: number | null }> {
  const pool = getPool();
  if (!pool) {
    throw new Error("PostgreSQL DATABASE_URL is not configured in environment variables.");
  }
  const res = await pool.query(text, params);
  return { rows: res.rows as T[], rowCount: res.rowCount };
}
