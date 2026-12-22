"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { GOAL_KEY, type GoalCard } from "@/lib/content/catalog/goals";
import GoalIcon from "./GoalIcon";
import { useMiniApp } from "@/lib/telegram/miniapp";

export const saveGoal = (id: string) => {
  try {
    localStorage.setItem(GOAL_KEY, id);
  } catch {
    /* e'tiborsiz */
  }
};
export const readGoal = () => {
  try {
    return localStorage.getItem(GOAL_KEY);
  } catch {
    return null;
  }
};

const meta = (g: GoalCard) =>
  g.courses > 0 ? `${g.courses} ta kurs${g.lessons ? ` · ${g.lessons} dars` : ""}` : g.note ?? "";

/** Bosh sahifa: "Nimani o'rganmoqchisiz?" — maqsad kartalari. Tanlangan maqsad eslab qolinadi. */
export default function GoalPicker({ goals: all, typingLessons = 0 }: { goals: GoalCard[]; typingLessons?: number }) {
  const mini = useMiniApp();
  // Mini App'da Typing yo'q: «Kompyuterni noldan» kartasida soni va tavsifi ham shunga mos
  const goals = mini && typingLessons ? all.map((g) => (g.id === "computer" ? { ...g, sub: g.sub.replace("tez yozish va ", "").replace("fayllar, ", "fayllar va "), courses: g.courses - 1, lessons: g.lessons - typingLessons } : g)) : all;
  const [mine, setMine] = useState<string | null>(null);
  useEffect(() => setMine(readGoal()), []);
  const chosen = goals.find((g) => g.id === mine);
  return (
    <section className="uh-sec gp" id="maqsad">
      <div className="uh-head">
        <div>
          <h2>Nimani o&apos;rganmoqchisiz?</h2>
          <p>Maqsadingizni tanlang — qayerdan boshlashni ko&apos;rsatamiz. Keyin istalgan yo&apos;nalishga o&apos;tishingiz mumkin.</p>
        </div>
        <Link href="/yonalish" className="btn">Barcha yo&apos;nalishlar →</Link>
      </div>

      {chosen && (
        <div className="gp-mine" style={{ ["--gc" as string]: chosen.color }}>
          <span className="gp-ic"><GoalIcon k={chosen.icon} size={18} /></span>
          <span>Siz tanlagan maqsad: <b>{chosen.title}</b></span>
          <Link href={chosen.href} className="btn pri">Davom etish →</Link>
          <button type="button" className="gp-x" onClick={() => { saveGoal(""); setMine(null); }}>Boshqasini tanlash</button>
        </div>
      )}

      <div className="gp-grid">
        {goals.map((g) => (
          <Link key={g.id} href={g.href} className={`gp-card${g.id === mine ? " on" : ""}`} style={{ ["--gc" as string]: g.color }} onClick={() => saveGoal(g.id)}>
            <span className="gp-ic"><GoalIcon k={g.icon} /></span>
            <b>{g.title}</b>
            <span className="gp-sub">{g.sub}</span>
            <span className="gp-foot">
              <span className="gp-meta">{meta(g)}</span>
              <span className="gp-go">{g.startTitle ? `Boshlash: ${g.startTitle}` : "Boshlash"} →</span>
            </span>
          </Link>
        ))}
        <Link href="/yonalish/tanlash" className="gp-card gp-help">
          <span className="gp-ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.6M12 17h.01" /></svg></span>
          <b>Bilmayman — maslahat kerak</b>
          <span className="gp-sub">4 ta oddiy savolga javob bering, sizga mos yo&apos;nalishlarni tavsiya qilamiz. 1 daqiqa.</span>
          <span className="gp-foot"><span className="gp-go">Savollarga javob berish →</span></span>
        </Link>
      </div>
    </section>
  );
}
