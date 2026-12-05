import Link from "next/link";
import { notFound } from "next/navigation";
import WordRain from "@/components/typing/games/WordRain";
import Race from "@/components/typing/games/Race";
import Blitz from "@/components/typing/games/Blitz";
import Arcade from "@/components/typing/games/Arcade";
import Arena from "@/components/typing/games/arena/Arena";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

const StarShooter = () => <Arcade variant="space" />;
const Archer = () => <Arcade variant="archery" />;
const Jump = () => <Arena id="jump" />;
const Mole = () => <Arena id="mole" />;
const Strike = () => <Arena id="strike" />;

const games: Record<string, { title: string; emoji: string; C: () => React.JSX.Element }> = {
  jump: { title: "Super Mario", emoji: "🏃", C: Jump },
  mole: { title: "Whack-A-Mole", emoji: "🔨", C: Mole },
  strike: { title: "Counter Strike", emoji: "🎯", C: Strike },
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
