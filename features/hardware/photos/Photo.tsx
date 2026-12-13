"use client";
import { useState } from "react";
import { alt, commonsPage, photos } from "@/lib/content/hardware/images";

export default function Photo({ id, fit = "cover", className, style, loading = "lazy" }: { id: string; fit?: "cover" | "contain"; className?: string; style?: React.CSSProperties; loading?: "lazy" | "eager" }) {
  const p = photos[id];
  const [src, setSrc] = useState(p.url);
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div className={`photo-fail ${className ?? ""}`} style={style}>📷 Rasm yuklanmadi</div>;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt[id] ?? id}
      loading={loading}
      referrerPolicy="no-referrer"
      className={className}
      style={{ objectFit: fit, ...style }}
      onError={() => (src === p.url ? setSrc(`/img/${id}.jpg`) : setFailed(true))}
    />
  );
}

export function Credit({ id }: { id: string }) {
  const p = photos[id];
  return (
    <small className="credit">
      Foto: {p.author} · {p.license} ·{" "}
      <a href={commonsPage(id)} target="_blank" rel="noreferrer">Wikimedia Commons</a>
    </small>
  );
}
