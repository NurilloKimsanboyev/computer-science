export default function Kbd({ keys, anim = false }: { keys: string; anim?: boolean }) {
  const parts = keys.split(/\s(\+|→)\s/);
  return (
    <span className={`kbd${anim ? " anim" : ""}`}>
      {parts.map((p, i) =>
        i % 2 === 0 ? (
          <kbd key={i}>{p}</kbd>
        ) : (
          <span key={i} className="sep">
            {p}
          </span>
        ),
      )}
    </span>
  );
}
