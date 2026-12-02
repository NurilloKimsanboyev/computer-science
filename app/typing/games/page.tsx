import Link from "next/link";
import GamesIndex from "@/components/typing/games/GamesIndex";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export const metadata = { title: "Typing o'yinlari", description: "Tez yozishni o'yin orqali mashq qiling: reyting, kunlik va haftalik musobaqalar.", alternates: { canonical: "/typing/games" } };

export default async function Page() {
  await gate("/typing/games");
  return (
    <div>
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / <Link href="/typing">Typing</Link> / O'yinlar</div>
      <h1>🎮 Typing o'yinlari</h1>
      <p className="lead">O'ynab turib tezlik va aniqlikni oshiring. Yangi boshlovchilar «Harflar» rejimidan, tajribalilar «So'zlar» rejimi va «Qiyin» darajadan boshlashsin. Eng yaxshi natijalar saqlanadi.</p>
      <GamesIndex />
    </div>
  );
}
