"use client";
import { useRouter } from "next/navigation";
import { Fragment, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { searchIndex, SearchItem } from "@/lib/content/catalog/nav";
import { matches, norm } from "@/lib/i18n/translit";
import { GLOSSARY } from "@/lib/content/lessons/glossary";
import { inScope, isLocked, useUnlocks } from "@/lib/content/catalog/unlocks";
import { isMiniApp } from "@/lib/telegram/miniapp";

/* Qidiruv oynasi (Ctrl + K yoki "/"): bo'limlar bo'yicha guruhlangan natijalar,
   so'nggi ko'rilganlar, tezkor havolalar va AKT atamalari. */

const RECENT_KEY = "recent-pages";

const GROUPS: [string, string][] = [
  ["/yonalish", "Yo'nalishlar"],
  ["/hardware", "Kompyuter qismlari"],
  ["/office", "Word · Excel · PowerPoint"],
  ["/install", "OS o'rnatish"],
  ["/windows", "Windows bilan ishlash"],
  ["/internet", "Internet"],
  ["/security", "Xavfsizlik"],
  ["/files", "Fayllar va jildlar"],
  ["/networks", "Kompyuter tarmoqlari"],
  ["/programming", "Dasturlash"],
  ["/ai", "Sun'iy intellekt"],
  ["/typing/games", "Typing o'yinlari"],
  ["/typing", "Typing"],
  ["/quiz", "Quiz va mashqlar"],
  ["/shortcuts", "Shortkeylar"],
  ["/lugat", "AKT atamalari"],
  ["/builder", "Simulyatorlar"],
];
const groupOf = (href: string) => GROUPS.find(([p]) => href === p || href.startsWith(p + "/") || href.startsWith(p + "?"))?.[1] ?? "Boshqa";

const QUICK: SearchItem[] = [
  { title: "Barcha yo'nalishlar", sub: "Kurslar katalogi", href: "/yonalish", emoji: "🧭" },
  { title: "Typing o'yinlari", sub: "Yulduz otish, Kamonchi va boshqalar", href: "/typing/games", emoji: "🎮" },
  { title: "AKT atamalari lug'ati", sub: "O'zbekcha · English · Русский", href: "/lugat", emoji: "📖" },
  { title: "Shortkeylar", sub: "Windows va macOS tugmalar birikmasi", href: "/shortcuts", emoji: "⌨️" },
  { title: "Kompyuter yig'ish (3D)", sub: "Simulyator", href: "/builder", emoji: "🔧" },
  { title: "Obuna va maxsus kurslar", sub: "Narxlar va to'lov", href: "/subscribe", emoji: "⭐" },
];

const TERMS: SearchItem[] = GLOSSARY.map((t) => ({
  title: t.uz,
  sub: `Atama · ${t.en} · ${t.ru}`,
  href: `/lugat?q=${encodeURIComponent(t.uz.split(",")[0].trim())}`,
  emoji: "📖",
}));

export function rememberVisit(href: string) {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    const next = [href, ...list.filter((h) => h !== href)].slice(0, 8);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {}
}

function recent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

/** Mos kelgan joyni ajratib ko'rsatadi (lotin yozuvida) */
function hl(text: string, q: string): ReactNode {
  const w = q.trim().split(/\s+/)[0];
  if (!w) return text;
  const i = text.toLowerCase().indexOf(w.toLowerCase());
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + w.length)}</mark>
      {text.slice(i + w.length)}
    </>
  );
}

type Row = SearchItem & { group: string };

export default function CommandPalette({ onClose, extra }: { onClose: () => void; extra: SearchItem[] }) {
  const router = useRouter();
  const u = useUnlocks();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [rec, setRec] = useState<string[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setRec(recent());
    inputRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  const pool = useMemo(() => {
    const seen = new Set<string>();
    const all: SearchItem[] = [];
    const mini = isMiniApp(); // Mini App'da Typing yo'q
    for (const it of [...extra, ...searchIndex.filter((s) => inScope(u, s.href.split("?")[0])), ...QUICK]) {
      if (seen.has(it.href) || (mini && it.href.startsWith("/typing"))) continue;
      seen.add(it.href);
      all.push(it);
    }
    return all;
  }, [u, extra]);

  const rows: Row[] = useMemo(() => {
    const t = q.trim();
    if (!t) {
      const byHref = new Map(pool.map((p) => [p.href, p]));
      const r = rec.map((h) => byHref.get(h)).filter((x): x is SearchItem => !!x).slice(0, 5).map((x) => ({ ...x, group: "So'nggi ko'rilganlar" }));
      return [...r, ...QUICK.filter((x) => !r.some((y) => y.href === x.href) && !(isMiniApp() && x.href.startsWith("/typing"))).map((x) => ({ ...x, group: "Tezkor o'tish" }))];
    }
    const nq = norm(t);
    const score = (s: SearchItem) => {
      const nt = norm(s.title);
      if (nt.startsWith(nq)) return 0;
      if (nt.includes(nq)) return 1;
      if (matches(s.title, t)) return 2;
      return 3;
    };
    const found = [...pool, ...TERMS]
      .filter((s) => matches(`${s.title} ${s.sub}`, t))
      .map((s) => ({ s, k: score(s), g: s.href.startsWith("/lugat?") ? "AKT atamalari" : groupOf(s.href) }))
      .sort((a, b) => a.k - b.k)
      .slice(0, 60);
    // guruhlar — eng yaxshi natija bergan guruh birinchi
    const order: string[] = [];
    for (const f of found) if (!order.includes(f.g)) order.push(f.g);
    const out: Row[] = [];
    for (const g of order) {
      const items = found.filter((f) => f.g === g).slice(0, g === "AKT atamalari" ? 4 : 8);
      for (const f of items) out.push({ ...f.s, group: g });
    }
    return out;
  }, [q, pool, rec]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-i="${sel}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  const open = (href: string) => {
    if (isLocked(u, href)) return;
    onClose();
    router.push(href);
  };

  const total = rows.length;
  let lastGroup = "";

  return (
    <div className="overlay pal-overlay" onMouseDown={onClose}>
      <div className="palette pal2" role="dialog" aria-modal="true" aria-label="Sayt bo'yicha qidirish" onMouseDown={(e) => e.stopPropagation()}>
        <div className="pal-head">
          <span className="pal-ico" aria-hidden>🔍</span>
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls="pal-list"
            aria-activedescendant={total ? `pal-${sel}` : undefined}
            aria-autocomplete="list"
            placeholder="Dars, atama, shortkey yoki o'yin qidiring…"
            value={q}
            onChange={(e) => { setQ(e.target.value); setSel(0); }}
            onKeyDown={(e) => {
              if (e.key === "Escape") { e.preventDefault(); onClose(); }
              if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => (total ? (s + 1) % total : 0)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => (total ? (s - 1 + total) % total : 0)); }
              if (e.key === "Enter" && rows[sel]) { e.preventDefault(); open(rows[sel].href); }
            }}
          />
          {q && <button type="button" className="pal-clear" onClick={() => { setQ(""); inputRef.current?.focus(); }} aria-label="Tozalash">✕</button>}
          <kbd className="pal-esc">Esc</kbd>
          <button type="button" className="pal-close" onClick={onClose} aria-label="Qidiruvni yopish">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div className="plist pal-list" id="pal-list" role="listbox" ref={listRef}>
          {rows.map((it, i) => {
            const locked = isLocked(u, it.href);
            const head = it.group !== lastGroup;
            lastGroup = it.group;
            return (
              <Fragment key={it.href + i}>
                {head && <div className="pal-group" role="presentation">{it.group}</div>}
                <div
                  id={`pal-${i}`}
                  data-i={i}
                  role="option"
                  aria-selected={i === sel}
                  aria-disabled={locked || undefined}
                  className={`pitem${i === sel ? " sel" : ""}${locked ? " disabled" : ""}`}
                  onMouseMove={() => sel !== i && setSel(i)}
                  onClick={() => open(it.href)}
                >
                  <span className="pal-emoji" aria-hidden>{locked ? "🔒" : it.emoji}</span>
                  <div className="pal-txt">
                    <span>{hl(it.title, q)}</span>
                    <small>{it.sub}</small>
                  </div>
                  {i === sel && <span className="pal-enter" aria-hidden>↵</span>}
                </div>
              </Fragment>
            );
          })}
          {total === 0 && (
            <div className="pal-empty">
              <b>«{q}» bo&apos;yicha hech narsa topilmadi</b>
              <span>Boshqacha yozib ko&apos;ring (masalan, inglizcha yoki kirillcha) yoki <button type="button" className="linkbtn" onClick={() => open("/yonalish")}>barcha yo&apos;nalishlar</button>ni oching.</span>
            </div>
          )}
        </div>
        <div className="pal-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> tanlash</span>
          <span><kbd>↵</kbd> ochish</span>
          <span><kbd>Esc</kbd> yopish</span>
          <span className="pal-count">{q ? `${total} ta natija` : "Lotin va kirill yozuvida qidiradi"}</span>
        </div>
      </div>
    </div>
  );
}
