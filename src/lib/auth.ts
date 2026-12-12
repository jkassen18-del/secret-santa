import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db";
import { randomToken,sha256 } from "@/lib/crypto";
import * as store from "@/lib/store";
const COOKIE_NAME="santa_admin_session";const SESSION_DAYS=14;
export type Admin={id:string;email:string};
export async function hasAdmin():Promise<boolean>{return store.hasAdmin(await getDb());}
export async function createAdmin(email:string,password:string):Promise<Admin|null>{
  const db=await getDb();const id=crypto.randomUUID();const passwordHash=await bcrypt.hash(password,10);
  const created=await store.insertAdmin(db,{id,email:email.toLowerCase(),passwordHash});
  return created?{id,email:email.toLowerCase()}:null;
}
export async function verifyAdmin(email:string,password:string):Promise<Admin|null>{
  const db=await getDb();const admin=await store.findAdminByEmail(db,email);
  if(!admin){await bcrypt.compare(password,"$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy");return null;}
  return await bcrypt.compare(password,String(admin.password_hash))?{id:String(admin.id),email:String(admin.email)}:null;
}
export async function createSession(adminId:string):Promise<void>{
  const db=await getDb();const token=randomToken(32);const tokenHash=await sha256(token);const expiresAt=new Date(Date.now()+SESSION_DAYS*24*60*60*1000);
  await store.insertSession(db,{id:crypto.randomUUID(),adminId,tokenHash,expiresAtMs:expiresAt.getTime()});
  const jar=await cookies();jar.set(COOKIE_NAME,token,{httpOnly:true,secure:process.env.NODE_ENV!=="development",sameSite:"lax",path:"/",expires:expiresAt});
}
export async function getCurrentAdmin():Promise<Admin|null>{
  const jar=await cookies();const token=jar.get(COOKIE_NAME)?.value;if(!token)return null;
  const tokenHash=await sha256(token);const row=await store.findAdminBySession(await getDb(),tokenHash,Date.now());
  return row?{id:String(row.id),email:String(row.email)}:null;
}
export async function destroySession():Promise<void>{
  const jar=await cookies();const token=jar.get(COOKIE_NAME)?.value;
  if(token){const tokenHash=await sha256(token);await store.deleteSession(await getDb(),tokenHash);}
  jar.delete(COOKIE_NAME);
}
