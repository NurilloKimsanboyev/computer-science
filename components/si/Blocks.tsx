"use client";
import { useEffect, useRef } from "react";
import Markdownish from "@/components/ai/Markdownish";
import type { SiBlock } from "@/lib/si/types";
import SiWidget from "./Widgets";
import SiInfo from "./SiInfo";

const BOX: Record<string, { icon: string; label: string }> = {
  analogy: { icon: "🪄", label: "Hayotiy o'xshatish" },
  example: { icon: "🧮", label: "Ishlangan misol" },
  fact: { icon: "💡", label: "Bilasizmi?" },
  warn: { icon: "⚠️", label: "Diqqat" },
};

export function SiBlockView({ b, item }: { b: SiBlock; item?: number | null }) {
  if (b.t === "text") return <div className="si-text"><Markdownish text={b.md} /></div>;
  if (b.t === "anim") return <SiInfo spec={b.spec} active={item} />;
  if (b.t === "widget") return <SiWidget kind={b.kind} title={b.title} />;
  const m = BOX[b.t];
  return (
    <aside className={`si-box si-box-${b.t}`}>
      <div className="si-box-h">{m.icon} {b.t === "example" && b.title ? b.title : m.label}</div>
      <Markdownish text={b.md} />
    </aside>
  );
}

/** Tushuntirish chuqurligiga qarab ko'rsatiladigan bloklar (SI ustoz ssenariysi ham shu ro'yxatdan quriladi) */
export function visibleBlocks(blocks: SiBlock[], depth: "short" | "normal" | "deep") {
  return depth === "short" ? blocks.filter((b) => b.t !== "analogy" && b.t !== "fact") : blocks;
}

export function SiBlocks({ blocks, focus }: { blocks: SiBlock[]; focus?: { block: number | null; item?: number } | null }) {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const fb = focus?.block ?? null;
  useEffect(() => {
    if (fb == null) return;
    const el = refs.current[fb];
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 90 || r.bottom > window.innerHeight - 40) el.scrollIntoView({ behavior: "smooth", block: r.height > window.innerHeight * 0.7 ? "start" : "center" });
  }, [fb]);
  return (
    <div className={`si-blocks${fb != null ? " narrating" : ""}`}>
      {blocks.map((b, i) => (
        <div key={i} ref={(el) => { refs.current[i] = el; }} className={`si-bwrap${fb === i ? " speaking" : ""}`}>
          <SiBlockView b={b} item={fb === i ? focus?.item ?? null : null} />
        </div>
      ))}
    </div>
  );
}
