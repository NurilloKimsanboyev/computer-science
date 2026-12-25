"use client";
import { useRef, useState } from "react";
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

/** YouTube pleyeri: to'xtatganda faqat shu kanal videolari taklif qilinsin (rel=0) */
function ytSrc(embed: string, at?: number) {
  const u = new URL(embed);
  u.searchParams.set("rel", "0");
  if (at !== undefined) {
    u.searchParams.set("start", String(at));
    u.searchParams.set("autoplay", "1");
  }
  return u.toString();
}

type Props = {
  title: string;
  body: string;
  embed: string;
  youtube: boolean;
  /** Saytning o'zidagi fayl bo'lsa — YouTube o'rniga shu o'ynaydi */
  local: { src: string; poster: string } | null;
  by: string;
};

export default function VideoCard({ title, body, embed, youtube, local, by }: Props) {
  const { chapters, text } = split(body);
  const player = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(-1);
  const [go, setGo] = useState<{ at: number; n: number } | null>(null);

  const jump = (i: number) => {
    setOn(i);
    const v = player.current;
    if (v) {
      v.currentTime = chapters[i].at;
      void v.play().catch(() => {});
    } else setGo((g) => ({ at: chapters[i].at, n: (g?.n ?? 0) + 1 }));
  };
  /** O'z pleyerimizda: qaysi mavzu ketayotgani ro'yxatda belgilanib boradi */
  const track = () => {
    const t = player.current?.currentTime ?? 0;
    let i = -1;
    chapters.forEach((c, n) => { if (t >= c.at) i = n; });
    setOn(i);
  };

  return (
    <article className="lvid">
      <div className="vid">
        {local ? (
          <video ref={player} src={local.src} poster={local.poster} controls playsInline preload="none" controlsList="nodownload" aria-label={title} onTimeUpdate={track} />
        ) : (
          <iframe key={go?.n ?? 0} src={youtube ? ytSrc(embed, go?.at) : embed} title={title} loading={go ? "eager" : "lazy"} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        )}
      </div>
      <div className="lvid-side">
        <span className="lvid-tag">▶ Video dars</span>
        <h2>{title}</h2>
        {text && <div className="lvid-text"><Markdownish text={text} /></div>}
        {chapters.length > 0 && (
          <ol className="lvid-ch">
            {chapters.map((c, i) => (
              <li key={i}>
                {local || youtube ? (
                  <button type="button" className={on === i ? "on" : undefined} aria-current={on === i || undefined} onClick={() => jump(i)}>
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
