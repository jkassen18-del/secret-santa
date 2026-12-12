import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { problem } from "@/lib/http";
import { getAssignments,getList } from "@/lib/store";
export const runtime="nodejs";
export async function GET(_request:Request,context:{params:Promise<{id:string}>}) {
  const admin=await getCurrentAdmin();if(!admin)return problem(401,"Unauthenticated","Sign in to view this draw.","UNAUTHENTICATED");
  const {id}=await context.params;if(!/^[0-9a-f-]{36}$/i.test(id))return problem(404,"Not found","This draw does not exist.","NOT_FOUND");
  const db=await getDb();const list=await getList(db,id,admin.id);
  if(!list)return problem(404,"Not found","This draw does not exist.","NOT_FOUND");
  const assignments=(await getAssignments(db,id)).map(({reveal_token:_token,...rest})=>rest);
  return NextResponse.json({list,assignments},{headers:{"Cache-Control":"no-store"}});
}
