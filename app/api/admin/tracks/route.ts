import { getStore } from "@/lib/server/store";
import { getStaff } from "@/lib/server/auth";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { ensureBuiltinTracks, invalidateTracks } from "@/lib/server/tracks";
import { cleanTrack } from "@/lib/server/trackRules";
import { lessonSections } from "@/lib/content/lessons/lessons";

/** Barcha yo'nalishlar (qoralamalar ham) va ularning darslari (bloklarsiz) */
export async function GET() {
  try {
    if (!(await getStaff())) return fail("Ruxsat yo'q. Qaytadan kiring.", 401);
    await ensureBuiltinTracks();
    const store = getStore();
    const [tracks, lessons] = await Promise.all([store.list("tracks"), store.list("lessons")]);
    const items = tracks
      .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0) || String(a.title).localeCompare(String(b.title)))
      .map((t) => ({
        ...t,
        builtin_lessons: t.kind === "builtin" ? lessonSections.find((s) => s.id === t.slug)?.lessons ?? [] : undefined,
        lessons: lessons
          .filter((l) => l.track_id === t.id)
          .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0) || String(a.created_at).localeCompare(String(b.created_at)))
          .map(({ blocks, pub, ...l }) => ({ ...l, published: !!pub, blocks_count: Array.isArray(blocks) ? blocks.length : 0 })),
      }));
    return ok({ items });
  } catch (e) {
    return serverError(e);
  }
}

/** Yangi yo'nalish: { title, slug?, emoji, summary, category, level, access } */
export async function POST(req: Request) {
  try {
    const staff = await getStaff();
    if (!staff) return fail("Ruxsat yo'q. Qaytadan kiring.", 401);
    const c = cleanTrack(await readJson(req, 10_000));
    if (typeof c === "string") return fail(c);
    if (staff.role !== "owner") {
      c.access = "open"; // pullik qilish va narx — faqat administrator
      delete c.price;
    }
    const store = getStore();
    if (await store.get("tracks", { slug: c.slug })) return fail("Bu manzil (slug) band. Boshqasini yozing.", 409);
    const all = await store.list("tracks");
    const row = await store.insert("tracks", {
      access: "open",
      price: 0,
      ...c,
      kind: "custom",
      status: "draft",
      author_id: staff.id,
      author_name: staff.name,
      sort: Math.max(0, ...all.map((t) => t.sort ?? 0)) + 10,
      updated_at: null,
    });
    invalidateTracks();
    return ok({ track: row });
  } catch (e) {
    return serverError(e);
  }
}
