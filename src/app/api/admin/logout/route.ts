import { NextResponse } from "next/server";
import { assertSameOrigin,problem } from "@/lib/http";
import { destroySession } from "@/lib/auth";
export async function POST(request:Request) {
  if(!assertSameOrigin(request))return problem(403,"Forbidden","This request origin is not allowed.","ORIGIN_NOT_ALLOWED");
  await destroySession();return NextResponse.redirect(new URL("/admin/login",request.url),303);
}
