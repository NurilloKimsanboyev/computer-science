// Brauzer uchun kichik yordamchilar: JSON so'rov, vaqt formati, localStorage.
export async function api<T = unknown>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, ...rest } = init;
  const r = await fetch(path, json !== undefined ? { ...rest, method: rest.method ?? "POST", headers: { "Content-Type": "application/json", ...rest.headers }, body: JSON.stringify(json) } : rest);
  const data = (await r.json().catch(() => ({}))) as { error?: string };
  if (!r.ok) throw Object.assign(new Error(data.error || `Xato (${r.status})`), { status: r.status });
  return data as T;
}

export const fmt = (s: number) => {
  const t = Math.max(0, Math.round(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

export const store = {
  get<T>(k: string, d: T): T {
    try {
      const v = localStorage.getItem(k);
      return v ? (JSON.parse(v) as T) : d;
    } catch {
      return d;
    }
  },
  set(k: string, v: unknown) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {
      /* maxfiy rejim */
    }
  },
  del(k: string) {
    try {
      localStorage.removeItem(k);
    } catch {
      /* maxfiy rejim */
    }
  },
};

export async function withRetry<T>(fn: () => Promise<T>, tries = 3): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      const st = (e as { status?: number }).status;
      if (st && st >= 400 && st < 500 && st !== 429) break; // mijoz xatosi — qayta urinish foydasiz
      await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
    }
  }
  throw last;
}

/** Sana va vaqt Toshkent bo'yicha, server va brauzerda bir xil (gidratsiya xatosi bo'lmasin): 05.12.2026 21:02 */
export function when(iso: string, timeOnly = false): string {
  const d = new Date(Date.parse(iso) + 5 * 3600_000);
  const p = (n: number) => String(n).padStart(2, "0");
  const t = `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
  return timeOnly ? t : `${p(d.getUTCDate())}.${p(d.getUTCMonth() + 1)}.${d.getUTCFullYear()} ${t}`;
}
