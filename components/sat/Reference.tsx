"use client";
// Formulalar varag'i (imtihonda Math bo'limida ochiladi)
import Md from "./Md";

const ITEMS: { name: string; f: string }[] = [
  { name: "Doira yuzasi / aylana uzunligi", f: "$A = \\pi r^{2}$  ·  $C = 2\\pi r$" },
  { name: "To'g'ri to'rtburchak", f: "$A = lw$" },
  { name: "Uchburchak", f: "$A = \\frac{1}{2}bh$" },
  { name: "Pifagor teoremasi", f: "$c^{2} = a^{2} + b^{2}$" },
  { name: "Maxsus uchburchak 30°–60°–90°", f: "tomonlar: $x$, $x\\sqrt{3}$, $2x$" },
  { name: "Maxsus uchburchak 45°–45°–90°", f: "tomonlar: $s$, $s$, $s\\sqrt{2}$" },
  { name: "To'g'ri burchakli parallelepiped", f: "$V = lwh$" },
  { name: "Silindr", f: "$V = \\pi r^{2}h$" },
  { name: "Shar", f: "$V = \\frac{4}{3}\\pi r^{3}$" },
  { name: "Konus", f: "$V = \\frac{1}{3}\\pi r^{2}h$" },
  { name: "Piramida", f: "$V = \\frac{1}{3}lwh$" },
];

export default function Reference({ onClose }: { onClose: () => void }) {
  return (
    <div className="ref" role="dialog" aria-label="Formulalar">
      <div className="calc-h">
        <b>Formulalar (Reference)</b>
        <button type="button" className="calc-x" onClick={onClose} aria-label="Yopish">×</button>
      </div>
      <div className="ref-list">
        {ITEMS.map((x) => (
          <div key={x.name} className="ref-it">
            <span>{x.name}</span>
            <Md text={x.f} />
          </div>
        ))}
      </div>
      <Md className="ref-foot" text={"Aylanada yoyning gradus o'lchovi — $360$, radian o'lchovi — $2\\pi$.\nUchburchak burchaklari yig'indisi — $180^\\circ$."} />
    </div>
  );
}
