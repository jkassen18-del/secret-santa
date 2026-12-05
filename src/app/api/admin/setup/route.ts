import { NextResponse } from "next/server";
import { setupSchema } from "@/lib/validation";
import { assertSameOrigin,problem,readJson } from "@/lib/http";
import { createAdmin,createSession,hasAdmin } from "@/lib/auth";
export const runtime="nodejs";
export async function POST(request:Request) {
  if(!assertSameOrigin(request))return problem(403,"Forbidden","This request origin is not allowed.","ORIGIN_NOT_ALLOWED");
  let body:unknown;try{body=await readJson(request);}catch(error){return problem(400,"Invalid request",error instanceof Error?error.message:"Invalid JSON.","INVALID_REQUEST");}
  const parsed=setupSchema.safeParse(body);if(!parsed.success)return problem(400,"Invalid input","Enter a valid email and a password of at least 12 characters.","VALIDATION_ERROR");
  if(await hasAdmin())return problem(409,"Setup already completed","An administrator already exists. Sign in instead.","SETUP_CLOSED");
  try{const admin=await createAdmin(parsed.data.email,parsed.data.password);if(!admin)return problem(409,"Setup already completed","The first administrator has already been created.","SETUP_CLOSED");await createSession(admin.id);return NextResponse.json({ok:true},{status:201,headers:{"Cache-Control":"no-store"}});}
  catch{return problem(500,"Setup failed","The organiser account could not be created. Check the database connection and try again.","SETUP_FAILED");}
}
