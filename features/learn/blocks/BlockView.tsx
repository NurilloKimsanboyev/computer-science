"use client";
import { useState } from "react";
import type { Block } from "@/lib/content/lessons/blocks";
import { parseVideo } from "@/lib/content/hardware/media";
import Markdownish, { inline } from "@/features/ai/Markdownish";
import Playground from "@/features/code/Playground";
import PromptLab from "@/features/ai/PromptLab";
import AnimInfo from "./AnimInfo";
import type { WidgetBlock } from "@/lib/content/lessons/lessonWidgets";
import LessonWidget from "./LessonWidget";

function QuizBlock({ b, n }: { b: Extract<Block, { t: "quiz" }>; n: number }) {
  const [pick, setPick] = useState<number | null>(null);
  const done = pick !== null;
  return (
    <div className="panel bq">
      <b>❓ {n}-savol. {inline(b.q, "q" + n)}</b>
      <div className="bq-opts">
        {b.options.map((o, i) => (
          <button
            key={i}
            className={`btn bq-opt${done && i === b.answer ? " right" : ""}${done && i === pick && i !== b.answer ? " wrong" : ""}`}
            disabled={done}
            onClick={() => setPick(i)}
          >
            {String.fromCharCode(65 + i)}) {inline(o, `o${n}-${i}`)}
            {done && i === b.answer ? " ✓" : ""}
          </button>
        ))}
      </div>
      {done && (
        <div className={`msg ${pick === b.answer ? "good" : "err"}`} style={{ marginTop: 10 }}>
          {pick === b.answer ? "To'g'ri! " : "Noto'g'ri. "}
          {b.why}
          <button className="btn" style={{ marginLeft: 10, padding: "2px 10px" }} onClick={() => setPick(null)}>Qayta</button>
        </div>
      )}
    </div>
  );
}

export default function BlockView({ blocks, storeKey }: { blocks: (Block | WidgetBlock)[]; storeKey: string }) {
  let qn = 0;
  let ri = -1; // saqlash kaliti uchun indeks: infografika bloklari hisobga olinmaydi (qo'shilsa saqlangan kod siljimaydi)
  return (
    <div className="blocks">
      {blocks.map((b, i) => {
        if (b.t === "widget") return <LessonWidget key={"w" + b.id + i} id={b.id} />;
        if (b.t !== "anim") ri++;
        switch (b.t) {
          case "text":
            return <div key={i} className="bt"><Markdownish text={b.md} /></div>;
          case "callout":
            return (
              <div key={i} className={`note${b.tone === "warn" ? " bad" : b.tone === "tip" ? " warn" : ""}`}>
                <b>{b.tone === "warn" ? "⚠️ Diqqat" : b.tone === "fact" ? "📌 Bilasizmi?" : "💡 Maslahat"}</b>
                <Markdownish text={b.md} />
              </div>
            );
          case "video": {
            const v = parseVideo(b.url);
            if (!v) return null;
            return (
              <figure key={i} className="bfig">
                <div className="vid"><iframe src={v.embed} title={b.caption ?? "Video"} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>
                {b.caption && <figcaption className="small">{b.caption}</figcaption>}
              </figure>
            );
          }
          case "image":
            return (
              <figure key={i} className="bfig">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.url} alt={b.caption ?? ""} loading="lazy" referrerPolicy="no-referrer" style={{ maxWidth: "100%", borderRadius: 12 }} />
                {b.caption && <figcaption className="small">{b.caption}</figcaption>}
              </figure>
            );
          case "quiz":
            qn++;
            return <QuizBlock key={i} b={b} n={qn} />;
          case "code":
            return <Playground key={i} mode={b.mode} starter={b.starter} storeKey={`${storeKey}:${ri}`} />;
          case "prompt":
            return <PromptLab key={i} starter={b.starter} task={b.task} storeKey={`${storeKey}:${ri}`} />;
          case "anim":
            return <AnimInfo key={i} spec={b} />;
          case "task":
            return (
              <div key={i} className="panel task">
                <h3 style={{ marginTop: 0 }}>Mustaqil mashq</h3>
                <Markdownish text={b.md} />
              </div>
            );
        }
      })}
    </div>
  );
}
