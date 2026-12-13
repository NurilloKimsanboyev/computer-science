"use client";
// Bitta SAT savoli: matn (passage), savol, variantlar (A–D) yoki javob maydoni (SPR)
import { Fragment } from "react";
import Md, { Inline } from "./Md";
import type { SatQuestion } from "@/lib/sat/types";
import { isCorrect } from "@/lib/sat/q";

const L = "ABCD";

export function Passage({ text }: { text: string }) {
  const blocks = text.trim().split(/\n\s*\n/);
  return (
    <div className="sq-passage" data-no-translit>
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        const tableAt = lines.findIndex((l) => l.includes(" | "));
        if (tableAt >= 0 && lines.slice(tableAt).every((l) => l.includes(" | "))) {
          const before = lines.slice(0, tableAt).join("\n");
          const [head, ...rows] = lines.slice(tableAt).map((l) => l.split(" | ").map((c) => c.trim()));
          return (
            <Fragment key={i}>
              {before && <Md text={before} />}
              <div className="sq-table-wrap">
                <table className="sq-table">
                  <thead><tr>{head.map((h, j) => <th key={j}><Inline text={h} /></th>)}</tr></thead>
                  <tbody>{rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}><Inline text={c} /></td>)}</tr>)}</tbody>
                </table>
              </div>
            </Fragment>
          );
        }
        if (/^Text [12]$/.test(lines[0])) return <div key={i} className="sq-text"><b>{lines[0]}</b><Md text={lines.slice(1).join("\n")} /></div>;
        return <Md key={i} text={b} />;
      })}
    </div>
  );
}

type Props = {
  q: SatQuestion;
  value: number | string | null | undefined;
  onChange?: (v: number | string) => void;
  /** chizib tashlangan variantlar */
  out?: number[];
  onOut?: (i: number) => void;
  eliminator?: boolean;
  /** natijani ko'rsatish (tekshirilgandan keyin) */
  reveal?: boolean;
  /** passage'ni ko'rsatmaslik (imtihonda alohida ustunda turadi) */
  noPassage?: boolean;
};

export default function Question({ q, value, onChange, out = [], onOut, eliminator, reveal, noPassage }: Props) {
  const ok = reveal ? isCorrect(q, value) : null;
  return (
    <div className="sq">
      {!noPassage && q.passage && <Passage text={q.passage} />}
      <div className="sq-q" data-no-translit><Md text={q.q} /></div>
      {q.type === "mcq" ? (
        <div className="sq-choices" role="radiogroup">
          {q.choices!.map((c, i) => {
            const picked = value === i;
            const struck = out.includes(i);
            const cls = ["sq-ch", picked && "on", struck && "struck", reveal && i === q.answer && "right", reveal && picked && i !== q.answer && "wrong"].filter(Boolean).join(" ");
            return (
              <div key={i} className="sq-row">
                <button type="button" role="radio" aria-checked={picked} className={cls} disabled={reveal || !onChange} onClick={() => onChange?.(i)}>
                  <span className="sq-l">{L[i]}</span>
                  <span className="sq-t" data-no-translit><Inline text={c} /></span>
                </button>
                {eliminator && !reveal && (
                  <button type="button" className={`sq-x${struck ? " on" : ""}`} title={struck ? "Qaytarish" : "Chizib tashlash"} onClick={() => onOut?.(i)}>
                    {struck ? "↺" : <s>{L[i]}</s>}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="sq-spr">
          <input
            inputMode="text"
            autoComplete="off"
            maxLength={q.answer && (q.answer as string[]).some((a) => a.startsWith("-")) ? 6 : 5}
            value={typeof value === "string" ? value : ""}
            disabled={reveal || !onChange}
            onChange={(e) => onChange?.(e.target.value.replace(/[^0-9./\-]/g, ""))}
            placeholder="Javob"
            className={reveal ? (ok ? "right" : "wrong") : ""}
          />
          <span className="sq-prev">Javobingiz: <b data-no-translit>{typeof value === "string" && value ? <Inline text={/\//.test(value) ? `$\\frac{${value.split("/")[0]}}{${value.split("/")[1]}}$` : value} /> : "—"}</b></span>
          {!reveal && <small className="sq-hint">Kasr — <code>3/4</code>, o&apos;nli kasr — <code>.75</code> yoki <code>0.75</code>. Aralash son (1 ½) yozilmaydi — <code>3/2</code> yozing.</small>}
          {reveal && !ok && <small>To&apos;g&apos;ri javob: <b data-no-translit>{(q.answer as string[]).join(" yoki ")}</b></small>}
        </div>
      )}
      {reveal && (
        <div className={`sq-why ${ok ? "ok" : "no"}`}>
          <b>{ok ? "✓ To'g'ri" : value === null || value === undefined || value === "" ? "— Javob berilmagan" : "✗ Noto'g'ri"}</b>
          <Md text={q.why} />
        </div>
      )}
    </div>
  );
}
