"use client";
import Link from "next/link";
import { useProgress } from "@/lib/progress";

export default function GamesIndex() {
  const p = useProgress();
  const games = [
    { id: "rain", emoji: "🌧️", title: "So'z yomg'iri", text: "Tepadan tushayotgan so'zlarni yerga tushmasidan oldin yozing. Tezlik asta-sekin oshadi.", best: p.scores["rain"], unit: "ball" },
    { id: "race", emoji: "🏁", title: "Typing poygasi", text: "Botlar bilan poyga: matnni yozgan sari mashinangiz oldinga yuradi.", best: p.scores["race"], unit: "WPM" },
    { id: "blitz", emoji: "⚡", title: "Harf blitsi", text: "60 soniyada ko'rsatilgan tugmani tez bosing. Kombo ko'paytirgichi x5 gacha.", best: p.scores["blitz"], unit: "ball" },
  ];
  return (
    <div className="grid">
      {games.map((g) => (
        <Link key={g.id} href={`/typing/games/${g.id}`} className="card">
          <span className="emoji">{g.emoji}</span>
          <h3 style={{ marginTop: 10 }}>{g.title}</h3>
          <p>{g.text}</p>
          <p style={{ marginTop: 10 }}><span className="badge">{g.best ? `🏆 ${g.best} ${g.unit}` : "Hali o'ynalmagan"}</span></p>
        </Link>
      ))}
    </div>
  );
}
