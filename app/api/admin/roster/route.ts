import { getStore } from "@/lib/server/store";
import { cleanName, normalizePhone } from "@/lib/server/auth";
import { adminGuard, fail, ok, readJson, serverError } from "@/lib/server/http";

/**
 * Guruh ro'yxatiga raqamlar qo'shish. Body: { group_id, text }
 * Har qatorda bitta talaba: "Ali Valiyev 90 123 45 67" yoki "+998901234567 Ali Valiyev" yoki faqat raqam.
 */
export async function POST(req: Request) {
  try {
    const no = await adminGuard();
    if (no) return no;
    const b = await readJson(req, 200_000);
    const store = getStore();
    const group = await store.get("groups", { id: String(b?.group_id ?? "") });
    if (!group) return fail("Guruh topilmadi.", 404);
    const lines = String(b?.text ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return fail("Raqamlarni kiriting: har qatorda bitta talaba.");
    if (lines.length > 500) return fail("Bir martada ko'pi bilan 500 ta qator.");
    const added: string[] = [], same: string[] = [], bad: string[] = [];
    for (const line of lines) {
      const m = line.match(/\+?\d[\d\s\-()]{7,}\d/);
      const phone = m ? normalizePhone(m[0]) : null;
      if (!phone) { bad.push(line); continue; }
      const name = cleanName(line.replace(m![0], "").replace(/[,;|\t]+/g, " ").replace(/^\s*\d+[.)]\s*/, "")) ?? "";
      const cur = await store.get("roster", { group_id: group.id, phone });
      if (cur) {
        if (name && name !== cur.name) await store.update("roster", { id: cur.id }, { name });
        same.push(phone);
        continue;
      }
      await store.insert("roster", { group_id: group.id, phone, name });
      added.push(phone);
    }
    return ok({ added: added.length, same: same.length, bad });
  } catch (e) {
    return serverError(e);
  }
}

/** Ro'yxatdan olib tashlash: ?id=  — talaba shu guruh darslari va topshiriqlarini ko'rmay qoladi (hisobi o'chmaydi). */
export async function DELETE(req: Request) {
  try {
    const no = await adminGuard();
    if (no) return no;
    const id = new URL(req.url).searchParams.get("id") ?? "";
    const store = getStore();
    const r = await store.get("roster", { id });
    if (!r) return ok();
    await store.remove("roster", { id });
    // Asosiy guruhi shu bo'lgan talaba boshqa guruhiga (bo'lsa) o'tkaziladi, aks holda bu guruhga kirishi yopiladi
    const s = await store.get("students", { phone: r.phone });
    if (s && s.group_id === r.group_id) {
      const rest = await store.list("roster", { eq: { phone: r.phone } });
      await store.update("students", { id: s.id }, { group_id: rest[0]?.group_id ?? null });
    }
    return ok();
  } catch (e) {
    return serverError(e);
  }
}
