import { ReactNode } from "react";

const T = ({ x, y, t, a = "middle", s = false }: { x: number; y: number; t: string; a?: "start" | "middle" | "end"; s?: boolean }) => (
  <text x={x} y={y} textAnchor={a} className={s ? "vs" : "vt"}>
    {t}
  </text>
);
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const Win = ({ x = 90, y = 20, w = 300, h = 200, title = "" }: { x?: number; y?: number; w?: number; h?: number; title?: string }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={10} className="fp2 sl" strokeWidth="2" />
    <rect x={x} y={y} width={w} height={26} rx={10} className="fp" />
    <circle cx={x + 16} cy={y + 13} r={4} className="fd" />
    <circle cx={x + 30} cy={y + 13} r={4} className="fc" />
    <circle cx={x + 44} cy={y + 13} r={4} className="fa" />
    <text x={x + w / 2} y={y + 17} textAnchor="middle" className="vs">{title}</text>
  </g>
);

function Laptop({ x = 60, y = 40 }: { x?: number; y?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={200} height={120} rx={8} className="fp2 sl" strokeWidth="3" />
      <rect x={x + 10} y={y + 10} width={180} height={100} rx={3} className="fp" />
      <path d={`M${x - 20} ${y + 130} h240 l-12 18 h-216 z`} className="fm" opacity={0.7} />
    </g>
  );
}

const kinds: Record<string, () => ReactNode> = {
  backup: () => (
    <g>
      <path d="M50 90 h40 l10 12 h60 v70 h-110 z" className="fc" opacity={0.9} />
      <T x={105} y={198} t="Fayllar" />
      <rect x={320} y={90} width={110} height={82} rx={10} className="fp2 sa" strokeWidth="2" />
      <circle cx={405} cy={150} r={5} className="fa pulse" />
      <T x={375} y={198} t="Tashqi disk / bulut" />
      <path d="M170 130 H320" className="nofill sa flow" strokeWidth="3" />
      {range(4).map((i) => (
        <rect key={i} x={-8} y={-8} width={16} height={16} rx={3} className="fb">
          <animateMotion dur="3s" begin={`${i * 0.75}s`} repeatCount="indefinite" path="M170 130 H320" />
        </rect>
      ))}
      <T x={240} y={250} t="✔ Avval zaxira — keyin o'rnatish" />
    </g>
  ),
  download: () => (
    <g>
      <circle cx={240} cy={50} r={26} className="nofill sa" strokeWidth="2.5" />
      <ellipse cx={240} cy={50} rx={12} ry={26} className="nofill sa" strokeWidth="1.5" />
      <path d="M214 50 H266" className="sa" strokeWidth="1.5" />
      <T x={240} y={96} t="microsoft.com / ubuntu.com" s />
      <g style={{ animation: "dropin 2.5s ease-out infinite" }}>
        <circle cx={240} cy={140} r={28} className="fb" />
        <circle cx={240} cy={140} r={8} className="fp" />
        <T x={240} y={146} t="" />
      </g>
      <T x={240} y={190} t="ISO fayl (≈ 5–6 GB)" />
      <rect x={120} y={210} width={240} height={14} rx={7} className="fp2 sl" />
      <rect x={120} y={210} width={240} height={14} rx={7} className="fa fillbar" />
      <T x={240} y={250} t="Yuklanmoqda…" s />
    </g>
  ),
  usb: () => (
    <g>
      <Laptop x={40} y={50} />
      <rect x={70} y={100} width={140} height={10} rx={5} className="fp2 sl" />
      <rect x={70} y={100} width={140} height={10} rx={5} className="fa fillbar" />
      <T x={140} y={86} t="Yozilmoqda…" s />
      <g style={{ animation: "slidein 3s ease-out infinite" }}>
        <rect x={270} y={100} width={30} height={20} className="fm" />
        <rect x={300} y={92} width={80} height={36} rx={6} className="fc" />
        <T x={340} y={115} t="USB 8GB+" s />
      </g>
      <T x={240} y={250} t="Rufus / balenaEtcher bilan ISO yoziladi" />
    </g>
  ),
  bios: () => (
    <g>
      <Win x={90} y={14} w={300} h={220} title="BIOS / UEFI Setup" />
      {["Main", "Advanced", "Boot", "Security", "Exit"].map((n, i) => (
        <text key={n} x={120} y={72 + i * 28} className="vt">{n}</text>
      ))}
      <rect x={104} y={54} width={272} height={26} rx={4} className="fa" opacity={0.35} style={{ animation: "pickrow 5s ease-in-out infinite alternate" }} />
      <T x={330} y={72} t="F10: saqlash" s />
      <T x={240} y={260} t="Yoqilganda F2 / Del ni ketma-ket bosing" />
    </g>
  ),
  boot: () => (
    <g>
      <Win x={110} y={14} w={260} h={190} title="Boot Menu (F12)" />
      {["Windows Boot Manager", "USB: Kingston DataTraveler", "Network (PXE)"].map((n, i) => (
        <text key={n} x={130} y={76 + i * 28} className="vt">{n}</text>
      ))}
      <rect x={122} y={58} width={236} height={26} rx={4} className="fa" opacity={0.35} style={{ animation: "pickrow 4s ease-in-out infinite alternate" }} />
      <T x={240} y={232} t="USB ni tanlang va Enter bosing" />
      <T x={240} y={254} t="↑ ↓ tanlash · Enter tasdiqlash" s />
    </g>
  ),
  grub: () => (
    <g>
      <rect x={100} y={14} width={280} height={200} rx={6} className="fl" />
      <rect x={100} y={14} width={280} height={200} rx={6} fill="#1b1020" opacity={0.9} />
      <text x={240} y={44} textAnchor="middle" fontSize="13" fontWeight="700" fill="#e95420">GNU GRUB</text>
      {["Try or Install Ubuntu", "Ubuntu (safe graphics)", "OEM install", "UEFI Firmware Settings"].map((n, i) => (
        <text key={n} x={124} y={84 + i * 28} fontSize="12" fill="#f3d6c8">{n}</text>
      ))}
      <rect x={112} y={66} width={256} height={24} rx={3} fill="#e95420" opacity={0.55} />
      <T x={240} y={240} t="'Try or Install Ubuntu' → Enter" />
    </g>
  ),
  setup: () => (
    <g>
      <Win x={100} y={14} w={280} h={220} title="Sozlash" />
      {range(3).map((i) => (
        <g key={i}>
          <rect x={124} y={56 + i * 46} width={232} height={30} rx={6} className="fp sl" />
          <rect x={132} y={66 + i * 46} width={120} height={10} rx={4} className="fa typed" style={{ animationDelay: `${i * 0.6}s` }} />
        </g>
      ))}
      <rect x={270} y={196} width={86} height={28} rx={8} className="fa pulse" />
      <text x={313} y={215} textAnchor="middle" fontSize="12" fontWeight="800" fill="#04121a">Keyingi</text>
      <T x={240} y={262} t="Til · klaviatura · hisob · parol" s />
    </g>
  ),
  partition: () => (
    <g>
      <T x={240} y={40} t="Disk 0 (256 GB)" />
      <rect x={40} y={60} width={400} height={50} rx={8} className="fp2 sl" />
      <rect x={42} y={62} width={50} height={46} rx={6} className="fm" opacity={0.7} />
      <rect x={96} y={62} width={190} height={46} rx={6} className="fb" opacity={0.85}>
        <animate attributeName="width" values="40;190;190" dur="4s" repeatCount="indefinite" />
      </rect>
      <rect x={290} y={62} width={148} height={46} rx={6} className="fa" opacity={0.7} />
      <T x={67} y={130} t="EFI" s />
      <T x={190} y={130} t="C: Tizim (OS)" />
      <T x={364} y={130} t="D: Ma'lumot" />
      <T x={240} y={180} t="Delete → Unallocated → Next" />
      <rect x={150} y={198} width={180} height={34} rx={8} className="fc pulse" />
      <text x={240} y={220} textAnchor="middle" fontSize="12" fontWeight="800" fill="#2a1a00">Ajratilmagan joy</text>
      <T x={240} y={262} t="Faqat kerakli diskni tanlang!" s />
    </g>
  ),
  installing: () => (
    <g>
      <Win x={90} y={14} w={300} h={210} title="Tizim o'rnatilmoqda" />
      <T x={240} y={80} t="Fayllar nusxalanmoqda…" />
      <rect x={120} y={104} width={240} height={16} rx={8} className="fp sl" />
      <rect x={120} y={104} width={240} height={16} rx={8} className="fa fillbar" />
      {["Fayllarni nusxalash", "Xususiyatlarni o'rnatish", "Yangilanishlar", "Yakunlash"].map((n, i) => (
        <g key={n}>
          <circle cx={130} cy={148 + i * 18} r={4} className="fa pulse" style={{ animationDelay: `${i * 0.6}s` }} />
          <text x={144} y={152 + i * 18} className="vs">{n}</text>
        </g>
      ))}
      <T x={240} y={256} t="10–30 daqiqa · kompyuterni o'chirmang" s />
    </g>
  ),
  restart: () => (
    <g>
      <g transform="translate(240 110)">
        <g className="spin">
          <path d="M0 -50 A50 50 0 1 1 -43 25" className="nofill sa" strokeWidth="8" strokeLinecap="round" />
          <path d="M-5 -66 L10 -50 L-5 -34 z" className="fa" />
        </g>
        <circle r={20} className="fp2 sl" />
        <path d="M0 -10 V2" className="st" strokeWidth="4" strokeLinecap="round" />
      </g>
      <T x={240} y={210} t="Qayta yuklash" />
      <T x={240} y={232} t="USB flesh-diskni ajratib oling!" s />
    </g>
  ),
  user: () => (
    <g>
      <circle cx={240} cy={70} r={34} className="fb" />
      <circle cx={240} cy={60} r={12} className="fp" />
      <path d="M216 90 q24 -24 48 0" className="fp" />
      <rect x={160} y={124} width={160} height={30} rx={8} className="fp2 sl" />
      <rect x={170} y={134} width={80} height={10} rx={4} className="fa typed" />
      <rect x={160} y={166} width={160} height={30} rx={8} className="fp2 sl" />
      {range(6).map((i) => (
        <circle key={i} cx={176 + i * 14} cy={181} r={4} className="fm pulse" style={{ animationDelay: `${i * 0.2}s` }} />
      ))}
      <T x={240} y={236} t="Foydalanuvchi nomi va parol" />
    </g>
  ),
  terminal: () => (
    <g>
      <Win x={70} y={14} w={340} h={210} title="Terminal — Ctrl + Alt + T" />
      <rect x={70} y={40} width={340} height={184} className="fl" opacity={0.2} />
      {["$ sudo apt update", "$ sudo apt upgrade -y", "$ sudo apt install git curl"].map((l, i) => (
        <text key={l} x={90} y={76 + i * 28} fontSize="13" fontFamily="ui-monospace, monospace" className="fa" style={{ animation: `fadein .1s ${i * 1.2}s both` }}>{l}</text>
      ))}
      <rect x={90} y={150} width={9} height={16} className="fa blink" />
      <T x={240} y={260} t="Tizimni yangilash — birinchi qadam" s />
    </g>
  ),
  done: () => (
    <g>
      <rect x={110} y={20} width={260} height={170} rx={10} className="fp2 sl" strokeWidth="3" />
      <rect x={120} y={30} width={240} height={150} rx={4} fill="#1d4ed8" opacity={0.85} />
      <rect x={120} y={160} width={240} height={20} className="fp" opacity={0.7} />
      {range(3).map((i) => <rect key={i} x={134} y={44 + i * 36} width={26} height={26} rx={5} className="fc" opacity={0.9} />)}
      <circle cx={240} cy={100} r={32} className="fa" />
      <path d="M224 100 l12 12 l22 -24" className="nofill drawn" stroke="#04121a" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={200} y={190} width={80} height={14} className="fm" opacity={0.6} />
      <T x={240} y={240} t="O'rnatish yakunlandi 🎉" />
    </g>
  ),
};

export function InstallVisual({ kind }: { kind: string }) {
  const V = kinds[kind] ?? kinds.done;
  return (
    <svg viewBox="0 0 480 280" className="viz" role="img" aria-label="Bosqich infografikasi">
      <V />
    </svg>
  );
}
