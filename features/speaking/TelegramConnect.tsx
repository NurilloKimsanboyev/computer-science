"use client";
// O'quvchi hisobi UniBilim Telegram botiga ulanganmi; ulash havolasi va ulanganini kutish.
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/speaking/client/util";

type St = { enabled: boolean; linked: boolean; bot: string | null };

export default function TelegramConnect({ compact, onLinked }: { compact?: boolean; onLinked?: () => void }) {
  const [st, setSt] = useState<St | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [err, setErr] = useState("");
  const linkedRef = useRef(false);

  const load = useCallback(async () => {
    try {
      const s = await api<St>("/api/speaking/telegram");
      setSt(s);
      if (s.linked && !linkedRef.current) {
        linkedRef.current = true;
        setWaiting(false);
        onLinked?.();
      }
    } catch {
      /* */
    }
  }, [onLinked]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!waiting) return;
    let n = 0;
    const id = setInterval(() => {
      if (++n > 60) return setWaiting(false);
      void load();
    }, 3000);
    const vis = () => document.visibilityState === "visible" && void load();
    document.addEventListener("visibilitychange", vis);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [waiting, load]);

  const connect = async () => {
    setErr("");
    // havolani darhol ochish uchun oynani oldindan ochamiz (brauzer bloklamasin)
    const w = window.open("about:blank", "_blank");
    try {
      const r = await api<{ link: string }>("/api/speaking/telegram", { method: "POST" });
      if (w) w.location.href = r.link;
      else location.href = r.link;
      setWaiting(true);
    } catch (e) {
      w?.close();
      setErr((e as Error).message);
    }
  };

  if (!st || !st.enabled) return null;
  if (st.linked) {
    return (
      <div className="tgcard">
        <span className="chip ok">Telegram ulangan</span>
        {!compact && <span className="note">Natija, audio yozuvlar va namunaviy javoblar Telegram’ga yuboriladi.</span>}
      </div>
    );
  }
  return (
    <div className="tgcard">
      <div className="stack" style={{ gap: 4 }}>
        <b>Natijalarni Telegram’da oling</b>
        <span className="note">Botni ochib “Start” tugmasini bosing — har testdan keyin audio, ball va namunaviy javoblar yuboriladi.</span>
      </div>
      <div className="row">
        <button className="primary" onClick={() => void connect()}>
          Telegram’ga ulash
        </button>
        {waiting && (
          <span className="row note">
            <span className="spin" /> Ulanish kutilmoqda…
          </span>
        )}
        {err && <span className="err">{err}</span>}
      </div>
    </div>
  );
}
