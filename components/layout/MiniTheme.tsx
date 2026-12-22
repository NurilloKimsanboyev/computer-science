"use client";
import { useEffect, useState } from "react";
import { getThemeMode, haptic, setThemeMode, useMiniApp, type ThemeMode } from "@/lib/telegram/miniapp";

const OPTS: { id: ThemeMode; icon: string; t: string }[] = [
  { id: "auto", icon: "🌗", t: "Avto" },
  { id: "light", icon: "☀️", t: "Kun" },
  { id: "dark", icon: "🌙", t: "Tun" },
];

/** Mini App menyusidagi (☰) mavzu tanlovi. «Avto» — Telegram mavzusiga moslashadi. Oddiy saytda ko'rinmaydi (u yerda sarlavhada tugma bor). */
export default function MiniTheme() {
  const mini = useMiniApp();
  const [mode, setMode] = useState<ThemeMode>("auto");
  useEffect(() => setMode(getThemeMode()), []);
  if (!mini) return null;
  return (
    <div className="mini-theme">
      <div className="ub-dsub" id="mini-theme-t">Ko&apos;rinish</div>
      <div className="mini-seg" role="radiogroup" aria-labelledby="mini-theme-t">
        {OPTS.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={mode === o.id}
            className={mode === o.id ? "on" : ""}
            onClick={() => { haptic("select"); setMode(o.id); setThemeMode(o.id); }}
          >
            <span aria-hidden>{o.icon}</span> {o.t}
          </button>
        ))}
      </div>
    </div>
  );
}
