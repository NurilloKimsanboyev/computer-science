/**
 * Shortkey yozuvini ("Ctrl + Shift + ←/→", "Ctrl + 1…8", "Win + D") klaviatura hodisasi bilan
 * solishtirish uchun imzolarga aylantiradi. Imzo: "Alt+Ctrl+Meta+Shift|Key".
 */
const MODS: Record<string, string> = { ctrl: "Ctrl", alt: "Alt", option: "Alt", shift: "Shift", win: "Meta", super: "Meta", "⌘": "Meta", cmd: "Meta" };
const KEYS: Record<string, string> = {
  "←": "ArrowLeft", "→": "ArrowRight", "↑": "ArrowUp", "↓": "ArrowDown",
  del: "Delete", delete: "Delete", esc: "Escape", pgup: "PageUp", pgdn: "PageDown", prtsc: "PrintScreen",
  space: " ", enter: "Enter", tab: "Tab", backspace: "Backspace", home: "Home", end: "End", pause: "Pause",
  "−": "-", "–": "-",
};
const UNDETECTABLE = /sudrash|g'ildirag|×|o'lcham|o'ng tugma|Raqam/;

function normKey(t: string): string | null {
  const k = t.trim();
  if (!k) return null;
  const low = k.toLowerCase();
  if (KEYS[k]) return KEYS[k];
  if (KEYS[low]) return KEYS[low];
  if (/^f\d{1,2}$/i.test(k)) return k.toUpperCase();
  if (k.length === 1) return k.toUpperCase();
  return null;
}

function sig(mods: string[], key: string) {
  return [...new Set(mods)].sort().join("+") + "|" + key;
}

/** "Ctrl + 1 / 2" → ["Ctrl|1", "Ctrl|2"] ; aniqlab bo'lmaydiganlar uchun [] */
export function comboSigs(keys: string): string[] {
  let src = keys.replace(/\s+/g, " ").trim();
  if (/^[A-Za-z]+ → /.test(src) || UNDETECTABLE.test(src)) return []; // ketma-ket bosish yoki sichqoncha
  src = src.replace(/(\d)…(\d)/, (_, a, b) => Array.from({ length: +b - +a + 1 }, (_, i) => +a + i).join(" / "));
  src = src.replace(/([←↑→↓])\s+(?=[←↑→↓])/g, "$1 / ");
  const alts = src.split(/\s*\/\s*/).filter(Boolean);
  const out: string[] = [];
  let lastMods: string[] = [];
  for (const alt of alts) {
    const parts = alt.split(" + ").map((p) => p.trim()).filter(Boolean);
    const mods: string[] = [];
    let key = "";
    let ok = true;
    for (const p of parts) {
      const m = MODS[p.toLowerCase()];
      if (m) mods.push(m);
      else {
        const k = normKey(p);
        if (k === null) ok = false;
        else key = k;
      }
    }
    if (!ok) continue;
    const use = parts.length === 1 && !mods.length && out.length ? lastMods : mods;
    if (mods.length) lastMods = mods;
    out.push(sig(use, key));
    if (key === "+") out.push(sig(use, "="));
  }
  return out;
}

const MOD_KEYS = new Set(["Control", "Alt", "Shift", "Meta", "OS", "AltGraph"]);

/** Klaviatura hodisasidan imzolar (kod va belgi bo'yicha) va ko'rinadigan yozuv */
export function eventSig(e: KeyboardEvent): { sigs: string[]; label: string[] } {
  const mods: string[] = [];
  if (e.ctrlKey) mods.push("Ctrl");
  if (e.altKey) mods.push("Alt");
  if (e.shiftKey) mods.push("Shift");
  if (e.metaKey) mods.push("Meta");
  const cands = new Set<string>();
  if (!MOD_KEYS.has(e.key)) {
    if (e.code.startsWith("Key")) cands.add(e.code.slice(3));
    if (e.code.startsWith("Digit")) cands.add(e.code.slice(5));
    if (e.code.startsWith("Numpad") && /\d$/.test(e.code)) cands.add(e.code.slice(-1));
    if (e.key.length === 1) cands.add(e.key === " " ? " " : e.key.toUpperCase());
    else cands.add(e.key === "Del" ? "Delete" : e.key === "Esc" ? "Escape" : e.key);
  } else cands.add("");
  const names: Record<string, string> = { Meta: /mac/i.test(navigator.platform) ? "⌘" : "Win", Ctrl: "Ctrl", Alt: "Alt", Shift: "Shift" };
  const pretty: Record<string, string> = { ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓", " ": "Space", Escape: "Esc" };
  const first = [...cands][0];
  const label = [...mods.map((m) => names[m]), ...(first ? [pretty[first] ?? first] : [])];
  return { sigs: [...cands].map((k) => sig(mods, k)), label };
}
