"use client";
import { dictLookup, type Lang } from "@/lib/i18n";

/**
 * Sahifa matnini brauzerda RU/EN ga almashtirish.
 * Tartib: qo'lda yozilgan lug'at → brauzer keshi (localStorage) → /api/translate (AI, serverda keshlanadi).
 * Kod, kiritish maydonlari, AI chat, reyting ro'yxati va shaxsiy ma'lumotli sahifalar (ustoz paneli) AI ga yuborilmaydi.
 */
const SKIP = "script,style,code,pre,kbd,textarea,input,iframe,svg,.code,.pg,.md-ic,[data-no-translit],[data-no-tr],.ai-panel,.lb-list,.lb-row,.xl-grid,.tr-code";
const MAX_LEN = 1500;
// atributlar (placeholder, title) uchun: kiritish maydonlarining o'zi o'tkazib yuborilmaydi
const ATTR_SKIP = SKIP.split(",").filter((x) => x !== "input" && x !== "textarea").join(",");

let lang: Lang = "uz";
let obs: MutationObserver | null = null;
let cache: Record<string, string> = {};
const orig = new WeakMap<Text, string>();
const written = new WeakMap<Text, string>();
const touched = new Set<Text>();
const waiting = new Map<string, Set<(tr: string) => void>>();
const queue = new Set<string>();
const failed = new Set<string>();
let timer: ReturnType<typeof setTimeout> | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
let titleOrig = "";
let titleOut = "";
let titleObs: MutationObserver | null = null;
let busy = 0;

const aiAllowed = () => !/^\/(dashboard|assignments)(\/|$)/.test(location.pathname);
const LS = (l: Lang) => "kn-tr-" + l;
const emit = () => window.dispatchEvent(new CustomEvent("kn-tr", { detail: { pending: queue.size + busy } }));

function loadCache() {
  try { cache = JSON.parse(localStorage.getItem(LS(lang)) || "{}"); } catch { cache = {}; }
}
function saveCache() {
  if (saveTimer) clearTimeout(saveTimer);
  const l = lang;
  saveTimer = setTimeout(() => {
    try {
      const ks = Object.keys(cache);
      if (ks.length > 5000) for (const k of ks.slice(0, ks.length - 5000)) delete cache[k];
      localStorage.setItem(LS(l), JSON.stringify(cache));
    } catch { /* to'lgan bo'lsa — keshsiz ishlaydi */ }
  }, 600);
}

/** src matnning tarjimasini beradi yoki navbatga qo'yadi; tayyor bo'lganda cb chaqiriladi */
function want(src: string, cb: (tr: string) => void) {
  const t = dictLookup(src, lang) ?? cache[src];
  if (t !== undefined) return cb(t);
  if (failed.has(src) || src.length > MAX_LEN || !aiAllowed()) return;
  let set = waiting.get(src);
  if (!set) { set = new Set(); waiting.set(src, set); queue.add(src); }
  set.add(cb);
  if (!timer) timer = setTimeout(flush, 120);
  emit();
}

async function flush() {
  timer = null;
  const myLang = lang;
  const items = [...queue];
  queue.clear();
  busy++;
  emit();
  try {
    for (let i = 0; i < items.length; ) {
      const chunk: string[] = [];
      let n = 0;
      while (i < items.length && chunk.length < 40 && n + items[i].length < 12000) { n += items[i].length; chunk.push(items[i++]); }
      if (!chunk.length) { i++; continue; }
      let out: Record<string, string> = {};
      try {
        const r = await fetch("/api/translate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lang: myLang, texts: chunk }) });
        out = (await r.json().catch(() => ({})))?.out || {};
      } catch { /* tarmoq xatosi */ }
      if (lang !== myLang) return;
      for (const s of chunk) {
        const tr = out[s];
        const cbs = waiting.get(s);
        waiting.delete(s);
        if (typeof tr !== "string") { failed.add(s); continue; }
        cache[s] = tr;
        cbs?.forEach((cb) => cb(tr));
      }
      saveCache();
    }
  } finally {
    busy--;
    emit();
  }
}

function handle(node: Text) {
  const p = node.parentElement;
  if (!p || p.closest(SKIP)) return;
  const v = node.nodeValue ?? "";
  if (written.get(node) === v) return; // o'zimiz yozgan qiymat
  const src = v.trim();
  if (!/[A-Za-z]{2}/.test(src)) return;
  orig.set(node, v);
  touched.add(node);
  const lead = v.match(/^\s*/)![0], trail = v.match(/\s*$/)![0];
  want(src, (tr) => {
    if (!node.isConnected || node.nodeValue !== v) return; // React o'zgartirib ulgurgan
    const nv = lead + tr + trail;
    written.set(node, nv);
    if (nv !== v) node.nodeValue = nv;
  });
}

function walk(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) return handle(root as Text);
  if (!(root instanceof Element)) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n: Node | null;
  while ((n = w.nextNode())) handle(n as Text);
  const els = [root, ...root.querySelectorAll("[placeholder],[title],[aria-label]")] as HTMLElement[];
  for (const el of els) {
    if (el.closest?.(ATTR_SKIP)) continue;
    for (const a of ["placeholder", "title", "aria-label"] as const) {
      const cur = el.getAttribute(a);
      if (!cur || !/[A-Za-z]{2}/.test(cur)) continue;
      const key = "trSrc" + a.replace("-", "");
      const ds = el.dataset as Record<string, string | undefined>;
      if (ds[key + "Out"] === cur) continue;
      ds[key] = cur;
      want(cur.trim(), (tr) => { if (el.getAttribute(a) === cur) { ds[key + "Out"] = tr; el.setAttribute(a, tr); } });
    }
  }
}

export function trEnable(l: Exclude<Lang, "uz">) {
  lang = l;
  loadCache();
  walk(document.body);
  const doTitle = () => {
    const t = document.title;
    if (!t || t === titleOut) return;
    titleOrig = t;
    want(t.trim(), (tr) => { if (document.title === t) { titleOut = tr; document.title = tr; } });
  };
  doTitle();
  // sahifadan sahifaga o'tganda Next.js <title> ni yangilaydi
  titleObs = new MutationObserver(doTitle);
  titleObs.observe(document.head, { subtree: true, childList: true, characterData: true });
  obs = new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === "characterData") handle(m.target as Text);
      else m.addedNodes.forEach((n) => walk(n));
    }
  });
  obs.observe(document.body, { subtree: true, childList: true, characterData: true });
  document.documentElement.lang = l;
}

export function trDisable() {
  obs?.disconnect();
  obs = null;
  titleObs?.disconnect();
  titleObs = null;
  lang = "uz";
  queue.clear();
  waiting.clear();
  failed.clear();
  for (const n of touched) {
    const o = orig.get(n);
    if (n.isConnected && o !== undefined && n.nodeValue === written.get(n)) n.nodeValue = o;
  }
  touched.clear();
  for (const a of ["placeholder", "title", "aria-label"]) {
    const key = "trSrc" + a.replace("-", "");
    const attr = "data-" + key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
    for (const el of document.querySelectorAll<HTMLElement>(`[${attr}]`)) {
      const ds = el.dataset as Record<string, string | undefined>;
      if (ds[key]) el.setAttribute(a, ds[key]!);
      delete ds[key]; delete ds[key + "Out"];
    }
  }
  if (titleOrig && document.title === titleOut) document.title = titleOrig;
  titleOut = "";
  document.documentElement.lang = "uz";
  emit();
}
