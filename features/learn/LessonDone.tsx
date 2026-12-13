"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { api } from "@/lib/progress/account";
import { setUnlocks, useUnlocks } from "@/lib/content/catalog/unlocks";
import { keyOf, whereIs } from "@/lib/content/catalog/selfPath";
import { askAi } from "@/features/ai/AiChat";

/** Mustaqil o'quvchi uchun dars oxirida: "Darsni tugatdim" (server vaqtni tekshiradi) va keyingi dars. */
export default function LessonDone() {
  const path = usePathname();
  const u = useUnlocks();
  const key = keyOf(path);
  const [st, setSt] = useState<{ key: string; done: boolean; left: number } | null>(null);
  const [left, setLeft] = useState(0);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const self = u?.who === "self";
  const open = !!key && !!u?.keys.includes(key);

  useEffect(() => {
    setSt(null);
    setErr("");
    if (!self || !key || !open) return;
    let alive = true;
    api<{ self: boolean; key: string; done: boolean; left: number }>(`/api/learn/complete?key=${encodeURIComponent(key)}`).then((r) => {
      if (!alive || !r.ok || !r.data.self) return;
      setSt({ key, done: r.data.done, left: r.data.left });
      setLeft(r.data.left);
    });
    return () => {
      alive = false;
    };
  }, [self, key, open]);

  useEffect(() => {
    if (left <= 0) return;
    const t = setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000);
    return () => clearInterval(t);
  }, [left > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!self || !key || !open || !st || st.key !== key) return null;
  const w = whereIs(key);
  const next = w?.next;
  const nextOpen = next && u?.keys.includes(next.href);

  const finish = async () => {
    setBusy(true);
    setErr("");
    const r = await api("/api/learn/complete", { key });
    setBusy(false);
    if (!r.ok) {
      setErr(r.data.error ?? "Xatolik");
      return;
    }
    setUnlocks(r.data);
    setSt({ key, done: true, left: 0 });
  };

  return (
    <div className="donebar">
      {st.done ? (
        <>
          <span style={{ fontSize: "1.6rem" }}>✅</span>
          <div style={{ flex: 1, minWidth: 200 }}>
            <b>Zo'r, bu dars ortda qoldi!</b>
            <div className="small">{next ? (nextOpen ? "Keyingi dars ochildi." : "Keyingi dars obuna bilan ochiladi.") : "Butun bo'limni tugatdingiz. Barakalla!"}</div>
          </div>
          {next && nextOpen && <Link href={next.href} className="btn pri">{next.title} →</Link>}
          {next && !nextOpen && <Link href="/subscribe" className="btn pri">Obuna bo'lish</Link>}
          {!next && <Link href="/learn" className="btn pri">Mening yo'lim</Link>}
        </>
      ) : (
        <>
          <span style={{ fontSize: "1.6rem" }}>📖</span>
          <div style={{ flex: 1, minWidth: 220 }}>
            <b>Darsni o'qib bo'ldingizmi?</b>
            <div className="small">
              Tugatsangiz {next ? <>keyingi dars <b>«{next.title}»</b> ochiladi</> : "bo'lim yakunlanadi"}. Biror joyi tushunarsiz bo'lsa, AI ustozdan so'rang.
            </div>
            {err && <div className="msg err" style={{ marginTop: 8 }}>{err}</div>}
          </div>
          <button className="btn" onClick={() => askAi({ text: "Shu darsdan menga 3 ta savol berib, bilimimni tekshir. Javoblarimni baholab ber." })}>🤖 Bilimimni tekshir</button>
          <button className="btn pri" disabled={busy || left > 0} onClick={finish}>
            {left > 0 ? `✓ Darsni tugatdim (${left} s)` : busy ? "…" : "✓ Darsni tugatdim"}
          </button>
        </>
      )}
    </div>
  );
}
