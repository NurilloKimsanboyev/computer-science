"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, ReactNode, useEffect, useMemo, useState } from "react";
import { nav, SearchItem } from "@/lib/nav";
import { allLessons, lessonHrefs } from "@/lib/lessons";
import { lockKeyFor } from "@/lib/unlockCatalog";
import { isDynKey } from "@/lib/trackKeys";
import { markVisited, useProgress } from "@/lib/progress";
import { useMe } from "@/lib/account";
import ProgressSync from "./ProgressSync";
import AiChat from "./ai/AiChat";
import AccountMenu from "./AccountMenu";
import LangSwitch from "./LangSwitch";
import CommandPalette, { rememberVisit } from "./CommandPalette";
import { BRAND } from "@/lib/brand";
import { pathPos } from "@/lib/learnPath";
import LessonDone from "./LessonDone";
import LessonExtras from "./LessonExtras";
import { TgMark } from "./TelegramCard";
import { Logo, LogoMark } from "./Logo";
import { inScope, isLocked, refreshUnlocks, useUnlocks } from "@/lib/unlocks";

/** Dashboardda yaratilgan yo'nalishlar (menyu va qidiruv uchun) */
type TrackItem = { slug: string; kind: string; title: string; emoji: string; category: string; href: string; access: "open" | "paid"; price?: number; lesson_list: { title: string; href: string }[] };
let trackCache: TrackItem[] | null = null;
let trackAt = 0;
function useTracks(): TrackItem[] {
  const [v, set] = useState<TrackItem[]>(trackCache ?? []);
  useEffect(() => {
    if (trackCache && Date.now() - trackAt < 60_000) return;
    fetch("/api/tracks", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        trackCache = (j.items ?? []).filter((t: TrackItem) => t.kind === "custom");
        trackAt = Date.now();
        set(trackCache!);
      })
      .catch(() => undefined);
  }, []);
  return v;
}
function useTrackSearch(): SearchItem[] {
  const tracks = useTracks();
  return useMemo(
    () => tracks.flatMap((t) => [{ title: t.title, sub: `Yo'nalish · ${t.category}`, href: t.href, emoji: t.emoji }, ...t.lesson_list.map((l) => ({ title: l.title, sub: t.title, href: l.href, emoji: t.emoji }))]),
    [tracks],
  );
}

export default function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  // Kompyuterda: "rail" — ixcham ikonka paneli (standart), "open" — to'liq menyu. Tanlov eslab qolinadi.
  const [side, setSide] = useState<"rail" | "open">("rail");
  const [exp, setExp] = useState<Record<string, boolean>>({});
  const [pal, setPal] = useState(false);
  const [theme, setTheme] = useState("light");
  const progress = useProgress();
  const me = useMe();
  const u = useUnlocks();
  const tracks = useTracks();
  const trackSearch = useTrackSearch();
  // Dashboardda yaratilgan barcha e'lon qilingan yo'nalishlar (pulliklari qulf belgisi bilan)
  const customTracks = tracks;
  const lockHref = (href: string) => `/locked?l=${encodeURIComponent(lockKeyFor(href) ?? href)}`;
  const seen = new Set(progress.visited);
  const openLessons = allLessons.filter((l) => inScope(u, l.href) && !isLocked(u, l.href));
  const doneCount = openLessons.filter((l) => seen.has(l.href)).length;
  const pct = openLessons.length ? Math.round((doneCount / openLessons.length) * 100) : 0;

  // Kirish/chiqish yoki tasdiqlanishdan keyin ochiq darslar qayta olinadi
  useEffect(() => {
    if (me !== undefined) refreshUnlocks(true);
  }, [me?.id, me?.approved]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    try {
      setTheme(document.documentElement.dataset.theme || "light");
      if (localStorage.getItem("kn-side") === "open") setSide("open");
    } catch {}
  }, []);
  const setSideMode = (m: "rail" | "open") => {
    setSide(m);
    try { localStorage.setItem("kn-side", m); } catch {}
  };
  const menuClick = () => {
    if (window.matchMedia("(max-width: 900px)").matches) setMenu((m) => !m);
    else setSideMode(side === "rail" ? "open" : "rail");
  };

  useEffect(() => {
    setMenu(false);
    refreshUnlocks();
    if (lessonHrefs.has(path) || isDynKey(path)) markVisited(path);
    if (path !== "/") rememberVisit(path);
  }, [path]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPal((p) => !p);
        return;
      }
      // "/" — tezkor qidiruv (matn kiritilayotgan joyda emas)
      const t = e.target as HTMLElement | null;
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !(t && t.closest("input,textarea,select,[contenteditable]"))) {
        e.preventDefault();
        setPal(true);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const toggle = () => {
    const t = theme === "dark" ? "light" : "dark";
    setTheme(t);
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem("theme", t);
    } catch {}
  };

  // O'rganish yo'li tartibi (oddiydan murakkabga): kodda yozilgan bo'limlar va yo'nalishlar bitta ro'yxatda
  type SideItem = { key: string; rank: number; stage: string } & ({ kind: "nav"; s: (typeof nav)[number] } | { kind: "t"; t: TrackItem });
  const sideOrder: SideItem[] = [
    ...nav.map((s): SideItem => ({ kind: "nav", key: s.href, s, ...pathPos(s.href) })),
    ...customTracks.map((t): SideItem => ({ kind: "t", key: t.slug, t, ...pathPos(t.slug) })),
  ].sort((a, b) => a.rank - b.rank);
  const renderNav = (s0: (typeof nav)[number]) => {
          // Guruh talabasiga faqat o'z paketlaridagi mavzular ko'rsatiladi
          const s = { ...s0, children: s0.children.filter((c) => inScope(u, c.href)) };
          if (u?.scope && (s.children.length === 0 ? !inScope(u, s.href) || !lockKeyFor(s.href) : false)) return null;
          if (u?.scope && s0.children.length > 0 && s.children.length === 0) return null;
          const on = path === s.href || path.startsWith(s.href + "/");
          const headLocked = isLocked(u, s.href);
          const openKids = s.children.filter((c) => !isLocked(u, c.href));
          const anyOpen = !headLocked || openKids.length > 0;
          const expanded = on || !!exp[s.href];
          const check = s.children.length === 0 && seen.has(s.href) && <span className="nav-check">✓</span>;
          return (
            <div className="navsec" key={s.href}>
              {!anyOpen ? (
                <Link href={lockHref(s.href)} className="navhead locked" title="Obuna bilan ochiladi">
                  <span>🔒</span> {s.label} <span className="nav-star">⭐</span>
                </Link>
              ) : headLocked ? (
                <button type="button" className={`navhead navbtn${on ? " on" : ""}`} onClick={() => setExp((x) => ({ ...x, [s.href]: !expanded }))}>
                  <span>{s.emoji}</span> {s.label} <span className="nav-check">{expanded ? "▾" : "▸"}</span>
                </button>
              ) : (
                <Link href={s.href} className={`navhead${on ? " on" : ""}`}>
                  <span>{s.emoji}</span> {s.label}
                  {check}
                </Link>
              )}
              {anyOpen &&
                expanded &&
                s.children.map((c) =>
                  isLocked(u, c.href) ? (
                    <Link key={c.href} href={lockHref(c.href)} className="navlink locked" title="Obuna bilan ochiladi">
                      🔒 {c.label}
                    </Link>
                  ) : (
                    <Link key={c.href} href={c.href} className={`navlink${path === c.href ? " on" : ""}`}>
                      {c.emoji} {c.label}
                      {seen.has(c.href) && <span className="nav-check"> ✓</span>}
                    </Link>
                  ),
                )}
            </div>
          );
        };
  const renderTrack = (t: TrackItem) => {
          const on = path.startsWith(t.href);
          const open = on || !!exp[t.href];
          return (
            <div className="navsec" key={t.slug}>
              <button type="button" className={`navhead navbtn${on ? " on" : ""}`} onClick={() => setExp((x) => ({ ...x, [t.href]: !open }))}>
                <span>{t.emoji}</span> {t.title} {t.access === "paid" && <span className="nav-star" title="Obuna bilan">⭐</span>}<span className="nav-check">{open ? "▾" : "▸"}</span>
              </button>
              {open && (
                <>
                  <Link href={t.href} className={`navlink${path === t.href ? " on" : ""}`}>📋 Yo&apos;nalish sahifasi</Link>
                  {t.lesson_list.map((l) =>
                    isLocked(u, l.href) ? (
                      <Link key={l.href} href={lockHref(l.href)} className="navlink locked" title="Obuna bilan ochiladi">🔒 {l.title}</Link>
                    ) : (
                      <Link key={l.href} href={l.href} className={`navlink${path === l.href ? " on" : ""}`}>
                        {l.title}
                        {seen.has(l.href) && <span className="nav-check"> ✓</span>}
                      </Link>
                    ),
                  )}
                </>
              )}
            </div>
          );
        };
  const railNav = (s0: (typeof nav)[number]) => {
            const kids = s0.children.filter((c) => inScope(u, c.href));
            if (u?.scope && (kids.length === 0 ? !inScope(u, s0.href) || !lockKeyFor(s0.href) : false)) return null;
            if (u?.scope && s0.children.length > 0 && kids.length === 0) return null;
            const on = path === s0.href || path.startsWith(s0.href + "/");
            const allLocked = isLocked(u, s0.href) && kids.every((c) => isLocked(u, c.href));
            return (
              <RailItem key={s0.href} href={allLocked ? lockHref(s0.href) : s0.href} emoji={allLocked ? "🔒" : s0.emoji} label={s0.label} on={on}
                kids={kids.map((c) => ({ id: c.href, href: isLocked(u, c.href) ? lockHref(c.href) : c.href, label: c.label, emoji: isLocked(u, c.href) ? "🔒" : c.emoji, on: path === c.href, done: seen.has(c.href) }))} />
            );
          };
  const railTrack = (t: TrackItem) => (
            <RailItem key={t.slug} href={t.href} emoji={t.emoji} label={t.title} on={path.startsWith(t.href)}
              kids={t.lesson_list.map((l) => ({ id: l.href, href: isLocked(u, l.href) ? lockHref(l.href) : l.href, label: l.title, emoji: isLocked(u, l.href) ? "🔒" : undefined, on: path === l.href, done: seen.has(l.href) }))} />
          );

  return (
    <div className={`app${side === "rail" ? " is-rail" : ""}`}>
      <a href="#main" className="skip-link">Asosiy mazmunga o&apos;tish</a>
      <nav className="rail" aria-label="Bo'limlar">
        <Link href="/" className="rail-logo svg" title={BRAND.name} aria-label={BRAND.name}><LogoMark size={42} /></Link>
        <button type="button" className="rail-toggle" onClick={() => setSideMode("open")} title="Menyuni ochish" aria-label="Menyuni ochish">»</button>
        <div className="rail-list">
          <RailItem href="/yonalish" emoji="🧭" label="Barcha yo'nalishlar" on={path.startsWith("/yonalish")} />
          <RailItem href="/lugat" emoji="📖" label="AKT atamalari" on={path.startsWith("/lugat")} />
          {sideOrder.map((o, i) => (
            <Fragment key={o.key}>
              {o.stage !== sideOrder[i - 1]?.stage && <span className="rail-sep" title={o.stage} />}
              {o.kind === "nav" ? railNav(o.s) : railTrack(o.t)}
            </Fragment>
          ))}
        </div>
        <a href={BRAND.telegram} target="_blank" rel="noopener noreferrer" className="rail-tg" title="Telegram kanalimiz" aria-label="Telegram kanalimiz">
          <TgMark />
        </a>
        <div className="rail-prog" title={`Progress: ${doneCount} / ${u && !u.all ? openLessons.length : allLessons.length} dars`} style={{ ["--p" as string]: `${pct}` }}>
          <span>{pct}%</span>
        </div>
      </nav>
      <aside className={`side${menu ? " open" : ""}`}>
        <button type="button" className="side-collapse" onClick={() => setSideMode("rail")} title="Menyuni yig'ish" aria-label="Menyuni yig'ish">«</button>
        <Link href="/" className="brand">
          <Logo size={36} sub={BRAND.tagline} />
        </Link>
        <div className="sidebar-progress">
          {u && !u.all ? `Ochiq darslar: ${doneCount} / ${openLessons.length} ko'rildi` : `Progress: ${doneCount} / ${allLessons.length} dars (${pct}%)`}
          <div className="progress">
            <i style={{ width: `${pct}%` }} />
          </div>
        </div>
        {me && !me.approved && me.plan !== "self" && <div className="msg" style={{ margin: "0 6px 10px", fontSize: ".82rem" }}>⏳ Ustoz hisobingizni tasdiqlashini kuting.</div>}
        <Link href="/yonalish" className={`navhead${path.startsWith("/yonalish") ? " on" : ""}`}>
          <span>🧭</span> Barcha yo&apos;nalishlar
        </Link>
        <Link href="/lugat" className={`navhead${path.startsWith("/lugat") ? " on" : ""}`}>
          <span>📖</span> AKT atamalari
        </Link>
        {u?.who === "admin" && (
          <div className="msg" style={{ margin: "0 6px 10px", fontSize: ".8rem" }}>
            👁️ <b>Ustoz rejimi:</b> sizga hamma darslar ochiq. O'quvchilarga ⭐ obuna kurslari yopiq ko'rinadi —
            tekshirish uchun inkognito oynada oching.
          </div>
        )}
        {sideOrder.map((o, i) => (
          <Fragment key={o.key}>
            {o.stage !== sideOrder[i - 1]?.stage && <div className="nav-stage">{o.stage}</div>}
            {o.kind === "nav" ? renderNav(o.s) : renderTrack(o.t)}
          </Fragment>
        ))}
        <a href={BRAND.telegram} target="_blank" rel="noopener noreferrer" className="side-tg">
          <TgMark /> <span><b>Telegram kanalimiz</b></span>
        </a>
        <p style={{ color: "var(--muted)", fontSize: ".78rem", padding: "10px 10px 0" }}>
          <Link href="/subscribe">⭐ Obuna va maxsus kurslar</Link>
          <br />
          <Link href="/courses">📄 Kurslar va o'quv rejalar</Link>
        </p>
      </aside>
      <div>
        <div className="topbar">
          <button className="iconbtn menubtn" onClick={menuClick} aria-label="Menyu" title="Menyu">
            ☰
          </button>
          <button className="searchbtn" onClick={() => setPal(true)} aria-label="Qidirish (Ctrl + K)" aria-haspopup="dialog">
            🔍 <span style={{ flex: 1, textAlign: "left" }}>Dars, atama yoki o&apos;yin qidirish…</span>
            <span className="kbd">
              <kbd>Ctrl</kbd>
              <kbd>K</kbd>
            </span>
          </button>
          <LangSwitch />
          <button className="iconbtn" onClick={toggle} aria-label="Kun / tun rejimi" title="Kun / tun rejimi">
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
          <AccountMenu me={me} u={u} />
        </div>
        <main id="main" tabIndex={-1}>
          {children}
          <LessonExtras />
          <LessonDone />
        </main>
      </div>
      <ProgressSync />
      <AiChat me={me} />
      {pal && <CommandPalette onClose={() => setPal(false)} extra={trackSearch} />}
    </div>
  );
}

type RailKid = { id: string; href: string; label: string; emoji?: string; on: boolean; done: boolean };
/** Ixcham paneldagi bitta bo'lim: ikonka + ustiga kelganda nomi va darslar ro'yxati */
function RailItem({ href, emoji, label, on, kids = [] }: { href: string; emoji: string; label: string; on: boolean; kids?: RailKid[] }) {
  return (
    <div className={`rail-item${on ? " on" : ""}`}>
      <Link href={href} className="rail-btn" aria-label={label}>
        <span aria-hidden>{emoji}</span>
      </Link>
      <div className="rail-fly" role="menu">
        <Link href={href} className="rail-fly-head">{label}</Link>
        {kids.length > 0 && (
          <div className="rail-fly-list">
            {kids.map((k) => (
              <Link key={k.id} href={k.href} className={`rail-fly-link${k.on ? " on" : ""}`}>
                {k.emoji && <span aria-hidden>{k.emoji}</span>} <span className="rail-fly-t">{k.label}</span>
                {k.done && <span className="nav-check">✓</span>}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

