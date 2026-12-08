/**
 * UniBilim yuklanish animatsiyasi — «Bit zinapoyasi» quriladi:
 * kataklar pastdan yuqoriga pog'onama-pog'ona paydo bo'ladi, bo'sh kataklar bir lahza «1» ga aylanadi (ma'lumot oqimi),
 * oxirida to'q sariq maqsad katagi cho'qqiga tushib, porlaydi. Keyin hammasi yengil yo'qoladi va qaytadan.
 */
type Cell = { x: number; y: number; s: number; filled: boolean; i: number };

// Logotip geometriyasi (components/Logo.tsx bilan bir xil), qurilish tartibi bilan
const CELLS: Cell[] = [
  { x: 7.1, y: 49.1, s: 7.8, filled: false, i: 0 },
  { x: 21.1, y: 49.1, s: 7.8, filled: false, i: 1 },
  { x: 19.5, y: 33.5, s: 11, filled: true, i: 2 },
  { x: 35.1, y: 49.1, s: 7.8, filled: false, i: 3 },
  { x: 33.5, y: 33.5, s: 11, filled: true, i: 4 },
  { x: 35.1, y: 21.1, s: 7.8, filled: false, i: 5 },
  { x: 49.1, y: 49.1, s: 7.8, filled: false, i: 6 },
  { x: 47.5, y: 33.5, s: 11, filled: true, i: 7 },
  { x: 49.1, y: 21.1, s: 7.8, filled: false, i: 8 },
];

export default function LogoLoader({ size = 72, label = "Yuklanmoqda", full = false }: { size?: number; label?: string | null; full?: boolean }) {
  const box = (
    <div className="ll" role="status" aria-live="polite" aria-label={label ?? "Yuklanmoqda"} style={{ ["--ll" as string]: `${size}px` }}>
      <svg className="ll-svg" width={size} height={size} viewBox="-4 -14 72 78" aria-hidden>
        <ellipse className="ll-shadow" cx="32" cy="61.5" rx="26" ry="2.2" />
        {CELLS.map((c) => (
          <rect
            key={c.i}
            className={`ll-c${c.filled ? " f" : ""}`}
            style={{ ["--i" as string]: c.i }}
            x={c.x}
            y={c.y}
            width={c.s}
            height={c.s}
            rx={c.filled ? 3 : 2.2}
          />
        ))}
        <circle className="ll-ring" cx="53" cy="11" r="7" />
        <rect className="ll-goal" x="47.5" y="5.5" width="11" height="11" rx="3" />
      </svg>
      {label && (
        <span className="ll-label">
          {label}
          <i>.</i>
          <i>.</i>
          <i>.</i>
        </span>
      )}
    </div>
  );
  return full ? <div className="ll-full">{box}</div> : box;
}
