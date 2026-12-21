"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { api, Me } from "@/lib/progress/account";
import Markdownish from "./Markdownish";

type Msg = { role: "user" | "assistant"; content: string; err?: boolean };
export type AskDetail = { text: string; code?: string };

/** Istalgan joydan AI ustozga savol yuborish (masalan kod maydonidan). */
export const askAi = (d: AskDetail) => window.dispatchEvent(new CustomEvent<AskDetail>("kn-ai", { detail: d }));

const QUICK = ["Shu darsni oddiy qilib tushuntir", "Menga 3 ta savol berib bilimimni tekshir", "Hayotdan misol keltir"];

export default function AiChat({ me }: { me: Me | null | undefined }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState<{ enabled: boolean; left: number | null; limit: number | null; reason?: string; tier?: string; tierLabel?: string; tokLeft?: number; tokLimit?: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const stop = useRef<AbortController | null>(null);
  const store = me ? `kn-ai:${me.id}` : "kn-ai:admin";

  useEffect(() => {
    try {
      const v = sessionStorage.getItem(store);
      setMsgs(v ? JSON.parse(v) : []);
    } catch {
      setMsgs([]);
    }
  }, [store]);
  // Oqim davomida har bo'lakda saqlamaymiz — javob tugagach bir marta
  useEffect(() => {
    if (busy) return;
    try {
      sessionStorage.setItem(store, JSON.stringify(msgs.slice(-30)));
    } catch {}
  }, [msgs, store, busy]);
  // Foydalanuvchi yuqoriga chiqib o'qiyotgan bo'lsa, pastga tortib yubormaymiz
  useEffect(() => {
    const el = box.current;
    if (el && el.scrollHeight - el.scrollTop - el.clientHeight < 140) el.scrollTop = el.scrollHeight;
  }, [msgs]);

  const loadInfo = useCallback(async () => {
    const r = await api("/api/ai/chat");
    if (r.ok) setInfo(r.data as any);
  }, []);
  useEffect(() => {
    loadInfo();
  }, [loadInfo, me?.id, me?.paid_until]);

  const send = useCallback(
    async (t: string, code?: string) => {
      const q = t.trim();
      if (!q || busy || info?.enabled === false) return;
      const shown = code ? `${q}\n\n\`\`\`\n${code.slice(0, 1500)}${code.length > 1500 ? "\n…" : ""}\n\`\`\`` : q;
      const history = [...msgs.filter((m) => !m.err), { role: "user" as const, content: q }];
      setMsgs((m) => [...m, { role: "user", content: shown }]);
      setText("");
      setBusy(true);
      const ctl = new AbortController();
      stop.current = ctl;
      const add = (m: Msg) => setMsgs((prev) => [...prev, m]);
      const last = (patch: (m: Msg) => Msg) => setMsgs((prev) => prev.map((m, i) => (i === prev.length - 1 ? patch(m) : m)));
      let acc = "";
      let painted = 0;
      // har bo'lakda emas, 50 ms da bir marta chizamiz — uzun javobda ham brauzer qotmaydi
      const paint = (force = false) => {
        if (!force && Date.now() - painted < 50) return;
        painted = Date.now();
        const v = acc;
        last((m) => (m.role === "assistant" ? { ...m, content: v } : m));
      };
      try {
        const r = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history.slice(-16).map(({ role, content }) => ({ role, content })), code, path, stream: true }),
          cache: "no-store",
          signal: ctl.signal,
        });
        // Oqim boshlanmagan xatolar (limit, ruxsat, AI o'chiq) — oddiy JSON
        if (!r.ok || !r.body) {
          const d = (await r.json().catch(() => ({}))) as { error?: string };
          add({ role: "assistant", content: d.error ?? "AI ustoz javob bera olmadi.", err: true });
          if (r.status === 429) loadInfo();
          return;
        }
        add({ role: "assistant", content: "" });
        const reader = r.body.getReader();
        const dec = new TextDecoder();
        let buf = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          for (let i = buf.indexOf("\n"); i >= 0; i = buf.indexOf("\n")) {
            const line = buf.slice(0, i).trim();
            buf = buf.slice(i + 1);
            if (!line) continue;
            let ev: { t?: string; done?: { left: number | null; tokLeft?: number }; err?: string };
            try {
              ev = JSON.parse(line);
            } catch {
              continue;
            }
            if (typeof ev.t === "string") {
              acc += ev.t;
              paint();
            } else if (ev.done) {
              const d = ev.done;
              paint(true);
              setInfo((x) => (x ? { ...x, left: d.left, tokLeft: d.tokLeft ?? x.tokLeft } : x));
            } else if (ev.err) {
              acc = acc ? `${acc}\n\n${ev.err}` : ev.err;
              paint(true);
              last((m) => ({ ...m, err: true }));
            }
          }
        }
        paint(true);
        if (!acc) last((m) => ({ ...m, content: "Javob kelmadi. Qayta urinib ko'ring.", err: true }));
      } catch (e) {
        if ((e as Error)?.name === "AbortError") {
          paint(true);
          last((m) => (m.role === "assistant" && !m.content ? { ...m, content: "To'xtatildi." } : m));
        }
        else add({ role: "assistant", content: "Internet aloqasi yo'q. Qayta urinib ko'ring.", err: true });
      } finally {
        stop.current = null;
        setBusy(false);
      }
    },
    [busy, msgs, path, loadInfo, info?.enabled],
  );

  useEffect(() => {
    const h = (e: Event) => {
      const d = (e as CustomEvent<AskDetail>).detail;
      setOpen(true);
      send(d.text, d.code);
    };
    window.addEventListener("kn-ai", h);
    return () => window.removeEventListener("kn-ai", h);
  }, [send]);

  // Tugma HAMMAGA ko'rinadi. Mehmon foydalanmoqchi bo'lsa — tizimga kirishga taklif qilinadi;
  // kirgandan keyin o'quvchining tarifi va limitiga qarab javob beradi. AI ishlamasa — panelda sababi yoziladi.
  if (!info) return null;
  const guest = !me && info.tier !== "admin";
  const off = !info.enabled;

  return (
    <>
      {!open && (
        <button className="ai-fab" onClick={() => { setOpen(true); if (off) loadInfo(); }} aria-label="AI ustoz">
          🤖 <span>AI ustoz</span>
        </button>
      )}
      {open && (
        <div className="ai-panel" role="dialog" aria-label="AI ustoz">
          <div className="ai-head">
            <b>🤖 AI ustoz</b>
            {info.tierLabel && <span className={`ai-tier t-${info.tier}`} title="Sizning AI rejimingiz">{info.tierLabel}</span>}
            <span className="small" title={info.tokLimit ? `Bugungi AI hajmi: ${Math.round(((info.tokLeft ?? 0) / info.tokLimit) * 100)}% qoldi` : undefined}>
              {info.left != null ? `bugun ${info.left}/${info.limit} savol` : info.tier === "admin" ? "ustoz · limitsiz" : ""}
            </span>
            <span style={{ flex: 1 }} />
            {msgs.length > 0 && <button className="iconbtn" title="Suhbatni tozalash" onClick={() => setMsgs([])}>🗑️</button>}
            <button className="iconbtn" onClick={() => setOpen(false)} aria-label="Yopish">✕</button>
          </div>
          <div className="ai-msgs" ref={box}>
            {off && guest && (
              <div className="small" style={{ padding: 6 }}>
                Salom! Men AI ustozman — darsni oddiy qilib tushuntiraman, kodingizni tekshiraman va bilimingizni sinab ko'ramiz.
                <div style={{ marginTop: 12 }}>
                  <Link className="btn pri" href={`/login?next=${encodeURIComponent(path || "/")}`}>Foydalanish uchun tizimga kiring →</Link>
                </div>
                <div style={{ marginTop: 8 }}>Kirgandan keyin tarifingizga qarab kunlik savollar soni beriladi.</div>
              </div>
            )}
            {off && !guest && (
              <div className="msg" style={{ margin: 6 }}>
                {info.reason || "AI ustoz hozircha ishlamayapti. Birozdan keyin qayta urinib ko'ring."}
              </div>
            )}
            {!off && msgs.length === 0 && (
              <div className="small" style={{ padding: 6 }}>
                Salom! Darsda tushunmagan joy bo'lsa, shu yerga yozing — oddiy qilib tushuntiraman. Kodingizni ham tekshirib beraman yoki bilimingizni birga sinab ko'ramiz.
                <div className="row" style={{ gap: 6, marginTop: 10 }}>
                  {QUICK.map((q) => <button key={q} className="btn" style={{ padding: "4px 10px", fontSize: ".8rem" }} onClick={() => send(q)}>{q}</button>)}
                </div>
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={`ai-msg ${m.role}${m.err ? " err" : ""}`}>
                {m.role === "assistant" ? <Markdownish text={m.content} /> : <Markdownish text={m.content} />}
              </div>
            ))}
            {busy && msgs[msgs.length - 1]?.role === "user" && <div className="ai-msg assistant"><span className="ai-dots">●●●</span></div>}
            {(info.left === 0 || info.tokLeft === 0) && info.tier !== "pro" && me?.plan === "self" && !busy && (
              <div className="small" style={{ padding: 6 }}>Ko'proq savol uchun <Link href="/subscribe">{info.tier === "free" ? "obuna bo'ling" : "maxsus kursga yoziling"}</Link>.</div>
            )}
          </div>
          <form className="ai-input" onSubmit={(e) => { e.preventDefault(); send(text); }}>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(text); } }}
              placeholder={guest ? "Avval tizimga kiring" : off ? "AI ustoz hozircha mavjud emas" : "Savolingizni yozing…"}
              disabled={off}
              rows={2}
              maxLength={2000}
            />
            {busy ? (
              <button type="button" className="btn" title="To'xtatish" aria-label="To'xtatish" onClick={() => stop.current?.abort()}>⏹</button>
            ) : (
              <button className="btn pri" disabled={off || !text.trim()} aria-label="Yuborish">➤</button>
            )}
          </form>
          <div className="small" style={{ padding: "0 12px 8px" }}>AI xato qilishi mumkin. Muhim narsalarni darsdan tekshiring.</div>
        </div>
      )}
    </>
  );
}
