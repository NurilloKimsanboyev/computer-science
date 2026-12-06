"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { logout, Me } from "@/lib/account";
import { replaceProgress } from "@/lib/progress";
import { emptyProgress } from "@/lib/progressMerge";
import { refreshUnlocks, Unlocks } from "@/lib/unlocks";
import { fmtDate } from "@/lib/format";

/** Navbar o'ng tomonidagi kirish tugmasi / hisob menyusi */
export default function AccountMenu({ me, u }: { me: Me | null | undefined; u: Unlocks | undefined }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  if (me === undefined) return <span style={{ width: 40 }} />;
  if (!me && u?.who === "admin")
    return (
      <Link href="/dashboard" className="btn pri acct-login">
        🛠️ <span className="acct-label">Ustoz paneli</span>
      </Link>
    );
  if (!me)
    return (
      <Link href="/login" className="btn pri acct-login">
        🔑 <span className="acct-label">Kirish</span>
      </Link>
    );

  const sub = me.pro_until && Date.parse(me.pro_until) > Date.now() ? `💎 Maxsus: ${fmtDate(me.pro_until)} gacha` : u?.paid ? `⭐ Obuna: ${fmtDate(u.paid_until)} gacha` : u?.owned?.length ? `⭐ ${u.owned.length} ta kurs sotib olingan` : "Bepul hisob";
  const first = me.name.split(" ")[0];
  return (
    <div className="acct" ref={box}>
      <button className="btn acct-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        👤 <span className="acct-label">{first}</span> ▾
      </button>
      {open && (
        <div className="acct-menu">
          <div style={{ padding: "6px 8px 10px" }}>
            <b>{me.name}</b>
            <div className="small">{sub}</div>
          </div>
          <Link href="/learn" className="acct-item">📊 Mening sahifam</Link>
          <Link href="/subscribe" className="acct-item">⭐ {u?.paid ? "Obunam" : "Obuna va maxsus kurslar"}</Link>
          {me.plan !== "self" && <Link href="/assignments" className="acct-item">📝 Topshiriqlar</Link>}
          <Link href="/yonalish" className="acct-item">🧭 Barcha yo&apos;nalishlar</Link>
          <button
            className="acct-item"
            onClick={async () => {
              await logout();
              replaceProgress(emptyProgress());
              refreshUnlocks(true);
            }}
          >
            🚪 Chiqish
          </button>
        </div>
      )}
    </div>
  );
}
