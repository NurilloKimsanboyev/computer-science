import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "linear-gradient(135deg,#3B82F6,#7C3AED)" }}>
        <svg width="180" height="180" viewBox="0 0 64 64">
          <path d="M21 13v34" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
          <circle cx="33" cy="36" r="11" fill="none" stroke="#fff" strokeWidth="7" />
          <circle cx="33" cy="36" r="3.6" fill="#FFD166" />
          <path d="M43.6 25.4 47.2 19.6" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="48.6" cy="16.4" r="3.6" fill="#fff" />
        </svg>
      </div>
    ),
    size,
  );
}
