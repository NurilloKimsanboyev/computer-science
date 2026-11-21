import { ok, serverError } from "@/lib/server/http";
import { visibleKeys } from "@/lib/server/gate";

/** Menyuda qaysi darslar ochiq ekanini ko'rsatish uchun (haqiqiy tekshiruv dars sahifasining o'zida). */
export async function GET() {
  try {
    return ok(await visibleKeys());
  } catch (e) {
    return serverError(e);
  }
}
