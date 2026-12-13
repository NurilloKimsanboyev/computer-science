"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, ClipboardList, Compass, LayoutDashboard, LogIn, LogOut, Star, Wrench } from "lucide-react";
import { logout, Me } from "@/lib/progress/account";
import { replaceProgress } from "@/lib/progress/progress";
import { emptyProgress } from "@/lib/progress/progressMerge";
import { refreshUnlocks, Unlocks } from "@/lib/content/catalog/unlocks";
import { fmtDate } from "@/lib/utils/format";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Navbar o'ng tomonidagi kirish tugmasi / hisob menyusi */
export default function AccountMenu({ me, u }: { me: Me | null | undefined; u: Unlocks | undefined }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);

  if (me === undefined) return <span style={{ width: 40 }} />;
  if (!me && u?.who === "admin")
    return (
      <Link href="/dashboard" className="btn pri acct-login" aria-label="Ustoz paneli">
        <Wrench className="acct-ic" size={18} aria-hidden /><span className="acct-label">Ustoz paneli</span>
      </Link>
    );
  if (!me)
    return (
      <Link href="/login" className="btn pri acct-login" aria-label="Kirish">
        <LogIn className="acct-ic" size={18} aria-hidden /><span className="acct-label">Kirish</span>
      </Link>
    );

  const sub = me.pro_until && Date.parse(me.pro_until) > Date.now() ? `💎 Maxsus: ${fmtDate(me.pro_until)} gacha` : u?.paid ? `⭐ Samarali: ${fmtDate(u.paid_until)} gacha` : u?.owned?.length ? `⭐ ${u.owned.length} ta kurs sotib olingan` : "🌱 Boshlash rejasi";
  const first = me.name.split(" ")[0];
  const initial = (first[0] ?? "?").toUpperCase();
  return (
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      <DropdownMenuTrigger asChild>
        <button type="button" className="btn acct-btn group" aria-label={`Hisob: ${me.name}`}>
          <span className="acct-avatar" aria-hidden>{initial}</span>
          <span className="acct-label">{first}</span>
          <ChevronDown className="nav-chevron" size={16} strokeWidth={2.25} aria-hidden />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="tw:w-[260px]">
        <DropdownMenuLabel className="tw:flex tw:items-center tw:gap-2.5 tw:py-2">
          <span className="acct-avatar lg" aria-hidden>{initial}</span>
          <span className="tw:flex tw:min-w-0 tw:flex-col">
            <span className="tw:truncate">{me.name}</span>
            <small className="tw:text-xs tw:font-normal tw:text-muted-foreground">{sub}</small>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild><Link href="/learn"><LayoutDashboard />Mening sahifam</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link href="/subscribe"><Star />{u?.paid ? "Mening rejam" : "Rejalar va maxsus kurslar"}</Link></DropdownMenuItem>
        {me.plan !== "self" && <DropdownMenuItem asChild><Link href="/assignments"><ClipboardList />Topshiriqlar</Link></DropdownMenuItem>}
        <DropdownMenuItem asChild><Link href="/yonalish"><Compass />Barcha yo&apos;nalishlar</Link></DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onSelect={async () => {
            await logout();
            replaceProgress(emptyProgress());
            refreshUnlocks(true);
          }}
        >
          <LogOut />Chiqish
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
