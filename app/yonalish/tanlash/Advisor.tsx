"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/progress/account";
import { askAi } from "@/features/ai/AiChat";

type T = { slug: string; kind: "builtin" | "custom"; title: string; emoji: string; summary: string; category: string; level: string; href: string; lessons: number };
type W = Record<string, number>;

const K = "Kompyuter va ofis", IT = "IT va dasturlash", NET = "Internet, tarmoq va xavfsizlik", AI = "Sun'iy intellekt",
  BIZ = "Biznes va moliya", MKT = "Marketing va dizayn", DAY = "Kundalik raqamli hayot", PRO = "Kasbiy ko'nikmalar";

const GOALS: { label: string; w: W }[] = [
  { label: "Yangi kasb egallab, ish topish", w: { [IT]: 2, [MKT]: 1, [PRO]: 2, [NET]: 1 } },
  { label: "O'qishimda (universitet, maktab) yordam", w: { [K]: 2, [IT]: 1, [AI]: 2 } },
  { label: "O'z biznesimni ochish yoki rivojlantirish", w: { [BIZ]: 3, [MKT]: 2, [AI]: 1 } },
  { label: "Hozirgi ishimni tezroq va yaxshiroq bajarish", w: { [K]: 2, [AI]: 2, [BIZ]: 1 } },
  { label: "Telefon va internetdan erkin, xavfsiz foydalanish", w: { [DAY]: 3, [K]: 1, [NET]: 1 } },
];
const LIKES: { label: string; w: W }[] = [
  { label: "Kompyuter qurilmasi va texnika", w: { [K]: 2, [NET]: 2 } },
  { label: "Kod yozish va mantiqiy masalalar", w: { [IT]: 3 } },
  { label: "Raqamlar, jadvallar, hisob-kitob", w: { [BIZ]: 2, [K]: 1 } },
  { label: "Dizayn, rasm va ijod", w: { [MKT]: 3 } },
  { label: "Odamlar bilan muloqot va savdo", w: { [BIZ]: 1, [MKT]: 2, [PRO]: 2 } },
  { label: "Yangi texnologiyalar va sun'iy intellekt", w: { [AI]: 3, [IT]: 1 } },
  { label: "Xavfsizlik va himoya", w: { [NET]: 3, [DAY]: 1 } },
];
const LEVELS: { label: string; w: W; pref: string }[] = [
  { label: "Kompyuterdan deyarli foydalanmayman", w: { [K]: 4, [DAY]: 2, [IT]: -1 }, pref: "boshlang'ich" },
  { label: "O'rtacha: Word, internet bilan ishlay olaman", w: {}, pref: "boshlang'ich" },
  { label: "Yaxshi bilaman, chuqurroq o'rganmoqchiman", w: { [K]: -2 }, pref: "o'rta" },
];
const HOURS = [2, 4, 7];
const HOURS_L = ["Haftasiga 1–2 soat", "Haftasiga 3–5 soat", "Haftasiga 6 soat va ko'proq"];

export default function Advisor({ items }: { items: T[] }) {
  const [goal, setGoal] = useState<number | null>(null);
  const [likes, setLikes] = useState<number[]>([]);
  const [lvl, setLvl] = useState<number | null>(null);
  const [hrs, setHrs] = useState<number | null>(null);
  const [aiOn, setAiOn] = useState(false);
  const ready = goal !== null && likes.length > 0 && lvl !== null && hrs !== null;

  useEffect(() => {
    api<{ enabled: boolean }>("/api/ai/chat").then((r) => setAiOn(r.ok && r.data.enabled));
  }, []);

  const result = useMemo(() => {
    if (!ready) return [];
    const w: W = {};
    const add = (x: W) => Object.entries(x).forEach(([k, v]) => (w[k] = (w[k] ?? 0) + v));
    add(GOALS[goal!].w);
    likes.forEach((i) => add(LIKES[i].w));
    add(LEVELS[lvl!].w);
    const pref = LEVELS[lvl!].pref;
    return items
      .map((t) => ({ t, s: (w[t.category] ?? 0) + (t.level === pref ? 1 : 0) + Math.min(t.lessons, 20) / 40 }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 4);
  }, [ready, goal, likes, lvl, items]);

  const weeks = (n: number) => Math.max(1, Math.round((n * 1.5) / HOURS[hrs ?? 1]));
  const Opt = ({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) => (
    <button className={`btn${on ? " pri" : ""}`} style={{ justifyContent: "flex-start", textAlign: "left" }} onClick={onClick}>{on ? "✓ " : ""}{label}</button>
  );

  return (
    <div style={{ maxWidth: 860 }}>
      <div className="panel" style={{ marginBottom: 14 }}>
        <h3 style={{ marginTop: 0 }}>1. Asosiy maqsadingiz nima?</h3>
        <div className="grid2">{GOALS.map((g, i) => <Opt key={i} on={goal === i} label={g.label} onClick={() => setGoal(i)} />)}</div>
      </div>
      <div className="panel" style={{ marginBottom: 14 }}>
        <h3 style={{ marginTop: 0 }}>2. Sizga nima ko&apos;proq yoqadi? <span className="small">(bir nechtasini tanlang)</span></h3>
        <div className="grid2">{LIKES.map((g, i) => <Opt key={i} on={likes.includes(i)} label={g.label} onClick={() => setLikes((l) => (l.includes(i) ? l.filter((x) => x !== i) : [...l, i]))} />)}</div>
      </div>
      <div className="panel" style={{ marginBottom: 14 }}>
        <h3 style={{ marginTop: 0 }}>3. Kompyuterni qanchalik bilasiz?</h3>
        <div className="grid2">{LEVELS.map((g, i) => <Opt key={i} on={lvl === i} label={g.label} onClick={() => setLvl(i)} />)}</div>
      </div>
      <div className="panel" style={{ marginBottom: 20 }}>
        <h3 style={{ marginTop: 0 }}>4. O&apos;qishga qancha vaqt ajrata olasiz?</h3>
        <div className="grid2">{HOURS_L.map((g, i) => <Opt key={i} on={hrs === i} label={g} onClick={() => setHrs(i)} />)}</div>
      </div>

      {!ready && <p className="small">Barcha savollarga javob bering — tavsiya shu yerda chiqadi.</p>}
      {ready && (
        <div>
          <h2>Sizga mos yo&apos;nalishlar</h2>
          {lvl === 0 && <div className="msg">Avval <b>kompyuter savodxonligi</b>dan boshlashni tavsiya qilamiz: qolgan barcha yo&apos;nalishlar shunga tayanadi.</div>}
          {result.length === 0 && <p>Hozircha mos yo&apos;nalish topilmadi — <Link href="/yonalish">katalogni ko&apos;ring</Link>.</p>}
          {result.map(({ t }, i) => (
            <Link key={t.slug} href={t.kind === "builtin" ? t.href : `/yonalish/${t.slug}`} className="card" style={{ display: "block", marginBottom: 12 }}>
              <span className="emoji">{t.emoji}</span>
              <h3 style={{ marginTop: 8 }}>{i + 1}. {t.title}</h3>
              {t.summary && <p>{t.summary}</p>}
              <span className="small">{t.category} · {t.lessons} ta dars · sizning sur&apos;atingizda taxminan {weeks(t.lessons)} hafta</span>
            </Link>
          ))}
          {aiOn && (
            <button
              className="btn"
              onClick={() =>
                askAi({
                  text:
                    `Menga o'qish yo'nalishini tanlashda yordam ber. Maqsadim: ${GOALS[goal!].label}. Qiziqishlarim: ${likes.map((i) => LIKES[i].label).join(", ")}. ` +
                    `Darajam: ${LEVELS[lvl!].label}. Vaqtim: ${HOURS_L[hrs!]}. Platformadagi yo'nalishlar: ${items.map((t) => t.title).join("; ")}. ` +
                    `Qaysi 2–3 tasi menga mos, nima uchun va qaysi tartibda o'rganishni qisqa tushuntir.`,
                })
              }
            >
              🤖 AI ustozdan batafsil maslahat olish
            </button>
          )}
        </div>
      )}
    </div>
  );
}
