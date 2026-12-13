"use client";
import { useEffect, useState } from "react";

export type Me = { id: string; name: string; tg_username?: string | null; approved: boolean; plan: "group" | "self"; paid_until: string | null; pro_until?: string | null; group: { id: string; name: string } | null; groups?: { id: string; name: string }[] };

/** Kirishdan keyin qaytiladigan sahifa (Telegram orqali kirish boshqa oynada yakunlansa ham) */
export const LOGIN_NEXT_KEY = "ub-login-next";
export const homeOf = (m: Me) => (m.plan === "self" ? "/learn" : "/assignments");

// undefined = hali yuklanmagan, null = tizimga kirmagan
let me: Me | null | undefined;
let inflight: Promise<void> | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export function refreshMe(): Promise<void> {
  if (inflight) return inflight;
  inflight = fetch("/api/me", { cache: "no-store" })
    .then((r) => r.json())
    .then((j) => {
      me = j.student ?? null;
    })
    .catch(() => {
      if (me === undefined) me = null;
    })
    .finally(() => {
      inflight = null;
      emit();
    });
  return inflight;
}

export function setMe(m: Me | null) {
  me = m;
  emit();
}

export function useMe(): Me | null | undefined {
  const [v, set] = useState<Me | null | undefined>(me);
  useEffect(() => {
    const f = () => set(me);
    subs.add(f);
    if (me === undefined) refreshMe();
    else set(me);
    return () => {
      subs.delete(f);
    };
  }, []);
  return v;
}

export async function logout() {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {}
  try {
    localStorage.removeItem("kn-owner");
  } catch {}
  setMe(null);
}

export async function api<T = any>(url: string, body?: unknown, method = body === undefined ? "GET" : "POST"): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
  try {
    const r = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
    const data = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, data };
  } catch {
    return { ok: false, status: 0, data: { error: "Internet aloqasi yo'q. Qayta urinib ko'ring." } as any };
  }
}
