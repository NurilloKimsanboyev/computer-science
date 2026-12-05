import Link from "next/link";
import { IELTS_CRITERIA } from "@/lib/speaking/ielts";

export const metadata = { title: "IELTS Speaking — tez orada", alternates: { canonical: "/speaking/ielts" } };

export default function Page() {
  return (
    <div className="wrap">
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / <Link href="/speaking">Speaking</Link> / IELTS</div>
      <section className="card stack">
        <h1 style={{ margin: 0 }}>🇬🇧 IELTS Speaking — tez orada</h1>
        <p className="muted">IELTS formatidagi imtihon tayyorlanmoqda: Part 1 (intervyu, 4–5 daqiqa), Part 2 (cue card: 1 daqiqa tayyorlanish, 2 daqiqa nutq), Part 3 (muhokama).</p>
        <div className="stack" style={{ gap: 6 }}>
          <h3>Baholash mezonlari (har biri 0–9 band)</h3>
          <ul className="clean">{Object.values(IELTS_CRITERIA).map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
        <p className="note">Hozircha Multilevel (CEFR) imtihonida mashq qiling — mezonlar juda o‘xshash.</p>
        <div className="row"><Link className="btn primary" href="/speaking/multilevel">Multilevel imtihonini boshlash →</Link></div>
      </section>
    </div>
  );
}
