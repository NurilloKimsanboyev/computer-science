import { getStore } from "@/lib/server/store";
import { cleanName, hashPin, normalizePhone, pinProblem, publicStudent, startStudentSession, throttle } from "@/lib/server/auth";
import { fail, ipOf, ok, readJson, serverError } from "@/lib/server/http";
import { getSettings } from "@/lib/server/settings";

/**
 * Ro'yxatdan o'tish.
 *  - Guruh talabasi: telefon raqami ustoz ro'yxatida (roster) bo'lishi SHART. Guruh ro'yxatdan olinadi, hisob darhol faol.
 *  - Mustaqil o'quvchi: faqat sozlamalarda yoqilgan bo'lsa.
 */
export async function POST(req: Request) {
  try {
    if (!throttle("reg:" + ipOf(req), 40)) return fail("Juda ko'p urinish. 10 daqiqadan keyin qayta urinib ko'ring.", 429);
    const b = await readJson(req, 5000);
    const self = b?.plan === "self";
    const phone = normalizePhone(b?.phone);
    if (!phone) return fail("Telefon raqam noto'g'ri. Masalan: 90 123 45 67");
    const pinErr = pinProblem(b?.pin, phone);
    if (pinErr) return fail(pinErr);

    const store = getStore();
    let group = null;
    let name = cleanName(b?.name);
    if (self) {
      if (!(await getSettings()).self_enabled) return fail("Mustaqil o'qish hozircha yopiq. Kursga yozilish uchun administratorga murojaat qiling.", 403);
      if (!name) return fail("Ism-familiyangizni kiriting (kamida 2 belgi).");
    } else {
      const rows = await store.list("roster", { eq: { phone }, order: "created_at", asc: true });
      const r = rows[0];
      if (!r) return fail("Bu raqam kurs ro'yxatida yo'q. Ustozingizga telefon raqamingizni yuboring, u sizni ro'yxatga qo'shadi.", 403);
      group = await store.get("groups", { id: r.group_id });
      if (!group) return fail("Guruhingiz topilmadi. Ustozga murojaat qiling.", 404);
      name = cleanName(rows.find((x) => x.name)?.name) ?? name;
      if (!name) return fail("Ism-familiyangizni kiriting (kamida 2 belgi).");
    }
    if (await store.get("students", { phone })) return fail("Bu raqam allaqachon ro'yxatdan o'tgan. \"Kirish\" bo'limidan kiring.", 409);

    let s;
    try {
      s = await store.insert("students", {
        name,
        phone,
        pin_hash: hashPin(b.pin),
        group_id: group?.id ?? null,
        approved: true, // raqamni ustoz o'zi ro'yxatga qo'shgan
        plan: self ? "self" : "group",
        paid_until: null,
        sv: 0,
        fail_count: 0,
        lock_level: 0,
        locked_until: null,
        last_seen: new Date().toISOString(),
      });
    } catch (e: any) {
      if (e?.code === "23505" || e?.status === 409) return fail("Bu raqam allaqachon ro'yxatdan o'tgan.", 409);
      throw e;
    }
    await startStudentSession(s);
    return ok({ student: publicStudent(s, group) });
  } catch (e) {
    return serverError(e);
  }
}
