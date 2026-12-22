"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LEARN_PATH, pathPos } from "@/lib/content/catalog/learnPath";

export type CarItem = { slug: string; title: string; emoji: string; href: string; access?: string; count: number; summary?: string };

/**
 * «Qayerdan boshlaysiz?» — yo'nalishlar 3D aylana (karusel) bo'lib gorizontal aylanadi.
 * Sichqoncha ustida — to'xtaydi; sudrab aylantirish, ‹ › tugmalari, ← → klavishlari.
 * Old tomondagi kartani bosish — yo'nalishga o'tish; yon kartani bosish — uni oldinga burish.
 */
export default function StageCarousel({ items }: { items: CarItem[] }) {
  // Mini App'da Typing yo'q (telefon klaviaturasi) — aylanada bo'sh joy qolmasligi uchun ro'yxatdan ham olinadi
  const [mini, setMini] = useState(false);
  useEffect(() => setMini(document.documentElement.classList.contains("tg-app")), []);
  const list = items.filter((t) => !(mini && t.slug === "typing")).sort((a, b) => pathPos(a.slug).rank - pathPos(b.slug).rank);
  const n = list.length;
  const step = 360 / Math.max(n, 1);
  const router = useRouter();
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const st = useRef({ angle: 0, vel: 0, target: null as number | null, hover: false, drag: false, x0: 0, last: 0, moved: 0, r: 520, reduced: false, visible: true });
  const [front, setFront] = useState(0);
  const frontRef = useRef(0);

  useEffect(() => {
    const s = st.current;
    s.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = stage.current!;
    const size = () => {
      const w = el.clientWidth;
      const cw = w < 560 ? 190 : 232;
      el.style.setProperty("--cw", cw + "px");
      s.r = Math.round((cw + 26) / (2 * Math.tan(Math.PI / Math.max(n, 3))));
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => (s.visible = e.isIntersecting));
    io.observe(el);
    let raf = 0;
    let prev = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(48, t - prev);
      prev = t;
      if (s.visible) {
        if (s.target !== null) {
          const d = s.target - s.angle;
          s.angle += d * Math.min(1, dt * 0.009);
          if (Math.abs(d) < 0.05) { s.angle = s.target; s.target = null; }
        } else if (!s.drag) {
          if (Math.abs(s.vel) > 0.002) { s.angle += s.vel * dt; s.vel *= Math.pow(0.94, dt / 16); }
          else if (!s.hover && !s.reduced) s.angle -= dt * 0.0042; // ~4.2° / s
        }
        if (ring.current) ring.current.style.transform = `translateZ(${-s.r}px) rotateY(${s.angle}deg)`;
        for (let i = 0; i < n; i++) {
          const c = cards.current[i];
          if (!c) continue;
          const a = ((i * step + s.angle) * Math.PI) / 180;
          const f = (Math.cos(a) + 1) / 2; // 1 — oldda, 0 — orqada
          c.style.transform = `rotateY(${i * step}deg) translateZ(${s.r}px)`;
          c.style.opacity = String(0.12 + 0.88 * Math.pow(f, 1.6));
          c.style.filter = `saturate(${0.4 + 0.6 * f}) blur(${(1 - f) * 1.4}px)`;
          c.style.pointerEvents = f > 0.55 ? "auto" : "none";
          c.tabIndex = f > 0.55 ? 0 : -1;
        }
        const fi = ((Math.round(-s.angle / step) % n) + n) % n;
        if (fi !== frontRef.current) { frontRef.current = fi; setFront(fi); }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [n, step]);

  const goTo = (i: number) => {
    const s = st.current;
    // eng qisqa yo'l bilan i-kartani oldga keltirish
    let t = -i * step;
    while (t - s.angle > 180) t -= 360;
    while (t - s.angle < -180) t += 360;
    s.vel = 0;
    s.target = t;
  };
  const nudge = (d: number) => goTo(((frontRef.current + d) % n + n) % n);

  const onDown = (e: React.PointerEvent) => {
    const s = st.current;
    s.drag = true; s.x0 = e.clientX; s.last = e.clientX; s.moved = 0; s.vel = 0; s.target = null;
  };
  const onMove = (e: React.PointerEvent) => {
    const s = st.current;
    if (!s.drag) return;
    const dx = e.clientX - s.last;
    s.last = e.clientX;
    s.moved += Math.abs(dx);
    if (s.moved > 6 && !(e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    s.angle += dx * 0.22;
    s.vel = (dx * 0.22) / 16;
  };
  const onUp = () => {
    const s = st.current;
    if (!s.drag) return;
    s.drag = false;
    if (Math.abs(s.vel) < 0.01) goTo(frontRef.current);
  };
  const onCard = (e: React.MouseEvent, i: number, href: string) => {
    e.preventDefault();
    if (st.current.moved > 6) return; // sudrash edi — bosish emas
    if (i !== frontRef.current) goTo(i);
    else router.push(href);
  };

  const frontStage = n ? pathPos(list[Math.min(front, n - 1)].slug).si : -1;
  const firstOf = (si: number) => list.findIndex((t) => pathPos(t.slug).si === si);

  if (!n) return null;
  return (
    <div className="car">
      <div className="car-tabs" role="tablist" aria-label="Darajalar">
        {LEARN_PATH.map((s, si) => {
          const cnt = list.filter((t) => pathPos(t.slug).si === si).length;
          if (!cnt) return null;
          return (
            <button key={s.stage} role="tab" aria-selected={frontStage === si} className={"car-tab" + (frontStage === si ? " on" : "")} style={{ ["--sc" as string]: s.color }} onClick={() => goTo(firstOf(si))}>
              <span className="car-tab-n">{si + 1}</span>
              <span className="car-tab-t"><b>{s.short}</b><small>{s.sub} · {cnt} yo&apos;nalish</small></span>
            </button>
          );
        })}
      </div>

      <div
        className="car-stage"
        ref={stage}
        onPointerEnter={(e) => { st.current.hover = true; if (e.pointerType === "mouse" && !st.current.drag) goTo(frontRef.current); }}
        onPointerLeave={() => { st.current.hover = false; onUp(); }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={(e) => { if (e.key === "ArrowLeft") { e.preventDefault(); nudge(-1); } if (e.key === "ArrowRight") { e.preventDefault(); nudge(1); } }}
        aria-roledescription="karusel"
        aria-label="Yo'nalishlar: oddiydan murakkabga"
      >
        <div className="car-orbit" aria-hidden />
        <div className="car-ring" ref={ring}>
          {list.map((t, i) => {
            const p = pathPos(t.slug);
            const sc = LEARN_PATH[p.si]?.color ?? "#64748b";
            return (
              <Link
                key={t.slug}
                href={t.href}
                ref={(el) => { cards.current[i] = el; }}
                className={"car-card" + (i === front ? " front" : "")}
                style={{ ["--sc" as string]: sc }}
                onClick={(e) => onCard(e, i, t.href)}
                draggable={false}
                aria-label={`${i + 1}. ${t.title} — ${t.count} dars`}
              >
                <span className="car-top">
                  <span className="car-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="car-lvl">{LEARN_PATH[p.si]?.short ?? "Qo'shimcha"}</span>
                </span>
                <span className="car-em" aria-hidden>{t.emoji}</span>
                <b className="car-t">{t.title}</b>
                {t.summary ? <span className="car-d">{t.summary}</span> : null}
                <span className="car-foot">
                  <span>{t.count} dars</span>
                  <span className="car-go">Boshlash →</span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="car-ctl">
        <button type="button" className="car-arrow" onClick={() => nudge(-1)} aria-label="Oldingi yo'nalish">‹</button>
        <div className="car-dots" aria-hidden>
          {list.map((t, i) => (
            <i key={t.slug} className={i === front ? "on" : ""} style={{ ["--sc" as string]: LEARN_PATH[pathPos(t.slug).si]?.color ?? "#64748b" }} />
          ))}
        </div>
        <button type="button" className="car-arrow" onClick={() => nudge(1)} aria-label="Keyingi yo'nalish">›</button>
      </div>
    </div>
  );
}
