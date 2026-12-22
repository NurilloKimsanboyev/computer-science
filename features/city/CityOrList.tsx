"use client";
// Bosh sahifaning boshi: UniBilim shaharchasi (3D, butun ekran) yoki oddiy ro'yxat (karusel).
// 3D qismi alohida yuklanadi (three.js bosh sahifaning birinchi yuklanishini sekinlashtirmaydi).
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import StageCarousel, { type CarItem } from "@/features/home/StageCarousel";
import type { CityItem } from "./cityData";
import { useMiniApp } from "@/lib/telegram/miniapp";

const Loading = () => (
  <div className="cty cty-full">
    <div className="cty-stage">
      <div className="cty-load"><span /> Yuklanmoqda…</div>
    </div>
  </div>
);
const City3D = dynamic(() => import("./City3D"), { ssr: false, loading: Loading });

const VIEW_KEY = "ub-city-view";

function webgl(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Tanlov cookie'da ham saqlanadi: server sahifani darhol to'g'ri ko'rinishda chizadi */
function saveView(v: "3d" | "list") {
  try {
    localStorage.setItem(VIEW_KEY, v);
  } catch {}
  document.cookie = `${VIEW_KEY}=${v}; path=/; max-age=31536000; samesite=lax`;
}

export default function CityOrList({ items, car, initial }: { items: CityItem[]; car: CarItem[]; initial?: "list" }) {
  // birinchi chizishda — yuklanish ko'rinishi; brauzerda imkoniyat va saqlangan tanlovga qarab 3D yoki ro'yxat
  const [view, setView] = useState<"3d" | "list" | null>(initial ?? null);
  const [can, setCan] = useState(true);
  const miniApp = useMiniApp();
  const count = car.filter((t) => !(miniApp && t.slug === "typing")).length;
  useEffect(() => {
    const ok = webgl();
    setCan(ok);
    // Telegram Mini App (telefon) — standart holatda yengil ro'yxat; 3D shaharcha tugma bilan ochiladi (batareya va tezlik)
    const mini = document.documentElement.classList.contains("tg-app");
    let v: "3d" | "list" = ok && !mini ? "3d" : "list";
    try {
      if (initial === "list" || localStorage.getItem(VIEW_KEY) === "list") v = "list";
      else if (mini && localStorage.getItem(VIEW_KEY) === "3d") v = "3d";
    } catch {}
    if (v === "list" && !mini) saveView("list"); // eski (faqat localStorage'dagi) tanlovni cookie'ga ko'chiramiz
    setView(v);
    // butun ekran eni: aylantirish chizig'i kengligini hisobga olamiz (gorizontal siljish bo'lmasin)
    const sb = () => document.documentElement.style.setProperty("--sbw", `${window.innerWidth - document.documentElement.clientWidth}px`);
    sb();
    window.addEventListener("resize", sb);
    return () => window.removeEventListener("resize", sb);
  }, []);
  const choose = (v: "3d" | "list") => {
    setView(v);
    saveView(v);
  };

  if (view !== "list")
    return (
      <section className="cty-sec" id="shaharcha" aria-label="UniBilim shaharchasi">
        {view === null ? <Loading /> : <City3D items={items} total={car.length} onList={() => choose("list")} onFail={() => { setCan(false); setView("list"); }} />}
      </section>
    );

  return (
    <section className="uh-sec uh-start" id="shaharcha">
      <div className="uh-head">
        <div>
          <h2>Qayerdan boshlaysiz?</h2>
          <p>Bilmasangiz, birinchisidan boshlang: har bir yo&apos;nalish oldingisiga tayanadi</p>
        </div>
        <div className="cty-views">
          {can && (
            <button type="button" className="btn" onClick={() => choose("3d")}>🏙️ 3D shaharcha</button>
          )}
          <Link href="/yonalish" className="btn">Barcha {count} yo&apos;nalish →</Link>
        </div>
      </div>
      <StageCarousel items={car} />
    </section>
  );
}
