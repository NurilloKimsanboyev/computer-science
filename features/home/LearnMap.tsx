"use client";
// O'rganish yo'li xaritasi: har soha bo'yicha noldan kasbiy darajagacha bosqichlar.
// Progress brauzerdan olinadi (dars tekshiruvi foizlari, ingliz tili progressi) — kim qaysi bosqichda ekani ko'rinadi.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useProgress } from "@/lib/progress/progress";
import { avgPct, MASTERED_PCT } from "@/lib/progress/mastery";
import { GOAL_KEY } from "@/lib/content/catalog/goals";
import { cleanEn } from "@/lib/english/progress";
import { allGrammar } from "@/lib/english/plan";
import { VUNITS, wordKey } from "@/lib/english/vocab";
import type { EnProgress } from "@/lib/english/types";
import type { MapGoal, MapStep } from "@/lib/server/goals";
import { useMiniApp } from "@/lib/telegram/miniapp";

const LEVEL_ORDER = ["Boshlang'ich", "Kundalik ish", "O'rta", "Kasbiy daraja", "Kasbiy"];

function enPct(p: EnProgress | null, key?: string): number {
  if (!p || !key) return 0;
  if (key === "a1" || key === "a2") {
    const lv = key === "a1" ? "A1" : "A2";
    const units = allGrammar().filter((u) => u.level === lv);
    return units.length ? Math.round((units.filter((u) => p.grammar[u.id]?.done).length / units.length) * 100) : 0;
  }
  const lv = key === "w1" ? "A1" : "A2";
  const keys = VUNITS.filter((u) => u.level === lv).flatMap((u) => u.words.map(wordKey));
  return keys.length ? Math.round((keys.filter((k) => p.words[k]).length / keys.length) * 100) : 0;
}

export default function LearnMap({ goals: all }: { goals: MapGoal[] }) {
  const mini = useMiniApp(); // Mini App'da Typing yo'q: bosqich ham, raqami ham qolmasin
  const goals = useMemo(() => (mini ? all.map((g) => ({ ...g, steps: g.steps.filter((s) => !s.href.startsWith("/typing")) })) : all), [all, mini]);
  const progress = useProgress();
  const [sel, setSel] = useState(goals[0]?.id ?? "");
  const [en, setEn] = useState<EnProgress | null>(null);
  useEffect(() => {
    try {
      const g = localStorage.getItem(GOAL_KEY);
      if (g && goals.some((x) => x.id === g)) setSel(g);
      const raw = localStorage.getItem("ub-english");
      if (raw) setEn(cleanEn(JSON.parse(raw)));
    } catch {}
  }, [goals]);
  const goal = goals.find((g) => g.id === sel) ?? goals[0];

  const pcts = useMemo(() => (goal ? goal.steps.map((s: MapStep) => (s.en ? enPct(en, s.en) : s.hrefs.length ? avgPct(progress, s.hrefs) : 0)) : []), [goal, progress, en]);
  if (!goal) return null;
  const started = pcts.some((x) => x > 0);
  // «Siz shu yerdasiz»: birinchi tugallanmagan bosqich (hech narsa boshlanmagan bo'lsa — birinchisi)
  const here = Math.max(0, pcts.findIndex((x) => x < MASTERED_PCT));
  const levels = [...new Set(goal.steps.map((s) => s.level))].sort((a, b) => LEVEL_ORDER.indexOf(a) - LEVEL_ORDER.indexOf(b));

  return (
    <section className="uh-sec lm" id="yol">
      <div className="uh-head">
        <div>
          <h2>O&apos;rganish yo&apos;li xaritasi</h2>
          <p>Noldan kasbiy darajagacha — har bir sohada qaysi tartibda o&apos;rganish kerakligi va siz hozir qayerdasiz</p>
        </div>
      </div>
      <div className="lm-tabs" role="tablist">
        {goals.map((g) => (
          <button key={g.id} type="button" role="tab" aria-selected={g.id === goal.id} className={`lm-tab${g.id === goal.id ? " on" : ""}`} style={{ ["--gc" as string]: g.color }} onClick={() => setSel(g.id)}>{g.title}</button>
        ))}
      </div>

      <div className="lm-map" style={{ ["--gc" as string]: goal.color }}>
        <div className="lm-levels" aria-hidden>
          {levels.map((l, i) => <span key={l}><b>{i + 1}</b>{l}</span>)}
        </div>
        <ol className="lm-road">
          {goal.steps.map((s, i) => {
            const pct = pcts[i];
            const done = pct >= MASTERED_PCT;
            const isHere = i === here;
            return (
              <li key={s.href + s.title} className={`lm-node${done ? " done" : ""}${isHere ? " here" : ""}`} style={{ animationDelay: `${i * 60}ms` }}>
                {isHere && <span className="lm-pin">{started ? "📍 Siz shu yerdasiz" : "🚩 Shu yerdan boshlang"}</span>}
                <Link href={s.href} className="lm-card">
                  <span className="lm-dot">
                    <svg viewBox="0 0 36 36" aria-hidden><circle cx="18" cy="18" r="15.5" className="bg" /><circle cx="18" cy="18" r="15.5" className="fg" strokeDasharray={`${pct} 100`} pathLength={100} /></svg>
                    <span>{done ? "✓" : s.emoji}</span>
                  </span>
                  <span className="lm-txt">
                    <small>{i + 1}-qadam · {s.level}</small>
                    <b>{s.title}</b>
                    {s.sub && <span className="lm-sub">{s.sub}</span>}
                    <span className="lm-meta">{s.lessons ? `${s.lessons} dars` : ""}{pct > 0 ? `${s.lessons ? " · " : ""}o'zlashtirildi ${pct}%` : ""}</span>
                  </span>
                </Link>
              </li>
            );
          })}
          <li className="lm-node lm-goal"><span className="lm-flag">🏆</span><span className="lm-gt"><b>Maqsadga yetdingiz</b><small className="lm-sub">{goal.title}</small></span></li>
        </ol>
      </div>
    </section>
  );
}
