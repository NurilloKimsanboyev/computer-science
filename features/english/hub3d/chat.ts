"use client";
// AI ustoz bilan suhbat: /api/ai/chat (mode: "english") — sayt AI ustozi bilan bir xil kunlik limit.
import { useCallback, useEffect, useRef, useState } from "react";

export type CMsg = { role: "user" | "assistant"; content: string; err?: boolean };
export type AiInfo = { enabled: boolean; reason?: string; left: number | null; limit: number | null };

/** "> " bilan boshlangan qatorlar — ovoz chiqarib o'qiladigan inglizcha gaplar */
export const spoken = (t: string) => t.split("\n").filter((l) => /^\s*>\s?/.test(l)).map((l) => l.replace(/^\s*>\s?/, "").replace(/[*_`]/g, "").trim()).filter(Boolean);

export function useEnglishChat(extra: Record<string, unknown>, onDone?: (text: string) => void) {
  const [msgs, setMsgs] = useState<CMsg[]>([]);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState<AiInfo | null>(null);
  const ctl = useRef<AbortController | null>(null);
  const ref = useRef(msgs);
  ref.current = msgs;
  const ex = useRef(extra);
  ex.current = extra;
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    fetch("/api/ai/chat", { cache: "no-store" }).then((r) => r.json()).then((d) => setInfo({ enabled: !!d.enabled, reason: d.reason, left: d.left ?? null, limit: d.limit ?? null })).catch(() => {});
    return () => ctl.current?.abort();
  }, []);

  const send = useCallback(async (q: string) => {
    q = q.trim();
    if (!q || ctl.current) return;
    const c = new AbortController();
    ctl.current = c;
    setBusy(true);
    const hist = [...ref.current.filter((m) => !m.err), { role: "user" as const, content: q }];
    setMsgs((m) => [...m, { role: "user", content: q }]);
    const fail = (t: string) => setMsgs((m) => [...m, { role: "assistant", content: t, err: true }]);
    let acc = "";
    try {
      // suhbat ustozning gapi bilan boshlangan bo'lsa, server uni topic orqali biladi — birinchi xabar o'quvchiniki bo'ladi
      const r = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...ex.current, mode: "english", stream: true, messages: hist.slice(-14).map(({ role, content }) => ({ role, content })) }),
        signal: c.signal,
      });
      if (!r.ok || !r.body) {
        const d = await r.json().catch(() => ({}));
        return fail(d.error ?? "AI ustoz javob bera olmadi.");
      }
      setMsgs((m) => [...m, { role: "assistant", content: "" }]);
      const put = (err?: boolean) => { const v = acc; setMsgs((m) => m.map((x, i) => (i === m.length - 1 ? { ...x, content: v, err } : x))); };
      const rd = r.body.getReader(), dec = new TextDecoder();
      let buf = "", t0 = 0;
      for (;;) {
        const { done: end, value } = await rd.read();
        if (end) break;
        buf += dec.decode(value, { stream: true });
        for (let i = buf.indexOf("\n"); i >= 0; i = buf.indexOf("\n")) {
          const line = buf.slice(0, i).trim();
          buf = buf.slice(i + 1);
          if (!line) continue;
          let ev: { t?: string; done?: { left: number | null }; err?: string };
          try { ev = JSON.parse(line); } catch { continue; }
          if (typeof ev.t === "string") { acc += ev.t; if (Date.now() - t0 > 60) { t0 = Date.now(); put(); } }
          else if (ev.done) { const l = ev.done.left; setInfo((x) => (x ? { ...x, left: l } : x)); }
          else if (ev.err) { acc = acc ? `${acc}\n\n${ev.err}` : ev.err; put(true); return; }
        }
      }
      if (!acc) { acc = "Javob kelmadi. Qayta urinib ko'ring."; return put(true); }
      put();
      done.current?.(acc);
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") fail("Internet aloqasi yo'q. Qayta urinib ko'ring.");
    } finally {
      ctl.current = null;
      setBusy(false);
    }
  }, []);
  const reset = useCallback((first?: string) => { ctl.current?.abort(); setMsgs(first ? [{ role: "assistant", content: `> ${first}` }] : []); }, []);
  return { msgs, busy, info, send, reset };
}
