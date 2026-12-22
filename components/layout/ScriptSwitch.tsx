"use client";
import { useEffect, useState } from "react";
import { toCyr, toNew, toNewMixed } from "@/lib/i18n/translit";

/**
 * Lotin ⇄ Кирилл: sahifadagi matn brauzerda kirillga o'giriladi (serverga yuk yo'q).
 * Kod, kod maydonlari, kiritish maydonlari va havolalar o'zgarmaydi.
 */
// tahrirlanadigan joylar (kiritish maydonlari, contenteditable) hech qachon o'zgartirilmaydi — saqlanadigan matn buzilmasin
const SKIP = "script,style,code,pre,kbd,textarea,input,iframe,.code,.pg-out,.tr-code,.tr-vars,.tr-out,.tr-files,.hs-w,.hs-keys,[contenteditable],[data-no-translit],[data-no-tr]";
// inglizcha va o'zbekcha aralash joylar: yangi lotinda faqat o'zbekcha so'zlar o'giriladi, kirillda tegilmaydi
const MIXED = "[data-mixed]";
const orig = new WeakMap<Text, string>();
const written = new WeakMap<Text, string>();
const touched = new Set<Text>();
let obs: MutationObserver | null = null;
let titleOrig = "";
let titleDone = "";
let titleObs: MutationObserver | null = null;
// joriy o'giruvchi: kirill yoki yangi lotin alifbosi
let conv: (s: string) => string = toCyr;

/** Kod ko'rinishidagi matn (ism = "Ali", print(x), type()) — o'zgaruvchi nomlari buzilmasin */
const codeLike = (v: string) =>
  // uzun izoh ("2 ta modul = ikki barobar …") kod emas
  !(v.trim().split(/\s+/).length >= 6 && !/[(){}[\];"]/.test(v)) &&
  (  /(^|[\s(])[A-Za-z_][A-Za-z0-9_]*\s*(==|=|\+=|-=)\s*\S/.test(v) || /^\s*["'][^"']*["']\s*$/.test(v));

/** Matn ichidagi funksiya chaqiruvlari (open(), read(), print("…")) o'zgarmaydi, qolgan so'zlar o'giriladi */
const CALL = /\b[A-Za-z_][A-Za-z0-9_.]*\([^()]*\)/g;
function convKeepCode(v: string): string {
  const keep: string[] = [];
  const masked = v.replace(CALL, (m) => `\u0000${keep.push(m) - 1}\u0000`);
  if (!keep.length) return conv(v);
  return conv(masked).replace(/\u0000(\d+)\u0000/g, (_, i) => keep[+i]);
}

function convert(node: Text) {
  const p = node.parentElement;
  if (!p || p.closest(SKIP)) return;
  const mixed = !!p.closest(MIXED);
  // kirillda: aralash matn va chizmalar (svg — so'zlar uzayib, sig'may qoladi) o'zgarmaydi
  if (conv === toCyr && (mixed || p.closest("svg"))) return;
  // ro'yxat (select) bandlari faqat qiymati alohida berilgan joyda o'giriladi (data-translit)
  if (p.closest("select") && !p.closest("select[data-translit]")) return;
  const v = node.nodeValue ?? "";
  if (written.get(node) === v) return; // o'zimiz yozgan qiymat
  if (!/[A-Za-z]/.test(v)) return;
  if (codeLike(v)) return;
  orig.set(node, v);
  const c = mixed ? toNewMixed(v) : convKeepCode(v);
  written.set(node, c);
  touched.add(node);
  if (c !== v) node.nodeValue = c;
}

function walk(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) return convert(root as Text);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n: Node | null;
  while ((n = w.nextNode())) convert(n as Text);
  if (root instanceof Element) {
    for (const el of root.querySelectorAll<HTMLInputElement>("input[placeholder],textarea[placeholder]")) {
      if (!el.dataset.phLat) el.dataset.phLat = el.placeholder;
      el.placeholder = conv(el.dataset.phLat);
    }
  }
}

/**
 * Sahifa React tomonidan to'liq "jonlantirilguncha" (hydration) matnga tegmaymiz: aks holda server HTML'i bilan
 * brauzerdagi matn farq qilib, React xato beradi. Shuning uchun birinchi o'girish sahifa yuklanib, brauzer bo'shaganda.
 */
let pending = 0;
function whenHydrated(run: () => void) {
  const id = ++pending;
  const go = () => {
    if (id !== pending) return; // orada boshqa rejim tanlangan
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (idle) idle(() => id === pending && run(), { timeout: 400 });
    else setTimeout(() => id === pending && run(), 60);
  };
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
}

function scriptEnable(fn: (s: string) => string, lang: string) {
  whenHydrated(() => scriptEnableNow(fn, lang));
}

function scriptEnableNow(fn: (s: string) => string, lang: string) {
  if (obs) scriptDisable();
  conv = fn;
  walk(document.body);
  titleOrig = document.title;
  titleDone = conv(document.title);
  document.title = titleDone;
  obs = new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === "characterData") convert(m.target as Text);
      else m.addedNodes.forEach((n) => walk(n));
    }
  });
  obs.observe(document.body, { subtree: true, childList: true, characterData: true });
  titleObs?.disconnect();
  const t = document.head;
  if (t) {
    titleObs = new MutationObserver(() => {
      if (document.title === titleDone) return;
      titleOrig = document.title;
      titleDone = conv(document.title);
      document.title = titleDone;
    });
    titleObs.observe(t, { childList: true, characterData: true, subtree: true });
  }
  document.documentElement.lang = lang;
}

/** Kirill yozuvi */
export const cyrEnable = () => scriptEnable(toCyr, "uz-Cyrl");
/** Yangi lotin alifbosi (Ö, Ğ, Ş, Ç) */
export const newEnable = () => scriptEnable(toNew, "uz-Latn");
export const cyrDisable = () => scriptDisable();
export const newDisable = () => scriptDisable();

function scriptDisable() {
  pending++; // kutilayotgan yoqish bekor
  obs?.disconnect();
  obs = null;
  titleObs?.disconnect();
  titleObs = null;
  for (const n of touched) {
    const o = orig.get(n);
    if (n.isConnected && o !== undefined && n.nodeValue === written.get(n)) n.nodeValue = o;
    // keyingi rejim (masalan, yangi lotin → kirill) bu tugunni qaytadan o'girsin
    written.delete(n);
    orig.delete(n);
  }
  touched.clear();
  for (const el of document.querySelectorAll<HTMLInputElement>("[data-ph-lat]")) el.placeholder = el.dataset.phLat!;
  if (titleOrig) document.title = titleOrig;
  document.documentElement.lang = "uz";
}

export default function ScriptSwitch() {
  const [cyr, setCyr] = useState(false);
  useEffect(() => {
    try {
      if (localStorage.getItem("kn-script") === "cyr") setCyr(true);
    } catch {}
  }, []);
  useEffect(() => {
    if (!cyr) return;
    cyrEnable();
    return () => cyrDisable();
  }, [cyr]);
  return (
    <button
      className="iconbtn"
      data-no-translit
      style={{ width: "auto", padding: "0 10px", fontWeight: 700, fontSize: ".85rem" }}
      title={cyr ? "Lotin yozuviga o'tish" : "Кирилл ёзувига ўтиш"}
      onClick={() => {
        const v = !cyr;
        setCyr(v);
        try {
          localStorage.setItem("kn-script", v ? "cyr" : "lat");
        } catch {}
      }}
    >
      {cyr ? "Lot" : "Кир"}
    </button>
  );
}
