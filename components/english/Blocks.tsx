"use client";
import Md, { Inline } from "@/components/sat/Md";
import { say } from "./Quiz";
import type { Block } from "@/lib/english/types";

export default function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="eb" data-no-translit>
      {blocks.map((b, i) => {
        if (b.t === "text") return <Md key={i} text={b.md} className="eb-text" />;
        if (b.t === "table")
          return (
            <div key={i} className="eb-box table">
              {b.title && <b>{b.title}</b>}
              <div className="eb-tw">
                <table>
                  <thead><tr>{b.head.map((h, j) => <th key={j}>{h}</th>)}</tr></thead>
                  <tbody>{b.rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k} data-no-translit={/[a-z]{3}/.test(c) && !/[ʻ'‘]/.test(c) ? true : undefined}><Inline text={c} /></td>)}</tr>)}</tbody>
                </table>
              </div>
            </div>
          );
        if (b.t === "example")
          return (
            <div key={i} className="eb-box example">
              <b>✏️ {b.title ?? "Misollar"}</b>
              <ul className="eb-ex">
                {b.items.map((x, j) => (
                  <li key={j}>
                    <button type="button" className="eb-say" onClick={() => say(x.en)} title="Tinglash">🔊</button>
                    <span data-no-translit className="en">{x.en}</span>
                    <span className="uz">{x.uz}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        const icon = b.t === "rule" ? "📌" : b.t === "tip" ? "💡" : "⚠️";
        const title = b.t === "rule" ? b.title : b.t === "tip" ? "Maslahat" : "Tipik xato";
        return (
          <div key={i} className={`eb-box ${b.t}`}>
            <b>{icon} {title}</b>
            <Md text={b.md} />
          </div>
        );
      })}
    </div>
  );
}
