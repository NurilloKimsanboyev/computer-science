"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Bosh sahifadagi 3D sahna: zarrachalar buluti mavzular shakliga (noutbuk, globus, neyron tarmoq, kod) aylanadi.
 * three.js faqat shu komponent ochilganda yuklanadi; "harakatni kamaytirish" yoqilgan bo'lsa sahna to'xtab turadi;
 * ekrandan chiqib ketganda kadrlar chizilmaydi. Foydalanuvchi uni o'chirib qo'yishi mumkin (localStorage).
 */
const SHAPES = [
  { id: "pc", label: "💻 Kompyuter" },
  { id: "net", label: "🌐 Internet" },
  { id: "ai", label: "🧠 Sun'iy intellekt" },
  { id: "code", label: "</> Dasturlash" },
] as const;
type ShapeId = (typeof SHAPES)[number]["id"];

const rnd = (() => {
  let s = 1234567;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
})();

function fill(n: number, gen: (i: number) => [number, number, number]): Float32Array {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const [x, y, z] = gen(i);
    a[i * 3] = x;
    a[i * 3 + 1] = y;
    a[i * 3 + 2] = z;
  }
  return a;
}
const jit = (v: number, k = 0.03) => v + (rnd() - 0.5) * k;

/** Noutbuk: qiya ekran (ramka + "kod qatorlari") va klaviatura qismi */
function laptop(n: number) {
  return fill(n, (i) => {
    const r = i / n;
    const tilt = -0.32;
    if (r < 0.22) {
      // ekran ramkasi
      const t = rnd() * 4;
      const side = Math.floor(t);
      const f = t - side;
      const [u, v] = side === 0 ? [f, 0] : side === 1 ? [1, f] : side === 2 ? [1 - f, 1] : [0, 1 - f];
      const x = (u - 0.5) * 2.6, y = v * 1.6;
      return [jit(x), jit(y * Math.cos(tilt)) + 0.05, jit(-y * Math.sin(tilt) - 0.2)];
    }
    if (r < 0.5) {
      // ekrandagi "kod qatorlari"
      const line = Math.floor(rnd() * 7);
      const len = 0.35 + ((line * 37) % 10) / 14;
      const x = -1.05 + (line % 3) * 0.15 + rnd() * len;
      const y = 1.35 - line * 0.17;
      return [jit(x, 0.01), jit(y * Math.cos(tilt), 0.01) + 0.05, jit(-y * Math.sin(tilt) - 0.2, 0.01)];
    }
    // klaviatura qismi (tekis plita, tugmalar to'ri)
    const gx = Math.floor(rnd() * 13), gz = Math.floor(rnd() * 5);
    const onKey = rnd() < 0.7;
    const x = onKey ? -1.2 + gx * 0.2 + rnd() * 0.12 : (rnd() - 0.5) * 2.7;
    const z = onKey ? -0.05 + gz * 0.2 + rnd() * 0.12 : rnd() * 1.4 - 0.1;
    return [jit(x, 0.02), jit(-0.02, 0.02), jit(z, 0.02)];
  });
}

/** Globus: meridian/parallellar va ulanish yoylari */
function globe(n: number) {
  return fill(n, (i) => {
    const r = i / n;
    const R = 1.35;
    if (r < 0.55) {
      const lat = (Math.floor(rnd() * 9) / 8 - 0.5) * Math.PI;
      const useLat = rnd() < 0.5;
      const a = rnd() * Math.PI * 2;
      const la = useLat ? lat : (rnd() - 0.5) * Math.PI;
      const lo = useLat ? a : Math.floor(rnd() * 12) * (Math.PI / 6);
      return [jit(R * Math.cos(la) * Math.cos(lo)), jit(R * Math.sin(la)) + 0.6, jit(R * Math.cos(la) * Math.sin(lo))];
    }
    // yoylar (ma'lumot oqimi)
    const k = Math.floor(rnd() * 6);
    const a1 = k * 1.1, a2 = a1 + 1.6 + (k % 3) * 0.4;
    const t = rnd();
    const lo = a1 + (a2 - a1) * t;
    const lift = 1 + Math.sin(t * Math.PI) * 0.35;
    const la = 0.3 * Math.sin(k + t * 2);
    return [R * lift * Math.cos(la) * Math.cos(lo), R * lift * Math.sin(la) + 0.6, R * lift * Math.cos(la) * Math.sin(lo)];
  });
}

/** Neyron tarmoq: 4 qatlam tugunlar va ular orasidagi bog'lanishlar */
function brain(n: number) {
  const layers = [4, 6, 6, 3];
  const nodes: [number, number, number][] = [];
  layers.forEach((c, li) => {
    for (let j = 0; j < c; j++) nodes.push([(li - 1.5) * 0.9, 0.6 + (j - (c - 1) / 2) * 0.42, Math.sin(j + li) * 0.25]);
  });
  const starts = layers.map((_, li) => layers.slice(0, li).reduce((a, b) => a + b, 0));
  return fill(n, (i) => {
    if (i / n < 0.4) {
      const p = nodes[Math.floor(rnd() * nodes.length)];
      const th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1), rr = 0.09;
      return [p[0] + rr * Math.sin(ph) * Math.cos(th), p[1] + rr * Math.sin(ph) * Math.sin(th), p[2] + rr * Math.cos(ph)];
    }
    const li = Math.floor(rnd() * (layers.length - 1));
    const a = nodes[starts[li] + Math.floor(rnd() * layers[li])];
    const b = nodes[starts[li + 1] + Math.floor(rnd() * layers[li + 1])];
    const t = rnd();
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  });
}

/** Kod: "{ }" qavslari va o'rtadagi kursor */
function code(n: number) {
  const brace = (t: number, dir: number): [number, number] => {
    // t: 0..1 yuqoridan pastga; dir: -1 chap, +1 o'ng
    const y = 1.5 - t * 1.9;
    const bump = Math.exp(-Math.pow((t - 0.5) / 0.06, 2)) * 0.28;
    const curl = (Math.exp(-Math.pow(t / 0.08, 2)) + Math.exp(-Math.pow((1 - t) / 0.08, 2))) * 0.18;
    return [dir * (0.95 + bump - curl), y];
  };
  return fill(n, (i) => {
    const r = i / n;
    if (r < 0.8) {
      const dir = r < 0.4 ? -1 : 1;
      const [x, y] = brace(rnd(), dir);
      return [jit(x, 0.06), jit(y, 0.03), jit(0, 0.18)];
    }
    // o'rtadagi miltillovchi kursor "_" va "/" belgisi
    const t = rnd();
    if (r < 0.9) return [jit(-0.25 + t * 0.5, 0.02), jit(0.0, 0.03), jit(0, 0.1)];
    return [jit(-0.12 + t * 0.24, 0.02), jit(0.25 + t * 0.7, 0.02), jit(0, 0.1)];
  });
}

const GEN: Record<ShapeId, (n: number) => Float32Array> = { pc: laptop, net: globe, ai: brain, code };

export default function Hero3D() {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ go: (s: ShapeId) => void } | null>(null);
  const on = true;
  const [cur, setCur] = useState<ShapeId>("pc");
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!on || !host.current) return;
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      const THREE = await import("three");
      if (disposed || !host.current) return;
      const el = host.current;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const small = window.innerWidth < 700;
      const N = small ? 1800 : 3200;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      } catch {
        setFailed(true);
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      el.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
      camera.position.set(0, 1.2, 6.2);
      camera.lookAt(0, 0.55, 0);

      const shapes = Object.fromEntries((Object.keys(GEN) as ShapeId[]).map((k) => [k, GEN[k](N)])) as Record<ShapeId, Float32Array>;
      // boshlang'ich holat: tasodifiy bulut — keyin noutbukka yig'iladi
      const cloud = fill(N, () => [(rnd() - 0.5) * 6, (rnd() - 0.2) * 4, (rnd() - 0.5) * 4]);
      const pos = new Float32Array(cloud);
      let from = cloud;
      let to = shapes.pc;
      let t0 = performance.now();
      const DUR = reduce ? 1 : 1600;

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const css = getComputedStyle(document.documentElement);
      // sahna foni doim qorong'i (CSS .h3d) — zarrachalar yorqin, ko'k-feruza-binafsha tuslarda
      const palette = [new THREE.Color(css.getPropertyValue("--brand").trim() || "#3b82f6"), new THREE.Color("#22d3ee"), new THREE.Color("#60a5fa"), new THREE.Color("#a78bfa"), new THREE.Color("#e0f2fe")];
      const weights = [0.34, 0.26, 0.2, 0.14, 0.06];
      const cols = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        let r = Math.random(), j = 0;
        while (j < weights.length - 1 && r > weights[j]) { r -= weights[j]; j++; }
        const c = palette[j].clone().offsetHSL(0, 0, 0.08);
        cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
      }
      geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
      const mat = new THREE.PointsMaterial({
        vertexColors: true,
        size: small ? 0.05 : 0.042,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const pts = new THREE.Points(geo, mat);
      scene.add(pts);

      // fondagi mayda "yulduzlar"
      const dust = new THREE.Points(
        new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(fill(small ? 150 : 300, () => [(rnd() - 0.5) * 12, (rnd() - 0.3) * 7, -2 - rnd() * 6]), 3)),
        new THREE.PointsMaterial({ color: new THREE.Color("#93c5fd"), size: 0.028, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }),
      );
      scene.add(dust);

      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      let mx = 0, my = 0;
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        my = ((e.clientY - r.top) / r.height - 0.5) * 2;
      };
      el.addEventListener("pointermove", onMove);

      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(el);

      const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
      api.current = {
        go: (s) => {
          from = new Float32Array(pos);
          to = shapes[s];
          t0 = performance.now();
        },
      };

      let raf = 0;
      let rot = 0;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (!visible || document.hidden) return;
        const k = ease(Math.min(1, (now - t0) / DUR));
        for (let i = 0; i < pos.length; i++) pos[i] = from[i] + (to[i] - from[i]) * k;
        // har bir zarracha biroz "nafas oladi"
        if (!reduce && k >= 1) {
          const tt = now / 1000;
          for (let i = 0; i < pos.length; i += 3) pos[i + 1] += Math.sin(tt * 1.6 + i) * 0.0009;
        }
        geo.attributes.position.needsUpdate = true;
        if (!reduce) rot += 0.0025;
        pts.rotation.y = rot + mx * 0.35;
        pts.rotation.x = my * 0.12;
        dust.rotation.y = rot * 0.3;
        renderer.render(scene, camera);
      };
      raf = requestAnimationFrame(frame);
      setReady(true);

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        el.removeEventListener("pointermove", onMove);
        geo.dispose();
        mat.dispose();
        dust.geometry.dispose();
        (dust.material as import("three").Material).dispose();
        renderer.dispose();
        renderer.domElement.remove();
        api.current = null;
      };
    })().catch(() => setFailed(true));
    return () => {
      disposed = true;
      cleanup();
      setReady(false);
    };
  }, [on]);

  // Shakllar o'zi almashib turadi (foydalanuvchi bosmaguncha)
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!on || !auto || !ready) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      setCur((c) => {
        const next = SHAPES[(SHAPES.findIndex((s) => s.id === c) + 1) % SHAPES.length].id;
        api.current?.go(next);
        return next;
      });
    }, 5200);
    return () => clearInterval(t);
  }, [on, auto, ready]);

  const pick = (s: ShapeId) => {
    setAuto(false);
    setCur(s);
    api.current?.go(s);
  };

  return (
    <div className="h3d">
      {on && !failed ? <div ref={host} className="h3d-canvas" aria-hidden /> : <div className="h3d-off" aria-hidden>🎓</div>}
      {on && !failed && (
        <div className="h3d-chips" role="group" aria-label="3D shakl">
          {SHAPES.map((s) => (
            <button key={s.id} type="button" className={`h3d-chip${cur === s.id ? " on" : ""}`} onClick={() => pick(s.id)}>{s.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}
