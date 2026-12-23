import { getStore } from "@/lib/server/store";
import { getStaff, getStudent, throttle } from "@/lib/server/auth";
import { fail, ok, readJson, serverError } from "@/lib/server/http";
import { getSettings } from "@/lib/server/settings";
import { canSee, visibleKeys } from "@/lib/server/gate";
import { askClaude, cleanMessages, LAB_PROMPT, lessonContext, ndjson, REVIEW_PROMPT, streamClaude, SYSTEM_PROMPT, tashkentDay } from "@/lib/server/ai";
import { addGlobal, aiDown, estTokens, globalUsage, isAccountError, markDown, tierFor } from "@/lib/server/aiBudget";
import { CTX, TIER_LABEL, type Tier, type TierId } from "@/lib/config/aiTiers";
import { englishPrompt } from "@/lib/server/englishTeacher";
import { lockKeyFor } from "@/lib/content/catalog/unlockCatalog";

/* =====================================================================
   AI ustoz. Har bir o'quvchiga rejimiga qarab (Boshlash / Samarali / Maxsus)
   kunlik savollar soni va token byudjeti; butun sayt bo'yicha kunlik
   token chegarasi; katta so'rovlar qisqartiriladi; javob uzunligi cheklanadi.
   ===================================================================== */

type Who = { kind: "admin" } | { kind: "student"; id: string; tier: TierId; lim: Tier };

async function who(): Promise<Who | string> {
  const st = await getSettings();
  // O'quvchi hisobi bilan kirilgan bo'lsa — DOIM o'quvchi limiti (shu brauzerda ustoz paneli ham ochiq bo'lsa ham).
  // Limitsiz "ustoz rejimi" faqat o'quvchi sifatida kirmagan ustoz/administrator uchun.
  const s = await getStudent();
  if (!s) return (await getStaff()) ? { kind: "admin" } : "AI ustozdan foydalanish uchun tizimga kiring.";
  // Eslatma: self_enabled — faqat pullik mustaqil o'qishni SOTISH tugmasi. U AI ustozni yopmaydi:
  // mustaqil o'quvchi o'z rejimi limiti bilan (masalan, bepul rejada kuniga 5 savol) foydalanaveradi.
  if (!s.approved) return s.plan === "self" ? "Kirishingiz to'xtatilgan." : "Hisobingizni ustoz hali tasdiqlamagan.";
  const tier = await tierFor(s);
  return { kind: "student", id: s.id, tier, lim: st.ai_tiers[tier] };
}

const upgradeHint = (tier: TierId, t: Record<TierId, Tier>) =>
  tier === "free" ? ` Samarali rejada kuniga ${t.sub.msgs} ta savol berishingiz mumkin.` : tier === "sub" ? ` Maxsus rejada kuniga ${t.pro.msgs} ta savol.` : "";

/**
 * Bitta o'quvchining so'rovlari ketma-ket bajariladi: bir vaqtda ikkita savol yuborilsa,
 * ikkalasi ham "4 ta ishlatilgan" deb o'qib limitdan oshib ketmasin (poyga holati).
 */
const inflight = new Set<string>();

/** Anthropic'ga so'rov; hisob/kalit xatosida 10 daqiqa qayta urinilmaydi */
async function runClaude(system: string, msgs: { role: "user" | "assistant"; content: string }[], reply: number) {
  try {
    return await askClaude(system, msgs, reply);
  } catch (e: any) {
    const status = Number(e?.status) || 0;
    if (isAccountError(status, String(e?.message ?? ""))) markDown(String(e?.message ?? ""));
    throw e;
  }
}

/** Anthropic'ga oqimli so'rov (xuddi runClaude kabi, hisob xatosini belgilaydi) */
async function runStream(system: string, msgs: { role: "user" | "assistant"; content: string }[], reply: number) {
  try {
    return await streamClaude(system, msgs, reply);
  } catch (e: any) {
    const status = Number(e?.status) || 0;
    if (isAccountError(status, String(e?.message ?? ""))) markDown(String(e?.message ?? ""));
    throw e;
  }
}

type Streamed = Awaited<ReturnType<typeof runStream>>;

/** Bugungi holat: rejim, qolgan savollar va token byudjeti */
export async function GET() {
  try {
    const st = await getSettings();
    const w = await who();
    const down = aiDown();
    const enabled = st.ai_enabled && !!process.env.ANTHROPIC_API_KEY && !down;
    if (typeof w === "string") return ok({ enabled: false, reason: w });
    const g = await globalUsage();
    const globalLeft = Math.max(0, st.ai_global - g.tok);
    if (w.kind === "admin") return ok({ enabled, left: null, limit: null, tier: "admin", global: { used: g.tok, limit: st.ai_global, tr: g.tr, trLimit: st.ai_translate }, down: down || null });
    const u = await getStore().get("ai_usage", { student_id: w.id, day: tashkentDay() });
    const usedTok = (u?.in_tok ?? 0) + (u?.out_tok ?? 0);
    return ok({
      enabled: enabled && globalLeft > 0,
      reason: !enabled ? (down ? "AI ustoz vaqtincha ishlamayapti. Birozdan keyin qayta urinib ko'ring." : "AI ustoz hozircha o'chirilgan.") : globalLeft <= 0 ? "Bugun AI ustozning umumiy limiti tugadi. Ertaga qayta ochiladi." : undefined,
      tier: w.tier,
      tierLabel: TIER_LABEL[w.tier],
      limit: w.lim.msgs,
      left: Math.max(0, w.lim.msgs - (u?.count ?? 0)),
      tokLimit: w.lim.tokens,
      tokLeft: Math.max(0, w.lim.tokens - usedTok),
    });
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(req: Request) {
  try {
    const st = await getSettings();
    if (!st.ai_enabled || !process.env.ANTHROPIC_API_KEY) return fail("AI ustoz hozircha o'chirilgan.", 503);
    if (aiDown()) return fail("AI ustoz vaqtincha ishlamayapti. Birozdan keyin qayta urinib ko'ring.", 503);
    const w = await who();
    if (typeof w === "string") return fail(w, 403);
    const tier: TierId = w.kind === "admin" ? "pro" : w.tier;
    const lim = CTX[tier];
    const b = await readJson(req, 60_000);
    // Eski (keshlangan) sahifalar oqimni so'ramaydi — ularga avvalgidek bitta JSON javob beriladi.
    const wantStream = b?.stream === true;
    const msgs = cleanMessages(b?.messages, b?.code, lim);
    if (typeof msgs === "string") return fail(msgs);

    // Kontekst faqat talabaga ochiq dars bo'lsa qo'shiladi
    const path = typeof b?.path === "string" ? b.path.slice(0, 200) : "";
    const key = lockKeyFor(path);
    const mode = b?.mode === "lab" ? "lab" : b?.mode === "review" ? "review" : b?.mode === "english" ? "english" : "tutor";
    const ctx = mode === "tutor" && key && canSee(await visibleKeys(), key) ? lessonContext(key) : "";
    const system = mode === "lab" ? LAB_PROMPT : mode === "review" ? REVIEW_PROMPT : mode === "english" ? englishPrompt(b) : ctx ? `${SYSTEM_PROMPT}\n\n${ctx}` : SYSTEM_PROMPT;
    if (mode === "lab" || mode === "review") {
      // Laboratoriyada faqat bitta xabar (prompt) yuboriladi; baholashda u "baholanadigan prompt" sifatida o'raladi
      const last = msgs[msgs.length - 1];
      msgs.splice(0, msgs.length, { role: "user", content: mode === "review" ? `Baholanadigan prompt:\n"""\n${last.content}\n"""` : last.content });
    }

    // javob uzunligi: rejim bo'yicha (baholashda biroz qisqaroq)
    const reply = w.kind === "admin" ? 1200 : mode === "review" ? Math.min(w.lim.reply, 700) : mode === "english" ? Math.min(w.lim.reply, 600) : w.lim.reply;
    const estIn = estTokens(system.length + msgs.reduce((n, m) => n + m.content.length, 0));

    // butun sayt bo'yicha kunlik chegara
    const g = await globalUsage();
    if (g.tok + estIn + reply > st.ai_global) return fail("Bugun AI ustozning umumiy limiti tugadi. Ertaga qayta ochiladi.", 429);

    if (w.kind === "admin") {
      try {
        if (wantStream) {
          const s = await runStream(system, msgs, reply);
          return ndjson(
            s,
            async () => {
              await addGlobal(s.stat.inTok + s.stat.outTok, "chat");
              return { left: null };
            },
            async () => {
              await addGlobal(s.stat.inTok + s.stat.outTok, "chat");
            },
          );
        }
        const r = await runClaude(system, msgs, reply);
        await addGlobal(r.inTok + r.outTok, "chat");
        return ok({ reply: r.text, left: null });
      } catch (e: any) {
        // faqat administratorga: Anthropic'ning aniq javobi (masalan, "credit balance is too low")
        return fail(`AI xatosi (${e?.status ?? "?"}): ${String(e?.message ?? e).slice(0, 300)}`, 502);
      }
    }

    if (!throttle("ai:" + w.id, 6, 60_000)) return fail("Biroz sekinroq: bir daqiqada ko'pi bilan 6 ta savol.", 429);
    if (inflight.has(w.id)) return fail("Oldingi savolingizga javob tayyorlanmoqda — biroz kuting.", 429);
    inflight.add(w.id);
    try {
      return await askStudent(w, st, system, msgs, reply, estIn, wantStream);
    } finally {
      inflight.delete(w.id);
    }
  } catch (e) {
    return serverError(e);
  }
}

async function askStudent(
  w: Extract<Who, { kind: "student" }>, st: Awaited<ReturnType<typeof getSettings>>,
  system: string, msgs: { role: "user" | "assistant"; content: string }[], reply: number, estIn: number, wantStream: boolean,
) {
  try {
    const store = getStore();
    const day = tashkentDay();
    const u = await store.get("ai_usage", { student_id: w.id, day });
    const used = u?.count ?? 0;
    const usedTok = (u?.in_tok ?? 0) + (u?.out_tok ?? 0);
    if (used >= w.lim.msgs) {
      return fail(`Bugungi limit tugadi: ${TIER_LABEL[w.tier]} rejimida kuniga ${w.lim.msgs} ta savol.${upgradeHint(w.tier, st.ai_tiers)} Ertaga yana so'rashingiz mumkin.`, 429);
    }
    if (usedTok + estIn + Math.min(reply, 300) > w.lim.tokens) {
      return fail(
        estIn > w.lim.tokens / 3
          ? "Savol juda uzun. Qisqaroq yozing yoki kodning faqat kerakli qismini yuboring."
          : `Bugungi AI hajmi tugadi (${TIER_LABEL[w.tier]} rejimi).${upgradeHint(w.tier, st.ai_tiers)} Ertaga yangilanadi.`,
        429,
      );
    }
    // Avval hisoblaymiz (bir vaqtda ko'p so'rov yuborib limitdan oshib ketmaslik uchun)
    const row = await store.upsert("ai_usage", { student_id: w.id, day, count: used + 1, in_tok: u?.in_tok ?? 0, out_tok: u?.out_tok ?? 0 }, ["student_id", "day"]);
    // muvaffaqiyatsiz savol hisoblanmaydi: joriy qiymatdan 1 ta ayiriladi (boshqa savollar hisobi yo'qolmasin)
    const undo = async () => {
      const now = await store.get("ai_usage", { student_id: w.id, day }).catch(() => null);
      await store.update("ai_usage", { student_id: w.id, day }, { count: Math.max(0, (now?.count ?? used + 1) - 1) });
    };
    const save = async (inTok: number, outTok: number) => {
      await store.update("ai_usage", { student_id: w.id, day }, { in_tok: (row.in_tok ?? 0) + inTok, out_tok: (row.out_tok ?? 0) + outTok });
      await addGlobal(inTok + outTok, "chat");
    };
    if (wantStream) {
      let s: Streamed;
      try {
        s = await runStream(system, msgs, reply);
      } catch (e: any) {
        await undo().catch(() => {});
        console.error("AI xatosi:", e?.status, e?.message);
        if (aiDown()) return fail("AI ustoz vaqtincha ishlamayapti. Birozdan keyin qayta urinib ko'ring.", 503);
        return fail("AI ustoz hozir javob bera olmadi. Birozdan keyin qayta urinib ko'ring.", 502);
      }
      return ndjson(
        s,
        async () => {
          await save(s.stat.inTok, s.stat.outTok);
          return { left: Math.max(0, w.lim.msgs - used - 1), tokLeft: Math.max(0, w.lim.tokens - usedTok - s.stat.inTok - s.stat.outTok) };
        },
        // matnning bir qismi yetib borgan bo'lsa — savol hisoblanadi va sarflangan token yoziladi
        async (text) => {
          if (text) await save(s.stat.inTok, s.stat.outTok);
          else await undo();
        },
      );
    }
    try {
      const r = await runClaude(system, msgs, reply);
      await save(r.inTok, r.outTok);
      const text = r.cut ? r.text + "\n\n_(Javob qisqartirildi. Davomini so'rasangiz, yozib beraman.)_" : r.text;
      return ok({ reply: text, left: Math.max(0, w.lim.msgs - used - 1), tokLeft: Math.max(0, w.lim.tokens - usedTok - r.inTok - r.outTok) });
    } catch (e: any) {
      await undo().catch(() => {});
      console.error("AI xatosi:", e?.status, e?.message);
      if (aiDown()) return fail("AI ustoz vaqtincha ishlamayapti. Birozdan keyin qayta urinib ko'ring.", 503);
      return fail("AI ustoz hozir javob bera olmadi. Birozdan keyin qayta urinib ko'ring.", 502);
    }
  } catch (e) {
    return serverError(e);
  }
}
