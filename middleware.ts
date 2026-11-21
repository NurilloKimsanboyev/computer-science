import { NextRequest, NextResponse } from "next/server";
import { crossSiteBlocked } from "@/lib/server/csrf";

export function middleware(req: NextRequest) {
  if (crossSiteBlocked(req.method, req.headers)) {
    return NextResponse.json({ error: "Bu so'rov boshqa saytdan yuborilgan va rad etildi." }, { status: 403 });
  }
  return NextResponse.next();
}

export const config = { matcher: "/api/:path*" };
