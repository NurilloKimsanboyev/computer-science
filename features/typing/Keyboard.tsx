"use client";
import { FINGERS, fingerOf, keyFor, rows } from "@/lib/content/lessons/typing";

export default function Keyboard({
  next,
  pressed,
  highlight,
  fingers = true,
  legend = false,
}: {
  next?: string;
  pressed?: { key: string; good: boolean; n: number } | null;
  highlight?: string;
  fingers?: boolean;
  legend?: boolean;
}) {
  const nk = next ? keyFor(next) : null;
  const pk = pressed ? keyFor(pressed.key) : null;
  const hl = new Set((highlight ?? "").split(""));

  return (
    <div>
      <div className="kb" aria-hidden data-no-translit>
        {rows.map((r, ri) => (
          <div className="kbrow" key={ri}>
            {r.map((k) => {
              const f = fingerOf(k.k);
              const isNext = !!nk && (nk.key === k.k || (nk.shift === "L" && k.k === "ShiftL") || (nk.shift === "R" && k.k === "ShiftR") || (next === " " && k.k === " "));
              const isHl = hl.has(k.k);
              const isPressed = !!pk && pressed && (pk.key === k.k || (pressed.key === " " && k.k === " "));
              const col = f?.color ?? "var(--line)";
              return (
                <div
                  key={`${k.k}-${isPressed ? pressed!.n : 0}`}
                  className={`key${isNext ? " next" : ""}${isHl ? " hl" : ""}${isPressed ? (pressed!.good ? " pok" : " pbad") : ""}`}
                  style={{
                    flexGrow: k.w ?? 1,
                    flexBasis: 0,
                    ["--fc" as string]: col,
                    borderBottomColor: fingers && f ? col : undefined,
                  }}
                  data-bump={k.k === "f" || k.k === "j" ? "1" : undefined}
                >
                  {k.label ?? k.k.toUpperCase()}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {legend && (
        <div className="fleg">
          {FINGERS.map((f) => (
            <span key={f.id}>
              <i style={{ background: f.color }} />
              {f.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
