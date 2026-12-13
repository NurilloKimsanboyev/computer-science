"use client";
import { useEffect, useRef, useState } from "react";
import type { CharState } from "./useTyper";

export default function TextView({ text, pos, states, flash = 0, height = 150, pend = "" }: { text: string; pos: number; states: CharState[]; flash?: number; height?: number; pend?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const cur = useRef<HTMLSpanElement>(null);
  const [bad, setBad] = useState(false);

  useEffect(() => {
    const b = box.current;
    const c = cur.current;
    if (b && c) b.scrollTop = Math.max(0, c.offsetTop - 44);
  }, [pos, text]);

  useEffect(() => {
    if (!flash) return;
    setBad(true);
    const t = setTimeout(() => setBad(false), 260);
    return () => clearTimeout(t);
  }, [flash]);

  return (
    <div ref={box} className={`tview${bad ? " tbad" : ""}`} style={{ height }} data-no-translit>
      {text.split("").map((ch, i) => {
        const st = states[i];
        const cls = i < pos ? (st === "x" ? "tx" : "to") : i === pos ? (pend ? "tc tp" : "tc") : "";
        return (
          <span key={i} ref={i === pos ? cur : undefined} className={cls}>
            {ch === " " ? " " : ch}
          </span>
        );
      })}
    </div>
  );
}
