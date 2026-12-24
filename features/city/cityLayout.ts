// Binolarni joylash: har bino o'z maydonchasi atrofida turadi va hech qaysisi boshqasiga, yo'lga yoki
// qo'shnisining yo'lagiga kirib qolmaydi. Hisob binoning haqiqiy eni-bo'yi bo'yicha (three.js siz, toza funksiya),
// shuning uchun yangi yo'nalish qo'shilsa ham o'zi joy topadi.
import { rng } from "./cityData";

export type Pt = { x: number; z: number };
/** Binoning yerdagi o'lchami (o'z koordinatasida, old tomoni +Z) */
export type Foot = { x0: number; x1: number; z0: number; z1: number };
export type LayoutItem = { id: string; stage: number; foot: Foot };
export type Placed = { id: string; x: number; z: number; /** maydoncha markaziga yo'nalish */ dx: number; dz: number };
export type LayoutResult = { scale: number; cost: number; placed: Placed[] };

/** Burilgan to'rtburchak: markaz, o'qlar va yarim o'lchamlar */
type Rect = { cx: number; cz: number; ux: number; uz: number; vx: number; vz: number; hu: number; hv: number };

const PLAZA_R = 8.6; // maydoncha radiusi
const GAP = 2.4; // qo'shni binolar orasidagi eng kam oraliq
const PATH_W = 2.1; // eshik yo'lagining yarim eni

function rectOf(foot: Foot, x: number, z: number, dx: number, dz: number, k: number): Rect {
  // +Z o'qi → (dx,dz), +X o'qi → (dz,-dx)
  const mx = ((foot.x0 + foot.x1) / 2) * k, mz = ((foot.z0 + foot.z1) / 2) * k;
  return { cx: x + dz * mx + dx * mz, cz: z - dx * mx + dz * mz, ux: dz, uz: -dx, vx: dx, vz: dz, hu: ((foot.x1 - foot.x0) / 2) * k, hv: ((foot.z1 - foot.z0) / 2) * k };
}

/** Ikki burilgan to'rtburchak orasida `pad` dan kam joy qolsa — true (ajratuvchi o'qlar usuli) */
export function hit(a: Rect, b: Rect, pad: number): boolean {
  const X = b.cx - a.cx, Z = b.cz - a.cz;
  for (const [ax, az] of [[a.ux, a.uz], [a.vx, a.vz], [b.ux, b.uz], [b.vx, b.vz]]) {
    const ra = a.hu * Math.abs(a.ux * ax + a.uz * az) + a.hv * Math.abs(a.vx * ax + a.vz * az);
    const rb = b.hu * Math.abs(b.ux * ax + b.uz * az) + b.hv * Math.abs(b.vx * ax + b.vz * az);
    if (Math.abs(X * ax + Z * az) > ra + rb + pad) return false;
  }
  return true;
}
const near = (r: Rect, x: number, z: number, pad: number) => {
  const X = x - r.cx, Z = z - r.cz;
  return Math.abs(X * r.ux + Z * r.uz) < r.hu + pad && Math.abs(X * r.vx + Z * r.vz) < r.hv + pad;
};

type Cand = { cost: number; p: Placed; rect: Rect; path: Rect };

export function layoutCity(items: LayoutItem[], plazas: Pt[], roads: { p: Pt[]; half: number }[], bound: number): LayoutResult {
  const pts: { x: number; z: number; r: number }[] = [];
  for (const r of roads) for (let i = 0; i < r.p.length; i += r.p.length > 300 ? 4 : 1) pts.push({ x: r.p[i].x, z: r.p[i].z, r: r.half });

  const candidates = (it: LayoutItem, k: number, reach: number): Cand[] => {
    const c = plazas[it.stage], out: Cand[] = [];
    if (!c) return out;
    const front = it.foot.z1 * k;
    const around = pts.filter((q) => (q.x - c.x) ** 2 + (q.z - c.z) ** 2 < (reach + 50) ** 2); // faqat shu mavze yaqinidagi yo'llar
    for (let R = PLAZA_R + 3.4 + front; R < reach + front + PLAZA_R; R += 1.5)
      for (let i = 0; i < 90; i++) {
        const a = (i / 90) * Math.PI * 2, sx = Math.sin(a), sz = Math.cos(a);
        const x = c.x + sx * R, z = c.z + sz * R;
        const rect = rectOf(it.foot, x, z, -sx, -sz, k);
        const ex = rect.hu * Math.abs(rect.ux) + rect.hv * Math.abs(rect.vx), ez = rect.hu * Math.abs(rect.uz) + rect.hv * Math.abs(rect.vz);
        if (Math.abs(rect.cx) + ex > bound || Math.abs(rect.cz) + ez > bound) continue;
        if (around.some((q) => near(rect, q.x, q.z, q.r + 0.5))) continue;
        if (plazas.some((q) => near(rect, q.x, q.z, 10.4))) continue;
        // maydoncha chetidan eshikkacha yo'lak
        const d0 = PLAZA_R, d1 = R - front, mid = (d0 + d1) / 2;
        const path: Rect = { cx: c.x + sx * mid, cz: c.z + sz * mid, ux: sz, uz: -sx, vx: sx, vz: sz, hu: PATH_W, hv: Math.max(0.1, (d1 - d0) / 2) };
        const cross = around.filter((q) => (q.x - c.x) ** 2 + (q.z - c.z) ** 2 > 200 && near(path, q.x, q.z, q.r - 1)).length;
        if (cross > 3 || d1 - d0 > reach) continue; // yo'lak qisqa bo'lsin va yo'l bo'ylab cho'zilmasin
        out.push({ cost: d1 - d0 + cross * 9, p: { id: it.id, x, z, dx: -sx, dz: -sz }, rect, path });
      }
    return out.sort((p, q) => p.cost - q.cost);
  };

  const R = rng(4242);
  const area = (f: Foot) => (f.x1 - f.x0) * (f.z1 - f.z0);
  // avval maydoncha yaqinidan joy qidiramiz; sig'masa — uzoqroqdan, undan keyin binolar kichrayadi
  const steps: [number, number][] = [];
  for (let k = 0.84; k > 0.7; k -= 0.04) steps.push([k, 26]);
  for (let k = 0.76; k > 0.3; k -= 0.06) steps.push([k, 60]);
  for (const [k, reach] of steps) {
    const all = items.map((it) => ({ it, c: candidates(it, k, reach) }));
    if (all.some((x) => !x.c.length && plazas[x.it.stage])) continue;
    let best: { cost: number; got: Cand[] } | null = null;
    for (let tr = 0; tr < 16; tr++) {
      const order = all.map((x) => ({ x, w: area(x.it.foot) * (tr ? 0.4 + R() * 1.2 : 1) })).sort((a, b) => b.w - a.w);
      const got: Cand[] = [];
      let cost = 0;
      for (const { x } of order) {
        const c = x.c.find((q) => got.every((o) => !hit(q.rect, o.rect, GAP) && !hit(q.rect, o.path, 0.6) && !hit(q.path, o.rect, 0.6)));
        if (!c) {
          cost = Infinity;
          break;
        }
        got.push(c);
        cost += c.cost * c.cost;
        if (best && cost >= best.cost) break;
      }
      if (cost < (best?.cost ?? Infinity)) best = { cost, got };
    }
    if (best) return { scale: k, cost: best.cost, placed: best.got.map((c) => c.p) };
  }
  return { scale: 0.45, cost: Infinity, placed: [] };
}
