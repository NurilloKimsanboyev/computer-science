import Link from "next/link";
import { notFound } from "next/navigation";
import WordRain from "@/components/typing/games/WordRain";
import Race from "@/components/typing/games/Race";
import Blitz from "@/components/typing/games/Blitz";
import Arcade from "@/components/typing/games/Arcade";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

const StarShooter = () => <Arcade variant="space" />;
const Archer = () => <Arcade variant="archery" />;

const games: Record<string, { title: string; emoji: string; C: () => React.JSX.Element }> = {
  stars: { title: "Yulduz otish", emoji: "🚀", C: StarShooter },
  archer: { title: "Kamonchi", emoji: "🏹", C: Archer },
  rain: { title: "So'z yomg'iri", emoji: "🌧️", C: WordRain },
  race: { title: "Typing poygasi", emoji: "🏁", C: Race },
  blitz: { title: "Harf blitsi", emoji: "⚡", C: Blitz },
};

export function generateStaticParams() {
  return Object.keys(games).map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: `O'yin: ${games[id]?.title ?? ""}` };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await gate(`/typing/games/${id}`);
  const g = games[id];
  if (!g) notFound();
  const C = g.C;
  return (
    <div>
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / <Link href="/typing">Typing</Link> / <Link href="/typing/games">O'yinlar</Link> / {g.title}</div>
      <div className="game-head">
        <h1>{g.emoji} {g.title}</h1>
        <Link className="btn" href="/typing/games">← Barcha o'yinlar</Link>
      </div>
      <C />
    </div>
  );
}
