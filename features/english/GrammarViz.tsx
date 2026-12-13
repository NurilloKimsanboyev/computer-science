"use client";
// Grammatika infografikasi: formula, vaqt chizig'i, juftliklar
import { VIZ } from "@/lib/english/grammar/viz";

const TIME_TXT: Record<string, string> = {
  habit: "Doimiy takrorlanadigan odat: o'tmishda ham, hozir ham, kelajakda ham",
  now: "Aynan hozir, gapirayotgan paytda davom etmoqda",
  past: "O'tmishda tugagan harakat — aniq vaqt bor",
  future: "Hali bo'lmagan — kelajakdagi reja yoki qaror",
  perfect: "O'tmishda bo'lgan, natijasi hozir muhim",
  pastcont: "O'tmishda davom etayotgan harakat (to'lqin) va uni bo'lgan qisqa voqea (nuqta)",
  perfcont: "O'tmishda boshlangan va hozirgacha davom etayotgan harakat",
  pastperf: "O'tmishdagi voqeadan ham oldinroq bo'lgan voqea",
  futcont: "Kelajakdagi ma'lum paytda davom etayotgan harakat",
  futperf: "Kelajakdagi nuqtagacha tugagan bo'ladigan harakat",
};

function Timeline({ kind }: { kind: string }) {
  const nowX = 260;
  return (
    <figure className="gv-time">
      <svg viewBox="0 0 520 96" role="img" aria-label={TIME_TXT[kind]}>
        <line x1="20" y1="56" x2="500" y2="56" className="ax" />
        <polygon points="500,50 512,56 500,62" className="axh" />
        <line x1={nowX} y1="36" x2={nowX} y2="76" className="now" />
        <text x="40" y="90" className="lbl">o&apos;tmish</text>
        <text x={nowX} y="90" className="lbl" textAnchor="middle">hozir</text>
        <text x="480" y="90" className="lbl" textAnchor="end">kelajak</text>
        {kind === "habit" && [60, 120, 180, 260, 340, 400, 460].map((x, i) => <circle key={i} cx={x} cy="56" r="7" className="pt" style={{ animationDelay: `${i * 0.12}s` }} />)}
        {kind === "now" && <path d={`M${nowX - 60} 56 q15 -22 30 0 t30 0 t30 0 t30 0`} className="wave" />}
        {kind === "past" && <><circle cx="130" cy="56" r="9" className="pt" /><text x="130" y="30" className="lbl" textAnchor="middle">yesterday</text></>}
        {kind === "future" && <><path d={`M${nowX} 56 Q${nowX + 70} 10 ${nowX + 140} 56`} className="arc" /><circle cx={nowX + 140} cy="56" r="9" className="pt" /><text x={nowX + 140} y="30" className="lbl" textAnchor="middle">tomorrow</text></>}
        {kind === "pastcont" && <><path d="M70 56 q15 -22 30 0 t30 0 t30 0 t30 0 t30 0" className="wave" /><circle cx="160" cy="56" r="9" className="pt" /><text x="160" y="26" className="lbl" textAnchor="middle">phone rang</text></>}
        {kind === "perfcont" && <><path d={`M110 56 q15 -22 30 0 t30 0 t30 0 t30 0 t${nowX - 230} 0`} className="wave" /><circle cx="110" cy="56" r="6" className="pt" /><text x="110" y="30" className="lbl" textAnchor="middle">since…</text><text x={nowX - 10} y="30" className="lbl" textAnchor="end">for 2 hours</text></>}
        {kind === "pastperf" && <><circle cx="80" cy="56" r="9" className="pt" /><text x="80" y="28" className="lbl" textAnchor="middle">had left</text><circle cx="190" cy="56" r="7" className="pt" style={{ animationDelay: ".3s" }} /><text x="190" y="28" className="lbl" textAnchor="middle">I arrived</text><path d="M80 56 Q135 14 190 56" className="arc" /></>}
        {kind === "futcont" && <><path d={`M${nowX + 70} 56 q15 -22 30 0 t30 0 t30 0 t30 0`} className="wave" /><line x1={nowX + 130} y1="36" x2={nowX + 130} y2="76" className="now" /><text x={nowX + 130} y="28" className="lbl" textAnchor="middle">at 10 tomorrow</text></>}
        {kind === "futperf" && <><circle cx={nowX + 80} cy="56" r="8" className="pt" /><path d={`M${nowX + 80} 56 Q${nowX + 120} 14 ${nowX + 170} 56`} className="arc" /><line x1={nowX + 170} y1="36" x2={nowX + 170} y2="76" className="now" /><text x={nowX + 170} y="28" className="lbl" textAnchor="middle">by June</text></>}
        {kind === "perfect" && <><circle cx="140" cy="56" r="8" className="pt" /><path d={`M140 56 Q200 4 ${nowX} 56`} className="arc" /><text x="200" y="22" className="lbl" textAnchor="middle">natija hozir</text></>}
      </svg>
      <figcaption>{TIME_TXT[kind]}</figcaption>
    </figure>
  );
}

export default function GrammarViz({ id }: { id: string }) {
  const v = VIZ[id];
  if (!v) return null;
  return (
    <section className="gv" data-no-translit>
      <div className="gv-h">📊 Bir qarashda</div>
      {v.time && <Timeline kind={v.time} />}
      {v.rows && (
        <div className="gv-rows">
          {v.rows.map((r, i) => (
            <div key={i} className="gv-row">
              <span className={`gv-sign ${r.sign === "+" ? "p" : r.sign === "?" ? "q" : "m"}`}>{r.sign}</span>
              {r.label && <small className="gv-lbl">{r.label}</small>}
              <div className="gv-chips">{r.chips.map(([t, k], j) => <span key={j} className="gv-seg">{j > 0 && <i className="gv-plus">+</i>}<span className={`gv-c ${k}`}>{t}</span></span>)}</div>
            </div>
          ))}
          <div className="gv-legend"><span className="gv-c s">ega</span><span className="gv-c a">yordamchi</span><span className="gv-c v">fe&apos;l</span><span className="gv-c n">inkor</span></div>
        </div>
      )}
      {v.pairs && (
        <div className="gv-pairs">
          {v.pairs.map((g, i) => (
            <div key={i} className="gv-pg">
              <b>{g.title}</b>
              {g.items.map(([a, b], j) => <div key={j} className="gv-pair"><span>{a}</span><i>→</i><span>{b}</span></div>)}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
