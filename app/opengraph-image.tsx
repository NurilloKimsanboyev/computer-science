import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/utils/brand";

export const alt = `${BRAND.name} — o'zbek tilidagi amaliy IT maktabi`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Telegram, Facebook, Google'da havola ulashilganda chiqadigan rasm */
export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(135deg,#f6f8fc 0%,#e8efff 100%)", color: "#0f172a", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 120, height: 120, borderRadius: 30, display: "flex", alignItems: "center", justifyContent: "center", background: "#ffffff", boxShadow: "0 20px 40px -20px rgba(30,42,90,.4)" }}>
            <svg width="96" height="96" viewBox="0 0 64 64">
              <rect x="7.1" y="49.1" width="7.8" height="7.8" rx="2.2" fill="none" stroke="#1E2A5A" strokeWidth="3.2" />
              <rect x="21.1" y="49.1" width="7.8" height="7.8" rx="2.2" fill="none" stroke="#1E2A5A" strokeWidth="3.2" />
              <rect x="19.5" y="33.5" width="11" height="11" rx="3" fill="#1E2A5A" />
              <rect x="35.1" y="49.1" width="7.8" height="7.8" rx="2.2" fill="none" stroke="#1E2A5A" strokeWidth="3.2" />
              <rect x="33.5" y="33.5" width="11" height="11" rx="3" fill="#1E2A5A" />
              <rect x="35.1" y="21.1" width="7.8" height="7.8" rx="2.2" fill="none" stroke="#1E2A5A" strokeWidth="3.2" />
              <rect x="49.1" y="49.1" width="7.8" height="7.8" rx="2.2" fill="none" stroke="#1E2A5A" strokeWidth="3.2" />
              <rect x="47.5" y="33.5" width="11" height="11" rx="3" fill="#1E2A5A" />
              <rect x="49.1" y="21.1" width="7.8" height="7.8" rx="2.2" fill="none" stroke="#1E2A5A" strokeWidth="3.2" />
              <rect x="47.5" y="5.5" width="11" height="11" rx="3" fill="#F59E0B" />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 76, fontWeight: 800, letterSpacing: -2, color: "#1E2A5A" }}>
              Uni<span style={{ color: "#2563EB" }}>Bilim</span>
            </div>
            <div style={{ fontSize: 22, letterSpacing: 4, color: "#64748b" }}>{BRAND.motto.toUpperCase()}</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.05, color: "#1E2A5A" }}>Ko&apos;rib tushuning,</div>
          <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.05, color: "#2563EB" }}>sinab o&apos;rganing.</div>
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#475569" }}>Kompyuter savodxonligidan dasturlash va sun&apos;iy intellektgacha — o&apos;zbek tilida</div>
      </div>
    ),
    size,
  );
}
