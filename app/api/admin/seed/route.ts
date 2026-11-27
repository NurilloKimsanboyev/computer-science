import { getStore } from "@/lib/server/store";
import { fail, ok, ownerGuard, readJson, serverError } from "@/lib/server/http";
import { cleanBlocks } from "@/lib/blocks";
import { seedPacks, SEED_AUTHOR } from "@/lib/seed";
import { invalidateTracks } from "@/lib/server/tracks";

/** To'plamlar ro'yxati va qaysilari allaqachon yuklangan */
export async function GET() {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const store = getStore();
    const items = [];
    for (const p of seedPacks) {
      const t = await store.get("tracks", { slug: p.track.slug });
      items.push({ id: p.id, title: p.track.title, emoji: p.track.emoji, summary: p.track.summary, lessons: p.lessons.length, loaded: !!t });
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
