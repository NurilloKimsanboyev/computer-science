export default function Stats({ items }: { items: { label: string; value: string | number; hint?: string }[] }) {
  return (
    <div className="tstats">
      {items.map((s) => (
        <div key={s.label}>
          <b>{s.value}</b>
          <small>{s.label}</small>
        </div>
      ))}
    </div>
  );
}

export function Stars({ n, size = "1.6rem" }: { n: number; size?: string }) {
  return (
    <span style={{ fontSize: size, letterSpacing: 2 }} aria-label={`${n} yulduz`}>
      {[1, 2, 3].map((i) => (
        <span key={i} style={{ opacity: i <= n ? 1 : 0.25 }}>⭐</span>
      ))}
    </span>
  );
}
