import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";

export type Row = Record<string, any>;
export type Eq = Record<string, any>;
/** select — faqat kerakli ustunlar (Supabase PostgREST sintaksisi, masalan "id,title:pub->>title"). Fayl bazasi uni e'tiborsiz qoldiradi. */
export type ListOpts = { eq?: Eq; order?: string; asc?: boolean; limit?: number; offset?: number; select?: string };

export interface Store {
  list(table: string, o?: ListOpts): Promise<Row[]>;
  get(table: string, eq: Eq): Promise<Row | null>;
  insert(table: string, row: Row): Promise<Row>;
  update(table: string, eq: Eq, patch: Row): Promise<Row[]>;
  upsert(table: string, row: Row, conflict: string[]): Promise<Row>;
  remove(table: string, eq: Eq): Promise<void>;
}

/* ───────── Supabase (PostgREST, paketsiz — faqat fetch) ───────── */

class SupaStore implements Store {
  constructor(private url: string, private key: string) {}

  private headers(extra?: Record<string, string>) {
    // Eski service_role kaliti (JWT, "eyJ…") Authorization'da ham yuboriladi; yangi "sb_secret_…" kaliti faqat apikey sarlavhasida
    const auth: Record<string, string> = this.key.startsWith("eyJ") ? { Authorization: `Bearer ${this.key}` } : {};
    return { apikey: this.key, ...auth, "Content-Type": "application/json", ...extra };
  }

  private filters(eq?: Eq): string[] {
    const out: string[] = [];
    for (const [k, v] of Object.entries(eq ?? {})) {
      out.push(v === null ? `${k}=is.null` : `${k}=eq.${encodeURIComponent(String(v))}`);
    }
    return out;
  }

  private async call(method: string, table: string, params: string[], body?: unknown, prefer?: string): Promise<any> {
    const qs = params.length ? `?${params.join("&")}` : "";
    const res = await fetch(`${this.url}/rest/v1/${table}${qs}`, {
      method,
      headers: this.headers(prefer ? { Prefer: prefer } : undefined),
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
    const text = await res.text();
    if (!res.ok) {
      let msg = text;
      try {
        msg = JSON.parse(text).message ?? text;
      } catch {}
      const e: any = new Error(`Supabase ${method} ${table}: ${msg}`);
      e.status = res.status;
      e.code = (() => {
        try {
          return JSON.parse(text).code;
        } catch {
          return undefined;
        }
      })();
      throw e;
    }
    return text ? JSON.parse(text) : null;
  }

  async list(table: string, o: ListOpts = {}) {
    const p = this.filters(o.eq);
    p.push(`select=${o.select ?? "*"}`);
    if (o.order) p.push(`order=${o.order}.${o.asc === false ? "desc" : "asc"}`);
    if (o.limit) p.push(`limit=${o.limit}`);
    if (o.offset) p.push(`offset=${o.offset}`);
    return (await this.call("GET", table, p)) ?? [];
  }
  async get(table: string, eq: Eq) {
    const r = await this.list(table, { eq, limit: 1 });
    return r[0] ?? null;
  }
  async insert(table: string, row: Row) {
    const r = await this.call("POST", table, [], row, "return=representation");
    return r[0];
  }
  async update(table: string, eq: Eq, patch: Row) {
    return (await this.call("PATCH", table, this.filters(eq), patch, "return=representation")) ?? [];
  }
  async upsert(table: string, row: Row, conflict: string[]) {
    const r = await this.call("POST", table, [`on_conflict=${conflict.join(",")}`], row, "resolution=merge-duplicates,return=representation");
    return r[0];
  }
  async remove(table: string, eq: Eq) {
    await this.call("DELETE", table, this.filters(eq));
  }
}

/* ───────── Lokal JSON fayl (faqat rivojlantirish/sinov uchun) ───────── */

const same = (a: any, b: any) => (b === null ? a == null : a === b);
const matches = (r: Row, eq?: Eq) => !eq || Object.entries(eq).every(([k, v]) => same(r[k], v));
const clone = <T>(x: T): T => (x === undefined ? x : JSON.parse(JSON.stringify(x)));

class FileStore implements Store {
  private file = path.join(process.cwd(), ".data", "db.json");
  private db: Record<string, Row[]> | null = null;
  private chain: Promise<unknown> = Promise.resolve();

  private async load() {
    if (this.db) return this.db;
    try {
      this.db = JSON.parse(await fs.readFile(this.file, "utf8"));
    } catch {
      this.db = {};
    }
    return this.db!;
  }
  private async persist() {
    await fs.mkdir(path.dirname(this.file), { recursive: true });
    await fs.writeFile(this.file, JSON.stringify(this.db));
  }
  private run<T>(write: boolean, fn: (db: Record<string, Row[]>) => T): Promise<T> {
    const p = this.chain.then(async () => {
      const db = await this.load();
      const r = fn(db);
      if (write) await this.persist();
      return clone(r);
    });
    this.chain = p.catch(() => undefined);
    return p;
  }

  list(table: string, o: ListOpts = {}) {
    return this.run(false, (db) => {
      let rows = (db[table] ?? []).filter((r) => matches(r, o.eq));
      if (o.order) {
        const k = o.order;
        const dir = o.asc === false ? -1 : 1;
        rows = [...rows].sort((a, b) => (a[k] > b[k] ? dir : a[k] < b[k] ? -dir : 0));
      }
      const from = o.offset ?? 0;
      return o.limit ? rows.slice(from, from + o.limit) : rows.slice(from);
    });
  }
  async get(table: string, eq: Eq) {
    return (await this.list(table, { eq, limit: 1 }))[0] ?? null;
  }
  insert(table: string, row: Row) {
    return this.run(true, (db) => {
      const t = (db[table] ??= []);
      const r: Row = { id: randomUUID(), created_at: new Date().toISOString(), ...clone(row) };
      if (table === "students" && r.tg_id && t.some((x) => x.tg_id === r.tg_id)) throw Object.assign(new Error("duplicate"), { code: "23505" });
      if (table === "groups" && t.some((x) => x.code === r.code)) throw Object.assign(new Error("duplicate"), { code: "23505" });
      t.push(r);
      return r;
    });
  }
  update(table: string, eq: Eq, patch: Row) {
    return this.run(true, (db) => {
      const out: Row[] = [];
      for (const r of db[table] ?? []) if (matches(r, eq)) out.push(Object.assign(r, clone(patch)));
      return out;
    });
  }
  upsert(table: string, row: Row, conflict: string[]) {
    return this.run(true, (db) => {
      const t = (db[table] ??= []);
      const hit = t.find((r) => conflict.every((k) => r[k] === row[k]));
      if (hit) return Object.assign(hit, clone(row));
      const r: Row = { id: randomUUID(), created_at: new Date().toISOString(), ...clone(row) };
      t.push(r);
      return r;
    });
  }
  remove(table: string, eq: Eq) {
    return this.run(true, (db) => {
      db[table] = (db[table] ?? []).filter((r) => !matches(r, eq));
    });
  }
}

const g = globalThis as unknown as { __knStore?: Store; __knMode?: "supabase" | "file" };

export function getStore(): Store {
  if (g.__knStore) return g.__knStore;
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    g.__knStore = new SupaStore(url, key);
    g.__knMode = "supabase";
  } else {
    if (process.env.VERCEL || process.env.NODE_ENV === "production") {
      throw new Error("SUPABASE_URL va SUPABASE_SERVICE_ROLE_KEY o'rnatilmagan (SETUP.md ga qarang)");
    }
    g.__knStore = new FileStore();
    g.__knMode = "file";
  }
  return g.__knStore;
}

export const storeMode = () => (getStore(), g.__knMode);
