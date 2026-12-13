"use client";
// Dars oxiridagi tekshiruv: test → (natijaga qarab oson / o'rta / qiyin) AI savollari → «nimani o'rgandim» xulosasi → foiz.
// Darsga kirishning o'zi foiz bermaydi — o'zlashtirish faqat shu yerda belgilanadi.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/progress/account";
import { saveMastery, useProgress } from "@/lib/progress/progress";
import { lessonHrefs } from "@/lib/content/lessons/lessons";
import { isDynKey } from "@/lib/content/catalog/trackKeys";
import { TOOL_PAGES } from "@/lib/progress/mastery";
import { MASTERED, type Mastery } from "@/lib/progress/progressMerge";

type Q = { q: string; o: string[] };
type Info = {
  check: { key: string; title: string; source: "static" | "ai"; qs: Q[] } | null;
  ai?: { enabled: boolean; reason?: string; left?: number; limit?: number };
  who?: "guest" | "student" | "staff";
  attempt?: { t: number; lv: Lv; asked: string[] | null } | null;
  error?: string;
};
type Lv = "easy" | "mid" | "hard";
type TestRes = { t: number; lv: Lv; results: { a: number; why: string; ok: boolean }[]; mastery: Mastery; saved: boolean };
type Graded = { answers: { score: number; fb: string }[]; summary: { score: number; fb: string }; tip: string; ai: number; t: number; p: number; mastery: Mastery };

const LV: Record<Lv, { uz: string; ic: string }> = { easy: { uz: "oson", ic: "🟢" }, mid: { uz: "o'rta", ic: "🟡" }, hard: { uz: "qiyin", ic: "🔴" } };
const L = "ABCD";

export default function LessonCheck() {
  const path = usePathname() ?? "";
  const key = path.replace(/\/+$/, "");
  const eligible = (lessonHrefs.has(key) || isDynKey(key)) && !TOOL_PAGES.has(key) && !key.startsWith("/typing/learn/");
  const prog = useProgress();
  const cur = prog.mastery?.[key];

  const [info, setInfo] = useState<Info | null>(null);
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<"test" | "result" | "ask" | "graded">("test");
  const [pick, setPick] = useState<(number | null)[]>([]);
  const [res, setRes] = useState<TestRes | null>(null);
  const [qs, setQs] = useState<string[] | null>(null);
  const [lv, setLv] = useState<Lv>("easy");
  const [ans, setAns] = useState<string[]>([]);
  const [summary, setSummary] = useState("");
  const [graded, setGraded] = useState<Graded | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    setInfo(null);
    setOpen(false);
    setStage("test");
    setRes(null);
    setQs(null);
    setGraded(null);
    setErr("");
    if (!eligible) return;
    let alive = true;
    api<Info>(`/api/check?key=${encodeURIComponent(key)}`).then((r) => {
      if (alive && r.ok) {
        setInfo(r.data);
        setPick(new Array(r.data.check?.qs.length ?? 0).fill(null));
      }
    });
    return () => {
      alive = false;
    };
  }, [key, eligible]);

  if (!eligible || !info) return null;
  if (!info.check) return info.error ? <div className="lc card"><p className="small muted">📝 Dars tekshiruvi: {info.error}</p></div> : null;
  const c = info.check;

  const start = () => {
    setOpen(true);
    setStage("test");
    setPick(new Array(c.qs.length).fill(null));
    setRes(null);
    setQs(null);
    setGraded(null);
    setAns([]);
    setSummary("");
    setErr("");
  };

  const submitTest = async () => {
    setBusy(true);
    setErr("");
    const r = await api<TestRes>("/api/check", { action: "test", key, answers: pick });
    setBusy(false);
    if (!r.ok) return setErr(r.data.error ?? "Xatolik");
    setRes(r.data);
    setLv(r.data.lv);
    setStage("result");
    // natijani darhol ko'rsatish (tizimga kirgan bo'lsa server ham saqlagan)
    if (!cur || r.data.mastery.p >= cur.p) saveMastery(key, r.data.mastery);
  };

  const ask = async () => {
    setBusy(true);
    setErr("");
    const r = await api<{ lv: Lv; questions: string[] }>("/api/check", { action: "ask", key, t: res?.t });
    setBusy(false);
    if (!r.ok) return setErr(r.data.error ?? "Xatolik");
    setQs(r.data.questions);
    setLv(r.data.lv);
    setAns(new Array(r.data.questions.length).fill(""));
    setStage("ask");
  };

  const grade = async () => {
    setBusy(true);
    setErr("");
    const r = await api<Graded>("/api/check", { action: "grade", key, answers: ans, summary });
    setBusy(false);
    if (!r.ok) return setErr(r.data.error ?? "Xatolik");
    setGraded(r.data);
    setStage("graded");
    if (!cur || r.data.mastery.p >= cur.p) saveMastery(key, r.data.mastery);
  };

  const aiOn = !!info.ai?.enabled;
  const pct = cur?.p ?? null;

  return (
    <section className="lc card" id="tekshiruv">
      <div className="lc-head">
        <div>
          <h2>📝 Darsni mustahkamlash</h2>
          <p className="small">
            {c.qs.length} ta test → natijangizga qarab AI {aiOn ? "2–3 ta savol beradi (oson / o'rta / qiyin)" : "savollari"} → o&apos;rganganingizni qisqacha yozasiz.
            O&apos;zlashtirish: test 50% + AI baho 50%. {MASTERED}% dan yuqori — dars o&apos;zlashtirildi.
          </p>
        </div>
        {pct !== null && (
          <div className={`lc-pct ${pct >= MASTERED ? "ok" : pct >= 50 ? "mid" : "lo"}`}>
            <b>{pct}%</b>
            <small>{cur?.a === null ? "test bo'yicha" : "o'zlashtirish"}</small>
          </div>
        )}
      </div>

      {!open ? (
        <button className="btn pri" onClick={start}>{pct === null ? "Tekshiruvni boshlash →" : "Qayta topshirish"}</button>
      ) : (
        <>
          {(stage === "test" || stage === "result") && (
            <ol className="lc-qs">
              {c.qs.map((x, i) => {
                const r = res?.results[i];
                return (
                  <li key={i} className={r ? (r.ok ? "ok" : "no") : ""}>
                    <p className="lc-q">{x.q}</p>
                    <div className="lc-opts">
                      {x.o.map((o, j) => {
                        const cls = ["lc-o", pick[i] === j && "on", r && j === r.a && "right", r && pick[i] === j && j !== r.a && "wrong"].filter(Boolean).join(" ");
                        return (
                          <button key={j} type="button" className={cls} disabled={!!res} onClick={() => setPick(pick.map((v, k) => (k === i ? j : v)))}>
                            <span>{L[j]}</span> {o}
                          </button>
                        );
                      })}
                    </div>
                    {r && <p className="lc-why">{r.ok ? "✓ " : "✗ "}{r.why}</p>}
                  </li>
                );
              })}
            </ol>
          )}

          {stage === "test" && (
            <button className="btn pri" disabled={busy || pick.some((v) => v === null)} onClick={submitTest}>
              {busy ? "Tekshirilmoqda…" : pick.some((v) => v === null) ? `Hamma savolga javob bering (${pick.filter((v) => v !== null).length}/${c.qs.length})` : "Testni topshirish"}
            </button>
          )}

          {stage === "result" && res && (
            <div className="lc-box">
              <p>
                Test natijasi: <b>{res.t}%</b> · AI savollari darajasi: <b>{LV[res.lv].ic} {LV[res.lv].uz}</b>
              </p>
              {aiOn ? (
                <>
                  <p className="small">Endi AI ustoz {res.lv === "hard" ? "3" : "2"} ta savol beradi — javobni o&apos;z so&apos;zlaringiz bilan yozing. Oxirida darsda nimani o&apos;rganganingizni qisqacha yozasiz.</p>
                  <button className="btn pri" disabled={busy} onClick={ask}>{busy ? "Savollar tayyorlanmoqda…" : "AI savollariga o'tish →"}</button>
                  {info.ai?.left !== undefined && <span className="small muted" style={{ marginLeft: 10 }}>Bugun yana {info.ai.left} ta dars uchun</span>}
                </>
              ) : (
                <p className="small">
                  Hozircha foiz test bo&apos;yicha hisoblandi ({res.t}%). {info.ai?.reason}{" "}
                  {info.who === "guest" && <Link href={`/login?next=${encodeURIComponent(key + "#tekshiruv")}`}>Kirish →</Link>}
                </p>
              )}
              <button className="btn" style={{ marginTop: 8 }} onClick={start}>Testni qayta topshirish</button>
            </div>
          )}

          {stage === "ask" && qs && (
            <div className="lc-ai">
              <p className="lc-lv">{LV[lv].ic} Daraja: <b>{LV[lv].uz}</b> (test natijangizga qarab)</p>
              {qs.map((q, i) => (
                <label key={i} className="lc-field">
                  <b>{i + 1}. {q}</b>
                  <textarea rows={3} maxLength={700} value={ans[i] ?? ""} onChange={(e) => setAns(ans.map((v, k) => (k === i ? e.target.value : v)))} placeholder="Javobingiz…" />
                </label>
              ))}
              <label className="lc-field">
                <b>✍️ Bu darsda nimalarni o&apos;rgandingiz? (2–4 gap, o&apos;z so&apos;zlaringiz bilan)</b>
                <textarea rows={4} maxLength={1200} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Masalan: Bu darsda … nima ekanini va … uchun kerakligini bildim. Eng muhimi …" />
              </label>
              <button className="btn pri" disabled={busy || summary.trim().length < 10} onClick={grade}>{busy ? "AI baholamoqda…" : "Javoblarni yuborish"}</button>
            </div>
          )}

          {stage === "graded" && graded && qs && (
            <div className="lc-graded">
              <div className="lc-score">
                <div><span>Test</span><b>{graded.t}%</b></div>
                <div><span>AI baho</span><b>{graded.ai}%</b></div>
                <div className={graded.p >= MASTERED ? "ok" : ""}><span>O&apos;zlashtirish</span><b>{graded.p}%</b></div>
              </div>
              {qs.map((q, i) => (
                <div key={i} className="lc-fb">
                  <b>{i + 1}. {q}</b>
                  <p className="lc-ans">{ans[i] || "—"}</p>
                  <p><span className={`lc-sc ${graded.answers[i]?.score >= 70 ? "ok" : graded.answers[i]?.score >= 40 ? "mid" : "lo"}`}>{graded.answers[i]?.score ?? 0}</span> {graded.answers[i]?.fb}</p>
                </div>
              ))}
              <div className="lc-fb">
                <b>✍️ Xulosangiz</b>
                <p><span className={`lc-sc ${graded.summary.score >= 70 ? "ok" : graded.summary.score >= 40 ? "mid" : "lo"}`}>{graded.summary.score}</span> {graded.summary.fb}</p>
              </div>
              {graded.tip && <p className="lc-tip">💡 {graded.tip}</p>}
              <p className="small">
                {graded.p >= MASTERED ? "🎉 Dars o'zlashtirildi!" : `O'zlashtirish uchun ${MASTERED}% kerak — dars matnini qayta ko'rib, testni yana topshiring.`}
                {graded.mastery.p > graded.p && ` Eng yaxshi natijangiz (${graded.mastery.p}%) saqlanib qoldi.`}
              </p>
              <button className="btn" onClick={start}>Qayta topshirish</button>
            </div>
          )}
          {err && <div className="msg err">{err}</div>}
        </>
      )}
    </section>
  );
}
