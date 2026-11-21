"use client";
import Link from "next/link";
import { useState } from "react";

type Node = { id: string; slug: string; x: number; y: number; label: string; emoji: string; info: string };

const nodes: Node[] = [
  { id: "cpu", slug: "cpu", x: 340, y: 190, label: "CPU", emoji: "🧠", info: "Hisoblaydi va boshqaradi" },
  { id: "ram", slug: "ram", x: 340, y: 60, label: "RAM", emoji: "⚡", info: "Hozirgi ma'lumot — tez, vaqtinchalik" },
  { id: "storage", slug: "storage", x: 130, y: 190, label: "SSD/HDD", emoji: "💾", info: "Doimiy saqlash" },
  { id: "gpu", slug: "gpu", x: 550, y: 100, label: "GPU", emoji: "🎮", info: "Tasvirni chizadi" },
  { id: "monitor", slug: "monitor", x: 700, y: 100, label: "Monitor", emoji: "🖥️", info: "Natijani ko'rsatadi" },
  { id: "peripherals", slug: "peripherals", x: 550, y: 290, label: "Klaviatura\nSichqoncha", emoji: "⌨️", info: "Kiritish qurilmalari" },
  { id: "psu", slug: "psu", x: 130, y: 60, label: "PSU", emoji: "🔌", info: "Hammaga quvvat beradi" },
];

const links = [
  ["cpu", "ram", "sa"],
  ["cpu", "storage", "sb"],
  ["cpu", "gpu", "sa"],
  ["gpu", "monitor", "sa"],
  ["peripherals", "cpu", "sc2"],
  ["psu", "ram", "sd"],
] as const;

const byId = (id: string) => nodes.find((n) => n.id === id)!;

export default function DataFlow() {
  const [hover, setHover] = useState<Node | null>(null);
  return (
    <div>
      <svg viewBox="0 0 820 360" className="viz" role="img" aria-label="Kompyuter ichidagi ma'lumot oqimi">
        {links.map(([a, b, c], i) => {
          const A = byId(a);
          const B = byId(b);
          const d = `M${A.x} ${A.y} L${B.x} ${B.y}`;
          return (
            <g key={i}>
              <path d={d} className={`nofill ${c} flow`} strokeWidth="3" />
              <circle r={5} className="fc">
                <animateMotion dur={`${2 + (i % 3) * 0.6}s`} repeatCount="indefinite" path={d} />
              </circle>
            </g>
          );
        })}
        {nodes.map((n) => (
          <Link key={n.id} href={`/hardware/${n.slug}`}>
            <g
              style={{ cursor: "pointer" }}
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(n)}
            >
              <circle cx={n.x} cy={n.y} r={n.id === "cpu" ? 46 : 36} className="fp2 sa" strokeWidth={hover?.id === n.id ? 4 : 2} />
              <text x={n.x} y={n.y + 8} textAnchor="middle" fontSize={n.id === "cpu" ? 30 : 24}>
                {n.emoji}
              </text>
              {n.label.split("\n").map((l, i, arr) => (
                <text key={i} x={n.x} y={n.y + (n.id === "cpu" ? 66 : 56) + i * 14 - (arr.length - 1) * 0} textAnchor="middle" className="vt">
                  {l}
                </text>
              ))}
            </g>
          </Link>
        ))}
        <text x={410} y={346} textAnchor="middle" className="vs">
          {hover ? `${hover.label.replace("\n", " ")} — ${hover.info}` : "Qismni bosing — batafsil sahifaga o'tasiz"}
        </text>
      </svg>
    </div>
  );
}
