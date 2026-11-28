"use client";
import Link from "next/link";
import { useProgress } from "@/lib/progress";

type Game = { id: string; title: string; text: string; unit: string; tags: string[]; level: string; isNew?: boolean };

const GAMES: Game[] = [
  { id: "stars", title: "Yulduz otish", text: "Kosmik kema harfli yulduzlarni lazer bilan uradi. Bosh qatordan boshlab, har darajada yangi harflar qo'shiladi.", unit: "ball", tags: ["Harflar", "So'zlar"], level: "Boshlang'ich → Pro", isNew: true },
  { id: "archer", title: "Kamonchi", text: "Osmonga ko'tarilayotgan harfli sharlarni o'q-yoy bilan yoring. Oltin shar — ×3 ball va qo'shimcha jon.", unit: "ball", tags: ["Harflar", "So'zlar"], level: "Boshlang'ich → Pro", isNew: true },
  { id: "rain", title: "So'z yomg'iri", text: "Tepadan tushayotgan so'zlarni yerga tushmasidan oldin yozing. Tezlik asta-sekin oshadi.", unit: "ball", tags: ["So'zlar"], level: "O'rta" },
  { id: "race", title: "Typing poygasi", text: "Botlar bilan poyga: matnni yozgan sari mashinangiz oldinga yuradi.", unit: "WPM", tags: ["Matn"], level: "O'rta → Pro" },
  { id: "blitz", title: "Harf blitsi", text: "60 soniyada ko'rsatilgan tugmani tez bosing. Kombo ko'paytirgichi ×5 gacha.", unit: "ball", tags: ["Harflar"], level: "Boshlang'ich" },
];

function Art({ id }: { id: string }) {
  if (id === "stars")
    return (
      <div className="ga ga-stars" aria-hidden>
        <i className="s1">A</i><i className="s2">J</i><i className="s3">F</i>
        <b className="laser" /><span className="ship" />
      </div>
    );
  if (id === "archer")
    return (
      <div className="ga ga-archer" aria-hidden>
        <i className="b1">K</i><i className="b2">S</i><i className="b3">L</i>
        <b className="arrow" /><span className="bow" />
      </div>
    );
  if (id === "rain")
    return (
      <div className="ga ga-rain" aria-hidden>
        <i className="w1">salom</i><i className="w2">kitob</i><i className="w3">tez</i>
      </div>
    );
  if (id === "race")
    return (
      <div className="ga ga-race" aria-hidden>
        <i className="c1">🏎️</i><i className="c2">🚙</i><i className="c3">🚗</i>
      </div>
    );
  return (
    <div className="ga ga-blitz" aria-hidden>
      <i>F</i><i className="hot">J</i><i>D</i><i>K</i>
    </div>
  );
}

export default function GamesIndex() {
  const p = useProgress();
  return (
    <div className="games-grid">
      {GAMES.map((g) => {
        const best = p.scores[g.id];
        return (
          <Link key={g.id} href={`/typing/games/${g.id}`} className="gcard">
            <Art id={g.id} />
            <div className="gcard-body">
              <div className="gcard-top">
                <h3>{g.title}</h3>
                {g.isNew && <span className="gnew">Yangi</span>}
              </div>
              <p>{g.text}</p>
              <div className="gcard-meta">
                {g.tags.map((t) => <span key={t} className="gtag">{t}</span>)}
                <span className="gtag lv">{g.level}</span>
              </div>
              <div className="gcard-foot">
                <span className={`gbest${best ? " has" : ""}`}>{best ? `🏆 ${best} ${g.unit}` : "Hali o'ynalmagan"}</span>
                <span className="gplay">O'ynash →</span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
