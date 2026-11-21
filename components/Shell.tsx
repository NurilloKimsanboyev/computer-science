"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { nav, searchIndex } from "@/lib/nav";
import { allLessons, lessonHrefs } from "@/lib/lessons";
import { lockKeyFor } from "@/lib/unlockCatalog";
import { markVisited, replaceProgress, useProgress } from "@/lib/progress";
import { emptyProgress } from "@/lib/progressMerge";
import { logout, useMe } from "@/lib/account";
import ProgressSync from "./ProgressSync";
import AiChat from "./ai/AiChat";
import LessonDone from "./LessonDone";
import { fmtDate } from "@/lib/format";
import { inScope, isLocked, refreshUnlocks, useUnlocks } from "@/lib/unlocks";

function Palette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const u = useUnlocks();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const items = useMemo(() => {
    const t = q.trim().toLowerCase();
    const pool = searchIndex.filter((s) => inScope(u, s.href.split("?")[0]));
    const list = t ? pool.filter((s) => `${s.title} ${s.sub}`.toLowerCase().includes(t)) : pool.slice(0, 12);
    return list.slice(0, 30);
  }, [q, u]);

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
          placeholder="Qidirish: protsessor, Ctrl + C, Excel, Windows o'rnatish…"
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
  const [theme, setTheme] = useState("dark");
  const progress = useProgress();
  const me = useMe();
  const u = useUnlocks();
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
      setTheme(document.documentElement.dataset.theme || "dark");
    } catch {}
  }, []);

  useEffect(() => {
    setMenu(false);
    refreshUnlocks();
    if (lessonHrefs.has(path)) markVisited(path);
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
          <span className="logo">💻</span>
          <span>
            Kompyuter
            <br />
            Akademiyasi
          </span>
        </Link>
        <div className="sidebar-progress">
          {u && !u.all ? `Ochiq darslar: ${doneCount} / ${openLessons.length} ko'rildi` : `Progress: ${doneCount} / ${allLessons.length} dars (${pct}%)`}
          <div className="progress">
            <i style={{ width: `${pct}%` }} />
          </div>
        </div>
        <div className="account">
          {me === undefined ? null : me ? (
            <>
              <div className="who">
                <span>👤</span>
                <div>
                  <b>{me.name}</b>
                  <small>{me.plan === "self" ? (u?.paid ? `Obuna: ${fmtDate(u.paid_until)} gacha` : "Mustaqil · sinov rejimi") : me.groups?.length ? me.groups.map((g) => g.name).join(", ") : me.group?.name ?? "Guruhsiz"}</small>
                </div>
              </div>
              {!me.approved && me.plan !== "self" && <div className="msg" style={{ margin: "0 0 10px", fontSize: ".82rem" }}>⏳ Ustoz hisobingizni tasdiqlashini kuting.</div>}
              <div className="row" style={{ gap: 8 }}>
                {me.plan === "self" ? (
                  <>
                    <Link href="/learn" className={`btn${path === "/learn" ? " pri" : ""}`} style={{ padding: "6px 12px", fontSize: ".85rem" }}>🗺️ Mening yo'lim</Link>
                    {!u?.paid && <Link href="/subscribe" className={`btn${path === "/subscribe" ? " pri" : ""}`} style={{ padding: "6px 12px", fontSize: ".85rem" }}>💳 Obuna</Link>}
                  </>
                ) : (
                  <Link href="/assignments" className={`btn${path.startsWith("/assignments") ? " pri" : ""}`} style={{ padding: "6px 12px", fontSize: ".85rem" }}>
                    📝 Topshiriqlar
                  </Link>
                )}
                <button
                  className="btn"
                  style={{ padding: "6px 12px", fontSize: ".85rem" }}
                  onClick={async () => {
                    await logout();
                    replaceProgress(emptyProgress());
                    refreshUnlocks(true);
                  }}
                >
                  Chiqish
                </button>
              </div>
            </>
          ) : (
            <Link href="/login" className="btn pri" style={{ width: "100%", justifyContent: "center", textAlign: "center" }}>
              🔑 Kirish / Ro'yxatdan o'tish
            </Link>
          )}

        </div>
        {u?.who === "admin" && (
          <div className="msg" style={{ margin: "0 6px 10px", fontSize: ".8rem" }}>
            👁️ <b>Ustoz rejimi:</b> sizga hamma darslar ochiq ko'rinadi. Talabalarga faqat siz ochgan darslar ochiq.
            Talaba ko'rinishini tekshirish uchun inkognito oynada talaba sifatida kiring.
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
                <span className="navhead disabled" aria-disabled="true" title="Ustoz bu bo'limni hali ochmagan">
                  <span>🔒</span> {s.label}
                </span>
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
                    <span key={c.href} className="navlink disabled" aria-disabled="true" title="Ustoz bu darsni hali ochmagan">
                      🔒 {c.label}
                    </span>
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
        <p style={{ color: "var(--muted)", fontSize: ".78rem", padding: "10px 10px 0" }}>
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
          <button className="iconbtn" onClick={toggle} aria-label="Mavzu">
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </div>
        <main>
          {children}
          <LessonDone />
        </main>
      </div>
      <ProgressSync />
      <AiChat me={me} />
      {pal && <Palette onClose={() => setPal(false)} />}
    </div>
  );
}
