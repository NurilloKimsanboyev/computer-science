import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Telefon ikonkasi: to'q ko'k plitka ichida bit zinapoyasi */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <svg width="180" height="180" viewBox="0 0 64 64">
        <rect width="64" height="64" rx="0" fill="#1E2A5A" />
        <rect x="12" y="44" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="0.45" />
        <rect x="23" y="44" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="0.45" />
        <rect x="23" y="33" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="1" />
        <rect x="34" y="44" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="0.45" />
        <rect x="34" y="33" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="1" />
        <rect x="34" y="22" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="0.45" />
        <rect x="45" y="44" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="0.45" />
        <rect x="45" y="33" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="1" />
        <rect x="45" y="22" width="8.5" height="8.5" rx="2.4" fill="#FFFFFF" fillOpacity="0.45" />
        <rect x="45" y="11" width="8.5" height="8.5" rx="2.4" fill="#F59E0B" fillOpacity="1" />
      </svg>
    ),
    size,
  );
}
