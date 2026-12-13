"use client";
import Link from "next/link";
import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useMe } from "@/lib/progress/account";
import { refreshUnlocks, useUnlocks } from "@/lib/content/catalog/unlocks";
import { unlockSections } from "@/lib/content/catalog/unlockCatalog";
import { fmtSum } from "@/lib/config/plans";

function Locked() {
  const me = useMe();
  const u = useUnlocks();
  const key = useSearchParams().get("l") ?? "";
  const title = unlockSections.flatMap((s) => s.lessons).find((l) => l.href === key)?.title;
  const track = u?.locked?.find((t) => key === t.href || key.startsWith(t.href + "/"));

  useEffect(() => {
    refreshUnlocks(true);
  }, []);

  const nowOpen = !!key && !!u && (u.all || u.keys.includes(key));

  if (u?.who === "guest" && !nowOpen && !track) {
    return (
      <div className="panel" style={{ maxWidth: 640, margin: "30px auto", textAlign: "center" }}>
        <div style={{ fontSize: "3rem" }}>🔐</div>
        <h1>Davom etish uchun tizimga kiring</h1>
        <p className="muted">{title ? <>«{title}» darsi</> : "Bu dars"} ro&apos;yxatdan o&apos;tgan o&apos;quvchilar uchun. Ro&apos;yxatdan o&apos;tish bepul va bir daqiqa oladi.</p>
        <Link href={`/login?next=${encodeURIComponent(key || "/")}&why=guest`} className="btn pri">Kirish / Ro&apos;yxatdan o&apos;tish →</Link>
      </div>
    );
  }

  if (nowOpen) {
    return (
      <div className="panel" style={{ maxWidth: 640, margin: "30px auto", textAlign: "center" }}>
        <div style={{ fontSize: "3rem" }}>🔓</div>
        <h1>Dars ochiq</h1>
        <Link href={key} className="btn pri">Darsni ochish →</Link>
      </div>
    );
  }

  return (
    <div className="panel" style={{ maxWidth: 640, margin: "30px auto", textAlign: "center" }}>
      <div style={{ fontSize: "3rem" }}>⭐</div>
      <h1 style={{ marginTop: 6 }}>{title ? `"${title}" — maxsus kurs darsi` : "Bu dars maxsus kursga tegishli"}</h1>
      {track ? (
        <p>
          <b>{track.emoji} {track.title}</b> kursi oylik obuna{track.price > 0 ? ` yoki kursni alohida sotib olish (${fmtSum(track.price)})` : ""} bilan ochiladi.
        </p>
      ) : (
        <p>Bu dars yo&apos;q yoki hali e&apos;lon qilinmagan bo&apos;lishi mumkin. Maxsus kurslar obuna bilan ochiladi.</p>
      )}
      <div className="row" style={{ justifyContent: "center" }}>
        <Link href={`/subscribe${track ? `?track=${track.slug}` : ""}`} className="btn pri">Obuna / sotib olish</Link>
        {me === null && <Link href="/login" className="btn">Kirish</Link>}
        <Link href="/yonalish" className="btn">Bepul darslar</Link>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Locked />
    </Suspense>
  );
}
