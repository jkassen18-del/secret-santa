import { getCloudflareContext } from "@opennextjs/cloudflare";
export type AppEnv = { DATABASE_URL?: string; APP_BASE_URL?: string };
export async function getAppEnv(): Promise<AppEnv> {
  let workerEnv: AppEnv = {};
  try { const context = await getCloudflareContext({ async: true }); workerEnv = context.env as AppEnv; }
  catch { /* Local Next.js development reads .env.local through process.env. */ }
  const merged = { DATABASE_URL: workerEnv.DATABASE_URL ?? process.env.DATABASE_URL, APP_BASE_URL: workerEnv.APP_BASE_URL ?? process.env.APP_BASE_URL ?? "http://localhost:3000" };
  if (!merged.DATABASE_URL) throw new Error("DATABASE_URL is not configured.");
  return merged;
}
