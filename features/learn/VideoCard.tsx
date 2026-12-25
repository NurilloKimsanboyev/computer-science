"use client";
import { useState } from "react";
import Markdownish from "@/features/ai/Markdownish";

/** Izohdagi "1:12 Mavzu nomi" qatorlari — videoning bo'limlari */
const CHAPTER = /^\s*(?:(\d+):)?(\d{1,2}):(\d{2})\s*[-–—.]?\s+(.+)$/;

type Chapter = { at: number; time: string; name: string };

function split(body: string) {
  const chapters: Chapter[] = [];
  const text: string[] = [];
  for (const line of body.split("\n")) {
    const m = CHAPTER.exec(line);
    if (m) chapters.push({ at: Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3]), time: `${m[1] ? m[1] + ":" : ""}${m[2]}:${m[3]}`, name: m[4].trim() });
    else text.push(line);
  }
  return { chapters, text: text.join("\n").trim() };
}

export default function VideoCard({ title, body, embed, youtube, by }: { title: string; body: string; embed: string; youtube: boolean; by: string }) {
  const { chapters, text } = split(body);
  const [go, setGo] = useState<{ i: number; n: number } | null>(null);
  const src = go ? `${embed.split("?")[0]}?start=${chapters[go.i].at}&autoplay=1` : embed;

  return (
    <article className="lvid">
      <div className="vid">
        <iframe key={go?.n ?? 0} src={src} title={title} loading={go ? "eager" : "lazy"} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      </div>
      <div className="lvid-side">
        <span className="lvid-tag">▶ Video dars</span>
        <h2>{title}</h2>
        {text && <div className="lvid-text"><Markdownish text={text} /></div>}
        {chapters.length > 0 && (
          <ol className="lvid-ch">
            {chapters.map((c, i) => (
              <li key={i}>
                {youtube ? (
                  <button type="button" className={go?.i === i ? "on" : undefined} onClick={() => setGo((g) => ({ i, n: (g?.n ?? 0) + 1 }))}>
                    <time>{c.time}</time>
                    <span>{c.name}</span>
                  </button>
                ) : (
                  <div>
                    <time>{c.time}</time>
                    <span>{c.name}</span>
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
        <div className="lvid-by">by {by}</div>
      </div>
    </article>
  );
}
