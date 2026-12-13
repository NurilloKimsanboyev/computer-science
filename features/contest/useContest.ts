"use client";
import { useEffect, useState } from "react";

export type CRow = { rank: number; name: string; score: number; extra?: string | null; me?: boolean };
export type CBoard = { top: CRow[]; total: number; me: { rank: number | null; score: number } | null };
export type Contest = { from: string; ends_at: string; last: { from: string; to: string; typing: CRow[]; english: CRow[] }; typing: CBoard; english: CBoard };

export function useContest() {
  const [c, setC] = useState<Contest | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    let alive = true;
    const load = () => fetch("/api/contest", { cache: "no-store" }).then((r) => r.json()).then((d) => { if (alive && d?.typing) setC(d); }).catch(() => alive && setErr(true));
    load();
    const t = setInterval(load, 60_000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  return { c, err };
}

/** Hafta tugashigacha qolgan vaqt: "2 kun 5 soat" */
export function useLeft(endsAt?: string) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(t); }, []);
  if (!endsAt) return "";
  const ms = Math.max(0, Date.parse(endsAt) - now);
  const d = Math.floor(ms / 86400_000), h = Math.floor((ms % 86400_000) / 3600_000), m = Math.floor((ms % 3600_000) / 60_000);
  return d > 0 ? `${d} kun ${h} soat` : h > 0 ? `${h} soat ${m} daqiqa` : `${m} daqiqa`;
}
export const MEDAL = ["🥇", "🥈", "🥉"];
