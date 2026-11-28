import { NextResponse } from "next/server";
import { getStaff, isAdmin } from "./auth";

export const ok = (data: unknown = {}, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
export const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });

export const ipOf = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";

export async function readJson(req: Request, maxBytes = 200_000): Promise<any | null> {
  try {
    const text = await req.text();
    if (text.length > maxBytes) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Xodim (egasi yoki o'qituvchi) bo'lmasa 401 qaytaradi. */
export async function adminGuard(): Promise<NextResponse | null> {
  return (await getStaff()) ? null : fail("Ruxsat yo'q. Qaytadan kiring.", 401);
}

/** Faqat egasi uchun amallar (sozlamalar, to'lovlar, o'qituvchilar, o'chirish). */
export async function ownerGuard(): Promise<NextResponse | null> {
  if (await isAdmin()) return null;
  return (await getStaff()) ? fail("Bu amal faqat administrator uchun.", 403) : fail("Ruxsat yo'q. Qaytadan kiring.", 401);
}

/** Kutilmagan xatolarni foydalanuvchiga tushunarli ko'rinishda qaytaradi. */
export function serverError(e: unknown) {
  console.error(e);
  const msg = e instanceof Error ? e.message : String(e);
  // Bazada jadval yoki ustun yo'q — schema.sql qayta ishga tushirilmagan
  const missing = /does not exist|schema cache/i.test(msg) ? msg.match(/(?:relation|table|column)\s+["']?(?:public\.)?([a-z_.]+)/i) : null;
  const hint = missing
    ? `Bazada yangi jadval/ustun yo'q (${missing[1]}). Supabase → SQL Editor'da supabase/schema.sql faylini qayta Run qiling.`
    : /SUPABASE|SESSION_SECRET|ADMIN_PASSWORD/.test(msg)
      ? msg
      : "Server xatosi. Birozdan keyin qayta urinib ko'ring.";
  return fail(hint, 500);
}
