import { getStore } from "@/lib/server/store";
import { fail, ok, ownerGuard, readJson, serverError } from "@/lib/server/http";
import { cleanBlocks } from "@/lib/content/lessons/blocks";
import { seedPacks, SEED_AUTHOR } from "@/lib/seed";
import { invalidateTracks } from "@/lib/server/tracks";

/**
 * Tahririyat darsi yangilanishi mumkinmi: muallifi — tayyor to'plam, inson tahrirlamagan (versiya 1)
 * va matni to'plamdagi yangi variantdan farq qiladi.
 */
function seedUpdatable(row: Record<string, any>, blocks: unknown): boolean {
  if (row.author_id !== SEED_AUTHOR.id || (row.version ?? 1) > 1) return false;
  const c = cleanBlocks(blocks);
  return typeof c !== "string" && JSON.stringify(c) !== JSON.stringify(row.blocks ?? []);
}

/** To'plamlar ro'yxati va qaysilari allaqachon yuklangan */
export async function GET() {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const store = getStore();
    const items = [];
    for (const p of seedPacks) {
      const t = await store.get("tracks", { slug: p.track.slug });
      let missing: string[] = [];
      let changed: string[] = [];
      if (t) {
        const rows = await store.list("lessons", { eq: { track_id: t.id } });
        const have = new Set(rows.map((l) => String(l.slug)));
        missing = p.lessons.filter((l) => !have.has(l.slug)).map((l) => l.title);
        changed = p.lessons.filter((l) => { const r = rows.find((x) => x.slug === l.slug); return !!r && seedUpdatable(r, l.blocks); }).map((l) => l.title);
      }
      items.push({ id: p.id, title: p.track.title, emoji: p.track.emoji, summary: p.track.summary, lessons: p.lessons.length, loaded: !!t, missing, changed });
    }
    return ok({ items });
  } catch (e) {
    return serverError(e);
  }
}

/**
 * To'plamni yuklash: { id }. Yo'nalish qoralama bo'lib, darslar "tekshiruvda" holatida yoziladi:
 * ular faqat inson tekshirib tasdiqlagandan keyin talabalarga ko'rinadi.
 */
export async function POST(req: Request) {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const b = await readJson(req, 2000);
    const p = seedPacks.find((x) => x.id === b?.id);
    if (!p) return fail("To'plam topilmadi.", 404);
    const store = getStore();
    if (await store.get("tracks", { slug: p.track.slug })) return fail("Bu yo'nalish allaqachon mavjud (bir xil manzil). Qayta yuklash uchun avval uni o'chiring.", 409);
    for (const [i, l] of p.lessons.entries()) {
      const c = cleanBlocks(l.blocks);
      if (typeof c === "string") return fail(`To'plamdagi ${i + 1}-darsda xato: ${c}`, 500);
    }
    const all = await store.list("tracks");
    const t = await store.insert("tracks", {
      ...p.track,
      kind: "custom",
      status: "draft",
      author_id: SEED_AUTHOR.id,
      author_name: SEED_AUTHOR.name,
      sort: Math.max(0, ...all.map((x) => x.sort ?? 0)) + 10,
      updated_at: null,
    });
    for (const [i, l] of p.lessons.entries()) {
      await store.insert("lessons", {
        track_id: t.id,
        slug: l.slug,
        title: l.title,
        module: l.module,
        sort: (i + 1) * 10,
        blocks: cleanBlocks(l.blocks),
        pub: null,
        status: "review",
        review_note: "",
        author_id: SEED_AUTHOR.id,
        author_name: SEED_AUTHOR.name,
        reviewed_by: "",
        reviewed_at: null,
        version: 1,
        updated_at: null,
      });
    }
    invalidateTracks();
    return ok({ track: t, lessons: p.lessons.length });
  } catch (e) {
    return serverError(e);
  }
}

/**
 * Yuklangan yo'nalishga to'plamdagi YANGI darslarni qo'shish: { id }.
 * Mavjud darslarga (siz tahrirlagan yoki tasdiqlaganlarga) tegilmaydi. Yangilari "tekshiruvda" holatida
 * qo'shiladi va tasdiqlanmaguncha talabalarga ko'rinmaydi.
 */
export async function PUT(req: Request) {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const b = await readJson(req, 2000);
    const p = seedPacks.find((x) => x.id === b?.id);
    if (!p) return fail("To'plam topilmadi.", 404);
    const store = getStore();
    const t = await store.get("tracks", { slug: p.track.slug });
    if (!t) return fail("Yo'nalish hali yuklanmagan — avval «Yuklash» ni bosing.", 409);
    const existing = await store.list("lessons", { eq: { track_id: t.id } });
    const have = new Set(existing.map((l) => String(l.slug)));
    const add = p.lessons.filter((l) => !have.has(l.slug));
    // tahrirlanmagan darslarni yangi matn bilan yangilash: e'lon qilingan nusxa (pub) joyida qoladi,
    // yangi matn "tekshiruvda" holatida — tasdiqlangach talabalarga chiqadi
    let updated = 0;
    const updTitles: string[] = [];
    for (const l of p.lessons) {
      const row = existing.find((x) => x.slug === l.slug);
      if (!row || !seedUpdatable(row, l.blocks)) continue;
      const c = cleanBlocks(l.blocks);
      if (typeof c === "string") return fail(`«${l.title}» darsida xato: ${c}`, 500);
      await store.insert("lesson_versions", { lesson_id: row.id, version: 0, title: row.title, module: row.module ?? "", blocks: row.blocks ?? [], saved_by: "Tayyor to'plam yangilanishidan oldin" });
      await store.update("lessons", { id: row.id }, { blocks: c, title: l.title, module: l.module, status: row.pub ? "review" : row.status, updated_at: new Date().toISOString() });
      updated++;
      updTitles.push(l.title);
    }
    if (!add.length) {
      if (updated) invalidateTracks();
      return ok({ added: 0, updated, titles: updTitles });
    }
    for (const l of add) {
      const c = cleanBlocks(l.blocks);
      if (typeof c === "string") return fail(`«${l.title}» darsida xato: ${c}`, 500);
    }
    // yangi darslar to'plamdagi tartibda, mavjudlaridan keyin joylashadi
    let sort = Math.max(0, ...existing.map((l) => Number(l.sort) || 0));
    for (const l of add) {
      sort += 10;
      await store.insert("lessons", {
        track_id: t.id,
        slug: l.slug,
        title: l.title,
        module: l.module,
        sort,
        blocks: cleanBlocks(l.blocks),
        pub: null,
        status: "review",
        review_note: "",
        author_id: SEED_AUTHOR.id,
        author_name: SEED_AUTHOR.name,
        reviewed_by: "",
        reviewed_at: null,
        version: 1,
        updated_at: null,
      });
    }
    invalidateTracks();
    return ok({ added: add.length, updated, titles: [...add.map((l) => l.title), ...updTitles] });
  } catch (e) {
    return serverError(e);
  }
}
