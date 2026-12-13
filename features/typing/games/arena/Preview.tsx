"use client";
import { useEffect, useRef } from "react";
import type { Env, TypeGame } from "./core";
import { JumpGame } from "./jump";
import { MoleGame } from "./mole";
import { StrikeGame } from "./strike";

/* =====================================================================
   Kartadagi jonli namoyish: haqiqiy o'yin dvigateli "avtopilot" bilan
   o'ynaydi. Faqat ekranda ko'ringanda ishlaydi; sichqoncha ustiga
   kelganda tezlashadi, karta esa kursorga qarab biroz og'adi.
   ===================================================================== */

const MAKE = {
  jump: (e: Env) => new JumpGame(e),
  mole: (e: Env) => new MoleGame(e),
  strike: (e: Env) => new StrikeGame(e),
} as const;
export type PreviewId = keyof typeof MAKE;

const POOL = ["olma", "kitob", "salom", "tez", "daftar", "maktab", "qalam", "uy", "gul", "bola"];

export default function ArenaPreview({ id, hot }: { id: PreviewId; hot: boolean }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const hotRef = useRef(hot);
  hotRef.current = hot;

  useEffect(() => {
    const box = boxRef.current, cv = cvRef.current;
    const ctx = cv?.getContext("2d");
    if (!box || !cv || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const env: Env = { mode: "letters", diff: "easy", pool: POOL, sfx: () => {}, reduce: true, mini: true };
    let g: TypeGame = MAKE[id](env);
    let W = 360, H = 180, dpr = 1;
    const fit = () => {
      W = Math.max(200, box.clientWidth);
      H = Math.max(120, box.clientHeight);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      g.resize(W, H);
    };
    fit();
    const warm = () => { for (let i = 0; i < 150; i++) step(1 / 60); };
    let nextKey = 0.3;
    let clock = 0;
    const step = (dt: number) => {
      g.update(dt);
      nextKey -= dt;
      if (nextKey <= 0) {
        nextKey = 0.22 + Math.random() * 0.25;
        const k = g.demoKey();
        if (k) g.key(Math.random() < 0.03 ? "z" : k);
      }
      if (g.stats().over) { g = MAKE[id](env); g.resize(W, H); }
    };
    warm();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    let raf = 0;
    let visible = false;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const sp = hotRef.current ? 1.6 : 1;
      clock += dt * sp;
      step(dt * sp);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      g.draw(ctx, clock, "play");
      raf = visible ? requestAnimationFrame(frame) : 0;
    };
    const drawOnce = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.draw(ctx, clock, "play");
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && !reduce;
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
      if (reduce) drawOnce();
    });
    io.observe(box);
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); };
  }, [id]);

  return (
    <div ref={boxRef} className="ga ga-live" aria-hidden>
      <canvas ref={cvRef} />
    </div>
  );
}
