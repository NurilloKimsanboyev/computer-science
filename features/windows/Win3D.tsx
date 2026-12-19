"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { H, keyHint, SCENES, W, type ScreenStep } from "./winScreens";

/* =====================================================================
   Win3D — Windows darslari uchun interaktiv 3D noutbuk.
   Ekranda darsning har bir qadami jonli ko'rsatiladi, klaviaturada shu qadamda
   bosiladigan tugmalar yonadi (Win + I, Ctrl + Shift + Esc…), quvvat tugmasi
   kerak bo'lganda yonib turadi. Printer darsida yonida 3D printer bor.
   Sudrash — aylantirish, g'ildirak/qisish — yaqinlashtirish.
   ===================================================================== */

const SW = 960, SH = 600; // ekran teksturasi (1280×800 koordinatada chizilib 0.75 ga kichraytiriladi)

type K = [string, number];
const ROWS: K[][] = [
  [["Esc", 1], ["F1", 1], ["F2", 1], ["F3", 1], ["F4", 1], ["F5", 1], ["F6", 1], ["F7", 1], ["F8", 1], ["F9", 1], ["F10", 1], ["F11", 1], ["F12", 1], ["Power", 2]],
  [["`", 1], ["1", 1], ["2", 1], ["3", 1], ["4", 1], ["5", 1], ["6", 1], ["7", 1], ["8", 1], ["9", 1], ["0", 1], ["-", 1], ["=", 1], ["⌫", 2]],
  [["Tab", 1.5], ["Q", 1], ["W", 1], ["E", 1], ["R", 1], ["T", 1], ["Y", 1], ["U", 1], ["I", 1], ["O", 1], ["P", 1], ["[", 1], ["]", 1], ["\\", 1.5]],
  [["Caps", 1.75], ["A", 1], ["S", 1], ["D", 1], ["F", 1], ["G", 1], ["H", 1], ["J", 1], ["K", 1], ["L", 1], [";", 1], ["'", 1], ["Enter", 2.25]],
  [["Shift", 2.25], ["Z", 1], ["X", 1], ["C", 1], ["V", 1], ["B", 1], ["N", 1], ["M", 1], [",", 1], [".", 1], ["/", 1], ["Shift ", 2.75]],
  [["Ctrl", 1.25], ["Fn", 1], ["Win", 1.25], ["Alt", 1.25], ["", 5], ["Alt ", 1.25], ["Ctrl ", 1.25], ["←", 0.92], ["↑↓", 0.92], ["→", 0.91]],
];

function keyTex(label: string, wide: number) {
  const c = document.createElement("canvas");
  c.width = Math.round(64 * Math.min(3, wide));
  c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#1f2937";
  g.fillRect(0, 0, c.width, c.height);
  const l = label.trim();
  if (l === "Win") {
    g.fillStyle = "#e5e7eb";
    const x = c.width / 2, y = 32, q = 9;
    g.fillRect(x - q - 1, y - q - 1, q, q);
    g.fillRect(x + 1, y - q - 1, q, q);
    g.fillRect(x - q - 1, y + 1, q, q);
    g.fillRect(x + 1, y + 1, q, q);
  } else if (l === "Power") {
    g.strokeStyle = "#e5e7eb";
    g.lineWidth = 4;
    g.beginPath();
    g.arc(c.width / 2, 34, 13, -Math.PI * 0.3, Math.PI * 1.3);
    g.moveTo(c.width / 2, 16);
    g.lineTo(c.width / 2, 32);
    g.stroke();
  } else if (l) {
    g.fillStyle = "#e5e7eb";
    g.font = `600 ${l.length > 2 ? 20 : 26}px system-ui, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(l, c.width / 2, 33);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Yumaloq burchakli yassi plita (XZ tekisligida, qalinligi +Y bo'yicha) */
function slab(w: number, d: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3, curveSegments: 10 });
  geo.rotateX(-Math.PI / 2); // endi qalinlik +Y bo'yicha
  return geo;
}

/** Klaviatura birikmasidagi nom → klaviatura tugmasi nomi */
const KEY_ALIAS: Record<string, string[]> = { Ctrl: ["Ctrl"], Shift: ["Shift"], Alt: ["Alt"], Win: ["Win"], Enter: ["Enter"], Esc: ["Esc"], Tab: ["Tab"], "←": ["←"], "→": ["→"] };

export default function Win3D({ slug, steps }: { slug: string; steps: string[] }) {
  const scenes: ScreenStep[] = SCENES[slug] ?? [];
  const n = Math.min(steps.length, scenes.length);
  const wrapRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const flatRef = useRef<HTMLCanvasElement>(null);
  const [ok, setOk] = useState(true);
  const [step, setStep] = useState(0);
  const [play, setPlay] = useState(true);
  const live = useRef({ step: 0, since: 0 });

  // qadam almashganda ekran animatsiyasi boshidan boshlanadi
  useEffect(() => {
    live.current.step = step;
    live.current.since = performance.now();
  }, [step]);
  // avtomatik o'tish (qo'lda almashtirilsa taymer qaytadan sanaydi)
  useEffect(() => {
    if (!play || n < 2) return;
    const id = setTimeout(() => setStep((s) => (s + 1) % n), 8000);
    return () => clearTimeout(id);
  }, [play, n, step]);

  /** Joriy qadam ekranini canvasga chizadi */
  const paint = (g: CanvasRenderingContext2D) => {
    const st = scenes[live.current.step];
    if (!st) return;
    const t = (performance.now() - live.current.since) / 1000;
    g.setTransform(SW / W, 0, 0, SH / H, 0, 0);
    g.clearRect(0, 0, W, H);
    try {
      st.draw(g, t);
      if (st.keys?.length) keyHint(g, st.keys, t);
    } catch (e) {
      console.warn("[win3d] ekran chizilmadi", e);
    }
  };

  useEffect(() => {
    const cv = cvRef.current, wrap = wrapRef.current;
    if (!cv || !wrap || !n) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setOk(false);
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 400);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 0.5));
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(8, 14, 12);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x93c5fd, 0.9);
    rim.position.set(-10, 6, -8);
    scene.add(rim);

    // soya
    const sh = document.createElement("canvas");
    sh.width = sh.height = 128;
    const sx = sh.getContext("2d")!;
    const gr = sx.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, "rgba(15,23,42,.45)");
    gr.addColorStop(1, "rgba(15,23,42,0)");
    sx.fillStyle = gr;
    sx.fillRect(0, 0, 128, 128);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(30, 22), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.06;
    scene.add(shadow);

    const alu = new THREE.MeshStandardMaterial({ color: 0xc7ccd4, metalness: 0.75, roughness: 0.32 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.2, roughness: 0.6 });
    const root = new THREE.Group();
    scene.add(root);

    // korpus
    const BW = 12, BD = 8.2, BH = 0.42;
    const base = new THREE.Mesh(slab(BW, BD, BH, 0.5), alu);
    root.add(base);
    const well = new THREE.Mesh(new THREE.BoxGeometry(10.7, 0.02, 4.55), dark);
    well.position.set(0, BH + 0.035, -1.05);
    root.add(well);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.02, 2.5), new THREE.MeshStandardMaterial({ color: 0xb6bcc6, metalness: 0.6, roughness: 0.25 }));
    pad.position.set(0, BH + 0.035, 2.55);
    root.add(pad);

    // klaviatura
    const U = 0.71, KG = 0.09;
    const keys = new Map<string, THREE.Mesh[]>();
    const keyMeshes: THREE.Mesh[] = [];
    const side = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.7 });
    ROWS.forEach((row, ri) => {
      const total = row.reduce((s, [, w]) => s + w, 0);
      let x = -(total * U) / 2;
      const depth = ri === 0 ? 0.42 : U - KG;
      const z = -3.05 + (ri === 0 ? 0 : 0.2 + (ri - 0.5) * U);
      for (const [label, w] of row) {
        const kw = w * U - KG;
        const top = new THREE.MeshStandardMaterial({ map: keyTex(label, w), roughness: 0.55, emissive: new THREE.Color(0x000000) });
        const m = new THREE.Mesh(new THREE.BoxGeometry(kw, 0.12, depth), [side, side, top, side, side, side]);
        m.position.set(x + (w * U) / 2, BH + 0.1, z);
        m.userData.y0 = m.position.y;
        m.userData.top = top;
        root.add(m);
        keyMeshes.push(m);
        const nm = label.trim();
        keys.set(nm, [...(keys.get(nm) ?? []), m]);
        x += w * U;
      }
    });

    // qopqoq va ekran
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, BH, -BD / 2 + 0.15);
    root.add(lidPivot);
    const LH = 7.8, LT = 0.26;
    const lid = new THREE.Mesh(slab(BW, LH, LT, 0.5), alu);
    lid.geometry.rotateX(Math.PI / 2); // tik turadi: oldi +Z tomonda
    lid.position.y = LH / 2;
    lidPivot.add(lid);
    const bezel = new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.35, LH - 0.35), new THREE.MeshStandardMaterial({ color: 0x0b0f17, roughness: 0.25, metalness: 0.1 }));
    bezel.position.set(0, LH / 2, LT + 0.05);
    lidPivot.add(bezel);
    const screenCanvas = document.createElement("canvas");
    screenCanvas.width = SW;
    screenCanvas.height = SH;
    const sg = screenCanvas.getContext("2d")!;
    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = 8;
    const SWd = BW - 0.9;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(SWd, SWd / 1.6), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
    screen.position.set(0, LH / 2 + 0.12, LT + 0.06);
    lidPivot.add(screen);
    const cam = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), new THREE.MeshBasicMaterial({ color: 0x334155 }));
    cam.position.set(0, LH - 0.2, LT + 0.061);
    lidPivot.add(cam);

    // printer (faqat printer darsida)
    let paper: THREE.Mesh | null = null, scanLid: THREE.Group | null = null, printer: THREE.Group | null = null;
    if (slug === "printer") {
      printer = new THREE.Group();
      printer.position.set(11.5, 0, 0.5);
      printer.rotation.y = -0.35;
      root.add(printer);
      const body = new THREE.Mesh(slab(6.4, 5, 2.6, 0.35), new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.45, metalness: 0.05 }));
      printer.add(body);
      const slot = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.25, 0.1), dark);
      slot.position.set(0, 1.2, 2.53);
      printer.add(slot);
      const tray = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.08, 1.6), new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.5 }));
      tray.position.set(0, 0.55, 3.2);
      printer.add(tray);
      paper = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.02, 2.4), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }));
      paper.position.set(0, 1.2, 1.4);
      printer.add(paper);
      scanLid = new THREE.Group();
      scanLid.position.set(0, 2.68, -2.5);
      printer.add(scanLid);
      const lidM = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.18, 4.9), new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.4 }));
      lidM.position.set(0, 0.09, 2.45);
      scanLid.add(lidM);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.01, 4.2), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.05, metalness: 0.3 }));
      glass.position.set(0, 2.66, 0);
      printer.add(glass);
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
      led.position.set(2.6, 2.2, 2.52);
      printer.add(led);
    }

    // kamera: orbit
    const target = new THREE.Vector3(printer ? 4.6 : 1.1, 2.9, 0);
    const view = { theta: 0.38, phi: 1.12, radius: printer ? 29 : 22 };
    const goal = { ...view };
    let auto = !reduce;
    let fit = 1;
    const resize = () => {
      const w = wrap.clientWidth, h = Math.max(300, Math.round(Math.min(480, w * 0.66)));
      renderer.setSize(w, h, false);
      cv.style.width = w + "px";
      cv.style.height = h + "px";
      camera.aspect = w / h;
      fit = Math.min(1.8, Math.max(1, 1.5 / camera.aspect));
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const ptrs = new Map<number, { x: number; y: number }>();
    let pinch = 0, idleAt = 0;
    const down = (e: PointerEvent) => {
      cv.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      auto = false;
    };
    const move = (e: PointerEvent) => {
      const p = ptrs.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      if (ptrs.size === 1) {
        goal.theta -= dx * 0.008;
        goal.phi = THREE.MathUtils.clamp(goal.phi - dy * 0.006, 0.35, 1.5);
      } else if (ptrs.size === 2) {
        const pts = [...ptrs.values()];
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (pinch) goal.radius = THREE.MathUtils.clamp(goal.radius * (pinch / d), view.radius * 0.45, view.radius * 1.6);
        pinch = d;
      }
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    };
    const up = (e: PointerEvent) => {
      ptrs.delete(e.pointerId);
      pinch = 0;
      idleAt = performance.now();
    };
    // oddiy g'ildirak sahifani aylantiradi; Ctrl + g'ildirak (yoki trackpad'da chimchilash) — yaqinlashtirish
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      goal.radius = THREE.MathUtils.clamp(goal.radius * (1 + Math.sign(e.deltaY) * 0.08), view.radius * 0.45, view.radius * 1.6);
      auto = false;
      idleAt = performance.now();
    };
    const dbl = () => {
      goal.theta = view.theta;
      goal.phi = view.phi;
      goal.radius = view.radius;
    };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", wheel, { passive: false });
    cv.addEventListener("dblclick", dbl);

    let visible = true;
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting), { threshold: 0.05 });
    io.observe(wrap);

    const clock = new THREE.Clock();
    const t0 = performance.now();
    let raf = 0, lastPaint = 0;
    const blue = new THREE.Color(0x3b82f6), amber = new THREE.Color(0xf59e0b), black = new THREE.Color(0);
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, clock.getDelta());
      const now = performance.now();
      const T = (now - t0) / 1000;
      const st = scenes[live.current.step];
      const ts = (now - live.current.since) / 1000;

      // qopqoq ochilishi (boshida yopiq turadi)
      const open = reduce ? 1 : THREE.MathUtils.smoothstep(T, 0.2, 1.6);
      lidPivot.rotation.x = THREE.MathUtils.lerp(Math.PI / 2 - 0.02, -0.26, open);

      // ekran ~30 fps
      if (now - lastPaint > 33) {
        lastPaint = now;
        if (open < 0.3) {
          sg.setTransform(1, 0, 0, 1, 0, 0);
          sg.fillStyle = "#000";
          sg.fillRect(0, 0, SW, SH);
        } else paint(sg);
        screenTex.needsUpdate = true;
      }

      // tugmalar: shu qadamdagi birikma yonadi va bosiladi
      const want = new Set<string>();
      for (const k of st?.keys ?? []) (KEY_ALIAS[k] ?? [k]).forEach((x) => want.add(x));
      if (st?.power) want.add("Power");
      const press = Math.floor(ts * 1.25) % 2 === 0;
      for (const m of keyMeshes) {
        const top = m.userData.top as THREE.MeshStandardMaterial;
        top.emissive.copy(black);
        top.emissiveIntensity = 0;
        m.position.y = m.userData.y0;
      }
      want.forEach((nm) =>
        (keys.get(nm) ?? []).forEach((m) => {
          const top = m.userData.top as THREE.MeshStandardMaterial;
          top.emissive.copy(nm === "Power" ? amber : blue);
          top.emissiveIntensity = 0.55 + 0.45 * Math.sin(ts * 6);
          if (press) m.position.y = m.userData.y0 - 0.05;
        }),
      );

      // printer: qog'oz chiqadi / skaner qopqog'i ochiladi
      if (paper && scanLid) {
        if (st?.print) {
          const k = (ts % 3) / 3;
          paper.position.z = 1.4 + 2.2 * THREE.MathUtils.smoothstep(k, 0.1, 0.8);
          paper.position.y = 1.2 - 0.5 * THREE.MathUtils.smoothstep(k, 0.6, 0.85);
          paper.visible = true;
        } else paper.visible = false;
        const lidGoal = st?.scan ? -1.0 : 0;
        scanLid.rotation.x += (lidGoal - scanLid.rotation.x) * Math.min(1, dt * 4);
      }

      // kamera
      if (!auto && !ptrs.size && idleAt && now - idleAt > 6000 && !reduce) auto = true;
      const sway = auto ? Math.sin(T * 0.35) * 0.22 : 0;
      view.theta += (goal.theta + sway - view.theta) * Math.min(1, dt * 5);
      view.phi += (goal.phi - view.phi) * Math.min(1, dt * 5);
      view.radius += (goal.radius - view.radius) * Math.min(1, dt * 5);
      const r = view.radius * fit;
      camera.position.set(
        target.x + r * Math.sin(view.phi) * Math.sin(view.theta),
        target.y + r * Math.cos(view.phi),
        target.z + r * Math.sin(view.phi) * Math.cos(view.theta),
      );
      camera.lookAt(target);
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
      cv.removeEventListener("wheel", wheel);
      cv.removeEventListener("dblclick", dbl);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        mats.forEach((mt) => {
          (mt as THREE.MeshStandardMaterial).map?.dispose();
          mt.dispose();
        });
      });
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, n]);

  // WebGL bo'lmasa — ekranning o'zi tekis ko'rinishda
  useEffect(() => {
    if (ok) return;
    const c = flatRef.current;
    const g = c?.getContext("2d");
    if (!g) return;
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      paint(g);
    };
    loop();
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ok]);

  if (!n) return null;
  const go = (d: number) => setStep((s) => (s + d + n) % n);
  return (
    <div className="w3d">
      <div className="w3d-stage" ref={wrapRef}>
        {ok ? (
          <canvas ref={cvRef} className="w3d-cv" role="img" aria-label="Noutbukning 3D modeli: ekranda dars qadami ko'rsatilmoqda" />
        ) : (
          <canvas ref={flatRef} className="w3d-flat" width={SW} height={SH} role="img" aria-label="Dars qadami ekrani" />
        )}
        {ok && <span className="w3d-hint">↻ sudrab aylantiring · Ctrl + g'ildirak — yaqinlashtirish</span>}
      </div>
      <div className="w3d-cap" aria-live="polite">
        <span className="w3d-n">{step + 1}</span>
        <p>{steps[step]}</p>
      </div>
      <div className="w3d-ctl">
        <button type="button" className="iconbtn" onClick={() => go(-1)} aria-label="Oldingi qadam">‹</button>
        <div className="w3d-dots">
          {Array.from({ length: n }, (_, i) => (
            <button key={i} type="button" className={i === step ? "on" : undefined} onClick={() => setStep(i)} aria-label={`${i + 1}-qadam`} />
          ))}
        </div>
        <button type="button" className="iconbtn" onClick={() => go(1)} aria-label="Keyingi qadam">›</button>
        <button type="button" className="iconbtn" onClick={() => setPlay((p) => !p)} aria-label={play ? "To'xtatish" : "Avtomatik ko'rsatish"} title={play ? "To'xtatish" : "Avtomatik"}>
          {play ? "❚❚" : "▶"}
        </button>
      </div>
    </div>
  );
}
