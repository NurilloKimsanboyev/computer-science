"use client";
import { getProgress, replaceProgress, subscribeProgress } from "./progress";
import { emptyProgress, mergeProgress, sanitizeProgress } from "./progressMerge";

let active = false;
let dirty = false;
let timer: ReturnType<typeof setTimeout> | null = null;
let unsub: (() => void) | null = null;

async function push(): Promise<boolean> {
  dirty = false;
  try {
    const r = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: getProgress() }),
      keepalive: true,
    });
    if (!r.ok) throw new Error(String(r.status));
    return true;
  } catch {
    dirty = true;
    return false;
  }
}

function onHide() {
  if (active && dirty && typeof navigator.sendBeacon === "function") {
    navigator.sendBeacon("/api/progress", new Blob([JSON.stringify({ data: getProgress() })], { type: "application/json" }));
  }
}

/** Kutilayotgan o'zgarishlarni darhol serverga yuboradi (topshiriq topshirishdan oldin kerak). */
export async function flushProgress() {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  if (active) await push();
}

export async function startSync(studentId: string) {
  if (active) return;
  active = true;
  try {
    // Boshqa talabaning ma'lumoti shu brauzerda qolgan bo'lsa, aralashmasin
    const owner = localStorage.getItem("kn-owner");
    if (owner && owner !== studentId) replaceProgress(emptyProgress());
    localStorage.setItem("kn-owner", studentId);
  } catch {}
  try {
    const r = await fetch("/api/progress", { cache: "no-store" });
    if (r.ok) {
      const j = await r.json();
      replaceProgress(mergeProgress(getProgress(), sanitizeProgress(j.data)));
    }
  } catch {}
  if (!active) return;
  await push();
  unsub = subscribeProgress(() => {
    if (!active) return;
    dirty = true;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      push();
    }, 1500);
  });
  window.addEventListener("pagehide", onHide);
}

export function stopSync() {
  active = false;
  dirty = false;
  if (timer) clearTimeout(timer);
  timer = null;
  unsub?.();
  unsub = null;
  window.removeEventListener("pagehide", onHide);
}
