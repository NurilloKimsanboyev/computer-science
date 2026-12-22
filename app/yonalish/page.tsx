import Link from "next/link";
import { catalog } from "@/lib/server/tracks";
import { CATEGORIES } from "@/lib/content/catalog/trackKeys";
import CatalogView from "./CatalogView";
import LearnPath from "@/features/learn/LearnPath";
import HashFocus from "@/components/layout/HashFocus";
import SpecialCourses from "@/features/home/SpecialCourses";

export const metadata = { title: "Barcha kurslar va yo'nalishlar", description: "Kompyuter savodxonligidan dasturlashgacha: amaliy IT kurslar katalogi, oddiydan murakkabga tartibda.", alternates: { canonical: "/yonalish" } };
export const dynamic = "force-dynamic";

export default async function Catalog() {
  const items = await catalog();
  const cats = [...CATEGORIES.filter((c) => items.some((t) => t.category === c)), ...[...new Set(items.map((t) => t.category))].filter((c) => !CATEGORIES.includes(c))];
  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Yo&apos;nalishlar</div>
      <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <h1 style={{ marginBottom: 4 }}>Barcha yo&apos;nalishlar</h1>
          <p style={{ color: "var(--muted)", margin: 0 }}>Nimani o&apos;rganmoqchisiz? Qidiring yoki pastdan tanlang.</p>
        </div>
        <Link href="/yonalish/tanlash" className="btn pri">Menga qaysi yo&apos;nalish mos?</Link>
      </div>
      <HashFocus />
      <h2 style={{ marginTop: 22 }}>Qaysi tartibda o&apos;rgangan yaxshi</h2>
      <LearnPath items={items} />
      <div style={{ marginTop: 18 }}>
        <CatalogView items={items} cats={cats} />
      </div>
      <div style={{ marginTop: 28 }}>
        <SpecialCourses />
      </div>
    </div>
  );
}
