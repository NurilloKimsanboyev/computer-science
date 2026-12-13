"use client";
import { useEffect, useState } from "react";
import Kbd from "./Kbd";
import type { OfficeApp, Tool } from "@/lib/content/lessons/office";

export default function Ribbon({ app, tab, tool, onPick }: { app: OfficeApp; tab?: string; tool?: string; onPick?: (t: Tool) => void }) {
  const idx = (name?: string) => Math.max(0, app.tabs.findIndex((t) => t.name === name));
  const [active, setActive] = useState(idx(tab));
  const [sel, setSel] = useState<Tool | null>(null);

  useEffect(() => {
    if (tab) setActive(idx(tab));
    setSel(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, tool]);

  const cur = app.tabs[active];
  const hlTool = tool ? app.tabs.flatMap((t) => t.groups.flatMap((g) => g.tools)).find((t) => t.n === tool) : null;
  const info = sel ?? (tool && tab === cur.name ? hlTool : null);

  return (
    <div className="ribbon" style={{ ["--rc" as string]: app.color }}>
      <div className="rtitle" style={{ background: app.color }}>
        <span>
          {app.emoji} {app.title}
        </span>
        <span>— ▢ ✕</span>
      </div>
      <div className="rtabs">
        {app.tabs.map((t, n) => (
          <button key={t.name} data-tab={t.name} className={`rtab${n === active ? " on" : ""}`} onClick={() => { setActive(n); setSel(null); }}>
            {t.name}
          </button>
        ))}
      </div>
      <div className="rgroups">
        {cur.groups.map((g) => (
          <div className="rgroup" key={g.name}>
            <div className="rtools">
              {g.tools.map((t) => (
                <button
                  key={t.n}
                  data-tool={t.n}
                  className={`rtool${sel?.n === t.n ? " sel" : ""}${tool === t.n && tab === cur.name ? " hl" : ""}`}
                  onClick={() => { setSel(t); onPick?.(t); }}
                >
                  <i>{t.i}</i>
                  {t.n}
                </button>
              ))}
            </div>
            <div className="rgname">{g.name}</div>
          </div>
        ))}
      </div>
      <div className="rinfo">
        {info ? (
          <>
            <b>{info.n}</b> — {info.d} {info.k && <Kbd keys={info.k} />}
          </>
        ) : (
          <span style={{ color: "var(--muted)" }}>Biror tugmani bosing — nima qilishini ko'rasiz.</span>
        )}
      </div>
    </div>
  );
}
