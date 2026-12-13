"use client";
import { Block, BLOCK_LABEL } from "@/lib/content/lessons/blocks";
import { parseVideo } from "@/lib/content/hardware/media";
import { ANIM_KINDS, ANIM_KIND_LABEL, animToLines, linesToItems, type AnimKind } from "@/lib/content/lessons/anim";
import { SelectField } from "@/components/ui/select-field";

type Draft = Block & { _k?: number; _src?: string };
let seq = 1;
const fresh = (t: Block["t"]): Draft => {
  const k = seq++;
  switch (t) {
    case "text": return { t, md: "", _k: k };
    case "task": return { t, md: "", _k: k };
    case "callout": return { t, tone: "tip", md: "", _k: k };
    case "video": return { t, url: "", caption: "", _k: k };
    case "image": return { t, url: "", caption: "", _k: k };
    case "quiz": return { t, q: "", options: ["", "", "", ""], answer: 0, why: "", _k: k };
    case "code": return { t, mode: "js", starter: "console.log(\"Salom!\");", _k: k };
    case "prompt": return { t, starter: "", task: "", _k: k };
    case "anim": return { t, kind: "steps", title: "", items: [{ icon: "1️⃣", label: "Birinchi qadam", text: "" }, { icon: "2️⃣", label: "Ikkinchi qadam", text: "" }], _k: k };
  }
};
export const withKeys = (bs: Block[]): Draft[] => bs.map((b) => ({ ...b, _k: seq++ }));
export const stripKeys = (bs: Draft[]): Block[] => bs.map(({ _k, _src, ...b }) => b as Block);

const ta = { width: "100%", fontFamily: "inherit" } as const;

export default function BlockEditor({ blocks, onChange }: { blocks: Draft[]; onChange: (b: Draft[]) => void }) {
  const set = (i: number, patch: Partial<Block>) => onChange(blocks.map((b, j) => (j === i ? ({ ...b, ...patch } as Draft) : b)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= blocks.length) return;
    const c = [...blocks];
    [c[i], c[j]] = [c[j], c[i]];
    onChange(c);
  };
  const add = (t: Block["t"], at = blocks.length) => {
    const c = [...blocks];
    c.splice(at, 0, fresh(t));
    onChange(c);
  };
  const Adder = ({ at }: { at: number }) => (
    <div className="row" style={{ gap: 6, margin: "6px 0 14px" }}>
      <span className="small">＋ qo&apos;shish:</span>
      {(Object.keys(BLOCK_LABEL) as Block["t"][]).map((t) => (
        <button key={t} type="button" className="btn" style={{ padding: "2px 10px", fontSize: ".8rem" }} onClick={() => add(t, at)}>{BLOCK_LABEL[t]}</button>
      ))}
    </div>
  );

  return (
    <div>
      {blocks.length === 0 && <p className="small">Dars bo&apos;sh. Pastdagi tugmalar bilan blok qo&apos;shing: odatda matn → video → misol → test savollari → mustaqil mashq.</p>}
      {blocks.map((b, i) => (
        <div key={b._k}>
          <div className="panel" style={{ marginBottom: 6 }}>
            <div className="row" style={{ justifyContent: "space-between", marginBottom: 8 }}>
              <b>{i + 1}. {BLOCK_LABEL[b.t]}</b>
              <div className="row" style={{ gap: 4 }}>
                <button type="button" className="btn" style={{ padding: "2px 8px" }} onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
                <button type="button" className="btn" style={{ padding: "2px 8px" }} onClick={() => move(i, 1)} disabled={i === blocks.length - 1}>↓</button>
                <button type="button" className="btn" style={{ padding: "2px 8px", color: "var(--d)" }} onClick={() => { if (window.confirm("Blok o'chirilsinmi?")) onChange(blocks.filter((_, j) => j !== i)); }}>✕</button>
              </div>
            </div>
            {(b.t === "text" || b.t === "task") && (
              <textarea style={{ ...ta, minHeight: b.t === "text" ? 160 : 90 }} value={b.md} onChange={(e) => set(i, { md: e.target.value })} placeholder={"Matn. Formatlash: **qalin**, `kod`, - ro'yxat, 1. raqamli ro'yxat, ## sarlavha, ``` kod bloki ```"} />
            )}
            {b.t === "callout" && (
              <>
                <SelectField value={b.tone} onChange={(e) => set(i, { tone: e.target.value as "tip" })} style={{ marginBottom: 6 }}>
                  <option value="tip">💡 Maslahat</option>
                  <option value="fact">📌 Bilasizmi?</option>
                  <option value="warn">⚠️ Diqqat</option>
                </SelectField>
                <textarea style={{ ...ta, minHeight: 70 }} value={b.md} onChange={(e) => set(i, { md: e.target.value })} />
              </>
            )}
            {b.t === "video" && (
              <>
                <input style={ta} value={b.url} onChange={(e) => set(i, { url: e.target.value })} placeholder="YouTube / Vimeo / Google Drive havolasi yoki iframe kodi" />
                {b.url && !parseVideo(b.url) && <div className="msg err">Havola tushunilmadi.</div>}
                {parseVideo(b.url) && <div className="vid" style={{ maxWidth: 360, marginTop: 8 }}><iframe src={parseVideo(b.url)!.embed} title="video" loading="lazy" allowFullScreen /></div>}
                <input style={{ ...ta, marginTop: 6 }} value={b.caption ?? ""} onChange={(e) => set(i, { caption: e.target.value })} placeholder="Izoh (ixtiyoriy)" />
              </>
            )}
            {b.t === "image" && (
              <>
                <input style={ta} value={b.url} onChange={(e) => set(i, { url: e.target.value })} placeholder="https://… rasm havolasi (ruxsat etilgan rasm bo'lsin)" />
                <input style={{ ...ta, marginTop: 6 }} value={b.caption ?? ""} onChange={(e) => set(i, { caption: e.target.value })} placeholder="Rasm tavsifi (ko'rmaydiganlar uchun ham)" />
              </>
            )}
            {b.t === "quiz" && (
              <>
                <input style={ta} value={b.q} onChange={(e) => set(i, { q: e.target.value })} placeholder="Savol" />
                {b.options.map((o, j) => (
                  <div key={j} className="row" style={{ gap: 6, marginTop: 6 }}>
                    <label title="To'g'ri javob"><input type="radio" checked={b.answer === j} onChange={() => set(i, { answer: j })} /></label>
                    <input style={{ flex: 1 }} value={o} onChange={(e) => set(i, { options: b.options.map((x, k) => (k === j ? e.target.value : x)) })} placeholder={`${String.fromCharCode(65 + j)} variant`} />
                    {b.options.length > 2 && <button type="button" className="btn" style={{ padding: "2px 8px" }} onClick={() => set(i, { options: b.options.filter((_, k) => k !== j), answer: b.answer >= j && b.answer > 0 ? b.answer - (b.answer === j ? 0 : 1) : b.answer })}>−</button>}
                  </div>
                ))}
                {b.options.length < 6 && <button type="button" className="btn" style={{ padding: "2px 10px", marginTop: 6 }} onClick={() => set(i, { options: [...b.options, ""] })}>＋ variant</button>}
                <input style={{ ...ta, marginTop: 6 }} value={b.why ?? ""} onChange={(e) => set(i, { why: e.target.value })} placeholder="Nega bu javob to'g'ri (javobdan keyin ko'rinadi)" />
                <p className="small" style={{ margin: "6px 0 0" }}>Doira (●) — to&apos;g&apos;ri javob. Bu mashq uchun test, baho qo&apos;yilmaydi.</p>
              </>
            )}
            {b.t === "code" && (
              <>
                <SelectField value={b.mode} onChange={(e) => set(i, { mode: e.target.value as "js" })} style={{ marginBottom: 6 }}>
                  <option value="js">JavaScript (konsol)</option>
                  <option value="web">HTML / CSS / JS (sahifa)</option>
                  <option value="py">Python</option>
                </SelectField>
                <textarea style={{ ...ta, minHeight: 140, fontFamily: "ui-monospace, monospace" }} value={b.starter} onChange={(e) => set(i, { starter: e.target.value })} />
              </>
            )}
            {b.t === "prompt" && (
              <>
                <textarea style={{ ...ta, minHeight: 90 }} value={b.starter} onChange={(e) => set(i, { starter: e.target.value })} placeholder="Boshlang'ich prompt" />
                <input style={{ ...ta, marginTop: 6 }} value={b.task ?? ""} onChange={(e) => set(i, { task: e.target.value })} placeholder="Vazifa (ixtiyoriy)" />
              </>
            )}
            {b.t === "anim" && (
              <>
                <div className="row" style={{ gap: 6, marginBottom: 6 }}>
                  <SelectField value={b.kind} onChange={(e) => { const kind = e.target.value as AnimKind; set(i, { kind, items: linesToItems(kind, b._src ?? animToLines(b)), ...(kind === "compare" ? { a: b.a ?? "A", b: b.b ?? "B" } : {}) } as Partial<Block>); }}>
                    {ANIM_KINDS.map((k) => <option key={k} value={k}>{ANIM_KIND_LABEL[k]}</option>)}
                  </SelectField>
                  <input style={{ flex: 1, minWidth: 200 }} value={b.title ?? ""} onChange={(e) => set(i, { title: e.target.value } as Partial<Block>)} placeholder="Sarlavha (ixtiyoriy)" />
                </div>
                {b.kind === "compare" && (
                  <div className="row" style={{ gap: 6, marginBottom: 6 }}>
                    <input value={b.a ?? ""} onChange={(e) => set(i, { a: e.target.value } as Partial<Block>)} placeholder="1-ustun (masalan: HDD)" />
                    <input value={b.b ?? ""} onChange={(e) => set(i, { b: e.target.value } as Partial<Block>)} placeholder="2-ustun (masalan: SSD)" />
                  </div>
                )}
                <textarea
                  style={{ ...ta, minHeight: 120, fontFamily: "ui-monospace, monospace", fontSize: ".85rem" }}
                  value={b._src ?? animToLines(b)}
                  onChange={(e) => onChange(blocks.map((x, j) => (j === i ? ({ ...x, _src: e.target.value, items: linesToItems(b.kind, e.target.value) } as Draft) : x)))}
                />
                <p className="small" style={{ margin: "6px 0 0" }}>
                  {b.kind === "compare" ? "Har qatorda: mezon | 1-ustun qiymati | 2-ustun qiymati | izoh (ixtiyoriy)" : "Har qatorda bitta band: emoji | nomi | izoh (2–8 ta qator)"}. O&apos;quvchiga bandlar birin-ketin animatsiya bilan ochiladi.
                </p>
              </>
            )}
          </div>
          <Adder at={i + 1} />
        </div>
      ))}
      {blocks.length === 0 && <Adder at={0} />}
    </div>
  );
}
