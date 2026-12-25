import Link from "next/link";
import { ReactNode } from "react";
import { NetVisual } from "@/features/learn/visuals/NetVisuals";
import QuizCta from "./QuizCta";
import LessonVideo from "./LessonVideo";
import type { Lesson } from "@/lib/content/lessons/topics";
import AnimInfo from "@/features/learn/blocks/AnimInfo";
import { infographicFor } from "@/lib/content/lessons/infographics";

export default function LessonPage({
  lesson,
  list,
  base,
  baseLabel,
  quizId,
  children,
  visual,
}: {
  lesson: Lesson;
  list: Lesson[];
  base: string;
  baseLabel: string;
  quizId: string;
  children?: ReactNode;
  /** Chap tomondagi rasm o'rniga boshqa narsa; null — rasmsiz (bitta ustun) */
  visual?: ReactNode | null;
}) {
  const i = list.findIndex((x) => x.slug === lesson.slug);
  const prev = list[i - 1];
  const next = list[i + 1];
  const anim = infographicFor(`${base}/${lesson.slug}`);
  return (
    <div>
      <div className="crumbs">
        <Link href="/">Asosiy sahifa</Link> / <Link href={base}>{baseLabel}</Link> / {lesson.title}
      </div>
      <h1>
        {lesson.emoji} {lesson.title}
      </h1>
      <p style={{ color: "var(--a)", fontWeight: 600 }}>{lesson.tagline}</p>

      <LessonVideo k={`${base}/${lesson.slug}`} />

      <div className={visual === null ? "" : "cols"}>
        {visual === undefined ? <NetVisual slug={lesson.slug} title={lesson.title} /> : visual}
        <div className="panel">
          <h3>Bu nima?</h3>
          <p>{lesson.what}</p>
          <h3>Qanday ishlaydi?</h3>
          <ol className="bullets" style={{ color: "var(--text)" }}>
            {lesson.how.map((s, n) => (
              <li key={n}>{s}</li>
            ))}
          </ol>
        </div>
      </div>

      {anim && <AnimInfo spec={anim} />}

      {children}

      <h2>Asosiy tushunchalar</h2>
      <ul className="partlist">
        {lesson.parts.map((p) => (
          <li key={p.name}>
            <b>{p.name}</b>
            <span>{p.desc}</span>
          </li>
        ))}
      </ul>

      <h2>Muhim ma'lumotlar</h2>
      <div className="specs">
        {lesson.specs.map((s) => (
          <div className="spec" key={s.k}>
            <small>{s.k}</small>
            <b>{s.v}</b>
          </div>
        ))}
      </div>

      <h2>Qiziqarli faktlar va maslahatlar</h2>
      {lesson.facts.map((f, n) => (
        <div className="note" key={n}>
          <b>📌 Bilasizmi?</b>
          {f}
        </div>
      ))}
      {lesson.tips.map((t, n) => (
        <div className="note warn" key={n}>
          <b>💡 Maslahat</b>
          {t}
        </div>
      ))}
      {lesson.warns?.map((t, n) => (
        <div className="note bad" key={n}>
          <b>⚠️ Diqqat</b>
          {t}
        </div>
      ))}

      <QuizCta id={quizId} />

      <div className="pager">
        {prev ? <Link className="btn" href={`${base}/${prev.slug}`}>← {prev.title}</Link> : <span />}
        {next ? <Link className="btn pri" href={`${base}/${next.slug}`}>{next.title} →</Link> : <span />}
      </div>
    </div>
  );
}
