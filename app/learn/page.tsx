"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useMe, type Me } from "@/lib/progress/account";
import { refreshUnlocks, useUnlocks, type Unlocks } from "@/lib/content/catalog/unlocks";
import { lessonSections } from "@/lib/content/lessons/lessons";
import { dayKey, type Progress } from "@/lib/progress/progressMerge";
import StudentDashboard from "@/features/learn/StudentDashboard";

/** Faqat lokal ishlab chiqish uchun: /learn?demo=1 — namunaviy ma'lumot bilan dashboard (serverda o'chiq) */
function demoData(): { me: Me; u: Unlocks; p: Progress } {
  const all = lessonSections.flatMap((s) => s.lessons.map((l) => l.href));
  const done = all.filter((_, i) => i % 3 !== 2).slice(0, Math.round(all.length * 0.35));
  const days: Record<string, number> = {};
  for (let i = 0; i < 100; i++) {
    const d = new Date(Date.now() - i * 86400000);
    if (i < 5 || Math.sin(i * 1.7) > 0.1) days[dayKey(d)] = 1 + Math.round(Math.abs(Math.sin(i * 2.3)) * 6);
  }
  days[dayKey()] = 2;
  return {
    me: { id: "demo", name: "Nurillo Kimsanboyev", approved: true, plan: "self", paid_until: null, group: null },
    u: { all: false, keys: all.slice(0, Math.round(all.length * 0.6)), done, paid: false, locked: [] },
    p: { visited: done, quiz: { a: { best: 9, total: 10 }, b: { best: 10, total: 10 } }, typing: { t1: { stars: 3, wpm: 42, acc: 97 } }, scores: { jump: 713, mole: 202, strike: 1871, "build:pc": 3 }, days, mastery: Object.fromEntries(done.map((h, i) => { const t = 60 + ((i * 17) % 41); const a = 55 + ((i * 23) % 46); return [h, { t, a, p: Math.round((t + a) / 2), lv: t >= 80 ? "hard" : t >= 50 ? "mid" : "easy", at: "" }]; })) },
  };
}

export default function LearnPage() {
  const me = useMe();
  const u = useUnlocks();
  const [demo, setDemo] = useState<ReturnType<typeof demoData> | null>(null);
  useEffect(() => {
    refreshUnlocks(true);
    if (process.env.NODE_ENV !== "production" && new URLSearchParams(location.search).get("demo")) setDemo(demoData());
  }, []);

  if (demo) return <StudentDashboard me={demo.me} u={demo.u} demo={demo.p} />;
  if (me === undefined || !u)
    return (
      <div className="ld ld-skel" aria-busy="true">
        <div className="sk h" /><div className="sk c" /><div className="sk r" />
      </div>
    );
  if (!me)
    return (
      <div className="panel" style={{ maxWidth: 620, margin: "30px auto", textAlign: "center" }}>
        <div style={{ fontSize: "3rem" }}>🎓</div>
        <h1>Mening sahifam</h1>
        <p>Natijalaringiz, streak va yutuqlaringizni ko&apos;rish uchun tizimga kiring.</p>
        <Link href="/login?next=/learn" className="btn pri">Kirish</Link>
      </div>
    );
  return <StudentDashboard me={me} u={u} />;
}
