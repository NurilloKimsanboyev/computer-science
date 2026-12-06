import { ownerGuard, fail, ok, readJson, serverError } from "@/lib/server/http";
import { acctBotName, acctCode, acctToken, adminCode, linkAccountant, mainBotName, notifyTargets, setNotify, acctApi } from "@/lib/server/notify";
import { tgApi, tgToken } from "@/lib/server/telegram";

/** To'lov xabarlari holati: administrator (asosiy bot) va Hisobchi bot */
export async function GET() {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const { admin, acct, cfg } = await notifyTargets();
    const main = mainBotName();
    const acctName = await acctBotName();
    return ok({
      admin: {
        ready: !!tgToken() && !!main,
        linked: admin.length > 0,
        name: cfg.admin_name ?? (admin.length ? "ADMIN_TG_CHAT_ID" : null),
        link: main ? `https://t.me/${main}?start=admin_${adminCode()}` : null,
      },
      acct: {
        ready: !!acctToken(),
        bot: acctName,
        linked: acct.length > 0,
        name: cfg.acct_name ?? (acct.length ? "ACCOUNTANT_CHAT_ID" : null),
        link: acctName ? `https://t.me/${acctName}?start=${acctCode()}` : null,
      },
    });
  } catch (e) {
    return serverError(e);
  }
}

/** { action: "link-acct" | "test" | "unlink-admin" | "unlink-acct" } */
export async function POST(req: Request) {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const b = await readJson(req, 1000);
    const a = String(b?.action ?? "");
    if (a === "link-acct") {
      const r = await linkAccountant();
      return r.ok ? ok(r) : fail(r.error ?? "Ulab bo'lmadi");
    }
    if (a === "unlink-admin") return ok({ cfg: await setNotify({ admin_chat: undefined, admin_name: undefined }) });
    if (a === "unlink-acct") return ok({ cfg: await setNotify({ acct_chat: undefined, acct_name: undefined }) });
    if (a === "test") {
      const { admin, acct } = await notifyTargets();
      const text = "🔔 Sinov xabari: UniBilim to'lov xabarlari ishlayapti.";
      const res = await Promise.allSettled([
        ...admin.map((c) => tgApi("sendMessage", { chat_id: c, text })),
        ...(acctToken() ? acct.map((c) => acctApi("sendMessage", { chat_id: c, text })) : []),
      ]);
      const bad = res.filter((x) => x.status === "rejected") as PromiseRejectedResult[];
      if (!res.length) return fail("Hali hech qaysi chat ulanmagan.");
      if (bad.length) return fail(`Yuborilmadi: ${String(bad[0].reason?.message ?? bad[0].reason)}`);
      return ok({ sent: res.length });
    }
    return fail("Noto'g'ri amal.");
  } catch (e) {
    return serverError(e);
  }
}
