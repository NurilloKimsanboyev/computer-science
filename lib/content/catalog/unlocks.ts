"use client";
import { useEffect, useState } from "react";
import { lockKeyFor } from "./unlockCatalog";

export type LockedTrack = { slug: string; title: string; emoji: string; price: number; href: string };
export type Unlocks = { all: boolean; keys: string[]; who?: string; paid?: boolean; paid_until?: string | null; done?: string[]; trial?: boolean; scope?: string[] | null; owned?: string[]; locked?: LockedTrack[] };

let cur: Unlocks | undefined;
let at = 0;
let inflight: Promise<void> | null = null;
const subs = new Set<() => void>();

export function setUnlocks(j: any, notify = true) {
  cur = {
    all: j?.all === true,
    keys: Array.isArray(j?.keys) ? j.keys : [],
    who: typeof j?.who === "string" ? j.who : undefined,
    paid: j?.paid === true,
    paid_until: j?.paid_until ?? null,
    done: Array.isArray(j?.done) ? j.done : [],
    trial: j?.trial === true,
    scope: Array.isArray(j?.scope) ? j.scope : null,
    owned: Array.isArray(j?.owned) ? j.owned : [],
    locked: Array.isArray(j?.locked) ? j.locked : [],
  };
  at = Date.now();
  if (notify) subs.forEach((f) => f());
}

/** Serverdan ochiq darslar ro'yxatini oladi (30 soniyada ko'pi bilan bir marta, force bo'lsa darhol). */
export function refreshUnlocks(force = false): Promise<void> {
  if (inflight) return inflight;
  if (!force && cur && Date.now() - at < 30_000) return Promise.resolve();
  inflight = fetch("/api/unlocked", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      if (j) setUnlocks(j, false);
      at = Date.now();
    })
    .catch(() => undefined)
    .finally(() => {
      inflight = null;
      subs.forEach((f) => f());
    });
  return inflight;
}

export function useUnlocks(): Unlocks | undefined {
  const [v, set] = useState(cur);
  useEffect(() => {
    const f = () => set(cur);
    subs.add(f);
    refreshUnlocks();
    const onFocus = () => refreshUnlocks();
    window.addEventListener("focus", onFocus);
    return () => {
      subs.delete(f);
      window.removeEventListener("focus", onFocus);
    };
  }, []);
  return v;
}

/** Menyu uchun: bu mavzu talabaning paketlariga kiradimi? (kirmasa menyuda umuman ko'rsatilmaydi) */
export function inScope(u: Unlocks | undefined, href: string): boolean {
  if (!u?.scope) return true;
  const k = lockKeyFor(href);
  return !k || u.scope.includes(k);
}

/** Menyu uchun: sahifa yopiqmi? Ro'yxat yuklanmaguncha hamma darslar YOPIQ deb ko'rsatiladi. */
export function isLocked(u: Unlocks | undefined, href: string): boolean {
  const k = lockKeyFor(href);
  if (!k) return false;
  if (!u) return true;
  return !u.all && !u.keys.includes(k);
}
