import postgres from "postgres";
import { getAppEnv } from "@/lib/env";

type DatabaseClient = ReturnType<typeof postgres>;
let client: DatabaseClient | undefined;

// Parses a postgres:// URI by splitting at the LAST "@", so a password that
// contains "@" (or other unescaped characters) still works.
function parseDatabaseUrl(raw: string) {
  const match = raw.trim().match(/^postgres(?:ql)?:\/\/(.+)@([^@/]+)\/([^?]*)(?:\?.*)?$/);
  if (!match) throw new Error("DATABASE_URL is not a valid postgres:// URI.");
  const [, credentials, hostPort, database] = match;
  const sep = credentials.indexOf(":");
  const rawUser = sep === -1 ? credentials : credentials.slice(0, sep);
  const rawPass = sep === -1 ? "" : credentials.slice(sep + 1);
  const safeDecode = (v: string) => { try { return decodeURIComponent(v); } catch { return v; } };
  const [host, port] = hostPort.split(":");
  return { host, port: port ? Number(port) : 5432, database: database || "postgres", user: safeDecode(rawUser), pass: safeDecode(rawPass) };
}

export async function getDb(): Promise<DatabaseClient> {
  if (client) return client;
  const { DATABASE_URL } = await getAppEnv();
  if (!DATABASE_URL) throw new Error("DATABASE_URL is not configured.");
  const { host, port, database, user, pass } = parseDatabaseUrl(DATABASE_URL);

  // Works with both Supabase poolers: port 5432 (session) and 6543 (transaction).
  // Transaction mode does not support prepared statements, so they stay off.
  client = postgres({
    host, port, database, user, password: pass,
    max: 1,
    ssl: "require",
    connect_timeout: 10,
    idle_timeout: 20,
    prepare: false,
  });
  return client;
}
