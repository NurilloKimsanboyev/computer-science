"use client";
import { useState } from "react";

type Row = { title: string; note?: string; names: string[] };

export default function CoursePlan({ plans }: { plans: Record<24 | 36, Row[]> }) {
  const [h, setH] = useState<24 | 36>(24);
  const [open, setOpen] = useState(false);
  const rows = plans[h];
  return (
    <div style={{ marginTop: 10 }}>
      <div className="row" style={{ gap: 8 }}>
        <div className="tabs" style={{ margin: 0 }}>
          <button className={`tab${h === 24 ? " on" : ""}`} onClick={() => setH(24)}>24 soat · 16 dars</button>
          <button className={`tab${h === 36 ? " on" : ""}`} onClick={() => setH(36)}>36 soat · 24 dars</button>
        </div>
        <button className="btn" onClick={() => setOpen((o) => !o)}>{open ? "▴ Rejani yashirish" : "▾ Darsma-dars reja"}</button>
      </div>
      {open && (
        <div className="tblwrap" style={{ marginTop: 10 }}>
          <table className="tbl">
            <thead><tr><th>#</th><th>Mavzu (90 daqiqa)</th><th>Platformadagi materiallar</th></tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td><b>{r.title}</b>{r.note && <div className="small">{r.note}</div>}</td>
                  <td className="small">{r.names.join(" · ") || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
