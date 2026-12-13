"use client";
// SAT® formatidagi imtihon simulyatori (UniBilim dizayni): modullar, taymer, "Mark for Review",
// savollar paneli, variantlarni chizib tashlash, kalkulyator, formulalar, tanaffus va adaptiv 2-modul.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import Question, { Passage } from "./Question";
import Calculator from "./Calculator";
import Reference from "./Reference";
import Md from "./Md";
import { isCorrect } from "@/lib/sat/q";
import { useSat } from "@/lib/sat/client";
import { DOMAIN_NAME, type Domain, type MockResult, type SatQuestion, type SatSection } from "@/lib/sat/types";

export type ExamPlan =
  | { mode: "full"; id: string; title: string; rw: { m1: SatQuestion[]; easy: SatQuestion[]; hard: SatQuestion[] }; math: { m1: SatQuestion[]; easy: SatQuestion[]; hard: SatQuestion[] }; rwMin: number; mathMin: number; breakMin: number; threshold: number }
  | { mode: "diag"; id: string; title: string; rw: SatQuestion[]; math: SatQuestion[]; rwMin: number; mathMin: number };

type Mod = { key: string; section: SatSection; n: 1 | 2; label: string; qs: SatQuestion[]; minutes: number; hard?: boolean };
type Val = number | string;
type Run = {
  v: 1;
  startedAt: number;
  mi: number; // joriy modul indeksi
  stage: "module" | "check" | "break" | "done";
  idx: number;
  endsAt: number; // joriy modul yoki tanaffus tugash vaqti
  route: { rw?: boolean; math?: boolean }; // true — qiyin 2-modul
  ans: Record<string, Val>;
  marked: string[];
  out: Record<string, number[]>;
  doneMods: string[];
};

const SEC_NAME: Record<SatSection, string> = { rw: "Reading and Writing", math: "Math" };

function modulesOf(plan: ExamPlan, route: Run["route"]): Mod[] {
  if (plan.mode === "diag")
    return [
      { key: "rw", section: "rw", n: 1, label: "Reading and Writing", qs: plan.rw, minutes: plan.rwMin },
      { key: "math", section: "math", n: 1, label: "Math", qs: plan.math, minutes: plan.mathMin },
    ];
  const rw2 = route.rw === undefined ? null : route.rw ? plan.rw.hard : plan.rw.easy;
  const m2 = route.math === undefined ? null : route.math ? plan.math.hard : plan.math.easy;
  return [
    { key: "rw1", section: "rw", n: 1, label: "Section 1, Module 1: Reading and Writing", qs: plan.rw.m1, minutes: plan.rwMin },
    { key: "rw2", section: "rw", n: 2, label: "Section 1, Module 2: Reading and Writing", qs: rw2 ?? plan.rw.easy, minutes: plan.rwMin, hard: route.rw },
    { key: "math1", section: "math", n: 1, label: "Section 2, Module 1: Math", qs: plan.math.m1, minutes: plan.mathMin },
    { key: "math2", section: "math", n: 2, label: "Section 2, Module 2: Math", qs: m2 ?? plan.math.easy, minutes: plan.mathMin, hard: route.math },
  ];
}

const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/* ───────── ball hisoblash ───────── */
function sectionScoreOf(c1: number, n1: number, c2: number, n2: number, hard: boolean | undefined, diag: boolean): number {
  if (diag) return Math.max(200, Math.min(800, Math.round((200 + 600 * (n1 ? c1 / n1 : 0)) / 10) * 10));
  const f1 = n1 ? c1 / n1 : 0, f2 = n2 ? c2 / n2 : 0;
  const raw = hard ? 400 + 400 * (0.45 * f1 + 0.55 * f2) : 200 + 420 * (0.5 * f1 + 0.5 * f2);
  return Math.max(200, Math.min(800, Math.round(raw / 10) * 10));
}

export default function ExamRunner({ plan }: { plan: ExamPlan }) {
  const KEY = `ub-sat-run-${plan.id}`;
  const { update } = useSat();
  const [run, setRun] = useState<Run | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [tool, setTool] = useState<"calc" | "ref" | null>(null);
  const [nav, setNav] = useState(false);
  const [hideTimer, setHideTimer] = useState(false);
  const [elim, setElim] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const saved = useRef(false);

  // davom ettirish (sahifa yangilansa)
  useEffect(() => {
    try {
      const r = JSON.parse(localStorage.getItem(KEY) || "null") as Run | null;
      if (r && r.v === 1 && Date.now() - r.startedAt < 6 * 3600_000) setRun(r);
    } catch {}
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      if (run && run.stage !== "done") localStorage.setItem(KEY, JSON.stringify(run));
      else localStorage.removeItem(KEY);
    } catch {}
  }, [run, loaded, KEY]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  const mods = useMemo(() => modulesOf(plan, run?.route ?? {}), [plan, run?.route]);
  const mod = run ? mods[run.mi] : null;

  // modul vaqti tugadi → avtomatik topshirish
  useEffect(() => {
    if (!run || run.stage === "done") return;
    if (now >= run.endsAt) {
      if (run.stage === "break") setRun({ ...run, stage: "module", idx: 0, endsAt: Date.now() + mods[run.mi].minutes * 60_000 });
      else finishModule();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);

  // imtihon davomida sahifadan chiqishda ogohlantirish
  useEffect(() => {
    if (!run || run.stage === "done") return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [run]);

  const start = () => {
    saved.current = false;
    setRun({ v: 1, startedAt: Date.now(), mi: 0, stage: "module", idx: 0, endsAt: Date.now() + mods[0].minutes * 60_000, route: {}, ans: {}, marked: [], out: {}, doneMods: [] });
  };

  function finishModule() {
    setConfirmEnd(false);
    setNav(false);
    setTool(null);
    setRun((r) => {
      if (!r) return r;
      const m = modulesOf(plan, r.route)[r.mi];
      const route = { ...r.route };
      if (plan.mode === "full" && m.n === 1) {
        const c = m.qs.filter((q) => isCorrect(q, r.ans[q.id])).length;
        route[m.section] = c / m.qs.length >= plan.threshold;
      }
      const doneMods = [...r.doneMods, m.key];
      const next = r.mi + 1;
      const all = modulesOf(plan, route);
      if (next >= all.length) return { ...r, route, doneMods, stage: "done" };
      // Reading and Writing'dan keyin 10 daqiqalik tanaffus
      if (plan.mode === "full" && m.key === "rw2") return { ...r, route, doneMods, mi: next, idx: 0, stage: "break", endsAt: Date.now() + plan.breakMin * 60_000 };
      return { ...r, route, doneMods, mi: next, idx: 0, stage: "module", endsAt: Date.now() + all[next].minutes * 60_000 };
    });
  }

  /* ───────── natija ───────── */
  const result = useMemo(() => {
    if (!run || run.stage !== "done") return null;
    const ms = modulesOf(plan, run.route);
    const per = ms.map((m) => ({ m, c: m.qs.filter((q) => isCorrect(q, run.ans[q.id])).length, n: m.qs.length }));
    const sec = (s: SatSection) => {
      const p = per.filter((x) => x.m.section === s);
      const [a, b] = [p[0], p[1]];
      return sectionScoreOf(a?.c ?? 0, a?.n ?? 0, b?.c ?? 0, b?.n ?? 0, b?.m.hard, plan.mode === "diag");
    };
    const byDomain: Record<string, [number, number]> = {};
    for (const x of per)
      for (const q of x.m.qs) {
        const d = (byDomain[q.domain] ??= [0, 0]);
        d[1]++;
        if (isCorrect(q, run.ans[q.id])) d[0]++;
      }
    const rw = sec("rw"), math = sec("math");
    const r: MockResult = {
      id: `${plan.id}-${run.startedAt}`,
      at: new Date().toISOString(),
      rw, math, total: rw + math,
      correct: per.reduce((n, x) => n + x.c, 0),
      of: per.reduce((n, x) => n + x.n, 0),
      byDomain,
      kind: plan.mode === "diag" ? "diag" : "full",
    };
    return { r, per };
  }, [run, plan]);

  useEffect(() => {
    if (!result || saved.current) return;
    saved.current = true;
    update((p) => {
      if (result.r.kind === "diag") p.diag = result.r;
      else p.mocks = [...p.mocks.filter((m) => m.id !== result.r.id), result.r];
      return p;
    });
  }, [result, update]);

  if (!loaded) return <div className="ex-load">Yuklanmoqda…</div>;

  /* ───────── kirish ───────── */
  if (!run) return <Intro plan={plan} mods={mods} onStart={start} />;

  if (run.stage === "done" && result) return <Results plan={plan} run={run} result={result} onRetry={() => { localStorage.removeItem(KEY); setRun(null); }} />;

  /* ───────── tanaffus ───────── */
  if (run.stage === "break")
    return (
      <div className="ex-break">
        <div className="ex-break-card">
          <span className="ex-break-ic">☕</span>
          <h2>Tanaffus</h2>
          <div className="ex-break-t">{mmss(run.endsAt - now)}</div>
          <p>Reading and Writing bo&apos;limi tugadi. Endi Math bo&apos;limi (2 × 22 savol, har biri 35 daqiqa). Haqiqiy imtihonda ham shu yerda 10 daqiqalik tanaffus bo&apos;ladi — suv iching, ko&apos;zingizga dam bering.</p>
          <button className="btn pri big" onClick={() => setRun({ ...run, stage: "module", idx: 0, endsAt: Date.now() + mods[run.mi].minutes * 60_000 })}>Tanaffusni tugatib, davom etish →</button>
        </div>
      </div>
    );

  if (!mod) return null;
  const q = mod.qs[run.idx];
  const left = run.endsAt - now;
  const set = (v: Val) => setRun({ ...run, ans: { ...run.ans, [q.id]: v } });
  const toggleMark = () => setRun({ ...run, marked: run.marked.includes(q.id) ? run.marked.filter((x) => x !== q.id) : [...run.marked, q.id] });
  const toggleOut = (i: number) => {
    const cur = run.out[q.id] ?? [];
    const nextOut = cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i];
    const ans = { ...run.ans };
    if (ans[q.id] === i && !cur.includes(i)) delete ans[q.id];
    setRun({ ...run, out: { ...run.out, [q.id]: nextOut }, ans });
  };
  const go = (i: number) => {
    setNav(false);
    setRun({ ...run, idx: i, stage: "module" });
  };
  const answered = (x: SatQuestion) => run.ans[x.id] !== undefined && run.ans[x.id] !== "";

  const grid = (
    <div className="ex-grid">
      {mod.qs.map((x, i) => (
        <button key={x.id} className={`ex-gq${answered(x) ? " ans" : ""}${run.marked.includes(x.id) ? " mk" : ""}${i === run.idx && run.stage === "module" ? " cur" : ""}`} onClick={() => go(i)}>
          {i + 1}
        </button>
      ))}
    </div>
  );
  const legend = (
    <div className="ex-legend">
      <span><i className="cur" /> Joriy</span>
      <span><i /> Javobsiz</span>
      <span><i className="ans" /> Javob berilgan</span>
      <span><i className="mk" /> Belgilangan</span>
    </div>
  );

  return (
    <div className={`ex ex-${mod.section}`}>
      <header className="ex-top">
        <div className="ex-top-l">
          <b>{mod.label}</b>
          <span className="ex-dir">{plan.title}</span>
        </div>
        <div className={`ex-timer${left < 5 * 60_000 ? " warn" : ""}`}>
          {hideTimer ? <span className="ex-hidden">⏱</span> : <span>{mmss(left)}</span>}
          <button type="button" onClick={() => setHideTimer((h) => !h)}>{hideTimer ? "Ko'rsatish" : "Yashirish"}</button>
        </div>
        <div className="ex-top-r">
          {mod.section === "math" && (
            <>
              <button type="button" className={tool === "calc" ? "on" : ""} onClick={() => setTool(tool === "calc" ? null : "calc")}>🖩 Kalkulyator</button>
              <button type="button" className={tool === "ref" ? "on" : ""} onClick={() => setTool(tool === "ref" ? null : "ref")}>📐 Formulalar</button>
            </>
          )}
        </div>
      </header>
      {left < 5 * 60_000 && left > 4 * 60_000 + 50_000 && <div className="ex-toast">Modul tugashiga 5 daqiqa qoldi</div>}

      {run.stage === "check" ? (
        <main className="ex-check">
          <h2>Javoblaringizni tekshiring</h2>
          <p>Savol raqamini bosib, unga qaytishingiz mumkin. Hamma savolga javob berish foydali — noto&apos;g&apos;ri javob uchun ball ayirilmaydi.</p>
          {legend}
          {grid}
          <div className="ex-check-sum">
            Javob berilgan: <b>{mod.qs.filter(answered).length}</b> / {mod.qs.length}
            {run.marked.length > 0 && <> · Belgilangan: <b>{mod.qs.filter((x) => run.marked.includes(x.id)).length}</b></>}
          </div>
        </main>
      ) : (
        <main className={`ex-body${q.passage ? " split" : ""}`}>
          {q.passage && (
            <section className="ex-pass">
              <Passage text={q.passage} />
            </section>
          )}
          <section className="ex-q">
            <div className="ex-qbar">
              <span className="ex-qn">{run.idx + 1}</span>
              <button type="button" className={`ex-mark${run.marked.includes(q.id) ? " on" : ""}`} onClick={toggleMark}>
                {run.marked.includes(q.id) ? "🔖" : "🏷"} Mark for Review
              </button>
              {q.type === "mcq" && (
                <button type="button" className={`ex-elim${elim ? " on" : ""}`} onClick={() => setElim((e) => !e)} title="Variantlarni chizib tashlash">
                  <s>ABC</s>
                </button>
              )}
            </div>
            <Question q={q} value={run.ans[q.id]} onChange={set} out={run.out[q.id]} onOut={toggleOut} eliminator={elim} noPassage />
          </section>
        </main>
      )}

      <footer className="ex-bot">
        <div className="ex-bot-l">{plan.mode === "diag" ? "Diagnostika" : "Sinov imtihoni"}</div>
        <div className="ex-bot-c">
          <button type="button" className="ex-navbtn" onClick={() => setNav((n) => !n)}>
            {run.stage === "check" ? "Tekshirish sahifasi" : `${run.idx + 1}-savol / ${mod.qs.length}`} <span>{nav ? "▾" : "▴"}</span>
          </button>
          {nav && (
            <div className="ex-pop">
              <div className="ex-pop-h"><b>{mod.label}</b><button onClick={() => setNav(false)}>×</button></div>
              {legend}
              {grid}
              <button className="btn" onClick={() => { setNav(false); setRun({ ...run, stage: "check" }); }}>Tekshirish sahifasiga o&apos;tish</button>
            </div>
          )}
        </div>
        <div className="ex-bot-r">
          {run.stage === "check" ? (
            <>
              <button className="btn" onClick={() => setRun({ ...run, stage: "module", idx: mod.qs.length - 1 })}>← Orqaga</button>
              <button className="btn pri" onClick={() => setConfirmEnd(true)}>{run.mi === mods.length - 1 ? "Imtihonni yakunlash" : "Keyingi modul →"}</button>
            </>
          ) : (
            <>
              {run.idx > 0 && <button className="btn" onClick={() => go(run.idx - 1)}>← Orqaga</button>}
              <button className="btn pri" onClick={() => (run.idx < mod.qs.length - 1 ? go(run.idx + 1) : setRun({ ...run, stage: "check" }))}>Keyingi →</button>
            </>
          )}
        </div>
      </footer>

      {tool === "calc" && <Calculator onClose={() => setTool(null)} />}
      {tool === "ref" && <Reference onClose={() => setTool(null)} />}
      {confirmEnd && (
        <div className="ex-modal" role="dialog">
          <div className="ex-modal-c">
            <h3>{run.mi === mods.length - 1 ? "Imtihonni yakunlaysizmi?" : "Modulni topshirasizmi?"}</h3>
            <p>Topshirgandan keyin bu moduldagi javoblarni o&apos;zgartirib bo&apos;lmaydi.{mod.qs.some((x) => !answered(x)) && <> <b>{mod.qs.filter((x) => !answered(x)).length} ta savol javobsiz.</b></>}</p>
            <div className="row" style={{ gap: 8, justifyContent: "flex-end" }}>
              <button className="btn" onClick={() => setConfirmEnd(false)}>Bekor qilish</button>
              <button className="btn pri" onClick={finishModule}>Ha, topshirish</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────── kirish ekrani ───────── */
function Intro({ plan, mods, onStart }: { plan: ExamPlan; mods: Mod[]; onStart: () => void }) {
  const full = plan.mode === "full";
  const total = full ? plan.rwMin * 2 + plan.mathMin * 2 + plan.breakMin : plan.rwMin + plan.mathMin;
  const count = full ? plan.rw.m1.length * 2 + plan.math.m1.length * 2 : plan.rw.length + plan.math.length;
  return (
    <div className="ex-intro">
      <div className="crumbs"><Link href="/sat">SAT®ga tayyorlov</Link> / {plan.title}</div>
      <h1>{plan.title}</h1>
      <p className="lead">
        {full
          ? "Haqiqiy raqamli imtihon formatida: 4 modul, rasmiy vaqtlar, adaptiv 2-modul va 10 daqiqalik tanaffus. Natijada taxminiy ball (400–1600) va har bir savol bo'yicha o'zbekcha tushuntirish."
          : "Darajangizni aniqlash uchun qisqa test. Natijaga qarab qaysi moduldan boshlashingiz va sizga mos reja ko'rsatiladi."}
      </p>
      <div className="ex-intro-grid">
        <div className="card"><b>{count}</b><span>savol</span></div>
        <div className="card"><b>{Math.floor(total / 60) ? `${Math.floor(total / 60)} s ${total % 60} daq` : `${total} daq`}</b><span>umumiy vaqt</span></div>
        <div className="card"><b>{mods.length}</b><span>modul</span></div>
      </div>
      <ol className="ex-steps">
        {mods.map((m) => (
          <li key={m.key}>
            <b>{m.section === "rw" ? "Reading and Writing" : "Math"}{full ? ` · ${m.n}-modul` : ""}</b>
            <span>{m.qs.length} savol · {m.minutes} daqiqa{full && m.n === 2 ? " · 1-modul natijasiga qarab osonroq yoki qiyinroq" : ""}</span>
          </li>
        ))}
      </ol>
      <div className="note">
        <Md text={"**Qoidalar:** har modul uchun alohida vaqt; vaqt tugasa modul avtomatik topshiriladi. Modul ichida savollar orasida erkin yurish, **Mark for Review** bilan belgilash va variantlarni chizib tashlash mumkin. Math bo'limida kalkulyator va formulalar varag'i bor. Noto'g'ri javob uchun ball ayirilmaydi — hamma savolga javob bering. Sahifa yangilansa, imtihon to'xtagan joyidan davom etadi (taymer to'xtamaydi)."} />
      </div>
      <button className="btn pri big" onClick={onStart}>Boshlash →</button>
    </div>
  );
}

/* ───────── natijalar ───────── */
function Results({ plan, run, result, onRetry }: { plan: ExamPlan; run: Run; result: { r: MockResult; per: { m: Mod; c: number; n: number }[] }; onRetry: () => void }) {
  const [tab, setTab] = useState(0);
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const { r, per } = result;
  const diag = plan.mode === "diag";
  const weak = Object.entries(r.byDomain)
    .map(([d, [c, t]]) => ({ d: d as Domain, c, t, f: t ? c / t : 0 }))
    .sort((a, b) => a.f - b.f);
  const placement = (f: number) => (f < 0.35 ? 0 : f < 0.6 ? 1 : f < 0.85 ? 2 : 3);
  const cur = per[tab];
  return (
    <div className="ex-res">
      <div className="crumbs"><Link href="/sat">SAT®ga tayyorlov</Link> / {plan.title} / Natija</div>
      <h1>{diag ? "Diagnostika natijasi" : "Imtihon natijasi"}</h1>
      <div className="ex-score">
        <div className="ex-total"><span>Taxminiy umumiy ball</span><b>{r.total}</b><small>400–1600</small></div>
        <div className="ex-sec"><span>Reading and Writing</span><b>{r.rw}</b><small>200–800</small></div>
        <div className="ex-sec"><span>Math</span><b>{r.math}</b><small>200–800</small></div>
        <div className="ex-sec"><span>To&apos;g&apos;ri javoblar</span><b>{r.correct}<em>/{r.of}</em></b><small>{Math.round((100 * r.correct) / Math.max(1, r.of))}%</small></div>
      </div>
      <p className="small muted">Ball — taxminiy. Rasmiy shkala imtihon tashkilotchisi tomonidan har bir test uchun alohida hisoblanadi va e&apos;lon qilinmaydi; bu yerda modul yo&apos;nalishi va to&apos;g&apos;ri javoblar ulushi asosida baholanadi.</p>
      {!diag && (
        <div className="ex-route">
          {per.filter((x) => x.m.n === 2).map((x) => (
            <span key={x.m.key} className={`chip ${x.m.hard ? "hard" : ""}`}>{SEC_NAME[x.m.section]} · 2-modul: {x.m.hard ? "qiyinroq yo'nalish" : "osonroq yo'nalish"}</span>
          ))}
        </div>
      )}

      <section className="card ex-dom">
        <h2>Sohalar bo&apos;yicha</h2>
        {weak.map((w) => (
          <div key={w.d} className="ex-dom-row">
            <span>{DOMAIN_NAME[w.d].uz} <small>{DOMAIN_NAME[w.d].en}</small></span>
            <div className="ex-bar"><i style={{ width: `${Math.round(w.f * 100)}%` }} className={w.f < 0.5 ? "lo" : w.f < 0.8 ? "mid" : "hi"} /></div>
            <b>{w.c}/{w.t}</b>
          </div>
        ))}
        {diag ? (
          <div className="note">
            <Md text={(["math", "rw"] as SatSection[]).map((s) => {
              const p = per.find((x) => x.m.section === s)!;
              const lv = placement(p.c / p.n);
              const name = s === "math" ? "Matematika" : "Reading and Writing";
              return `**${name}:** ${p.c}/${p.n} → ${lv === 0 ? "0-darajadan (asoslardan) boshlang" : lv === 1 ? "1-darajadan boshlang; 0-daraja darslarini tez ko'rib chiqing" : lv === 2 ? "2-darajadan boshlang; zaif sohalarni takrorlang" : "yuqori daraja — to'g'ridan-to'g'ri sinov imtihonlari va qiyin mavzular"}.`;
            }).join("\n\n")} />
          </div>
        ) : (
          weak[0] && weak[0].f < 0.8 && (
            <div className="note"><Md text={`Eng ko'p e'tibor talab qiladigan soha: **${DOMAIN_NAME[weak[0].d].uz}** (${weak[0].c}/${weak[0].t}). Reja sahifasida shu sohaning darslarini takrorlang.`} /></div>
          )
        )}
      </section>

      <section className="card ex-review">
        <div className="ex-review-h">
          <h2>Savollar tahlili</h2>
          <label className="row" style={{ gap: 6 }}><input type="checkbox" checked={onlyWrong} onChange={(e) => setOnlyWrong(e.target.checked)} /> Faqat xatolar</label>
        </div>
        <div className="ex-tabs">
          {per.map((x, i) => (
            <button key={x.m.key} className={i === tab ? "on" : ""} onClick={() => { setTab(i); setOpen(null); }}>
              {diag ? x.m.label : `${x.m.section === "rw" ? "R&W" : "Math"} ${x.m.n}`} <small>{x.c}/{x.n}</small>
            </button>
          ))}
        </div>
        <div className="ex-rlist">
          {cur.m.qs.map((q, i) => {
            const ok = isCorrect(q, run.ans[q.id]);
            if (onlyWrong && ok) return null;
            const isOpen = open === q.id;
            return (
              <div key={q.id} className={`ex-ritem ${ok ? "ok" : "no"}`}>
                <button className="ex-rhead" onClick={() => setOpen(isOpen ? null : q.id)}>
                  <span className="ex-rn">{i + 1}</span>
                  <span className="ex-rs">{ok ? "✓" : run.ans[q.id] === undefined || run.ans[q.id] === "" ? "—" : "✗"}</span>
                  <span className="ex-rd">{DOMAIN_NAME[q.domain].uz} · <i>{q.skill}</i></span>
                  <span className="ex-rdiff">{"●".repeat(q.diff)}{"○".repeat(3 - q.diff)}</span>
                  <span>{isOpen ? "▾" : "▸"}</span>
                </button>
                {isOpen && <div className="ex-rbody"><Question q={q} value={run.ans[q.id]} reveal /></div>}
              </div>
            );
          })}
        </div>
      </section>

      <div className="row" style={{ gap: 10, marginTop: 16 }}>
        <Link href="/sat" className="btn pri">Rejaga qaytish</Link>
        <button className="btn" onClick={onRetry}>Qaytadan topshirish</button>
      </div>
    </div>
  );
}
