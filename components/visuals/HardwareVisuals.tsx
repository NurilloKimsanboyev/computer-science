import { ReactNode } from "react";

const T = ({ x, y, t, a = "start", s = false }: { x: number; y: number; t: string; a?: "start" | "middle" | "end"; s?: boolean }) => (
  <text x={x} y={y} textAnchor={a} className={s ? "vs" : "vt"}>
    {t}
  </text>
);
const L = ({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) => <line x1={x1} y1={y1} x2={x2} y2={y2} className="vl" />;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function Fan({ cx, cy, r, cls = "spin" }: { cx: number; cy: number; r: number; cls?: string }) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r={r} className="fp sl" strokeWidth="2" />
      <g className={cls}>
        {range(6).map((i) => (
          <ellipse key={i} cx={0} cy={-r * 0.5} rx={r * 0.18} ry={r * 0.5} className="fa" opacity={0.85} transform={`rotate(${i * 60})`} />
        ))}
        <circle r={r * 0.16} className="fp2 sa" strokeWidth="2" />
      </g>
    </g>
  );
}

function Cpu() {
  const wave = range(9).reduce((d, i) => d + ` h14 v${i % 2 ? 14 : -14}`, "M60 296");
  return (
    <g>
      {range(10).map((i) => (
        <g key={i}>
          <rect x={162 + i * 16} y={46} width={8} height={16} className="fc" />
          <rect x={162 + i * 16} y={258} width={8} height={16} className="fc" />
          <rect x={134} y={76 + i * 17} width={16} height={8} className="fc" />
          <rect x={330} y={76 + i * 17} width={16} height={8} className="fc" />
        </g>
      ))}
      <rect x={150} y={62} width={180} height={196} rx={14} className="fp2 sl" strokeWidth="2" />
      <rect x={180} y={92} width={120} height={136} rx={8} className="fp sa" strokeWidth="2" />
      {[[188, 100], [244, 100], [188, 164], [244, 164]].map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width={48} height={56} rx={6} className="fa pulse" style={{ animationDelay: `${i * 0.4}s` }} />
          <text x={x + 24} y={y + 33} textAnchor="middle" fontSize="11" fontWeight="800" fill="#04121a">
            Core {i + 1}
          </text>
        </g>
      ))}
      <T x={366} y={118} t="Yadrolar (Cores)" />
      <L x1={292} y1={128} x2={362} y2={114} />
      <T x={366} y={168} t="L3 kesh xotira" />
      <L x1={300} y1={160} x2={362} y2={164} />
      <T x={120} y={50} t="Kontaktlar" a="end" />
      <T x={120} y={64} t="(pinlar)" a="end" s />
      <L x1={124} y1={60} x2={160} y2={54} />
      <T x={366} y={228} t="Issiqlik taratgich" />
      <T x={366} y={242} t="(IHS qopqoq)" s />
      <path d={wave} className="nofill sa flow" strokeWidth="2.5" />
      <T x={60} y={314} t="Soat impulslari (GHz)" s />
    </g>
  );
}

function Ram() {
  return (
    <g>
      <rect x={50} y={90} width={380} height={110} rx={8} className="fp2 sl" strokeWidth="2" />
      {range(8).map((i) => (
        <g key={i}>
          <rect x={72 + i * 43} y={110} width={34} height={56} rx={4} className="fp sa" strokeWidth="1.5" />
          <rect x={80 + i * 43} y={122} width={18} height={6} className="fa pulse" style={{ animationDelay: `${i * 0.25}s` }} />
          <rect x={80 + i * 43} y={134} width={18} height={6} className="fa pulse" style={{ animationDelay: `${i * 0.25 + 0.5}s` }} />
          <rect x={80 + i * 43} y={146} width={18} height={6} className="fa pulse" style={{ animationDelay: `${i * 0.25 + 1}s` }} />
        </g>
      ))}
      <rect x={410} y={118} width={14} height={32} rx={3} className="fb" />
      {range(40).map((i) => (
        <rect key={i} x={58 + i * 9} y={200} width={6} height={16} className="fc" />
      ))}
      <rect x={240} y={196} width={10} height={24} className="fp" />
      <T x={72} y={78} t="DRAM chiplari" />
      <T x={430} y={110} t="SPD chip" a="end" s />
      <T x={250} y={238} t="Oltin kontaktlar" a="middle" s />
      <T x={250} y={252} t="Kalit (notch)" a="middle" s />
      <path d="M50 280 H430" className="nofill sa flow" strokeWidth="2" />
      {range(4).map((i) => (
        <circle key={i} r={6} className="fc">
          <animateMotion dur="3s" begin={`${i * 0.75}s`} repeatCount="indefinite" path="M50 280 H430" />
        </circle>
      ))}
      <T x={50} y={304} t="Ma'lumot shinasi (bus) — CPU ⇄ RAM" s />
    </g>
  );
}

function Motherboard() {
  return (
    <g>
      <rect x={40} y={14} width={400} height={292} rx={12} className="fpcb sl" strokeWidth="2" />
      <rect x={44} y={34} width={46} height={150} rx={4} className="fp2 sl" />
      {range(5).map((i) => <rect key={i} x={50} y={42 + i * 28} width={34} height={18} rx={3} className="fb" opacity={0.8} />)}
      <T x={67} y={200} t="I/O panel" a="middle" s />
      <rect x={170} y={50} width={96} height={96} rx={6} className="fp sa" strokeWidth="2" />
      <rect x={186} y={66} width={64} height={64} rx={4} className="fa pulse" />
      <T x={218} y={104} t="CPU" a="middle" />
      <T x={218} y={42} t="CPU soketi" a="middle" s />
      {range(4).map((i) => <rect key={i} x={300 + i * 22} y={40} width={12} height={116} rx={3} className="fc" opacity={0.85} />)}
      <T x={344} y={32} t="RAM slotlari" a="middle" s />
      <rect x={110} y={78} width={44} height={44} rx={4} className="fp2 sl" />
      <T x={132} y={104} t="VRM" a="middle" s />
      <rect x={300} y={180} width={50} height={40} rx={4} className="fb" opacity={0.9} />
      <T x={325} y={204} t="Chipset" a="middle" s />
      <rect x={110} y={166} width={100} height={14} rx={3} className="fd" opacity={0.85} />
      <T x={110} y={162} t="M.2 NVMe" s />
      <rect x={110} y={212} width={180} height={12} rx={3} className="fm" opacity={0.6} />
      <T x={110} y={208} t="PCIe x16" s />
      <rect x={110} y={246} width={120} height={12} rx={3} className="fm" opacity={0.6} />
      <T x={110} y={242} t="PCIe x4" s />
      {range(3).map((i) => <rect key={i} x={374 + i * 18} y={190} width={14} height={22} rx={2} className="fa" opacity={0.8} />)}
      <T x={400} y={230} t="SATA" a="middle" s />
      <rect x={410} y={70} width={20} height={70} rx={3} className="fc" />
      <T x={420} y={158} t="24-pin" a="middle" s />
      <circle cx={380} cy={270} r={16} className="fp2 sc2" strokeWidth="2" />
      <T x={380} y={296} t="CMOS batareya" a="middle" s />
      <path d="M218 146 V190 H300" className="nofill sa flow" strokeWidth="2" />
      <path d="M266 90 H300" className="nofill sa flow" strokeWidth="2" />
      <path d="M154 100 H170" className="nofill sc2 flow" strokeWidth="2" />
      <path d="M325 220 V240 H230" className="nofill sa flow" strokeWidth="2" />
      <path d="M90 100 H170" className="nofill sb flow" strokeWidth="2" />
    </g>
  );
}

function Gpu() {
  return (
    <g>
      <rect x={30} y={90} width={420} height={130} rx={12} className="fp2 sl" strokeWidth="2" />
      <rect x={30} y={70} width={14} height={160} rx={3} className="fm" />
      <Fan cx={140} cy={155} r={52} />
      <Fan cx={300} cy={155} r={52} cls="spin fast" />
      <rect x={380} y={110} width={60} height={90} rx={6} className="fp sa" strokeWidth="1.5" />
      <T x={410} y={150} t="GPU" a="middle" />
      <T x={410} y={166} t="chip" a="middle" s />
      {range(8).map((i) => <rect key={i} x={70 + i * 18} y={220} width={10} height={16} className="fc" />)}
      {range(3).map((i) => <rect key={i} x={452} y={110 + i * 28} width={18} height={20} rx={3} className="fb" />)}
      <T x={140} y={64} t="Sovutish fanlari" a="middle" />
      <T x={220} y={256} t="PCIe x16 kontakt" a="middle" s />
      <T x={400} y={86} t="VRAM chiplari (GDDR)" a="middle" s />
      <T x={462} y={100} t="HDMI / DP" a="middle" s />
      {range(5).map((i) => <circle key={i} cx={100 + i * 45} cy={285} r={4} className="fa">
        <animate attributeName="cy" values="285;265;285" dur="1.6s" begin={`${i * 0.2}s`} repeatCount="indefinite" /></circle>)}
      <T x={30} y={310} t="Kadrlar → monitorga (soniyasiga 60–240 marta)" s />
    </g>
  );
}

function Storage() {
  return (
    <g>
      <rect x={20} y={40} width={210} height={230} rx={12} className="fp2 sl" strokeWidth="2" />
      <circle cx={115} cy={140} r={80} className="fp sm" strokeWidth="1.5" />
      <g className="spin slow" style={{ transformOrigin: "115px 140px" }}>
        <circle cx={115} cy={140} r={60} className="nofill sa" strokeWidth="1.5" strokeDasharray="6 5" />
        <circle cx={115} cy={140} r={36} className="nofill sb" strokeWidth="1.5" strokeDasharray="4 6" />
        <circle cx={115} cy={140} r={12} className="fa" />
        <rect x={113} y={60} width={4} height={20} className="fc" />
      </g>
      <g style={{ transformOrigin: "200px 240px", animation: "sweep 4s ease-in-out infinite" }}>
        <rect x={192} y={140} width={8} height={100} rx={3} className="fd" />
        <rect x={160} y={140} width={40} height={6} rx={2} className="fd" />
      </g>
      <circle cx={200} cy={240} r={8} className="fm" />
      <T x={125} y={292} t="HDD — aylanuvchi plastinalar" a="middle" s />
      <rect x={260} y={70} width={210} height={150} rx={10} className="fpcb sa" strokeWidth="2" />
      <rect x={278} y={90} width={50} height={46} rx={4} className="fb" />
      <T x={303} y={118} t="Kontroller" a="middle" s />
      {range(3).map((i) => (
        <g key={i}>
          <rect x={340 + i * 42} y={90} width={36} height={46} rx={4} className="fp sa" strokeWidth="1.5" />
          <text x={358 + i * 42} y={118} textAnchor="middle" className="vs">NAND</text>
        </g>
      ))}
      {range(24).map((i) => (
        <rect key={i} x={278 + (i % 12) * 15} y={152 + Math.floor(i / 12) * 22} width={11} height={14} rx={2} className="fa pulse" style={{ animationDelay: `${(i * 0.37) % 2}s` }} />
      ))}
      <rect x={252} y={140} width={8} height={30} className="fc" />
      <T x={365} y={246} t="SSD — harakatlanuvchi qism yo'q" a="middle" s />
      <T x={365} y={262} t="Tezroq, jim, zarbaga bardoshli" a="middle" s />
    </g>
  );
}

function Psu() {
  return (
    <g>
      <rect x={120} y={60} width={200} height={170} rx={10} className="fp2 sl" strokeWidth="2" />
      <Fan cx={190} cy={145} r={54} cls="spin fast" />
      <rect x={252} y={80} width={56} height={26} rx={4} className="fc" opacity={0.9} />
      <T x={280} y={98} t="Trafo" a="middle" s />
      <rect x={252} y={116} width={56} height={26} rx={4} className="fb" opacity={0.9} />
      <T x={280} y={134} t="Kondensator" a="middle" s />
      <rect x={252} y={152} width={56} height={26} rx={4} className="fd" opacity={0.9} />
      <T x={280} y={170} t="Rektifikator" a="middle" s />
      <path d="M30 145 H120" className="nofill sc2 flow" strokeWidth="3" />
      <T x={30} y={130} t="220V AC" s />
      <T x={30} y={165} t="(rozetka)" s />
      {[["+12V", 90, "sa"], ["+5V", 145, "sb"], ["+3.3V", 200, "sd"]].map(([l, y, c]) => (
        <g key={l as string}>
          <path d={`M320 ${y} H410`} className={`nofill ${c} flow`} strokeWidth="3" />
          <rect x={410} y={(y as number) - 14} width={56} height={28} rx={6} className="fp2 sl" />
          <T x={438} y={(y as number) + 4} t={l as string} a="middle" />
        </g>
      ))}
      <T x={230} y={260} t="AC → DC o'zgartirish" a="middle" s />
      <circle r={5} className="fc"><animateMotion dur="2s" repeatCount="indefinite" path="M30 145 H120" /></circle>
      <circle r={5} className="fa"><animateMotion dur="2s" repeatCount="indefinite" path="M320 90 H410" /></circle>
      <circle r={5} className="fb"><animateMotion dur="2.4s" repeatCount="indefinite" path="M320 145 H410" /></circle>
      <circle r={5} className="fd"><animateMotion dur="2.8s" repeatCount="indefinite" path="M320 200 H410" /></circle>
      <T x={240} y={294} t="Kabellar: 24-pin · CPU 8-pin · PCIe · SATA" a="middle" s />
    </g>
  );
}

function Cooling() {
  return (
    <g>
      <Fan cx={240} cy={64} r={44} />
      {range(13).map((i) => <rect key={i} x={140 + i * 16} y={120} width={8} height={100} rx={2} className="fm" opacity={0.8} />)}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${200 + i * 40} 240 V130`} className="nofill sd" strokeWidth="6" opacity={0.6} />
      ))}
      <rect x={140} y={220} width={200} height={14} rx={3} className="fm" />
      <rect x={190} y={238} width={100} height={22} rx={3} className="fc" />
      <T x={240} y={254} t="CPU" a="middle" />
      <rect x={190} y={234} width={100} height={4} className="fb" />
      {range(5).map((i) => (
        <path key={i} d={`M${160 + i * 40} 112 q8 -10 0 -20 q-8 -10 0 -20`} className="nofill sd rise" strokeWidth="3" style={{ animationDelay: `${i * 0.45}s` }} />
      ))}
      <T x={90} y={170} t="Radiator" a="end" />
      <L x1={94} y1={166} x2={138} y2={166} />
      <T x={150} y={278} t="Termopasta" s />
      <T x={360} y={190} t="Issiqlik quvurlari" />
      <L x1={310} y1={186} x2={356} y2={190} />
      <T x={300} y={50} t="Fan — havo haydaydi" />
      <T x={240} y={304} t="Issiqlik CPU → quvur → qanot → havo" a="middle" s />
    </g>
  );
}

function Monitor() {
  const sub = (x: number, y: number, k: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={7} height={22} className="fd pulse" style={{ animationDelay: `${k * 0.2}s` }} />
      <rect x={x + 8} y={y} width={7} height={22} className="fa pulse" style={{ animationDelay: `${k * 0.2 + 0.3}s` }} />
      <rect x={x + 16} y={y} width={7} height={22} className="fb pulse" style={{ animationDelay: `${k * 0.2 + 0.6}s` }} />
    </g>
  );
  return (
    <g>
      <rect x={60} y={20} width={360} height={220} rx={12} className="fp2 sl" strokeWidth="3" />
      <rect x={72} y={32} width={336} height={196} rx={6} className="fp" />
      <rect x={72} y={32} width={336} height={6} className="fa" opacity={0.35}>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 190;0 0" dur="3s" repeatCount="indefinite" />
      </rect>
      <rect x={200} y={240} width={80} height={30} className="fm" opacity={0.6} />
      <rect x={160} y={268} width={160} height={10} rx={4} className="fm" />
      <circle cx={240} cy={130} r={78} className="fp2 sa" strokeWidth="2.5" />
      {range(4).map((r) => range(5).map((c) => sub(166 + c * 28, 84 + r * 28, r + c)))}
      <T x={240} y={238} t="" />
      <T x={110} y={60} t="1920×1080" s />
      <T x={110} y={74} t="= 2 073 600 piksel" s />
      <T x={240} y={300} t="Har bir piksel = Qizil + Yashil + Ko'k (RGB)" a="middle" s />
    </g>
  );
}

function Peripherals() {
  const rows = [10, 10, 9];
  let k = 0;
  return (
    <g>
      <rect x={20} y={90} width={310} height={150} rx={12} className="fp2 sl" strokeWidth="2" />
      {rows.map((n, r) =>
        range(n).map((c) => {
          const idx = k++;
          return <rect key={`${r}-${c}`} x={34 + c * 29 + r * 8} y={104 + r * 38} width={24} height={30} rx={5} className="lit" style={{ animationDelay: `${(idx * 0.37) % 4}s`, stroke: "var(--line)" }} />;
        }),
      )}
      <rect x={90} y={216} width={150} height={16} rx={5} className="fp sl" />
      <T x={175} y={72} t="Klaviatura" a="middle" />
      <rect x={370} y={90} width={80} height={130} rx={40} className="fp2 sl" strokeWidth="2" />
      <line x1={410} y1={90} x2={410} y2={140} className="sl" strokeWidth="2" />
      <line x1={370} y1={140} x2={450} y2={140} className="sl" strokeWidth="2" />
      <rect x={405} y={104} width={10} height={22} rx={5} className="fa" />
      <circle cx={390} cy={112} r={4} className="nofill sa" style={{ animation: "ripple 1.6s infinite" }} />
      <circle cx={410} cy={190} r={10} className="fc pulse" />
      <T x={410} y={72} t="Sichqoncha" a="middle" />
      <T x={410} y={246} t="Optik sensor" a="middle" s />
      <path d="M410 90 C410 40 300 40 250 20" className="nofill sa flow" strokeWidth="2" />
      <T x={175} y={270} t="Tugma → signal → USB → drayver → dastur" a="middle" s />
    </g>
  );
}

function Ports() {
  const ports = [
    ["USB-A", "USB 2.0/3.x"],
    ["USB-C", "Ma'lumot+video+quvvat"],
    ["HDMI", "Video + ovoz"],
    ["DisplayPort", "Yuqori Hz video"],
    ["Ethernet", "Simli tarmoq"],
    ["Audio 3.5", "Quloqchin/mikrofon"],
  ];
  const shapes = [
    (x: number, y: number) => <g><rect x={x - 28} y={y - 12} width={56} height={24} rx={2} className="nofill st" strokeWidth="2" /><rect x={x - 20} y={y - 3} width={40} height={6} className="fm" /></g>,
    (x: number, y: number) => <rect x={x - 26} y={y - 8} width={52} height={16} rx={8} className="nofill st" strokeWidth="2" />,
    (x: number, y: number) => <path d={`M${x - 28} ${y - 10} h56 v10 l-8 10 h-40 l-8 -10 z`} className="nofill st" strokeWidth="2" />,
    (x: number, y: number) => <path d={`M${x - 28} ${y - 10} h56 v10 l-8 10 h-40 z`} className="nofill st" strokeWidth="2" />,
    (x: number, y: number) => <g><rect x={x - 22} y={y - 16} width={44} height={32} rx={2} className="nofill st" strokeWidth="2" /><rect x={x - 10} y={y - 16} width={20} height={6} className="fm" /></g>,
    (x: number, y: number) => <circle cx={x} cy={y} r={14} className="nofill st" strokeWidth="2" />,
  ];
  return (
    <g>
      {ports.map(([n, d], i) => {
        const x = 90 + (i % 3) * 150;
        const y = 90 + Math.floor(i / 3) * 120;
        return (
          <g key={n}>
            <rect x={x - 62} y={y - 42} width={124} height={96} rx={12} className="fp2 sl cyc" style={{ animationDelay: `${i * 1.1}s` }} />
            {shapes[i](x, y)}
            <T x={x} y={y + 30} t={n} a="middle" />
            <text x={x} y={y + 44} textAnchor="middle" className="vs">{d}</text>
          </g>
        );
      })}
    </g>
  );
}

const map: Record<string, () => ReactNode> = {
  cpu: Cpu, ram: Ram, motherboard: Motherboard, gpu: Gpu, storage: Storage,
  psu: Psu, cooling: Cooling, monitor: Monitor, peripherals: Peripherals, ports: Ports,
};

export function HardwareVisual({ slug, title }: { slug: string; title: string }) {
  const V = map[slug];
  return (
    <svg viewBox="0 0 480 320" className="viz" role="img" aria-label={`${title} infografikasi`}>
      {V ? <V /> : null}
    </svg>
  );
}
