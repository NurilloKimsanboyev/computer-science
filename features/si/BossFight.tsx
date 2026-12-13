"use client";
import Link from "next/link";
import { useState } from "react";
import { planBoss } from "@/lib/si/engine";
import type { SiModule } from "@/lib/si/types";
import { updateSi, useSi } from "./useSi";
import SiQuiz, { type QuizResult } from "./SiQuiz";

const BOSS_ICON = ["🤖", "📊", "🧪", "🧠", "💬", "🛡️", "🚀"];

/** Modul boss-jangi: moduldagi barcha darslardan aralash savollar, 3 ta yurak. 70%+ — g'alaba. */
export default function BossFight({ mod, index }: { mod: SiModule; index: number }) {
  const { p } = useSi();
  const [qs, setQs] = useState(() => planBoss(mod));
  const [res, setRes] = useState<QuizResult | null>(null);
  const [run, setRun] = useState(0);
  const best = p.bosses[mod.id];
  const done = (r: QuizResult) => {
    const pct = Math.round((r.correct / r.total) * 100);
    setRes(r);
    updateSi((x) => {
      x.bosses[mod.id] = Math.max(x.bosses[mod.id] ?? 0, pct);
    });
  };
  const pct = res ? Math.round((res.correct / res.total) * 100) : 0;
  return (
    <div className="si-lesson" style={{ ["--mc" as string]: mod.color }}>
      <nav className="si-crumb"><Link href="/si">🤖 SI kursi</Link> <span>›</span> <span>Boss jangi</span></nav>
      <header className="si-lhead">
        <div className="si-lemoji">👾</div>
        <div>
          <div className="si-mute">{index + 1}-modul yakuni{best != null && ` · eng yaxshi natija ${best}%`}</div>
          <h1>Boss jangi: {mod.title}</h1>
          <p className="si-goal">Har to'g'ri javob bossga zarba beradi. 3 ta xato — o'yin tugaydi. G'alaba uchun <b>70%</b> kerak.</p>
        </div>
      </header>
      {!res ? (
        <SiQuiz key={run} qs={qs} onDone={done} boss={{ name: mod.title, icon: BOSS_ICON[index] ?? "👾" }} />
      ) : (
        <div className="si-result">
          <div className={`si-score ${res.bossWin ? "s-master" : "s-again"}`}>
            <div className="si-ring" style={{ ["--p" as string]: pct }}><span>{pct}%</span></div>
            <div>
              <h2>{res.bossWin ? "👑 G'alaba! Boss yengildi!" : "💥 Boss hali kuchli…"}</h2>
              <p>{res.correct}/{res.total} to'g'ri. {res.bossWin ? `+${pct} XP` : "Xato qilingan mavzularni takrorlab, qayta urinib ko'ring."}</p>
            </div>
          </div>
          <div className="si-cta">
            <button className="btn" onClick={() => { setQs(planBoss(mod)); setRes(null); setRun((r) => r + 1); }}>🔁 Qayta jang</button>
            <Link className="btn primary big" href="/si">Kurs xaritasiga →</Link>
          </div>
        </div>
      )}
    </div>
  );
}
