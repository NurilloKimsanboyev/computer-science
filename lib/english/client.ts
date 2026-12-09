"use client";
// Ingliz tili progressi brauzerda: localStorage + (tizimga kirgan bo'lsa) server bilan sinxron
import { useCallback, useEffect, useRef, useState } from "react";
import { cleanEn, mergeEn } from "./progress";
import { emptyEn, type EnProgress } from "./types";

const KEY = "ub-english";
const readLocal = () => {
  try {
    return cleanEn(JSON.parse(localStorage.getItem(KEY) || "null"));
  } catch {
    return emptyEn();
  }
};
const writeLocal = (p: EnProgress) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {}
};

export function useEn() {
  const [p, setP] = useState<EnProgress>(emptyEn);
  const [ready, setReady] = useState(false);
  const [who, setWho] = useState<"guest" | "student" | "staff">("guest");
  const ref = useRef(p);
  ref.current = p;
  const sync = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const push = (data: EnProgress) => {
    if (!sync.current) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      fetch("/api/english/progress", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ data }) }).catch(() => {});
    }, 700);
  };

  useEffect(() => {
    const local = readLocal();
    setP(local);
    fetch("/api/english/progress", { cache: "no-store" })
      .then((r) => r.json())
      .then((b) => {
        setWho(b?.who ?? "guest");
        sync.current = b?.who === "student";
        if (b?.data) {
          const m = mergeEn(cleanEn(b.data), local);
          setP(m);
          writeLocal(m);
          push(m);
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = useCallback((fn: (p: EnProgress) => EnProgress) => {
    const next = cleanEn(fn(structuredClone(ref.current)));
    ref.current = next; // ketma-ket chaqiruvlar bir-birini yo'qotmasin
    setP(next);
    writeLocal(next);
    push(next);
  }, []);

  return { p, update, ready, who };
}
