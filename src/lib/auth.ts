import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db";
import { randomToken,sha256 } from "@/lib/crypto";
const COOKIE_NAME="santa_admin_session";const SESSION_DAYS=14;
export type Admin={id:string;email:string};
export async function hasAdmin():Promise<boolean>{const sql=await getDb();const rows=await sql`SELECT id FROM admins LIMIT 1`;return rows.length>0;}
export async function createAdmin(email:string,password:string):Promise<Admin|null>{
  const sql=await getDb();const id=crypto.randomUUID();const passwordHash=await bcrypt.hash(password,10);
  const rows=await sql`WITH gate AS (INSERT INTO app_settings(key,value) VALUES('admin_bootstrap','pending') ON CONFLICT(key) DO NOTHING RETURNING key), created AS (INSERT INTO admins(id,email,password_hash) SELECT ${id}::uuid,${email.toLowerCase()},${passwordHash} FROM gate RETURNING id,email), finalized AS (UPDATE app_settings SET value=(SELECT id::text FROM created),updated_at=now() WHERE key='admin_bootstrap' AND EXISTS(SELECT 1 FROM created) RETURNING value) SELECT id,email FROM created`;
  return rows[0]?{id:String(rows[0].id),email:String(rows[0].email)}:null;
}
export async function verifyAdmin(email:string,password:string):Promise<Admin|null>{
  const sql=await getDb();const rows=await sql`SELECT id,email,password_hash FROM admins WHERE lower(email)=${email.toLowerCase()} LIMIT 1`;const admin=rows[0];
  if(!admin){await bcrypt.compare(password,"$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy");return null;}
  return await bcrypt.compare(password,String(admin.password_hash))?{id:String(admin.id),email:String(admin.email)}:null;
}
export async function createSession(adminId:string):Promise<void>{
  const sql=await getDb();const token=randomToken(32);const tokenHash=await sha256(token);const expiresAt=new Date(Date.now()+SESSION_DAYS*24*60*60*1000);
  await sql`INSERT INTO sessions(id,admin_id,token_hash,expires_at) VALUES(${crypto.randomUUID()}::uuid,${adminId}::uuid,${tokenHash},${expiresAt.toISOString()}::timestamptz)`;
  const jar=await cookies();jar.set(COOKIE_NAME,token,{httpOnly:true,secure:process.env.NODE_ENV!=="development",sameSite:"lax",path:"/",expires:expiresAt});
}
export async function getCurrentAdmin():Promise<Admin|null>{
  const jar=await cookies();const token=jar.get(COOKIE_NAME)?.value;if(!token)return null;
  const tokenHash=await sha256(token);const sql=await getDb();
  const rows=await sql`SELECT a.id,a.email FROM sessions s JOIN admins a ON a.id=s.admin_id WHERE s.token_hash=${tokenHash} AND s.expires_at>now() LIMIT 1`;
  return rows[0]?{id:String(rows[0].id),email:String(rows[0].email)}:null;
}
export async function destroySession():Promise<void>{
  const jar=await cookies();const token=jar.get(COOKIE_NAME)?.value;
  if(token){const tokenHash=await sha256(token);const sql=await getDb();await sql`DELETE FROM sessions WHERE token_hash=${tokenHash}`;}
  jar.delete(COOKIE_NAME);
}
