"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { nav, SearchItem } from "@/lib/content/catalog/nav";
import { lessonHrefs } from "@/lib/content/lessons/lessons";
import { lockKeyFor } from "@/lib/content/catalog/unlockCatalog";
import { isDynKey } from "@/lib/content/catalog/trackKeys";
import { markVisited, useProgress } from "@/lib/progress/progress";
import { avgPct, countable, lessonScore, MASTERED_PCT } from "@/lib/progress/mastery";
import LessonCheck from "@/features/learn/LessonCheck";
import { useMe } from "@/lib/progress/account";
import ProgressSync from "./ProgressSync";
import AiChat from "@/features/ai/AiChat";
import AccountMenu from "./AccountMenu";
import LangSwitch from "./LangSwitch";
import MiniTheme from "./MiniTheme";
import CommandPalette, { rememberVisit } from "./CommandPalette";
import { BRAND } from "@/lib/utils/brand";
import { LEARN_PATH, pathPos } from "@/lib/content/catalog/learnPath";
import LessonDone from "@/features/learn/LessonDone";
import LessonExtras from "@/features/learn/LessonExtras";
import { Logo } from "./Logo";
import ServicesMenu, { SERVICES } from "./ServicesMenu";
import { inScope, isLocked, refreshUnlocks, useUnlocks } from "@/lib/content/catalog/unlocks";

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
  // Kurs ichidagi chap menyu (kompyuterda): ochiq yoki yig'ilgan — tanlov eslab qolinadi
  const [cside, setCside] = useState<"open" | "closed">("open");
  const [pal, setPal] = useState(false);
  const [theme, setTheme] = useState("light");
  const progress = useProgress();
  const me = useMe();
  const u = useUnlocks();
  const tracks = useTracks();
  const trackSearch = useTrackSearch();
  // Dashboardda yaratilgan barcha e'lon qilingan yo'nalishlar (pulliklari qulf belgisi bilan)
  const customTracks = tracks;
  const guest = u?.who === "guest";
  // mehmon uchun yopiq dars → kirish sahifasi (kirgach o'sha darsga qaytadi); a'zo uchun → obuna sahifasi
  const lockHref = (href: string) => (guest ? `/login?next=${encodeURIComponent(href)}&why=guest` : `/locked?l=${encodeURIComponent(lockKeyFor(href) ?? href)}`);

  // Kirish/chiqish yoki tasdiqlanishdan keyin ochiq darslar qayta olinadi
  useEffect(() => {
    if (me !== undefined) refreshUnlocks(true);
  }, [me?.id, me?.approved]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    try {
      setTheme(document.documentElement.dataset.theme || "light");
      if (localStorage.getItem("kn-cside") === "closed") setCside("closed");
    } catch {}
  }, []);
  const menuClick = () => {
    if (window.matchMedia("(max-width: 900px)").matches) setMenu((m) => !m);
    else {
      const m = cside === "open" ? "closed" : "open";
      setCside(m);
      try { localStorage.setItem("kn-cside", m); } catch {}
    }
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

  // ===== Joriy kurs: chap menyu faqat kurs ichida va faqat shu kursning darslari bilan chiqadi =====
  type CLesson = { id: string; href: string; raw: string; label: string; emoji?: string; locked: boolean; done: boolean; pct: number | null; on: boolean };
  type Course = { key: string; title: string; emoji: string; href: string; color: string; paid: boolean; lessons: CLesson[] };
  const course: Course | null = useMemo(() => {
    const mk = (key: string, title: string, emoji: string, href: string, paid: boolean, list: { href: string; label: string; emoji?: string }[]): Course => ({
      key, title, emoji, href, paid,
      color: LEARN_PATH[pathPos(key).si]?.color ?? "#2563EB",
      lessons: list.map((l, i) => { const sc = countable(l.href) ? lessonScore(progress, l.href) : null; return { id: `${i}:${l.href}`, href: isLocked(u, l.href) ? lockHref(l.href) : l.href, raw: l.href, label: l.label, emoji: l.emoji, locked: isLocked(u, l.href), done: sc !== null && sc >= MASTERED_PCT, pct: sc, on: path === l.href }; }),
    });
    const s = nav.find((x) => x.children.length > 1 && (path === x.href || path.startsWith(x.href + "/") || x.children.some((c) => c.href === path)));
    if (s) return mk(s.href, s.label, s.emoji, s.href, false, s.children.filter((c) => inScope(u, c.href)));
    const t = customTracks.find((x) => path === x.href || path.startsWith(x.href + "/"));
    if (t && t.lesson_list.length > 1) return mk(t.slug, t.title, t.emoji, t.href, t.access === "paid", t.lesson_list.map((l) => ({ href: l.href, label: l.title })));
    return null;
  }, [path, u, customTracks, progress.mastery, progress.typing]); // eslint-disable-line react-hooks/exhaustive-deps
  const cDone = course ? course.lessons.filter((l) => l.done).length : 0;
  const cCount = course ? course.lessons.filter((l) => l.pct !== null).length : 0;
  const cPct = course ? avgPct(progress, course.lessons.map((l) => l.raw)) : 0;
  const cIdx = course ? course.lessons.findIndex((l) => l.on) : -1;

  const topLinks = [
    { href: "/yonalish", t: "Yo'nalishlar", on: path.startsWith("/yonalish") && !course },
    { href: "/#amaliyot", t: "Amaliyot", on: false },
    { href: "/courses", t: "Kurslar", on: path.startsWith("/courses") },
    { href: "/speaking", t: "Speaking", on: path.startsWith("/speaking") },
  ];

  const courseNav = course && (
    <nav className="cs-in" aria-label={`${course.title} — darslar`} style={{ ["--cc" as string]: course.color }}>
      <Link href="/yonalish" className="cs-back">← Barcha yo&apos;nalishlar</Link>
      <Link href={course.href} className="cs-head">
        <span className="cs-em" aria-hidden>{course.emoji}</span>
        <span className="cs-tt"><b>{course.title}</b><small>{course.lessons.length} dars</small></span>
      </Link>
      <div className="cs-prog">
        <span>{cDone} / {cCount} dars o&apos;zlashtirildi</span><b>{cPct}%</b>
        <span className="cs-bar"><i style={{ width: `${cPct}%` }} /></span>
      </div>
      <ol className="cs-list">
        {course.lessons.map((l, i) => (
          <li key={l.id}>
            <Link href={l.href} className={`cs-l${l.on ? " on" : ""}${l.done ? " done" : ""}${l.locked ? " locked" : ""}`} aria-current={l.on ? "page" : undefined} title={l.locked ? (guest ? "Tizimga kirgach ochiladi" : "Obuna bilan ochiladi") : undefined}>
              <span className="cs-n" aria-hidden>{l.locked ? "🔒" : l.done ? "✓" : i + 1}</span>
              <span className="cs-lt">{l.label}</span>
              {!l.locked && l.pct !== null && l.pct > 0 && !l.done && <span className="cs-pc" title="O'zlashtirish">{l.pct}%</span>}
            </Link>
          </li>
        ))}
      </ol>
      {cIdx >= 0 && cIdx < course.lessons.length - 1 && (
        <Link href={course.lessons[cIdx + 1].href} className="cs-next">Keyingi dars: <b>{course.lessons[cIdx + 1].label}</b> →</Link>
      )}
    </nav>
  );

  return (
    <div className={`ub${course ? " has-course" : ""}${course && cside === "closed" ? " cs-closed" : ""}`}>
      <a href="#main" className="skip-link">Asosiy mazmunga o&apos;tish</a>
      <header className="topbar ub-top">
        <button className="iconbtn menubtn" onClick={menuClick} aria-label="Menyu" title={course ? "Kurs darslari" : "Menyu"} aria-expanded={menu}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
        <Link href="/" className="tb-logo" aria-label={`${BRAND.name} — bosh sahifa`}>
          <Logo size={32} />
        </Link>
        <nav className="tb-nav" aria-label="Asosiy menyu">
          {topLinks.map((x) => (
            <Link key={x.href} href={x.href} className={x.on ? "on" : undefined} aria-current={x.on ? "page" : undefined}>{x.t}</Link>
          ))}
          <ServicesMenu />
        </nav>
        <button className="searchbtn" onClick={() => setPal(true)} aria-label="Qidirish (Ctrl + K)" aria-haspopup="dialog">
          🔍 <span style={{ flex: 1, textAlign: "left" }}>Dars yoki atama qidirish…</span>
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
      </header>

      {/* Telefonda: ☰ — asosiy havolalar va (kurs ichida bo'lsa) kurs darslari */}
      <div className={`ub-drawer${menu ? " open" : ""}`} onClick={(e) => { if (e.target === e.currentTarget) setMenu(false); }}>
        <div className="ub-drawer-in">
          <nav className="ub-dnav" aria-label="Asosiy menyu">
            {topLinks.map((x) => <Link key={x.href} href={x.href} className={x.on ? "on" : undefined}>{x.t}</Link>)}
            <div className="ub-dsub">Xizmatlar</div>
            {SERVICES.map((x) => <Link key={x.href} href={x.href} className={path === x.href ? "on" : undefined}>{x.icon} {x.t}</Link>)}
            <MiniTheme />
          </nav>
          {courseNav}
        </div>
      </div>

      <div className="ub-body">
        {course && <aside className="cside">{courseNav}</aside>}
        <main id="main" tabIndex={-1}>
          {me && !me.approved && me.plan !== "self" && <div className="msg" style={{ marginBottom: 14 }}>⏳ Ustoz hisobingizni tasdiqlashini kuting.</div>}
          {children}
          <LessonCheck />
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
