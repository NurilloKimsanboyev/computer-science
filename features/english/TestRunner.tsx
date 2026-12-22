"use client";
// Testlar: daraja aniqlash (placement), grammatika testi, o'rganilgan so'zlar testi
import Link from "next/link";
import { useEffect, useState } from "react";
import Quiz from "./Quiz";
import { useEn } from "@/lib/english/client";
import { levelFromScore } from "@/lib/english/progress";
import { allGrammar } from "@/lib/english/plan";
import { ALL_WORDS } from "@/lib/english/vocab";
import { enToUz, mixedQuestions, pick } from "@/lib/english/gen";
import type { GQ, Level } from "@/lib/english/types";

type Kind = "placement" | "grammar" | "vocab";
const TITLE: Record<Kind, string> = { placement: "Darajani aniqlash testi", grammar: "Grammatika testi", vocab: "O'rganilgan so'zlar testi" };

export default function TestRunner({ kind }: { kind: Kind }) {
  const { p, update, ready } = useEn();
  const [qs, setQs] = useState<GQ[] | null>(null);
  const [note, setNote] = useState("");
  const [res, setRes] = useState<{ c: number; n: number; level?: Level } | null>(null);

  useEffect(() => {
    if (!ready || qs) return;
    const units = allGrammar();
    if (kind === "placement") {
      // har grammatika mavzusidan 1 ta savol + turli darajadagi 12 ta so'z
      const g = units.map((u) => u.quiz[(u.id.charCodeAt(4) + u.quiz.length) % u.quiz.length]);
      const words = pick(ALL_WORDS, 40).filter((_, i) => i % 3 === 0).slice(0, 12).map((w) => enToUz(w.key));
      setQs([...g, ...words]);
    } else if (kind === "grammar") {
      const done = units.filter((u) => p.grammar[u.id]?.done);
      const pool = (done.length ? done : units.filter((u) => u.level === "A1")).flatMap((u) => u.quiz);
      if (!done.length) setNote("Hali birorta mavzu o'zlashtirilmagan — test A1 mavzularidan tuzildi.");
      setQs(pick(pool, 20));
    } else {
      const learned = Object.keys(p.words);
      if (learned.length < 5) {
        setNote("Test uchun kamida 5 ta so'z o'rganilgan bo'lishi kerak.");
        setQs([]);
      } else setQs(mixedQuestions(learned, Math.min(20, learned.length)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const done = (c: number, n: number) => {
    const pct = Math.round((100 * c) / n);
    const level = kind === "placement" ? levelFromScore(pct) : undefined;
    setRes({ c, n, level });
    update((x) => {
      x.tests.push({ kind, at: new Date().toISOString(), score: c, of: n, level });
      if (level) x.level = level;
      return x;
    });
  };

  return (
    <div className="el">
      <div className="crumbs"><Link href="/english">Ingliz tili</Link> / Testlar</div>
      <h1>{TITLE[kind]}</h1>
      {kind === "placement" && !res && <p className="small">{allGrammar().length} ta grammatika va 12 ta so&apos;z savoli, osondan qiyinga. Bilmagan savolingizni taxmin qilmang — natija sizga mos boshlash nuqtasini ko&apos;rsatadi.</p>}
      {note && <div className="msg">{note}</div>}
      {!qs ? (
        <p className="muted">Yuklanmoqda…</p>
      ) : res ? (
        <div className={`el-res ${res.c / res.n >= 0.8 ? "ok" : "no"}`}>
          <div className="el-res-n">{Math.round((100 * res.c) / res.n)}%</div>
          <h2>{res.c} / {res.n} to&apos;g&apos;ri</h2>
          {res.level && (
            <p>
              {res.level === "A1" ? "Tavsiya: A1 grammatikadan va lug'atning 1-unitidan boshlang." : res.level === "A2" ? "Tavsiya: A1 ni tez takrorlab, A2 mavzulariga o'ting; lug'atda o'zingizga notanish unitlardan boshlang."  : res.level === "B1" ? "Tavsiya: A2 ni tez takrorlab, B1 grammatikasidan boshlang; lug'atda B1 unitlariga o'ting." : "Natijangiz yuqori — B1 ni tez takrorlab, B2 mavzulari va B2 lug'atiga o'ting."}
            </p>
          )}
          {kind === "vocab" && <p>Xato qilingan so&apos;zlar takrorlash orqali mustahkamlanadi.</p>}
          <div className="el-act"><Link className="btn pri" href="/english">Asosiy sahifaga</Link></div>
        </div>
      ) : qs.length ? (
        <Quiz qs={qs} title={TITLE[kind]} onDone={done} />
      ) : (
        <div className="el-act"><Link className="btn pri" href="/english#lugat">So&apos;z o&apos;rganishga o&apos;tish</Link></div>
      )}
    </div>
  );
}
