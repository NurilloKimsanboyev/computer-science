"use client";
import { useEffect, useRef, useState } from "react";
import { cyrDisable, cyrEnable } from "./ScriptSwitch";
import { trDisable, trEnable } from "@/lib/translateDom";

/** Til tanlash: O'zbekcha (lotin / kirill), Русский, English */
type Opt = "uz" | "uz-cyr" | "ru" | "en";
const OPTS: { id: Opt; short: string; name: string }[] = [
  { id: "uz", short: "UZ", name: "O'zbekcha" },
  { id: "uz-cyr", short: "ЎЗ", name: "Ўзбекча (кирилл)" },
  { id: "ru", short: "RU", name: "Русский" },
  { id: "en", short: "EN", name: "English" },
];

export default function LangSwitch() {
  const [cur, setCur] = useState<Opt>("uz");
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const l = localStorage.getItem("kn-lang");
      if (l === "ru" || l === "en") setCur(l);
      else if (localStorage.getItem("kn-script") === "cyr") setCur("uz-cyr");
    } catch {}
    const on = (e: Event) => setPending((e as CustomEvent).detail?.pending ?? 0);
    window.addEventListener("kn-tr", on);
    return () => window.removeEventListener("kn-tr", on);
  }, []);

  useEffect(() => {
    if (cur === "uz") return;
    if (cur === "uz-cyr") { cyrEnable(); return () => cyrDisable(); }
    trEnable(cur);
    return () => trDisable();
  }, [cur]);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  const pick = (o: Opt) => {
    setOpen(false);
    setCur(o);
    try {
      localStorage.setItem("kn-lang", o === "ru" || o === "en" ? o : "uz");
      localStorage.setItem("kn-script", o === "uz-cyr" ? "cyr" : "lat");
    } catch {}
  };
  const c = OPTS.find((o) => o.id === cur)!;

  return (
    <div className="lang" ref={box} data-no-translit data-no-tr>
      <button type="button" className="iconbtn lang-btn" aria-haspopup="listbox" aria-expanded={open} aria-label="Til / Язык / Language" onClick={() => setOpen((x) => !x)}>
        <span aria-hidden>🌐</span> {c.short}
        {pending > 0 && <i className="lang-dot" title="Tarjima qilinmoqda…" />}
      </button>
      {open && (
        <ul className="lang-menu" role="listbox" aria-label="Til">
          {OPTS.map((o) => (
            <li key={o.id}>
              <button type="button" role="option" aria-selected={o.id === cur} className={o.id === cur ? "on" : ""} onClick={() => pick(o.id)}>
                <b>{o.short}</b> {o.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
