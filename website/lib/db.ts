import postgres from "postgres";

const g = globalThis as unknown as { _sql?: postgres.Sql };
export function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. See .env.example.");
  // prepare:false keeps Supabase's transaction pooler happy. Dates stay as YYYY-MM-DD strings.
  return postgres(url, { prepare: false, max: 5, idle_timeout: 20, types: { date: { to: 1082, from: [1082], serialize: (x: string) => x, parse: (x: string) => x } } }) as unknown as postgres.Sql;
}
export const db = () => (g._sql ??= connect());
