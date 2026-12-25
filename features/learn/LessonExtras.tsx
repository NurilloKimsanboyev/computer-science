"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { api } from "@/lib/progress/account";
import { contentKeys } from "@/lib/content/catalog/contentTargets";
import { fmtDate } from "@/lib/utils/format";
import Markdownish from "@/features/ai/Markdownish";

type Item = { id: string; kind: "video" | "note" | "link"; title: string; body: string; url: string; embed: string | null; author_name: string; created_at: string };

/** Bu bo'limlarning dars sahifalarida video yuqorida turadi (LessonVideo) — pastda takrorlanmaydi */
const VIDEO_ON_TOP = /^\/(hardware|install|office|windows|internet|security|files|networks|programming|ai)\/[^/]+$/;

/** Dars/bo'lim sahifasi pastida: ustozlar qo'shgan izohlar va havolalar; bo'lim sahifalarida videolar ham ("by F.I.Sh."). */
export default function LessonExtras() {
  const path = usePathname();
  const [items, setItems] = useState<Item[]>([]);
  const key = path.replace(/\/+$/, "") || "/";

  useEffect(() => {
    setItems([]);
    if (!contentKeys.has(key)) return;
    let alive = true;
    api<{ items: Item[] }>(`/api/content?key=${encodeURIComponent(key)}`).then((r) => {
      if (alive && r.ok) setItems(r.data.items);
    });
    return () => {
      alive = false;
    };
  }, [key]);

  if (!items.length) return null;
  const videos = VIDEO_ON_TOP.test(key) ? [] : items.filter((i) => i.kind === "video" && i.embed);
  const rest = items.filter((i) => i.kind !== "video");
  if (!videos.length && !rest.length) return null;
  const by = (i: Item) => <div className="by">by {i.author_name} · {fmtDate(i.created_at)}</div>;

  return (
    <div className="extras">
      {videos.length > 0 && (
        <>
          <h2>Video darslar</h2>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))" }}>
            {videos.map((v) => (
              <div key={v.id} className="item">
                <div className="vid">
                  <iframe src={v.embed!} title={v.title} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
                </div>
                <b style={{ display: "block", marginTop: 8 }}>{v.title}</b>
                {v.body && <div className="small" style={{ marginTop: 4 }}><Markdownish text={v.body} /></div>}
                {by(v)}
              </div>
            ))}
          </div>
        </>
      )}
      {rest.length > 0 && (
        <>
          <h2>Ustoz qo'shimchalari</h2>
          {rest.map((i) => (
            <div key={i.id} className="note item">
              <b>{i.kind === "link" ? "🔗 " : "📝 "}{i.kind === "link" ? <a href={i.url} target="_blank" rel="noreferrer noopener">{i.title || i.url}</a> : i.title || "Izoh"}</b>
              {i.body && <div style={{ marginTop: 6 }}><Markdownish text={i.body} /></div>}
              {by(i)}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
