"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import Blocks from "./Blocks";
import Quiz from "./Quiz";
import AiPractice from "./AiPractice";
import GrammarViz from "./GrammarViz";
import Drills from "./Drills";
import { XpBar, useCombo } from "./Fx";
import { DRILLS } from "@/lib/english/grammar/drills";
import { XP, gain, confetti, sfx } from "@/lib/english/game";
import Md from "@/components/sat/Md";
import { useEn } from "@/lib/english/client";
import { grammarLeft, today } from "@/lib/english/progress";
import { GRAMMAR, grammarById } from "@/lib/english/plan";
import { MAX_GRAMMAR_PER_DAY } from "@/lib/english/types";

const PASS = 80;

export default function GrammarLesson({ id }: { id: string }) {
  const u = grammarById(id)!;
  const { p, update, who } = useEn();
  const st = p.grammar[id];
  const [phase, setPhase] = useState<"learn" | "quiz" | "drill" | "result">("learn");
  const { combo, hit } = useCombo(update);
  const drills = DRILLS[id] ?? [];
  const [qres, setQres] = useState({ c: 0, n: 0 });
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const all = useMemo(() => GRAMMAR.flatMap((l) => l.units), []);
  const idx = all.findIndex((x) => x.id === id);
  const next = all[idx + 1];
  const left = grammarLeft(p);
  const blocked = !st?.done && left.max <= 0;

  // test tugadi → gap yasash mashqlari (bo'lsa) → umumiy natija
  const afterQuiz = (c: number, n: number) => {
    if (drills.length) { setQres({ c, n }); setPhase("drill"); }
    else finish(c, n);
  };
  const finish = (c: number, n: number) => {
    const s = Math.round((100 * c) / n);
    if (s >= PASS) { confetti(); sfx("win"); }
    setScore(s);
    setPhase("result");
    update((x) => {
      const cur = x.grammar[id];
      const newlyDone = s >= PASS && !cur?.done;
      x.grammar[id] = { best: Math.max(cur?.best ?? 0, s), first: cur?.first ?? s, tries: (cur?.tries ?? 0) + 1, done: !!cur?.done || s >= PASS, at: today() };
      if (newlyDone) {
        const d = today();
        const log = x.days[d] ?? { words: 0, reviews: 0, grammar: 0 };
        x.days[d] = { ...log, grammar: log.grammar + 1 };
        return gain(x, XP.grammarDone + (s === 100 ? XP.perfect : 0));
      }
      return x;
    });
  };

  return (
    <div className="el">
      <div className="crumbs"><Link href="/english">Ingliz tili</Link> / <Link href="/english#grammatika">Grammatika</Link> / {u.level}</div>
      <XpBar p={p} compact />
      <h1 data-no-translit>{u.title}</h1>
      <p className="el-en" data-no-translit>{u.en}</p>
      <div className="el-meta"><span className="chip">{u.level}</span><span>⏱ ~{u.minutes} daqiqa</span><span>🎯 O&apos;tish: {PASS}%</span>{st?.done && <span className="ok">✓ O&apos;zlashtirilgan · {st.best}%</span>}</div>

      {phase === "learn" && (
        <>
          <div className="el-goal" data-no-translit><b>Maqsad:</b> <Md text={u.goal} /></div>
          <GrammarViz id={id} />
          <Blocks blocks={u.blocks} />
          {blocked ? (
            <div className="msg">Bugun {MAX_GRAMMAR_PER_DAY} ta yangi grammatika mavzusi o&apos;zlashtirildi — bu kunlik chegara. Yangi mavzuni yaxshi eslab qolish uchun ertaga davom eting; bugun so&apos;zlarni takrorlang yoki o&apos;tilgan mavzular testini topshiring.</div>
          ) : (
            <div className="el-act">
              {!st?.done && left.goal <= 0 && <p className="small">Bugungi maqsadingiz bajarildi. Davom etsangiz ham bo&apos;ladi (kuniga ko&apos;pi bilan {MAX_GRAMMAR_PER_DAY} ta mavzu).</p>}
              <button className="btn pri big" onClick={() => { setRound((r) => r + 1); setPhase("quiz"); }}>Mashqlarga o&apos;tish ({u.quiz.length} ta test{drills.length ? ` + ${drills.length} ta gap yasash` : ""}) →</button>
            </div>
          )}
        </>
      )}

      {phase === "quiz" && <Quiz key={round} qs={u.quiz} title="1-qadam: test" onDone={afterQuiz} onAnswer={(_i, ok) => hit(ok)} combo={combo} />}
      {phase === "drill" && <Drills key={round} unit={id} list={drills} who={who} hit={hit} combo={combo} onDone={(c, n) => finish(qres.c + c, qres.n + n)} />}

      {phase === "result" && (
        <div className={`el-res ${score >= PASS ? "ok" : "no"}`}>
          <div className="el-res-n">{score}%</div>
          <h2>{score >= PASS ? "Mavzu o'zlashtirildi ✓" : "Yana bir marta ko'rib chiqamiz"}</h2>
          <p>{score >= PASS ? "Keyingi mavzuga o'ting yoki pastdagi AI suhbat mashqida erkin gap tuzib ko'ring." : `O'tish uchun ${PASS}% kerak. Qoidalarni va «Tipik xato» blokini qayta o'qing, keyin mashqlarni yana bajaring.`}</p>
          <div className="el-act">
            <button className="btn" onClick={() => { setPhase("learn"); window.scrollTo({ top: 0 }); }}>Qoidalarni qayta o&apos;qish</button>
            <button className="btn" onClick={() => { setRound((r) => r + 1); setPhase("quiz"); }}>Mashqlarni qayta bajarish</button>
            {next && score >= PASS && <Link className="btn pri" href={`/english/grammar/${next.id}`}>Keyingi: {next.title} →</Link>}
          </div>
        </div>
      )}

      <details className="ew-ai">
        <summary>🤖 Qo&apos;shimcha: AI bilan erkin suhbat mashqi</summary>
        <AiPractice kind="grammar" unit={id} who={who} title={u.en} />
      </details>
    </div>
  );
}
