"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Simulator, SimState, BootResult, DemoState } from "@/lib/sim/engine";
import type { Feature, Scenario } from "@/lib/sim/types";
import { saveScore } from "@/lib/progress/progress";

type Toast = { id: number; msg: string; kind: "ok" | "warn" | "err" | "info" };
type Mode = "pc" | "laptop";

export default function BuilderClient() {
  const [touch, setTouch] = useState(false);
  useEffect(() => setTouch(window.matchMedia("(pointer: coarse)").matches), []);
  const [mode, setMode] = useState<Mode>("pc");
  const [sc, setSc] = useState<Scenario | null>(null);
  const [state, setState] = useState<SimState | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [hover, setHover] = useState<{ id: string; x: number; y: number; w: number; f: Feature | null } | null>(null);
  const [feature, setFeature] = useState<Feature | null>(null);
  const [demo, setDemo] = useState<DemoState | null>(null);
  const [boot, setBoot] = useState<BootResult | null>(null);
  const [err, setErr] = useState<string | null>(null);
  // 3D sahnani qayta ishga tushirish (kontekst yo'qolganda yoki yuklashda xato bo'lsa)
  const [restart, setRestart] = useState(0);
  const [explode, setExplode] = useState(0);
  const host = useRef<HTMLDivElement>(null);
  const sim = useRef<Simulator | null>(null);
  const tid = useRef(0);

  const toast = useCallback((msg: string, kind: Toast["kind"]) => {
    const id = ++tid.current;
    setToasts((t) => [...t.slice(-2), { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  useEffect(() => {
    let dead = false;
    let s: Simulator | null = null;
    setState(null);
    setBoot(null);
    setSel(null);
    setFeature(null);
    setDemo(null);
    setErr(null);
    setExplode(0);
    (async () => {
      try {
        const [eng, pc, lp] = await Promise.all([import("@/lib/sim/engine"), import("@/lib/sim/pc"), import("@/lib/sim/laptop")]);
        if (dead || !host.current) return;
        const scenario = mode === "pc" ? pc.pcScenario : lp.laptopScenario;
        setSc(scenario);
        s = new eng.Simulator(host.current, scenario, {
          onState: (st) => { setState(st); setExplode(st.explode); },
          onToast: toast,
          onSelect: (id) => { setSel(id); if (!id) setFeature(null); },
          onHover: (id, x, y, f) => {
            const r = host.current?.getBoundingClientRect();
            setHover(id && r ? { id, x: x - r.left, y: y - r.top, w: r.width, f: f ?? null } : null);
          },
          onFeature: setFeature,
          onDemo: setDemo,
          onLost: () => setErr("lost"),
          onBoot: (r) => {
            setBoot(r);
            if (r.ok && r.stars) saveScore(`build:${mode}`, r.stars);
          },
        });
        sim.current = s;
      } catch (e) {
        if (dead) return;
        const msg = String((e as Error)?.message ?? e);
        // modul yuklanmadi (tarmoq/yangi versiya) yoki WebGL ishga tushmadi
        setErr(/chunk|import|fetch|module/i.test(msg) ? "load" : "webgl");
        if (process.env.NODE_ENV !== "production") console.warn("[builder]", e);
      }
    })();
    return () => {
      dead = true;
      s?.dispose();
      sim.current = null;
    };
  }, [mode, toast, restart]);

  const info = sc && (sel ?? hover?.id) ? sc.parts.find((p) => p.id === (sel ?? hover?.id)) : null;
  const hovPart = sc && hover ? sc.parts.find((p) => p.id === hover.id) : null;
  const demoPart = sc && demo ? sc.parts.find((p) => p.id === demo.id) : null;
  const groups = state ? Array.from(new Set(state.parts.map((p) => p.group))) : [];
  const full = state && state.placed === state.total;
  const stars = boot?.stars;

  return (
    <div className="bld">
      <div className="tabs" style={{ marginBottom: 12 }}>
        <button className={"tab" + (mode === "pc" ? " on" : "")} onClick={() => setMode("pc")}>🖥️ Kompyuter (PC)</button>
        <button className={"tab" + (mode === "laptop" ? " on" : "")} onClick={() => setMode("laptop")}>💻 Noutbuk</button>
      </div>
      {sc && <p style={{ color: "var(--muted)", maxWidth: 820, margin: "0 0 12px" }}>{sc.intro}</p>}

      {err && (
        <div className="note bld-err" role="alert">
          <span>
            {err === "lost" && "3D sahna to'xtab qoldi (brauzer grafik xotirani bo'shatdi). Qayta ishga tushiring — yig'ilgan qismlar boshidan boshlanadi."}
            {err === "load" && "3D simulyator yuklanmadi. Internet aloqasini tekshirib, qayta urinib ko'ring."}
            {err === "webgl" && "3D ko'rsatish (WebGL) ishga tushmadi. Qayta urinib ko'ring; bo'lmasa brauzerda «Hardware acceleration» yoqilganini tekshiring yoki boshqa brauzerdan oching."}
          </span>
          <button type="button" className="btn pri" onClick={() => (err === "load" ? location.reload() : setRestart((n) => n + 1))}>↻ Qayta ishga tushirish</button>
        </div>
      )}

      <div className="bld-wrap">
        <div className="bld-stage-col">
          <div className="bld-stage" ref={host}>
            <div className="bld-toasts">
              {toasts.map((t) => <div key={t.id} className={"bld-toast " + t.kind}>{t.msg}</div>)}
            </div>
            <div className="bld-views">
              {sc?.views.map((v) => (
                <button key={v.id} className={"chip" + (state?.view === v.id ? " on" : "")} onClick={() => sim.current?.setView(v.id)}>{v.label}</button>
              ))}
            </div>
            {state && (
              <div className="bld-prog">
                <b>{state.placed}/{state.total}</b>
                <div className="progress"><i style={{ width: `${(state.placed / state.total) * 100}%` }} /></div>
                <span className="bld-mode">{state.mode === "build" ? "🧱 Yig'ish rejimi" : "👁️ Ko'rish rejimi"}</span>
              </div>
            )}
            {hover && hovPart && !demo && (
              <div className="bld-tip2" style={hover.x > hover.w - 300 ? { right: hover.w - hover.x + 14, top: hover.y + 14 } : { left: hover.x + 14, top: hover.y + 14 }}>
                <div className="bt-h">{hovPart.emoji} {hovPart.name}</div>
                {hover.f ? (
                  <div className="bt-f"><b>🔍 {hover.f.name}</b><span>{hover.f.desc}</span></div>
                ) : hovPart.specs?.length ? (
                  <ul className="bt-s">{hovPart.specs.slice(0, 4).map(([k, v]) => <li key={k}><span>{k}</span><b>{v}</b></li>)}</ul>
                ) : (
                  <div className="bt-d">{hovPart.desc}</div>
                )}
                <div className="bt-m">Bosing — batafsil ma'lumot →</div>
              </div>
            )}
            {demo && demoPart && (
              <div className="bld-demo">
                <div className="bd-top">
                  <span className="bd-n">{demo.i + 1}/{demo.total}</span>
                  <b>{demoPart.emoji} {demoPart.name}</b>
                  <span className={"bd-ph " + demo.phase}>{demo.phase === "focus" ? "📍 Joyi" : demo.phase === "install" ? "⬇️ O'rnatilmoqda" : "✅ O'rnatildi"}</span>
                </div>
                <div className="progress bd-pr"><i style={{ width: `${((demo.i + (demo.phase === "done" ? 1 : 0.5)) / demo.total) * 100}%` }} /></div>
                <p className="bd-w">📍 {demoPart.where}</p>
                {demoPart.steps?.length ? (
                  <ol className="bd-s">{demoPart.steps.map((t, i) => <li key={i}>{t}</li>)}</ol>
                ) : <p className="bd-w">{demoPart.desc}</p>}
                <div className="bd-ctl">
                  <button className="btn" onClick={() => sim.current?.demoControl({ pause: !demo.paused })}>{demo.paused ? "▶ Davom" : "⏸ Pauza"}</button>
                  <button className="btn" onClick={() => sim.current?.demoControl({ next: true })}>⏭ Keyingi</button>
                  <button className={"btn" + (demo.speed > 1 ? " pri" : "")} onClick={() => sim.current?.demoControl({ speed: demo.speed > 1 ? 1 : 2 })}>{demo.speed > 1 ? "2×" : "1×"} tezlik</button>
                  <button className="btn" onClick={() => sim.current?.demoControl({ stop: true })}>✕ To'xtatish</button>
                </div>
              </div>
            )}
            {state?.hint && state.hintsOn && <div className="bld-hint">💡 Keyingisi: <b>{state.parts.find((p) => p.id === state.hint)?.name}</b></div>}
            {boot && (
              <div className={"bld-boot " + (boot.ok ? "ok" : "bad")}>
                <div className="bld-boot-t">{boot.ok ? "✅" : "⚠️"} {boot.title}</div>
                <div>{boot.detail}</div>
                {boot.ok && stars ? (
                  <div className="bld-stars">{"★".repeat(stars)}{"☆".repeat(3 - stars)} <span>· {boot.mistakes} xato · {boot.seconds}s</span></div>
                ) : null}
                <button className="btn" onClick={() => setBoot(null)}>Yopish</button>
              </div>
            )}
          </div>

          <div className="bld-bar">
            <button className="btn pri" disabled={!state || state.busy} onClick={() => { setBoot(null); setFeature(null); sim.current?.demoAssemble(); }}>🎬 0 dan yig'ish (demo)</button>
            <button className="btn" disabled={!state || state.busy || state.placed === 0} onClick={() => { setBoot(null); sim.current?.disassemble(); }}>🧩 Qismlarga ajratish</button>
            <button className="btn" disabled={!state || state.busy || !!full} onClick={() => sim.current?.autoAssemble()}>✨ Avto-yig'ish</button>
            <button className="btn" onClick={() => { setBoot(null); sim.current?.reset(); }}>↺ Boshidan</button>
            <button className={"btn" + (state?.hintsOn ? " pri" : "")} onClick={() => sim.current?.setHints(!state?.hintsOn)}>💡 Maslahat</button>
            <button className={"btn" + (state?.powered ? " pri" : "")} disabled={!state} onClick={() => sim.current?.boot()}>⏻ {state?.powered ? "O'chirish" : "Yoqish"}</button>
            <label className="bld-ex">
              Portlatish
              <input type="range" min={0} max={1} step={0.01} value={explode} onChange={(e) => { const v = +e.target.value; setExplode(v); sim.current?.setExplode(v); }} />
            </label>
          </div>
          <p className="bld-help">{touch ? "👆 Bir barmoq — aylantirish · ikki barmoq — yaqinlashtirish." : "🖱️ Chap tugma — aylantirish · o'ng tugma/Shift — siljitish · g'ildirak — yaqinlashtirish."} Qismni pastdagi ro'yxatdan sudrab, yashil joyga qo'ying. Yig'ilgan qismni ham ushlab olib chiqarish mumkin.</p>
        </div>

        <aside className="bld-side">
          {info ? (
            <div className="card bld-info">
              <h3>{info.emoji} {info.name}</h3>
              {feature && sel === info.id && (
                <div className="bi-feat"><b>🔍 {feature.name}</b><p>{feature.desc}</p></div>
              )}
              <p>{info.desc}</p>
              {info.specs?.length ? (
                <table className="bi-specs"><tbody>{info.specs.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>
              ) : null}
              {info.steps?.length ? (
                <div className="bi-steps"><h4>🔧 Qanday o'rnatiladi</h4><ol>{info.steps.map((t, i) => <li key={i}>{t}</li>)}</ol></div>
              ) : null}
              <div className="note">💡 {info.fact}</div>
              <p className="bld-where">📍 <b>Qayerga:</b> {info.where}</p>
              {info.id === "motherboard" && <p className="bld-where">🖱️ Plata ustidagi har bir slot va ulagichga sichqonchani olib boring — nima ekanini ko'rsatadi.</p>}
            </div>
          ) : (
            <div className="card bld-info"><h3>Qism haqida</h3><p style={{ color: "var(--muted)" }}>Qismni bosing yoki ustiga olib boring — xususiyatlari va qanday o'rnatilishi shu yerda chiqadi. Asosiy platadagi slotlar (RAM, M.2, PCIe, SATA) ham alohida ko'rsatiladi.</p><p style={{ color: "var(--muted)" }}>🎬 <b>«0 dan yig'ish»</b> — kompyuter bosqichma-bosqich, izohlar bilan yig'iladi.</p></div>
          )}

          <div className="bld-tray" aria-label="Qismlar ro'yxati">
            {groups.map((g) => (
              <div key={g}>
                <div className="bld-grp">{g}</div>
                {state!.parts.filter((p) => p.group === g).map((p) => (
                  <div
                    key={p.id}
                    className={"bld-item " + p.state + (p.locked && p.state === "tray" ? " locked" : "")}
                    onPointerDown={(e) => { if (p.state === "placed") return; e.preventDefault(); setBoot(null); sim.current?.beginDrag(p.id, e.nativeEvent); }}
                    onMouseEnter={() => sim.current?.highlightPart(p.id)}
                    onMouseLeave={() => sim.current?.highlightPart(null)}
                    onClick={() => setSel(p.id)}
                    title={p.locked && p.why ? p.why : undefined}
                  >
                    <span className="bld-em">{p.emoji}</span>
                    <span className="bld-nm">{p.name}{p.locked && p.state === "tray" && p.why ? <small>🔒 {p.why}</small> : null}</span>
                    <span className="bld-st">{p.state === "placed" ? "✓" : p.state === "drag" ? "…" : "⠿"}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
