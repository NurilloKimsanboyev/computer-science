// Speaking imtihoni: boshlash (kunlik limit) → audio yuklash → yakunlash → AI baholash + Telegram.
import crypto from "crypto";
import { getStore } from "../store";
import { getStaff, getStudent, type StudentRow } from "../auth";
import { getSettings } from "../settings";
import { tierFor } from "../aiBudget";
import { tashkentDay } from "../ai";
import { gradeExam } from "./grade";
import { deliverExam, speakingTgEnabled } from "./tg";
import { deleteAudio } from "./files";
import { serverAsrEnabled } from "./asr";
import { TIER_LABEL, type TierId } from "@/lib/config/aiTiers";
import { isPaid } from "@/lib/config/plans";
import { PART_NAMES, type Exam, type ExamItem, type ExamSummary, type Mode, type Part } from "@/lib/speaking/types";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const T = "speaking_exams";
const PARTS: Part[] = ["p11", "p12", "p2", "p3"];
const MODES: Mode[] = ["full", ...PARTS];

export type Viewer =
  | { kind: "staff"; id: string; name: string }
  | { kind: "student"; id: string; name: string; tier: TierId; limit: number; speakPlan: number; tgId: string | null; row: StudentRow };

/**
 * Kim kirgan: o'quvchi (rejimi va kunlik limiti bilan) yoki ustoz/administrator.
 * prefer="student" — imtihon boshlashda: shu brauzerda ustoz paneli ham ochiq bo'lsa ham o'quvchi limiti amal qiladi.
 * prefer="staff" — natijalarni ko'rish/boshqarish sahifalarida.
 */
export async function viewer(prefer: "student" | "staff" = "staff"): Promise<Viewer | null> {
  const staff = await getStaff();
  const asStaff = staff ? ({ kind: "staff", id: String(staff.id ?? "owner"), name: String(staff.name ?? "Administrator") } as const) : null;
  if (asStaff && prefer === "staff") return asStaff;
  const s = await getStudent();
  if (!s) return asStaff;
  if (!s.approved) throw new HttpError(403, s.plan === "self" ? "Kirishingiz to'xtatilgan. Administratorga murojaat qiling." : "Hisobingizni ustoz hali tasdiqlamagan.");
  const st = await getSettings();
  const tier = await tierFor(s);
  // Speaking simulyatorining alohida obunasi: tarifdagi limitdan kattasi amal qiladi
  const speak = isPaid(s.speak_until as string | null) ? Math.max(0, Number(s.speak_daily) || 0) : 0;
  const base = st.ai_tiers[tier].exams;
  return { kind: "student", id: s.id, name: s.name, tier, limit: Math.max(base, speak), speakPlan: speak > base ? speak : 0, tgId: s.tg_id ? String(s.tg_id) : null, row: s };
}

export const canSee = (v: Viewer, e: Exam) => v.kind === "staff" || e.userId === v.id;

const rowOf = (e: Exam) => ({ id: e.id, student_id: e.userId === "staff" ? null : e.userId, kind: e.kind, status: e.status, day: tashkentDay(Date.parse(e.createdAt)), data: e, created_at: e.createdAt });

export async function getExam(id: string): Promise<Exam | null> {
  if (!/^[0-9]{8}-[a-f0-9]{10}$/.test(id)) return null;
  const r = await getStore().get(T, { id });
  return r ? (r.data as Exam) : null;
}
export const saveExam = (e: Exam) => getStore().upsert(T, rowOf(e), ["id"]);

/** Bugun boshlangan imtihonlar soni */
export async function usedToday(studentId: string): Promise<number> {
  const rows = await getStore().list(T, { eq: { student_id: studentId, day: tashkentDay() }, select: "id", limit: 200 });
  return rows.length;
}

export async function startExam(v: Viewer, mode: string, candidate: string, client?: string): Promise<Exam> {
  if (client === "mini" && !serverAsrEnabled()) throw new HttpError(503, "Telegram ichida nutqni tanish hali sozlanmagan. Imtihonni brauzerda oching.");
  if (!MODES.includes(mode as Mode)) throw new HttpError(400, "Noto'g'ri rejim");
  if (v.kind === "student") {
    const used = await usedToday(v.id);
    if (used >= v.limit) {
      throw new HttpError(429, v.limit === 0
        ? `${TIER_LABEL[v.tier]} rejimida Speaking imtihoni yopiq.`
        : `Bugungi limit tugadi: kuniga ${v.limit} ta imtihon (${v.speakPlan ? "Speaking obunasi" : TIER_LABEL[v.tier]}). ${v.speakPlan ? "" : "Speaking obunasi bilan kunlik limitni oshirish mumkin. "}Ertaga qayta urinib ko'ring.`);
    }
  }
  const e: Exam = {
    id: `${tashkentDay().replace(/-/g, "")}-${crypto.randomBytes(5).toString("hex")}`,
    kind: "multilevel",
    userId: v.kind === "staff" ? "staff" : v.id,
    userName: v.name,
    candidate: String(candidate || "").trim().slice(0, 80) || v.name,
    mode: mode as Mode,
    status: "recording",
    createdAt: new Date().toISOString(),
    ...(client === "mini" ? { client: "mini" as const } : {}),
    items: [],
    ai: { status: "off" },
    telegram: { status: "off" },
  };
  await saveExam(e);
  return e;
}

const s = (x: unknown, max = 600) => String(x ?? "").slice(0, max);
const sl = (x: unknown) => (Array.isArray(x) ? x.slice(0, 6).map((y) => s(y, 300)) : undefined);
const num = (x: unknown, a: number, b: number) => Math.max(a, Math.min(b, Number(x) || 0));

/** Brauzer yuklagan javoblarni qabul qiladi (faqat shu imtihonning o'z fayllari) */
export async function finishExam(v: Viewer, id: string, raw: unknown): Promise<Exam> {
  const e = await getExam(id);
  if (!e || !canSee(v, e)) throw new HttpError(404, "Test topilmadi");
  if (e.status !== "recording") return e;
  if (!Array.isArray(raw) || !raw.length || raw.length > 12) throw new HttpError(400, "Javoblar yo'q");
  e.items = raw.map((r: Record<string, unknown>, idx): ExamItem => {
    const part = PARTS.includes(r.part as Part) ? (r.part as Part) : "p11";
    const n = num(r.n, 1, 3);
    const key = typeof r.audioUrl === "string" && r.audioUrl.startsWith(`${e.id}/`) ? r.audioUrl : null;
    return {
      idx, part, n,
      label: `${PART_NAMES[part]} · ${n}`,
      question: s(r.question), questions: sl(r.questions), pictures: sl(r.pictures), for: sl(r.for), against: sl(r.against),
      prep: num(r.prep, 0, 600), speak: num(r.speak, 0, 600),
      audioUrl: key,
      audioType: key ? s(r.audioType, 60) : undefined,
      audioBytes: key ? num(r.audioBytes, 0, 20e6) : undefined,
      durationSec: Math.round(num(r.durationSec, 0, 900) * 10) / 10,
      transcript: s(r.transcript, 4000).trim() || undefined,
      asrSource: e.client === "mini" && r.asr === "server" ? "server" : undefined,
      asrConfidence: Math.round(num(r.asrConfidence, 0, 1) * 100) / 100 || undefined,
      words: num(r.words, 0, 2000) || undefined,
    };
  });
  e.status = "submitted";
  e.submittedAt = new Date().toISOString();
  e.ai = { status: "pending", provider: "claude" };
  e.telegram = { status: speakingTgEnabled() ? "pending" : "off" };
  await saveExam(e);
  return e;
}

async function chatOf(e: Exam): Promise<string | null> {
  if (e.userId === "staff") return null;
  const st = await getStore().get("students", { id: e.userId });
  return st?.tg_id ? String(st.tg_id) : null;
}

/** AI baholash, keyin Telegram. Qayta chaqirish xavfsiz (qayta baholash / qayta yuborish). */
/** Xato matni: Node'ning "fetch failed" xatosi asl sababini (cause) ichida saqlaydi — uni ham ko'rsatamiz */
export function errText(err: unknown): string {
  if (!(err instanceof Error)) return String(err);
  const c = (err as Error & { cause?: { code?: string; message?: string } }).cause;
  const why = c ? c.code || c.message : "";
  return why && !err.message.includes(why) ? `${err.message} (${why})` : err.message;
}

export async function processExam(id: string, site: string, opts: { ai?: boolean; telegram?: boolean; force?: boolean } = { ai: true, telegram: true }) {
  let e = await getExam(id);
  if (!e || e.status !== "submitted") return;
  // boshqa so'rov hozir baholayotgan bo'lsa (ikki tab, qayta yuklash) — ikkinchi marta pul sarflamaymiz
  const busy = e.ai.status === "pending" && e.ai.startedAt && Date.now() - Date.parse(e.ai.startedAt) < 75_000;
  if (opts.ai && (!busy || opts.force)) {
    e.ai = { status: "pending", provider: "claude", startedAt: new Date().toISOString() };
    await saveExam(e);
    try {
      const r = await gradeExam(e);
      e.assessment = r.assessment;
      e.ai = { status: "done", provider: "claude" };
      // o'quvchining AI sarfiga qo'shiladi (statistika)
      if (e.userId !== "staff") {
        const store = getStore();
        const day = tashkentDay();
        const u = await store.get("ai_usage", { student_id: e.userId, day }).catch(() => null);
        await store.upsert("ai_usage", { student_id: e.userId, day, count: u?.count ?? 0, in_tok: (u?.in_tok ?? 0) + r.tokens, out_tok: u?.out_tok ?? 0 }, ["student_id", "day"]).catch(() => undefined);
      }
    } catch (err) {
      console.error("[speaking] AI:", err);
      e.ai = { status: "error", provider: "claude", error: errText(err) };
    }
    await saveExam(e);
  }
  if (opts.telegram && speakingTgEnabled()) {
    e = (await getExam(id))!;
    const chat = await chatOf(e);
    if (!chat) e.telegram = { status: "not_linked" };
    else {
      try {
        await deliverExam(chat, e, site);
        e.telegram = { status: "done", sentAt: new Date().toISOString() };
      } catch (err) {
        console.error("[speaking] Telegram:", err);
        e.telegram = { status: "error", error: errText(err) };
      }
    }
    await saveExam(e);
  }
}

export function summarize(e: Exam): ExamSummary {
  return {
    id: e.id, userId: e.userId, userName: e.userName, candidate: e.candidate, mode: e.mode, status: e.status, createdAt: e.createdAt,
    answers: e.items.filter((i) => i.audioUrl || i.transcript).length,
    total: e.assessment?.total ?? null, max: e.assessment?.max ?? null, level: e.assessment?.level ?? null, telegram: e.telegram.status,
  };
}

export async function listExams(v: Viewer, limit = 50): Promise<ExamSummary[]> {
  const rows = await getStore().list(T, { ...(v.kind === "student" ? { eq: { student_id: v.id } } : {}), order: "created_at", asc: false, limit });
  return rows.map((r) => r.data as Exam).filter((e) => e && e.status !== "recording").map(summarize);
}

export async function removeExam(id: string) {
  const e = await getExam(id);
  if (!e) return;
  await deleteAudio(e.items.map((i) => i.audioUrl).filter((k): k is string => !!k));
  await getStore().remove(T, { id });
}
