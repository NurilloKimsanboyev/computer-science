"use client";
import Link from "next/link";
import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useMe } from "@/lib/account";
import { refreshUnlocks, useUnlocks } from "@/lib/unlocks";
import { unlockSections } from "@/lib/unlockCatalog";
import { whereIs } from "@/lib/selfPath";

function Locked() {
  const me = useMe();
  const u = useUnlocks();
  const key = useSearchParams().get("l") ?? "";
  const title = unlockSections.flatMap((s) => s.lessons).find((l) => l.href === key)?.title;

  useEffect(() => {
    refreshUnlocks(true);
  }, []);

  const open = unlockSections
    .map((s) => ({ s, ls: s.lessons.filter((l) => u?.all || u?.keys.includes(l.href)) }))
    .filter((x) => x.ls.length > 0);
  const nowOpen = !!key && (u?.all || u?.keys.includes(key));

  return (
    <div className="panel" style={{ maxWidth: 640, margin: "30px auto", textAlign: "center" }}>
      <div style={{ fontSize: "3rem" }}>🔒</div>
      <h1 style={{ marginTop: 6 }}>{title ? `"${title}" hali yopiq` : "Bu dars hali yopiq"}</h1>
      {me === undefined ? null : !me ? (
        <>
          <p>Darslar faqat kurs talabalari uchun. Ustoz ro'yxatga qo'shgan telefon raqamingiz bilan ro'yxatdan o'ting yoki kiring.</p>
          <Link href="/login" className="btn pri">🔑 Kirish / Ro'yxatdan o'tish</Link>
        </>
      ) : me.plan === "self" ? (
        nowOpen ? (
          <Link href={key} className="btn pri">Darsni ochish →</Link>
        ) : (() => {
          const w = whereIs(key);
          const prevOpen = w?.prev && (u?.keys.includes(w.prev.href) ?? false);
          if (prevOpen && w?.prev) return (
            <>
              <p>Darslar ketma-ket ochiladi. Avval oldingi darsni o'qib, oxiridagi <b>"✓ Darsni tugatdim"</b> tugmasini bosing.</p>
              <Link href={w.prev.href} className="btn pri">← {w.prev.title}</Link>
            </>
          );
          return (
            <>
              <p>{u?.paid ? "Bu darsga yetib kelish uchun bo'limdagi oldingi darslarni tugating." : "Bu dars obuna bilan ochiladi. Sinov rejimida har bo'limning 1-darsi ochiq."}</p>
              <div className="row" style={{ justifyContent: "center" }}>
                {!u?.paid && <Link href="/subscribe" className="btn pri">💳 Obuna bo'lish</Link>}
                <Link href="/learn" className="btn">🗺️ Mening yo'lim</Link>
              </div>
            </>
          );
        })()
      ) : !me.approved ? (
        <p>Hisobingizni ustoz hali tasdiqlamagan. Tasdiqlangandan keyin o'tilgan darslar ochiladi.</p>
      ) : nowOpen ? (
        <>
          <p>Bu dars hozirgina ochildi!</p>
          <Link href={key} className="btn pri">Darsni ochish →</Link>
        </>
      ) : (
        <p>Ustoz bu mavzuni darsda o'tgandan keyin u mustahkamlash uchun shu yerda ochiladi.</p>
      )}
      {open.length > 0 && !nowOpen && me?.plan !== "self" && (
        <div style={{ textAlign: "left", marginTop: 20 }}>
          <h3>Sizga ochiq darslar</h3>
          {open.map(({ s, ls }) => (
            <div key={s.id} style={{ marginBottom: 10 }}>
              <b>{s.emoji} {s.label}</b>
              <div className="row" style={{ gap: 6, marginTop: 6 }}>
                {ls.map((l) => <Link key={l.href} href={l.href} className="btn" style={{ padding: "4px 10px", fontSize: ".85rem" }}>{l.title}</Link>)}
              </div>
            </div>
          ))}
        </div>
      )}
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
