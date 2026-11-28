"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { nav, searchIndex, SearchItem } from "@/lib/nav";
import { matches } from "@/lib/translit";
import { allLessons, lessonHrefs } from "@/lib/lessons";
import { lockKeyFor } from "@/lib/unlockCatalog";
import { isDynKey } from "@/lib/trackKeys";
import { markVisited, useProgress } from "@/lib/progress";
import { useMe } from "@/lib/account";
import ProgressSync from "./ProgressSync";
import AiChat from "./ai/AiChat";
import AccountMenu from "./AccountMenu";
import ScriptSwitch from "./ScriptSwitch";
import { BRAND } from "@/lib/brand";
import LessonDone from "./LessonDone";
import LessonExtras from "./LessonExtras";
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

function Palette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const u = useUnlocks();
  const extra = useTrackSearch();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const items = useMemo(() => {
    const t = q.trim().toLowerCase();
    const pool = [...searchIndex.filter((s) => inScope(u, s.href.split("?")[0])), ...extra];
    const list = t ? pool.filter((s) => matches(`${s.title} ${s.sub}`, t)) : pool.slice(0, 12);
    return list.slice(0, 30);
  }, [q, u, extra]);

  const open = (href: string) => {
    if (isLocked(u, href)) return;
    onClose();
    router.push(href);
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="palette" onClick={(e) => e.stopPropagation()}>
        <input
          autoFocus
          placeholder="Qidirish (lotin yoki kirill): protsessor, Excel, Python…"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setSel(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, items.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
            if (e.key === "Enter" && items[sel]) open(items[sel].href);
          }}
        />
        <div className="plist">
          {items.map((it, i) => (
            <div key={it.href + i} className={`pitem${i === sel ? " sel" : ""}${isLocked(u, it.href) ? " disabled" : ""}`} onMouseEnter={() => setSel(i)} onClick={() => open(it.href)}>
              <span style={{ fontSize: "1.4rem" }}>{isLocked(u, it.href) ? "🔒" : it.emoji}</span>
              <div>
                {it.title}
                <small>{it.sub}</small>
              </div>
            </div>
          ))}
          {items.length === 0 && <div className="pitem">Hech narsa topilmadi</div>}
        </div>
      </div>
    </div>
  );
}

export default function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const [exp, setExp] = useState<Record<string, boolean>>({});
  const [pal, setPal] = useState(false);
  const [theme, setTheme] = useState("light");
  const progress = useProgress();
  const me = useMe();
  const u = useUnlocks();
  const tracks = useTracks();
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
    } catch {}
  }, []);

  useEffect(() => {
    setMenu(false);
    refreshUnlocks();
    if (lessonHrefs.has(path) || isDynKey(path)) markVisited(path);
  }, [path]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPal((p) => !p);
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

  return (
    <div className="app">
      <aside className={`side${menu ? " open" : ""}`}>
        <Link href="/" className="brand">
          <span className="logo">{BRAND.logo}</span>
          <span>
            {BRAND.name}
            <br />
            <small style={{ fontWeight: 500, fontSize: ".72rem", color: "var(--muted)" }}>{BRAND.tagline}</small>
          </span>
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
        {nav.map((s0) => {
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
        })}
        {customTracks.map((t) => {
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
        })}
        <p style={{ color: "var(--muted)", fontSize: ".78rem", padding: "10px 10px 0" }}>
          <Link href="/subscribe">⭐ Obuna va maxsus kurslar</Link>
          <br />
          <Link href="/courses">📄 Kurslar va o'quv rejalar</Link>
        </p>
      </aside>
      <div>
        <div className="topbar">
          <button className="iconbtn menubtn" onClick={() => setMenu((m) => !m)} aria-label="Menyu">
            ☰
          </button>
          <button className="searchbtn" onClick={() => setPal(true)}>
            🔍 <span style={{ flex: 1, textAlign: "left" }}>Qidirish…</span>
            <span className="kbd">
              <kbd>Ctrl</kbd>
              <kbd>K</kbd>
            </span>
          </button>
          <ScriptSwitch />
          <button className="iconbtn" onClick={toggle} aria-label="Kun / tun rejimi" title="Kun / tun rejimi">
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
          <AccountMenu me={me} u={u} />
        </div>
        <main>
          {children}
          <LessonExtras />
          <LessonDone />
        </main>
      </div>
      <ProgressSync />
      <AiChat me={me} />
      {pal && <Palette onClose={() => setPal(false)} />}
    </div>
  );
}
