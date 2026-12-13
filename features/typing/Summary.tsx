"use client";
import { typingLessons, rankFor } from "@/lib/content/lessons/typing";
import { useProgress } from "@/lib/progress/progress";

export default function Summary() {
  const p = useProgress();
  const done = typingLessons.filter((l) => (p.typing[l.id]?.stars ?? 0) > 0).length;
  const stars = typingLessons.reduce((a, l) => a + (p.typing[l.id]?.stars ?? 0), 0);
  const bestWpm = Math.max(0, ...Object.values(p.typing).map((r) => r.wpm), ...Object.entries(p.scores).filter(([k]) => k.startsWith("test:")).map(([, v]) => v));
  const rank = rankFor(bestWpm);
  return (
    <div className="panel">
      <h3 style={{ marginTop: 0 }}>Sizning typing natijangiz</h3>
      <div className="tstats">
        <div><b>{bestWpm}</b><small>Eng yaxshi WPM</small></div>
        <div><b>{rank.emoji} {rank.name}</b><small>Daraja</small></div>
        <div><b>{done} / {typingLessons.length}</b><small>Dars tugallandi</small></div>
        <div><b>⭐ {stars}</b><small>Yulduzlar</small></div>
      </div>
    </div>
  );
}
