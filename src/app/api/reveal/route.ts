import { NextResponse } from "next/server";
import { z } from "zod";
import { assertSameOrigin,problem,readJson } from "@/lib/http";
import { getDb } from "@/lib/db";
const schema=z.object({listSlug:z.string().regex(/^[a-f0-9]{48}$/i),participantId:z.string().uuid()});
export async function POST(request:Request) {
  if(!assertSameOrigin(request))return problem(403,"Forbidden","This request origin is not allowed.","ORIGIN_NOT_ALLOWED");
  let body:unknown;try{body=await readJson(request);}catch(error){return problem(400,"Invalid request",error instanceof Error?error.message:"Invalid JSON.","INVALID_REQUEST");}
  const parsed=schema.safeParse(body);if(!parsed.success)return problem(400,"Invalid input","Choose a participant from this draw.","VALIDATION_ERROR");
  const sql=await getDb();const rows=await sql`SELECT p.reveal_token FROM participants p JOIN lists l ON l.id=p.list_id WHERE p.id=${parsed.data.participantId}::uuid AND l.public_slug=${parsed.data.listSlug} AND l.revoked_at IS NULL LIMIT 1`;
  if(!rows[0])return problem(404,"Not found","This participant or draw is no longer available.","NOT_FOUND");
  return NextResponse.json({revealPath:`/s/${String(rows[0].reveal_token)}`},{headers:{"Cache-Control":"no-store"}});
}
