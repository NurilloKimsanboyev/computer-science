"use client";
import { useEffect, useState } from "react";
import type { Formula } from "@/lib/content/lessons/office";

const cols = "ABCDEFG";

export default function FormulaDemo({ formulas }: { formulas: Formula[] }) {
  const [n, setN] = useState(0);
  const [typed, setTyped] = useState(0);
  const f = formulas[n];

  useEffect(() => {
    setTyped(0);
    const t = setInterval(() => setTyped((v) => (v < f.formula.length + 6 ? v + 1 : v)), 90);
    return () => clearInterval(t);
  }, [n, f.formula.length]);

  const showText = f.formula.slice(0, typed);
  const done = typed >= f.formula.length + 5;
  const rows = f.data.length;

  return (
    <div>
      <div className="chips">
        {formulas.map((x, i) => (
          <button key={x.f} className={`chip${i === n ? " on" : ""}`} onClick={() => setN(i)}>
            {x.f}
          </button>
        ))}
      </div>
      <div className="cols">
        <div>
          <div className="fbar">
            <span style={{ color: "var(--muted)" }}>fx </span>
            <span className={done ? "" : "caret"}>{showText}</span>
          </div>
          <table className="sheet">
            <thead>
              <tr>
                <th></th>
                {f.data[0].map((_, c) => (
                  <th key={c}>{cols[c]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {f.data.map((r, ri) => (
                <tr key={ri}>
                  <th>{ri + 1}</th>
                  {r.map((c, ci) => (
                    <td key={ci} style={ri === 0 ? { fontWeight: 700 } : undefined}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th>{rows + 1}</th>
                <td className={done ? "res" : ""} colSpan={f.data[0].length}>
                  {done ? f.result : ""}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div>
          <h3>{f.name}</h3>
          <p>{f.desc}</p>
          <div className="note">
            <b>Formula</b>
            <code>{f.formula}</code>
            <br />
            Natija: <b style={{ display: "inline" }}>{f.result}</b>
          </div>
        </div>
      </div>
    </div>
  );
}
