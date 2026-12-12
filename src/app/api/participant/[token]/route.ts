import { NextResponse } from "next/server";
import { z } from "zod";
import { assertSameOrigin,problem,readJson } from "@/lib/http";
import { getDb } from "@/lib/db";
import { getParticipantExperience,saveParticipantWishlist } from "@/lib/store";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const schema=z.object({wishlist:z.string().max(1000)});
export async function POST(request:Request,context:{params:Promise<{token:string}>}) {
  if(!assertSameOrigin(request))return problem(403,"Forbidden","This request origin is not allowed.","ORIGIN_NOT_ALLOWED");
  const {token}=await context.params;if(!/^[a-f0-9]{64}$/i.test(token))return problem(404,"Not found","This reveal is unavailable.","NOT_FOUND");
  const result=await getParticipantExperience(await getDb(),token);if(!result)return problem(404,"Not found","This reveal is no longer available.","NOT_FOUND");
  return NextResponse.json(result,{headers:{"Cache-Control":"no-store, private","Pragma":"no-cache","Vary":"Cookie"}});
}
export async function PUT(request:Request,context:{params:Promise<{token:string}>}) {
  if(!assertSameOrigin(request))return problem(403,"Forbidden","This request origin is not allowed.","ORIGIN_NOT_ALLOWED");
  const {token}=await context.params;if(!/^[a-f0-9]{64}$/i.test(token))return problem(404,"Not found","This reveal is unavailable.","NOT_FOUND");
  let body:unknown;try{body=await readJson(request);}catch(error){return problem(400,"Invalid request",error instanceof Error?error.message:"Invalid JSON.","INVALID_REQUEST");}
  const parsed=schema.safeParse(body);if(!parsed.success)return problem(400,"Invalid wishlist","Keep your wishlist under 1,000 characters.","VALIDATION_ERROR");
  const ok=await saveParticipantWishlist(await getDb(),token,parsed.data.wishlist);if(!ok)return problem(404,"Not found","This reveal is no longer available.","NOT_FOUND");
  return NextResponse.json({ok:true},{headers:{"Cache-Control":"no-store"}});
}
