"use client";
import { useEffect } from "react";

/** Havola #id bilan kelganda o'sha bo'limni qisqa yoritib ko'rsatadi (masalan /yonalish#bosqich-2). */
export default function HashFocus() {
  useEffect(() => {
    let tries = 0;
    const run = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const el = id ? document.getElementById(id) : null;
      // bo'lim ma'lumot yuklangach chiziladigan bo'lsa — 3 soniyagacha kutib turamiz
      if (!el) { if (id && tries++ < 15) setTimeout(run, 200); return; }
      el.scrollIntoView({ block: "start", behavior: "smooth" });
      el.classList.remove("hash-hl");
      void el.offsetWidth;
      el.classList.add("hash-hl");
      setTimeout(() => el.classList.remove("hash-hl"), 2200);
    };
    const t = setTimeout(run, 120);
    window.addEventListener("hashchange", run);
    return () => { clearTimeout(t); window.removeEventListener("hashchange", run); };
  }, []);
  return null;
}
