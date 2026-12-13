"use client";
import { useEffect, useRef, useState } from "react";

/**
 * "Fayl o'chirilganda aslida nima bo'ladi" — interaktiv simulyator.
 * Disk 48 ta blokdan iborat; fayl jadvali bloklarga ishora qiladi. O'quvchi qadamlarni o'zi bosadi:
 * o'chirish → Savatni bo'shatish → yangi fayl yozish → tiklashga urinish. HDD va SSD (TRIM) farqi ko'rinadi.
 */
type Cell = "a" | "b" | "c" | "free" | "ghost" | "new" | "zero" | "rec";
type Stage = 0 | 1 | 2 | 3 | 4;

const N = 48;
const A = [5, 6, 7, 8, 9, 10, 21, 22, 23, 24];
const B = [0, 1, 2, 3, 12, 13];
const C = [30, 31, 32, 33, 34, 40, 41];
const NEW = [7, 8, 9, 22, 26, 27];

function base(): Cell[] {
  const g: Cell[] = Array(N).fill("free");
  A.forEach((i) => (g[i] = "a"));
  B.forEach((i) => (g[i] = "b"));
  C.forEach((i) => (g[i] = "c"));
  return g;
}

const STAGES = [
  { b: "1. Savatga o'chirish", t: "Fayl Savat jildiga «ko'chdi». Diskdagi bloklar o'zgarmadi — faqat manzil o'zgardi. Savatdan 100% tiklanadi." },
  { b: "2. Savatni bo'shatish", t: "Fayl jadvalidagi yozuv o'chirildi va bloklar «bo'sh» deb belgilandi. Ma'lumot hali o'sha joyda turibdi!" },
  { b: "3. Yangi fayl yozish", t: "Yangi fayl «bo'sh» deb belgilangan bloklarning bir qismini egalladi — o'sha bo'laklar endi qaytmaydi." },
  { b: "4. Tiklash dasturi", t: "Dastur diskni sektorma-sektor o'qib, qolgan bo'laklarni yig'di." },
];

export default function DeletionSim() {
  const [ssd, setSsd] = useState(false);
  const [stage, setStage] = useState<Stage>(0);
  const [grid, setGrid] = useState<Cell[]>(base);
  const [scan, setScan] = useState(-1);
  const [msg, setMsg] = useState("Diskda uchta fayl bor. Ko'k — Referat.docx. Qadamlarni ketma-ket bosing.");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (ms: number, f: () => void) => timers.current.push(setTimeout(f, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const reset = (s = ssd) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setSsd(s);
    setStage(0);
    setGrid(base());
    setScan(-1);
    setMsg("Diskda uchta fayl bor. Ko'k — Referat.docx. Qadamlarni ketma-ket bosing.");
  };

  const step = () => {
    if (stage === 0) {
      setStage(1);
      setMsg(STAGES[0].t);
    } else if (stage === 1) {
      setStage(2);
      setGrid((g) => g.map((c) => (c === "a" ? "ghost" : c)));
      setMsg(STAGES[1].t);
      if (ssd) {
        later(1400, () => {
          setGrid((g) => g.map((c) => (c === "ghost" ? "zero" : c)));
          setMsg("SSD: TRIM buyrug'i bo'sh bloklarni tozaladi — ma'lumot nolga aylandi. Tiklash deyarli imkonsiz.");
        });
      }
    } else if (stage === 2) {
      setStage(3);
      NEW.forEach((i, k) => later(k * 160, () => setGrid((g) => g.map((c, j) => (j === i ? "new" : c)))));
      setMsg(STAGES[2].t);
    } else if (stage === 3) {
      setStage(4);
      for (let i = 0; i <= N; i++) later(i * 45, () => setScan(i));
      later(N * 45 + 200, () => {
        setGrid((g) => {
          const left = A.filter((i) => g[i] === "ghost").length;
          const pct = Math.round((left / A.length) * 100);
          setMsg(pct === 0 ? "Natija: 0% — hech narsa tiklanmadi (SSD TRIM yoki to'liq qayta yozilgan)." : `Natija: ${pct}% bo'laklar tiklandi — fayl qisman ochiladi yoki buzilgan bo'ladi. Yangi fayl yozmaganingizda 100% bo'lardi.`);
          return g.map((c) => (c === "ghost" ? "rec" : c));
        });
        setScan(-1);
      });
    }
  };

  const table = [
    { n: "📘 Referat.docx", cls: "a", st: stage === 0 ? "" : stage === 1 ? "→ Savatda" : "o'chirilgan" },
    { n: "📗 Rasm.jpg", cls: "b", st: "" },
    { n: "📙 Hisobot.xlsx", cls: "c", st: "" },
    ...(stage >= 3 ? [{ n: "📕 Yangi_video.mp4", cls: "new", st: "yangi" }] : []),
  ];

  return (
    <div className="ds">
      <div className="ds-top">
        <div className="ds-seg" role="group" aria-label="Disk turi">
          <button className={!ssd ? "on" : ""} onClick={() => reset(false)}>💽 HDD / flesh</button>
          <button className={ssd ? "on" : ""} onClick={() => reset(true)}>⚡ SSD (TRIM yoqilgan)</button>
        </div>
        <button className="btn" onClick={() => reset()}>⟲ Boshidan</button>
      </div>
      <div className="ds-body">
        <div className="ds-table">
          <b>Fayl jadvali <small>(NTFS — MFT, ext4 — inode)</small></b>
          {table.map((r) => (
            <div key={r.n} className={`ds-row c-${r.cls}${r.st === "o'chirilgan" ? " del" : ""}${r.st === "→ Savatda" ? " bin" : ""}`}>
              <span>{r.n}</span>
              <em>{r.st || "→ bloklar"}</em>
            </div>
          ))}
        </div>
        <div className="ds-disk">
          <b>Disk bloklari</b>
          <div className="ds-grid">
            {grid.map((c, i) => <i key={i} className={`k-${c}${scan === i ? " scan" : ""}${scan > i && stage === 4 ? " seen" : ""}`} title={`Blok ${i}`} />)}
          </div>
          <div className="ds-legend">
            <span><i className="k-a" />Referat</span><span><i className="k-ghost" />o&apos;chirilgan, lekin bor</span><span><i className="k-new" />ustidan yozildi</span><span><i className="k-zero" />TRIM — nol</span><span><i className="k-rec" />tiklandi</span>
          </div>
        </div>
      </div>
      <div className="ds-msg" key={msg}>{msg}</div>
      <div className="ds-btns">
        {STAGES.map((s, i) => (
          <button key={s.b} className={`btn${stage === i ? " pri" : ""}`} disabled={stage !== i} onClick={step}>{stage > i ? "✓ " : ""}{s.b}</button>
        ))}
      </div>
    </div>
  );
}
