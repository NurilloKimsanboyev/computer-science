"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const VID_KEY = "ub-vid";

/** Har bir qurilma uchun tasodifiy identifikator (shaxsiy ma'lumot emas). */
function visitorId(): { vid: string; isNew: boolean } | null {
  try {
    let v = localStorage.getItem(VID_KEY);
    if (v && /^[a-z0-9-]{8,40}$/i.test(v)) return { vid: v, isNew: false };
    v = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem(VID_KEY, v);
    return { vid: v, isNew: true };
  } catch {
    return null;
  }
}

function send(body: Record<string, unknown>, beacon = false) {
  const data = JSON.stringify(body);
  try {
    if (beacon && navigator.sendBeacon) {
      navigator.sendBeacon("/api/visit", new Blob([data], { type: "application/json" }));
      return;
    }
    fetch("/api/visit", { method: "POST", headers: { "Content-Type": "application/json" }, body: data, keepalive: true }).catch(() => undefined);
  } catch {
    /* statistika yuborilmasa — muhim emas */
  }
}

/** Sahifa ochilishini statistikaga yozadi (admin → Statistika). */
export default function VisitTracker() {
  const path = usePathname();
  const first = useRef(true);
  const id = useRef<{ vid: string; isNew: boolean } | null>(null);

  useEffect(() => {
    if (!path || path.startsWith("/dashboard")) return;
    if (!id.current) id.current = visitorId();
    const me = id.current;
    if (!me) return;
    const body: Record<string, unknown> = { vid: me.vid, k: "view", p: path };
    if (first.current) {
      const q = new URLSearchParams(location.search);
      body.r = document.referrer || undefined;
      body.u = q.get("utm_source") || q.get("ref") || undefined;
      body.l = navigator.language;
      body.s = `${screen.width}x${screen.height}`;
      if (me.isNew) body.n = 1;
      first.current = false;
    }
    send(body);
  }, [path]);

  useEffect(() => {
    const hide = () => {
      if (document.visibilityState === "hidden" && id.current) send({ vid: id.current.vid, k: "ping" }, true);
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);

  return null;
}
