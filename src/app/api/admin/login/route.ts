import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validation";
import { assertSameOrigin,problem,readJson } from "@/lib/http";
import { createSession,verifyAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { sha256 } from "@/lib/crypto";
import { clearRateLimit,hitRateLimit } from "@/lib/store";
export const runtime="nodejs";
export async function POST(request:Request) {
  if(!assertSameOrigin(request))return problem(403,"Forbidden","This request origin is not allowed.","ORIGIN_NOT_ALLOWED");
  let body:unknown;try{body=await readJson(request);}catch(error){return problem(400,"Invalid request",error instanceof Error?error.message:"Invalid JSON.","INVALID_REQUEST");}
  const parsed=loginSchema.safeParse(body);if(!parsed.success)return problem(400,"Invalid input","Enter a valid email and password.","VALIDATION_ERROR");
  const ip=request.headers.get("cf-connecting-ip")??"unknown";const key=await sha256(`${ip}:${parsed.data.email.toLowerCase()}`);const db=await getDb();
  const attempts=await hitRateLimit(db,key,Date.now());
  if(attempts>5)return NextResponse.json({type:"about:blank",title:"Too many attempts",status:429,detail:"Try again in 15 minutes.",code:"LOGIN_RATE_LIMITED"},{status:429,headers:{"Retry-After":"900","Content-Type":"application/problem+json","Cache-Control":"no-store"}});
  const admin=await verifyAdmin(parsed.data.email,parsed.data.password);if(!admin)return problem(401,"Sign in failed","The email or password is incorrect.","INVALID_CREDENTIALS");
  await clearRateLimit(db,key);await createSession(admin.id);
  return NextResponse.json({ok:true},{headers:{"Cache-Control":"no-store"}});
}
