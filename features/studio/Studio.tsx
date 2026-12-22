"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import TelegramLogin from "@/features/auth/TelegramLogin";
import { api, refreshMe, useMe } from "@/lib/progress/account";
import {
  ACTIVE_STATUSES, STUDIO_EXT, STUDIO_LANGS, STUDIO_MAX_BYTES, STUDIO_MAX_FILES, STUDIO_MODES,
  type PublicJob, type StudioLimit, type StudioMode,
} from "@/lib/config/studio";

type State = {
  enabled: boolean; user?: boolean; reason?: string; limit?: StudioLimit; left?: number; triesLeft?: number; online?: boolean; jobs?: PublicJob[];
};

const STATUS: Record<PublicJob["status"], string> = {
  draft: "Qoralama", queued_plan: "⏳ Navbatda", planning: "🧠 Reja tuzilmoqda", review: "📋 Rejani tasdiqlang",
  queued_build: "⏳ Navbatda", building: "📝 Tayyorlanmoqda", done: "✅ Tayyor", failed: "❌ Xato", cancelled: "Bekor qilingan", expired: "Muddati o'tgan",
};

export default function Studio() {
  const me = useMe();
  const [st, setSt] = useState<State | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    const r = await api<State>("/api/studio");
    if (r.ok) setSt(r.data);
    else setErr(r.data.error ?? "Xato yuz berdi.");
  }, []);
  useEffect(() => {
    load();
  }, [load, me?.id]);

  const job = st?.jobs?.find((j) => ACTIVE_STATUSES.includes(j.status)) ?? null;
  const waiting = !!job && job.status !== "review";
  useEffect(() => {
    if (!waiting) return;
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [waiting, load]);

  const act = async (id: string, body: Record<string, unknown>) => {
    setBusy(String(body.action));
    setErr("");
    const r = await api(`/api/studio/${id}`, body);
    if (!r.ok) setErr(r.data.error ?? "Xato yuz berdi.");
    await load();
    setBusy("");
    return r.ok;
  };

  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Fayl studiyasi</div>
      <h1>Fayl studiyasi</h1>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>Fayllaringizni yuklang, qanday hujjat kerakligini yozing. Avval reja ko&apos;rsatiladi, tasdiqlaganingizdan keyin DOCX va PDF tayyorlanadi.</p>
      {err && <div className="msg err" role="alert">{err}</div>}
      {!st && !err && <p className="small">Yuklanmoqda…</p>}
      {st && !st.enabled && <div className="panel">Fayl studiyasi hali ochilmagan.</div>}
      {st?.enabled && !st.user && (
        <div className="panel">
          <p>{st.reason}</p>
          {me === null && <TelegramLogin onDone={() => refreshMe()} />}
        </div>
      )}
      {st?.enabled && st.user && (
        <>
          <p className="small">Qolgan hujjat: <b>{st.left}</b> · bitta hujjat {st.limit?.pages} sahifagacha. {st.left === 0 && <Link href="/subscribe">Obuna rejalari</Link>}</p>
          {!st.online && <div className="msg err">Hujjat tayyorlovchi server hozir o&apos;chiq. Buyurtma navbatda turadi.</div>}
          {job ? <Active job={job} busy={busy} act={act} /> : (st.left ?? 0) > 0 && <NewJob onDone={load} />}
          {(st.jobs?.filter((j) => j.id !== job?.id).length ?? 0) > 0 && (
            <>
              <h2 style={{ marginTop: 28 }}>Mening hujjatlarim</h2>
              {st.jobs!.filter((j) => j.id !== job?.id).map((j) => (
                <div key={j.id} className="panel" style={{ marginBottom: 12 }}>
                  <b>{j.title}</b>
                  <div className="small">{STATUS[j.status]} · {new Date(j.created_at).toLocaleDateString("ru-RU")}</div>
                  {j.error && <div className="small">{j.error}</div>}
                  {j.result && (
                    <>
                      {j.result.notes && <p className="small" style={{ whiteSpace: "pre-line" }}>{j.result.notes}</p>}
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
                        {j.result.docx && <a className="btn pri" href={`/api/studio/${j.id}/download?f=docx`}>Word yuklab olish</a>}
                        {j.result.pdf && <a className="btn" href={`/api/studio/${j.id}/download?f=pdf`}>PDF yuklab olish</a>}
                        {j.result.pages > 0 && <span className="small">{j.result.pages} sahifa</span>}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </>
          )}
        </>
      )}
    </div>
  );
}

function Active({ job, busy, act }: { job: PublicJob; busy: string; act: (id: string, b: Record<string, unknown>) => Promise<boolean> }) {
  const [feedback, setFeedback] = useState("");
  return (
    <div className="panel">
      <h3>{STATUS[job.status]}</h3>
      {job.status !== "review" && <p className="small" aria-live="polite">{job.progress} · Sahifani yopsangiz ham ish davom etadi, tayyor bo&apos;lganda Telegram&apos;ga xabar boradi.</p>}
      {job.status === "review" && job.plan && (
        <>
          <p><b>{job.plan.title}</b></p>
          {job.plan.note && <p className="small" style={{ whiteSpace: "pre-line" }}>{job.plan.note}</p>}
          <ul>
            {job.plan.sections.map((s, i) => (
              <li key={i} style={{ marginLeft: (s.level - 1) * 20 }}>
                {s.heading}
                {s.goal && <div className="small">{s.goal}</div>}
              </li>
            ))}
          </ul>
          <button className="btn pri" disabled={!!busy} onClick={() => act(job.id, { action: "approve" })}>Reja ma&apos;qul, tayyorlash</button>
          {job.revisionsLeft > 0 && (
            <div className="field" style={{ marginTop: 16 }}>
              <label htmlFor="fb">Rejani o&apos;zgartirish (yana {job.revisionsLeft} marta)</label>
              <textarea id="fb" className="input" value={feedback} onChange={(e) => setFeedback(e.target.value)} maxLength={2000} placeholder="Masalan: 2-bobga taqqoslash jadvali qo'shing" />
              <button className="btn" disabled={!!busy || feedback.trim().length < 4} onClick={async () => (await act(job.id, { action: "revise", feedback })) && setFeedback("")}>Rejani qayta tuzish</button>
            </div>
          )}
        </>
      )}
      {["queued_plan", "review", "queued_build"].includes(job.status) && (
        <button className="btn" style={{ marginTop: 8 }} disabled={!!busy} onClick={() => act(job.id, { action: "cancel" })}>Bekor qilish</button>
      )}
    </div>
  );
}

function NewJob({ onDone }: { onDone: () => Promise<void> }) {
  const [files, setFiles] = useState<File[]>([]);
  const [request, setRequest] = useState("");
  const [mode, setMode] = useState<StudioMode>("edit");
  const [lang, setLang] = useState("uz");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");

  const pick = (list: FileList | null) => {
    const next = Array.from(list ?? []);
    const bad = next.find((f) => f.size > STUDIO_MAX_BYTES);
    if (next.length > STUDIO_MAX_FILES) return setErr(`Ko'pi bilan ${STUDIO_MAX_FILES} ta fayl.`);
    if (bad) return setErr(`${bad.name}: 20 MB dan katta.`);
    setErr("");
    setFiles(next);
  };

  const submit = async () => {
    setErr("");
    setBusy("Buyurtma ochilmoqda…");
    const r = await api<{ id: string; uploads: string[] }>("/api/studio", { request, mode, lang, files: files.map((f) => ({ name: f.name, size: f.size })) });
    if (!r.ok) {
      setBusy("");
      return setErr(r.data.error ?? "Xato yuz berdi.");
    }
    try {
      for (const [i, f] of files.entries()) {
        setBusy(`Yuklanmoqda: ${f.name}`);
        const up = await fetch(r.data.uploads[i], { method: "PUT", headers: { "Content-Type": f.type || "application/octet-stream" }, body: f });
        if (!up.ok) throw new Error();
      }
      const s = await api(`/api/studio/${r.data.id}`, { action: "submit" });
      if (!s.ok) setErr(s.data.error ?? "Xato yuz berdi.");
    } catch {
      setErr("Fayl yuklanmadi. Internetni tekshirib, qayta urinib ko'ring.");
    }
    await onDone();
    setBusy("");
  };

  return (
    <div className="panel">
      <div className="field">
        <label htmlFor="files">Fayllar (.{STUDIO_EXT.join(", .")})</label>
        <input id="files" type="file" multiple accept={STUDIO_EXT.map((x) => "." + x).join(",")} onChange={(e) => pick(e.target.files)} />
      </div>
      <div className="field">
        <label htmlFor="req">Qanday hujjat kerak?</label>
        <textarea id="req" className="input" value={request} maxLength={4000} onChange={(e) => setRequest(e.target.value)} placeholder="Mavzu, tuzilma, tartib, hajm, shrift va boshqa talablaringizni yozing" />
      </div>
      <div className="tabs" role="group" aria-label="Ishlash turi">
        {STUDIO_MODES.map((m) => (
          <button key={m.id} type="button" className={"tab" + (mode === m.id ? " on" : "")} aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>{m.title}</button>
        ))}
      </div>
      <p className="small">{STUDIO_MODES.find((m) => m.id === mode)!.hint}</p>
      <div className="field">
        <label htmlFor="lang">Hujjat tili</label>
        <select id="lang" className="input" value={lang} onChange={(e) => setLang(e.target.value)}>
          {STUDIO_LANGS.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
        </select>
      </div>
      <p className="small">Fayllar matni qayta ishlash uchun AI xizmatiga yuboriladi va 30 kundan keyin o&apos;chiriladi. Maxfiy ma&apos;lumotli fayllarni yuklamang. Skanerlangan (rasmli) PDF hozircha o&apos;qilmaydi.</p>
      {err && <div className="msg err" role="alert">{err}</div>}
      <button className="btn pri big" disabled={!!busy || request.trim().length < 10 || (mode !== "write" && !files.length)} onClick={submit}>{busy || "Reja tuzish"}</button>
    </div>
  );
}
