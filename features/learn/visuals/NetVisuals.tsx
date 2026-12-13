import { ReactNode } from "react";
import { moreMap } from "./MoreVisuals";

const T = ({ x, y, t, a = "middle", s = false }: { x: number; y: number; t: string; a?: "start" | "middle" | "end"; s?: boolean }) => (
  <text x={x} y={y} textAnchor={a} className={s ? "vs" : "vt"}>
    {t}
  </text>
);
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const Node = ({ x, y, e, label, r = 26 }: { x: number; y: number; e: string; label: string; r?: number }) => (
  <g>
    <circle cx={x} cy={y} r={r} className="fp2 sa" strokeWidth="2" />
    <text x={x} y={y + 8} textAnchor="middle" fontSize={r * 0.85}>{e}</text>
    <T x={x} y={y + r + 16} t={label} s />
  </g>
);

const Pkt = ({ path, dur = 3, begin = 0, cls = "fc" }: { path: string; dur?: number; begin?: number; cls?: string }) => (
  <circle r={5} className={cls}>
    <animateMotion dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" path={path} />
  </circle>
);

function How() {
  const out = "M60 150 H160 H260 L420 210";
  return (
    <g>
      <path d={out} className="nofill sa flow" strokeWidth="2.5" />
      <path d="M260 150 L350 70" className="nofill sb flow" strokeWidth="2" />
      <Node x={60} y={150} e="💻" label="Siz" />
      <Node x={160} y={150} e="📡" label="Router" />
      <Node x={260} y={150} e="🏢" label="Provayder" />
      <Node x={350} y={70} e="📖" label="DNS" />
      <Node x={420} y={210} e="🖧" label="Server" />
      <Pkt path={out} dur={3} />
      <Pkt path={out} dur={3} begin={1} cls="fa" />
      <Pkt path="M260 150 L350 70" dur={2} cls="fb" />
      <T x={400} y={50} t="example.uz → 93.184.x.x" a="middle" s />
      <T x={240} y={270} t="So'rov → DNS → server → javob (paketlar)" s />
    </g>
  );
}

function Browser() {
  const segs = [
    ["https://", 70, 67, "fa", "Protokol"],
    ["www.", 140, 34, "fb", "Subdomen"],
    ["example.uz", 176, 84, "fc", "Domen"],
    ["/darslar", 262, 67, "fd", "Yo'l"],
    ["?id=5", 331, 42, "fa", "Parametr"],
  ] as const;
  return (
    <g>
      <rect x={40} y={60} width={400} height={44} rx={22} className="fp2 sl" strokeWidth="2" />
      <text x={56} y={88} fontSize="16">🔒</text>
      {segs.map(([t, x, w, c, l], i) => (
        <g key={t}>
          <rect x={x + 2} y={72} width={w} height={22} rx={5} className={c} opacity={0.25}>
            <animate attributeName="opacity" values="0.15;0.7;0.15" dur="7.5s" begin={`${i * 1.5}s`} repeatCount="indefinite" />
          </rect>
          <text x={x + 2} y={89} fontSize="14" fontFamily="ui-monospace, monospace" textLength={w} lengthAdjust="spacingAndGlyphs" className="ft">{t}</text>
          <line x1={x + 2 + w / 2} y1={104} x2={x + 2 + w / 2} y2={150 + (i % 2) * 30} className="vl" />
          <T x={x + 2 + w / 2} y={164 + (i % 2) * 30} t={l} />
        </g>
      ))}
      <T x={240} y={250} t="Havola (URL) tuzilishi" s />
    </g>
  );
}

function Env({ path, begin = 0 }: { path: string; begin?: number }) {
  return (
    <g>
      <rect x={-14} y={-9} width={28} height={18} rx={2} className="fc" />
      <path d="M-14 -9 L0 3 L14 -9" className="nofill" stroke="#2a1a00" strokeWidth="1.5" />
      <animateMotion dur="5s" begin={`${begin}s`} repeatCount="indefinite" path={path} />
    </g>
  );
}

function Email() {
  const path = "M50 150 H170 H310 H430";
  return (
    <g>
      <path d={path} className="nofill sa flow" strokeWidth="2.5" />
      <Node x={50} y={150} e="🧑" label="Yuboruvchi" />
      <Node x={170} y={150} e="🖥️" label="SMTP server" />
      <Node x={310} y={150} e="🖥️" label="Oluvchi server" />
      <Node x={430} y={150} e="📬" label="Inbox" />
      <Env path={path} />
      <Env path={path} begin={2.5} />
      <T x={110} y={120} t="SMTP" s />
      <T x={370} y={120} t="IMAP" s />
      <T x={240} y={250} t="Xat serverlar orqali manzilga yetib boradi" s />
    </g>
  );
}

function Wifi() {
  return (
    <g>
      {range(3).map((i) => (
        <circle key={i} cx={240} cy={170} r={20} className="nofill sa">
          <animate attributeName="r" values="20;130" dur="3s" begin={`${i}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.9;0" dur="3s" begin={`${i}s`} repeatCount="indefinite" />
        </circle>
      ))}
      <rect x={210} y={160} width={60} height={26} rx={6} className="fb" />
      <line x1={220} y1={160} x2={216} y2={136} className="sb" strokeWidth="3" />
      <line x1={260} y1={160} x2={264} y2={136} className="sb" strokeWidth="3" />
      {range(3).map((i) => <circle key={i} cx={228 + i * 12} cy={173} r={2.5} className="fa blink" style={{ animationDelay: `${i * 0.3}s` }} />)}
      <T x={240} y={208} t="Router" s />
      <text x={90} y={90} fontSize="30" textAnchor="middle">💻</text>
      <text x={400} y={80} fontSize="30" textAnchor="middle">📱</text>
      <text x={400} y={250} fontSize="30" textAnchor="middle">📺</text>
      <text x={80} y={250} fontSize="30" textAnchor="middle">🎮</text>
      <path d="M240 170 L90 90 M240 170 L400 80 M240 170 L400 250 M240 170 L80 250" className="nofill sa flow" strokeWidth="1.5" opacity={0.6} />
      <T x={240} y={290} t="2,4 GHz — uzoqroq · 5 GHz — tezroq" s />
    </g>
  );
}

function Cloud() {
  const devs = [[90, 230, "💻"], [240, 250, "📱"], [390, 230, "📋"]] as const;
  return (
    <g>
      <path d="M170 110 a36 36 0 0 1 20 -66 a50 50 0 0 1 96 6 a36 36 0 0 1 24 60 z" className="fp2 sa" strokeWidth="2.5" />
      <text x={240} y={92} textAnchor="middle" fontSize="28">☁️</text>
      <T x={240} y={126} t="Bulut (server)" s />
      {devs.map(([x, y, e], i) => {
        const up = `M${x} ${y - 24} L240 130`;
        return (
          <g key={i}>
            <path d={up} className="nofill sa flow" strokeWidth="1.8" />
            <text x={x} y={y + 8} textAnchor="middle" fontSize="32">{e}</text>
            <Pkt path={up} dur={2.4} begin={i * 0.5} cls="fa" />
            <Pkt path={`M240 130 L${x} ${y - 24}`} dur={2.4} begin={i * 0.5 + 1.2} cls="fb" />
          </g>
        );
      })}
      <T x={240} y={296} t="Fayl bir qurilmada o'zgardi — hammasida yangilandi" s />
    </g>
  );
}

function Passwords() {
  const rows = [
    ["123456", 40, "fd", "Bir zumda topiladi"],
    ["parol2024", 120, "fc", "Bir necha soat"],
    ["T!k8$vN2#qLm", 300, "fa", "Millionlab yil"],
  ] as const;
  return (
    <g>
      <text x={240} y={44} textAnchor="middle" fontSize="30">🔑</text>
      {rows.map(([p, w, c, t], i) => (
        <g key={p}>
          <text x={40} y={96 + i * 62} className="vt" fontFamily="ui-monospace, monospace">{p}</text>
          <rect x={40} y={106 + i * 62} width={300} height={14} rx={7} className="fp2 sl" />
          <rect x={40} y={106 + i * 62} width={w} height={14} rx={7} className={`${c} fillbar`} style={{ animationDelay: `${i * 0.4}s` }} />
          <T x={460} y={118 + i * 62} t={t} a="end" s />
        </g>
      ))}
      <T x={240} y={296} t="Uzun + noyob + turli belgilar = kuchli parol" s />
    </g>
  );
}

function Phishing() {
  return (
    <g>
      <rect x={60} y={90} width={300} height={170} rx={10} className="fp2 sl" strokeWidth="2" />
      <rect x={60} y={90} width={300} height={28} rx={10} className="fp" />
      <text x={76} y={109} className="vs">Kimdan: support@bank-uz.xyz</text>
      <rect x={72} y={130} width={170} height={10} rx={4} className="fm" opacity={0.5} />
      <text x={72} y={166} className="vt" fill="var(--d)">⚠ Hisobingiz bloklandi!</text>
      <rect x={72} y={180} width={216} height={10} rx={4} className="fm" opacity={0.4} />
      <rect x={72} y={216} width={150} height={26} rx={8} className="fd pulse" />
      <text x={147} y={234} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">Hozir tasdiqlash</text>
      <g style={{ transformOrigin: "420px 20px", animation: "sweep 3s ease-in-out infinite" }}>
        <line x1={420} y1={20} x2={420} y2={150} className="st" strokeWidth="2" />
        <path d="M420 150 q-22 24 -10 -2 q10 -14 20 4" className="nofill sd" strokeWidth="3" />
        <text x={420} y={176} textAnchor="middle" fontSize="26">🐟</text>
      </g>
      {[["Noma'lum domen", 380, 112], ["Shoshiltirish", 380, 166], ["Shubhali havola", 270, 280]].map(([t, x, y]) => (
        <T key={t as string} x={x as number} y={y as number} t={`🚩 ${t}`} a="start" s />
      ))}
    </g>
  );
}

function Malware() {
  const bugs = [[60, 60], [60, 240], [420, 70], [430, 240]] as const;
  return (
    <g>
      <path d="M240 60 L320 90 V160 C320 200 280 230 240 244 C200 230 160 200 160 160 V90 Z" className="fp2 sa" strokeWidth="3" />
      <path d="M215 150 l18 18 l34 -38" className="nofill sa" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={160} y={90} width={160} height={6} className="fa" opacity={0.5}>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 140;0 0" dur="3s" repeatCount="indefinite" />
      </rect>
      {bugs.map(([x, y], i) => (
        <g key={i}>
          <text x={0} y={0} fontSize="26" textAnchor="middle">
            🦠
            <animateMotion dur="3.5s" begin={`${i * 0.8}s`} repeatCount="indefinite" path={`M${x} ${y} L${i % 2 ? 300 : 180} 160`} />
            <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.8;0.85;1" dur="3.5s" begin={`${i * 0.8}s`} repeatCount="indefinite" />
          </text>
        </g>
      ))}
      <T x={240} y={290} t="Antivirus zararli fayllarni to'xtatadi" s />
    </g>
  );
}

function NetworkSafety() {
  return (
    <g>
      <rect x={40} y={16} width={400} height={36} rx={18} className="fp2 sl" strokeWidth="2" />
      <text x={58} y={40} fontSize="15">🔒</text>
      <text x={84} y={40} className="vt" fontFamily="ui-monospace, monospace">https://bank.uz</text>
      <text x={60} y={104} className="vt">HTTP — ochiq</text>
      <path d="M60 130 H420" className="nofill sd flow" strokeWidth="2.5" />
      <rect x={-34} y={-11} width={68} height={22} rx={6} className="fd">
        <animateMotion dur="4s" repeatCount="indefinite" path="M90 130 H400" />
      </rect>
      <text x={0} y={4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">parol123
        <animateMotion dur="4s" repeatCount="indefinite" path="M90 130 H400" />
      </text>
      <text x={240} y={118} textAnchor="middle" fontSize="22">👁</text>
      <text x={60} y={192} className="vt">HTTPS — shifrlangan</text>
      <path d="M60 218 H420" className="nofill sa flow" strokeWidth="2.5" />
      <rect x={-34} y={-11} width={68} height={22} rx={6} className="fa">
        <animateMotion dur="4s" repeatCount="indefinite" path="M90 218 H400" />
      </rect>
      <text x={0} y={4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#04121a">x7#Qz!9
        <animateMotion dur="4s" repeatCount="indefinite" path="M90 218 H400" />
      </text>
      <text x={240} y={206} textAnchor="middle" fontSize="22">🚫</text>
      <T x={240} y={286} t="Shifrlangan ma'lumotni ushlab olgan ham o'qiy olmaydi" s />
    </g>
  );
}

function Backup() {
  const items = [[80, "💻", "Asl nusxa", "Kompyuter"], [240, "💾", "2-nusxa", "Tashqi disk"], [400, "☁️", "3-nusxa", "Bulut (boshqa joy)"]] as const;
  return (
    <g>
      {items.map(([x, e, a, b], i) => (
        <g key={a}>
          <rect x={x - 56} y={80} width={112} height={110} rx={14} className="fp2 sa" strokeWidth="2" />
          <text x={x} y={132} textAnchor="middle" fontSize="38">{e}</text>
          <T x={x} y={160} t={a} />
          <T x={x} y={176} t={b} s />
          {i < 2 && (
            <>
              <path d={`M${x + 56} 135 H${x + 104}`} className="nofill sa flow" strokeWidth="2.5" />
              <Pkt path={`M${x + 56} 135 H${x + 104}`} dur={1.8} begin={i * 0.9} cls="fa" />
            </>
          )}
        </g>
      ))}
      <T x={240} y={44} t="3 — 2 — 1" />
      <T x={240} y={60} t="3 nusxa · 2 xil muhit · 1 tasi boshqa joyda" s />
      <T x={240} y={236} t="Bitta joy buzilsa, ma'lumotingiz yo'qolmaydi" s />
    </g>
  );
}

const map: Record<string, () => ReactNode> = {
  how: How, browser: Browser, email: Email, wifi: Wifi, cloud: Cloud,
  passwords: Passwords, phishing: Phishing, malware: Malware, "network-safety": NetworkSafety, backup: Backup,
};

export function NetVisual({ slug, title }: { slug: string; title: string }) {
  const V = map[slug] ?? moreMap[slug];
  return (
    <svg viewBox="0 0 480 320" className="viz" role="img" aria-label={`${title} infografikasi`}>
      {V ? <V /> : null}
    </svg>
  );
}
