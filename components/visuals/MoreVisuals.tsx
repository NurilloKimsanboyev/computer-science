import { ReactNode } from "react";

const T = ({ x, y, t, a = "middle", s = false }: { x: number; y: number; t: string; a?: "start" | "middle" | "end"; s?: boolean }) => (
  <text x={x} y={y} textAnchor={a} className={s ? "vs" : "vt"}>
    {t}
  </text>
);
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function Appear({ i, n, children }: { i: number; n: number; children: ReactNode }) {
  const t = Math.min(0.1 + (i / n) * 0.6, 0.8);
  return (
    <g>
      <animate attributeName="opacity" values="0;0;1;1;0" keyTimes={`0;${t};${t + 0.06};0.94;1`} dur="9s" repeatCount="indefinite" />
      {children}
    </g>
  );
}

function Pkt({ path, dur = 3, begin = 0, cls = "fc" }: { path: string; dur?: number; begin?: number; cls?: string }) {
  return (
    <circle r={5} className={cls}>
      <animateMotion dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" path={path} />
    </circle>
  );
}

const Box = ({ x, y, w = 110, h = 30, t, c = "fp2 sa" }: { x: number; y: number; w?: number; h?: number; t: string; c?: string }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={8} className={c} strokeWidth="2" />
    <text x={x + 12} y={y + h / 2 + 4} className="vt">{t}</text>
  </g>
);

function Basics() {
  const items = [
    ["💽 C:", 40, 30],
    ["📁 Users", 70, 76],
    ["📁 Ali", 100, 122],
    ["📁 Hujjatlar", 130, 168],
    ["📘 referat.docx", 160, 214],
  ] as const;
  return (
    <g>
      {items.map(([t, x, y], i) => (
        <Appear key={t} i={i} n={5}>
          {i > 0 && <path d={`M${x - 12} ${y - 16} V${y + 15} H${x}`} className="nofill sm" strokeWidth="1.5" strokeDasharray="3 3" />}
          <Box x={x} y={y} w={190} t={t} c={i === 4 ? "fp2 sc2" : "fp2 sa"} />
        </Appear>
      ))}
      <T x={400} y={100} t="Yo'l (path):" a="middle" s />
      <text x={400} y={118} textAnchor="middle" className="vs">C:\Users\Ali\</text>
      <text x={400} y={134} textAnchor="middle" className="vs">Hujjatlar\referat.docx</text>
      <T x={400} y={230} t="nom + .kengaytma" s />
    </g>
  );
}

function Explorer() {
  return (
    <g>
      <rect x={30} y={40} width={150} height={150} rx={10} className="fp2 sl" strokeWidth="2" />
      <text x={105} y={64} textAnchor="middle" className="vt">📁 Yuklamalar</text>
      <rect x={300} y={40} width={150} height={150} rx={10} className="fp2 sl" strokeWidth="2" />
      <text x={375} y={64} textAnchor="middle" className="vt">📁 Hujjatlar</text>
      <text x={105} y={120} textAnchor="middle" fontSize="30" opacity={0.3}>📄</text>
      <path d="M105 120 H375" className="nofill sa flow" strokeWidth="2" />
      <text x={0} y={8} fontSize="30" textAnchor="middle">📄
        <animateMotion dur="3.5s" repeatCount="indefinite" path="M105 120 H375" keyPoints="0;1;1" keyTimes="0;0.7;1" calcMode="linear" />
      </text>
      <T x={240} y={106} t="Ctrl + C → Ctrl + V" s />
      <path d="M105 190 V250" className="nofill sd flow" strokeWidth="2" />
      <text x={105} y={282} textAnchor="middle" fontSize="28">🗑️</text>
      <text x={0} y={8} fontSize="24" textAnchor="middle">📄
        <animateMotion dur="3.5s" begin="1s" repeatCount="indefinite" path="M60 190 V262" />
      </text>
      <T x={240} y={262} t="Delete → Savat (tiklash mumkin)" s />
      <T x={240} y={290} t="Shift + Delete — butunlay o'chadi" s />
    </g>
  );
}

function Formats() {
  const cards = [
    ["📘", ".docx", "Word"], ["📗", ".xlsx", "Excel"], ["📙", ".pptx", "Taqdimot"], ["📕", ".pdf", "PDF"],
    ["🖼️", ".jpg", "Foto"], ["🎵", ".mp3", "Audio"], ["🎬", ".mp4", "Video"], ["🗜️", ".zip", "Arxiv"],
  ];
  return (
    <g>
      {cards.map(([e, ext, n], i) => {
        const x = 30 + (i % 4) * 110;
        const y = 50 + Math.floor(i / 4) * 120;
        return (
          <g key={ext}>
            <rect x={x} y={y} width={96} height={104} rx={12} className="fp2 sl cyc" style={{ animationDelay: `${i * 0.85}s`, animationDuration: "7s" }} />
            <text x={x + 48} y={y + 48} textAnchor="middle" fontSize="32">{e}</text>
            <text x={x + 48} y={y + 74} textAnchor="middle" className="vt" fontFamily="ui-monospace, monospace">{ext}</text>
            <text x={x + 48} y={y + 92} textAnchor="middle" className="vs">{n}</text>
          </g>
        );
      })}
      <T x={240} y={296} t="Kengaytma fayl turini bildiradi" s />
    </g>
  );
}

function Archive() {
  return (
    <g>
      {range(5).map((i) => (
        <g key={i}>
          <text x={0} y={0} fontSize="26" textAnchor="middle">📄
            <animateMotion dur="3.6s" begin={`${i * 0.5}s`} repeatCount="indefinite" path={`M${50 + i * 14} ${60 + i * 30} L240 150`} />
            <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.8;0.9;1" dur="3.6s" begin={`${i * 0.5}s`} repeatCount="indefinite" />
          </text>
        </g>
      ))}
      <g className="pulse">
        <rect x={205} y={120} width={70} height={60} rx={10} className="fc" />
        <text x={240} y={158} textAnchor="middle" fontSize="12" fontWeight="800" fill="#2a1a00">.zip</text>
      </g>
      <T x={240} y={110} t="🗜️" />
      <T x={380} y={70} t="Hajm taqqoslash" s />
      <rect x={330} y={84} width={120} height={14} rx={7} className="fd" />
      <T x={330} y={116} t="Asl: 100 MB" a="start" s />
      <rect x={330} y={134} width={36} height={14} rx={7} className="fa" />
      <T x={330} y={166} t="Arxiv: ~30 MB" a="start" s />
      <T x={240} y={260} t="Ko'p fayl → bitta kichik fayl" s />
    </g>
  );
}

function Organize() {
  const mess = [[50, 70, -12], [110, 130, 8], [60, 190, 15], [150, 80, -6], [170, 190, 10], [90, 250, -9]] as const;
  return (
    <g>
      <T x={110} y={36} t="Tartibsiz ❌" />
      {mess.map(([x, y, r], i) => (
        <text key={i} x={x} y={y} fontSize="28" transform={`rotate(${r} ${x} ${y})`}>{["📄", "🖼️", "📘", "📄", "📗", "🎵"][i]}</text>
      ))}
      <path d="M200 150 H260" className="nofill sa flow" strokeWidth="3" />
      <text x={230} y={140} textAnchor="middle" fontSize="22" className="bob">✨</text>
      <T x={360} y={36} t="Tartibli ✅" />
      <Box x={290} y={56} w={160} t="📁 Ish" />
      <Box x={310} y={96} w={140} t="📁 2025" c="fp2 sb" />
      <Box x={330} y={136} w={120} t="📘 hisobot_v2" c="fp2 sc2" />
      <Box x={290} y={186} w={160} t="📁 O'qish" />
      <Box x={290} y={226} w={160} t="📁 Arxiv" />
      <T x={240} y={296} t="2025-03_Mavzu_v2.docx — tushunarli nom" s />
    </g>
  );
}

function Types() {
  return (
    <g>
      <rect x={20} y={60} width={150} height={150} rx={16} className="fp2 sa" strokeWidth="2" strokeDasharray="6 4" />
      <text x={95} y={84} textAnchor="middle" className="vt">LAN (uy/ofis)</text>
      {[[55, 130], [95, 110], [135, 130]].map(([x, y], i) => <text key={i} x={x} y={y} fontSize="24" textAnchor="middle">{["💻", "🖨️", "📱"][i]}</text>)}
      <text x={95} y={185} textAnchor="middle" fontSize="26">🔀</text>
      <path d="M170 135 H250" className="nofill sa flow" strokeWidth="2.5" />
      <ellipse cx={290} cy={135} rx={46} ry={34} className="fp2 sb" strokeWidth="2" />
      <text x={290} y={130} textAnchor="middle" className="vt">MAN</text>
      <text x={290} y={146} textAnchor="middle" className="vs">shahar</text>
      <path d="M336 135 H400" className="nofill sa flow" strokeWidth="2.5" />
      <text x={430} y={128} textAnchor="middle" fontSize="44">🌍</text>
      <text x={430} y={164} textAnchor="middle" className="vt">WAN</text>
      <text x={430} y={180} textAnchor="middle" className="vs">dunyo</text>
      <Pkt path="M95 185 L95 150 L170 135 H250 L290 135 H400" dur={4} />
      <Pkt path="M95 185 L95 150 L170 135 H250 L290 135 H400" dur={4} begin={2} cls="fa" />
      <T x={240} y={270} t="Kichikdan kattaga: LAN → MAN → WAN" s />
    </g>
  );
}

function Devices() {
  const lines = ["M240 40 V90", "M240 90 V140", "M240 140 L120 210", "M240 140 L240 210", "M240 140 L360 210", "M360 210 L420 270"];
  return (
    <g>
      {lines.map((d, i) => <path key={i} d={d} className="nofill sa flow" strokeWidth="2" opacity={0.8} />)}
      {[["☁️", 240, 40, "Internet"], ["📟", 240, 90, "Modem"], ["📡", 240, 140, "Router"], ["🔀", 120, 215, "Switch"], ["💻", 240, 215, "Kompyuter"], ["📶", 360, 215, "Access Point"], ["📱", 420, 275, "Telefon"]].map(([e, x, y, l]) => (
        <g key={l as string}>
          <circle cx={x as number} cy={y as number} r={22} className="fp2 sl" strokeWidth="2" />
          <text x={x as number} y={(y as number) + 8} textAnchor="middle" fontSize="22">{e}</text>
          <text x={(x as number) + 28} y={(y as number) + 4} className="vs">{l}</text>
        </g>
      ))}
      <Pkt path="M240 40 V90 V140 L120 210" dur={3} />
      <Pkt path="M240 40 V90 V140 L360 210 L420 270" dur={3.6} begin={1} cls="fa" />
    </g>
  );
}

function Osi() {
  const L = [["Ilova", "HTTP · DNS · SMTP", "fa"], ["Transport", "TCP · UDP", "fb"], ["Internet", "IP-manzil", "fc"], ["Kanal", "Ethernet · Wi-Fi · MAC", "fd"]] as const;
  return (
    <g>
      {L.map(([n, d, c], i) => (
        <g key={n}>
          <rect x={110} y={30 + i * 62} width={260} height={50} rx={10} className="fp2 sl cyc" style={{ animationDelay: `${i * 0.8}s`, animationDuration: "7s" }} />
          <rect x={110} y={30 + i * 62} width={8} height={50} rx={4} className={c} />
          <text x={132} y={52 + i * 62} className="vt">{i + 1}. {n}</text>
          <text x={132} y={68 + i * 62} className="vs">{d}</text>
          <rect x={300 - i * 10} y={44 + i * 62} width={60 + i * 10} height={22} rx={5} className={c} opacity={0.35 + i * 0.15} />
        </g>
      ))}
      <path d="M60 40 V260" className="nofill sa flow" strokeWidth="2.5" />
      <T x={60} y={284} t="Yuborish ↓" s />
      <path d="M420 260 V40" className="nofill sb flow" strokeWidth="2.5" />
      <T x={420} y={284} t="Qabul ↑" s />
    </g>
  );
}

function Ip() {
  const oct = [["192", "11000000"], ["168", "10101000"], ["1", "00000001"], ["25", "00011001"]];
  return (
    <g>
      <T x={240} y={36} t="IPv4-manzil" />
      {oct.map(([d, b], i) => {
        const x = 30 + i * 112;
        const net = i < 3;
        return (
          <g key={i}>
            <rect x={x} y={50} width={96} height={56} rx={10} className={`fp2 ${net ? "sa" : "sc2"} ${net ? "" : "pulse"}`} strokeWidth="2.5" />
            <text x={x + 48} y={88} textAnchor="middle" fontSize="26" fontWeight="800" className="ft">{d}</text>
            <text x={x + 48} y={128} textAnchor="middle" fontSize="13" fontFamily="ui-monospace, monospace" className="fm">{b}</text>
            <text x={x + 48} y={168} textAnchor="middle" fontSize="15" fontWeight="700" className={net ? "fa" : "fc"}>{net ? "255" : "0"}</text>
            {i < 3 && <text x={x + 104} y={90} textAnchor="middle" fontSize="26" className="fm">.</text>}
          </g>
        );
      })}
      <rect x={30} y={190} width={320} height={10} rx={5} className="fa" opacity={0.6} />
      <rect x={366} y={190} width={96} height={10} rx={5} className="fc" opacity={0.8} />
      <T x={190} y={220} t="Tarmoq qismi" s />
      <T x={414} y={220} t="Qurilma" s />
      <T x={240} y={150} t="Ikkilik ko'rinish (8 bit)" s />
      <T x={240} y={286} t="Maska: 255.255.255.0 (pastda)" s />
    </g>
  );
}

function Tools() {
  const lines = ["> ping google.com", "Reply from 142.250.x.x  time=18ms", "Reply from 142.250.x.x  time=17ms", "Reply from 142.250.x.x  time=19ms", "Yo'qotish: 0%"];
  return (
    <g>
      <rect x={40} y={20} width={400} height={190} rx={10} className="fp2 sl" strokeWidth="2" />
      <rect x={40} y={20} width={400} height={26} rx={10} className="fp" />
      <text x={56} y={38} className="vs">cmd — ping</text>
      {lines.map((l, i) => (
        <text key={i} x={58} y={76 + i * 26} fontSize="12.5" fontFamily="ui-monospace, monospace" className={i === 0 ? "fc" : "fa"} style={{ opacity: 0, animation: `fadein .01s ${i * 0.9}s forwards` }}>
          {l}
        </text>
      ))}
      <rect x={58} y={206} width={9} height={0} className="fa" />
      <text x={60} y={250} textAnchor="middle" fontSize="26">💻</text>
      <text x={420} y={250} textAnchor="middle" fontSize="26">🖥️</text>
      <path d="M80 244 H400" className="nofill sa flow" strokeWidth="2" />
      <Pkt path="M80 244 H400" dur={2} />
      <Pkt path="M400 252 H80" dur={2} begin={1} cls="fa" />
      <T x={240} y={290} t="Paket borib-keladi — kechikish ms da" s />
    </g>
  );
}

function FileSystem() {
  const chain = [3, 7, 12, 13];
  const cells = range(36);
  const cx = (i: number) => 36 + (i % 12) * 36;
  const cy = (i: number) => 186 + Math.floor(i / 12) * 30;
  const d = `M${cx(3) + 15} ${cy(3) + 12} L${cx(7) + 15} ${cy(7) + 12} L${cx(12) + 15} ${cy(12) + 12} L${cx(13) + 15} ${cy(13) + 12}`;
  return (
    <g>
      <T x={30} y={22} t="Disk" a="start" s />
      <rect x={30} y={28} width={420} height={22} rx={6} className="fp2 sl" />
      <rect x={32} y={30} width={40} height={18} rx={4} className="fm" opacity={0.7} />
      <rect x={76} y={30} width={230} height={18} rx={4} className="fb" opacity={0.8} />
      <rect x={310} y={30} width={138} height={18} rx={4} className="fa" opacity={0.7} />
      <T x={52} y={66} t="EFI" s />
      <T x={190} y={66} t="C: (NTFS)" s />
      <T x={380} y={66} t="D: (exFAT)" s />
      <Box x={30} y={80} w={150} h={34} t="referat.docx → #5120" />
      <path d="M180 97 H230" className="nofill sa flow" strokeWidth="2" />
      <Box x={230} y={72} w={220} h={50} t="" c="fp2 sc2" />
      <text x={242} y={92} className="vt">MFT #5120</text>
      <text x={242} y={110} className="vs">12 KB · klasterlar: 3, 7, 12, 13</text>
      <path d="M340 122 V160 H100 V176" className="nofill sc2 flow" strokeWidth="2" />
      <T x={240} y={150} t="Klasterlar (har biri 4 KB)" s />
      {cells.map((i) => (
        <g key={i}>
          <rect x={cx(i)} y={cy(i)} width={32} height={26} rx={4} className={chain.includes(i) ? "fb" : "fp2 sl"} opacity={chain.includes(i) ? 0.95 : 1} />
          <text x={cx(i) + 16} y={cy(i) + 17} textAnchor="middle" className="vs">{i}</text>
        </g>
      ))}
      <path d={d} className="nofill sc2 flow" strokeWidth="2.5" />
      <Pkt path={d} dur={4} />
      <T x={240} y={300} t="Nom → yozuv raqami → klasterlar zanjiri" s />
    </g>
  );
}

function Paths() {
  const cols = [
    { x: 14, os: "Windows", root: "C:\\", kids: ["Users", "Windows", "Program Files"], leaf: "Ali\\referat.docx", c: "fa" },
    { x: 172, os: "Linux", root: "/", kids: ["home", "etc", "usr"], leaf: "ali/referat.docx", c: "fb" },
    { x: 330, os: "macOS", root: "/", kids: ["Users", "System", "Applications"], leaf: "ali/referat.docx", c: "fc" },
  ];
  return (
    <g>
      {cols.map((c) => (
        <g key={c.os}>
          <rect x={c.x} y={20} width={138} height={250} rx={12} className="fp2 sl" />
          <text x={c.x + 69} y={42} textAnchor="middle" className="vt">{c.os}</text>
          <rect x={c.x + 34} y={54} width={70} height={26} rx={8} className={c.c} opacity={0.85} />
          <text x={c.x + 69} y={72} textAnchor="middle" fontSize="13" fontWeight="800" fill="#04121a">{c.root}</text>
          {c.kids.map((k, i) => (
            <g key={k}>
              <path d={`M${c.x + 69} 80 V${100 + i * 38} H${c.x + 20}`} className="nofill sm" strokeWidth="1.2" strokeDasharray="3 3" />
              <rect x={c.x + 20} y={90 + i * 38} width={108} height={24} rx={6} className="fp sl" />
              <text x={c.x + 28} y={106 + i * 38} className="vs">📁 {k}</text>
            </g>
          ))}
          <text x={c.x + 69} y={226} textAnchor="middle" className="vs">{c.leaf}</text>
          <path d={`M${c.x + 69} 80 V100 H${c.x + 20} M${c.x + 74} 114 V216`} className={`nofill flow ${c.c === "fa" ? "sa" : c.c === "fb" ? "sb" : "sc2"}`} strokeWidth="2" />
          <text x={c.x + 69} y={250} textAnchor="middle" fontSize="18">📘</text>
        </g>
      ))}
      <T x={240} y={296} t="Ildiz → papkalar → fayl: manzil shunday hosil bo'ladi" s />
    </g>
  );
}

function Deletion() {
  const cellFill = (i: number) => ["#a78bfa", "#a78bfa", "#fb7185", "#fb7185", "#a78bfa"];
  return (
    <g>
      <Box x={30} y={30} w={170} h={36} t="📘 referat.docx" />
      <path d="M36 48 H196" className="nofill sd" strokeWidth="3">
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.15;0.2;0.9;1" dur="9s" repeatCount="indefinite" />
      </path>
      <text x={330} y={46} className="vt">
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.15;0.2;0.9;1" dur="9s" repeatCount="indefinite" />
        1) Yozuv 'o'chirilgan' deb belgilandi
      </text>
      <T x={240} y={106} t="Klasterlar (diskdagi haqiqiy ma'lumot)" s />
      {range(4).map((i) => (
        <g key={i}>
          <rect x={80 + i * 80} y={120} width={64} height={54} rx={8} fill="#a78bfa">
            <animate attributeName="fill" values={cellFill(i).join(";")} keyTimes="0;0.3;0.55;0.9;1" dur="9s" repeatCount="indefinite" />
          </rect>
          <text x={112 + i * 80} y={152} textAnchor="middle" fontSize="12" fontWeight="800" fill="#04121a">data {i + 1}</text>
        </g>
      ))}
      <text x={240} y={206} textAnchor="middle" className="vt">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.2;0.25;0.5;0.55;1" dur="9s" repeatCount="indefinite" />
        2) Klasterlar 'bo'sh' deb belgilandi, lekin ma'lumot hali joyida ✅ tiklash mumkin
      </text>
      <text x={240} y={206} textAnchor="middle" className="vt" fill="var(--d)">
        <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.55;0.6;0.9;1" dur="9s" repeatCount="indefinite" />
        3) Yangi fayl ustiga yozildi ❌ endi tiklab bo'lmaydi
      </text>
      <text x={240} y={256} textAnchor="middle" fontSize="26" className="bob">🗑️</text>
      <T x={240} y={296} t="Muhim: o'chirgach diskka yozmang!" s />
    </g>
  );
}

function Recovery() {
  const steps = [["1", "🗑️", "Savat"], ["2", "🕰️", "Zaxira / versiya"], ["3", "🔍", "Tiklash dasturi"], ["4", "🧑‍🔧", "Mutaxassis"]];
  return (
    <g>
      <rect x={30} y={18} width={420} height={32} rx={10} className="fd" opacity={0.2} />
      <text x={240} y={39} textAnchor="middle" className="vt" fill="var(--d)">⚠ Avval: diskka yozishni to'xtating!</text>
      {steps.map(([n, e, l], i) => (
        <g key={n}>
          <rect x={26 + i * 112} y={90} width={100} height={110} rx={14} className="fp2 sa cyc" style={{ animationDelay: `${i * 1.2}s`, animationDuration: "7s" }} />
          <text x={76 + i * 112} y={134} textAnchor="middle" fontSize="34">{e}</text>
          <text x={76 + i * 112} y={164} textAnchor="middle" className="vt">{l}</text>
          <text x={76 + i * 112} y={184} textAnchor="middle" className="vs">{n}-daraja</text>
          {i < 3 && <path d={`M${126 + i * 112} 145 H${138 + i * 112}`} className="nofill sa" strokeWidth="2.5" />}
        </g>
      ))}
      <path d="M40 232 H440" className="nofill sa flow" strokeWidth="2.5" />
      <Pkt path="M40 232 H440" dur={4} />
      <T x={40} y={256} t="Oson / arzon" a="start" s />
      <T x={440} y={256} t="Qiyin / qimmat" a="end" s />
      <T x={240} y={296} t="Oddiy usuldan boshlang" s />
    </g>
  );
}

export const moreMap: Record<string, () => ReactNode> = {
  basics: Basics, explorer: Explorer, formats: Formats, archive: Archive, organize: Organize,
  "file-system": FileSystem, paths: Paths, deletion: Deletion, recovery: Recovery,
  types: Types, devices: Devices, osi: Osi, ip: Ip, tools: Tools,
};
