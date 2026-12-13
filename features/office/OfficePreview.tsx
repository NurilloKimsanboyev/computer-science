"use client";
/**
 * Office "natija" oynasi: hujjat (Word), jadval (Excel) yoki slayd (PowerPoint) ko'rinishi.
 * fx — qaysi o'zgarish ko'rsatiladi; run=true bo'lganda animatsiya boshlanadi (CSS: .pv[data-fx=…].run).
 */
type P = { app: string; fx: string; run: boolean; icon?: string; label?: string };

const ROWS = [
  ["Daftar", "5 000", "10", "50 000", "Arzon"],
  ["Ruchka", "3 000", "20", "60 000", "Arzon"],
  ["Kitob", "45 000", "4", "180 000", "Qimmat"],
  ["Sumka", "120 000", "1", "120 000", "Qimmat"],
  ["Qalam", "2 000", "15", "30 000", "Arzon"],
];
// Narx bo'yicha saralangandagi yangi o'rinlar (0-indeksdan)
const SORTED_POS = [2, 1, 3, 4, 0];

function Word({ fx }: { fx: string }) {
  return (
    <div className="pv-desk">
      <div className="pv-page p1">
        <div className="pv-hdr">Toshkent — 2026 · Referat</div>
        <div className="pv-wm">NAMUNA</div>
        <div className="pv-cover">
          <b>KOMPYUTER TARMOQLARI</b>
          <span>Referat · 1-kurs talabasi</span>
        </div>
        <div className="pv-title">Kompyuter tarmoqlari</div>
        <div className="pv-toc">
          <b>Mundarija</b>
          {["Kirish", "1. Tarmoq turlari", "2. IP manzili", "Xulosa"].map((t, i) => (
            <div key={t} className="pv-toc-row" style={{ ["--d" as string]: `${i * 0.25}s` }}>
              <span>{t}</span>
              <i />
              <em data-old={i + 2} data-new={i * 2 + 3} />
            </div>
          ))}
        </div>
        <div className="pv-body">
          <div className="pv-img">
            <span>🏞️</span>
            {["tl", "tr", "bl", "br"].map((c) => <i key={c} className={`h ${c}`} />)}
          </div>
          <div className="pv-shape" />
          {[92, 100, 86, 97, 78, 95, 64].map((w, i) => (
            <p key={i} className="pv-l" style={{ ["--w" as string]: `${w}%`, ["--d" as string]: `${i * 0.18}s` }}>
              {i === 1 && <span className="pv-typo" />}
              {i === 2 && <span className="pv-link">www.ziyonet.uz</span>}
            </p>
          ))}
          <ul className="pv-list">
            {[70, 55, 62].map((w, i) => <li key={i} style={{ ["--w" as string]: `${w}%`, ["--d" as string]: `${i * 0.2}s` }} />)}
          </ul>
          <table className="pv-tbl">
            <tbody>
              {[0, 1, 2, 3].map((r) => (
                <tr key={r}>
                  {[0, 1, 2].map((c) => (
                    <td key={c} style={{ ["--d" as string]: `${(r * 3 + c) * 0.08}s` }} className={`c${r * 3 + c}`}>
                      {r === 0 ? ["Nomi", "Soni", "Narx"][c] : ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="pv-comment">💬 Bu yerga manba qo'shing</div>
        </div>
        <div className="pv-pnum">1</div>
        <div className="pv-break">— Sahifa uzilishi —</div>
      </div>
      <div className="pv-page p2">
        <div className="pv-title s">1. Tarmoq turlari</div>
        {[90, 96, 80, 70].map((w, i) => <p key={i} className="pv-l" style={{ ["--w" as string]: `${w}%` }} />)}
        <div className="pv-pnum">2</div>
      </div>
      {fx === "image" && (
        <div className="pv-dialog pv-open">
          <b>📂 Rasm qo&apos;shish — Bu qurilmadan</b>
          <div className="pv-files">
            <span>🖼️ tog.jpg</span>
            <span className="pick">🏞️ tarmoq.png</span>
            <span>🖼️ logo.png</span>
          </div>
          <div className="pv-dbtn"><span>Bekor qilish</span><span className="go">Ochish</span></div>
        </div>
      )}
      {fx === "save" && <SaveDialog name="referat.docx" />}
    </div>
  );
}

function SaveDialog({ name }: { name: string }) {
  return (
    <div className="pv-dialog pv-save">
      <b>💾 Saqlash</b>
      <div className="pv-path">📁 Hujjatlar › Universitet</div>
      <div className="pv-name"><span className="pv-typed" style={{ ["--n" as string]: name.length }}>{name}</span></div>
      <div className="pv-dbtn"><span>Bekor qilish</span><span className="go">Saqlash</span></div>
      <div className="pv-fly">📄</div>
    </div>
  );
}

function Excel() {
  const cols = ["A", "B", "C", "D", "E"];
  return (
    <div className="pv-xl">
      <div className="pv-fbar">
        <span className="pv-namebox">D2</span>
        <span className="pv-fx">fx</span>
        <span className="pv-formula">
          <i className="f-base">=B2*C2</i>
          <i className="f-sum">=SUM(D2:D6)</i>
          <i className="f-abs">=B2*C2*<u>$F$1</u></i>
          <i className="f-if">=IF(D2&gt;100000;&quot;Qimmat&quot;;&quot;Arzon&quot;)</i>
        </span>
      </div>
      <div className="pv-grid">
        <div className="pv-row hd">
          <span className="rn" />
          {cols.map((c) => <span key={c} className={`ch ch-${c}`}>{c}</span>)}
        </div>
        <div className="pv-row r-head">
          <span className="rn">1</span>
          {["Mahsulot", "Narx", "Soni", "Jami", "Baho"].map((h, i) => (
            <span key={h} className={`c c-${cols[i]}`} style={{ ["--d" as string]: `${i * 0.25}s` }}>
              {h}
              <em className="dd">▼</em>
            </span>
          ))}
        </div>
        {ROWS.map((r, ri) => (
          <div key={ri} className={`pv-row r-data r${ri}`} style={{ ["--d" as string]: `${ri * 0.22}s`, ["--to" as string]: SORTED_POS[ri] - ri, ["--hide" as string]: r[4] === "Arzon" ? 1 : 0 }}>
            <span className="rn">{ri + 2}</span>
            <span className="c c-A">{r[0]}</span>
            <span className="c c-B num">{r[1]}</span>
            <span className="c c-C num">{r[2]}</span>
            <span className="c c-D num" style={{ ["--d2" as string]: `${ri * 0.2}s` }}>{r[3]}</span>
            <span className={`c c-E tag-${r[4] === "Qimmat" ? "hi" : "lo"}`} style={{ ["--d2" as string]: `${ri * 0.2}s` }}>{r[4]}</span>
          </div>
        ))}
        <div className="pv-row r-sum">
          <span className="rn">7</span>
          <span className="c c-A"><b>Jami</b></span>
          <span className="c c-B" />
          <span className="c c-C" />
          <span className="c c-D num"><b>440 000</b></span>
          <span className="c c-E" />
        </div>
        <div className="pv-sel" />
        <div className="pv-ants" />
        <div className="pv-handle" />
      </div>
      <div className="pv-chart">
        <b className="pv-ct">Savdo — mahsulotlar bo&apos;yicha</b>
        <div className="pv-bars">
          {[50, 60, 180, 120, 30].map((v, i) => (
            <div key={i} className="pv-bar" style={{ ["--h" as string]: `${(v / 180) * 100}%`, ["--d" as string]: `${i * 0.12}s` }}>
              <em>{v}k</em>
            </div>
          ))}
        </div>
        <svg className="pv-line" viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M5 45 L27 42 L50 8 L73 22 L95 50" /></svg>
        <div className="pv-pie" />
      </div>
    </div>
  );
}

function Ppt({ fx }: { fx: string }) {
  return (
    <div className="pv-ppt">
      <div className="pv-thumbs">
        {[1, 2, 3].map((n) => (
          <div key={n} className={`pv-th t${n}`}>
            <span>{n}</span>
            <i />
          </div>
        ))}
        <div className="pv-th t4 new"><span>4</span><i /></div>
      </div>
      <div className="pv-stage">
        <div className="pv-slide s-main">
          <div className="pv-stitle"><span className="pv-typed" style={{ ["--n" as string]: 21 }}>Kompyuter tarmoqlari</span></div>
          <div className="pv-ssub">Ali Valiyev · 1-kurs</div>
          <div className="pv-simg">🛰️</div>
          <div className="pv-sel2">{["tl", "tr", "bl", "br"].map((c) => <i key={c} className={`h ${c}`} />)}</div>
          <svg className="pv-pen" viewBox="0 0 200 100"><path d="M40 70 C70 95 130 95 160 62" /></svg>
          <div className="pv-shape" />
        </div>
        <div className="pv-slide s-next">
          <div className="pv-stitle">1. Tarmoq turlari</div>
          <ul>
            <li>LAN — mahalliy tarmoq</li>
            <li>WAN — global tarmoq</li>
            <li>Wi-Fi — simsiz</li>
          </ul>
        </div>
        <div className="pv-black" />
        <div className="pv-presenter">
          <div className="pr-cur" />
          <div className="pr-side">
            <div className="pr-next">Keyingi slayd</div>
            <div className="pr-notes">📝 Qaydlar: LAN va WAN farqini misol bilan ayting…</div>
            <div className="pr-timer">⏱ 00:0<span className="pr-sec" /></div>
          </div>
        </div>
        <div className="pv-pane">
          <b>Animatsiya paneli</b>
          {["1 ★ Sarlavha — Paydo bo'lish", "2 ★ Rasm — Uchib kirish", "3 ★ Matn — Oldingidan keyin"].map((t, i) => (
            <span key={t} style={{ ["--d" as string]: `${i * 0.3}s` }}>{t}</span>
          ))}
        </div>
      </div>
      {fx === "save" && <SaveDialog name="taqdimot.pptx" />}
    </div>
  );
}

export default function OfficePreview({ app, fx, run, icon, label }: P) {
  return (
    <div className={`pv pv-${app}${run ? " run" : ""}`} data-fx={fx}>
      {app === "excel" ? <Excel /> : app === "powerpoint" ? <Ppt fx={fx} /> : <Word fx={fx} />}
      {fx === "generic" && icon && (
        <div className="pv-pop">
          <span>{icon}</span>
          <b>{label}</b>
        </div>
      )}
      <div className="pv-ripple" />
    </div>
  );
}
