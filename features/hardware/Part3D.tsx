"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MODELS, type Model } from "@/lib/sim/parts3d";

/* =====================================================================
   Part3D — kompyuter qismining interaktiv 3D modeli:
   aylantirish/yaqinlashtirish, «Ajratish», qismni bosib izoh, «Ishlash jarayoni».
   ===================================================================== */

type Info = { name: string; desc: string };
type Live = { wraps: THREE.Group[]; dir: THREE.Vector3; meshes: THREE.Mesh[]; name: string; desc: string; href?: string };

export default function Part3D({ slug, parts = [], title, head }: { slug: string; parts?: Info[]; title?: string; head?: ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const [ok, setOk] = useState(true);
  const [explode, setExplode] = useState(false);
  const [run, setRun] = useState(false);
  const [sel, setSel] = useState<number | null>(null);
  const [names, setNames] = useState<{ name: string; desc: string; href?: string }[]>([]);
  const [steps, setSteps] = useState<{ title: string; text: string }[]>([]);
  const [step, setStep] = useState(0);
  const modelRef = useRef<Model | null>(null);
  const [story, setStory] = useState<string[]>([]);
  const [si, setSi] = useState(0);
  const state = useRef({ explode: 0, explodeT: 0, run: false, sel: -1, auto: true, hover: -1 });
  // parts har renderda yangi massiv bo'lishi mumkin — effekt faqat mazmuni o'zgarganda qayta ishlasin
  const partsRef = useRef(parts);
  partsRef.current = parts;
  const partsKey = parts.map((p) => p.name + "\u0001" + p.desc).join("\u0002");

  useEffect(() => { state.current.explodeT = explode ? 1 : 0; }, [explode]);
  useEffect(() => { state.current.run = run; }, [run]);
  useEffect(() => { state.current.sel = sel ?? -1; }, [sel]);
  // hikoya matni ishlash jarayonida almashib turadi
  useEffect(() => { modelRef.current?.setStep?.(step); }, [step]);
  // qadamli rejim: avtomatik o'tish
  useEffect(() => {
    if (!run || !steps.length) return;
    const t = setInterval(() => setStep((x) => (x + 1) % steps.length), 4500);
    return () => clearInterval(t);
  }, [run, steps.length]);
  useEffect(() => {
    if (!run || !story.length) return;
    const t = setInterval(() => setSi((x) => (x + 1) % story.length), 3600);
    return () => clearInterval(t);
  }, [run, story.length]);

  useEffect(() => {
    const cv = canvasRef.current, wrap = wrapRef.current;
    const make = MODELS[slug];
    if (!cv || !wrap || !make) return;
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
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 400);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.7);
    key.position.set(8, 14, 10);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x93c5fd, 1.1);
    rim.position.set(-10, 6, -8);
    scene.add(rim);
    // yumshoq soya
    const sh = document.createElement("canvas"); sh.width = sh.height = 128;
    const sx = sh.getContext("2d")!;
    const gr = sx.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, "rgba(15,23,42,.45)"); gr.addColorStop(1, "rgba(15,23,42,0)");
    sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.3;
    scene.add(shadow);

    const model: Model = make();
    modelRef.current = model;
    model.setStep?.(0);
    scene.add(model.root);
    // materiallarni nusxalaymiz — tanlash yoritilishi boshqa modellarga ta'sir qilmasin
    model.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && !(m as unknown as THREE.InstancedMesh).isInstancedMesh) {
        m.material = (m.material as THREE.Material).clone();
        const mm = m.material as THREE.MeshStandardMaterial;
        if (mm.emissive) m.userData.baseEm = { c: mm.emissive.clone(), i: mm.emissiveIntensity };
      }
    });
    // har bir qismni o'ram guruhga joylaymiz: ajratish o'ramni suradi, animatsiya esa obyektning o'zini
    const live: Live[] = model.parts.map((p) => {
      const objs = Array.isArray(p.obj) ? p.obj : [p.obj];
      const wraps = objs.map((o) => {
        const w = new THREE.Group();
        const parent = o.parent ?? model.root;
        parent.add(w);
        w.add(o);
        return w;
      });
      const meshes: THREE.Mesh[] = [];
      objs.forEach((o) => o.traverse((x) => { if ((x as THREE.Mesh).isMesh) meshes.push(x as THREE.Mesh); }));
      const info = partsRef.current.find((q) => q.name === p.name);
      return { wraps, dir: new THREE.Vector3(...p.dir), meshes, name: p.name, desc: info?.desc ?? p.desc ?? "", href: p.href };
    });
    setNames(live.map((l) => ({ name: l.name, desc: l.desc, href: l.href })));
    setStory(model.story);
    setSteps(model.steps ?? []);

    const v = model.view ?? { radius: 16, phi: 1, theta: 0.6, y: 0 };
    const cam = { theta: v.theta, phi: v.phi, radius: v.radius, ty: v.y ?? 0, tx: v.x ?? 0 };
    if (model.autoRotate === false) state.current.auto = false;
    const goal = { ...cam };

    let fit = 1;
    const resize = () => {
      const w = wrap.clientWidth, h = Math.max(320, Math.round(Math.min(520, w * 0.62)));
      renderer.setSize(w, h, false);
      cv.style.width = w + "px"; cv.style.height = h + "px";
      camera.aspect = w / h;
      // tor (telefon) ekranda butun sahna sig'ishi uchun kamera uzoqlashadi
      fit = Math.min(1.9, Math.max(1, 1.6 / camera.aspect));
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // boshqaruv: sudrash — aylantirish, g'ildirak/qisish — yaqinlashtirish, bosish — tanlash
    const ptrs = new Map<number, { x: number; y: number }>();
    let moved = 0, pinch = 0, idleAt = 0;
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pick = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObjects(live.flatMap((l) => l.meshes), false);
      if (!hits.length) return -1;
      return live.findIndex((l) => l.meshes.includes(hits[0].object as THREE.Mesh));
    };
    const down = (e: PointerEvent) => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; state.current.auto = false; };
    const move = (e: PointerEvent) => {
      const p = ptrs.get(e.pointerId);
      if (!p) {
        if (e.pointerType === "mouse") { const h = pick(e); state.current.hover = h; cv.style.cursor = h >= 0 ? "pointer" : "grab"; }
        return;
      }
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      moved += Math.abs(dx) + Math.abs(dy);
      if (ptrs.size === 1) {
        goal.theta -= dx * 0.008;
        goal.phi = THREE.MathUtils.clamp(goal.phi - dy * 0.006, 0.15, 1.5);
      } else if (ptrs.size === 2) {
        const pts = [...ptrs.values()];
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (pinch) goal.radius = THREE.MathUtils.clamp(goal.radius * (pinch / d), v.radius * 0.45, v.radius * 1.8);
        pinch = d;
      }
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    };
    const up = (e: PointerEvent) => {
      ptrs.delete(e.pointerId);
      pinch = 0;
      idleAt = performance.now();
      if (moved < 6) { const h = pick(e); setSel((s) => (h < 0 ? null : s === h ? null : h)); }
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      goal.radius = THREE.MathUtils.clamp(goal.radius * (1 + Math.sign(e.deltaY) * 0.1), v.radius * 0.45, v.radius * 1.8);
      state.current.auto = false; idleAt = performance.now();
    };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", wheel, { passive: false });

    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.05 });
    io.observe(wrap);

    const clock = new THREE.Clock();
    let t = 0, raf = 0;
    const tmp = new THREE.Vector3();
    const box3 = new THREE.Box3();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) { clock.getDelta(); return; }
      const dt = Math.min(0.05, clock.getDelta());
      const s = state.current;
      t += dt;
      // ajratish — silliq
      s.explode += (s.explodeT - s.explode) * Math.min(1, dt * (reduce ? 30 : 5));
      const e = s.explode;
      live.forEach((l) => l.wraps.forEach((w) => w.position.copy(l.dir).multiplyScalar(e)));
      // tanlangan / ustiga kelgan qism yoritiladi
      live.forEach((l, i) => {
        const on = i === s.sel, hov = i === s.hover && s.sel < 0;
        l.meshes.forEach((m) => {
          const mm = m.material as THREE.MeshStandardMaterial;
          const b = m.userData.baseEm as { c: THREE.Color; i: number } | undefined;
          if (!mm.emissive || !b) return;
          if (on || hov) {
            mm.emissive.setHex(0x3b82f6);
            mm.emissiveIntensity = on ? 0.55 + Math.sin(t * 5) * 0.25 : 0.35;
            m.userData.hl = true;
          } else if (m.userData.hl) {
            // yoritish olib tashlanadi; animatsiya boshqaradigan intensivlik keyingi tick'da o'zi yangilanadi
            mm.emissive.copy(b.c);
            mm.emissiveIntensity = b.i;
            m.userData.hl = false;
          }
        });
      });
      model.tick?.(t, dt, s.run || false);
      // kamera
      if (s.auto && !reduce && performance.now() - idleAt > 2500) goal.theta += dt * 0.18;
      if (!s.auto && model.autoRotate !== false && performance.now() - idleAt > 6000 && ptrs.size === 0) s.auto = true;
      cam.theta += (goal.theta - cam.theta) * Math.min(1, dt * 8);
      cam.phi += (goal.phi - cam.phi) * Math.min(1, dt * 8);
      cam.radius += (goal.radius - cam.radius) * Math.min(1, dt * 8);
      const R = cam.radius * fit;
      camera.position.set(cam.tx + R * Math.sin(cam.phi) * Math.sin(cam.theta), cam.ty + R * Math.cos(cam.phi), R * Math.sin(cam.phi) * Math.cos(cam.theta));
      camera.lookAt(cam.tx, cam.ty, 0);
      renderer.render(scene, camera);
      // HTML yorliqlar: ajratilganda yoki tanlanganda
      const lab = labelsRef.current;
      if (lab) {
        const W = cv.clientWidth, H = cv.clientHeight;
        live.forEach((l, i) => {
          const el = lab.children[i] as HTMLElement | undefined;
          if (!el) return;
          const show = (model.labelIdx ? model.labelIdx().includes(i) : model.labelsAlways) || e > 0.6 || i === s.sel || i === s.hover;
          if (!show) { el.style.opacity = "0"; el.style.pointerEvents = "none"; return; }
          box3.makeEmpty();
          l.wraps.forEach((w) => box3.expandByObject(w));
          box3.getCenter(tmp);
          tmp.y = box3.max.y + 0.3;
          tmp.project(camera);
          el.style.opacity = tmp.z < 1 ? "1" : "0";
          el.style.pointerEvents = "auto";
          el.style.transform = `translate(-50%, -100%) translate(${((tmp.x + 1) / 2) * W}px, ${((1 - tmp.y) / 2) * H}px)`;
        });
      }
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
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => { (x as THREE.MeshBasicMaterial).map?.dispose(); x.dispose(); });
      });
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [slug, partsKey]);

  if (!ok) return <div className="note">3D ko&apos;rinish bu qurilmada ishlamadi (WebGL o&apos;chiq). Pastdagi rasm va sxemalardan foydalaning.</div>;

  const cur = sel !== null ? names[sel] : null;
  return (
    <div className="p3d">
      <div className="p3d-head">
        <span className="xl-badge lab">🧊 3D model</span>
        <b>{title ?? "Aylantiring, yaqinlashtiring va qismlarni bosing"}</b>
        {head}
        <span style={{ flex: 1 }} />
        {!steps.length && <button type="button" className={`btn${explode ? " pri" : ""}`} onClick={() => setExplode((x) => !x)} aria-pressed={explode}>💥 {explode ? "Yig'ish" : "Ajratish"}</button>}
        <button type="button" className={`btn${run ? " pri" : ""}`} onClick={() => { setRun((x) => !x); setSi(0); }} aria-pressed={run}>{run ? "⏸ To'xtatish" : steps.length ? "▶ Avtomatik" : "▶ Ishlash jarayoni"}</button>
      </div>
      <div className="p3d-stage" ref={wrapRef}>
        <canvas ref={canvasRef} className="p3d-canvas" aria-label="Qismning 3D modeli: sichqoncha bilan aylantiring" />
        <div className="p3d-labels" ref={labelsRef} aria-hidden={!explode}>
          {names.map((n, i) => (
            <button type="button" key={n.name} className={`p3d-lbl${sel === i ? " on" : ""}`} onClick={() => setSel(sel === i ? null : i)}>{n.name}</button>
          ))}
        </div>
        <div className="p3d-hint" aria-hidden>🖱 sudrang — aylantirish · g&apos;ildirak — yaqinlashtirish · bosing — qism haqida</div>
        {run && story.length > 0 && <div className="p3d-story" key={si} aria-live="polite">{si + 1}/{story.length}. {story[si]}</div>}
        {steps.length > 0 && <div className="p3d-story" key={"s" + step} aria-live="polite"><b>{step + 1}/{steps.length}. {steps[step].title}</b> — {steps[step].text}</div>}
      </div>
      {steps.length > 0 && (
        <div className="p3d-steps" role="tablist" aria-label="Jarayon qadamlari">
          <button type="button" className="btn" onClick={() => setStep((step - 1 + steps.length) % steps.length)} aria-label="Oldingi qadam">◀</button>
          {steps.map((s, i) => (
            <button type="button" key={s.title} role="tab" aria-selected={i === step} className={`p3d-step${i === step ? " on" : ""}${i < step ? " done" : ""}`} onClick={() => { setStep(i); setRun(false); }}>{s.title}</button>
          ))}
          <button type="button" className="btn" onClick={() => setStep((step + 1) % steps.length)} aria-label="Keyingi qadam">▶</button>
        </div>
      )}
      <div className="p3d-chips">
        {names.map((n, i) => (
          <button type="button" key={n.name} className={`xl-chip${sel === i ? " on" : ""}`} onClick={() => setSel(sel === i ? null : i)}>{n.name}</button>
        ))}
      </div>
      {cur && (
        <div className="p3d-info" aria-live="polite">
          <b>{cur.name}</b>
          <p>{cur.desc}</p>
          {cur.href && <p><Link className="btn pri" href={cur.href}>Batafsil o&apos;rganish →</Link></p>}
          <div className="row">
            <button type="button" className="btn" onClick={() => setSel(((sel ?? 0) - 1 + names.length) % names.length)}>← Oldingi</button>
            <button type="button" className="btn" onClick={() => setSel(((sel ?? 0) + 1) % names.length)}>Keyingi →</button>
          </div>
        </div>
      )}
    </div>
  );
}
