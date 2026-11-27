import Link from "next/link";
import { catalog } from "@/lib/server/tracks";
import Advisor from "./Advisor";

export const metadata = { title: "Menga qaysi yo'nalish mos?" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const items = (await catalog()).map((t) => ({ slug: t.slug, kind: t.kind, title: t.title, emoji: t.emoji, summary: t.summary, category: t.category, level: t.level, href: t.href, lessons: t.lessons.length }));
  return (
    <div>
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / <Link href="/yonalish">Yo&apos;nalishlar</Link> / Tanlash</div>
      <h1>🤔 Menga qaysi yo&apos;nalish mos?</h1>
      <p style={{ color: "var(--muted)" }}>4 ta savolga javob bering — maqsadingiz va qiziqishingizga mos yo&apos;nalishlarni tavsiya qilamiz.</p>
      <Advisor items={items} />
    </div>
  );
}
