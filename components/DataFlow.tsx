"use client";
import Link from "next/link";
import { useState } from "react";

type Node = { id: string; slug: string; x: number; y: number; label: string; emoji: string; info: string; labelUp?: boolean };

const nodes: Node[] = [
  { id: "cpu", slug: "cpu", x: 330, y: 225, label: "CPU", emoji: "🧠", info: "Hisoblaydi va hammasini boshqaradi" },
  { id: "ram", slug: "ram", x: 480, y: 92, label: "RAM", emoji: "⚡", info: "Hozir ishlayotgan ma'lumot — tez, vaqtinchalik", labelUp: true },
  { id: "storage", slug: "storage", x: 110, y: 290, label: "SSD/HDD", emoji: "💾", info: "Fayl va dasturlarni doimiy saqlaydi" },
  { id: "gpu", slug: "gpu", x: 610, y: 225, label: "GPU", emoji: "🎮", info: "Tasvirni chizadi" },
  { id: "monitor", slug: "monitor", x: 760, y: 225, label: "Monitor", emoji: "🖥️", info: "Natijani ko'rsatadi" },
  { id: "peripherals", slug: "peripherals", x: 480, y: 345, label: "Klaviatura · Sichqoncha", emoji: "⌨️", info: "Buyruqlarni kiritadi" },
  { id: "psu", slug: "psu", x: 110, y: 92, label: "PSU", emoji: "🔌", info: "Barcha qismlarga quvvat beradi", labelUp: true },
];

// ma'lumot oqimi (ko'k/yashil) va quvvat (sariq)
const links: [string, string, "data" | "power"][] = [
  ["storage", "ram", "data"],
  ["ram", "cpu", "data"],
  ["cpu", "gpu", "data"],
  ["gpu", "monitor", "data"],
  ["peripherals", "cpu", "data"],
  ["psu", "cpu", "power"],
  ["psu", "storage", "power"],
  ["psu", "ram", "power"],
];

const byId = (id: string) => nodes.find((n) => n.id === id)!;

export default function DataFlow() {
  const [hover, setHover] = useState<Node | null>(null);
  return (
    <div>
      <svg viewBox="0 0 860 420" className="viz" role="img" aria-label="Kompyuter ichidagi ma'lumot va quvvat oqimi">
        <text x={430} y={26} textAnchor="middle" className="vs">
          {hover ? `${hover.label} — ${hover.info}` : "Qismni bosing — batafsil sahifaga o'tasiz"}
        </text>
        <g className="df-legend" transform="translate(620 392)">
          <line x1={0} y1={0} x2={26} y2={0} className="df-data" strokeWidth="3" />
          <text x={32} y={4} className="vs" textAnchor="start">ma&apos;lumot</text>
          <line x1={110} y1={0} x2={136} y2={0} className="df-power" strokeWidth="3" />
          <text x={142} y={4} className="vs" textAnchor="start">quvvat</text>
        </g>
        {links.map(([a, b, kind], i) => {
          const A = byId(a);
          const B = byId(b);
          const d = `M${A.x} ${A.y} L${B.x} ${B.y}`;
          return (
            <g key={i}>
              <path d={d} className={`nofill flow ${kind === "data" ? "df-data" : "df-power"}`} strokeWidth={kind === "data" ? 3 : 2} />
              <circle r={kind === "data" ? 5 : 4} className={kind === "data" ? "fc" : "df-pdot"}>
                <animateMotion dur={`${2 + (i % 3) * 0.6}s`} repeatCount="indefinite" path={d} />
              </circle>
            </g>
          );
        })}
        {nodes.map((n) => {
          const r = n.id === "cpu" ? 46 : 36;
          const ly = n.labelUp ? n.y - r - 12 : n.y + r + 22;
          return (
            <Link key={n.id} href={`/hardware/${n.slug}`}>
              <g style={{ cursor: "pointer" }} onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(n)}>
                <circle cx={n.x} cy={n.y} r={r} className="fp2 sa" strokeWidth={hover?.id === n.id ? 4 : 2} />
                <text x={n.x} y={n.y + 9} textAnchor="middle" fontSize={n.id === "cpu" ? 30 : 24}>{n.emoji}</text>
                <text x={n.x} y={ly} textAnchor="middle" className="vt df-label">{n.label}</text>
              </g>
            </Link>
          );
        })}
      </svg>
    </div>
  );
}
