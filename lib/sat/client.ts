"use client";
// SAT progressi brauzerda: localStorage + (tizimga kirgan bo'lsa) server bilan sinxron
import { useCallback, useEffect, useRef, useState } from "react";
import { cleanSat, mergeSat } from "./progress";
import { emptySat, type SatProgress } from "./types";

const KEY = "ub-sat";
export type SatAccessInfo = { who: "guest" | "student" | "staff"; full: boolean; until: string | null };

function readLocal(): SatProgress {
  try {
    return cleanSat(JSON.parse(localStorage.getItem(KEY) || "null"));
  } catch {
    return emptySat();
  }
}
function writeLocal(p: SatProgress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {}
}

export function useSat() {
  const [p, setP] = useState<SatProgress>(emptySat);
  const [access, setAccess] = useState<SatAccessInfo | null>(null);
  const [ready, setReady] = useState(false);
  const ref = useRef(p);
  ref.current = p;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const canSync = useRef(false);

  useEffect(() => {
    const local = readLocal();
    setP(local);
    fetch("/api/sat/progress", { cache: "no-store" })
      .then((r) => r.json())
      .then((b) => {
        const a = b?.access as SatAccessInfo | undefined;
        if (a) setAccess(a);
        const server = b?.data;
        canSync.current = a?.who === "student";
        if (server) {
          const m = mergeSat(cleanSat(server), local);
          setP(m);
          writeLocal(m);
          if (JSON.stringify(m) !== JSON.stringify(cleanSat(server))) push(m);
        }
      })
      .catch(() => setAccess({ who: "guest", full: false, until: null }))
      .finally(() => setReady(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const push = (data: SatProgress) => {
    if (!canSync.current) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      fetch("/api/sat/progress", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data }) }).catch(() => {});
    }, 600);
  };

  const update = useCallback((fn: (p: SatProgress) => SatProgress) => {
    const next = cleanSat(fn(structuredClone(ref.current)));
    setP(next);
    writeLocal(next);
    push(next);
  }, []);

  return { p, update, access, ready };
}
