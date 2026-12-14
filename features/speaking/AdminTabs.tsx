import Link from "next/link";
import { ClipboardList, Library } from "lucide-react";

/** Speaking admin bo'limlari: natijalar va savollar banki */
export default function AdminTabs({ active }: { active: "results" | "bank" }) {
  return (
    <nav className="adm-tabs" aria-label="Speaking admin">
      <Link href="/speaking/admin" className={active === "results" ? "on" : ""} aria-current={active === "results" ? "page" : undefined}>
        <ClipboardList size={16} aria-hidden /> Natijalar
      </Link>
      <Link href="/speaking/admin/bank" className={active === "bank" ? "on" : ""} aria-current={active === "bank" ? "page" : undefined}>
        <Library size={16} aria-hidden /> Savollar banki
      </Link>
    </nav>
  );
}
