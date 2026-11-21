import Link from "next/link";
import GamesIndex from "@/components/typing/games/GamesIndex";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export const metadata = { title: "Typing o'yinlari" };

export default async function Page() {
  await gate("/typing/games");
  return (
    <div>
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / <Link href="/typing">Typing</Link> / O'yinlar</div>
      <h1>🎮 Typing o'yinlari</h1>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>O'ynab turib tezlik va aniqlikni oshiring. Eng yaxshi natijalar saqlanadi.</p>
      <GamesIndex />
    </div>
  );
}
