"use client";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/progress/account";
import Markdownish from "./Markdownish";
import { toNewMixed } from "@/lib/i18n/translit";

/** Prompt laboratoriyasi: talaba prompt yozadi, AI bajaradi yoki promptni baholaydi. */
export default function PromptLab({ starter: raw, storeKey, task }: { starter: string; storeKey: string; task?: string }) {
  const key = `kn-lab:${storeKey}`;
  // kiritish maydonini alifbo o'girgich o'zgartirmaydi — tayyor namunani shu yerda yangi lotinga keltiramiz
  const starter = useMemo(() => toNewMixed(raw), [raw]);
  const [prompt, setPrompt] = useState(starter);
  const [out, setOut] = useState<{ kind: "lab" | "review"; text: string; err?: boolean } | null>(null);
  const [busy, setBusy] = useState<"" | "lab" | "review">("");
  const [left, setLeft] = useState<number | null>(null);
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const v = localStorage.getItem(key);
      if (v) setPrompt(v);
    } catch {}
    api<{ enabled: boolean; left: number | null }>("/api/ai/chat").then((r) => {
      setEnabled(r.ok && r.data.enabled);
      if (r.ok) setLeft(r.data.left);
    });
  }, [key]);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        if (prompt === starter) localStorage.removeItem(key);
        else localStorage.setItem(key, prompt);
      } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, [prompt, key, starter]);

  const run = async (mode: "lab" | "review") => {
    if (!prompt.trim()) return;
    setBusy(mode);
    const r = await api<{ reply: string; left: number | null }>("/api/ai/chat", { mode, messages: [{ role: "user", content: prompt }] });
    setBusy("");
    if (!r.ok) return setOut({ kind: mode, text: r.data.error ?? "Xatolik", err: true });
    setOut({ kind: mode, text: r.data.reply });
    if (r.data.left != null) setLeft(r.data.left);
  };

  return (
    <div className="pg">
      <div className="pg-bar">
        <b>🧪 Prompt laboratoriyasi</b>
        {left != null && <span className="small">bugun {left} ta so'rov qoldi</span>}
        <span style={{ flex: 1 }} />
        <button className="btn" onClick={() => { if (prompt === starter || window.confirm("Asl promptga qaytarilsinmi?")) { setPrompt(starter); setOut(null); } }}>↺ Asliga</button>
      </div>
      <div style={{ padding: 12 }}>
        {task && <p className="small" style={{ marginTop: 0 }}>✍️ <b>Vazifa:</b> {task}</p>}
        <textarea
          className="pg-code"
          style={{ minHeight: 150, borderRadius: 10, border: "1px solid var(--line)", whiteSpace: "pre-wrap" }}
          value={prompt}
          maxLength={4000}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run("lab"); } }}
          aria-label="Prompt"
        />
        <div className="row pl-act" style={{ marginTop: 10, gap: 8 }}>
          <button className="btn pri" disabled={!!busy || enabled === false} onClick={() => run("lab")}>{busy === "lab" ? "AI javob yozmoqda…" : "▶ AI ga yuborish"}</button>
          <button className="btn" disabled={!!busy || enabled === false} onClick={() => run("review")}>{busy === "review" ? "Baholanmoqda…" : "🧐 Promptimni baholash"}</button>
          <span className="small">{prompt.length} / 4000</span>
        </div>
        {enabled === false && <div className="msg" style={{ marginTop: 10 }}>AI hozircha ulanmagan. Promptni yozib mashq qilavering; ustoz AI ni yoqgach natijani ko'rasiz.</div>}
        {out && (
          <div className={`msg ${out.err ? "err" : ""}`} style={{ marginTop: 12, background: out.err ? undefined : "var(--panel2)" }}>
            <div className="small" style={{ marginBottom: 6 }}>{out.kind === "lab" ? "🤖 AI javobi" : "🧐 Promptingiz bahosi"}</div>
            <Markdownish text={out.text} />
          </div>
        )}
      </div>
    </div>
  );
}
