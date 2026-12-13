"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import ShortcutList from "@/features/shortcuts/ShortcutList";
import { allShortcuts, osTabs } from "@/lib/content/lessons/shortcuts";

export default function ShortcutsClient() {
  const sp = useSearchParams();
  const initOs = sp.get("os");
  const initQ = sp.get("q") ?? "";
  const [os, setOs] = useState(initOs && allShortcuts[initOs] ? initOs : "win");

  return (
    <div>
      <div className="tabs">
        {osTabs.map((t) => (
          <button key={t.id} className={`tab${os === t.id ? " on" : ""}`} onClick={() => setOs(t.id)}>
            {t.emoji} {t.label}
          </button>
        ))}
      </div>
      <ShortcutList key={os} items={allShortcuts[os]} initialQuery={os === initOs ? initQ : ""} />
    </div>
  );
}
