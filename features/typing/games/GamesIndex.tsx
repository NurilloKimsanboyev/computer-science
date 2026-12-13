"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { useProgress } from "@/lib/progress/progress";
import ArenaPreview, { type PreviewId } from "@/features/typing/games/arena/Preview";

const LIVE: Record<string, { chip: string; hint: string }> = {
  jump: { chip: "🏃 Platforma", hint: "Harfni bosing — qahramon sakraydi" },
  mole: { chip: "🔨 60 soniya", hint: "Harfni bosing — bolg'a uradi" },
  strike: { chip: "🎯 Raundlar · 4 xarita", hint: "Harfni bosing — o'q uziladi" },
};

type Game = { id: string; title: string; text: string; unit: string; tags: string[]; level: string; isNew?: boolean };

const GAMES: Game[] = [
  { id: "jump", title: "Super Mario", text: "Yuguruvchi qahramon: to'siq ustidagi harfni bossangiz sakraydi, robotlarni yanchadi, dronlarni uradi va kristall yig'adi.", unit: "ball", tags: ["Harflar", "So'zlar"], level: "Boshlang'ich → Pro", isNew: true },
  { id: "mole", title: "Whack-A-Mole", text: "Inidan chiqqan ko'rsichqon kaskasidagi harfni bosing — virtual bolg'a uni uradi. 60 soniyalik tezlik sinovi.", unit: "ball", tags: ["Harflar", "So'zlar"], level: "Boshlang'ich → O'rta", isNew: true },
  { id: "strike", title: "Counter Strike", text: "Taktik otishma: eshik va yashiklar ortidan chiqqan dushman ustidagi harfni yozib o'q uzing. Raundlar, o'qdon, headshot.", unit: "ball", tags: ["Harflar", "So'zlar"], level: "O'rta → Pro", isNew: true },
  { id: "stars", title: "Yulduz otish", text: "Kosmik kema harfli yulduzlarni lazer bilan uradi. Bosh qatordan boshlab, har darajada yangi harflar qo'shiladi.", unit: "ball", tags: ["Harflar", "So'zlar"], level: "Boshlang'ich → Pro" },
  { id: "archer", title: "Kamonchi", text: "Osmonga ko'tarilayotgan harfli sharlarni o'q-yoy bilan yoring. Oltin shar — ×3 ball va qo'shimcha jon.", unit: "ball", tags: ["Harflar", "So'zlar"], level: "Boshlang'ich → Pro" },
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

/** Jonli kartaning tepa qismi: haqiqiy o'yin namoyishi + kursorga qarab og'ish */
function LiveArt({ id }: { id: PreviewId }) {
  const [hot, setHot] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const L = LIVE[id];
  return (
    <div
      ref={ref}
      className={`ga-wrap${hot ? " hot" : ""}`}
      onMouseEnter={() => setHot(true)}
      onMouseLeave={() => { setHot(false); ref.current?.style.removeProperty("--rx"); ref.current?.style.removeProperty("--ry"); }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        e.currentTarget.style.setProperty("--rx", `${(-y * 6).toFixed(2)}deg`);
        e.currentTarget.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
        e.currentTarget.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
        e.currentTarget.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
      }}
    >
      <ArenaPreview id={id} hot={hot} />
      <span className="ga-chip">{L.chip}</span>
      <span className="ga-live-dot"><i />JONLI</span>
      <span className="ga-play"><b>▶</b> O&apos;ynash</span>
      <span className="ga-hint">{L.hint}</span>
      <span className="ga-shine" />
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
            {g.id in LIVE ? <LiveArt id={g.id as PreviewId} /> : <Art id={g.id} />}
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
