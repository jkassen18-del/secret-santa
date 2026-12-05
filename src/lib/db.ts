import { neon } from "@neondatabase/serverless";
import { getAppEnv } from "@/lib/env";
export async function getDb() { const { DATABASE_URL } = await getAppEnv(); return neon(DATABASE_URL!); }
