import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/brand";

export const alt = `${BRAND.name} — kompyuter savodxonligi va IT kurslar o'zbek tilida`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Telegram, Facebook, Google'da havola ulashilganda chiqadigan rasm */
export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(135deg,#0b1229 0%,#1e2a5a 55%,#3b1f7a 100%)", color: "#fff", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div style={{ width: 120, height: 120, borderRadius: 30, display: "flex", background: "linear-gradient(135deg,#3B82F6,#7C3AED)" }}>
            <svg width="120" height="120" viewBox="0 0 64 64">
              <path d="M21 13v34" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
              <circle cx="33" cy="36" r="11" fill="none" stroke="#fff" strokeWidth="7" />
              <circle cx="33" cy="36" r="3.6" fill="#FFD166" />
              <path d="M43.6 25.4 47.2 19.6" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="48.6" cy="16.4" r="3.6" fill="#fff" />
            </svg>
          </div>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 800, letterSpacing: -2 }}>
            Bilim<span style={{ color: "#a5b4fc" }}>Hub</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.1 }}>Ko&apos;rib tushuning, sinab o&apos;rganing.</div>
          <div style={{ fontSize: 30, color: "#c7d2fe" }}>Kompyuter savodxonligi · Typing · Excel · Xavfsizlik · Dasturlash 0 dan</div>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#93c5fd" }}>Bepul · o&apos;zbek tilida · 3D simulyatorlar va interaktiv mashqlar</div>
      </div>
    ),
    size,
  );
}
