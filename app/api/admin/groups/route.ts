import { getStore } from "@/lib/server/store";
import { adminGuard, ownerGuard, fail, ok, readJson, serverError } from "@/lib/server/http";
import { packageById } from "@/lib/packages";

const pkgOf = (b: any) => {
  const pkg = b?.package ? String(b.package) : null;
  if (pkg && !packageById(pkg)) return { err: "Noto'g'ri paket." };
  const hours = Number(b?.hours) === 36 ? 36 : 24;
  return { pkg, hours };
};

// 0/O, 1/I/L kabi adashtiriladigan belgilarsiz kod
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const makeCode = () => Array.from({ length: 5 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("");

export async function POST(req: Request) {
  try {
    const no = await adminGuard();
    if (no) return no;
    const b = await readJson(req, 2000);
    const name = String(b?.name ?? "").trim();
    if (name.length < 2 || name.length > 60) return fail("Guruh nomi 2 dan 60 belgigacha bo'lishi kerak.");
    const pk = pkgOf(b);
    if ("err" in pk) return fail(pk.err!);
    const store = getStore();
    for (let i = 0; i < 6; i++) {
      const code = makeCode();
      if (await store.get("groups", { code })) continue;
      try {
        return ok({ group: await store.insert("groups", { code, name, unlocks: {}, package: pk.pkg, hours: pk.hours }) });
      } catch (e: any) {
        if (e?.code !== "23505") throw e;
      }
    }
    return fail("Kod yaratib bo'lmadi, qayta urinib ko'ring.", 500);
  } catch (e) {
    return serverError(e);
  }
}

/** Guruh nomi, paketi yoki soatini o'zgartirish: { id, name?, package?, hours? } */
export async function PATCH(req: Request) {
  try {
    const no = await adminGuard();
    if (no) return no;
    const b = await readJson(req, 2000);
    const store = getStore();
    const g = await store.get("groups", { id: String(b?.id ?? "") });
    if (!g) return fail("Guruh topilmadi.", 404);
    const patch: Record<string, unknown> = {};
    if (b?.name !== undefined) {
      const name = String(b.name).trim();
      if (name.length < 2 || name.length > 60) return fail("Guruh nomi 2 dan 60 belgigacha bo'lishi kerak.");
      patch.name = name;
    }
    if (b?.package !== undefined || b?.hours !== undefined) {
      const pk = pkgOf({ package: b.package !== undefined ? b.package : g.package, hours: b.hours !== undefined ? b.hours : g.hours });
      if ("err" in pk) return fail(pk.err!);
      patch.package = pk.pkg;
      patch.hours = pk.hours;
    }
    const [row] = await store.update("groups", { id: g.id }, patch);
    return ok({ group: row });
  } catch (e) {
    return serverError(e);
  }
}

export async function DELETE(req: Request) {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const id = new URL(req.url).searchParams.get("id") ?? "";
    const store = getStore();
    const phones = new Set((await store.list("roster", { eq: { group_id: id } })).map((r) => r.phone));
    const students = await store.list("students");
    if (students.some((s) => s.group_id === id || phones.has(s.phone))) return fail("Guruhda ro'yxatdan o'tgan talabalar bor. Avval ularni ro'yxatdan olib tashlang yoki o'chiring.", 409);
    await store.remove("assignments", { group_id: id });
    await store.remove("roster", { group_id: id });
    await store.remove("groups", { id });
    return ok();
  } catch (e) {
    return serverError(e);
  }
}
