/** Animatsion infografika tavsifi: dars blokida ham, kodda yozilgan darslarda ham ishlatiladi. */
export const ANIM_KINDS = ["steps", "flow", "cycle", "layers", "compare", "timeline"] as const;
export type AnimKind = (typeof ANIM_KINDS)[number];
export type AnimItem = { icon?: string; label: string; text?: string; a?: string; b?: string };
export type AnimSpec = { kind: AnimKind; title?: string; a?: string; b?: string; items: AnimItem[] };

export const ANIM_KIND_LABEL: Record<AnimKind, string> = {
  steps: "Bosqichlar (1 → 2 → 3)",
  flow: "Jarayon oqimi (ma'lumot qayerdan qayerga)",
  cycle: "Sikl (takrorlanuvchi jarayon)",
  layers: "Qatlamlar (asosdan yuqoriga)",
  compare: "Taqqoslash (A va B)",
  timeline: "Vaqt chizig'i",
};

const s = (x: unknown, max: number) => (typeof x === "string" ? x.replace(/\r/g, "").trim().slice(0, max) : "");

/** Brauzerdan kelgan infografikani tekshiradi; xato bo'lsa — matn */
export function cleanAnim(r: any): AnimSpec | string {
  const kind = ANIM_KINDS.includes(r?.kind) ? (r.kind as AnimKind) : null;
  if (!kind) return "infografika turi noto'g'ri.";
  if (!Array.isArray(r?.items)) return "infografika bandlari yo'q.";
  const items: AnimItem[] = r.items.slice(0, 8).map((it: any) => {
    const o: AnimItem = { label: s(it?.label, 60) };
    const icon = s(it?.icon, 8);
    const text = s(it?.text, 320);
    if (icon) o.icon = icon;
    if (text) o.text = text;
    if (kind === "compare") {
      o.a = s(it?.a, 120);
      o.b = s(it?.b, 120);
    }
    return o;
  }).filter((it: AnimItem) => it.label);
  if (items.length < 2) return "infografikada kamida 2 ta band bo'lsin.";
  const out: AnimSpec = { kind, items };
  const title = s(r?.title, 100);
  if (title) out.title = title;
  if (kind === "compare") {
    out.a = s(r?.a, 40) || "A";
    out.b = s(r?.b, 40) || "B";
  }
  return out;
}

/** Muharrir uchun matn ko'rinishi: har qatorda "belgi | nom | izoh" (taqqoslashda "nom | A | B | izoh") */
export function animToLines(a: AnimSpec): string {
  return a.items
    .map((it) => (a.kind === "compare" ? [it.icon ? `${it.icon} ${it.label}` : it.label, it.a ?? "", it.b ?? "", it.text ?? ""] : [it.icon ?? "", it.label, it.text ?? ""]).join(" | ").replace(/( \| )+$/, ""))
    .join("\n");
}
export function linesToItems(kind: AnimKind, text: string): AnimItem[] {
  return text
    .split("\n")
    .map((l) => l.split("|").map((x) => x.trim()))
    .filter((p) => p.some(Boolean))
    .map((p) => {
      if (kind === "compare") {
        const m = p[0].match(/^(\p{Extended_Pictographic}\S*)\s+(.*)$/u);
        return { icon: m?.[1], label: m ? m[2] : p[0], a: p[1] ?? "", b: p[2] ?? "", text: p[3] || undefined };
      }
      return p.length === 1 ? { label: p[0] } : { icon: p[0] || undefined, label: p[1] ?? "", text: p[2] || undefined };
    });
}
