"use client";
// /english boshi: "Ingliz tili markazi" 3D zali yoki oddiy ro'yxat. Zonalar ikkala ko'rinishda ham bir xil panelda ochiladi.
// Ochiq zona manzilda saqlanadi (#library, #book=alice-in-wonderland): orqaga tugmasi panelni yopadi, havolani ulashsa bo'ladi.
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { useEn } from "@/lib/english/client";
import { ZONES, type ZoneId } from "@/lib/english/hub";
import { bookById } from "@/lib/english/library";
import { loadEnVoice } from "@/lib/english/voice";
import EnglishHub from "../EnglishHub";
import Reader, { MyReader } from "./Reader";
import { isMine } from "../book/shelf";
import { CoursePanel, LibraryPanel, ListeningPanel, PlanPanel, ReadingPanel, SpeakingPanel, TeacherPanel, WritingPanel } from "./Panels";
import { hush, setMouth } from "./voice";
import type { HubScene } from "./hubScene";

const Load = () => <div className="eh-stage"><div className="eh-load"><b>Ingliz tili markazi</b><span className="eh-lbar"><i style={{ width: "4%" }} /></span></div></div>;
const Hub3D = dynamic(() => import("./Hub3D"), { ssr: false, loading: Load });
const KEY = "ub-en-view";

/** Qurilma 3D zalni ko'tara oladimi (WebGL bor, xotira yetarli, trafik tejash yoqilmagan) */
function can3d(): "yes" | "weak" | "no" {
  try {
    const c = document.createElement("canvas");
    if (!(c.getContext("webgl2") || c.getContext("webgl"))) return "no";
  } catch { return "no"; }
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  return (n.deviceMemory && n.deviceMemory <= 2) || n.connection?.saveData || /2g/.test(n.connection?.effectiveType ?? "") ? "weak" : "yes";
}
type Loc = { z: ZoneId | null; book: string | null; sub?: "g" | "v" };
function readHash(): Loc {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith("book=")) { const b = h.slice(5); return bookById(b) || isMine(b) ? { z: "library", book: b } : { z: "library", book: null }; }
  if (h === "grammatika") return { z: "course", book: null, sub: "g" };
  if (h === "lugat") return { z: "course", book: null, sub: "v" };
  return { z: ZONES.some((x) => x.id === h) ? (h as ZoneId) : null, book: null };
}

export default function HubOrList() {
  const en = useEn();
  const [view, setView] = useState<"3d" | "list" | null>(null);
  const [can, setCan] = useState(true);
  const [loc, setLoc] = useState<Loc>({ z: null, book: null });
  const [askBook, setAskBook] = useState<string | undefined>();
  const [tick, setTick] = useState(0);
  const scene = useRef<HubScene | null>(null);
  const depth = useRef(0); // biz qo'shgan tarix yozuvlari soni

  useEffect(() => {
    const c = can3d();
    setCan(c !== "no");
    let v: "3d" | "list" = c === "yes" ? "3d" : "list";
    try { const s = localStorage.getItem(KEY); if (s === "list" || (s === "3d" && c !== "no")) v = s; } catch { /* */ }
    setView(v);
    const l = readHash();
    if (!(v === "list" && l.sub)) setLoc(l);
    void loadEnVoice();
    const pop = () => { depth.current = Math.max(0, depth.current - 1); hush(); setLoc(readHash()); setTick((x) => x + 1); };
    window.addEventListener("popstate", pop);
    return () => { window.removeEventListener("popstate", pop); hush(); setMouth(null); };
  }, []);
  const choose = (v: "3d" | "list") => { hush(); setView(v); setLoc({ z: null, book: null }); history.replaceState(history.state, "", location.pathname); try { localStorage.setItem(KEY, v); } catch { /* */ } };

  const open = useCallback((z: ZoneId, book: string | null = null) => {
    hush();
    if (z !== "teacher") setAskBook(undefined);
    const h = book ? `#book=${book}` : `#${z}`;
    if (location.hash !== h) {
      // zonadan zonaga o'tganda tarix cho'zilmaydi; kitob esa kutubxona ustiga ochiladi
      if (location.hash && !book) history.replaceState(history.state, "", h);
      else { history.pushState(history.state, "", h); depth.current++; }
    }
    setLoc({ z, book });
  }, []);
  const close = useCallback(() => {
    hush();
    if (depth.current > 0) history.back();
    else { const l = readHash(); const n: Loc = l.book ? { z: "library", book: null } : { z: null, book: null }; history.replaceState(history.state, "", n.z ? "#library" : location.pathname); setLoc(n); setTick((x) => x + 1); }
  }, []);
  const cheer = useCallback(() => scene.current?.cheer(), []);
  const onScene = useCallback((s: HubScene | null) => { scene.current = s; setMouth(s); }, []);

  const book = loc.book ? bookById(loc.book) : undefined;
  const panel = loc.z && (
    <Panel key={loc.z} z={loc.z} onClose={close} modal={view === "list"}>
      {loc.z === "teacher" && <TeacherPanel en={en} book={askBook} />}
      {loc.z === "library" && <LibraryPanel onOpen={(id) => open("library", id)} tick={tick} />}
      {loc.z === "speaking" && <SpeakingPanel en={en} cheer={cheer} />}
      {loc.z === "listening" && <ListeningPanel en={en} cheer={cheer} onBook={() => open("library")} />}
      {loc.z === "reading" && <ReadingPanel en={en} cheer={cheer} />}
      {loc.z === "writing" && <WritingPanel en={en} cheer={cheer} />}
      {loc.z === "course" && <CoursePanel en={en} start={loc.sub} />}
      {loc.z === "plan" && <PlanPanel en={en} />}
    </Panel>
  );
  return (
    <>
      {view === "list" ? (
        <>
          <EnglishHub en={en} top={
            <section className="eh-strip" aria-label="Markaz zonalari">
              <div className="eh-topic"><h2>Ingliz tili markazi</h2>{can && <button type="button" className="btn" onClick={() => choose("3d")}>3D markazga kirish</button>}</div>
              <div className="eh-zones">{ZONES.filter((z) => z.id !== "course" && z.id !== "plan").map((z) => <button type="button" key={z.id} onClick={() => open(z.id)}><i>{z.icon}</i><b>{z.uz}</b><small>{z.about}</small></button>)}</div>
            </section>
          } />
          {panel}
        </>
      ) : (
        <section className="eh-sec" aria-label="Ingliz tili markazi">
          <h1 className="eh-sr">Ingliz tili markazi: kutubxona, gapirish, tinglash, o&apos;qish va AI ustoz</h1>
          {view === null ? <Load /> : <Hub3D zone={loc.z} hidden={!!loc.book} onOpen={open} onClose={close} onList={() => choose("list")} onScene={onScene} onFail={() => { setCan(false); setView("list"); }} p={en.p} panel={panel} />}
        </section>
      )}
      {loc.book && isMine(loc.book) && <MyReader key={loc.book} id={loc.book} onClose={close} />}
      {book && <Reader key={book.id} book={book} update={en.update} onClose={close} onAsk={() => { setAskBook(book.id); depth.current = Math.max(0, depth.current - 1); history.replaceState(history.state, "", "#teacher"); setLoc({ z: "teacher", book: null }); }} />}
    </>
  );
}

function Panel({ z, onClose, modal, children }: { z: ZoneId; onClose: () => void; modal: boolean; children: React.ReactNode }) {
  const m = ZONES.find((x) => x.id === z)!;
  const ref = useRef<HTMLElement>(null);
  const [tall, setTall] = useState(false);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector(".bk")) onClose(); };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <>
      {modal && <div className="eh-shade" onClick={onClose} />}
      <aside ref={ref} tabIndex={-1} className={`eh-panel z-${z}${modal ? " eh-mod" : ""}${tall ? " tall" : ""}`} role="dialog" aria-label={m.uz}>
        <header><span className="eh-pi" aria-hidden>{m.icon}</span><div><b>{m.uz}</b><small data-no-translit>{m.en}</small></div>
          {!modal && <button type="button" className="eh-ib eh-tall" onClick={() => setTall(!tall)} aria-label={tall ? "Kichraytirish" : "Kattalashtirish"}>{tall ? "⌄" : "⌃"}</button>}
          <button type="button" className="eh-ib" onClick={onClose} aria-label="Yopish">✕</button></header>
        <div className="eh-pb">{children}</div>
      </aside>
    </>
  );
}
