// Kichik markdown + matematik yozuv (KaTeX'siz): **qalin**, *kursiv*, `kod`, "- " ro'yxat, bo'sh qator — yangi xatboshi,
// $...$ ichida: \frac{a}{b}, \sqrt{x}, x^{2}, x_{1}, \pi, \le, \ge, \ne, \times, \cdot, \pm, \circ, \theta, \approx …
import { Fragment, type ReactNode } from "react";

const SYM: Record<string, string> = {
  pi: "π", le: "≤", ge: "≥", ne: "≠", times: "×", cdot: "·", pm: "±", circ: "°", theta: "θ", approx: "≈", div: "÷",
  infty: "∞", angle: "∠", triangle: "△", alpha: "α", beta: "β", deg: "°", to: "→", lt: "<", gt: ">", percent: "%",
  sin: "sin", cos: "cos", tan: "tan", Rightarrow: "⇒", cdots: "⋯", ldots: "…", perp: "⊥", parallel: "∥", overline: "",
};

/** {…} guruhini o'qish */
function group(s: string, i: number): [string, number] {
  if (s[i] !== "{") return [s[i] ?? "", i + 1];
  let d = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "{") d++;
    else if (s[j] === "}" && --d === 0) return [s.slice(i + 1, j), j + 1];
  }
  return [s.slice(i + 1), s.length];
}

function mathNodes(s: string, key = "m"): ReactNode[] {
  const out: ReactNode[] = [];
  let buf = "";
  let k = 0;
  const flush = () => {
    if (buf) out.push(<Fragment key={`${key}t${k++}`}>{buf.split("\uE000").join("$")}</Fragment>);
    buf = "";
  };
  for (let i = 0; i < s.length; ) {
    const c = s[i];
    if (c === "\\") {
      const m = /^\\([a-zA-Z]+)/.exec(s.slice(i));
      if (!m) {
        buf += s[i + 1] ?? "";
        i += 2;
        continue;
      }
      const cmd = m[1];
      i += m[0].length;
      if (cmd === "frac") {
        const [a, j] = group(s, i);
        const [b, j2] = group(s, j);
        flush();
        out.push(
          <span className="mx-fr" key={`${key}f${k++}`}>
            <span>{mathNodes(a, `${key}a${k}`)}</span>
            <span>{mathNodes(b, `${key}b${k}`)}</span>
          </span>,
        );
        i = j2;
      } else if (cmd === "sqrt") {
        const [a, j] = group(s, i);
        flush();
        out.push(
          <span className="mx-sq" key={`${key}s${k++}`}>
            √<span>{mathNodes(a, `${key}q${k}`)}</span>
          </span>,
        );
        i = j;
      } else if (cmd === "text") {
        const [a, j] = group(s, i);
        buf += a;
        i = j;
      } else {
        buf += SYM[cmd] ?? cmd;
        if (cmd === "sin" || cmd === "cos" || cmd === "tan") buf += " ";
      }
    } else if (c === "^" || c === "_") {
      const [a, j] = group(s, i + 1);
      flush();
      const inner = mathNodes(a, `${key}p${k}`);
      out.push(c === "^" ? <sup key={`${key}u${k++}`}>{inner}</sup> : <sub key={`${key}d${k++}`}>{inner}</sub>);
      i = j;
    } else if (c === "{" || c === "}") {
      i++;
    } else {
      buf += c;
      i++;
    }
  }
  flush();
  return out;
}

/** Bir qator: $math$, **qalin**, *kursiv*, `kod`, __tagiga chizilgan__ */
const DOLLAR = "\uE000";
const un = (s: string) => s.split(DOLLAR).join("$");

export function Inline({ text: raw }: { text: string }) {
  const text = raw.split("\\$").join(DOLLAR);
  const parts = text.split(/(\$[^$]+\$|\*\*[^*]+\*\*|__[^_]+__|\*[^*\s][^*]*\*|`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (!p) return null;
        if (p.startsWith("$") && p.endsWith("$") && p.length > 2)
          return (
            <span className="mx" key={i}>
              {mathNodes(p.slice(1, -1), `i${i}`)}
            </span>
          );
        if (p.startsWith("**")) return <b key={i}><Inline text={p.slice(2, -2)} /></b>;
        if (p.startsWith("__")) return <u key={i}><Inline text={p.slice(2, -2)} /></u>;
        if (p.startsWith("`")) return <code key={i}>{un(p.slice(1, -1))}</code>;
        if (p.startsWith("*") && p.endsWith("*") && p.length > 2) return <i key={i}><Inline text={p.slice(1, -1)} /></i>;
        return <Fragment key={i}>{un(p)}</Fragment>;
      })}
    </>
  );
}

/** Xatboshilar va ro'yxatlar */
export default function Md({ text, className }: { text: string; className?: string }) {
  const paras = text.trim().split(/\n\s*\n/);
  return (
    <div className={className ? `md ${className}` : "md"}>
      {paras.map((p, i) => {
        const lines = p.split("\n");
        if (lines.every((l) => /^\s*(-|\d+\.)\s+/.test(l))) {
          const ordered = /^\s*\d+\./.test(lines[0]);
          const items = lines.map((l, j) => <li key={j}><Inline text={l.replace(/^\s*(-|\d+\.)\s+/, "")} /></li>);
          return ordered ? <ol key={i}>{items}</ol> : <ul key={i}>{items}</ul>;
        }
        return (
          <p key={i}>
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                <Inline text={l} />
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
