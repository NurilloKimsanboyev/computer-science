"use client";
// UniBilim shaharchasi — interfeys qatlami. Binolar ustida doimiy raqam yo'q: nom faqat kursor borganda chiqadi,
// binoda kishilar bo'lsa — kichik «👤 N» belgisi. Mavzelar, temalar, sayohat, tablo, to'liq ekran.
// 3D sahnaning o'zi cityScene.ts da (React har kadrda qayta chizilmaydi — belgilar ref orqali suriladi).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "@/lib/progress/progress";
import { avgPct, countable, MASTERED_PCT } from "@/lib/progress/mastery";
import { cityBuildings, PALETTE, ROLES, STAGES, type CityBuilding, type CityItem } from "./cityData";
import type { CityScene, Pin, WalkerInfo } from "./cityScene";
import CityBoard from "./CityBoard";
import { isMiniApp } from "@/lib/telegram/miniapp";

type Live = { total: number; paths: Record<string, number> };

export default function City3D({ items, total, onFail, onList }: { items: CityItem[]; total: number; onFail?: () => void; onList?: () => void }) {
  const router = useRouter();
  // Mini App'da Typing yo'q — uning binolari ham ko'rsatilmaydi
  const [mini] = useState(isMiniApp);
  const buildings = useMemo(() => cityBuildings(items).filter((b) => !(mini && b.href.startsWith("/typing"))), [items, mini]);
  const bySlug = useMemo(() => new Map(buildings.map((b) => [b.slug, b])), [buildings]);
  const rootRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef({ w: 1000, h: 700 }); // sahna o'lchami keshi (har kadrda DOM'dan o'qimaymiz)
  const cvRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<CityScene | null>(null);
  const cntRefs = useRef(new Map<string, HTMLDivElement>());
  const hlRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const walkerRef = useRef<HTMLDivElement>(null);
  const selRef = useRef<string | null>(null);
  const hoverRef = useRef<string | null>(null);
  const boardRef = useRef(false);

  const [mobile] = useState(() => window.matchMedia("(max-width: 700px)").matches);
  const [ready, setReady] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [walker, setWalker] = useState<WalkerInfo>(null);
  const [tour, setTour] = useState(false);
  const [entering, setEntering] = useState<CityBuilding | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [legend, setLegend] = useState(false);
  const [board, setBoard] = useState(() => window.innerWidth >= 1100);
  const [full, setFull] = useState(false);
  const [canFull] = useState(() => !!document.fullscreenEnabled);
  const [live, setLive] = useState<Live | null>(null);

  /* ---- progress: qaysi bino o'zlashtirilgan, qayerdan davom etish kerak ---- */
  const progress = useProgress();
  const pct = useMemo(() => {
    const out: Record<string, number> = {};
    for (const b of buildings) out[b.slug] = b.lessons?.some(countable) ? avgPct(progress, b.lessons) : -1;
    return out;
  }, [buildings, progress]);
  const here = useMemo(() => buildings.find((b) => pct[b.slug] >= 0 && pct[b.slug] < MASTERED_PCT)?.slug ?? buildings[0]?.slug ?? null, [buildings, pct]);
  const started = useMemo(() => Object.values(pct).some((x) => x > 0), [pct]);

  /* ---- jonli: binoda hozir nechta kishi (oxirgi 10 daqiqa) ---- */
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/city/live", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => alive && d && typeof d.total === "number" && setLive({ total: d.total, paths: d.paths ?? {} }))
        .catch(() => {});
    load();
    const id = setInterval(() => document.visibilityState === "visible" && load(), 45_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);
  const people = useMemo(() => {
    const out: Record<string, number> = {};
    if (!live) return out;
    // har bir sahifa eng uzun mos manzilli binoga yoziladi (/typing/games — trenajorga, /typing — darslarga)
    const list = buildings.filter((x) => x.href).sort((a, b) => b.href.length - a.href.length);
    for (const [p, n] of Object.entries(live.paths)) {
      const b = list.find((x) => p === x.href || p.startsWith(x.href + "/"));
      if (b) out[b.slug] = (out[b.slug] ?? 0) + n;
    }
    return out;
  }, [live, buildings]);
  const busy = useMemo(() => buildings.filter((b) => people[b.slug] > 0).map((b) => ({ b, n: people[b.slug] })).sort((a, b) => b.n - a.n), [buildings, people]);

  useEffect(() => {
    selRef.current = sel;
  }, [sel]);
  useEffect(() => {
    hoverRef.current = hover;
  }, [hover]);
  useEffect(() => {
    boardRef.current = board;
  }, [board]);


  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const set = () => (sizeRef.current = { w: el.clientWidth || 1000, h: el.clientHeight || 700 });
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ---- sayt sarlavhasi balandligi: shahar ekranning qolgan qismini to'liq egallaydi ---- */
  useEffect(() => {
    const top = document.querySelector<HTMLElement>(".ub-top");
    const set = () => rootRef.current?.style.setProperty("--cty-top", `${top?.offsetHeight ?? 64}px`);
    set();
    const ro = top ? new ResizeObserver(set) : null;
    if (top) ro?.observe(top);
    const fs = () => setFull(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", fs);
    return () => {
      ro?.disconnect();
      document.removeEventListener("fullscreenchange", fs);
    };
  }, []);
  const toggleFull = () => {
    const el = rootRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else el.requestFullscreen?.().catch(() => {});
  };

  /* ---- har kadrda: belgilarni ekran koordinatasiga suramiz (React qayta chizilmaydi) ---- */
  const onFrame = useCallback((pins: Pin[]) => {
    for (const p of pins) {
      const cnt = cntRefs.current.get(p.slug);
      if (cnt) {
        cnt.style.transform = `translate(${p.x}px, ${p.y}px)`;
        cnt.style.opacity = p.on && p.slug !== selRef.current && p.slug !== hoverRef.current ? "1" : "0";
      }
      if (p.slug === hoverRef.current && hlRef.current) {
        hlRef.current.style.transform = `translate(${p.x}px, ${p.y}px)`;
        hlRef.current.style.opacity = p.on && p.slug !== selRef.current ? "1" : "0";
      }
      if (p.slug === selRef.current && popRef.current) {
        const pop = popRef.current;
        // karta ekrandan chiqib ketmasin: tepada joy bo'lmasa — pastga, chekkada — ichkariga suriladi
        const full = sizeRef.current.w;
        // tablo ochiq bo'lsa (kompyuter/planshet) — karta uning ostiga kirmasin
        const W = boardRef.current && full > 700 ? full - 310 : full;
        const H = sizeRef.current.h;
        const py = Math.min(Math.max(p.y, 70), H - 90);
        pop.style.transform = `translate(${p.x}px, ${py}px)`;
        pop.style.opacity = p.z < 1 ? "1" : "0";
        pop.dataset.below = py < 250 ? "1" : "";
        const half = Math.min(170, W * 0.43);
        pop.style.setProperty("--shift", `${Math.max(half + 10 - p.x, Math.min(0, W - 10 - half - p.x))}px`);
      }
    }
  }, []);

  /* ---- sahnani yaratish (three.js — faqat brauzerda, kerak bo'lganda yuklanadi) ---- */
  useEffect(() => {
    let alive = true;
    let scene: CityScene | null = null;
    (async () => {
      const cv = cvRef.current, wrap = wrapRef.current;
      if (!cv || !wrap) return;
      try {
        const { CityScene } = await import("./cityScene");
        if (!alive) return;
        scene = new CityScene(cv, wrap, {
          buildings,
          mobile: window.matchMedia("(max-width: 700px)").matches,
          reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onFrame,
          onPick: (s) => {
            setSel(s);
            setTour(false);
            if (s) sceneRef.current?.focus(s);
          },
          onHover: setHover,
          onWalker: (w) => {
            const el = walkerRef.current;
            if (!el) return;
            if (!w) {
              el.style.opacity = "0";
              return;
            }
            el.style.opacity = "1";
            el.style.transform = `translate(${w.x}px, ${w.y}px)`;
            setWalker((prev) => (prev && prev.name === w.name && prev.to === w.to ? prev : w));
          },
          onInteract: () => setTour(false),
        });
        sceneRef.current = scene;
        setReady(true);
      } catch (e) {
        console.warn("[city] 3D ishga tushmadi", e);
        onFail?.();
      }
    })();
    return () => {
      alive = false;
      scene?.dispose();
      sceneRef.current = null;
    };
    // tema va belgilar alohida effektlarda yangilanadi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildings]);

  useEffect(() => {
    sceneRef.current?.setMarks(here);
  }, [here, ready]);
  useEffect(() => {
    sceneRef.current?.highlightRole(role);
  }, [role, ready]);

  // Mini App: karta ekran pastida — tanlangan bino uning ustidagi bo'sh joyda ko'rinsin
  useEffect(() => {
    if (!mini || !ready) return;
    if (sel) sceneRef.current?.setSheet((popRef.current?.offsetHeight ?? 0) + 12);
    else if (!tour) sceneRef.current?.setSheet(0);
  }, [mini, ready, sel, tour]);

  /* ---- yo'l bo'ylab sayohat: kamera binodan binoga silliq uchadi (uzoqlashib → yaqinlashib),
     har bino oldida to'xtab, uni asta aylanib ko'rsatadi ---- */
  useEffect(() => {
    if (!tour || !ready) return;
    let alive = true;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      let i = Math.max(0, buildings.findIndex((b) => b.slug === selRef.current) + 1);
      while (alive) {
        const b = buildings[i % buildings.length];
        setSel(null);
        await sceneRef.current?.tourTo(b.slug);
        if (!alive) break;
        setSel(b.slug);
        sceneRef.current?.setOrbit(true);
        await sleep(4800);
        sceneRef.current?.setOrbit(false);
        i++;
      }
    })();
    return () => {
      alive = false;
      sceneRef.current?.setOrbit(false);
    };
  }, [tour, ready, buildings]);

  /* ---- binoga kirish ---- */
  const enter = useCallback(
    async (b: CityBuilding) => {
      if (entering || b.soon) return;
      setTour(false);
      setEntering(b);
      router.prefetch(b.href);
      try {
        await sceneRef.current?.enter(b.slug);
      } catch {}
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      router.push(b.href);
    },
    [entering, router],
  );

  const focus = (slug: string) => {
    setTour(false);
    setSel(slug);
    sceneRef.current?.focus(slug);
  };
  const step = (d: number) => {
    const i = buildings.findIndex((b) => b.slug === sel);
    focus(buildings[(i + d + buildings.length) % buildings.length].slug);
  };

  // Esc — kartani yopish
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSel(null);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const s = sel ? bySlug.get(sel) : null;
  const h = hover ? bySlug.get(hover) : null;
  const per = mobile ? 1 : 2;

  return (
    <div ref={rootRef} className={`cty cty-full${entering ? " is-entering" : ""}${full ? " is-full" : ""}`} style={{ ["--cty-bg" as string]: "#" + PALETTE.bg.toString(16).padStart(6, "0") }}>
      <div className="cty-stage" ref={wrapRef}>
        <canvas ref={cvRef} className="cty-cv" aria-label="UniBilim shaharchasi: har bir bino — bitta yo'nalish" role="img" />
        {!ready && <div className="cty-load"><span /> Yuklanmoqda…</div>}

        {/* binoda hozir nechta kishi — kichik belgi (faqat kimdir bo'lsa) */}
        <div className="cty-layer" aria-hidden>
          {buildings.map((b) =>
            people[b.slug] > 0 ? (
              <div key={b.slug} className="cty-cnt" ref={(el) => { if (el) cntRefs.current.set(b.slug, el); else cntRefs.current.delete(b.slug); }} style={{ ["--pc" as string]: b.color }}>
                👤 {people[b.slug]}
              </div>
            ) : null,
          )}
        </div>

        {/* kursor ostidagi bino nomi */}
        <div className="cty-hl" ref={hlRef} aria-hidden style={{ ["--pc" as string]: h?.color ?? "#64748b" }}>
          {h && (
            <>
              <b>{h.emoji} {h.title}</b>
              <small>
                {h.soon ? "🚧 Qurilmoqda · tez kunda" : h.stageName}
                {h.count ? ` · ${h.count} dars` : ""}
                {people[h.slug] ? ` · 👤 ${people[h.slug]}` : ""}
                {pct[h.slug] >= MASTERED_PCT ? " · ✓ o'zlashtirildi" : pct[h.slug] > 0 ? ` · ${pct[h.slug]}%` : ""}
              </small>
              {here === h.slug && <em>{started ? "📍 Siz shu yerdasiz" : "🚩 Shu yerdan boshlang"}</em>}
            </>
          )}
        </div>

        {/* tanlangan bino kartasi */}
        {s && (
          <div className="cty-pop" ref={popRef} style={{ ["--pc" as string]: s.color }} role="dialog" aria-label={s.title}>
            <div className="cty-card">
              <div className="cty-card-t">
                <span className="cty-em" aria-hidden>{s.emoji}</span>
                <div>
                  <b>{s.title}</b>
                  <small>
                    {s.soon ? "Qurilmoqda" : s.stageName}
                    {s.count ? ` · ${s.count} dars` : ""}
                  </small>
                </div>
              </div>
              {s.summary && <p>{s.summary}</p>}
              <div className="cty-meta">
                {s.soon && <span className="soon">🚧 Qurilish ketmoqda</span>}
                {people[s.slug] > 0 && <span>👤 {people[s.slug]} kishi hozir shu yerda</span>}
                {here === s.slug && <span>{started ? "📍 Siz shu yerdasiz" : "🚩 Shu yerdan boshlang"}</span>}
              </div>
              {pct[s.slug] > 0 && (
                <div className="cty-prog" aria-label={`O'zlashtirildi ${pct[s.slug]}%`}>
                  <i style={{ width: `${pct[s.slug]}%` }} />
                  <span>{pct[s.slug]}%</span>
                </div>
              )}
              <div className="cty-card-a">
                <button type="button" className="cty-nav" onClick={() => step(-1)} aria-label="Oldingi bino">‹</button>
                {s.soon ? (
                  <button type="button" className="cty-go" disabled>Tez kunda ochiladi</button>
                ) : (
                  <button type="button" className="cty-go" onClick={() => enter(s)}>
                    {pct[s.slug] > 0 ? "Davom etish" : "Ichkariga kirish"} <span aria-hidden>→</span>
                  </button>
                )}
                <button type="button" className="cty-nav" onClick={() => step(1)} aria-label="Keyingi bino">›</button>
              </div>
            </div>
            <button type="button" className="cty-x" onClick={() => setSel(null)} aria-label="Yopish">✕</button>
          </div>
        )}

        {/* odamcha ustida — kim va qayerga */}
        <div className="cty-walker" ref={walkerRef} aria-hidden>
          {walker && (
            <>
              <i style={{ background: walker.color }} />
              <b>{walker.name}</b>
              {walker.to && <small>→ {walker.to}</small>}
            </>
          )}
        </div>

        {/* yuqori chap: mavzelar */}
        <div className="cty-bar cty-tl" role="toolbar" aria-label="Darajalar">
          <button type="button" className="cty-chip" onClick={() => { setSel(null); setTour(false); sceneRef.current?.reset(); }}>🗺️ <span>Hammasi</span></button>
          {STAGES.map((st, i) => (
            <button key={i} type="button" className="cty-chip" style={{ ["--lc" as string]: st.color }} onClick={() => { setTour(false); setSel(null); sceneRef.current?.focusStage(i); }} title={st.place}>
              <b>{i === STAGES.length - 1 ? "★" : i + 1}</b> <span>{st.name}</span>
            </button>
          ))}
        </div>

        {/* tablo */}
        {board && <CityBoard online={live?.total ?? null} busy={busy} onFocus={focus} onClose={() => setBoard(false)} />}

        {/* pastki chap: shaharcha haqida va yo'ldagi odamchalar */}
        <div className={`cty-bar cty-bl cty-legend${legend ? " open" : ""}`}>
          {legend && (
            <div className="cty-roles">
              {ROLES.map((r) => (
                <button key={r.id} type="button" className={role === r.id ? "on" : ""} onClick={() => setRole((x) => (x === r.id ? null : r.id))} style={{ ["--rc" as string]: r.css }}>
                  <i /> {r.name} <small>×{per}</small>
                </button>
              ))}
            </div>
          )}
          <div className="cty-intro">
            <h2 className="cty-sr">UniBilim shaharchasi: har bir bino — bitta yo&apos;nalish</h2>
            <div className="cty-intro-a">
              <button type="button" className="cty-chip" onClick={() => setLegend((x) => !x)} aria-expanded={legend}>👥 Yo&apos;ldagilar {legend ? "▾" : "▴"}</button>
              {onList && <button type="button" className="cty-chip" onClick={onList}>☰ Ro&apos;yxat</button>}
              <Link href="/yonalish" className="cty-chip cty-all">Barcha {total} yo&apos;nalish →</Link>
            </div>
          </div>
        </div>

        {/* pastki o'ng: boshqaruv */}
        <div className="cty-bar cty-br" role="toolbar" aria-label="Xarita boshqaruvi">
          <button type="button" className={`cty-ic${tour ? " on" : ""}`} onClick={() => setTour((x) => !x)} title={tour ? "Sayohatni to'xtatish" : "Yo'l bo'ylab sayohat"} aria-label={tour ? "Sayohatni to'xtatish" : "Yo'l bo'ylab sayohat"}>
            {tour ? "❚❚" : "▶"}
          </button>
          <button type="button" className="cty-ic" onClick={() => sceneRef.current?.zoom(0.8)} aria-label="Yaqinlashtirish">+</button>
          <button type="button" className="cty-ic" onClick={() => sceneRef.current?.zoom(1.25)} aria-label="Uzoqlashtirish">−</button>
          <button type="button" className="cty-ic" onClick={() => { setSel(null); setTour(false); sceneRef.current?.reset(); }} aria-label="Boshlang'ich ko'rinish" title="Boshlang'ich ko'rinish">⟲</button>
          <button type="button" className={`cty-ic${board ? " on" : ""}`} onClick={() => setBoard((x) => !x)} aria-label="Bugungi tablo" title="Bugungi tablo">🏆</button>
          {canFull && (
            <button type="button" className="cty-ic" onClick={toggleFull} aria-label={full ? "To'liq ekrandan chiqish" : "To'liq ekran"} title={full ? "To'liq ekrandan chiqish" : "To'liq ekran"}>
              {full ? "⤡" : "⛶"}
            </button>
          )}
        </div>


        {/* kirish: eshikdan ichkariga */}
        {entering && (
          <div className="cty-enter" style={{ ["--pc" as string]: entering.color }} aria-live="polite">
            <span aria-hidden>{entering.emoji}</span>
            <b>{entering.title}</b>
            <small>Ichkariga kirilmoqda…</small>
          </div>
        )}
      </div>

      {/* ekran o'quvchilar va klaviatura uchun: oddiy ro'yxat */}
      <nav className="cty-sr" aria-label="Shaharcha binolari">
        <ol>
          {buildings.filter((b) => !b.soon).map((b) => (
            <li key={b.slug}>
              <a href={b.href}>{b.title} ({b.stageName})</a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
