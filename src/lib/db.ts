import postgres from "postgres";
import { getAppEnv } from "@/lib/env";

type DatabaseClient = ReturnType<typeof postgres>;
let client: DatabaseClient | undefined;

export async function getDb(): Promise<DatabaseClient> {
  if (client) return client;
  const { DATABASE_URL } = await getAppEnv();
  if (!DATABASE_URL) throw new Error("DATABASE_URL is not configured.");

  // Use Supabase's Session Pooler connection string for Cloudflare Workers.
  // A single connection per warm Worker instance avoids exhausting pooler limits.
  client = postgres(DATABASE_URL, {
    max: 1,
    ssl: "require",
    connect_timeout: 10,
    idle_timeout: 20,
    prepare: true,
  });
  return client;
}
