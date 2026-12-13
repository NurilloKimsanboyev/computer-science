"use client";
import { useEffect, useRef, useState } from "react";
import { cyrDisable, cyrEnable, newDisable, newEnable } from "./ScriptSwitch";

/**
 * Yozuv tanlash: Lotin (yangi alifbo: Ö, Ğ, Ş, Ç) yoki Кирилл.
 * RU/EN tarjima hozircha yopiq (kod lib/translateDom.ts da saqlangan — qayta yoqish uchun OPTS ga qo'shish kifoya).
 */
type Opt = "uz" | "uz-cyr";
const OPTS: { id: Opt; short: string; name: string; hint: string }[] = [
  { id: "uz", short: "UZ", name: "Lotin", hint: "yangi alifbo" },
  { id: "uz-cyr", short: "ЎЗ", name: "Кирилл", hint: "ёзув" },
];

export default function LangSwitch() {
  const [cur, setCur] = useState<Opt>("uz");
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      if (localStorage.getItem("kn-script") === "cyr") setCur("uz-cyr");
      localStorage.setItem("kn-lang", "uz"); // avval RU/EN tanlaganlar o'zbekchaga qaytadi
    } catch {}
    const on = (e: Event) => setPending((e as CustomEvent).detail?.pending ?? 0);
    window.addEventListener("kn-tr", on);
    return () => window.removeEventListener("kn-tr", on);
  }, []);

  useEffect(() => {
    if (cur === "uz-cyr") { cyrEnable(); return () => cyrDisable(); }
    newEnable();
    return () => newDisable();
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
      localStorage.setItem("kn-lang", "uz");
      localStorage.setItem("kn-script", o === "uz-cyr" ? "cyr" : "lat");
    } catch {}
  };
  const c = OPTS.find((o) => o.id === cur)!;

  return (
    <div className="lang" ref={box} data-no-translit data-no-tr>
      <button type="button" className="iconbtn lang-btn" aria-haspopup="listbox" aria-expanded={open} aria-label="Yozuv: lotin yoki kirill" onClick={() => setOpen((x) => !x)}>
        <span aria-hidden>🌐</span> {c.short}
        {pending > 0 && <i className="lang-dot" title="Tarjima qilinmoqda…" />}
      </button>
      {open && (
        <ul className="lang-menu" role="listbox" aria-label="Til">
          {OPTS.map((o) => (
            <li key={o.id}>
              <button type="button" role="option" aria-selected={o.id === cur} className={o.id === cur ? "on" : ""} onClick={() => pick(o.id)}>
                <b>{o.short}</b> {o.name} <small>{o.hint}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
