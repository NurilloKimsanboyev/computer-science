import { NextResponse } from "next/server";
import { HttpError } from "@/lib/server/speaking/exams";
import { siteOrigin } from "@/lib/server/telegram";

export const json = (d: unknown, status = 200) => NextResponse.json(d, { status, headers: { "Cache-Control": "no-store" } });

export function handle(e: unknown) {
  if (e instanceof HttpError) return json({ error: e.message }, e.status);
  console.error("[speaking]", e);
  return json({ error: "Server xatosi. Birozdan keyin qayta urinib ko'ring." }, 500);
}

export const siteOf = (req: Request) => siteOrigin(new URL(req.url).origin);
